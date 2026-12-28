import { test } from "node:test"
import assert from "node:assert/strict"
import { A2UiTranslator, CreateSurfaceSchema, UpdateComponentsSchema } from "./a2ui.ts"
import { StateStore } from "./state-store.ts"

test("ingests a valid createSurface envelope and builds a surface", () => {
  const translator = new A2UiTranslator()
  const diags = translator.ingest({
    surfaceId: "s1",
    catalogId: "ui-studio/default@1",
    components: [
      { id: "k1", component: "metric", label: "MRR", value: "$42k" },
      { id: "root", component: "stack", direction: "vertical", gap: 4, children: ["k1"] },
    ],
  })
  assert.equal(diags.length, 0)
  const surface = translator.getSurface("s1")
  assert.ok(surface)
  assert.equal(surface!.model.components.get("root")!.component, "stack")
  assert.equal(surface!.model.components.get("k1")!.component, "metric")
  assert.equal(surface!.model.components.get("k1")!.props["value"], "$42k")
})

test("rejects malformed JSON envelope strings", () => {
  const translator = new A2UiTranslator()
  const diags = translator.ingest("{not json")
  assert.equal(diags.length, 1)
  assert.equal(diags[0]!.code, "invalid-json")
})

test("rejects A2UI 0.9 legacy keys", () => {
  const translator = new A2UiTranslator()
  const diags = translator.ingest({ surfaceUpdate: { surfaceId: "s1" } })
  assert.equal(diags.length, 1)
  assert.ok(diags[0]!.code === "a2ui-legacy")
})

test("rejects prototype keys in envelope payload", () => {
  const translator = new A2UiTranslator()
  const diags = translator.ingest(JSON.parse('{"surfaceId":"s1","__proto__":{}}'))
  assert.equal(diags.length, 1)
  assert.equal(diags[0]!.code, "prototype-key")
})

test("createSurface on an active surfaceId returns INTEGRITY_ERROR", () => {
  const translator = new A2UiTranslator()
  translator.ingest({ surfaceId: "s1", components: [{ id: "root", component: "stack", children: [] }] })
  // A second createSurface (no components) on an active surface → INTEGRITY_ERROR
  const diags = translator.ingest({ surfaceId: "s1", catalogId: "ui-studio/default@1" })
  assert.ok(diags.some((d) => d.code === "INTEGRITY_ERROR"))
})

test("updateComponents on known surface updates components", () => {
  const translator = new A2UiTranslator()
  // Create surface with root + child in one message (single-message instantiation)
  const diags1 = translator.ingest({
    surfaceId: "s1",
    components: [
      { id: "k1", component: "metric", label: "MRR", value: "$42k" },
      { id: "root", component: "stack", children: ["k1"] },
    ],
  })
  assert.equal(diags1.length, 0)
  // Then update the metric via updateComponents
  const diags2 = translator.ingest({
    surfaceId: "s1",
    components: [{ id: "k1", component: "metric", label: "MRR", value: "$99k" }],
  })
  assert.equal(diags2.length, 0)
  const surface = translator.getSurface("s1")
  assert.equal(surface!.model.components.get("k1")!.props["value"], "$99k")
})

test("updateDataModel writes to the surface store", () => {
  const translator = new A2UiTranslator()
  translator.ingest({ surfaceId: "s1", dataModel: { kpi: { value: 1 } }, components: [{ id: "root", component: "stack", children: [] }] })
  const diags = translator.ingest({ surfaceId: "s1", path: "/kpi/value", value: 2 })
  assert.equal(diags.length, 0)
  const store = translator.getSurface("s1")!.store
  assert.equal(store.get("/kpi/value"), 2)
})

test("deleteSurface removes an active surface", () => {
  const translator = new A2UiTranslator()
  translator.ingest({ surfaceId: "s1", components: [{ id: "root", component: "stack", children: [] }] })
  assert.ok(translator.getSurface("s1"))
  translator.ingest({ surfaceId: "s1" })
  assert.equal(translator.getSurface("s1"), undefined)
})

test("deleteSurface on unknown surface returns unknown-surface diagnostic", () => {
  const translator = new A2UiTranslator()
  const diags = translator.ingest({ surfaceId: "ghost" })
  assert.ok(diags.some((d) => d.code === "unknown-surface"))
})

test("dispatchAction consumes budget and emits intent", () => {
  let intent: { actionId: string; params: Record<string, unknown>; surfaceId?: string } | null = null
  const translator = new A2UiTranslator({ onAction: (i) => { intent = i } })
  const diags = translator.dispatchAction({ action: { name: "submit", surfaceId: "s1", context: { x: 1 } } })
  assert.equal(diags.length, 0)
  assert.ok(intent !== null)
  const resolvedIntent = intent as { actionId: string; params: Record<string, unknown>; surfaceId?: string }
  assert.equal(resolvedIntent.actionId, "submit")
  assert.equal(resolvedIntent.surfaceId, "s1")
})

test("CreateSurfaceSchema and UpdateComponentsSchema validate correctly", () => {
  assert.ok(CreateSurfaceSchema.safeParse({ surfaceId: "s1" }).success)
  assert.equal(CreateSurfaceSchema.safeParse({}).success, false) // surfaceId required
  assert.ok(UpdateComponentsSchema.safeParse({ surfaceId: "s1", components: [] }).success)
  assert.equal(UpdateComponentsSchema.safeParse({ surfaceId: "s1" }).success, false) // components required
})