import defaultOverrides from "./default-overrides.json" with { type: "json" }
import { GRAPH_HUE_OFFSETS, type Controls, type DeepPartial, type Layer, type Mode, type ModeColors, type SurfaceScale, type ThemeParams, type Tone, type Typography } from "./schema.ts"
import { normalizeFontId } from "./typography.ts"

function deepMerge(target: Record<string, unknown>, patch: Record<string, unknown>) {
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const child = target[key]
      if (!child || typeof child !== "object" || Array.isArray(child)) target[key] = {}
      deepMerge(target[key] as Record<string, unknown>, value as Record<string, unknown>)
    } else if (value !== undefined) {
      target[key] = structuredClone(value)
    }
  }
}

const tone = (hue: number, lightness: number, chroma: number): Tone => ({ hue, lightness, chroma })
const opaque = (t: Tone): Layer => ({ ...t, opacity: 1 })
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/** Derives the complete five-color shadcn chart set without dropping chart 5. */
export function deriveGraphs(accent: Tone, extra: Tone[] = []): Layer[] {
  const derived = GRAPH_HUE_OFFSETS.map((offset) => opaque({ ...accent, hue: wrapHue(accent.hue + offset) }))
  return [...derived, ...extra.map(opaque)]
}
export const wrapHue = (hue: number) => ((Math.round(hue) % 360) + 360) % 360

function mixTones(a: Tone, b: Tone, t: number): Tone {
  const delta = ((b.hue - a.hue + 540) % 360) - 180
  return {
    hue: wrapHue(a.hue + delta * t),
    lightness: clamp01(a.lightness + (b.lightness - a.lightness) * t),
    chroma: clamp01(a.chroma + (b.chroma - a.chroma) * t),
  }
}

interface ControlSources {
  accent: Tone
  ink: Tone
  background: Layer
  surfaces: SurfaceScale
}

/**
 * Defaults for the control layer. Quiet controls are accent-tinted neutral
 * steps on the panel; buttons are the accent itself, shaded toward the text
 * ink on hover and back toward the canvas (or deeper into ink) when pressed.
 * The result is stored on the theme and every value stays editable.
 */
export function deriveControls({ accent, ink, background, surfaces }: ControlSources, mode: Mode): Controls {
  const panel = surfaces.panel
  const lift = mode === "dark" ? 1 : -1
  const quiet = (step: number, chroma: number) => opaque({
    hue: accent.hue,
    lightness: clamp01(panel.lightness + lift * step),
    chroma: clamp01(accent.chroma * chroma),
  })
  return {
    base: quiet(0.045, 0.05),
    hover: quiet(0.09, 0.11),
    active: quiet(0.115, 0.4),
    button: opaque(accent),
    buttonHover: opaque(mixTones(accent, ink, 0.1)),
    buttonActive: opaque(mode === "dark" ? mixTones(accent, background, 0.35) : mixTones(accent, ink, 0.22)),
  }
}

export function createDefaultTypography(): Typography {
  return {
    ui: "vercetti",
    display: "andada-ht",
    label: "instrument-sans",
    mono: "necto-mono",
    size: 0,
    weight: 0,
    autoPairing: true,
    profiles: {
      ui: { sizeAdjust: -0.12, weightAdjust: 0, trackingAdjust: 0, leadingAdjust: 0 },
      display: { sizeAdjust: 0, weightAdjust: 0, trackingAdjust: 0.03, leadingAdjust: 0 },
      label: { sizeAdjust: -0.12, weightAdjust: -35, trackingAdjust: -0.065, leadingAdjust: -0.2 },
      mono: { sizeAdjust: -0.02, weightAdjust: 80, trackingAdjust: 0, leadingAdjust: 0 },
    },
  }
}

/**
 * Default theme colors: Navin Teal palette (`navin_hill` signature colorway) on Light Mode,
 * paired with Studio's calibrated typography, 90% surface solidity, 90% density,
 * floating regions, and calibrated shader speed (0.05).
 */
export function createDefaultTheme(): ThemeParams {
  const lightBase: Omit<ModeColors, "controls"> = {
    ink: tone(196.55, 0.229, 0.009),
    accent: tone(196.701, 0.495, 0.064),
    secondary: tone(184.067, 0.928, 0.012),
    status: {
      info: tone(232, 0.52, 0.15), success: tone(157.913, 0.573, 0.101),
      warning: tone(73.943, 0.677, 0.126), error: tone(26.27, 0.578, 0.165),
    },
    graphs: [
      opaque(tone(197, 0.495, 0.064)), opaque(tone(242, 0.495, 0.064)),
      opaque(tone(357, 0.495, 0.064)), opaque(tone(47, 0.495, 0.064)),
      opaque(tone(117, 0.495, 0.064)),
    ],
    background: {
      ...opaque(tone(95.099, 0.973, 0.005)), variant: "plain", patternInk: 0.9,
      patternOpacity: 0.38, gridSize: 24, glowOpacity: 0.08, scanlineOpacity: 0.08,
      shaderShape: "sphere", shaderType: "4x4", shaderSize: 2, shaderSpeed: 0.05,
      colorMixCount: 2, adjacentSource: "accent", tertiarySource: "secondary", color3Source: "tertiary",
      shaderAngle: 0, shaderOffsetX: 0, shaderOffsetY: 0, shaderScale: 1,
      image: null, imageMode: "duotone",
    },
    surfaces: {
      shell: opaque(tone(95.099, 0.973, 0.005)), rail: opaque(tone(84.58, 0.908, 0.012)),
      panel: opaque(tone(91.485, 0.949, 0.008)), surface: opaque(tone(80.702, 0.847, 0.015)),
    },
    shade: tone(0, 0, 0), fills: { muted: 0.04, hover: 0.04 }, inkMuted: 0.64,
    dividers: {
      tone: opaque(tone(84.58, 0.908, 0.012)), width: 1, strength: 0.9, accentTint: 0.05, edgeGlow: 0.08,
    },
    shadow: { tone: tone(95.099, 0.28, 0.03), opacity: 0.09, blur: 12, spread: -3, offsetX: 0, offsetY: 4 },
  }
  const darkBase: Omit<ModeColors, "controls"> = {
    ...lightBase,
    ink: tone(95.099, 0.973, 0.005),
    accent: tone(193.187, 0.677, 0.068),
    secondary: tone(196.023, 0.313, 0.023),
    status: {
      info: tone(232, 0.72, 0.145), success: tone(157.913, 0.573, 0.101),
      warning: tone(73.943, 0.677, 0.126), error: tone(26.27, 0.578, 0.165),
    },
    fills: { ...lightBase.fills }, inkMuted: 0.68,
    graphs: [
      opaque(tone(193, 0.677, 0.068)), opaque(tone(238, 0.677, 0.068)),
      opaque(tone(353, 0.677, 0.068)), opaque(tone(43, 0.677, 0.068)),
      opaque(tone(113, 0.677, 0.068)),
    ],
    background: {
      ...lightBase.background, ...opaque(tone(196.644, 0.191, 0.006)),
      patternOpacity: 0.46, glowOpacity: 0.14, scanlineOpacity: 0.12,
    },
    surfaces: {
      shell: opaque(tone(196.644, 0.191, 0.006)), rail: opaque(tone(196.588, 0.274, 0.01)),
      panel: opaque(tone(196.55, 0.229, 0.009)), surface: opaque(tone(184.841, 0.358, 0.008)),
    },
    shade: tone(0, 0, 0),
    dividers: {
      tone: opaque(tone(196.588, 0.274, 0.01)), width: 1, strength: 0.85, accentTint: 0.08, edgeGlow: 0.12,
    },
    shadow: { tone: tone(196.644, 0.05, 0.02), opacity: 0.32, blur: 18, spread: -5, offsetX: 0, offsetY: 6 },
  }
  const light: ModeColors = { ...lightBase, controls: deriveControls(lightBase, "light") }
  const dark: ModeColors = { ...darkBase, controls: deriveControls(darkBase, "dark") }
  const baseTheme: ThemeParams = {
    version: 1,
    colors: { light, dark },
    radius: { shell: 14, panel: 8, control: 8, pill: 999 },
    typography: createDefaultTypography(),
    shell: {
      sidebarWidth: 224, utilityWidth: 360, builderElementsWidth: 268, builderInspectorWidth: 280,
      toolbarHeight: 64, contentWidth: 1160, density: 0.9, surfaceOpacity: 0.9,
      navPlacement: "side", siderailCollapse: "icons", overlayMode: "sheet", sheetLayout: "push",
      surfaces: { nav: "floating", utility: "floating", content: "floating" },
      resizing: { sidebar: true, footer: true, panel: true },
      scrollbar: { visible: false, size: 10 },
      header: {
        sticky: true, floating: false, surface: "panel", tone: "surface",
        opacity: 1, blur: 12, border: "edge", shadow: "none", radius: "auto",
      },
      footer: {
        visible: false, sticky: false, surface: "panel", tone: "surface",
        opacity: 1, height: 40, border: "edge", shadow: "none", radius: "auto",
      },
      builder: {
        elementsSurface: "floating", inspectorSurface: "floating", canvasSurface: "floating",
        shellVariant: "sidebar", showNav: true, showHeader: true, defaultView: "page",
      },
      selectChevrons: false,
      sidebarTabs: true,
      sidebarSearch: false,
    },
    accessibility: { autoInk: true },
    library: { preset: "navin-teal", style: null },
  }
  const overrides = defaultOverrides as DeepPartial<ThemeParams>
  if (overrides && typeof overrides === "object" && Object.keys(overrides).length > 0) {
    const fallbackType = createDefaultTypography()
    deepMerge(baseTheme as unknown as Record<string, unknown>, overrides as Record<string, unknown>)
    baseTheme.typography.ui = normalizeFontId(baseTheme.typography.ui, fallbackType.ui)
    baseTheme.typography.display = normalizeFontId(baseTheme.typography.display, fallbackType.display)
    baseTheme.typography.label = normalizeFontId(baseTheme.typography.label, fallbackType.label)
    baseTheme.typography.mono = normalizeFontId(baseTheme.typography.mono, fallbackType.mono)
  }
  return baseTheme
}
