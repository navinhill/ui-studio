/**
 * Fail-closed security primitives for generative UI input.
 *
 * Every generative payload (A2UI envelopes, prose tags, JSONL patches) passes
 * through these helpers before it can reach a component prop, a URL sink, or
 * the StateStore. Nothing here touches React, the DOM, or any runtime — pure
 * data-in / diagnostics-out.
 */

/** Keys that can poison object prototypes when used as property names. */
export const PROTOTYPE_KEYS: ReadonlySet<string> = new Set(["__proto__", "constructor", "prototype"])

/** Hard budget for chained action dispatch (roadmap §Plane 2: 64-step budget). */
export const ACTION_CHAIN_BUDGET = 64

export interface Diagnostic {
  /** Machine-readable diagnostic code. */
  code: string
  message: string
  /** JSON-Pointer-ish location of the offending value, when known. */
  path?: string
}

/** Deep-scan any parsed JSON value for prototype-poisoning keys. */
export function findPrototypeKeys(value: unknown, basePath = ""): Diagnostic[] {
  const out: Diagnostic[] = []
  if (Array.isArray(value)) {
    value.forEach((item, i) => out.push(...findPrototypeKeys(item, `${basePath}/${i}`)))
    return out
  }
  if (value !== null && typeof value === "object") {
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      const loc = `${basePath}/${key}`
      if (PROTOTYPE_KEYS.has(key)) {
        out.push({ code: "prototype-key", message: `Rejected prototype-poisoning key "${key}"`, path: loc })
        continue
      }
      out.push(...findPrototypeKeys(child, loc))
    }
  }
  return out
}

/**
 * `JSON.parse` that refuses payloads containing prototype-poisoning keys.
 * Standard `JSON.parse` happily creates `"__proto__"` own-properties; we reject
 * the whole document instead (fail closed).
 */
export function parseJsonSafe(text: string): { ok: true; value: unknown } | { ok: false; diagnostic: Diagnostic } {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (err) {
    return { ok: false, diagnostic: { code: "invalid-json", message: err instanceof Error ? err.message : String(err) } }
  }
  const bad = findPrototypeKeys(value)
  if (bad.length > 0) return { ok: false, diagnostic: bad[0]! }
  return { ok: true, value }
}

const UNSAFE_URL_PROTOCOL = /^(javascript|vbscript|data|blob|file):/i

/**
 * URL sanitizer for any agent-supplied href/src.
 *
 * Allows: `http:`, `https:`, `mailto:`, `tel:`, root-relative paths (`/x`),
 * and `data:image/{png,jpeg,gif,webp,avif};base64` for image sinks.
 * Rejects everything else (including protocol-relative `//host`, which can
 * smuggle an origin) by returning `null`.
 */
export function sanitizeUrl(url: unknown, opts: { allowImageData?: boolean } = {}): string | null {
  if (typeof url !== "string") return null
  const trimmed = url.trim()
  if (trimmed.length === 0) return null
  if (trimmed.startsWith("//")) return null
  if (UNSAFE_URL_PROTOCOL.test(trimmed)) {
    if (opts.allowImageData && /^data:image\/(png|jpeg|jpg|gif|webp|avif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
      return trimmed
    }
    return null
  }
  // Relative paths and fragment/anchor links are fine as long as they do not
  // start with a second slash (protocol-relative) — checked above.
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^(https?|mailto|tel):/i.test(trimmed)) return null
  return trimmed
}

/** Coerce a resolved dynamic value to a display string using the A2UI v1.0 rules. */
export function coerceDisplayString(value: unknown): string {
  if (value === null || value === undefined) return ""
  if (typeof value === "string") return value
  if (typeof value === "boolean") return value ? "true" : "false"
  if (typeof value === "number") return Number.prototype.toString.call(value)
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

/** Consume one step from a 64-step action-chain budget. Returns false when exhausted. */
export class ActionBudget {
  readonly limit: number
  private remaining: number

  constructor(limit: number = ACTION_CHAIN_BUDGET) {
    this.limit = limit
    this.remaining = limit
  }

  consume(): boolean {
    if (this.remaining <= 0) return false
    this.remaining -= 1
    return true
  }

  get exhausted(): boolean {
    return this.remaining <= 0
  }

  reset(): void {
    this.remaining = this.limit
  }
}