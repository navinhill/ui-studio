import {
  BLOCK_DEFINITIONS,
  getBlockRole,
  type BackdropConfig,
  type BentoTilePlacement,
  type Breakpoint,
  type PlacementRole,
} from "@navin_hill/ui-studio-builder"

import { groups } from "../showcase/modules"
import { BACKDROP_PRESETS } from "./backdrops"

export type PaletteSectionId =
  | "controls"
  | "navigation"
  | "containers"
  | "content"
  | "overlays"
  | "backdrops"
  | "core"
  | "charts"
  | "marketing"
  | "components"
  | "tables"
  | "blocks"
  | "shells"
  | "apps"

export interface PaletteEntry {
  id: string
  sectionId: PaletteSectionId
  role: PlacementRole
  title: string
  subtitle?: string
  icon?: string
  previewKind: string
  blockType: string
  defaultProps?: Record<string, unknown>
  defaultSpan: Record<Breakpoint, BentoTilePlacement>
  containerKind?: "card" | "row" | "stack" | "bento-grid"
  overlayKind?: "dialog" | "sheet" | "drawer"
  backdrop?: BackdropConfig
}

export interface PaletteSection {
  id: PaletteSectionId
  title: string
  entries: PaletteEntry[]
}

const stripParens = (text: string) =>
  text
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim()

const span = (lg: number, lgRows: number, md = Math.min(6, lg), sm = 1): Record<Breakpoint, BentoTilePlacement> => ({
  sm: { colSpan: sm, rowSpan: 1 },
  md: { colSpan: md, rowSpan: lgRows },
  lg: { colSpan: lg, rowSpan: lgRows },
})

const PRIMITIVE_ICON: Record<string, string> = {
  "ui-button": "plus",
  "ui-icon-button": "star",
  "ui-badge": "sparkles",
  "ui-text": "file",
  "ui-list-item": "inbox",
  "ui-input": "edit",
  "ui-select": "chevron-down",
  "ui-switch": "sliders",
  "ui-checkbox": "check",
  "ui-slider": "sliders",
  "ui-tabs": "layers",
  "ui-progress": "activity",
  "ui-divider": "more-horizontal",
  "ui-image": "image",
  "top-bar": "menu",
  "nav-rail": "layers",
  "bottom-nav": "compass",
  "floating-toolbar": "sparkles",
}

function buildPaletteSections(): PaletteSection[] {
  const fromDef = (def: (typeof BLOCK_DEFINITIONS)[number], sectionId: PaletteSectionId): PaletteEntry => ({
    id: `${sectionId}:${def.type}`,
    sectionId,
    role: getBlockRole(def.type),
    title: stripParens(def.title),
    icon: PRIMITIVE_ICON[def.type],
    previewKind: def.type,
    blockType: def.type,
    defaultSpan: def.defaultBentoSpan,
  })

  // 1. Controls & Inputs (role: element — snaps inline into rows, stacks, cards, tiles)
  const controlEntries = BLOCK_DEFINITIONS.filter((d) => d.category === "controls" || d.category === "inputs").map((d) =>
    fromDef(d, "controls"),
  )

  // 2. Navigation & Docked Chrome
  const navEntries = BLOCK_DEFINITIONS.filter((d) => d.category === "navigation").map((d) => fromDef(d, "navigation"))

  // 3. Containers & Layout (accept nested drops!)
  const containerEntries: PaletteEntry[] = [
    {
      id: "container:card",
      sectionId: "containers",
      role: "container",
      title: "Composable Card",
      subtitle: "Drop elements inside",
      icon: "folder",
      previewKind: "container-card",
      blockType: "container-card",
      containerKind: "card",
      defaultSpan: span(6, 2, 6),
    },
    {
      id: "container:row",
      sectionId: "containers",
      role: "container",
      title: "Horizontal Row",
      subtitle: "Side-by-side x group",
      icon: "layers",
      previewKind: "container-row",
      blockType: "container-row",
      containerKind: "row",
      defaultSpan: span(12, 1, 6),
    },
    {
      id: "container:stack",
      sectionId: "containers",
      role: "container",
      title: "Vertical Stack",
      subtitle: "Ordered y column",
      icon: "layers",
      previewKind: "container-stack",
      blockType: "container-stack",
      containerKind: "stack",
      defaultSpan: span(6, 2, 6),
    },
    {
      id: "container:bento-grid",
      sectionId: "containers",
      role: "container",
      title: "Bento Grid",
      subtitle: "12-col responsive grid",
      icon: "grid",
      previewKind: "bento-grid",
      blockType: "bento-grid",
      containerKind: "bento-grid",
      defaultSpan: span(12, 2, 6),
    },
  ]

  // 4. Content Elements
  const contentEntries = BLOCK_DEFINITIONS.filter((d) => d.category === "content").map((d) => fromDef(d, "content"))

  // 5. Overlays (register into doc.overlays[] — never eat a grid tile!)
  const overlayEntries: PaletteEntry[] = [
    {
      id: "overlay:dialog",
      sectionId: "overlays",
      role: "overlay",
      title: "Dialog Modal",
      subtitle: "Centered modal trigger",
      icon: "layers",
      previewKind: "overlay",
      blockType: "overlay-dialog",
      overlayKind: "dialog",
      defaultSpan: span(6, 2, 6),
    },
    {
      id: "overlay:sheet",
      sectionId: "overlays",
      role: "overlay",
      title: "Side Sheet",
      subtitle: "Slide-over right panel",
      icon: "layers",
      previewKind: "overlay",
      blockType: "overlay-sheet",
      overlayKind: "sheet",
      defaultSpan: span(6, 2, 6),
    },
    {
      id: "overlay:drawer",
      sectionId: "overlays",
      role: "overlay",
      title: "Bottom Drawer",
      subtitle: "Bottom sheet overlay",
      icon: "layers",
      previewKind: "overlay",
      blockType: "overlay-drawer",
      overlayKind: "drawer",
      defaultSpan: span(6, 2, 6),
    },
  ]

  // 6. Backdrops (drop onto any Screen or Card to bind backdrop — zero layout slot consumed!)
  const backdropEntries: PaletteEntry[] = BACKDROP_PRESETS.map((preset) => ({
    id: `backdrop:${preset.id}`,
    sectionId: "backdrops",
    role: "background",
    title: preset.title,
    subtitle: preset.description,
    icon: "sparkles",
    previewKind: "backdrop",
    blockType: preset.id,
    backdrop: preset.config,
    defaultSpan: span(12, 1, 6),
  }))

  // 7. Data, Metrics & Workspace Blocks
  const coreEntries = BLOCK_DEFINITIONS.filter(
    (d) =>
      d.type !== "catalog-part" &&
      (d.category === "app-metrics" || d.category === "data" || d.category === "forms" || d.category === "workspace"),
  ).map((d) => fromDef(d, "core"))

  // 8. Charts
  const chartBlockEntries = BLOCK_DEFINITIONS.filter((d) => d.category === "charts").map((d) => fromDef(d, "charts"))
  const chartsGroup = groups.find((g) => g.id === "charts")
  const catalogChartEntries: PaletteEntry[] = []
  for (const item of chartsGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    catalogChartEntries.push({
      id: `chart:${item.name}`,
      sectionId: "charts",
      role: "block",
      title: cleanTitle,
      subtitle: "Chart",
      previewKind: "chart-evil-area",
      blockType: "catalog-part",
      defaultProps: {
        partId: `charts/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "charts",
        registryItem: `chart-${item.name}`,
        showFrame: false,
      },
      defaultSpan: span(6, 2, 6),
    })
  }

  // 9. Marketing & Bento Spotlight
  const marketingEntries = BLOCK_DEFINITIONS.filter((d) => d.category === "marketing").map((d) => fromDef(d, "marketing"))

  // 10. Catalog Blocks & Tables (full Studio catalog bridge)
  const blocksGroup = groups.find((g) => g.id === "blocks")
  const blockCatalogEntries: PaletteEntry[] = []
  for (const item of blocksGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    blockCatalogEntries.push({
      id: `block:${item.name}`,
      sectionId: "blocks",
      role: "block",
      title: cleanTitle,
      subtitle: "Studio Block",
      previewKind: "bento-feature-card",
      blockType: "catalog-part",
      defaultProps: {
        partId: `blocks/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "blocks",
        registryItem: `block-${item.name}`,
        showFrame: false,
      },
      defaultSpan: span(12, 3, 6),
    })
  }

  const tablesGroup = groups.find((g) => g.id === "tables")
  const tableEntries: PaletteEntry[] = []
  for (const item of tablesGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    tableEntries.push({
      id: `table:${item.name}`,
      sectionId: "tables",
      role: "block",
      title: cleanTitle,
      subtitle: "Data Table",
      previewKind: "data-table-card",
      blockType: "catalog-part",
      defaultProps: {
        partId: `tables/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "tables",
        registryItem: `table-${item.name}`,
        showFrame: false,
      },
      defaultSpan: span(12, 3, 6),
    })
  }

  const sections: PaletteSection[] = [
    { id: "controls", title: "Controls & Inputs", entries: controlEntries },
    { id: "navigation", title: "Navigation & Chrome", entries: navEntries },
    { id: "containers", title: "Containers & Layout", entries: containerEntries },
    { id: "content", title: "Content", entries: contentEntries },
    { id: "overlays", title: "Overlays", entries: overlayEntries },
    { id: "backdrops", title: "Backdrops", entries: backdropEntries },
    { id: "core", title: "App Blocks", entries: coreEntries },
    { id: "charts", title: "Charts", entries: [...chartBlockEntries, ...catalogChartEntries.slice(0, 24)] },
    { id: "marketing", title: "Marketing & Bento", entries: marketingEntries },
    { id: "tables", title: "Tables", entries: tableEntries },
    { id: "blocks", title: "Studio Blocks", entries: blockCatalogEntries },
  ]

  return sections.filter((s) => s.entries.length > 0)
}

export const PALETTE_SECTIONS: PaletteSection[] = buildPaletteSections()

export const PALETTE_ENTRY_MAP: ReadonlyMap<string, PaletteEntry> = new Map(
  PALETTE_SECTIONS.flatMap((section) => section.entries.map((entry) => [entry.id, entry] as const)),
)
