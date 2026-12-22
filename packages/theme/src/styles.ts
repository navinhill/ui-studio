import type { FontRole, ThemeParams } from "./schema.ts"

export interface StyleDefinition {
  id: string
  title: string
  description: string
  radius: number
  fonts: Record<FontRole, string>
}

export const THEME_STYLES: StyleDefinition[] = [
  { id: "vega", title: "Vega", description: "Clean, neutral and editorial: Inter with Playfair display.", radius: 8, fonts: { ui: "inter", display: "playfair-display", label: "inter", mono: "geist-mono" } },
  { id: "nova", title: "Nova", description: "Compact geometry with Geist and Fraunces.", radius: 6, fonts: { ui: "geist", display: "fraunces", label: "geist", mono: "geist-mono" } },
  { id: "maia", title: "Maia", description: "Rounded, generous letterforms for soft stationery.", radius: 16, fonts: { ui: "outfit", display: "dm-serif-display", label: "outfit", mono: "dm-mono" } },
  { id: "lyra", title: "Lyra", description: "Sharp geometry with Jost, Marcellus and mono data.", radius: 0, fonts: { ui: "jost", display: "marcellus", label: "jost", mono: "ibm-plex-mono" } },
  { id: "mira", title: "Mira", description: "Compact interfaces with Instrument Sans and Newsreader.", radius: 6, fonts: { ui: "instrument-sans", display: "newsreader", label: "instrument-sans", mono: "jetbrains-mono" } },
  { id: "luma", title: "Luma", description: "Fluid, luminous and soft: Plus Jakarta Sans with Playfair.", radius: 16, fonts: { ui: "plus-jakarta-sans", display: "playfair-display", label: "plus-jakarta-sans", mono: "dm-mono" } },
  { id: "sera", title: "Sera", description: "Editorial and serif-forward: Lora text with Playfair display.", radius: 8, fonts: { ui: "lora", display: "playfair-display", label: "jost", mono: "geist-mono" } },
  { id: "rhea", title: "Rhea", description: "Luma's typography with tighter, compact geometry.", radius: 6, fonts: { ui: "plus-jakarta-sans", display: "cormorant-garamond", label: "jost", mono: "ibm-plex-mono" } },
]

export function applyStyle(theme: ThemeParams, id: string): ThemeParams {
  const style = THEME_STYLES.find((entry) => entry.id === id)
  if (!style) return theme
  const next = structuredClone(theme)
  next.radius = { ...next.radius, shell: style.radius, panel: style.radius, control: style.radius }
  next.typography = { ...next.typography, ...style.fonts }
  next.library = { ...next.library, style: id }
  return next
}
