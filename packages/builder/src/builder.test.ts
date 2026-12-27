import assert from "node:assert/strict"
import { test } from "node:test"

import {
  addNode,
  addOverlay,
  addScreen,
  BENTO_COLUMN_PRESETS,
  BLOCK_DEFINITIONS,
  BUILDER_PRESETS,
  canRedo,
  canUndo,
  checkDocument,
  commitHistory,
  createHistory,
  createNodeId,
  createPresetDocument,
  createShareLink,
  decodeShareLink,
  duplicateNode,
  exportAppManifest,
  exportCliInstall,
  exportDocumentJson,
  exportScreenTsx,
  exportStaticHtml,
  flushHistoryGroup,
  insertBesideNode,
  insertStackedNode,
  MOTION_PRESET_RECIPES,
  MOTION_PRESETS,
  moveNode,
  parseDocumentJson,
  redoHistory,
  removeNode,
  removeOverlay,
  removeScreen,
  reorderChildren,
  resizeBentoTile,
  setBackdrop,
  setBentoColumns,
  setNodeAction,
  shuffleChildren,
  tidyScreen,
  undoHistory,
  updateNode,
  updateNodeProps,
  validateDocument,
  wrapNodeInContainer,
  type BentoGridNode,
  type BentoTileNode,
  type ContainerNode,
  type WidgetNode,
} from "./index.ts"

test("all starter presets validate with zero schema or graph errors and no parenthetical UI labels", () => {
  assert.ok(BUILDER_PRESETS.length >= 7)
  assert.ok(BUILDER_PRESETS.some((p) => p.id === "bento-blank"))
  assert.ok(BUILDER_PRESETS.some((p) => p.id === "app-blank"))
  for (const preset of BUILDER_PRESETS) {
    assert.ok(!/[()]/.test(preset.title), `Preset title should not contain parentheses: ${preset.title}`)
    assert.ok(!/[()]/.test(preset.description), `Preset description should not contain parentheses: ${preset.description}`)
    const doc = preset.create()
    assert.deepEqual(validateDocument(doc), [], `Preset failed validation: ${preset.id}`)
  }
  for (const colPreset of BENTO_COLUMN_PRESETS) {
    assert.ok(!/[()]/.test(colPreset.label), `Column preset label should not contain parentheses: ${colPreset.label}`)
  }
  for (const def of BLOCK_DEFINITIONS) {
    assert.ok(!/[()]/.test(def.title), `Block title should not contain parentheses: ${def.title}`)
    assert.ok(!/[()]/.test(def.description), `Block description should not contain parentheses: ${def.description}`)
    for (const field of def.inspector) {
      assert.ok(!/[()]/.test(field.label), `Inspector label should not contain parentheses: ${field.label}`)
      for (const opt of field.options ?? []) {
        assert.ok(!/[()]/.test(opt.label), `Option label should not contain parentheses: ${opt.label}`)
      }
    }
  }
})

test("all block definitions pass their own Zod prop schemas and emit TSX + HTML", () => {
  assert.ok(BLOCK_DEFINITIONS.length >= 10)
  for (const def of BLOCK_DEFINITIONS) {
    const parsed = def.propSchema.safeParse(def.defaultProps)
    assert.equal(parsed.success, true, `Default props failed schema for ${def.type}`)
    const tsx = def.emitJsx(def.defaultProps)
    assert.ok(tsx.jsx.trim().length > 10, `Empty JSX for ${def.type}`)
    const html = def.emitHtml(def.defaultProps)
    assert.ok(html.includes("<"), `Invalid HTML for ${def.type}`)
  }
})

test("validator catches dangling node references, cycles, and oversized bento spans", () => {
  const doc = createPresetDocument("bento-product-12")
  const badRef = structuredClone(doc)
  badRef.screens[0]!.rootIds.push("does_not_exist")
  assert.ok(validateDocument(badRef).some((e) => e.includes("dangling")))

  const cyclic = structuredClone(doc)
  const grid = cyclic.nodes["bento_root"] as BentoGridNode
  grid.children.push("bento_root")
  assert.ok(validateDocument(cyclic).some((e) => e.includes("cycle")))

  const badSpan = structuredClone(doc)
  const firstTileId = (badSpan.nodes["bento_root"] as BentoGridNode).children[0]!
  const firstTile = badSpan.nodes[firstTileId] as BentoTileNode
  firstTile.span.md.colSpan = 10 // exceeds md cols (6)
  assert.ok(validateDocument(badSpan).some((e) => e.includes("exceeds parent grid cols")))
})

test("addNode, reorderChildren, shuffleChildren, resizeBentoTile, setBentoColumns, duplicateNode, removeNode", () => {
  let doc = createPresetDocument("bento-product-12")
  const gridBefore = doc.nodes["bento_root"] as BentoGridNode
  const initialCount = gridBefore.children.length

  // Add a new bento tile + widget
  const widgetId = createNodeId("w")
  const tileId = createNodeId("t")
  const widget: WidgetNode = {
    id: widgetId,
    kind: "widget",
    blockType: "kpi-card",
    props: { label: "NPS", value: "74", delta: "+4", positive: true, note: "Verified" },
  }
  const tile: BentoTileNode = {
    id: tileId,
    kind: "bento-tile",
    span: { sm: { colSpan: 1, rowSpan: 1 }, md: { colSpan: 3, rowSpan: 1 }, lg: { colSpan: 4, rowSpan: 1 } },
    variant: "card",
    padding: "none",
    children: [widgetId],
  }
  doc = addNode(doc, { kind: "node", nodeId: "bento_root" }, tile, 0, { [widgetId]: widget })
  assert.equal((doc.nodes["bento_root"] as BentoGridNode).children.length, initialCount + 1)
  assert.equal((doc.nodes["bento_root"] as BentoGridNode).children[0], tileId)
  assert.deepEqual(validateDocument(doc), [])

  // Resize tile (clamped safely to grid cols)
  doc = resizeBentoTile(doc, tileId, "lg", { colSpan: 99, rowSpan: 3 })
  assert.equal((doc.nodes[tileId] as BentoTileNode).span.lg.colSpan, 8)
  assert.equal((doc.nodes[tileId] as BentoTileNode).span.lg.rowSpan, 3)

  // Switch grid to 4-column preset — spans clamp cleanly and doc remains valid
  doc = setBentoColumns(doc, "bento_root", { sm: 1, md: 2, lg: 4 })
  assert.equal((doc.nodes[tileId] as BentoTileNode).span.lg.colSpan, 4)
  assert.deepEqual(validateDocument(doc), [])

  // Reorder + Shuffle
  doc = reorderChildren(doc, { kind: "node", nodeId: "bento_root" }, 0, 2)
  assert.equal((doc.nodes["bento_root"] as BentoGridNode).children[2], tileId)
  const beforeShuffle = [...(doc.nodes["bento_root"] as BentoGridNode).children]
  doc = shuffleChildren(doc, { kind: "node", nodeId: "bento_root" }, 42)
  assert.notDeepEqual((doc.nodes["bento_root"] as BentoGridNode).children, beforeShuffle)

  // Update props
  doc = updateNodeProps(doc, widgetId, { value: "81" })
  assert.equal((doc.nodes[widgetId] as WidgetNode).props.value, "81")

  // Duplicate subtree + remove
  const dup = duplicateNode(doc, tileId)
  assert.ok(dup.newId)
  doc = dup.doc
  assert.deepEqual(validateDocument(doc), [])

  // Move across parents (prevent moving into self)
  const unchanged = moveNode(doc, "bento_root", { kind: "node", nodeId: tileId })
  assert.equal(unchanged, doc)

  // Remove duplicated tile & verify descendant widget is garbage-collected
  const dupTile = doc.nodes[dup.newId!] as BentoTileNode
  const dupChildWidgetId = dupTile.children[0]!
  doc = removeNode(doc, dup.newId!)
  assert.equal(doc.nodes[dup.newId!], undefined)
  assert.equal(doc.nodes[dupChildWidgetId], undefined)
  assert.deepEqual(validateDocument(doc), [])
})

test("multi-screen add/remove and undo/redo history", () => {
  const initial = createPresetDocument("app-saas-dashboard")
  let hist = createHistory(initial)
  assert.equal(canUndo(hist), false)

  const added = addScreen(hist.present, { slug: "billing", title: "Billing", route: "/billing", rootIds: [] })
  hist = commitHistory(hist, added.doc)
  assert.equal(hist.present.screens.length, initial.screens.length + 1)
  assert.equal(canUndo(hist), true)

  hist = commitHistory(hist, removeScreen(hist.present, added.screenId))
  assert.equal(hist.present.screens.length, initial.screens.length)

  hist = undoHistory(hist)
  assert.equal(hist.present.screens.length, initial.screens.length + 1)
  assert.equal(canRedo(hist), true)

  hist = redoHistory(hist)
  assert.equal(hist.present.screens.length, initial.screens.length)

  // Rapid grouped commits coalesce into a single undo step; flushing starts a fresh step
  const firstTileId = (hist.present.nodes["bento_root"] as BentoGridNode).children[0]!
  const basePastLen = hist.past.length
  hist = commitHistory(hist, resizeBentoTile(hist.present, firstTileId, "lg", { colSpan: 3 }), { groupKey: "resize:1", now: 1000 })
  hist = commitHistory(hist, resizeBentoTile(hist.present, firstTileId, "lg", { colSpan: 4 }), { groupKey: "resize:1", now: 1200 })
  hist = commitHistory(hist, resizeBentoTile(hist.present, firstTileId, "lg", { colSpan: 5 }), { groupKey: "resize:1", now: 1500 })
  assert.equal(hist.past.length, basePastLen + 1)
  assert.equal((hist.present.nodes[firstTileId] as BentoTileNode).span.lg.colSpan, 5)

  hist = flushHistoryGroup(hist)
  hist = commitHistory(hist, resizeBentoTile(hist.present, firstTileId, "lg", { colSpan: 6 }), { groupKey: "resize:1", now: 1600 })
  assert.equal(hist.past.length, basePastLen + 2)
})

test("all 5 exporters produce clean, deterministic outputs and JSON round-trips", () => {
  const doc = createPresetDocument("app-saas-dashboard")

  const tsx = exportScreenTsx(doc)
  assert.ok(tsx.includes("export default function OverviewPage()"))
  assert.ok(tsx.includes("grid-cols-1 md:grid-cols-3 lg:grid-cols-6"))
  assert.ok(!tsx.includes("@navin_hill/ui-studio-builder"), "Exported TSX must have zero builder runtime lock-in")

  const html = exportStaticHtml(doc)
  assert.ok(html.startsWith("<!doctype html>"))
  assert.ok(html.includes("--background:"))
  assert.ok(html.includes("us-bento"))
  assert.ok(html.includes("Studio Analytics"))

  const darkHtml = exportStaticHtml(doc, { dark: true })
  assert.ok(darkHtml.includes('<html lang="en" class="dark">'))

  const cli = exportCliInstall(doc)
  assert.ok(cli.includes("pnpm add"))
  assert.ok(cli.includes("/r/theme-default-css.json"))
  assert.ok(cli.includes("/r/evil-recharts-area-chart.json"))

  const manifest = exportAppManifest(doc)
  assert.ok(manifest.includes("import type { AppManifest } from '@navin_hill/ui-studio-shell/manifest'"))
  assert.ok(manifest.includes("appId: 'studio-analytics'"))

  const json = exportDocumentJson(doc)
  const roundTrip = parseDocumentJson(json)
  assert.equal(roundTrip.ok, true)
  if (roundTrip.ok) assert.equal(roundTrip.doc.id, doc.id)
})

test("bottom-up composition: insertBesideNode (x-axis), insertStackedNode (y-axis), wrap, backdrop, overlays, triggers, tidy, and share link", async () => {
  let doc = createPresetDocument("studio-flow-starter")
  assert.deepEqual(validateDocument(doc), [])

  // Insert a third button beside btn_share inside the existing horizontal row
  const extraBtn: WidgetNode = {
    id: createNodeId("btn"),
    kind: "widget",
    label: "Export",
    blockType: "ui-button",
    props: { label: "Export", icon: "download", variant: "outline", size: "sm", fullWidth: false, pill: true },
  }
  doc = insertBesideNode(doc, "btn_share", extraBtn, "right")
  const row = doc.nodes["row_actions"] as ContainerNode
  assert.equal(row.children.length, 3)
  assert.equal(row.children[2], extraBtn.id)

  // Insert a button beside detail_heading (not in a horizontal row yet) -> auto-wraps into a horizontal stack
  const badge: WidgetNode = {
    id: createNodeId("badge"),
    kind: "widget",
    label: "New",
    blockType: "ui-badge",
    props: { label: "New", icon: "sparkles", variant: "secondary", checked: false },
  }
  doc = insertBesideNode(doc, "detail_heading", badge, "right")
  const detailCard = doc.nodes["detail_card"] as ContainerNode
  const wrappedRow = doc.nodes[detailCard.children[0]!] as ContainerNode
  assert.equal(wrappedRow.kind, "container")
  assert.equal(wrappedRow.layout.type, "stack")
  if (wrappedRow.layout.type === "stack") assert.equal(wrappedRow.layout.direction, "horizontal")
  assert.deepEqual(wrappedRow.children, ["detail_heading", badge.id])

  // Removing badge unwraps the anonymous 1-child horizontal wrapper cleanly
  doc = removeNode(doc, badge.id)
  assert.equal((doc.nodes["detail_card"] as ContainerNode).children[0], "detail_heading")
  assert.equal(doc.nodes[wrappedRow.id], undefined)

  // Stacked vertical insert + backdrop binding + overlay CRUD + trigger binding
  const divider: WidgetNode = {
    id: createNodeId("div"),
    kind: "widget",
    label: "Divider",
    blockType: "ui-divider",
    props: { label: "" },
  }
  doc = insertStackedNode(doc, "detail_copy", divider, "bottom")
  assert.ok((doc.nodes["detail_card"] as ContainerNode).children.includes(divider.id))

  doc = setBackdrop(doc, { kind: "screen", screenId: "screen_home" }, { kind: "pattern", variant: "dots", opacity: 60 })
  assert.equal(doc.screens[0]!.backdrop?.variant, "dots")

  const ov = addOverlay(doc, { title: "Filters", kind: "sheet", side: "right", rootIds: [] })
  doc = ov.doc
  doc = setNodeAction(doc, extraBtn.id, "click", { kind: "open-overlay", overlayId: ov.overlayId, transition: "slide" })
  assert.deepEqual(validateDocument(doc), [])

  // Diagnostic check warns on unused overlays after removing the trigger
  doc = setNodeAction(doc, extraBtn.id, "click", undefined)
  const report = checkDocument(doc)
  assert.equal(report.errors.length, 0)
  assert.ok(report.warnings.some((w) => w.path.includes(ov.overlayId)))

  // Wrap in container + Tidy
  const wrapped = wrapNodeInContainer(doc, "detail_back", { surface: "panel" })
  doc = wrapped.doc
  assert.ok(wrapped.containerId)
  doc = removeOverlay(doc, ov.overlayId)
  doc = tidyScreen(doc, "screen_home")
  assert.deepEqual(validateDocument(doc), [])

  // Share link round-trip (raw deflate + base64url)
  const link = await createShareLink(doc, "http://127.0.0.1:4330")
  assert.ok(link.includes("#/builders/studio?docz=") || link.includes("#/builders/studio?doc="))
  const decoded = await decodeShareLink(link)
  assert.ok(decoded)
  assert.equal(decoded!.id, doc.id)
  assert.equal(decoded!.screens.length, doc.screens.length)
})

test("motion presets map to curated recipes and export zero-JS data-motion hooks", () => {
  assert.deepEqual([...MOTION_PRESETS], ["none", "fade-up", "scale-in", "slide-in"])
  assert.equal(MOTION_PRESET_RECIPES.none, null)
  assert.equal(MOTION_PRESET_RECIPES["fade-up"], "reveal-up")
  assert.equal(MOTION_PRESET_RECIPES["scale-in"], "reveal-scale")
  assert.equal(MOTION_PRESET_RECIPES["slide-in"], "reveal-left")

  let doc = createPresetDocument("bento-product-12")
  const rootId = doc.screens[0]!.rootIds[0]!
  doc = updateNode(doc, rootId, (node) => ({ ...node, motion: { preset: "fade-up", delayMs: 120 } }))
  assert.deepEqual(validateDocument(doc), [])

  const html = exportStaticHtml(doc)
  assert.ok(html.includes('data-motion="reveal-up"'), "static HTML should carry the recipe id")
  assert.ok(html.includes("animation-delay:120ms"), "static HTML should carry the delay")
  assert.ok(html.includes("@keyframes us-motion-reveal-up"))
  assert.ok(html.includes("prefers-reduced-motion: no-preference"))

  const tsx = exportScreenTsx(doc)
  assert.ok(tsx.includes('data-motion="reveal-up"'))
  assert.ok(tsx.includes('animationDelay: "120ms"'))

  const unmoved = updateNode(doc, rootId, (node) => ({ ...node, motion: { preset: "none" } }))
  assert.ok(!exportStaticHtml(unmoved).includes('data-motion="reveal-up" style='))
})
