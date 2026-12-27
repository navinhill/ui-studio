import presetData from "./preset-data.json" with { type: "json" }
import { createDefaultTheme, createDefaultTypography, deriveControls } from "./defaults.ts"
import type { Controls, DeepPartial, Mode, ThemeParams } from "./schema.ts"
import { normalizeFontId } from "./typography.ts"

export interface ThemePreset {
  id: string
  title: string
  badge?: string
  patch: DeepPartial<ThemeParams>
}
export const THEME_PRESETS = presetData as ThemePreset[]

/** Ordered unique preset groups derived directly from THEME_PRESETS (single source of truth). */
export const THEME_PRESET_GROUPS: readonly string[] = [
  ...new Set(THEME_PRESETS.map((preset) => preset.badge).filter((badge): badge is string => Boolean(badge))),
]

const MODES = ["light", "dark"] as const satisfies readonly Mode[]
const CONTROL_KEYS = ["base", "hover", "active", "button", "buttonHover", "buttonActive"] as const satisfies readonly (keyof Controls)[]

function mergeInto(target: Record<string, unknown>, patch: Record<string, unknown>) {
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const child = target[key]
      if (!child || typeof child !== "object" || Array.isArray(child)) target[key] = {}
      mergeInto(target[key] as Record<string, unknown>, value as Record<string, unknown>)
    } else {
      target[key] = structuredClone(value)
    }
  }
}

/** Presets carry color sources only; controls follow the merged accent unless a preset pins them. */
function resolvePresetControls(theme: ThemeParams, patch: DeepPartial<ThemeParams>) {
  for (const mode of MODES) {
    const derived = deriveControls(theme.colors[mode], mode)
    const pinned = patch.colors?.[mode]?.controls
    if (!pinned) {
      theme.colors[mode].controls = derived
      continue
    }
    const controls = structuredClone(derived)
    for (const key of CONTROL_KEYS) {
      const override = pinned[key]
      if (override) controls[key] = { ...controls[key], ...override }
    }
    theme.colors[mode].controls = controls
  }
}

export function applyPreset(id: string): ThemeParams {
  const theme = createDefaultTheme()
  const resolvedId = id === "default" ? "navin-teal" : id
  const preset = THEME_PRESETS.find((entry) => entry.id === resolvedId)
  if (!preset) return theme
  mergeInto(theme as unknown as Record<string, unknown>, preset.patch as Record<string, unknown>)
  const fallbackType = createDefaultTypography()
  theme.typography.ui = normalizeFontId(theme.typography.ui, fallbackType.ui)
  theme.typography.display = normalizeFontId(theme.typography.display, fallbackType.display)
  theme.typography.label = normalizeFontId(theme.typography.label, fallbackType.label)
  theme.typography.mono = normalizeFontId(theme.typography.mono, fallbackType.mono)
  resolvePresetControls(theme, preset.patch)
  theme.library = { preset: resolvedId, style: null }
  return theme
}
