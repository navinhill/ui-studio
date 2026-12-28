/**
 * Clean-room streaming tokenizer for prose + inline declarative tags
 * (roadmap A2). Zero external deps — deliberately NOT built on `@mdocui/core`.
 *
 * Grammar (deliberately tiny, fail-closed):
 *   tag       := "{%" name WS attrs? "/"? "%}"
 *   name      := [A-Za-z][A-Za-z0-9_.-]{0,63}
 *   attr      := attrName "=" value
 *   attrName  := [A-Za-z][A-Za-z0-9_-]{0,31}
 *   value     := '"' string '"' | '{' json '}' | bare
 *
 * Security posture:
 *  - Raw HTML tag-like spans in prose are stripped with a diagnostic
 *    (renderers must ALSO render text nodes as text, never innerHTML).
 *  - `javascript:`/`data:`-style URLs in any string prop are dropped (prop-level
 *    fail-closed) via the shared sanitizer.
 *  - Prototype keys are rejected as attribute names and deep-checked in JSON
 *    values; duplicate attributes are rejected.
 *  - Partial chunks are buffered; unclosed tags at `end()` degrade to inert
 *    text with a diagnostic (never throw, never render).
 */

import { findPrototypeKeys, sanitizeUrl, type Diagnostic } from "./security.ts"

export const PROSE_TAG_MAX_PROPS = 24

export interface ComponentNode {
  name: string
  props: Record<string, unknown>
}

export type ProseToken =
  | { type: "text"; text: string }
  | { type: "component"; node: ComponentNode }

/** Minimal block parse of prose text (markdown subset) for final render. */
export type ProseBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; text: string }
  | { kind: "code"; lang: string; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "quote"; text: string }
  | { kind: "rule" }

export interface ProseTokenizerOptions {
  /** When provided, unknown component names degrade to text with a diagnostic. */
  isKnownComponent?: (name: string) => boolean
  onDiagnostic?: (diags: Diagnostic[]) => void
}

/** `<script ...>`, `</style>`, `<!doctype>` and any tag-like span. */
const RAW_HTML_RE = /<\/?[A-Za-z!][^>]*>/g

interface TagParseResult {
  /** Bytes consumed (index just past `%}`); null when input is truncated. */
  consumed: number | null
  error?: string
  token?: ProseToken
}

const NAME_RE = /^[A-Za-z][A-Za-z0-9_.-]{0,63}$/
const ATTR_NAME_RE = /^[A-Za-z][A-Za-z0-9_-]{0,31}$/

export class ProseTokenizer {
  private buf = ""
  private opts: ProseTokenizerOptions

  constructor(options: ProseTokenizerOptions = {}) {
    this.opts = options
  }

  /** Feed a chunk; returns the tokens that are safely complete. */
  feed(chunk: string): ProseToken[] {
    this.buf += chunk
    const out: ProseToken[] = []
    for (;;) {
      const idx = this.buf.indexOf("{%")
      if (idx === -1) {
        const rest = this.blockHtml(this.buf)
        this.buf = ""
        if (rest.length > 0) out.push({ type: "text", text: rest })
        return out
      }
      if (idx > 0) {
        const before = this.blockHtml(this.buf.slice(0, idx))
        this.buf = this.buf.slice(idx)
        if (before.length > 0) out.push({ type: "text", text: before })
      }
      // this.buf now starts at "{%"; parseTagAt works relative to position 0.
      const parsed = this.parseTagAt(0)
      if (parsed === null) return out // truncated tag: keep buffering
      if (parsed.error) {
        this.report([{ code: "prose-tag", message: parsed.error, path: `/${idx}` }])
        // Skip the malformed tag opener as text and rescan after it.
        this.buf = this.buf.slice(2)
        continue
      }
      if (parsed.token) {
        const token = parsed.token
        if (token.type === "component" && this.opts.isKnownComponent) {
          if (!this.opts.isKnownComponent(token.node.name)) {
            this.report([
              {
                code: "prose-unknown-component",
                message: `Unknown component "${token.node.name}" — rendered as text`,
              },
            ])
            out.push({ type: "text", text: `{% ${token.node.name} /%}` })
          } else out.push(token)
        } else {
          out.push(token)
        }
      }
      this.buf = this.buf.slice(parsed.consumed ?? 2)
    }
  }

  /** Flush the stream. Unclosed tags degrade to inert text. */
  end(): ProseToken[] {
    const out: ProseToken[] = []
    if (this.buf.length > 0) {
      const idx = this.buf.indexOf("{%")
      if (idx >= 0) {
        this.report([
          { code: "prose-unclosed-tag", message: "Unterminated inline tag rendered as text" },
        ])
        if (idx > 0) out.push({ type: "text", text: this.blockHtml(this.buf.slice(0, idx)) })
        out.push({ type: "text", text: this.blockHtml(this.buf.slice(idx)) })
      } else {
        out.push({ type: "text", text: this.blockHtml(this.buf) })
      }
      this.buf = ""
    }
    return out
  }

  /** Blocks raw HTML: strips tag-like spans, flags once per call. */
  private blockHtml(text: string): string {
    RAW_HTML_RE.lastIndex = 0
    if (!RAW_HTML_RE.test(text)) return text
    RAW_HTML_RE.lastIndex = 0
    this.report([{ code: "prose-raw-html", message: "Raw HTML stripped from prose stream" }])
    return text.replace(RAW_HTML_RE, "")
  }

  /**
   * Try to parse the tag beginning at `start` (buf[start..] begins "{%").
   * `null` means "need more input"; anything else is a finished verdict.
   */
  private parseTagAt(start: number): TagParseResult | null {
    let i = this.skipWs(start + 2)
    // name
    const nameStart = i
    while (i < this.buf.length && /[A-Za-z0-9_.-]/.test(this.buf[i] ?? "")) i++
    const rawName = this.buf.slice(nameStart, i)
    if (rawName.length === 0) {
      return this.buf.length > i + 4 ? { consumed: i, error: "Tag name must start with a letter" } : null
    }
    if (!NAME_RE.test(rawName)) {
      return { consumed: i, error: `Invalid tag name "${rawName}"` }
    }
    if (findPrototypeKeys({ [rawName]: 1 }).length > 0) {
      return { consumed: i, error: `Prototype key rejected as tag name "${rawName}"` }
    }
    const props: Record<string, unknown> = {}
    for (;;) {
      i = this.skipWs(i)
      if (i >= this.buf.length) return null // truncated — wait
      const ch = this.buf[i]
      if (ch === "%" && this.buf[i + 1] === "}") {
        // optional self-close marker directly before %}
        return { consumed: i + 2, token: { type: "component", node: { name: rawName, props } } }
      }
      if (ch === "/" && this.buf[i + 1] === "%" && this.buf[i + 2] === "}") {
        return { consumed: i + 3, token: { type: "component", node: { name: rawName, props } } }
      }
      // attribute
      const attrStart = i
      while (i < this.buf.length && /[A-Za-z0-9_-]/.test(this.buf[i] ?? "")) i++
      const attrName = this.buf.slice(attrStart, i)
      if (attrName.length === 0) {
        return { consumed: Math.max(i, attrStart), error: `Unexpected character "${ch}" in tag` }
      }
      if (!ATTR_NAME_RE.test(attrName) || PROTOTYPE_KEYS_LIKE.has(attrName)) {
        return { consumed: i, error: `Rejected attribute name "${attrName}"` }
      }
      i = this.skipWs(i)
      if (this.buf[i] !== "=") {
        return { consumed: i, error: `Attribute "${attrName}" missing "=" value` }
      }
      i = this.skipWs(i + 1)
      const valueResult = this.parseValue(i)
      if (valueResult === null) return null // truncated JSON/string
      if ("error" in valueResult) return { consumed: valueResult.next, error: valueResult.error }
      if (attrName in props) {
        return { consumed: valueResult.next, error: `Duplicate attribute "${attrName}"` }
      }
      props[attrName] = valueResult.value
      i = valueResult.next
      if (Object.keys(props).length > PROSE_TAG_MAX_PROPS) {
        return { consumed: i, error: `Tag exceeds ${PROSE_TAG_MAX_PROPS}-prop cap` }
      }
    }
  }

  private parseValue(i: number): { value: unknown; next: number } | { error: string; next: number } | null {
    const ch = this.buf[i]
    if (ch === '"') {
      let j = i + 1
      let text = ""
      while (j < this.buf.length) {
        const c = this.buf[j]
        if (c === "\\") {
          text += this.buf[j + 1] ?? ""
          j += 2
          continue
        }
        if (c === '"') return { value: this.sanitizeProp(text), next: j + 1 }
        text += c
        j++
      }
      return null // unterminated string
    }
    if (ch === "{") {
      let depth = 0
      let j = i
      let inString = false
      while (j < this.buf.length) {
        const c = this.buf[j]
        if (inString) {
          if (c === "\\") j++
          else if (c === '"') inString = false
        } else if (c === '"') inString = true
        else if (c === "{") depth++
        else if (c === "}") {
          depth--
          if (depth === 0) {
            const raw = this.buf.slice(i, j + 1)
            try {
              const value = JSON.parse(raw)
              const proto = findPrototypeKeys(value)
              if (proto.length > 0) return { error: proto[0]!.message, next: j + 1 }
              return { value, next: j + 1 }
            } catch {
              return { error: `Invalid JSON in tag value: ${raw.slice(0, 40)}`, next: j + 1 }
            }
          }
        }
        j++
      }
      return null // unterminated JSON
    }
    // bare token
    let j = i
    while (j < this.buf.length && !/[\s%}]/.test(this.buf[j] ?? "")) j++
    if (j === i) return { error: "Empty tag value", next: i }
    const bare = this.buf.slice(i, j)
    if (bare === "/") return { value: null, next: j } // stray slash handled by caller loop next pass
    return { value: this.sanitizeProp(bare), next: j }
  }

  /**
   * Prop-level fail-closed URL check: values carrying a blocked scheme
   * (javascript:, data:, blob:, vbscript:, protocol-relative) are emptied.
   * Ordinary strings pass through unchanged (sanitizeUrl accepts them).
   */
  private sanitizeProp(value: unknown): unknown {
    if (typeof value !== "string") return value
    return sanitizeUrl(value.trim()) === null ? "" : value
  }

  private skipWs(i: number): number {
    while (i < this.buf.length && /\s/.test(this.buf[i] ?? "")) i++
    return i
  }

  private report(diags: Diagnostic[]): void {
    if (diags.length > 0) this.opts.onDiagnostic?.(diags)
  }
}

const PROTOTYPE_KEYS_LIKE: ReadonlySet<string> = new Set(["__proto__", "constructor", "prototype"])

/** Final block parse of a prose text run (markdown subset). */
export function toBlocks(text: string): ProseBlock[] {
  const blocks: ProseBlock[] = []
  const lines = text.split("\n")
  const bulletRe = /^\s*[-*+]\s+/
  const numberedRe = /^\s*\d+[.)]\s+/
  let i = 0
  const n = lines.length
  while (i < n) {
    const line = lines[i] ?? ""
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim()
      const body: string[] = []
      i++
      while (i < n && !(lines[i] ?? "").startsWith("```")) {
        body.push(lines[i] ?? "")
        i++
      }
      i++ // closing fence
      blocks.push({ kind: "code", lang, text: body.join("\n") })
      continue
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line)
    if (heading) {
      blocks.push({ kind: "heading", level: heading[1]!.length as 1 | 2 | 3 | 4 | 5 | 6, text: heading[2]!.trim() })
      i++
      continue
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      blocks.push({ kind: "rule" })
      i++
      continue
    }
    if (/^>\s?/.test(line)) {
      const body: string[] = []
      while (i < n && /^>\s?/.test(lines[i] ?? "")) {
        body.push((lines[i] ?? "").replace(/^>\s?/, ""))
        i++
      }
      blocks.push({ kind: "quote", text: body.join("\n") })
      continue
    }
    const isBullet = bulletRe.test(line)
    const isNumbered = numberedRe.test(line)
    if (isBullet || isNumbered) {
      const ordered = isNumbered
      const items: string[] = []
      const re = ordered ? numberedRe : bulletRe
      const m0 = line.match(re)
      const prefix0 = m0 ? m0[0] : ""
      items.push(line.slice(prefix0.length).trim())
      i++
      while (i < n && re.test(lines[i] ?? "")) {
        const l = lines[i] ?? ""
        const m = l.match(re)
        const prefix = m ? m[0] : ""
        items.push(l.slice(prefix.length).trim())
        i++
      }
      blocks.push({ kind: "list", ordered, items })
      continue
    }
    if (line.trim() === "") {
      i++
      continue
    }
    const para: string[] = []
    while (
      i < n &&
      (lines[i] ?? "").trim() !== "" &&
      !/^```/.test(lines[i] ?? "") &&
      !/^#{1,6}\s/.test(lines[i] ?? "") &&
      !bulletRe.test(lines[i] ?? "") &&
      !numberedRe.test(lines[i] ?? "") &&
      !/^>\s?/.test(lines[i] ?? "")
    ) {
      para.push(lines[i] ?? "")
      i++
    }
    blocks.push({ kind: "paragraph", text: para.join("\n") })
  }
  return blocks
}

/** Convenience: token stream → merged text (for tests / simple renderers). */
export function tokensToText(tokens: ProseToken[]): string {
  return tokens.map((t) => (t.type === "text" ? t.text : `{% ${t.node.name} /%}`)).join("")
}