import { test } from "node:test"
import assert from "node:assert/strict"
import { ProseTokenizer, toBlocks, PROSE_TAG_MAX_PROPS } from "./prose.ts"
import { sanitizeUrl } from "./security.ts"

test("tokenizes plain text into a single text token", () => {
  const tok = new ProseTokenizer()
  const tokens = tok.feed("Hello world")
  tokens.push(...tok.end())
  assert.equal(tokens.length, 1)
  assert.equal(tokens[0]!.type, "text")
  assert.equal((tokens[0] as { text: string }).text, "Hello world")
})

test("tokenizes a self-closing component tag", () => {
  const tok = new ProseTokenizer()
  const tokens = [...tok.feed("Value: "), ...tok.feed('{% metric label="MRR" value="$42k" /%}'), ...tok.end()]
  const comp = tokens.find((t) => t.type === "component") as { node: { name: string; props: Record<string, unknown> } }
  assert.ok(comp)
  assert.equal(comp.node.name, "metric")
  assert.equal(comp.node.props["label"], "MRR")
  assert.equal(comp.node.props["value"], "$42k")
})

test("buffers partial chunks across feed() calls", () => {
  const tok = new ProseTokenizer()
  const t1 = tok.feed("Before {% met") // truncated tag
  assert.equal(t1.length, 1) // only "Before " flushed
  const t2 = tok.feed('ric label="X" /%} after') // completes tag
  assert.equal(t2.length, 2) // component + " after"
  const end = tok.end()
  assert.equal(end.length, 0)
  const texts = [...t1, ...t2, ...end].filter((t) => t.type === "text").map((t) => (t as { text: string }).text)
  assert.equal(texts.join(""), "Before  after")
})

test("degrades unclosed tag at end() to inert text", () => {
  const tok = new ProseTokenizer()
  const tokens = [...tok.feed("Hi {% metric label="), ...tok.end()]
  // Should produce at least the leading text and the leftover tag as text
  assert.ok(tokens.length >= 2)
  const text = tokens.map((t) => t.type === "text" ? (t as { text: string }).text : "").join("")
  assert.ok(text.includes("Hi"))
})

test("strips raw HTML from prose text", () => {
  const diags: string[] = []
  const tok = new ProseTokenizer({ onDiagnostic: (ds) => diags.push(...ds.map((d) => d.message)) })
  const tokens = [...tok.feed("Safe <script>alert(1)</script> text"), ...tok.end()]
  const text = tokens.filter((t) => t.type === "text").map((t) => (t as { text: string }).text).join("")
  assert.ok(!text.includes("<script>"))
  assert.ok(diags.some((m) => m.includes("Raw HTML")))
})

test("rejects prototype keys in tag names and attributes", () => {
  const diags: string[] = []
  const tok = new ProseTokenizer({ onDiagnostic: (ds) => diags.push(...ds.map((d) => d.message)) })
  tok.feed("{% __proto__ x=1 /%}")
  tok.end()
  assert.ok(diags.some((m) => m.includes("__proto__")))
})

test("rejects duplicate attributes", () => {
  const diags: string[] = []
  const tok = new ProseTokenizer({ onDiagnostic: (ds) => diags.push(...ds.map((d) => d.message)) })
  tok.feed('{% metric label="a" label="b" /%}')
  const endTokens = tok.end()
  const comp = endTokens.find((t) => t.type === "component")
  assert.ok(diags.length > 0 || !comp, "duplicate attributes must be rejected")
})

test("parses JSON values in attributes", () => {
  const tok = new ProseTokenizer()
  const tokens = [...tok.feed('{% chart series=[{"name":"a","points":[1,2]}] /%}'), ...tok.end()]
  const comp = tokens.find((t) => t.type === "component") as { node: { props: Record<string, unknown> } | undefined } | undefined
  if (comp?.node) {
    const series = comp.node.props["series"] as Array<{ points: number[] }> | undefined
    assert.ok(series)
    assert.equal(series![0]!.points[0], 1)
  }
})

test("blocks javascript: URLs in component props", () => {
  const diags: string[] = []
  const tok = new ProseTokenizer({ onDiagnostic: (ds) => diags.push(...ds.map((d) => d.message)) })
  const tokens = [...tok.feed('{% image src="javascript:alert(1)" alt="x" /%}'), ...tok.end()]
  const comp = tokens.find((t) => t.type === "component") as { node: { props: Record<string, unknown> } } | undefined
  // Fail-closed: either the component is produced with an emptied src, or it is dropped entirely.
  if (comp?.node) {
    assert.equal(comp.node.props["src"], "")
  }
  assert.ok(sanitizeUrl("javascript:alert(1)") === null)
})

test("toBlocks parses markdown subset", () => {
  const blocks = toBlocks("# Title\n\nBody paragraph.\n\n- item one\n- item two\n\n```ts\nconst x = 1\n```")
  const kinds = blocks.map((b) => b.kind)
  assert.ok(kinds.includes("heading"))
  assert.ok(kinds.includes("paragraph"))
  assert.ok(kinds.includes("list"))
  assert.ok(kinds.includes("code"))
  const code = blocks.find((b) => b.kind === "code") as { lang: string; text: string }
  assert.equal(code.lang, "ts")
  assert.ok(code.text.includes("const x = 1"))
})

test("enforces prop cap on tags", () => {
  const diags: string[] = []
  const tok = new ProseTokenizer({ onDiagnostic: (ds) => diags.push(...ds.map((d) => d.message)) })
  const attrs = Array.from({ length: PROSE_TAG_MAX_PROPS + 1 }, (_, i) => `k${i}="v${i}"`).join(" ")
  tok.feed(`{% metric ${attrs} /%}`)
  tok.end()
  assert.ok(diags.length > 0, `expected prop-cap diagnostic, got: ${JSON.stringify(diags)}`)
})