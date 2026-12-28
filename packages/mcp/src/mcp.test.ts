import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { test } from "node:test"

import { createPresetDocument } from "@navin_hill/ui-studio-builder"
import { applyPreset } from "@navin_hill/ui-studio-theme"

import {
  createUiStudioMcpServer,
  deleteBuild,
  listBuilds,
  listIconLibraries,
  listTemplates,
  previewUrlForBuild,
  readBuild,
  readRegistryItem,
  searchAsciiPieces,
  searchIcons,
  writeBuild,
} from "./index.ts"

test("MCP store persists, lists, previews, and deletes agent builds", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ui-studio-mcp-"))
  try {
    const doc = createPresetDocument("app-saas-dashboard", applyPreset("nordic-slate"))
    const saved = writeBuild("clinic-ops", doc, "app", "Clinic Operations", dir)
    assert.equal(saved.id, "clinic-ops")
    assert.match(previewUrlForBuild(saved), /#\/builders\/app-builder\?build=clinic-ops$/)
    assert.equal(listBuilds(dir).length, 1)
    assert.equal(readBuild("clinic-ops", dir)?.title, "Clinic Operations")
    assert.equal(deleteBuild("clinic-ops", dir), true)
    assert.equal(listBuilds(dir).length, 0)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test("MCP icon search covers all 13 bundled open-source libraries including medical and restaurant sets", () => {
  const libs = listIconLibraries()
  assert.equal(libs.length, 13)
  const total = libs.reduce((sum, l) => sum + l.count, 0)
  assert.ok(total > 30000, `Expected >30,000 icons, got ${total}`)

  const medical = searchIcons("hospital", "healthicons", 5)
  assert.ok(medical.length > 0)
  assert.match(medical[0]!.svg, /^<svg /)

  const dining = searchIcons("coffee", undefined, 5)
  assert.ok(dining.length > 0)
})

test("MCP server initializes cleanly with all agent builder tools", () => {
  const server = createUiStudioMcpServer()
  assert.ok(server)
})

test("MCP ASCII search covers the listed pieces, upstream additions, and keeps draft landmarks unlisted", async () => {
  const winter = await searchAsciiPieces("winter-night", "scenes", 5)
  assert.ok(winter.some((p) => p.slug === "winter-night"))
  const charts = await searchAsciiPieces("", "data", 10)
  assert.ok(charts.length >= 5)
  const rain = await searchAsciiPieces("tokyo-rain", "scenes", 5)
  assert.ok(rain.some((p) => p.slug === "tokyo-rain"))
  const draft = await searchAsciiPieces("tokyo-night", "scenes", 5)
  assert.ok(!draft.some((p) => p.slug === "tokyo-night"), "draft landmarks stay hidden until listed in scripts/gen.ts")
})

test("MCP template tools expose built-in templates from the Open-Code Registry", (t) => {
  const templates = listTemplates()
  if (templates.length === 0) return t.skip("Open-Code Registry not built - run pnpm build:registry")
  assert.deepEqual(
    templates.map((t) => t.slug).sort(),
    [
      "alba",
      "amber",
      "dentao",
      "fin",
      "forma",
      "hive",
      "kalmo",
      "listening-room",
      "morph",
      "morrow",
      "mucho",
      "padel-club",
      "relay",
      "sterling",
      "stubwork",
      "terminal",
      "wedding",
    ],
  )
  const padel = templates.find((t) => t.slug === "padel-club")
  assert.ok(padel, "padel-club template missing from registry index")
  assert.equal(padel.name, "template-padel-club")
  assert.ok(padel.pages.includes("home"))
  assert.ok(padel.dependencies.includes("@navin_hill/ui-studio-templates"))
  assert.equal(padel.suggestedPreset, "padel-club")
  assert.equal(templates.find((t) => t.slug === "relay")?.suggestedPreset, "relay-saas")
  assert.ok(listTemplates("padel").some((t) => t.slug === "padel-club"))
  assert.equal(listTemplates("no-such-template-xyz").length, 0)
  const item = readRegistryItem("template-padel-club")
  assert.ok(item && item.name === "template-padel-club")
  assert.ok(Array.isArray(item.files) && item.files.length > 0, "template registry item should include starter wrapper files")
  const harvested = readRegistryItem("harvested-interactive-book")
  assert.ok(harvested && harvested.name === "harvested-interactive-book")
  assert.equal(readRegistryItem("../package"), null)
})
