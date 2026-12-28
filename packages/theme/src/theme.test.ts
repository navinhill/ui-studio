import assert from "node:assert/strict"
import { test } from "node:test"

import {
  applyPreset, applyStyle, auditMode, auditSummary, autoInkColor, contrastRatio, CONTROL_RANGES, createDefaultTheme, deriveControls, deriveGraphs,
  detectFontPairing, fixContrast, FONT_OPTIONS, FONT_PAIRINGS, formatRange, formatTone, pickAutoInk,
  resolveFontSizes, resolveFontWeights, resolveTheme, SHELL_REGIONS, THEME_PRESET_GROUPS, THEME_PRESETS, THEME_STYLES, themeCss, validateThemeRanges,
} from "./index.ts"

test("default theme resolves shadcn colors, charts, typography and shell geometry", () => {
  const { root, dark } = resolveTheme(createDefaultTheme())
  assert.match(root["--primary"]!, /^oklch\(0\.495 0\.064 196\.701\)$/)
  assert.equal(Object.keys(root).filter((key) => /^--chart-\d$/.test(key)).length, 5)
  assert.equal(root["--radius"]!, "var(--ui-radius-control)")
  assert.equal(root["--ui-radius-shell"]!, "14px")
  assert.equal(root["--ui-radius-panel"]!, "8px")
  assert.equal(root["--ui-radius-control"]!, "8px")
  assert.equal(root["--ui-shell-sidebar-width"]!, "224px")
  assert.equal(root["--ui-shell-builder-elements-width"]!, "268px")
  assert.equal(root["--ui-shell-builder-inspector-width"]!, "280px")
  assert.equal(root["--ui-shell-content-width"]!, "1160px")
  assert.equal(root["--ui-scrollbar-size"]!, "10px")
  assert.equal(root["--ui-radius-pill"]!, "999px")
  assert.equal(root["--ui-density"]!, "0.9")
  assert.equal(root["--ui-surface-opacity"]!, "0.9")
  assert.equal(root["--spacing"]!, "calc(0.25rem * var(--ui-density))")
  assert.equal(root["--font-ui-scale"]!, "0.88")
  assert.equal(root["--text-sm"]!, "0.875rem")
  assert.equal(root["--code"]!, "var(--card)")
  assert.equal(root["--code-foreground"]!, "var(--card-foreground)")
  assert.equal(dark["--code"]!, "var(--card)")
  assert.notEqual(dark["--background"]!, root["--background"]!)
})

test("default theme uses Navin Teal palette with calibrated typography and radius", () => {
  const fallback = createDefaultTheme()
  const navinTeal = applyPreset("navin-teal")
  assert.deepEqual(fallback.colors, navinTeal.colors)
  assert.equal(fallback.library.preset, "navin-teal")
  assert.equal(THEME_PRESETS[0]?.id, "navin-teal")
  assert.equal(fallback.typography.ui, "vercetti")
  assert.equal(fallback.typography.profiles.ui.sizeAdjust, -0.12)
  assert.equal(fallback.typography.display, "andada-ht")
  assert.equal(fallback.typography.profiles.display.trackingAdjust, 0.03)
  assert.equal(fallback.typography.label, "instrument-sans")
  assert.equal(fallback.typography.profiles.label.sizeAdjust, -0.12)
  assert.equal(fallback.typography.profiles.label.weightAdjust, -35)
  assert.equal(fallback.typography.profiles.label.trackingAdjust, -0.065)
  assert.equal(fallback.typography.profiles.label.leadingAdjust, -0.2)
  assert.equal(fallback.typography.mono, "necto-mono")
  assert.equal(fallback.typography.profiles.mono.sizeAdjust, -0.02)
  assert.equal(fallback.typography.profiles.mono.weightAdjust, 80)
  assert.equal(fallback.radius.shell, 14)
  assert.equal(fallback.radius.panel, 8)
  assert.equal(fallback.radius.control, 8)
  assert.equal(fallback.radius.pill, 999)
  assert.equal(fallback.colors.light.background.shaderSpeed, 0.05)
  assert.equal(CONTROL_RANGES.background.shaderSpeed.min, 0)
  assert.equal(CONTROL_RANGES.background.shaderSpeed.max, 1)
  assert.equal(CONTROL_RANGES.background.shaderSpeed.step, 0.01)
  assert.equal(CONTROL_RANGES.radius.pill.min, 0)
  assert.equal(CONTROL_RANGES.radius.pill.max, 999, "pill radius uses the industry-standard 999px full-round sentinel")
  assert.match(resolveTheme(fallback).root["--ui-radius-pill"]!, /^999px$/)
})

test("shell layout defaults: side rail, icon collapse, floating regions, sidebar search off, header/footer and builder defaults", () => {
  const theme = createDefaultTheme()
  assert.equal(theme.shell.navPlacement, "side")
  assert.equal(theme.shell.siderailCollapse, "icons")
  assert.equal(theme.shell.overlayMode, "sheet")
  assert.equal(theme.shell.sheetLayout, "push")
  assert.deepEqual(theme.shell.surfaces, { nav: "floating", utility: "floating", content: "floating" })
  assert.equal(theme.shell.sidebarTabs, true)
  assert.equal(theme.shell.sidebarSearch, false)
  assert.equal(theme.shell.density, 0.9)
  assert.equal(theme.shell.surfaceOpacity, 0.9)
  assert.deepEqual(theme.shell.scrollbar, { visible: false, size: 10 })
  assert.deepEqual(theme.shell.resizing, { sidebar: true, footer: true, panel: true })
  assert.equal(theme.shell.header.sticky, true)
  assert.equal(theme.shell.footer.visible, false)
  assert.equal(theme.shell.builder.shellVariant, "sidebar")
  assert.deepEqual(theme.accessibility, { autoInk: true })
  assert.deepEqual(validateThemeRanges(theme), [])
})

test("light and dark source values stay independent", () => {
  const theme = createDefaultTheme()
  theme.colors.light.accent.hue = 120
  theme.colors.light.dividers.tone.hue = 30
  const { root, dark } = resolveTheme(theme)
  assert.match(root["--primary"]!, / 120\)$/)
  assert.match(root["--ui-divider-tone"]!, / 30\)$/)
  assert.match(dark["--primary"]!, / 193\.187\)$/)
  assert.match(dark["--ui-divider-tone"]!, / 196\.588\)$/)
})

test("light and dark do not share mutable secondary, status or fill sources", () => {
  const theme = createDefaultTheme()
  theme.colors.dark.secondary.hue = 10
  theme.colors.dark.status.error.hue = 20
  theme.colors.dark.fills.muted = 0.9
  assert.notEqual(theme.colors.light.secondary.hue, 10)
  assert.notEqual(theme.colors.light.status.error.hue, 20)
  assert.notEqual(theme.colors.light.fills.muted, 0.9)
  for (const preset of THEME_PRESETS) {
    const applied = applyPreset(preset.id)
    assert.notEqual(applied.colors.light.secondary, applied.colors.dark.secondary, preset.id)
    assert.notEqual(applied.colors.light.status, applied.colors.dark.status, preset.id)
    assert.notEqual(applied.colors.light.fills, applied.colors.dark.fills, preset.id)
  }
})

test("preset light colors are not overwritten by their dark counterparts", () => {
  const theme = applyPreset("ivory-sage")
  assert.equal(theme.colors.light.accent.hue, 150)
  assert.equal(theme.colors.light.accent.lightness, 0.43)
  assert.equal(theme.colors.dark.accent.hue, 150)
  assert.equal(theme.colors.dark.accent.lightness, 0.68)
  assert.equal(theme.colors.light.secondary.hue, 12)
  assert.equal(theme.colors.light.secondary.lightness, 0.83)
  assert.equal(theme.colors.dark.secondary.lightness, 0.34)
  const noir = applyPreset("noir-tie")
  assert.ok(noir.colors.light.status.error.lightness < 0.72, "light error lightness")
  assert.ok(noir.colors.dark.status.error.lightness > 0.6, "dark error lightness")
  assert.notDeepEqual(noir.colors.light.background, noir.colors.dark.background)
})

test("typography interpolates global scales and applies each role profile", () => {
  const theme = createDefaultTheme()
  theme.typography.size = 1
  theme.typography.weight = -1
  theme.typography.ui = "inter"
  theme.typography.profiles.ui = { sizeAdjust: 0.2, weightAdjust: 140, trackingAdjust: 0.005, leadingAdjust: 0.2 }
  const { root } = resolveTheme(theme)
  assert.equal(root["--font-size-base"]!, "1.0625rem")
  assert.equal(root["--font-weight-medium"]!, "460")
  assert.equal(root["--font-ui-scale"]!, "1.2")
  assert.equal(root["--font-ui-weight"]!, "600")
  assert.equal(root["--font-ui-tracking"]!, "0em")
  assert.equal(root["--font-ui-leading"]!, "1.8")
  assert.match(root["--font-sans"]!, /Inter Variable/)
  assert.deepEqual(resolveFontSizes(0).base, "1rem")
  assert.deepEqual(resolveFontWeights(0).bold, 620)
})

test("surfaces and controls are independent source layers", () => {
  const theme = createDefaultTheme()
  const baseline = resolveTheme(theme)
  theme.colors.light.surfaces.panel = { hue: 200, lightness: 0.8, chroma: 0.05, opacity: 1 }
  const shifted = resolveTheme(theme)
  assert.notEqual(shifted.root["--ui-panel"], baseline.root["--ui-panel"])
  for (const token of ["--ui-control-bg", "--ui-control-hover-bg", "--ui-control-active-bg", "--ui-button-bg", "--ui-button-hover-bg", "--ui-button-active-bg", "--ui-scrollbar-thumb"]) {
    assert.equal(shifted.root[token], baseline.root[token], token)
  }
  // Card surfaces still follow surfaces through their own tokens.
  assert.notEqual(shifted.root["--card"], baseline.root["--card"])
  assert.equal(shifted.root["--ui-card-section-bg"], baseline.root["--ui-card-section-bg"])
  theme.colors.light.controls.active = { hue: 120, lightness: 0.7, chroma: 0.1, opacity: 1 }
  assert.match(resolveTheme(theme).root["--ui-control-active-bg"]!, / 120\)$/)
  assert.equal(resolveTheme(theme).root["--ui-panel"], shifted.root["--ui-panel"])
})

test("controls default to accent shading and stay editable per mode", () => {
  const theme = createDefaultTheme()
  const { root, dark } = resolveTheme(theme)
  assert.equal(root["--ui-button-bg"], root["--primary"])
  assert.match(root["--ui-button-hover-bg"]!, /^oklch\(/)
  assert.notEqual(root["--ui-button-hover-bg"], root["--ui-button-bg"])
  assert.notEqual(root["--ui-button-active-bg"], root["--ui-button-hover-bg"])
  assert.notEqual(dark["--ui-button-hover-bg"], root["--ui-button-hover-bg"])
  assert.match(root["--ui-button-foreground"]!, /--ui-ink/)
  // A preset derives button fills from its own accent.
  const signature = applyPreset("champagne-waltz")
  const signatureCss = resolveTheme(signature)
  assert.equal(signatureCss.root["--ui-button-bg"], signatureCss.root["--primary"])
  assert.equal(signatureCss.dark["--ui-button-bg"], signatureCss.dark["--primary"])
  // Explicitly saved controls survive re-derivation.
  const custom = applyPreset("champagne-waltz")
  custom.colors.light.controls.buttonActive = { hue: 12, lightness: 0.3, chroma: 0.2, opacity: 1 }
  const derived = deriveControls({ ...custom.colors.light, accent: custom.colors.light.accent }, "light")
  assert.deepEqual(derived.button, custom.colors.light.controls.button)
})

test("background variants, pattern and scanline strengths all resolve", () => {
  const theme = createDefaultTheme()
  theme.colors.light.background.variant = "scanlines"
  theme.colors.light.background.scanlineOpacity = 0.42
  theme.colors.light.background.patternOpacity = 0.25
  theme.colors.light.background.gridSize = 30
  const { root } = resolveTheme(theme)
  assert.match(root["--ui-background-image"]!, /var\(--ui-scanline-ink\)/)
  assert.equal(root["--ui-scanline-ink"]!, "color-mix(in oklab, var(--ui-ink) 42%, transparent)")
  assert.equal(root["--ui-background-opacity"]!, "25%")
  assert.equal(root["--ui-background-size"]!, "100% 11px")
  theme.colors.light.background.variant = "dot-grid"
  assert.match(resolveTheme(theme).root["--ui-background-image"]!, /radial-gradient/)
  theme.colors.light.background.variant = "cross-grid"
  assert.match(resolveTheme(theme).root["--ui-background-image"]!, /linear-gradient\(to right/)
})

test("grid ink slider value, label and resolved strength agree", () => {
  const theme = createDefaultTheme()
  const spec = CONTROL_RANGES.background.patternInk
  assert.equal(theme.colors.light.background.patternInk, 0.9)
  assert.equal(formatRange(theme.colors.light.background.patternInk, spec), "90%")
  assert.match(resolveTheme(theme).root["--ui-background-ink"]!, /var\(--ui-ink\) 90%/)
  theme.colors.light.background.patternInk = 0.5
  assert.equal(formatRange(0.5, spec), "50%")
  assert.match(resolveTheme(theme).root["--ui-background-ink"]!, /var\(--ui-ink\) 50%/)
  assert.deepEqual(validateThemeRanges(theme), [])
})

test("divider tone, tint, width and glow resolve together", () => {
  const theme = createDefaultTheme()
  Object.assign(theme.colors.light.dividers, {
    tone: { hue: 18, lightness: 0.44, chroma: 0.09, opacity: 1 },
    width: 3, strength: 0.35, accentTint: 0.2, edgeGlow: 0.5,
  })
  const divider = resolveTheme(theme).root["--ui-divider"]!
  assert.match(divider, /oklch\(0\.44 0\.09 18\)/)
  assert.match(divider, /var\(--primary\) 20%/)
  assert.equal(resolveTheme(theme).root["--ui-divider-width"]!, "3px")
  assert.match(resolveTheme(theme).root["--ui-divider-glow-right"]!, /^3px 0px 9px -6px/)
})

test("surface solidity multiplies each layer's source opacity", () => {
  const theme = createDefaultTheme()
  theme.colors.light.surfaces.panel.opacity = 0.5
  theme.shell.surfaceOpacity = 0.5
  const { root } = resolveTheme(theme)
  assert.match(root["--ui-panel"]!, / \/ 0\.25\)$/)
  theme.shell.surfaceOpacity = 1.4
  assert.match(resolveTheme(theme).root["--ui-panel"]!, / \/ 0\.7\)$/)
})

test("graphs derive from accent and exports include roots for both modes", () => {
  const theme = createDefaultTheme()
  theme.colors.light.graphs = deriveGraphs({ hue: 340, lightness: 0.57, chroma: 0.09 })
  const { root } = resolveTheme(theme)
  assert.match(root["--chart-1"]!, / 340\)$/)
  assert.match(root["--chart-2"]!, / 25\)$/)
  assert.match(root["--chart-4"]!, / 190\)$/)
  assert.match(root["--chart-5"]!, / 260\)$/)
  const css = themeCss(theme)
  assert.match(css, /^:root \{/)
  assert.match(css, /\.dark \{/)
})


test("all curated presets and eight style profiles validate against every slider range", () => {
  assert.ok(THEME_PRESETS.length >= 100)
  assert.equal(new Set(THEME_PRESETS.map((preset) => preset.id)).size, THEME_PRESETS.length)
  assert.equal(THEME_PRESET_GROUPS[0], "navin_hill")
  for (const requiredGroup of ["navin_hill", "Brands", "Atelier", "TweakCN", "DaisyUI"]) {
    assert.ok(THEME_PRESET_GROUPS.includes(requiredGroup), `Missing preset group: ${requiredGroup}`)
  }
  assert.equal(THEME_STYLES.length, 8)
  assert.deepEqual(validateThemeRanges(createDefaultTheme()), [])
  for (const preset of THEME_PRESETS) {
    const theme = applyPreset(preset.id)
    assert.deepEqual(validateThemeRanges(theme), [], preset.id)
    assert.equal(theme.colors.light.graphs.length, 5, preset.id)
    assert.equal(theme.colors.dark.graphs.length, 5, preset.id)
    for (const style of THEME_STYLES) assert.deepEqual(validateThemeRanges(applyStyle(theme, style.id)), [], preset.id + "/" + style.id)
  }
})

test("navin_hill and hue-pulled Brands presets inherit defaults appropriately and pass WCAG AA in both modes", () => {
  const baseline = createDefaultTheme()
  assert.deepEqual(
    THEME_PRESETS.filter((entry) => entry.badge === "navin_hill").map((entry) => entry.id),
    ["navin-teal", "navin-rose", "navin-amber"],
  )
  for (const id of ["navin-teal", "navin-rose", "navin-amber"]) {
    const preset = THEME_PRESETS.find((entry) => entry.id === id)
    assert.ok(preset, `Missing navin_hill preset: ${id}`)
    assert.equal(preset.badge, "navin_hill")
    const applied = applyPreset(id)
    assert.deepEqual(applied.typography, baseline.typography, `${id} inherits default typography`)
    assert.deepEqual(applied.radius, baseline.radius, `${id} inherits default radius`)
    assert.deepEqual(applied.shell, baseline.shell, `${id} inherits default shell layout`)
    for (const mode of ["light", "dark"] as const) {
      assert.deepEqual(auditMode(applied, mode).filter((check) => !check.passes).map((c) => c.id), [], `${id} ${mode} WCAG AA`)
    }
  }
  for (const preset of THEME_PRESETS.filter((entry) => entry.badge === "Brands")) {
    const applied = applyPreset(preset.id)
    for (const mode of ["light", "dark"] as const) {
      assert.deepEqual(auditMode(applied, mode).filter((check) => !check.passes).map((c) => c.id), [], `${preset.id} ${mode} WCAG AA`)
    }
  }
})

test("preset conversion retains primary colors and mapped typography", () => {
  const theme = applyPreset("elegant-luxury")
  assert.ok(Math.abs(theme.colors.light.accent.hue - 24.938) < 0.01)
  assert.ok(Math.abs(theme.colors.light.accent.lightness - 0.465) < 0.001)
  assert.ok(Math.abs(theme.colors.light.accent.chroma - 0.147) < 0.001)
  assert.equal(theme.typography.ui, "poppins")
  assert.equal(theme.typography.display, "libre-baskerville")
  assert.equal(theme.typography.mono, "ibm-plex-mono")
  assert.equal(theme.radius.control, 6)
  assert.equal(theme.library.preset, "elegant-luxury")
  const serif = applyStyle(createDefaultTheme(), "sera")
  assert.equal(serif.typography.ui, "lora")
  assert.equal(serif.typography.display, "playfair-display")
  assert.equal(serif.radius.shell, 8)
  assert.deepEqual(validateThemeRanges(serif), [])
  // TweakCN themes keep their own palette; DaisyUI themes derive an independent counterpart mode.
  const daisy = applyPreset("daisy-light")
  assert.notEqual(daisy.colors.light.accent.hue, 0)
  assert.notEqual(daisy.colors.light.background.lightness, daisy.colors.dark.background.lightness)
  assert.equal(daisy.library.preset, "daisy-light")
})

test("font registry IDs are unique and every preset/style role resolves", () => {
  assert.equal(new Set(FONT_OPTIONS.map((font) => font.id)).size, FONT_OPTIONS.length)
  assert.ok(FONT_OPTIONS.length >= 40)
  for (const theme of [createDefaultTheme(), ...THEME_PRESETS.map((preset) => applyPreset(preset.id))]) {
    for (const role of ["ui", "display", "label", "mono"] as const) {
      assert.ok(FONT_OPTIONS.some((font) => font.id === theme.typography[role]), theme.typography[role])
    }
  }
  for (const style of THEME_STYLES) for (const family of Object.values(style.fonts)) assert.ok(FONT_OPTIONS.some((font) => font.id === family), family)
})

test("shadow sources drive the complete Tailwind shadow scale", () => {
  const theme = createDefaultTheme()
  Object.assign(theme.colors.light.shadow, { blur: 6, spread: 1, offsetX: -2, offsetY: 4, opacity: 0.25 })
  const { root } = resolveTheme(theme)
  assert.match(root["--shadow-sm"]!, /^-2px 4px 6px 1px /)
  assert.match(root["--shadow-md"]!, /^-4px 8px 12px 2px /)
  assert.match(root["--shadow-sm"]!, /25%/)
  assert.equal(Object.keys(root).includes("--ui-shell-rail-width"), false)
})

test("all CSS color formats convert literals without touching derived expressions", () => {
  const theme = applyPreset("elegant-luxury")
  const css = themeCss(theme, "hex")
  assert.doesNotMatch(css, /oklch\(/)
  assert.match(css, /--primary: #[0-9a-f]{6}/)
  assert.match(css, /color-mix\(in oklab/)
  for (const format of ["hsl", "rgb", "hex"] as const) {
    assert.doesNotMatch(themeCss(theme, format), /oklch\(/)
  }
  assert.match(formatTone({ hue: 0, lightness: 0.5, chroma: 0.1, opacity: 0.5 }, "rgb"), / \/ 0\.5\)/)
})


test("accessibility: default theme passes WCAG AA contrast checks and fixContrast repairs failing palettes", () => {
  const theme = createDefaultTheme()
  for (const mode of ["light", "dark"] as const) {
    const checks = auditMode(theme, mode)
    assert.ok(checks.length >= 10, "audit covers text, muted, accent and filled-label pairs")
    assert.deepEqual(checks.filter((item) => !item.passes).map((item) => item.id), [], mode)
    assert.deepEqual(auditSummary(checks).failing, [])
  }
  assert.ok(contrastRatio({ hue: 0, lightness: 0, chroma: 0 }, { hue: 0, lightness: 1, chroma: 0 }) > 20)
  const broken = structuredClone(theme)
  broken.colors.light.accent = { hue: 277, lightness: 0.82, chroma: 0.05 }
  broken.colors.light.inkMuted = 0.2
  broken.colors.light.controls.button = { hue: 277, lightness: 0.6, chroma: 0.05, opacity: 1 }
  assert.ok(auditMode(broken, "light").some((item) => !item.passes))
  const fixed = fixContrast(broken, "light")
  assert.deepEqual(auditMode(fixed, "light").filter((item) => !item.passes).map((item) => item.id), [])
})

test("auto font pairing: palette hue selects a valid curated pairing and all pairing fonts exist", () => {
  const ids = new Set(FONT_OPTIONS.map((font) => font.id))
  const warm = detectFontPairing({ accent: { hue: 350, lightness: 0.6, chroma: 0.15 } })
  const gold = detectFontPairing({ accent: { hue: 72, lightness: 0.6, chroma: 0.15 } })
  const cool = detectFontPairing({ accent: { hue: 210, lightness: 0.6, chroma: 0.15 } })
  const neutral = detectFontPairing({ accent: { hue: 210, lightness: 0.6, chroma: 0.01 } })
  assert.equal(warm.id, "blush")
  assert.equal(warm.name, "Romantic blush")
  assert.equal(warm.label, "jost")
  assert.equal(gold.id, "champagne")
  assert.equal(gold.label, "plus-jakarta-sans")
  assert.equal(cool.id, "ocean")
  assert.equal(cool.label, "instrument-sans")
  assert.equal(neutral.id, "neutral")
  assert.equal(neutral.label, "manrope")
  for (const detected of [warm, gold, cool, neutral]) {
    assert.ok(ids.has(detected.ui), detected.ui)
    assert.ok(ids.has(detected.display), detected.display)
    assert.ok(ids.has(detected.label), detected.label)
    assert.ok(ids.has(detected.mono), detected.mono)
  }
  assert.notEqual(warm.display, cool.display)
  for (const profile of FONT_PAIRINGS) for (const id of Object.values(profile.fonts)) assert.ok(ids.has(id), id)
  assert.equal(createDefaultTheme().typography.autoPairing, true)
})

test("automatic font color flips ink to the readable dark/light side for page and surface colors", () => {
  const theme = createDefaultTheme()
  assert.equal(theme.accessibility.autoInk, true)
  const lightInk = pickAutoInk(theme.colors.light)
  assert.equal(lightInk, "dark")
  theme.colors.light.background = { ...theme.colors.light.background, lightness: 0.05 }
  assert.equal(pickAutoInk(theme.colors.light, [theme.colors.light.background]), "light")
  assert.ok(autoInkColor(theme.colors.light, [theme.colors.light.background]).lightness > 0.9)
  const darkPanel = { ...theme.colors.light.surfaces.panel, lightness: 0.07 }
  assert.equal(pickAutoInk(theme.colors.light, [darkPanel]), "light")
  assert.equal(pickAutoInk(applyPreset("noir-tie").colors.dark, [applyPreset("noir-tie").colors.dark.background]), "light")
})

test("pill radius accepts 999px and style validation still passes all presets", () => {
  const theme = createDefaultTheme()
  theme.radius.pill = 999
  assert.deepEqual(validateThemeRanges(theme), [])
  theme.radius.pill = 1200
  assert.ok(validateThemeRanges(theme).length > 0)
})

test("background color mix count and shader placement/angle ranges validate cleanly", () => {
  const theme = createDefaultTheme()
  assert.equal(theme.colors.light.background.colorMixCount, 2)
  assert.equal(theme.colors.light.background.shaderAngle, 0)
  assert.equal(theme.colors.light.background.shaderOffsetX, 0)
  assert.equal(theme.colors.light.background.shaderOffsetY, 0)
  assert.equal(theme.colors.light.background.shaderScale, 1)
  theme.colors.light.background.variant = "warp"
  theme.colors.light.background.colorMixCount = 3
  theme.colors.light.background.shaderAngle = 135
  theme.colors.light.background.shaderOffsetX = -0.3
  theme.colors.light.background.shaderOffsetY = 0.25
  theme.colors.light.background.shaderScale = 1.4
  assert.deepEqual(validateThemeRanges(theme), [])
  theme.colors.light.background.shaderScale = 5
  assert.ok(validateThemeRanges(theme).some((f) => f.includes("shaderScale")))
})

test("highlight role: optional brand pop colour, accent fallback, AA-checked ink and template presets", () => {
  const base = resolveTheme(createDefaultTheme())
  assert.equal(base.root["--highlight"], base.root["--primary"])
  assert.equal(base.root["--highlight-foreground"], base.root["--primary-foreground"])
  assert.equal(base.root["--ui-highlight"], base.root["--highlight"])
  for (const id of ["padel-club", "morrow", "hive", "morph", "relay-saas"]) {
    const preset = THEME_PRESETS.find((entry) => entry.id === id)
    assert.ok(preset, `missing template preset ${id}`)
    assert.equal(preset.badge, "Templates")
    const theme = applyPreset(id)
    assert.ok(theme.colors.light.highlight, `${id} light highlight missing`)
    assert.ok(theme.colors.dark.highlight, `${id} dark highlight missing`)
    assert.ok(auditMode(theme, "light").every((check) => check.passes), `${id} light contrast`)
    assert.ok(auditMode(theme, "dark").every((check) => check.passes), `${id} dark contrast`)
  }
  const padel = resolveTheme(applyPreset("padel-club"))
  assert.notEqual(padel.root["--highlight"], padel.root["--primary"])
  assert.ok(padel.root["--highlight-foreground"] && padel.root["--highlight-foreground"] !== padel.root["--highlight"])
})
