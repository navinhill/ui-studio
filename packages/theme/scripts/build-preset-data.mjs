import fs from "node:fs"
import path from "node:path"
import vm from "node:vm"

import { parseColor } from "../src/color.ts"
import { createDefaultTheme, deriveGraphs, wrapHue } from "../src/defaults.ts"
import { fontIdFromCssStack } from "../src/typography.ts"

const packageDir = path.resolve(import.meta.dirname, "..")
const sourcesDir = path.join(packageDir, "scripts/sources")

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const round = (value, digits = 3) => Number(Number(value).toFixed(digits))
const wrap = (hue) => ((round(hue) % 360) + 360) % 360
const tone = (hue, lightness, chroma) => ({
  hue: wrap(hue),
  lightness: clamp(round(lightness), 0, 1),
  chroma: clamp(round(chroma), 0, 0.4),
})
const layer = (value, opacity = 1) => ({ ...value, opacity: clamp(round(opacity), 0, 1) })
const opaque = (value) => layer(value, 1)

const safeColor = (value) => {
  if (typeof value !== "string" || !value.trim()) return null
  const parsed = parseColor(value)
  if (!parsed) return null
  return {
    hue: wrap(parsed.hue),
    lightness: clamp(round(parsed.lightness), 0, 1),
    chroma: clamp(round(parsed.chroma), 0, 0.4),
    opacity: clamp(round(parsed.opacity), 0, 1),
  }
}
const safeTone = (value) => {
  const color = safeColor(value)
  return color ? { hue: color.hue, lightness: color.lightness, chroma: color.chroma } : null
}
const safeLayer = (value) => safeColor(value) ?? undefined
const length = (value) => {
  if (typeof value !== "string") return undefined
  const trimmed = value.trim()
  if (trimmed.endsWith("px")) return Math.round(parseFloat(trimmed) * 100) / 100
  if (trimmed.endsWith("rem")) return Math.round(parseFloat(trimmed) * 16 * 100) / 100
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed)
  return undefined
}
const radiusPx = (value) => {
  const pixels = length(value)
  return Number.isFinite(pixels) ? clamp(Math.round(pixels), 0, 48) : undefined
}
const titleCase = (id) => id.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ")

const DEFAULT_FONTS = { ui: "plus-jakarta-sans", display: "playfair-display", label: "plus-jakarta-sans", mono: "geist-mono" }
const unmappedFonts = new Set()

function tweakcnFonts(styles) {
  const result = {}
  const sans = fontIdFromCssStack(styles["font-sans"])
  const serif = fontIdFromCssStack(styles["font-serif"])
  const mono = fontIdFromCssStack(styles["font-mono"])
  for (const stack of [styles["font-sans"], styles["font-serif"], styles["font-mono"]]) {
    if (stack && !fontIdFromCssStack(stack)) unmappedFonts.add(stack.split(",")[0].replace(/["']/g, "").trim())
  }
  result.ui = sans ?? DEFAULT_FONTS.ui
  result.label = result.ui
  result.display = serif ?? DEFAULT_FONTS.display
  result.mono = mono ?? DEFAULT_FONTS.mono
  return result
}

function tweakcnMode(styles) {
  const result = {}
  const color = (key) => safeTone(styles[key])
  const fill = (key) => safeLayer(styles[key])
  if (color("foreground")) result.ink = color("foreground")
  if (color("primary")) result.accent = color("primary")
  if (color("secondary")) result.secondary = color("secondary")
  if (color("destructive")) result.status = { error: color("destructive") }
  const graphs = [1, 2, 3, 4, 5].map((index) => fill("chart-" + index))
  if (graphs.some(Boolean)) {
    result.graphs = graphs.map((graph, index) => graph ?? fill("primary") ?? fill("chart-" + Math.max(1, index))).filter(Boolean)
  }
  const background = fill("background")
  if (background) result.background = { ...background, variant: "plain", patternInk: 0.9, patternOpacity: 0.45, gridSize: 24, glowOpacity: 0.12, scanlineOpacity: 0.08 }
  const surfaces = {
    shell: fill("background"), rail: fill("sidebar") ?? fill("card"),
    panel: fill("card"), surface: fill("popover") ?? fill("card"),
  }
  if (Object.values(surfaces).some(Boolean)) result.surfaces = surfaces
  if (fill("border")) result.dividers = { tone: fill("border"), width: 1, strength: 1, accentTint: 0, edgeGlow: 0 }
  const shadow = {
    tone: color("shadow-color"), opacity: Number(styles["shadow-opacity"]),
    blur: length(styles["shadow-blur"]), spread: length(styles["shadow-spread"]),
    offsetX: length(styles["shadow-offset-x"]), offsetY: length(styles["shadow-offset-y"]),
  }
  if (shadow.tone || Object.values(shadow).some((value) => Number.isFinite(value))) {
    const clean = {}
    if (shadow.tone) clean.tone = shadow.tone
    if (Number.isFinite(shadow.opacity)) clean.opacity = clamp(round(shadow.opacity), 0, 1)
    if (Number.isFinite(shadow.blur)) clean.blur = clamp(shadow.blur, 0, 100)
    if (Number.isFinite(shadow.spread)) clean.spread = clamp(shadow.spread, -50, 50)
    if (Number.isFinite(shadow.offsetX)) clean.offsetX = clamp(shadow.offsetX, -50, 50)
    if (Number.isFinite(shadow.offsetY)) clean.offsetY = clamp(shadow.offsetY, -50, 50)
    result.shadow = clean
  }
  return result
}

// --- Source 1: TweakCN presets (Apache-2.0), evaluated from the upstream data file -------------
const tweakcnSource = fs.readFileSync(path.join(sourcesDir, "tweakcn-theme-presets.ts"), "utf8")
const tweakcnStart = tweakcnSource.indexOf("{", tweakcnSource.indexOf("export const defaultPresets"))
const tweakcnEnd = tweakcnSource.lastIndexOf("}")
const rawTweakcn = vm.runInNewContext("(" + tweakcnSource.slice(tweakcnStart, tweakcnEnd + 1) + ")")
const TWEAKCN_EXCLUDE = new Set(["doom-64", "neo-brutalism", "cyberpunk", "retro-arcade"])

const tweakcnPresets = Object.entries(rawTweakcn)
  .filter(([id]) => !TWEAKCN_EXCLUDE.has(id))
  .map(([id, preset]) => {
    const lightStyles = preset.styles?.light ?? {}
    const darkStyles = preset.styles?.dark ?? {}
    const patch = { colors: { light: tweakcnMode(lightStyles), dark: tweakcnMode(darkStyles) } }
    patch.typography = tweakcnFonts(lightStyles)
    const radius = radiusPx(lightStyles.radius ?? darkStyles.radius)
    if (radius != null) patch.radius = { shell: radius, panel: radius, control: radius }
    return { id, title: preset.label ?? titleCase(id), badge: "TweakCN", patch }
  })

// --- Source 2: DaisyUI themes (MIT); each single-scheme theme gets a derived counterpart --------
const daisySource = JSON.parse(fs.readFileSync(path.join(sourcesDir, "daisyui-themes.json"), "utf8"))
const DAISY_EXCLUDE = new Set(["acid", "black", "cyberpunk", "dracula", "halloween", "retro", "synthwave", "wireframe"])
const daisyTitles = { caramellatte: "Caramel Latte", lofi: "Lo-Fi", nord: "Nord" }
const uiPool = ["plus-jakarta-sans", "figtree", "dm-sans", "outfit", "manrope", "urbanist", "instrument-sans"]
const displayPool = ["cormorant-garamond", "playfair-display", "fraunces", "lora", "newsreader", "dm-serif-display", "bodoni-moda", "marcellus"]
const labelPool = ["jost", "josefin-sans", "montserrat", "instrument-sans"]
const monoPool = ["geist-mono", "dm-mono", "jetbrains-mono", "ibm-plex-mono"]

const darkStatus = () => ({
  info: tone(232, 0.72, 0.145), success: tone(156, 0.72, 0.14),
  warning: tone(78, 0.78, 0.155), error: tone(24, 0.72, 0.18),
})
const lightStatus = () => ({
  info: tone(232, 0.52, 0.15), success: tone(158, 0.58, 0.14),
  warning: tone(68, 0.72, 0.16), error: tone(24, 0.66, 0.18),
})
const darkShadow = (hue = 250) => ({ tone: tone(hue, 0.05, 0.02), opacity: 0.32, blur: 18, spread: -5, offsetX: 0, offsetY: 6 })
const lightShadow = (hue = 40) => ({ tone: tone(hue, 0.28, 0.03), opacity: 0.09, blur: 12, spread: -3, offsetX: 0, offsetY: 4 })

/** Derives the opposite mode of a single-scheme theme while preserving its hue identity. */
function counterpartMode(source, toDark) {
  const bgHue = source.background.hue
  const srcSurfaces = source.surfaces
  if (toDark) {
    const bgL = clamp(0.105 + (1 - source.background.lightness) * 0.2, 0.1, 0.16)
    const bgC = Math.min(0.035, source.background.chroma * 0.5)
    const bg = tone(bgHue, bgL, bgC)
    const accent = source.accent
    const secondary = source.secondary
    const surfaces = {
      shell: opaque(bg),
      rail: opaque(tone(bgHue, bgL + 0.022, bgC + 0.006)),
      panel: opaque(tone(bgHue, bgL + 0.038, bgC + 0.004)),
      surface: opaque(tone(bgHue, bgL + 0.07, bgC + 0.012)),
    }
    return {
      ink: tone(bgHue, 0.93, 0.018), accent: tone(accent.hue, clamp(0.6 + (accent.lightness - 0.5) * 0.25, 0.6, 0.78), Math.min(0.38, accent.chroma * 0.95)),
      secondary: tone(secondary.hue, clamp(0.3 + secondary.lightness * 0.08, 0.26, 0.4), Math.min(0.2, secondary.chroma * 0.8)),
      status: darkStatus(),
      graphs: source.graphs.slice(0, 5).map((graph) => opaque(tone(graph.hue, clamp(0.66 + (graph.lightness - 0.55) * 0.12, 0.6, 0.78), Math.min(0.36, graph.chroma * 0.95)))),
      background: { ...opaque(bg), variant: "plain", patternInk: 0.9, patternOpacity: 0.46, gridSize: 24, glowOpacity: 0.16, scanlineOpacity: 0.1 },
      surfaces,
      shade: tone(0, 0, 0), fills: { muted: 0.04, hover: 0.04 }, inkMuted: 0.66,
      dividers: { tone: opaque(tone(bgHue, 0.92, 0.02)), width: 1, strength: 0.18, accentTint: 0.15, edgeGlow: 0.18 },
      shadow: darkShadow(source.accent.hue),
    }
  }
  const bgL = clamp(0.965 + (source.background.lightness - 0.12) * 0.02, 0.955, 0.985)
  const bgC = Math.min(0.025, source.background.chroma * 0.5)
  const bg = tone(bgHue, bgL, bgC)
  const accent = source.accent
  const secondary = source.secondary
  const surfaces = {
    shell: opaque(bg),
    rail: opaque(tone(bgHue, bgL - 0.03, bgC + 0.004)),
    panel: opaque(tone(bgHue, clamp(bgL + 0.015, 0.97, 0.996), bgC * 0.8)),
    surface: opaque(tone(bgHue, bgL + 0.005, bgC)),
  }
  return {
    ink: tone(bgHue, 0.22, 0.02), accent: tone(accent.hue, clamp(0.47 + (accent.lightness - 0.65) * 0.25, 0.38, 0.58), Math.min(0.38, accent.chroma * 0.82)),
    secondary: tone(secondary.hue, clamp(0.86 + (secondary.lightness - 0.3) * 0.08, 0.82, 0.93), Math.min(0.25, secondary.chroma * 0.7)),
    status: lightStatus(),
    graphs: source.graphs.slice(0, 5).map((graph) => opaque(tone(graph.hue, clamp(0.54 + (graph.lightness - 0.65) * 0.2, 0.45, 0.66), Math.min(0.38, graph.chroma * 0.9)))),
    background: { ...opaque(bg), variant: "plain", patternInk: 0.9, patternOpacity: 0.38, gridSize: 24, glowOpacity: 0.1, scanlineOpacity: 0.08 },
    surfaces,
    shade: tone(0, 0, 0), fills: { muted: 0.04, hover: 0.04 }, inkMuted: 0.62,
    dividers: { tone: opaque(tone(bgHue, 0.42, 0.03)), width: 1, strength: 0.2, accentTint: 0.12, edgeGlow: 0.14 },
    shadow: lightShadow(source.accent.hue),
  }
}

const daisyPresets = Object.entries(daisySource.themes)
  .filter(([id]) => !DAISY_EXCLUDE.has(id))
  .map(([id, theme], index) => {
    const get = (key) => safeColor(theme.vars["color-" + key])
    const base100 = get("base-100") ?? tone(0, 0.98, 0)
    const base200 = get("base-200") ?? base100
    const base300 = get("base-300") ?? base200
    const baseContent = get("base-content") ?? tone(0, 0.2, 0)
    const primary = get("primary") ?? tone(260, 0.5, 0.15)
    const secondary = get("secondary") ?? tone(300, 0.5, 0.1)
    const accent = get("accent") ?? primary
    const info = get("info") ?? tone(232, 0.6, 0.14)
    const success = get("success") ?? tone(156, 0.6, 0.14)
    const warning = get("warning") ?? tone(70, 0.75, 0.15)
    const error = get("error") ?? tone(24, 0.65, 0.17)
    const source = {
      ink: { hue: baseContent.hue, lightness: baseContent.lightness, chroma: baseContent.chroma },
      accent: { hue: primary.hue, lightness: primary.lightness, chroma: primary.chroma },
      secondary: { hue: secondary.hue, lightness: secondary.lightness, chroma: secondary.chroma },
      status: {
        info: { hue: info.hue, lightness: info.lightness, chroma: info.chroma },
        success: { hue: success.hue, lightness: success.lightness, chroma: success.chroma },
        warning: { hue: warning.hue, lightness: warning.lightness, chroma: warning.chroma },
        error: { hue: error.hue, lightness: error.lightness, chroma: error.chroma },
      },
      graphs: [primary, secondary, accent, info, success].map((color) => layer({ hue: color.hue, lightness: color.lightness, chroma: color.chroma }, color.opacity)),
      background: layer({ hue: base200.hue, lightness: base200.lightness, chroma: base200.chroma }, base200.opacity),
      surfaces: {
        shell: layer({ hue: base200.hue, lightness: base200.lightness, chroma: base200.chroma }, base200.opacity),
        rail: layer({ hue: base100.hue, lightness: base100.lightness, chroma: base100.chroma }, base100.opacity),
        panel: layer({ hue: base100.hue, lightness: base100.lightness, chroma: base100.chroma }, base100.opacity),
        surface: layer({ hue: base200.hue, lightness: base200.lightness, chroma: base200.chroma }, base200.opacity),
      },
      shade: tone(0, 0, 0), fills: { muted: 0.04, hover: 0.04 }, inkMuted: theme.scheme === "dark" ? 0.68 : 0.6,
      dividers: { tone: opaque({ hue: base300.hue, lightness: base300.lightness, chroma: base300.chroma }), width: 1, strength: 1, accentTint: 0, edgeGlow: 0 },
      shadow: theme.scheme === "dark" ? { ...darkShadow(primary.hue), opacity: 0.25, blur: 14, spread: -4, offsetY: 4 } : lightShadow(primary.hue),
    }
    const isDark = theme.scheme === "dark"
    const colors = isDark
      ? { light: counterpartMode(source, false), dark: source }
      : { light: source, dark: counterpartMode(source, true) }
    for (const mode of ["light", "dark"]) {
      const sheet = colors[mode]
      sheet.background = { ...sheet.background, variant: "plain", patternInk: 0.9, patternOpacity: mode === "dark" ? 0.46 : 0.38, gridSize: 24, glowOpacity: mode === "dark" ? 0.16 : 0.1, scanlineOpacity: mode === "dark" ? 0.1 : 0.08 }
    }
    const ui = uiPool[index % uiPool.length]
    const patch = {
      colors,
      typography: { ui, display: displayPool[index % displayPool.length], label: labelPool[(index * 3) % labelPool.length], mono: monoPool[index % monoPool.length] },
      radius: { shell: 14, panel: 10, control: 8 },
    }
    return { id: "daisy-" + id, title: daisyTitles[id] ?? titleCase(id), badge: "DaisyUI", patch }
  })

// --- Source 3: Atelier signature themes, written for wedding and event planning ------------------
// Tuple order: [accentHue, accentChroma, accentLightness, bgHue, bgChroma, bgLightness, secondaryHue, secondaryChroma, secondaryLightness]
const atelier = [
  ["ivory-sage", "Ivory & Sage", ["jost", "cormorant-garamond", "jost", "geist-mono"], [14, 8, 6], "plain", [150, 0.055, 0.43, 85, 0.02, 0.962, 12, 0.06, 0.83], [150, 0.06, 0.68, 155, 0.02, 0.12, 12, 0.06, 0.34]],
  ["champagne-waltz", "Champagne Waltz", ["jost", "playfair-display", "jost", "dm-mono"], [16, 10, 8], "plain", [82, 0.08, 0.52, 60, 0.018, 0.972, 42, 0.055, 0.86], [80, 0.085, 0.72, 60, 0.018, 0.115, 40, 0.05, 0.33]],
  ["blush-atelier", "Blush Atelier", ["manrope", "fraunces", "jost", "geist-mono"], [20, 12, 10], "plain", [8, 0.095, 0.58, 350, 0.014, 0.976, 325, 0.045, 0.88], [8, 0.1, 0.72, 340, 0.028, 0.125, 320, 0.055, 0.34]],
  ["emerald-vows", "Emerald Vows", ["instrument-sans", "cinzel", "jost", "ibm-plex-mono"], [10, 6, 4], "plain", [162, 0.085, 0.34, 92, 0.014, 0.962, 78, 0.06, 0.83], [158, 0.075, 0.66, 164, 0.026, 0.115, 78, 0.06, 0.34]],
  ["midnight-velvet", "Midnight Velvet", ["urbanist", "bodoni-moda", "jost", "dm-mono"], [4, 2, 2], "plain", [285, 0.095, 0.44, 60, 0.016, 0.97, 270, 0.05, 0.86], [282, 0.115, 0.7, 258, 0.03, 0.115, 310, 0.065, 0.34]],
  ["terracotta-solstice", "Terracotta Solstice", ["dm-sans", "fraunces", "instrument-sans", "geist-mono"], [16, 10, 8], "dot-grid", [32, 0.105, 0.5, 68, 0.02, 0.965, 95, 0.055, 0.83], [32, 0.1, 0.66, 45, 0.022, 0.12, 95, 0.055, 0.34]],
  ["lavender-chapel", "Lavender Chapel", ["figtree", "cormorant-garamond", "josefin-sans", "geist-mono"], [18, 10, 8], "plain", [278, 0.09, 0.52, 282, 0.014, 0.974, 85, 0.055, 0.88], [278, 0.095, 0.72, 278, 0.025, 0.13, 85, 0.055, 0.36]],
  ["rosewood-manor", "Rosewood Manor", ["raleway", "playfair-display", "jost", "ibm-plex-mono"], [10, 6, 4], "dot-grid", [355, 0.1, 0.36, 25, 0.022, 0.958, 15, 0.055, 0.85], [354, 0.085, 0.62, 12, 0.022, 0.11, 18, 0.05, 0.33]],
  ["seafoam-vows", "Seafoam Vows", ["outfit", "italiana", "jost", "dm-mono"], [18, 12, 10], "plain", [178, 0.065, 0.44, 55, 0.016, 0.968, 65, 0.05, 0.86], [176, 0.07, 0.68, 190, 0.022, 0.12, 65, 0.045, 0.34]],
  ["noir-tie", "Noir Tie", ["jost", "playfair-display", "jost", "ibm-plex-mono"], [6, 4, 3], "plain", [250, 0.03, 0.22, 45, 0.012, 0.96, 65, 0.03, 0.88], [78, 0.085, 0.7, 250, 0.018, 0.085, 248, 0.045, 0.3]],
  ["peach-bellini", "Peach Bellini", ["plus-jakarta-sans", "dm-serif-display", "instrument-sans", "geist-mono"], [22, 12, 10], "plain", [35, 0.115, 0.62, 30, 0.018, 0.976, 10, 0.08, 0.86], [33, 0.1, 0.74, 25, 0.026, 0.13, 8, 0.07, 0.36]],
  ["forest-cathedral", "Forest Cathedral", ["inter", "eb-garamond", "jost", "geist-mono"], [12, 8, 6], "plain", [148, 0.07, 0.32, 75, 0.018, 0.95, 110, 0.05, 0.82], [145, 0.07, 0.66, 150, 0.025, 0.105, 110, 0.05, 0.33]],
  ["lagoon-romance", "Lagoon Romance", ["jost", "marcellus", "jost", "ibm-plex-mono"], [14, 8, 6], "dot-grid", [195, 0.085, 0.42, 192, 0.014, 0.97, 15, 0.055, 0.88], [194, 0.075, 0.68, 200, 0.025, 0.115, 15, 0.05, 0.36]],
  ["golden-hour", "Golden Hour", ["manrope", "fraunces", "instrument-sans", "geist-mono"], [16, 10, 8], "plain", [55, 0.12, 0.55, 42, 0.022, 0.96, 42, 0.075, 0.85], [52, 0.11, 0.7, 38, 0.025, 0.115, 42, 0.065, 0.34]],
  ["vintage-lace", "Vintage Lace", ["jost", "cormorant-garamond", "josefin-sans", "ibm-plex-mono"], [8, 4, 3], "scanlines", [20, 0.075, 0.44, 42, 0.028, 0.945, 45, 0.05, 0.88], [22, 0.07, 0.66, 35, 0.025, 0.11, 45, 0.045, 0.34]],
  ["winter-frost", "Winter Frost", ["urbanist", "prata", "jost", "geist-mono"], [14, 10, 8], "dot-grid", [215, 0.075, 0.46, 210, 0.014, 0.974, 195, 0.04, 0.88], [212, 0.07, 0.7, 218, 0.025, 0.13, 195, 0.04, 0.35]],
  ["plum-orchard", "Plum Orchard", ["figtree", "newsreader", "instrument-sans", "dm-mono"], [12, 8, 6], "plain", [330, 0.09, 0.42, 35, 0.016, 0.962, 95, 0.05, 0.85], [328, 0.085, 0.66, 322, 0.025, 0.12, 95, 0.05, 0.34]],
  ["desert-bloom", "Desert Bloom", ["dm-sans", "bodoni-moda", "jost", "geist-mono"], [10, 6, 4], "plain", [145, 0.065, 0.4, 38, 0.03, 0.955, 25, 0.08, 0.82], [143, 0.065, 0.64, 32, 0.022, 0.115, 28, 0.065, 0.35]],
  ["rose-quartz", "Rose Quartz", ["poppins", "libre-baskerville", "jost", "dm-mono"], [24, 14, 12], "plain", [345, 0.09, 0.58, 35, 0.014, 0.976, 35, 0.02, 0.88], [345, 0.09, 0.74, 340, 0.024, 0.135, 35, 0.025, 0.35]],
  ["harbor-mist", "Harbor Mist", ["inter", "cormorant-garamond", "jost", "ibm-plex-mono"], [8, 6, 4], "dot-grid", [224, 0.065, 0.34, 210, 0.016, 0.96, 205, 0.04, 0.86], [222, 0.065, 0.68, 218, 0.026, 0.11, 205, 0.04, 0.34]],
  ["candied-peony", "Candied Peony", ["josefin-sans", "playfair-display", "josefin-sans", "geist-mono"], [20, 12, 10], "plain", [325, 0.105, 0.58, 330, 0.016, 0.976, 165, 0.05, 0.88], [325, 0.095, 0.72, 322, 0.028, 0.125, 165, 0.05, 0.35]],
  ["script-serenade", "Script Serenade", ["jost", "great-vibes", "jost", "geist-mono"], [16, 10, 8], "plain", [350, 0.085, 0.42, 40, 0.02, 0.972, 15, 0.05, 0.88], [350, 0.085, 0.68, 345, 0.026, 0.115, 15, 0.05, 0.35]],
  ["parisian-elopement", "Parisian Elopement", ["montserrat", "allura", "jost", "dm-mono"], [12, 8, 6], "plain", [5, 0.11, 0.45, 45, 0.018, 0.972, 50, 0.05, 0.88], [5, 0.095, 0.68, 355, 0.028, 0.115, 50, 0.05, 0.35]],
  ["riviera-blossom", "Riviera Blossom", ["outfit", "italiana", "jost", "ibm-plex-mono"], [22, 14, 10], "plain", [65, 0.085, 0.48, 195, 0.012, 0.976, 210, 0.065, 0.84], [62, 0.09, 0.7, 205, 0.025, 0.125, 210, 0.06, 0.35]],
  ["midnight-garden", "Midnight Garden", ["manrope", "marcellus", "josefin-sans", "geist-mono"], [12, 8, 6], "dot-grid", [130, 0.065, 0.36, 115, 0.016, 0.955, 285, 0.05, 0.85], [130, 0.08, 0.67, 140, 0.028, 0.105, 285, 0.06, 0.34]],
  ["copper-penny", "Copper & Cream", ["instrument-sans", "fraunces", "instrument-sans", "dm-mono"], [10, 6, 4], "scanlines", [28, 0.1, 0.46, 40, 0.022, 0.958, 55, 0.045, 0.85], [28, 0.09, 0.66, 32, 0.024, 0.11, 55, 0.04, 0.34]],
  ["moonlit-orchard", "Moonlit Orchard", ["manrope", "cormorant-garamond", "jost", "geist-mono"], [18, 10, 8], "plain", [300, 0.06, 0.38, 80, 0.016, 0.968, 50, 0.06, 0.86], [75, 0.085, 0.7, 260, 0.03, 0.115, 85, 0.05, 0.34]],
  ["champagne-noir", "Champagne Noir", ["jost", "cinzel", "jost", "ibm-plex-mono"], [6, 4, 3], "plain", [75, 0.075, 0.44, 45, 0.02, 0.97, 30, 0.03, 0.86], [78, 0.09, 0.7, 30, 0.016, 0.085, 265, 0.04, 0.3]],
  ["coastal-ivory", "Coastal Ivory", ["figtree", "instrument-serif", "jost", "dm-mono"], [12, 8, 6], "dot-grid", [200, 0.065, 0.4, 45, 0.022, 0.965, 70, 0.05, 0.84], [200, 0.06, 0.66, 205, 0.024, 0.115, 70, 0.045, 0.34]],
  ["provence-herb", "Provence Herb", ["raleway", "eb-garamond", "jost", "geist-mono"], [14, 8, 6], "plain", [250, 0.065, 0.5, 50, 0.022, 0.96, 110, 0.055, 0.82], [250, 0.07, 0.72, 248, 0.024, 0.12, 110, 0.05, 0.34]],
  ["velvet-rose", "Velvet Rose", ["urbanist", "playfair-display", "jost", "ibm-plex-mono"], [10, 6, 4], "plain", [345, 0.115, 0.4, 20, 0.02, 0.955, 80, 0.07, 0.82], [345, 0.1, 0.64, 340, 0.03, 0.105, 80, 0.06, 0.34]],
  ["starlit-ballroom", "Starlit Ballroom", ["plus-jakarta-sans", "bodoni-moda", "jost", "dm-mono"], [8, 6, 4], "plain", [250, 0.1, 0.46, 240, 0.014, 0.975, 80, 0.06, 0.86], [70, 0.095, 0.72, 250, 0.03, 0.095, 245, 0.07, 0.33]],
  ["orchard-cider", "Orchard Cider", ["dm-sans", "lora", "instrument-sans", "geist-mono"], [14, 8, 6], "scanlines", [22, 0.09, 0.44, 48, 0.024, 0.955, 105, 0.06, 0.82], [22, 0.085, 0.65, 32, 0.024, 0.11, 105, 0.055, 0.34]],
  ["opal-dream", "Opal Dream", ["jost", "prata", "jost", "dm-mono"], [26, 16, 12], "dot-grid", [300, 0.07, 0.54, 275, 0.014, 0.976, 175, 0.05, 0.87], [300, 0.075, 0.72, 280, 0.028, 0.13, 175, 0.05, 0.35]],
  ["vows-and-vines", "Vows & Vines", ["plus-jakarta-sans", "cormorant-garamond", "jost", "ibm-plex-mono"], [14, 8, 6], "plain", [125, 0.06, 0.36, 60, 0.02, 0.965, 280, 0.06, 0.84], [125, 0.065, 0.66, 130, 0.026, 0.11, 280, 0.06, 0.35]],
]

function atelierMode(mode, tuple, variant, index) {
  const [accentHue, accentChroma, accentLightness, bgHue, bgChroma, bgLightness, secondaryHue, secondaryChroma, secondaryLightness] = tuple
  const isDark = mode === "dark"
  const l = clamp(bgLightness, 0.06, 0.992)
  const baseC = Math.min(bgChroma, 0.04)
  const step = isDark ? 1 : -1
  const shell = tone(bgHue, l, baseC)
  const surfaces = {
    shell: opaque(shell),
    rail: opaque(tone(bgHue, clamp(l + step * 0.03, 0, 1), baseC + (isDark ? 0.007 : 0.004))),
    panel: opaque(tone(bgHue, clamp(l + step * -0.022, 0, 1), baseC * 0.85)),
    surface: opaque(tone(bgHue, clamp(l + step * -0.036, 0, 1), baseC * 1.1)),
  }
  const accentBase = tone(accentHue, accentLightness, accentChroma)
  const glow = isDark ? 0.14 + (index % 4) * 0.035 : 0.08 + (index % 4) * 0.02
  const gridSize = variant === "scanlines" ? 20 : 24 + (index % 3) * 4
  const background = {
    ...opaque(shell), variant, patternInk: 0.9, patternOpacity: isDark ? 0.46 : 0.38,
    gridSize, glowOpacity: round(glow), scanlineOpacity: isDark ? 0.12 : 0.08,
  }
  return {
    ink: isDark ? tone(bgHue, 0.94, 0.018) : tone(bgHue, 0.215, 0.022),
    accent: accentBase,
    secondary: tone(secondaryHue, secondaryLightness, secondaryChroma),
    status: isDark ? darkStatus() : lightStatus(),
    graphs: deriveGraphs(accentBase),
    background,
    surfaces,
    shade: tone(0, 0, 0),
    fills: { muted: 0.04, hover: 0.04 },
    inkMuted: isDark ? 0.66 : 0.62,
    dividers: isDark
      ? { tone: opaque(tone(bgHue, 0.92, 0.02)), width: 1, strength: 0.18, accentTint: 0.22, edgeGlow: 0.22 }
      : { tone: opaque(tone(bgHue, 0.42, clamp(baseC * 2.2, 0.01, 0.07))), width: 1, strength: 0.22, accentTint: 0.12, edgeGlow: 0.14 },
    shadow: isDark ? darkShadow(bgHue) : lightShadow(bgHue),
  }
}

const atelierPresets = atelier.map(([id, title, fonts, radius, variant, light, dark], index) => {
  const [ui, display, label, mono] = fonts
  return {
    id, title, badge: "Atelier",
    patch: {
      colors: { light: atelierMode("light", light, variant, index), dark: atelierMode("dark", dark, variant, index) },
      typography: { ui, display, label, mono },
      radius: { shell: radius[0], panel: radius[1], control: radius[2] },
    },
  }
})

// --- Source 0: hue-generated presets (`navin_hill` brand themes + live-extracted `Brands`) -----
const huePresetsPath = path.join(sourcesDir, "hue-presets.json")
const huePresets = fs.existsSync(huePresetsPath) ? JSON.parse(fs.readFileSync(huePresetsPath, "utf8")) : []

const data = [...huePresets, ...atelierPresets, ...tweakcnPresets, ...daisyPresets]

// --- Authoritative Developer Overrides (saved from Studio Workbench in dev mode) ----------------
function deepMergeOverride(target, patch) {
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (!target[key] || typeof target[key] !== "object" || Array.isArray(target[key])) target[key] = {}
      deepMergeOverride(target[key], value)
    } else if (value !== undefined) {
      target[key] = structuredClone(value)
    }
  }
}

const overridesPath = path.join(sourcesDir, "preset-overrides.json")
if (fs.existsSync(overridesPath)) {
  const overrides = JSON.parse(fs.readFileSync(overridesPath, "utf8"))
  for (const [id, entry] of Object.entries(overrides)) {
    if (!entry || typeof entry !== "object" || !entry.patch) continue
    const existing = data.find((preset) => preset.id === id)
    if (existing) {
      if (entry.title) existing.title = entry.title
      if (entry.badge) existing.badge = entry.badge
      deepMergeOverride(existing.patch, entry.patch)
    } else {
      data.unshift({
        id,
        title: entry.title ?? titleCase(id),
        badge: entry.badge ?? "navin_hill",
        patch: structuredClone(entry.patch),
      })
    }
  }
}

const ids = new Set(data.map((preset) => preset.id))
if (ids.size !== data.length) throw new Error("Duplicate preset ids")
if (data.length < 100) throw new Error("Expected at least 100 presets, got " + data.length)

fs.writeFileSync(path.join(packageDir, "src/preset-data.json"), JSON.stringify(data) + "\n")
const groupCounts = data.reduce((acc, preset) => {
  const key = preset.badge ?? "Other"
  acc[key] = (acc[key] ?? 0) + 1
  return acc
}, {})
console.log("Generated", data.length, "presets:", Object.entries(groupCounts).map(([k, v]) => `${v} ${k}`).join(", "))
if (unmappedFonts.size) console.log("Unmapped source fonts (fallback used):", [...unmappedFonts].sort().join(", "))
