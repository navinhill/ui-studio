import assert from "node:assert/strict"
import { test } from "node:test"

import {
  addNode,
  addScreen,
  BENTO_COLUMN_PRESETS,
  BLOCK_DEFINITIONS,
  BUILDER_PRESETS,
  canRedo,
  canUndo,
  commitHistory,
  createHistory,
  createNodeId,
  createPresetDocument,
  duplicateNode,
  exportAppManifest,
  exportCliInstall,
  exportDocumentJson,
  exportScreenTsx,
  exportStaticHtml,
  flushHistoryGroup,
  moveNode,
  parseDocumentJson,
  redoHistory,
  removeNode,
  removeScreen,
  reorderChildren,
  resizeBentoTile,
  setBentoColumns,
  shuffleChildren,
  undoHistory,
  updateNodeProps,
  validateDocument,
  type BentoGridNode,
  type BentoTileNode,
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
  assert.equal((doc.nodes[tileId] as BentoTileNode).span.lg.colSpan, 12)
  assert.equal((doc.nodes[tileId] as BentoTileNode).span.lg.rowSpan, 3)

  // Switch grid to 3-column preset — spans clamp cleanly and doc remains valid
  doc = setBentoColumns(doc, "bento_root", { sm: 1, md: 2, lg: 3 })
  assert.equal((doc.nodes[tileId] as BentoTileNode).span.lg.colSpan, 3)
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
  hist = commitHistory(hist, resizeBentoTile(hist.present, firstTileId, "lg", { colSpan: 5 }), { groupKey: "resize:1", now: 1000 })
  hist = commitHistory(hist, resizeBentoTile(hist.present, firstTileId, "lg", { colSpan: 6 }), { groupKey: "resize:1", now: 1200 })
  hist = commitHistory(hist, resizeBentoTile(hist.present, firstTileId, "lg", { colSpan: 7 }), { groupKey: "resize:1", now: 1500 })
  assert.equal(hist.past.length, basePastLen + 1)
  assert.equal((hist.present.nodes[firstTileId] as BentoTileNode).span.lg.colSpan, 7)

  hist = flushHistoryGroup(hist)
  hist = commitHistory(hist, resizeBentoTile(hist.present, firstTileId, "lg", { colSpan: 8 }), { groupKey: "resize:1", now: 1600 })
  assert.equal(hist.past.length, basePastLen + 2)
})

test("all 5 exporters produce clean, deterministic outputs and JSON round-trips", () => {
  const doc = createPresetDocument("app-saas-dashboard")

  const tsx = exportScreenTsx(doc)
  assert.ok(tsx.includes("export default function OverviewPage()"))
  assert.ok(tsx.includes("grid-cols-1 md:grid-cols-6 lg:grid-cols-12"))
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
