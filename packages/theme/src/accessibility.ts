import { clampChroma, converter } from "culori"

import type { Layer, Mode, ModeColors, ThemeParams, Tone } from "./schema.ts"

interface Rgb { r: number; g: number; b: number }
const clamp = (value: number) => Math.min(1, Math.max(0, value))

/** Converts an OKLCH tone/layer to gamut-clamped sRGB channels in 0..1. */
function toneToRgb(tone: Tone): Rgb {
  const source = { mode: "oklch" as const, l: tone.lightness, c: tone.chroma, h: tone.hue }
  const inGamut = clampChroma(source, "oklch") as { mode: "oklch"; l: number; c: number; h?: number }
  const rgb = converter("rgb")(inGamut) as { r: number; g: number; b: number }
  return { r: clamp(rgb.r), g: clamp(rgb.g), b: clamp(rgb.b) }
}

function composite(foreground: Rgb, alpha: number, background: Rgb): Rgb {
  const a = clamp(alpha)
  return {
    r: foreground.r * a + background.r * (1 - a),
    g: foreground.g * a + background.g * (1 - a),
    b: foreground.b * a + background.b * (1 - a),
  }
}

const channelLuminance = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)

/** WCAG 2.x relative luminance of an sRGB channel set. */
export function relativeLuminance(color: Tone): number {
  const rgb = toneToRgb(color)
  return 0.2126 * channelLuminance(rgb.r) + 0.7152 * channelLuminance(rgb.g) + 0.0722 * channelLuminance(rgb.b)
}

const opacityOf = (color: Tone | Layer) => ("opacity" in color ? clamp(color.opacity) : 1)

/**
 * WCAG contrast ratio between a foreground and background colour. Layer opacity
 * is alpha-composited: the background over `under` (defaults to opaque white),
 * then the foreground over the resulting background.
 */
export function contrastRatio(foreground: Tone | Layer, background: Tone | Layer, under?: Tone | Layer): number {
  const base: Rgb = under ? toneToRgb(under) : { r: 1, g: 1, b: 1 }
  const bgRgb = composite(toneToRgb(background), opacityOf(background), base)
  const fgRgb = composite(toneToRgb(foreground), opacityOf(foreground), bgRgb)
  const l1 = 0.2126 * channelLuminance(fgRgb.r) + 0.7152 * channelLuminance(fgRgb.g) + 0.0722 * channelLuminance(fgRgb.b)
  const l2 = 0.2126 * channelLuminance(bgRgb.r) + 0.7152 * channelLuminance(bgRgb.g) + 0.0722 * channelLuminance(bgRgb.b)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

/** Dark and light ink candidates used for text on filled surfaces. */
export const inkCandidate = (hue: number, tone: "dark" | "light"): Tone => (
  tone === "dark" ? { hue, lightness: 0.205, chroma: 0.02 } : { hue, lightness: 0.985, chroma: 0.02 }
)

/** Picks whichever ink candidate has more contrast against the fill (WCAG-aware). */
export function pickInk(fill: Tone | Layer, hue: number): "dark" | "light" {
  const dark = contrastRatio(inkCandidate(hue, "dark"), fill)
  const light = contrastRatio(inkCandidate(hue, "light"), fill)
  return dark >= light ? "dark" : "light"
}

/**
 * Automatic font color: picks the dark or light ink tone with the strongest
 * combined WCAG contrast across the page background and surface layers.
 * Used by the "Automatic font color" switch in Accessibility.
 */
export function pickAutoInk(colors: ModeColors, focus?: Array<Tone | Layer>): "dark" | "light" {
  const layers: Array<{ layer: Tone | Layer; under?: Tone | Layer }> = focus?.length
    // When a specific color was just edited, the text ink follows that surface.
    ? focus.map((layer) => ({ layer, under: layer === colors.background ? undefined : colors.background }))
    : [
        { layer: colors.background },
        { layer: colors.surfaces.panel, under: colors.background },
        { layer: colors.surfaces.rail, under: colors.background },
        { layer: colors.surfaces.surface, under: colors.background },
      ]
  const score = (tone: "dark" | "light") => {
    const candidate: Tone = { ...colors.ink, lightness: tone === "dark" ? 0.205 : 0.985 }
    return layers.reduce((sum, entry) => sum + contrastRatio(candidate, entry.layer, entry.under), 0)
  }
  return score("dark") >= score("light") ? "dark" : "light"
}

/** Returns the ink source flipped to the automatic dark/light side, keeping its hue and chroma. */
export function autoInkColor(colors: ModeColors, focus?: Array<Tone | Layer>): Tone {
  return { ...colors.ink, lightness: pickAutoInk(colors, focus) === "dark" ? 0.205 : 0.985 }
}

export interface ContrastCheck {
  id: string
  label: string
  ratio: number
  required: number
  passes: boolean
  grade: "AAA" | "AA" | "fail"
}

function check(id: string, label: string, ratio: number, required: number): ContrastCheck {
  const passes = ratio >= required
  return { id, label, ratio: Math.round(ratio * 100) / 100, required, passes, grade: !passes ? "fail" : ratio >= 7 ? "AAA" : "AA" }
}

/**
 * WCAG AA contrast audit for the text/fill pairs the resolver emits.
 * Checks the foregrounds it derives from the same source values (ink on
 * background/surfaces, muted text, accent text, filled labels).
 */
export function auditMode(theme: ThemeParams, mode: Mode): ContrastCheck[] {
  const colors = theme.colors[mode]
  const { ink, accent, secondary, status, background, surfaces, controls, inkMuted } = colors
  const highlight = colors.highlight ?? accent
  const surfaceOpacity = Math.max(0, theme.shell.surfaceOpacity)
  const layer = (value: Layer): Layer => ({ ...value, opacity: clamp(value.opacity * surfaceOpacity) })
  const bg: Layer = { ...background, opacity: clamp(background.opacity) }
  const panel = layer(surfaces.panel)
  const rail = layer(surfaces.rail)
  const surface = layer(surfaces.surface)
  const darkInk = (fill: Tone) => inkCandidate(accent.hue, pickInk(fill, accent.hue))
  // The resolver mixes ink at --ui-ink-muted (percent(inkMuted)) over the surface.
  const mutedInk: Layer = { ...ink, opacity: clamp(inkMuted) }

  const checks: ContrastCheck[] = [
    check("text-bg", "Text on background", contrastRatio(ink, bg), 4.5),
    check("text-panel", "Text on panel", contrastRatio(ink, panel, bg), 4.5),
    check("text-rail", "Text on rail", contrastRatio(ink, rail, bg), 4.5),
    check("muted-panel", "Muted text on panel", contrastRatio(mutedInk, panel, bg), 4.5),
    check("accent-panel", "Accent text on panel", contrastRatio(accent, panel, bg), 4.5),
    check("on-accent", "Label on accent", contrastRatio(darkInk(accent), accent), 4.5),
    check("on-highlight", "Label on highlight", contrastRatio(darkInk(highlight), highlight), 4.5),
    check("on-secondary", "Label on secondary", contrastRatio(darkInk(secondary), secondary), 4.5),
    check("button", "Button label", contrastRatio(darkInk(controls.button), controls.button), 4.5),
    check("button-hover", "Button label (hover)", contrastRatio(darkInk(controls.buttonHover), controls.buttonHover), 4.5),
    check("button-active", "Button label (pressed)", contrastRatio(darkInk(controls.buttonActive), controls.buttonActive), 4.5),
    check("destructive", "Label on destructive", contrastRatio(darkInk(status.error), status.error), 4.5),
  ]
  return checks
}

export function auditTheme(theme: ThemeParams): Record<Mode, ContrastCheck[]> {
  return { light: auditMode(theme, "light"), dark: auditMode(theme, "dark") }
}

/** Smallest ratio across the audit; used for summary badges. */
export function auditSummary(checks: ContrastCheck[]): { passed: number; total: number; failing: ContrastCheck[] } {
  const failing = checks.filter((item) => !item.passes)
  return { passed: checks.length - failing.length, total: checks.length, failing }
}

/**
 * Nudges lightness/alpha sources in one mode until every audit check passes,
 * changing each value only as much as needed. Returns a new theme.
 */
export function fixContrast(theme: ThemeParams, mode: Mode): ThemeParams {
  const next: ThemeParams = structuredClone(theme)
  const colors = next.colors[mode]
  const toneTargets: Record<string, { get: () => Tone; set: (tone: Tone) => void; against?: () => Tone | Layer }> = {
    "accent-panel": { get: () => colors.accent, set: (tone) => { colors.accent = tone }, against: () => colors.surfaces.panel },
    "on-accent": { get: () => colors.accent, set: (tone) => { colors.accent = tone }, against: () => colors.accent },
    "on-highlight": { get: () => colors.highlight ?? colors.accent, set: (tone) => { if (colors.highlight) colors.highlight = tone }, against: () => colors.highlight ?? colors.accent },
    "on-secondary": { get: () => colors.secondary, set: (tone) => { colors.secondary = tone }, against: () => colors.secondary },
    button: { get: () => colors.controls.button, set: (tone) => { colors.controls.button = { ...colors.controls.button, ...tone } }, against: () => colors.controls.button },
    "button-hover": { get: () => colors.controls.buttonHover, set: (tone) => { colors.controls.buttonHover = { ...colors.controls.buttonHover, ...tone } }, against: () => colors.controls.buttonHover },
    "button-active": { get: () => colors.controls.buttonActive, set: (tone) => { colors.controls.buttonActive = { ...colors.controls.buttonActive, ...tone } }, against: () => colors.controls.buttonActive },
    destructive: { get: () => colors.status.error, set: (tone) => { colors.status.error = tone }, against: () => colors.status.error },
  }
  const score = (checkId: string): number => {
    const item = auditMode(next, mode).find((entry) => entry.id === checkId)
    return item ? item.ratio : 21
  }
  // Each edited tone walks monotonically toward whichever end of the lightness
  // scale gives the strongest contrast. Contrast dips as a fill crosses the tone
  // of its surface, so a local gradient can stall in that valley.
  const directions: Record<string, number> = {}
  for (let step = 0; step < 400; step += 1) {
    const failing = auditMode(next, mode).filter((entry) => !entry.passes)
    if (!failing.length) break
    const first = failing[0]!
    if (first.id === "muted-panel") {
      // Higher strength means more ink in the muted mix, so raise it to gain contrast.
      colors.inkMuted = Math.min(1, Math.round((colors.inkMuted + 0.02) * 100) / 100)
      continue
    }
    const target = toneTargets[first.id]
    if (!target) break
    const tone = { ...target.get() }
    if (!directions[first.id]) {
      // Compare both ends of the scale against the whole audit so a tone shared
      // by several checks (accent text and its fill label) picks a direction
      // that satisfies them together instead of ping-ponging between them.
      const endpointQuality = () => {
        const checks = auditMode(next, mode)
        const failingCount = checks.filter((entry) => !entry.passes).length
        const ratioTotal = checks.reduce((sum, entry) => sum + entry.ratio, 0)
        return -failingCount * 1000 + ratioTotal
      }
      target.set({ ...tone, lightness: 1 })
      const endUp = endpointQuality()
      target.set({ ...tone, lightness: 0 })
      const endDown = endpointQuality()
      let direction = endUp >= endDown ? 1 : -1
      if ((direction === 1 && tone.lightness >= 1) || (direction === -1 && tone.lightness <= 0)) direction = -direction
      directions[first.id] = direction
    }
    let direction = directions[first.id]!
    let nextLightness = clamp(Math.round((tone.lightness + direction * 0.01) * 100) / 100)
    if (nextLightness === tone.lightness) {
      direction = -direction
      directions[first.id] = direction
      nextLightness = clamp(Math.round((tone.lightness + direction * 0.01) * 100) / 100)
    }
    target.set({ ...tone, lightness: nextLightness })
  }
  return next
}
