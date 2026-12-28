import { test } from "node:test"
import assert from "node:assert/strict"
import { JsonlPatchCompiler } from "./patches.ts"
import { StateStore } from "./state-store.ts"

test("JsonlPatchCompiler buffers partial chunks until newline", () => {
  const store = new StateStore()
  const compiler = new JsonlPatchCompiler(store)
  compiler.feed('{"op":"add","path":"/status",')
  assert.equal(store.get("/status"), undefined) // incomplete line not applied
  compiler.feed('"value":"ok"}\n')
  assert.equal(store.get("/status"), "ok")
})

test("JsonlPatchCompiler applies batches and flushes on end()", () => {
  const store = new StateStore({ n: 0 })
  const applied: number[] = []
  const compiler = new JsonlPatchCompiler(store, { onApplied: (ops) => applied.push(ops) })
  compiler.feed('{"op":"replace","path":"/n","value":1}\n')
  compiler.feed('[{"op":"add","path":"/list","value":[1,2]},{"op":"add","path":"/list/2","value":3}]\n')
  compiler.end()
  assert.deepEqual(store.get("/n"), 1)
  assert.deepEqual(store.get("/list"), [1, 2, 3])
  assert.deepEqual(applied, [1, 2])
})

test("JsonlPatchCompiler reports malformed lines without throwing", () => {
  const store = new StateStore()
  const diags: Array<{ code: string; line: number }> = []
  const compiler = new JsonlPatchCompiler(store, {
    onDiagnostics: (ds, line) => diags.push(...ds.map((d) => ({ code: d.code, line }))),
  })
  compiler.feed("not json\n")
  compiler.feed('{"op":"fly","path":"/x"}\n')
  compiler.feed('{"op":"remove","path":"/missing"}\n')
  compiler.feed('{"op":"add","path":"/ok","value":true}\n')
  assert.equal(store.get("/ok"), true)
  assert.ok(diags.some((d) => d.code === "invalid-json"))
  assert.ok(diags.some((d) => d.code === "patch-invalid"))
  assert.ok(diags.some((d) => d.code === "patch-failed"))
  // A failed op does not stop later ops on the same line/store.
  assert.equal(store.get("/missing"), undefined)
})