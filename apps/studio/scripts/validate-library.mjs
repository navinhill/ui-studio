import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import {
  applyPreset, applyStyle, createDefaultTheme, FONT_OPTIONS, THEME_PRESETS, THEME_STYLES, validateThemeRanges,
} from "@navin_hill/ui-studio-theme"

import { loadWorkspace, THEME_WORKSPACE_KEY } from "../src/workbench/storage.ts"

const customDefault = createDefaultTheme()
customDefault.colors.light.accent.hue = 123
customDefault.colors.light.background.patternInk = 36
globalThis.localStorage = {
  getItem: (key) => key === THEME_WORKSPACE_KEY ? JSON.stringify({
    activeId: "default",
    themes: [{ id: "default", name: "Default", theme: customDefault }],
  }) : null,
}
const restored = loadWorkspace()
assert.equal(restored.themes.find((theme) => theme.id === "default")?.theme.colors.light.accent.hue, 123)
assert.equal(restored.themes[0].theme.colors.light.background.patternInk, 0.36)
assert.equal("railWidth" in restored.themes[0].theme.shell, false)
assert.ok(restored.themes[0].theme.colors.light.shadow)
delete globalThis.localStorage

const app = path.resolve(import.meta.dirname, "..")
const dependencyRoot = path.join(app, "node_modules")
const fontIds = new Set(FONT_OPTIONS.map((font) => font.id))
assert.equal(fontIds.size, FONT_OPTIONS.length, "Font IDs must be unique")
let imports = 0
let selfHostedFiles = 0
const publicFontsRoot = path.join(app, "public/fonts")
for (const font of FONT_OPTIONS) {
  for (const file of font.source?.files ?? []) {
    const asset = path.join(dependencyRoot, font.source.packageName, file)
    assert.ok(fs.existsSync(asset), `Missing local font asset: ${asset}`)
    imports += 1
  }
  for (const entry of font.selfHosted?.files ?? []) {
    const asset = path.join(publicFontsRoot, font.selfHosted.slug, entry.f)
    assert.ok(fs.existsSync(asset), `Missing self-hosted font asset: ${asset}`)
    selfHostedFiles += 1
  }
}
for (const preset of THEME_PRESETS) {
  const theme = applyPreset(preset.id)
  assert.deepEqual(validateThemeRanges(theme), [], preset.id)
  for (const role of ["ui", "display", "label", "mono"]) assert.ok(fontIds.has(theme.typography[role]), preset.id + ": " + role)
  for (const style of THEME_STYLES) assert.deepEqual(validateThemeRanges(applyStyle(theme, style.id)), [], preset.id + "/" + style.id)
}
assert.deepEqual(validateThemeRanges(createDefaultTheme()), [])
const generated = fs.readFileSync(path.join(app, "src/styles/fonts.css"), "utf8")
for (const font of FONT_OPTIONS) {
  for (const file of font.source?.files ?? []) {
    const statement = `@import "${font.source.packageName}/${file}";`
    assert.equal(generated.split(statement).length - 1, 1, `Expected exactly one import: ${statement}`)
  }
}
assert.equal(THEME_PRESETS.length, 100)
assert.equal(THEME_STYLES.length, 8)

// Catalog integrity: every example referenced by the copied upstream docs is
// listed (no silent drops), the summary matches the items, and every mounted
// demo has a generated, lazy import entry.
const vendor = path.resolve(app, "../../vendor/shadcn")
const catalog = JSON.parse(fs.readFileSync(path.join(app, "src/catalog/generated.json"), "utf8"))
// The All Charts page repeats chart demos, so count unique demo files.
const allDemos = [...new Map(catalog.groups.flatMap((group) => group.items.flatMap((item) => item.demos)).map((demo) => [demo.file, demo])).values()]
const listedDemos = new Set(allDemos.map((demo) => path.basename(demo.file, ".tsx")))
const exampleDir = path.join(vendor, "examples/base")
const exampleStems = new Set(fs.readdirSync(exampleDir).filter((file) => file.endsWith(".tsx")).map((file) => file.replace(/\.tsx$/, "")))
const docDir = path.join(vendor, "docs/components/base")
const documented = new Set()
for (const file of fs.readdirSync(docDir).filter((entry) => entry.endsWith(".mdx"))) {
  const source = fs.readFileSync(path.join(docDir, file), "utf8")
  for (const match of source.matchAll(/name="([a-z0-9-]+)"/g)) if (exampleStems.has(match[1])) documented.add(match[1])
}
const droppedDemos = [...documented].filter((name) => !listedDemos.has(name))
assert.deepEqual(droppedDemos, [], "Documented previews missing from the catalog: " + droppedDemos.join(", "))
assert.equal(catalog.summary.demos, allDemos.length)
assert.equal(catalog.summary.mountableDemos, allDemos.filter((demo) => demo.mountable).length)
assert.equal(catalog.summary.blockedDemos, allDemos.filter((demo) => !demo.mountable).length)
assert.equal(catalog.summary.blockedDemos, catalog.summary.blocked.length)
const generatedModules = fs.readFileSync(path.join(app, "src/showcase/generated-modules.ts"), "utf8")
for (const demo of allDemos.filter((demo) => demo.mountable && !demo.rtl)) {
  assert.ok(generatedModules.includes(JSON.stringify(demo.file) + "]: () => import("), "Missing generated import for " + demo.file)
}
console.log(`PASS ${THEME_PRESETS.length} presets, ${THEME_STYLES.length} styles, ${FONT_OPTIONS.length} font families (${imports} bundled + ${selfHostedFiles} self-hosted assets)`)
console.log(`PASS catalog: ${catalog.summary.components} components, ${catalog.summary.charts} charts, ${catalog.summary.demos} demos (${catalog.summary.mountableDemos} mountable, ${catalog.summary.blockedDemos} listed blockers); all ${documented.size} documented previews catalogued`)
