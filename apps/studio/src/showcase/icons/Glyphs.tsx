import { iconoirIcons, type IconoirIconName } from "./iconoir-icons"
import { phosphorIcons, type PhosphorIconName, type PhosphorWeight } from "./phosphor-icons"
import { tablerIcons, type TablerIconName } from "./tabler-icons"

const LABEL_OVERRIDES: Record<string, string> = {
  ToolsKitchen2: "Kitchen",
  GlassChampagne: "Champagne",
  GlassFull: "Glass",
  MusicDoubleNote: "Music Notes",
  MusicNotes: "Music",
  PigMoney: "Savings",
  BuildingBank: "Venue",
  SunLight: "Sun Light",
  HalfMoon: "Half Moon",
  CurrencyDollar: "Budget",
  MapPinLine: "Venue Pin",
  PencilSimpleLine: "Edit",
  DollarCircle: "Budget",
  DesignPencil: "Design",
}

/** Human label for any icon identifier in the three curated sets. */
export function glyphLabel(name: string): string {
  const base = name.replace(/^Icon/, "")
  return LABEL_OVERRIDES[base] ?? base.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
}

export function PhosphorGlyph({ name, weight = "regular", size = 24, className }: { name: PhosphorIconName; weight?: PhosphorWeight; size?: number; className?: string }) {
  const Icon = phosphorIcons[name]
  return <Icon weight={weight} size={size} className={className} aria-hidden />
}

export function TablerGlyph({ name, stroke = 1.5, size = 24, className }: { name: TablerIconName; stroke?: number; size?: number; className?: string }) {
  const Icon = tablerIcons[name]
  return <Icon stroke={stroke} size={size} className={className} aria-hidden />
}

export function IconoirGlyph({ name, strokeWidth = 1.5, size = 24, className }: { name: IconoirIconName; strokeWidth?: number; size?: number; className?: string }) {
  const Icon = iconoirIcons[name]
  return <Icon width={size} height={size} strokeWidth={strokeWidth} color="currentColor" className={className} aria-hidden />
}
