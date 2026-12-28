import { test } from "node:test"
import assert from "node:assert/strict"
import {
  DEFAULT_UI_CATALOG,
  getCatalogSchemas,
  listCatalogSummary,
  renderCatalogPrompt,
  validateComponentProps,
} from "./catalog.ts"

test("catalog summary lists every component with container flags", () => {
  const summary = listCatalogSummary()
  assert.ok(summary.length >= 15)
  const stack = summary.find((s) => s.id === "stack")
  assert.equal(stack?.container, true)
  const metric = summary.find((s) => s.id === "metric")
  assert.equal(metric?.container, false)
})

test("getCatalogSchemas emits JSON-Schema-2020-12 and skips unknown ids", () => {
  const schemas = getCatalogSchemas(["metric", "does-not-exist"])
  assert.ok("metric" in schemas)
  assert.ok(!("does-not-exist" in schemas))
  const metricSchema = schemas["metric"] as { $schema?: string; properties?: Record<string, unknown>; required?: string[] }
  assert.equal(metricSchema.$schema, "https://json-schema.org/draft/2020-12/schema")
  assert.deepEqual(metricSchema.required, ["label", "value"])
  // Must be JSON-serializable (it gets embedded in agent prompts).
  assert.doesNotThrow(() => JSON.stringify(schemas))
})

test("renderCatalogPrompt respects verbosity levels", () => {
  const summary = renderCatalogPrompt({ verbosity: "summary" })
  assert.ok(summary.includes("ui-studio/default@1"))
  assert.ok(!summary.includes("json-schema"))
  const standard = renderCatalogPrompt({ verbosity: "standard" })
  assert.ok(standard.includes("json-schema"))
  const full = renderCatalogPrompt({ verbosity: "full" })
  assert.ok(full.includes("fail-closed"))
  assert.ok(DEFAULT_UI_CATALOG.components.length > 0)
})

test("validateComponentProps is fail-closed on unknown components and bad props", () => {
  const unknown = validateComponentProps("evil-widget", {})
  assert.equal(unknown.ok, false)
  assert.equal(unknown.ok === false && unknown.diagnostics[0]!.code, "unknown-component")

  const missing = validateComponentProps("metric", { label: "x" })
  assert.equal(missing.ok, false)
  assert.equal(missing.ok === false && missing.diagnostics[0]!.code, "invalid-props")

  const badType = validateComponentProps("progress", { value: "not-a-number" })
  assert.equal(badType.ok, false)

  const ok = validateComponentProps("metric", { label: "MRR", value: "$42k" })
  assert.equal(ok.ok, true)
  // Unknown keys are stripped, never passed through.
  const stripped = validateComponentProps("metric", { label: "MRR", value: "$1", evil: "<script>" })
  assert.equal(stripped.ok, true)
  assert.equal(stripped.ok === true && "evil" in stripped.value, false)
})