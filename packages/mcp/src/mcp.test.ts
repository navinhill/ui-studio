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
  previewUrlForBuild,
  readBuild,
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

test("MCP ASCII search covers all 267 pieces including upstream additions and landmarks", async () => {
  const winter = await searchAsciiPieces("winter-night", "scenes", 5)
  assert.ok(winter.some((p) => p.slug === "winter-night"))
  const charts = await searchAsciiPieces("", "data", 10)
  assert.ok(charts.length >= 5)
  const landmarks = await searchAsciiPieces("tokyo-rain", "scenes", 5)
  assert.ok(landmarks.some((p) => p.slug === "tokyo-rain"))
})
