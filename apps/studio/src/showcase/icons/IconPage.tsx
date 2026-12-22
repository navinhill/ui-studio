import { useState, type ReactNode } from "react"

import type { CatalogItem } from "../../catalog/types"
import { PopoverSelect } from "../../components/PopoverSelect"
import { PhosphorGlyph, IconoirGlyph, TablerGlyph, glyphLabel } from "./Glyphs"
import { PHOSPHOR_GALLERY, PHOSPHOR_WEIGHTS, type PhosphorIconName, type PhosphorWeight } from "./phosphor-icons"
import { tablerIcons, type TablerIconName } from "./tabler-icons"
import { iconoirIcons, type IconoirIconName } from "./iconoir-icons"

const COLOR_SWATCHES = [
  { id: "accent", label: "Accent", value: "var(--primary)" },
  { id: "ink", label: "Ink", value: "var(--foreground)" },
  { id: "muted", label: "Muted Ink", value: "var(--muted-foreground)" },
  { id: "rose", label: "Chart 1", value: "var(--chart-1)" },
  { id: "sage", label: "Chart 2", value: "var(--chart-2)" },
  { id: "gold", label: "Chart 3", value: "var(--chart-3)" },
  { id: "plum", label: "Chart 4", value: "var(--chart-4)" },
  { id: "ocean", label: "Chart 5", value: "var(--chart-5)" },
] as const
type ColorId = (typeof COLOR_SWATCHES)[number]["id"]

const SIZES = [{ value: 20, label: "S" }, { value: 28, label: "M" }, { value: 40, label: "L" }] as const
const TABLER_STROKES = [1.25, 1.5, 1.75, 2] as const
const ICONOIR_STROKES = [1, 1.5, 2] as const

type KitEntry = { label: string; library: "phosphor" | "tabler" | "iconoir"; name: string }
const PLANNING_KIT: KitEntry[] = [
  { library: "phosphor", name: "CalendarHeart", label: "Calendar" },
  { library: "tabler", name: "IconCurrencyDollar", label: "Budget" },
  { library: "tabler", name: "IconUsers", label: "Guests" },
  { library: "iconoir", name: "Heart", label: "Vows" },
  { library: "phosphor", name: "Church", label: "Ceremony" },
  { library: "tabler", name: "IconGlassChampagne", label: "Toast" },
  { library: "tabler", name: "IconToolsKitchen2", label: "Menu" },
  { library: "iconoir", name: "Camera", label: "Photos" },
  { library: "tabler", name: "IconMusic", label: "Music" },
  { library: "tabler", name: "IconFlower", label: "Florals" },
  { library: "tabler", name: "IconMail", label: "Invites" },
  { library: "phosphor", name: "Notebook", label: "Notes" },
  { library: "tabler", name: "IconChecklist", label: "Checklist" },
  { library: "iconoir", name: "MapPin", label: "Venue" },
  { library: "tabler", name: "IconCake", label: "Cake" },
  { library: "tabler", name: "IconConfetti", label: "Confetti" },
  { library: "tabler", name: "IconHourglass", label: "Countdown" },
  { library: "tabler", name: "IconGift", label: "Gifts" },
  { library: "iconoir", name: "Crown", label: "Crown" },
  { library: "phosphor", name: "AirplaneTilt", label: "Honeymoon" },
  { library: "tabler", name: "IconHeartHandshake", label: "Vendors" },
  { library: "tabler", name: "IconRosette", label: "Officiant" },
  { library: "iconoir", name: "Clock", label: "Schedule" },
  { library: "tabler", name: "IconCoffee", label: "Brunch" },
  { library: "tabler", name: "IconCar", label: "Transport" },
  { library: "tabler", name: "IconPhoto", label: "Gallery" },
  { library: "tabler", name: "IconPalette", label: "Moodboard" },
  { library: "iconoir", name: "Book", label: "Readings" },
  { library: "tabler", name: "IconMicrophone", label: "Speeches" },
  { library: "tabler", name: "IconStar", label: "Starred" },
  { library: "iconoir", name: "Spark", label: "Sparkle" },
  { library: "tabler", name: "IconPigMoney", label: "Savings" },
  { library: "tabler", name: "IconReceipt", label: "Receipts" },
  { library: "iconoir", name: "Gift", label: "Registry" },
  { library: "tabler", name: "IconHeart", label: "Favorites" },
  { library: "iconoir", name: "Timer", label: "Timeline" },
]

function GalleryTile({ label, children, muted }: { label: string; children: ReactNode; muted?: boolean }) {
  return (
    <div
      className="flex min-w-0 flex-col items-center gap-2 rounded-[var(--ui-radius-panel)] border border-border bg-card p-3 text-center"
      style={muted ? { color: "var(--muted-foreground)" } : undefined}
    >
      <span className="grid h-11 w-11 place-items-center">{children}</span>
      <span className="w-full truncate text-[11px] leading-4 text-muted-foreground" title={label}>{label}</span>
    </div>
  )
}

function IconGallery({ name }: { name: string }) {
  const [colorId, setColorId] = useState<ColorId>("accent")
  const [size, setSize] = useState<number>(28)
  const [weight, setWeight] = useState<PhosphorWeight>("regular")
  const [tablerStroke, setTablerStroke] = useState<number>(1.5)
  const [iconoirStroke, setIconoirStroke] = useState<number>(1.5)
  const swatch = COLOR_SWATCHES.find((entry) => entry.id === colorId) ?? COLOR_SWATCHES[0]
  let tiles: ReactNode
  if (name === "phosphor") {
    tiles = PHOSPHOR_GALLERY.map((key) => (
      <GalleryTile key={key} label={glyphLabel(key)}>
        <PhosphorGlyph name={key} weight={weight} size={size} />
      </GalleryTile>
    ))
  } else if (name === "tabler") {
    tiles = (Object.keys(tablerIcons) as TablerIconName[]).map((key) => (
      <GalleryTile key={key} label={glyphLabel(key)}>
        <TablerGlyph name={key} stroke={tablerStroke} size={size} />
      </GalleryTile>
    ))
  } else if (name === "iconoir") {
    tiles = (Object.keys(iconoirIcons) as IconoirIconName[]).map((key) => (
      <GalleryTile key={key} label={glyphLabel(key)}>
        <IconoirGlyph name={key} strokeWidth={iconoirStroke} size={size} />
      </GalleryTile>
    ))
  } else {
    tiles = PLANNING_KIT.map((entry) => (
      <GalleryTile key={entry.library + entry.name} label={entry.label}>
        {entry.library === "phosphor" ? <PhosphorGlyph name={entry.name as PhosphorIconName} weight="duotone" size={size} />
          : entry.library === "tabler" ? <TablerGlyph name={entry.name as TablerIconName} stroke={1.5} size={size} />
            : <IconoirGlyph name={entry.name as IconoirIconName} strokeWidth={1.5} size={size} />}
      </GalleryTile>
    ))
  }

  return (
    <section className="flex flex-col gap-5" data-demo={"icons-" + name} data-state="ready">
      <div className="flex flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-bg)] p-4" data-preview="">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="grid gap-2">
            <span className="workbench-label">Color</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Icon color">
              {COLOR_SWATCHES.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  title={entry.label}
                  aria-label={entry.label + " icons"}
                  aria-pressed={colorId === entry.id}
                  onClick={() => setColorId(entry.id)}
                  className={"size-7 rounded-full border-2 transition-transform " + (colorId === entry.id ? "scale-110 border-foreground" : "border-border hover:scale-105")}
                  style={{ background: entry.value }}
                />
              ))}
            </div>
          </div>
          <PopoverSelect
            label="Size"
            ariaLabel="Icon size"
            value={String(size)}
            options={SIZES.map((entry) => ({ value: String(entry.value), label: `${entry.label} · ${entry.value}` }))}
            onChange={(next) => setSize(Number(next))}
          />
          {name === "phosphor" ? (
            <PopoverSelect
              label="Weight"
              ariaLabel="Icon weight"
              value={weight}
              options={PHOSPHOR_WEIGHTS.map((entry) => ({ value: entry, label: entry }))}
              onChange={(next) => setWeight(next as PhosphorWeight)}
            />
          ) : null}
          {name === "tabler" ? (
            <PopoverSelect
              label="Stroke"
              ariaLabel="Icon stroke"
              value={String(tablerStroke)}
              options={TABLER_STROKES.map((entry) => ({ value: String(entry), label: String(entry) }))}
              onChange={(next) => setTablerStroke(Number(next))}
            />
          ) : null}
          {name === "iconoir" ? (
            <PopoverSelect
              label="Stroke"
              ariaLabel="Icon stroke"
              value={String(iconoirStroke)}
              options={ICONOIR_STROKES.map((entry) => ({ value: String(entry), label: String(entry) }))}
              onChange={(next) => setIconoirStroke(Number(next))}
            />
          ) : null}
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8" style={{ color: swatch.value }}>
          {tiles}
        </div>
      </div>
    </section>
  )
}

export function IconPage({ item }: { item: CatalogItem }) {
  return (
    <article className="studio-content mx-auto flex flex-col gap-8 px-8 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="studio-page-title font-heading font-semibold">{item.title}</h1>
      </header>
      <IconGallery name={item.name} />
    </article>
  )
}
