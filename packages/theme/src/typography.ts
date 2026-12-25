import { PAIRING_NAME_TO_LABEL_FONT } from "./font-pairing.ts"
import selfHostedData from "./self-hosted-fonts.json" with { type: "json" }
import type { FontProfile, FontRole, Typography } from "./schema.ts"

export type FontCategory = "sans" | "serif" | "display" | "script" | "mono"
export interface FontSource { packageName: string; files: string[] }
export interface SelfHostedFontFile { w: number; f: string }
export interface SelfHostedFontSource {
  slug: string
  variable?: boolean
  files: SelfHostedFontFile[]
}
export interface FontOption {
  id: string
  label: string
  cssValue: string
  category: FontCategory
  source?: FontSource
  selfHosted?: SelfHostedFontSource
}

const staticSource = (packageName: string, weights = [400, 500, 600, 700]): FontSource => ({
  packageName,
  files: weights.map((weight) => `latin-${weight}.css`),
})
const variableSource = (packageName: string): FontSource => ({ packageName, files: ["wght.css"] })
const fallback = (category: FontCategory) =>
  category === "mono" ? "monospace" : category === "serif" ? "serif" : category === "script" ? "cursive" : "sans-serif"
const option = (id: string, label: string, category: FontCategory, source?: FontSource, cssName = label): FontOption => ({
  id, label, category,
  cssValue: `'${cssName}', ${fallback(category)}`,
  ...(source ? { source } : {}),
})
const variable = (id: string, label: string, category: FontCategory, packageName: string) =>
  option(id, label, category, variableSource(packageName), label + " Variable")

/** Core bundled Fontsource faces (loaded locally via CSS imports). */
const BUNDLED_FONT_OPTIONS: FontOption[] = [
  { id: "system", label: "System Sans", category: "sans", cssValue: "ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif" },
  { id: "system-serif", label: "System Serif", category: "serif", cssValue: "ui-serif, Georgia, \"Times New Roman\", serif" },
  { id: "system-mono", label: "System Mono", category: "mono", cssValue: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" },

  // UI and body faces: clean, legible sans families for invitations, RSVPs, seating and budgets.
  variable("inter", "Inter", "sans", "@fontsource-variable/inter"),
  variable("geist", "Geist", "sans", "@fontsource-variable/geist"),
  variable("manrope", "Manrope", "sans", "@fontsource-variable/manrope"),
  variable("plus-jakarta-sans", "Plus Jakarta Sans", "sans", "@fontsource-variable/plus-jakarta-sans"),
  variable("outfit", "Outfit", "sans", "@fontsource-variable/outfit"),
  variable("dm-sans", "DM Sans", "sans", "@fontsource-variable/dm-sans"),
  variable("figtree", "Figtree", "sans", "@fontsource-variable/figtree"),
  variable("raleway", "Raleway", "sans", "@fontsource-variable/raleway"),
  variable("jost", "Jost", "sans", "@fontsource-variable/jost"),
  variable("josefin-sans", "Josefin Sans", "sans", "@fontsource-variable/josefin-sans"),
  variable("montserrat", "Montserrat", "sans", "@fontsource-variable/montserrat"),
  variable("instrument-sans", "Instrument Sans", "sans", "@fontsource-variable/instrument-sans"),
  variable("urbanist", "Urbanist", "sans", "@fontsource-variable/urbanist"),
  variable("quicksand", "Quicksand", "sans", "@fontsource-variable/quicksand"),
  option("poppins", "Poppins", "sans", staticSource("@fontsource/poppins")),

  // Editorial and invitation display serifs.
  variable("cormorant-garamond", "Cormorant Garamond", "serif", "@fontsource-variable/cormorant-garamond"),
  variable("playfair-display", "Playfair Display", "serif", "@fontsource-variable/playfair-display"),
  variable("fraunces", "Fraunces", "serif", "@fontsource-variable/fraunces"),
  variable("bodoni-moda", "Bodoni Moda", "serif", "@fontsource-variable/bodoni-moda"),
  variable("cinzel", "Cinzel", "serif", "@fontsource-variable/cinzel"),
  variable("newsreader", "Newsreader", "serif", "@fontsource-variable/newsreader"),
  variable("eb-garamond", "EB Garamond", "serif", "@fontsource-variable/eb-garamond"),
  variable("lora", "Lora", "serif", "@fontsource-variable/lora"),
  variable("source-serif-4", "Source Serif 4", "serif", "@fontsource-variable/source-serif-4"),
  variable("merriweather", "Merriweather", "serif", "@fontsource-variable/merriweather"),
  option("libre-baskerville", "Libre Baskerville", "serif", staticSource("@fontsource/libre-baskerville", [400, 700])),
  option("instrument-serif", "Instrument Serif", "serif", staticSource("@fontsource/instrument-serif", [400])),
  option("marcellus", "Marcellus", "serif", staticSource("@fontsource/marcellus", [400])),
  option("italiana", "Italiana", "serif", staticSource("@fontsource/italiana", [400])),
  option("dm-serif-display", "DM Serif Display", "serif", staticSource("@fontsource/dm-serif-display", [400])),
  option("prata", "Prata", "serif", staticSource("@fontsource/prata", [400])),

  // Calligraphic scripts for save-the-dates, monograms and hero headings.
  option("great-vibes", "Great Vibes", "script", staticSource("@fontsource/great-vibes", [400])),
  option("allura", "Allura", "script", staticSource("@fontsource/allura", [400])),
  option("parisienne", "Parisienne", "script", staticSource("@fontsource/parisienne", [400])),
  option("pinyon-script", "Pinyon Script", "script", staticSource("@fontsource/pinyon-script", [400])),
  option("sacramento", "Sacramento", "script", staticSource("@fontsource/sacramento", [400])),

  // Data and timeline faces: quiet, narrow and legible at small sizes.
  variable("jetbrains-mono", "JetBrains Mono", "mono", "@fontsource-variable/jetbrains-mono"),
  variable("geist-mono", "Geist Mono", "mono", "@fontsource-variable/geist-mono"),
  option("dm-mono", "DM Mono", "mono", staticSource("@fontsource/dm-mono", [400, 500])),
  option("ibm-plex-mono", "IBM Plex Mono", "mono", staticSource("@fontsource/ibm-plex-mono", [400, 500, 600])),
]

interface RawSelfHostedFont {
  id: string
  label: string
  category: FontCategory
  variable: boolean
  files: SelfHostedFontFile[]
}

const bundledIds = new Set(BUNDLED_FONT_OPTIONS.map((f) => f.id))
const bundledLabels = new Set(BUNDLED_FONT_OPTIONS.map((f) => f.label.toLowerCase()))

export const SELF_HOSTED_FONT_OPTIONS: FontOption[] = (selfHostedData as RawSelfHostedFont[])
  .filter((entry) => !bundledIds.has(entry.id) && !bundledLabels.has(entry.label.toLowerCase()))
  .map((entry) => ({
    id: entry.id,
    label: entry.label,
    category: entry.category,
    cssValue: `'${entry.label}', ${fallback(entry.category)}`,
    selfHosted: {
      slug: entry.id,
      variable: entry.variable,
      files: entry.files,
    },
  }))

/** The single role-independent registry combining core bundled faces + all self-hosted on-demand fonts. */
export const FONT_OPTIONS: FontOption[] = [...BUNDLED_FONT_OPTIONS, ...SELF_HOSTED_FONT_OPTIONS]

const FONT_BY_ID = new Map(FONT_OPTIONS.map((font) => [font.id, font]))
export const isValidFontId = (id: string | undefined): id is string => Boolean(id && FONT_BY_ID.has(id))
export function normalizeFontId(id: string | undefined, fallback: string): string {
  if (id && FONT_BY_ID.has(id)) return id
  if (id) {
    const repaired = PAIRING_NAME_TO_LABEL_FONT[id.trim().toLowerCase()]
    if (repaired && FONT_BY_ID.has(repaired)) return repaired
  }
  return FONT_BY_ID.has(fallback) ? fallback : FONT_OPTIONS[0]!.id
}
export const getFontOption = (id: string) => FONT_BY_ID.get(id) ?? FONT_OPTIONS[0]!
export function fontIdFromCssStack(stack: string | undefined): string | null {
  if (!stack) return null
  const firstFamily = stack.split(",")[0]!.replace(/["']/g, "").trim().toLowerCase()
  const aliases: Record<string, string> = { "ui-sans-serif": "system", "ui-serif": "system-serif", "ui-monospace": "system-mono" }
  if (aliases[firstFamily]) return aliases[firstFamily]
  return FONT_OPTIONS.find((font) => font.label.toLowerCase() === firstFamily)?.id ?? null
}
/** Every role uses the same registry; no divergent allow-lists or duplicate stacks. */
export function fontOptionsForRole(_role: FontRole): FontOption[] { return FONT_OPTIONS }

const compact = [0.625, 0.6875, 0.8125, 0.9375, 1.0625, 1.1875, 1.45, 1.85, 2.2] as const
const standard = [0.6875, 0.75, 0.875, 1, 1.125, 1.3, 1.6, 2, 2.4] as const
const large = [0.75, 0.8125, 0.9375, 1.0625, 1.1875, 1.4, 1.8, 2.25, 2.7] as const
export const FONT_SCALE_STEPS = ["2xs", "xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl"] as const

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const interpolate = (value: number, low: number, mid: number, high: number) => {
  const axis = clamp(value, -1, 1)
  return axis <= 0 ? mid + (mid - low) * axis : mid + (high - mid) * axis
}
const rem = (value: number) => `${Number(value.toFixed(4))}rem`

export function resolveFontSizes(value: number): Record<(typeof FONT_SCALE_STEPS)[number], string> {
  return Object.fromEntries(FONT_SCALE_STEPS.map((step, index) => [
    step, rem(interpolate(value, compact[index]!, standard[index]!, large[index]!)),
  ])) as Record<(typeof FONT_SCALE_STEPS)[number], string>
}

const regular = { medium: 460, semibold: 520, bold: 580, extrabold: 640, label: 540, display: 560 }
const balanced = { medium: 500, semibold: 560, bold: 620, extrabold: 680, label: 580, display: 600 }
const strong = { medium: 540, semibold: 600, bold: 680, extrabold: 740, label: 620, display: 640 }
export type FontWeightScale = typeof balanced
export function resolveFontWeights(value: number): FontWeightScale {
  return Object.fromEntries((Object.keys(balanced) as (keyof FontWeightScale)[]).map((key) => [
    key, Math.round(interpolate(value, regular[key], balanced[key], strong[key])),
  ])) as FontWeightScale
}
export function describeFontSize(value: number) { return value <= -0.66 ? "Compact" : value >= 0.66 ? "Large" : "Standard" }
export function describeFontWeight(value: number) { return value <= -0.66 ? "Regular" : value >= 0.66 ? "Strong" : "Balanced" }

function roleVars(role: FontRole, profile: FontProfile, weights: FontWeightScale) {
  const baseWeight = role === "display" ? weights.display : role === "label" ? weights.label : weights.medium
  const tracking = role === "display" ? -0.02 : role === "label" ? 0.14 : role === "mono" ? 0.01 : -0.005
  const leading = role === "display" ? 1.08 : role === "label" ? 1.2 : 1.6
  const weightAdjust = Number.isFinite(profile.weightAdjust) ? Math.round(profile.weightAdjust) : 0
  return {
    [`--font-${role}-scale`]: String(Number((1 + profile.sizeAdjust).toFixed(3))),
    [`--font-${role}-weight`]: String(clamp(baseWeight + weightAdjust, 360, 760)),
    [`--font-${role}-tracking`]: `${Number((tracking + profile.trackingAdjust).toFixed(3))}em`,
    [`--font-${role}-leading`]: String(Number((leading + profile.leadingAdjust).toFixed(3))),
  }
}
export function resolveTypography(settings: Typography): Record<string, string> {
  const sizes = resolveFontSizes(settings.size)
  const weights = resolveFontWeights(settings.weight)
  const sizeScale = Number(interpolate(settings.size, 0.9375, 1, 1.0625).toFixed(4))
  const weightOffset = Math.round(clamp(settings.weight, -1, 1) * 40)
  const vars: Record<string, string> = {
    "--font-sans": getFontOption(settings.ui).cssValue,
    "--font-display": getFontOption(settings.display).cssValue,
    "--font-heading": getFontOption(settings.display).cssValue,
    "--font-serif": getFontOption(settings.display).cssValue,
    "--font-label": getFontOption(settings.label).cssValue,
    "--font-mono": getFontOption(settings.mono).cssValue,
    "--ui-type-size-scale": String(sizeScale),
    "--ui-type-weight-offset": String(weightOffset),
    ...Object.fromEntries(FONT_SCALE_STEPS.map((step) => [`--font-size-${step}`, sizes[step]])),
    ...Object.fromEntries(Object.entries(weights).map(([key, value]) => [`--font-weight-${key}`, String(value)])),
  }
  for (const role of ["ui", "display", "label", "mono"] as const) Object.assign(vars, roleVars(role, settings.profiles[role], weights))
  return vars
}
