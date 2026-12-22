import { GRAPH_HUE_OFFSETS, type Controls, type Layer, type Mode, type ModeColors, type SurfaceScale, type ThemeParams, type Tone, type Typography } from "./schema.ts"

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

const profile = () => ({ sizeAdjust: 0, weightAdjust: 0, trackingAdjust: 0, leadingAdjust: 0 })
export function createDefaultTypography(): Typography {
  return {
    ui: "system", display: "system", label: "system-mono", mono: "system-mono",
    size: 0, weight: 0, autoPairing: true,
    profiles: { ui: profile(), display: profile(), label: profile(), mono: profile() },
  }
}

const defaultShadow = () => ({ tone: tone(0, 0, 0), opacity: 0.1, blur: 3, spread: 0, offsetX: 0, offsetY: 1 })

/**
 * Default theme colors: Rosewood Manor's palette (Atelier preset). The
 * Rosewood Manor preset itself stays untouched as its own selection; this only
 * replaces the unreserved Default palette with the same source colors.
 */
export function createDefaultTheme(): ThemeParams {
  const lightBase: Omit<ModeColors, "controls"> = {
    ink: tone(25, 0.215, 0.022),
    accent: tone(355, 0.36, 0.1),
    secondary: tone(15, 0.85, 0.055),
    status: {
      info: tone(232, 0.52, 0.15), success: tone(158, 0.58, 0.14),
      warning: tone(68, 0.72, 0.16), error: tone(24, 0.66, 0.18),
    },
    graphs: [
      opaque(tone(355, 0.36, 0.1)), opaque(tone(40, 0.36, 0.1)),
      opaque(tone(155, 0.36, 0.1)), opaque(tone(205, 0.36, 0.1)),
      opaque(tone(275, 0.36, 0.1)),
    ],
    background: {
      ...opaque(tone(25, 0.958, 0.022)), variant: "dot-grid", patternInk: 0.9,
      patternOpacity: 0.38, gridSize: 28, glowOpacity: 0.14, scanlineOpacity: 0.08,
      shaderShape: "sphere", shaderType: "4x4", shaderSize: 2, shaderSpeed: 0.6, image: null, imageMode: "duotone",
    },
    surfaces: {
      shell: opaque(tone(25, 0.958, 0.022)), rail: opaque(tone(25, 0.928, 0.026)),
      panel: opaque(tone(25, 0.98, 0.019)), surface: opaque(tone(25, 0.994, 0.024)),
    },
    shade: tone(0, 0, 0), fills: { muted: 0.04, hover: 0.04 }, inkMuted: 0.62,
    dividers: {
      tone: opaque(tone(25, 0.42, 0.048)), width: 1, strength: 0.22, accentTint: 0.12, edgeGlow: 0.14,
    },
    shadow: { tone: tone(25, 0.28, 0.03), opacity: 0.09, blur: 12, spread: -3, offsetX: 0, offsetY: 4 },
  }
  const darkBase: Omit<ModeColors, "controls"> = {
    ...lightBase,
    ink: tone(12, 0.94, 0.018),
    accent: tone(354, 0.62, 0.085),
    secondary: tone(18, 0.33, 0.05),
    status: {
      info: tone(232, 0.72, 0.145), success: tone(156, 0.72, 0.14),
      warning: tone(78, 0.78, 0.155), error: tone(24, 0.72, 0.18),
    },
    fills: { ...lightBase.fills }, inkMuted: 0.66,
    graphs: [
      opaque(tone(354, 0.62, 0.085)), opaque(tone(39, 0.62, 0.085)),
      opaque(tone(154, 0.62, 0.085)), opaque(tone(204, 0.62, 0.085)),
      opaque(tone(274, 0.62, 0.085)),
    ],
    background: {
      ...lightBase.background, ...opaque(tone(12, 0.11, 0.022)),
      patternOpacity: 0.46, glowOpacity: 0.245, scanlineOpacity: 0.12,
    },
    surfaces: {
      shell: opaque(tone(12, 0.11, 0.022)), rail: opaque(tone(12, 0.14, 0.029)),
      panel: opaque(tone(12, 0.088, 0.019)), surface: opaque(tone(12, 0.074, 0.024)),
    },
    shade: tone(0, 0, 0),
    dividers: {
      tone: opaque(tone(12, 0.92, 0.02)), width: 1, strength: 0.18, accentTint: 0.22, edgeGlow: 0.22,
    },
    shadow: { tone: tone(12, 0.05, 0.02), opacity: 0.32, blur: 18, spread: -5, offsetX: 0, offsetY: 6 },
  }
  const light: ModeColors = { ...lightBase, controls: deriveControls(lightBase, "light") }
  const dark: ModeColors = { ...darkBase, controls: deriveControls(darkBase, "dark") }
  return {
    version: 1,
    colors: { light, dark },
    radius: { shell: 16, panel: 8, control: 8, pill: 999 },
    typography: createDefaultTypography(),
    shell: {
      sidebarWidth: 224, utilityWidth: 360, builderElementsWidth: 268, builderInspectorWidth: 280,
      toolbarHeight: 64, contentWidth: 1160, density: 1, surfaceOpacity: 1,
      navPlacement: "side", siderailCollapse: "icons", overlayMode: "sheet", sheetLayout: "push",
      surfaces: { nav: "floating", utility: "floating", content: "seamed" },
      resizing: { sidebar: true, footer: true, panel: true },
      scrollbar: { visible: false, size: 10 },
      selectChevrons: false,
      sidebarTabs: true,
      sidebarSearch: true,
    },
    accessibility: { autoInk: true },
    library: { preset: "default", style: null },
  }
}
