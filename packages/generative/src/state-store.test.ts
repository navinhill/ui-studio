import { test } from "node:test"
import assert from "node:assert/strict"
import { StateStore, joinPointer, parsePointer } from "./state-store.ts"

test("parsePointer/joinPointer handle RFC 6901 escapes", () => {
  assert.deepEqual(parsePointer(""), [])
  assert.deepEqual(parsePointer("/a/b~1c~0d"), ["a", "b/c~d"])
  assert.throws(() => parsePointer("no-slash"), /Invalid JSON Pointer/)
  assert.equal(joinPointer("", "a", 0, "b/c"), "/a/0/b~1c")
})

test("StateStore get/set creates intermediate containers and notifies", () => {
  const store = new StateStore()
  let notified = 0
  store.subscribe(() => { notified += 1 })
  const diags = store.set("/rows/0/name", "alpha")
  assert.deepEqual(diags, [])
  assert.equal(store.get("/rows/0/name"), "alpha")
  assert.equal(notified, 1)
  store.set("/rows/1", { name: "beta" })
  assert.deepEqual(store.get("/rows"), [{ name: "alpha" }, { name: "beta" }])
})

test("StateStore rejects prototype keys on write", () => {
  const store = new StateStore()
  const poisoned = JSON.parse('{"__proto__":{"admin":true}}')
  const diags = store.set("/x", poisoned)
  assert.ok(diags.length > 0)
  assert.equal((store.snapshot() as { x?: unknown }).x, undefined)
})

test("applyPatch implements add/replace/remove/move/copy/test with diagnostics", () => {
  const store = new StateStore({ count: 1, items: ["a", "b"] })
  assert.deepEqual(store.applyPatch([{ op: "add", path: "/count", value: 2 }]), [])
  assert.equal(store.get("/count"), 2)

  // replace on a missing target fails
  const failDiags = store.applyPatch([{ op: "replace", path: "/missing", value: 1 }])
  assert.equal(failDiags[0]!.code, "patch-failed")

  assert.deepEqual(store.applyPatch([{ op: "copy", from: "/count", path: "/countCopy" }]), [])
  assert.equal(store.get("/countCopy"), 2)
  assert.deepEqual(store.applyPatch([{ op: "move", from: "/countCopy", path: "/moved" }]), [])
  assert.equal(store.get("/moved"), 2)
  assert.equal(store.get("/countCopy"), undefined)

  assert.deepEqual(store.applyPatch([{ op: "remove", path: "/items/0" }]), [])
  assert.deepEqual(store.get("/items"), ["b"])

  const testDiags = store.applyPatch([{ op: "test", path: "/count", value: 1 }])
  assert.equal(testDiags[0]!.code, "patch-failed")
  assert.deepEqual(store.applyPatch([{ op: "test", path: "/count", value: 2 }]), [])
})