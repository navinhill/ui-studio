import { test } from "node:test"
import assert from "node:assert/strict"
import { createDefaultTheme } from "@navin_hill/ui-studio-theme"
import { surfaceToStudioDocument, type SurfaceToStudioResult } from "./studio-bridge.ts"
import type { ResolvedComponent } from "./surface.ts"

const theme = createDefaultTheme()

function leaf(id: string, component: string, props: Record<string, unknown> = {}): ResolvedComponent {
  return { id, component, props, children: [] }
}

test("maps a heading component to a ui-text widget", () => {
  const tree = leaf("h1", "heading", { text: "Hello", level: 2 })
  const result: SurfaceToStudioResult = surfaceToStudioDocument(tree, { theme, name: "Test" })
  assert.equal(result.validationErrors.length, 0)
  const screen = result.document.screens[0]!
  assert.ok(screen.rootIds.length > 0)
  const node = result.document.nodes[screen.rootIds[0]!]!
  assert.equal(node.kind, "widget")
  assert.equal((node as { props: Record<string, unknown> }).props["text"], "Hello")
})

test("maps a card with title to a container plus synthesized heading", () => {
  const tree = leaf("c1", "card", { title: "Card Title" })
  const result: SurfaceToStudioResult = surfaceToStudioDocument(tree, { theme, name: "Test" })
  assert.equal(result.validationErrors.length, 0)
  const cardNode = result.document.nodes["c1"]!
  assert.equal(cardNode.kind, "container")
  const headingId = "c1-title"
  assert.ok(result.document.nodes[headingId])
  assert.equal(result.document.nodes[headingId]!.kind, "widget")
})

test("fail-closes on an unmapped component (diagnostic + skip)", () => {
  const tree = leaf("bad", "evil-widget")
  const result: SurfaceToStudioResult = surfaceToStudioDocument(tree, { theme, name: "Test" })
  assert.ok(result.diagnostics.some((d) => d.code === "bridge-unmapped"))
  assert.equal(result.document.screens[0]!.rootIds.length, 0)
})

test("returns an empty document for a null tree", () => {
  const result: SurfaceToStudioResult = surfaceToStudioDocument(null, { theme, name: "Empty" })
  assert.equal(Object.keys(result.document.nodes).length, 0)
  assert.ok(result.diagnostics.some((d) => d.code === "bridge-empty"))
})

test("passes theme through to the StudioDocument", () => {
  const tree = leaf("h1", "text", { text: "x" })
  const result: SurfaceToStudioResult = surfaceToStudioDocument(tree, { theme, name: "Test" })
  assert.equal(result.document.theme, theme)
})

test("uses custom id and slug when provided", () => {
  const tree = leaf("h1", "text", { text: "x" })
  const result: SurfaceToStudioResult = surfaceToStudioDocument(tree, { theme, name: "Custom", id: "doc-99", slug: "custom-slug" })
  assert.equal(result.document.id, "doc-99")
  assert.equal(result.document.app.slug, "custom-slug")
  assert.equal(result.document.app.baseRoute, "/custom-slug")
})