#!/usr/bin/env node
/**
 * hue-to-preset.mjs — Bridge from hue `design-model.yaml` files into validated
 * `@navin_hill/ui-studio-theme` OKLCH ThemePreset entries.
 *
 * Usage:
 *   node .agents/skills/hue/scripts/hue-to-preset.mjs --sync
 *   node .agents/skills/hue/scripts/hue-to-preset.mjs <path-to-folder-with-design-model.yaml>
 */

import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

const skillDir = path.resolve(import.meta.dirname, "..")
const repoRoot = path.resolve(skillDir, "../../..")
const themeSrc = path.join(repoRoot, "packages/theme/src")

const { parseColor } = await import(pathToFileURL(path.join(themeSrc, "color.ts")).href)
const { createDefaultTheme, deriveControls, deriveGraphs } = await import(pathToFileURL(path.join(themeSrc, "defaults.ts")).href)
const { auditMode, fixContrast } = await import(pathToFileURL(path.join(themeSrc, "accessibility.ts")).href)
const { FONT_OPTIONS, fontIdFromCssStack } = await import(pathToFileURL(path.join(themeSrc, "typography.ts")).href)
const { validateThemeRanges } = await import(pathToFileURL(path.join(themeSrc, "validate.ts")).href)

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const round = (v, digits = 3) => Number(Number(v).toFixed(digits))
const wrap = (h) => round(((Number(h) % 360) + 360) % 360)
const tone = (hue, lightness, chroma) => ({
  hue: wrap(hue),
  lightness: clamp(round(lightness), 0, 1),
  chroma: clamp(round(chroma), 0, 0.4),
})
const opaque = (t) => ({ ...t, opacity: 1 })

const FONT_IDS = new Set(FONT_OPTIONS.map((f) => f.id))

/** Lightweight YAML parser for hue design-model.yaml (mappings, scalars, flow objects, inline arrays). */
function parseYaml(text) {
  const root = {}
  const stack = [{ indent: -1, node: root }]
  for (const rawLine of text.split(/\r?\n/)) {
    const trimmed = rawLine.trim()
    if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("- ")) continue
    const match = rawLine.match(/^(\s*)([A-Za-z0-9_][\w.-]*)\s*:\s*(.*)$/)
    if (!match) continue
    const indent = match[1].length
    const key = match[2]
    let val = match[3].trim()
    // Strip trailing comments outside quotes
    if (!val.startsWith('"') && !val.startsWith("'")) {
      const commentIdx = val.search(/\s+#/)
      if (commentIdx >= 0) val = val.slice(0, commentIdx).trim()
    }
    if (val.startsWith("#")) val = ""
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop()
    const parent = stack[stack.length - 1].node
    if (val === "") {
      const obj = {}
      parent[key] = obj
      stack.push({ indent, node: obj })
    } else if (val.startsWith("{") && val.endsWith("}")) {
      const obj = {}
      const re = /([\w.-]+)\s*:\s*("[^"]*"|'[^']*'|[^,}]+)/g
      let fm
      while ((fm = re.exec(val.slice(1, -1)))) {
        obj[fm[1]] = parseScalar(fm[2].trim())
      }
      parent[key] = obj
    } else if (val.startsWith("[") && val.endsWith("]")) {
      const inner = val.slice(1, -1).trim()
      parent[key] = inner ? inner.split(",").map((item) => parseScalar(item.trim())) : []
    } else {
      parent[key] = parseScalar(val)
    }
  }
  return root
}

function parseScalar(raw) {
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1)
  }
  if (raw === "true") return true
  if (raw === "false") return false
  if (raw === "null") return null
  if (/^-?\d+(\.\d+)?$/.test(raw)) return Number(raw)
  return raw
}

function resolveColorRef(val, primitives) {
  if (typeof val !== "string") return null
  let resolved = val.trim()
  const ref = resolved.match(/^\{([\w.-]+)\}$/)
  if (ref) {
    let node = primitives
    for (const seg of ref[1].split(".")) {
      if (node == null || typeof node !== "object") return null
      node = node[seg]
    }
    resolved = typeof node === "string" ? node : null
    if (!resolved) return null
  }
  const parsed = parseColor(resolved)
  if (!parsed) return null
  return tone(parsed.hue, parsed.lightness, parsed.chroma)
}

function mapFontId(family, fallbackId) {
  if (typeof family === "string" && family.trim()) {
    const clean = family.trim()
    if (FONT_IDS.has(clean)) return clean
    const fromStack = fontIdFromCssStack(clean)
    if (fromStack) return fromStack
    const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    if (FONT_IDS.has(slug)) return slug
  }
  return fallbackId
}

function clampRadius(value, fallback) {
  const n = typeof value === "number" ? value : parseFloat(String(value ?? ""))
  if (!Number.isFinite(n)) return fallback
  // Pill buttons (999px) shouldn't turn every control/panel into a 48px bubble.
  if (n >= 100) return fallback
  return clamp(Math.round(n), 0, 48)
}

function buildModeColors(mode, model, primitives) {
  const isDark = mode === "dark"
  const c = model.tokens?.colors?.[mode] ?? {}
  const shared = model.tokens?.colors ?? {}
  const get = (key) => resolveColorRef(c[key] ?? shared[key], primitives)

  const bg = get("background") ?? (isDark ? tone(250, 0.12, 0.015) : tone(60, 0.98, 0.008))
  const s1 = get("surface1") ?? tone(bg.hue, clamp(bg.lightness + (isDark ? 0.035 : -0.02), 0.04, 0.995), bg.chroma)
  const s2 = get("surface2") ?? tone(bg.hue, clamp(bg.lightness + (isDark ? 0.065 : -0.045), 0.05, 0.99), bg.chroma)
  const s3 = get("surface3") ?? tone(bg.hue, clamp(bg.lightness + (isDark ? 0.095 : -0.07), 0.06, 0.985), bg.chroma)
  const ink = get("text1") ?? (isDark ? tone(bg.hue, 0.94, 0.01) : tone(bg.hue, 0.2, 0.015))
  const accent = get("accent") ?? (isDark ? tone(260, 0.68, 0.14) : tone(260, 0.5, 0.16))
  const highlight = get("highlight")
  const secondary = get("secondary") ?? get("accent_subtle") ?? s2
  const border = get("border") ?? (isDark ? tone(bg.hue, 0.28, bg.chroma) : tone(bg.hue, 0.86, bg.chroma))

  const status = {
    info: get("info") ?? (isDark ? tone(232, 0.72, 0.145) : tone(232, 0.52, 0.15)),
    success: get("success") ?? (isDark ? tone(156, 0.72, 0.14) : tone(158, 0.58, 0.14)),
    warning: get("warning") ?? (isDark ? tone(78, 0.78, 0.155) : tone(68, 0.72, 0.16)),
    error: get("error") ?? (isDark ? tone(24, 0.72, 0.18) : tone(24, 0.66, 0.18)),
  }

  const explicitGraphs = Array.isArray(c.graphs)
    ? c.graphs.map((entry) => resolveColorRef(entry, primitives)).filter(Boolean).map(opaque)
    : null
  const graphs = explicitGraphs && explicitGraphs.length >= 5 ? explicitGraphs.slice(0, 5) : deriveGraphs(accent)

  const background = {
    ...opaque(bg),
    variant: "plain",
    patternInk: 0.9,
    patternOpacity: isDark ? 0.46 : 0.38,
    gridSize: 24,
    glowOpacity: isDark ? 0.14 : 0.08,
    scanlineOpacity: isDark ? 0.12 : 0.08,
  }

  const surfaces = {
    shell: opaque(bg),
    rail: opaque(s2),
    panel: opaque(s1),
    surface: opaque(s3),
  }

  const shadow = isDark
    ? { tone: tone(bg.hue, 0.05, 0.02), opacity: 0.32, blur: 18, spread: -5, offsetX: 0, offsetY: 6 }
    : { tone: tone(bg.hue, 0.28, 0.03), opacity: 0.09, blur: 12, spread: -3, offsetX: 0, offsetY: 4 }

  const dividers = isDark
    ? { tone: opaque(border), width: 1, strength: 0.85, accentTint: 0.08, edgeGlow: 0.12 }
    : { tone: opaque(border), width: 1, strength: 0.9, accentTint: 0.05, edgeGlow: 0.08 }

  return {
    ink,
    accent,
    ...(highlight ? { highlight: opaque(highlight) } : {}),
    secondary,
    status,
    graphs,
    background,
    surfaces,
    shade: tone(0, 0, 0),
    fills: { muted: 0.04, hover: 0.04 },
    inkMuted: isDark ? 0.68 : 0.64,
    dividers,
    shadow,
  }
}

function mergeInto(target, patch) {
  for (const [k, v] of Object.entries(patch)) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      if (!target[k] || typeof target[k] !== "object" || Array.isArray(target[k])) target[k] = {}
      mergeInto(target[k], v)
    } else {
      target[k] = structuredClone(v)
    }
  }
}

export function convertDesignModelToPreset(yamlPath) {
  const raw = fs.readFileSync(yamlPath, "utf8")
  const model = parseYaml(raw)
  const meta = model.ui_studio ?? {}
  const folderName = path.basename(path.dirname(yamlPath))
  const id = meta.id ?? folderName
  const title = meta.title ?? model.name ?? folderName
  const badge = meta.group ?? "Brands"
  const inheritDefaults = meta.inherit_defaults === true
  const primitives = model.primitives?.colors ?? {}

  const patch = {
    colors: {
      light: buildModeColors("light", model, primitives),
      dark: buildModeColors("dark", model, primitives),
    },
  }

  if (!inheritDefaults) {
    const typo = model.tokens?.typography ?? {}
    const overrides = meta.fonts ?? {}
    const ui = mapFontId(overrides.ui ?? typo.body?.family, "inter")
    const display = mapFontId(overrides.display ?? typo.display?.family, ui)
    const label = mapFontId(overrides.label ?? ui, ui)
    const mono = mapFontId(overrides.mono ?? typo.mono?.family, "geist-mono")
    patch.typography = { ui, display, label, mono }

    const radii = model.tokens?.radii ?? {}
    const shell = clampRadius(radii.container, 14)
    const panel = clampRadius(radii.component, 10)
    const control = clampRadius(radii.control, 8)
    patch.radius = { shell, panel, control }
  }

  // Simulate full ThemeParams application and guarantee WCAG AA + slider-range compliance.
  let theme = createDefaultTheme()
  mergeInto(theme, patch)
  for (const mode of ["light", "dark"]) {
    theme.colors[mode].controls = deriveControls(theme.colors[mode], mode)
    const failing = auditMode(theme, mode).filter((check) => !check.passes)
    if (failing.length > 0) {
      theme = fixContrast(theme, mode)
      // Sync repaired fields back into the preset patch so the shipped preset passes 100% AA out of the box.
      patch.colors[mode].ink = theme.colors[mode].ink
      patch.colors[mode].inkMuted = theme.colors[mode].inkMuted
      patch.colors[mode].accent = theme.colors[mode].accent
      if (theme.colors[mode].highlight) patch.colors[mode].highlight = theme.colors[mode].highlight
      // Pin the contrast-repaired controls so applyPreset() reproduces this audited theme exactly.
      patch.colors[mode].controls = structuredClone(theme.colors[mode].controls)
      patch.colors[mode].secondary = theme.colors[mode].secondary
      patch.colors[mode].status = theme.colors[mode].status
    }
  }

  const rangeErrors = validateThemeRanges(theme)
  if (rangeErrors.length > 0) {
    throw new Error(`Preset "${id}" failed range validation: ${rangeErrors.join("; ")}`)
  }
  for (const mode of ["light", "dark"]) {
    const stillFailing = auditMode(theme, mode).filter((check) => !check.passes)
    if (stillFailing.length > 0) {
      throw new Error(`Preset "${id}" (${mode}) still fails WCAG AA: ${stillFailing.map((c) => c.id).join(", ")}`)
    }
  }

  return {
    id,
    title,
    badge,
    order: typeof meta.order === "number" ? meta.order : 999,
    patch,
  }
}

function main() {
  const arg = process.argv[2]
  if (!arg) {
    console.error("Usage: node hue-to-preset.mjs --sync | <path-to-brand-folder>")
    process.exit(2)
  }

  if (arg === "--sync") {
    const examplesDir = path.join(skillDir, "examples")
    const entries = []
    for (const dirent of fs.readdirSync(examplesDir, { withFileTypes: true })) {
      if (!dirent.isDirectory()) continue
      const yamlFile = path.join(examplesDir, dirent.name, "design-model.yaml")
      if (!fs.existsSync(yamlFile)) continue
      const raw = fs.readFileSync(yamlFile, "utf8")
      if (!/^ui_studio\s*:/m.test(raw)) continue
      entries.push(convertDesignModelToPreset(yamlFile))
    }
    entries.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
    const cleaned = entries.map(({ order: _order, ...preset }) => preset)
    const outPath = path.join(repoRoot, "packages/theme/scripts/sources/hue-presets.json")
    fs.writeFileSync(outPath, JSON.stringify(cleaned, null, 2) + "\n", "utf8")
    console.log(`Synced ${cleaned.length} hue preset(s) -> ${path.relative(repoRoot, outPath)}`)
    for (const p of cleaned) {
      console.log(`  [${p.badge}] ${p.id} (${p.title})`)
    }
    return
  }

  const targetDir = path.resolve(arg)
  const yamlPath = fs.statSync(targetDir).isDirectory() ? path.join(targetDir, "design-model.yaml") : targetDir
  const { order: _order, ...preset } = convertDesignModelToPreset(yamlPath)
  console.log(JSON.stringify(preset, null, 2))
}

main()
