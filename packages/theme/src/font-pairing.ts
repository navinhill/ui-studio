import type { ModeColors } from "./schema.ts"

export interface FontPairing {
  ui: string
  display: string
  label: string
  mono: string
}

export interface FontPairingProfile {
  id: string
  label: string
  fonts: FontPairing
}

/**
 * Palette-driven pairing: the accent's hue family and chroma pick a curated
 * pairing from the font registry. Used when "Auto font pairing" is on and a
 * colour edit changes the palette.
 */
export const FONT_PAIRINGS: (FontPairingProfile & { hues: readonly [number, number] | null })[] = [
  { id: "neutral", label: "Classic neutral", hues: null, fonts: { ui: "manrope", display: "newsreader", label: "manrope", mono: "geist-mono" } },
  { id: "blush", label: "Romantic blush", hues: [330, 405], fonts: { ui: "jost", display: "cormorant-garamond", label: "jost", mono: "geist-mono" } },
  { id: "champagne", label: "Warm champagne", hues: [45, 95], fonts: { ui: "plus-jakarta-sans", display: "playfair-display", label: "plus-jakarta-sans", mono: "dm-mono" } },
  { id: "sage", label: "Garden sage", hues: [95, 175], fonts: { ui: "dm-sans", display: "fraunces", label: "dm-sans", mono: "jetbrains-mono" } },
  { id: "ocean", label: "Coastal blue", hues: [175, 255], fonts: { ui: "instrument-sans", display: "instrument-serif", label: "instrument-sans", mono: "geist-mono" } },
  { id: "plum", label: "Evening plum", hues: [255, 330], fonts: { ui: "figtree", display: "bodoni-moda", label: "figtree", mono: "geist-mono" } },
]

export interface DetectedFontPairing extends FontPairing {
  id: string
  name: string
}

/**
 * Legacy lookup for earlier themes saved when `DetectedFontPairing.label`
 * accidentally overwrote `FontPairing.label` with the profile display name.
 */
export const PAIRING_NAME_TO_LABEL_FONT: Record<string, string> = Object.fromEntries(
  FONT_PAIRINGS.map((profile) => [profile.label.toLowerCase(), profile.fonts.label]),
)

/** Detects the curated font pairing that fits the palette's accent. */
export function detectFontPairing(colors: Pick<ModeColors, "accent">): DetectedFontPairing {
  const hue = ((colors.accent.hue % 360) + 360) % 360
  const chroma = colors.accent.chroma
  if (chroma < 0.035) return { ...FONT_PAIRINGS[0]!.fonts, id: "neutral", name: "Classic neutral" }
  const shifted = hue < 45 ? hue + 360 : hue
  const match = FONT_PAIRINGS.find((profile) => profile.hues && shifted >= profile.hues[0] && shifted < profile.hues[1]) ?? FONT_PAIRINGS[0]!
  return { ...match.fonts, id: match.id, name: match.label }
}
