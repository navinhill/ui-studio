import { test } from "node:test"
import assert from "node:assert/strict"
import { ActionBudget, findPrototypeKeys, parseJsonSafe, sanitizeUrl } from "./security.ts"

test("findPrototypeKeys catches __proto__/constructor/prototype at any depth", () => {
  assert.deepEqual(findPrototypeKeys({ ok: 1 }), [])
  const nested = JSON.parse('{"a":{"b":{"__proto__":{"x":1}}}}')
  const diags = findPrototypeKeys(nested)
  assert.equal(diags.length, 1)
  assert.ok(diags[0]!.message.includes("__proto__"))
  assert.ok(findPrototypeKeys(JSON.parse('{"constructor":{}}')).length > 0)
  assert.ok(findPrototypeKeys(JSON.parse('["safe",{"prototype":1}]')).length > 0)
})

test("parseJsonSafe never throws and reports malformed JSON", () => {
  assert.deepEqual(parseJsonSafe('{"a":1}'), { ok: true, value: { a: 1 } })
  const bad = parseJsonSafe("{nope")
  assert.equal(bad.ok, false)
  assert.equal(bad.ok === false && bad.diagnostic.code, "invalid-json")
  assert.ok(parseJsonSafe('{"__proto__":{}}').ok === false)
})

test("sanitizeUrl blocks javascript:/data:/blob: and protocol-relative URLs", () => {
  assert.equal(sanitizeUrl("https://example.com/a"), "https://example.com/a")
  assert.equal(sanitizeUrl("mailto:a@b.c"), "mailto:a@b.c")
  assert.equal(sanitizeUrl("/relative/path"), "/relative/path")
  assert.equal(sanitizeUrl("#anchor"), "#anchor")
  assert.equal(sanitizeUrl("javascript:alert(1)"), null)
  assert.equal(sanitizeUrl("JaVaScRiPt:alert(1)"), null)
  assert.equal(sanitizeUrl("data:text/html,<script>"), null)
  assert.equal(sanitizeUrl("blob:https://evil"), null)
  assert.equal(sanitizeUrl("//evil.com/x"), null)
  assert.equal(sanitizeUrl(42), null)
  assert.equal(
    sanitizeUrl("data:image/png;base64,iVBORw0KGgo=", { allowImageData: true }),
    "data:image/png;base64,iVBORw0KGgo=",
  )
})

test("ActionBudget enforces the 64-step chain cap", () => {
  const budget = new ActionBudget(2)
  assert.equal(budget.consume(), true)
  assert.equal(budget.consume(), true)
  assert.equal(budget.consume(), false)
  assert.equal(new ActionBudget().limit, 64)
})