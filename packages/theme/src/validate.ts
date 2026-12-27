import { CONTROL_RANGES, TONE_RANGE, type RangeSpec } from "./control-map.ts"
import type { Layer, ModeColors, ThemeParams, Tone } from "./schema.ts"

/** Returns source paths whose values cannot be represented faithfully by their slider. */
export function validateThemeRanges(theme: ThemeParams): string[] {
  const failures: string[] = []
  const check = (path: string, value: number, spec: RangeSpec) => {
    if (!Number.isFinite(value) || value < spec.min || value > spec.max) {
      failures.push(`${path}=${value} outside ${spec.min}..${spec.max}`)
    }
  }
  const tone = (path: string, value: Tone | Layer) => {
    check(path + ".hue", value.hue, TONE_RANGE.hue)
    check(path + ".lightness", value.lightness, TONE_RANGE.lightness)
    check(path + ".chroma", value.chroma, TONE_RANGE.chroma)
    if ("opacity" in value) check(path + ".opacity", value.opacity, TONE_RANGE.opacity)
  }
  const mode = (name: string, colors: ModeColors) => {
    const path = "colors." + name
    tone(path + ".ink", colors.ink)
    tone(path + ".accent", colors.accent)
    tone(path + ".secondary", colors.secondary)
    if (colors.highlight) tone(path + ".highlight", colors.highlight)
    Object.entries(colors.status).forEach(([key, value]) => tone(path + ".status." + key, value))
    colors.graphs.forEach((graph, index) => tone(path + ".graphs." + index, graph))
    tone(path + ".background", colors.background)
    Object.entries(colors.surfaces).forEach(([key, value]) => tone(path + ".surfaces." + key, value))
    tone(path + ".shade", colors.shade)
    tone(path + ".dividers.tone", colors.dividers.tone)
    tone(path + ".shadow.tone", colors.shadow.tone)
    Object.entries(colors.fills).forEach(([key, value]) => check(path + ".fills." + key, value, CONTROL_RANGES.fills[key as keyof typeof CONTROL_RANGES.fills]))
    check(path + ".inkMuted", colors.inkMuted, CONTROL_RANGES.fills.inkMuted)
    for (const key of ["patternInk", "patternOpacity", "gridSize", "glowOpacity", "scanlineOpacity", "shaderSize", "shaderSpeed"] as const) {
      check(path + ".background." + key, colors.background[key], CONTROL_RANGES.background[key])
    }
    for (const key of ["shaderAngle", "shaderOffsetX", "shaderOffsetY", "shaderScale"] as const) {
      const value = colors.background[key]
      if (value != null) check(path + ".background." + key, value, CONTROL_RANGES.background[key])
    }
    for (const key of ["width", "strength", "accentTint", "edgeGlow"] as const) {
      check(path + ".dividers." + key, colors.dividers[key], CONTROL_RANGES.divider[key])
    }
    for (const key of ["opacity", "blur", "spread", "offsetX", "offsetY"] as const) {
      check(path + ".shadow." + key, colors.shadow[key], CONTROL_RANGES.shadow[key])
    }
  }
  mode("light", theme.colors.light)
  mode("dark", theme.colors.dark)
  for (const key of Object.keys(CONTROL_RANGES.shell) as (keyof typeof CONTROL_RANGES.shell)[]) {
    check("shell." + key, theme.shell[key], CONTROL_RANGES.shell[key])
  }
  check("shell.scrollbar.size", theme.shell.scrollbar.size, CONTROL_RANGES.scrollbar.size)
  check("shell.header.opacity", theme.shell.header.opacity, CONTROL_RANGES.header.opacity)
  check("shell.header.blur", theme.shell.header.blur, CONTROL_RANGES.header.blur)
  check("shell.footer.opacity", theme.shell.footer.opacity, CONTROL_RANGES.footer.opacity)
  check("shell.footer.height", theme.shell.footer.height, CONTROL_RANGES.footer.height)
  for (const key of Object.keys(CONTROL_RANGES.radius) as (keyof typeof CONTROL_RANGES.radius)[]) {
    check("radius." + key, theme.radius[key], CONTROL_RANGES.radius[key])
  }
  check("typography.size", theme.typography.size, CONTROL_RANGES.typography.size)
  check("typography.weight", theme.typography.weight, CONTROL_RANGES.typography.weight)
  for (const [role, profile] of Object.entries(theme.typography.profiles)) {
    for (const key of ["sizeAdjust", "weightAdjust", "trackingAdjust", "leadingAdjust"] as const) {
      check("typography.profiles." + role + "." + key, profile[key], CONTROL_RANGES.typography[key])
    }
  }
  return failures
}
