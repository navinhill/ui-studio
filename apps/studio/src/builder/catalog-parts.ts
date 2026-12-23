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
  | "core"
  | "controls"
  | "navigation"
  | "containers"
  | "components"
  | "tables"
  | "charts"
  | "ai"
  | "motion"
  | "backgrounds"
  | "forms"
  | "blocks"
  | "shells"
  | "apps"
  | "marketing"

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

function componentSpan(name: string): Record<Breakpoint, BentoTilePlacement> {
  if (
    [
      "pro-data-table",
      "media-primitives",
      "node-workflow-canvas",
      "network-graph",
      "code-editor",
      "terminal-surface",
      "rich-text-editor",
      "stat-cards",
      "settings-modal",
      "sidebar",
    ].includes(name)
  ) {
    return span(12, 3, 6)
  }
  if (
    [
      "data-table",
      "calendar",
      "carousel",
      "resizable",
      "command",
      "questionnaire",
      "file-tree",
      "notification-center",
      "toast",
    ].includes(name)
  ) {
    return span(6, 2, 6)
  }
  if (
    [
      "accordion",
      "card",
      "chart",
      "code-block",
      "color-picker",
      "date-picker",
      "dialog",
      "drawer",
      "empty",
      "field",
      "form",
      "item",
      "menubar",
      "scroll-area",
      "sheet",
      "social-buttons",
      "table",
      "tabs",
      "token-input",
      "typography",
    ].includes(name)
  ) {
    return span(6, 2, 6)
  }
  return span(4, 1, 3)
}

function componentPreviewKind(name: string): string {
  if (["sidebar", "menubar", "breadcrumb", "pagination", "tabs", "tabs-patterns", "file-tree", "navigation-menu"].includes(name)) return "nav"
  if (["table", "data-table", "pro-data-table", "item"].includes(name)) return "data-table-card"
  if (["calendar", "date-picker", "time-field"].includes(name)) return "calendar"
  if (["code-block", "code-editor", "terminal-surface", "kbd"].includes(name)) return "code"
  if (["chart", "network-graph", "node-workflow-canvas"].includes(name)) return "chart-evil-area"
  if (["progress", "meter", "slider", "spinner", "skeleton", "stat-cards"].includes(name)) return "stat-progress"
  if (
    [
      "input",
      "input-patterns",
      "textarea",
      "rich-text-editor",
      "input-group",
      "input-otp",
      "field",
      "select",
      "native-select",
      "combobox",
      "checkbox",
      "radio-group",
      "switch",
      "label",
      "questionnaire",
      "color-picker",
      "number-field",
      "search-field",
      "tag-group",
      "token-input",
    ].includes(name)
  ) {
    return "form-card"
  }
  if (["button", "button-group", "social-buttons", "toggle", "toggle-group", "badge", "avatar", "marker"].includes(name)) {
    return "controls"
  }
  if (
    [
      "dialog",
      "alert-dialog",
      "alert-dialog-confirmation",
      "drawer",
      "sheet",
      "popover",
      "hover-card",
      "dropdown-menu",
      "dropdown-menu-examples",
      "context-menu",
      "command",
      "tooltip",
      "settings-modal",
      "notification-center",
      "toast",
      "announcement",
    ].includes(name)
  ) {
    return "overlay"
  }
  return "bento-feature-card"
}

function chartPreviewKind(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes("pie") || lower.includes("donut") || lower.includes("sunburst")) return "chart-pie"
  if (lower.includes("radar")) return "chart-radar"
  if (lower.includes("radial")) return "chart-radial"
  if (lower.includes("line") || lower.includes("multi-series") || lower.includes("candlestick")) return "chart-line"
  if (
    lower.includes("bar") ||
    lower.includes("histogram") ||
    lower.includes("waterfall") ||
    lower.includes("gantt") ||
    lower.includes("funnel")
  ) {
    return "chart-tanstack-series"
  }
  if (lower.includes("heatmap") || lower.includes("waffle") || lower.includes("hexbin") || lower.includes("treemap")) {
    return "chart-heatmap"
  }
  if (lower.includes("sankey") || lower.includes("stream")) return "chart-sankey"
  return "chart-evil-area"
}

function buildPaletteSections(): PaletteSection[] {
  const fromDef = (def: (typeof BLOCK_DEFINITIONS)[number], sectionId: PaletteSectionId): PaletteEntry => ({
    id: `${sectionId}:${def.type}`,
    sectionId,
    role: getBlockRole(def.type),
    title: stripParens(def.title),
    previewKind: def.type,
    blockType: def.type,
    defaultSpan: def.defaultBentoSpan,
  })

  // 1. Core Blocks (original Studio core app blocks)
  const coreDefs = BLOCK_DEFINITIONS.filter(
    (d) =>
      d.type !== "catalog-part" &&
      (d.category === "app-metrics" || d.category === "data" || d.category === "forms" || d.category === "workspace"),
  )
  const coreEntries: PaletteEntry[] = coreDefs.map((def) => fromDef(def, "core"))

  // 2. Atomic Controls & Inputs (role: element — snaps inline into x-rows, y-stacks, cards, tiles)
  const controlEntries: PaletteEntry[] = BLOCK_DEFINITIONS.filter(
    (d) => d.category === "controls" || d.category === "inputs" || d.category === "content",
  ).map((def) => fromDef(def, "controls"))

  // 3. Docked Chrome & Navigation (docks to screen edges without consuming grid tiles)
  const navigationEntries: PaletteEntry[] = BLOCK_DEFINITIONS.filter((d) => d.category === "navigation").map((def) =>
    fromDef(def, "navigation"),
  )

  // 4. Composable Containers & Overlays (nestable layout blocks + companion Dialog/Sheet/Drawer frames)
  const containerAndOverlayEntries: PaletteEntry[] = [
    {
      id: "container:card",
      sectionId: "containers",
      role: "container",
      title: "Composable Card",
      subtitle: "Container",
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
      subtitle: "X-Axis Group",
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
      subtitle: "Y-Axis Column",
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
      subtitle: "12-Col Grid",
      previewKind: "bento-grid",
      blockType: "bento-grid",
      containerKind: "bento-grid",
      defaultSpan: span(12, 2, 6),
    },
    {
      id: "overlay:dialog",
      sectionId: "containers",
      role: "overlay",
      title: "Dialog Modal",
      subtitle: "Overlay",
      previewKind: "overlay-dialog",
      blockType: "overlay-dialog",
      overlayKind: "dialog",
      defaultSpan: span(6, 2, 6),
    },
    {
      id: "overlay:sheet",
      sectionId: "containers",
      role: "overlay",
      title: "Side Sheet",
      subtitle: "Overlay",
      previewKind: "overlay-sheet",
      blockType: "overlay-sheet",
      overlayKind: "sheet",
      defaultSpan: span(6, 2, 6),
    },
    {
      id: "overlay:drawer",
      sectionId: "containers",
      role: "overlay",
      title: "Bottom Drawer",
      subtitle: "Overlay",
      previewKind: "overlay-drawer",
      blockType: "overlay-drawer",
      overlayKind: "drawer",
      defaultSpan: span(6, 2, 6),
    },
  ]

  // 5. Components (ALL Studio showcase components)
  const compGroup = groups.find((g) => g.id === "components")
  const componentEntries: PaletteEntry[] = []
  for (const item of compGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    componentEntries.push({
      id: `component:${item.name}`,
      sectionId: "components",
      role: "block",
      title: cleanTitle,
      subtitle: "Component",
      previewKind: componentPreviewKind(item.name),
      blockType: "catalog-part",
      defaultProps: {
        partId: `components/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "components",
        registryItem: `ui-${item.name}`,
        showFrame: true,
      },
      defaultSpan: componentSpan(item.name),
    })
  }

  // 6. Data Tables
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

  // 7. Charts — every individual chart across shadcn, EvilCharts, and TanStack
  const chartsGroup = groups.find((g) => g.id === "charts")
  const chartEntries: PaletteEntry[] = []
  for (const item of chartsGroup?.items ?? []) {
    if (item.name === "all") continue
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    const isEvil = item.name.startsWith("evil-")
    const isTanStack = item.name.startsWith("tanstack-")
    const subtitle = isEvil ? "EvilCharts" : isTanStack ? "TanStack Charts" : "shadcn Charts"
    chartEntries.push({
      id: `chart:${item.name}`,
      sectionId: "charts",
      role: "block",
      title: cleanTitle,
      subtitle,
      previewKind: chartPreviewKind(item.name),
      blockType: "catalog-part",
      defaultProps: {
        partId: `charts/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "charts",
        registryItem: isTanStack ? "charts-tanstack" : isEvil ? "evil-charts-suite" : item.name,
        showFrame: false,
      },
      defaultSpan: span(6, 2, 6),
    })
  }

  // 8. AI Suite (Studio's own AI UI components)
  const aiGroup = groups.find((g) => g.id === "ai")
  const aiEntries: PaletteEntry[] = []
  for (const item of aiGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    aiEntries.push({
      id: `ai:${item.name}`,
      sectionId: "ai",
      role: "block",
      title: cleanTitle,
      subtitle: "AI Interface",
      previewKind: "ai-chat-card",
      blockType: "catalog-part",
      defaultProps: {
        partId: `ai/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "ai",
        registryItem: `ai-${item.name}`,
        showFrame: false,
      },
      defaultSpan: span(6, 2, 6),
    })
  }

  // 9. Motion & 3D Effects
  const motionGroup = groups.find((g) => g.id === "motion")
  const motionEntries: PaletteEntry[] = []
  for (const item of motionGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    motionEntries.push({
      id: `motion:${item.name}`,
      sectionId: "motion",
      role: "block",
      title: cleanTitle,
      subtitle: "Motion",
      previewKind: "bento-feature-card",
      blockType: "catalog-part",
      defaultProps: {
        partId: `motion/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "motion",
        registryItem: "motion-primitives",
        showFrame: true,
      },
      defaultSpan: span(6, 2, 6),
    })
  }

  // 10. Backgrounds — Surface Backdrops (drop onto screen/card without taking a tile!) + Studio Background Demos
  const surfaceBackdropEntries: PaletteEntry[] = BACKDROP_PRESETS.map((preset) => ({
    id: `backdrop:${preset.id}`,
    sectionId: "backgrounds",
    role: "background",
    title: preset.title,
    subtitle: "Surface Layer",
    previewKind: "backdrop",
    blockType: preset.id,
    backdrop: preset.config,
    defaultSpan: span(12, 1, 6),
  }))

  const bgGroup = groups.find((g) => g.id === "backgrounds")
  const bgDemoEntries: PaletteEntry[] = []
  for (const item of bgGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    bgDemoEntries.push({
      id: `background:${item.name}`,
      sectionId: "backgrounds",
      role: "block",
      title: cleanTitle,
      subtitle: "Background",
      previewKind: "bento-feature-card",
      blockType: "catalog-part",
      defaultProps: {
        partId: `backgrounds/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "backgrounds",
        registryItem: "backgrounds-suite",
        showFrame: false,
      },
      defaultSpan: span(6, 2, 6),
    })
  }

  // 11. Forms & Hooks
  const formsGroup = groups.find((g) => g.id === "forms")
  const formEntries: PaletteEntry[] = []
  for (const item of formsGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    formEntries.push({
      id: `form:${item.name}`,
      sectionId: "forms",
      role: "block",
      title: cleanTitle,
      subtitle: "Forms & Hooks",
      previewKind: "form-card",
      blockType: "catalog-part",
      defaultProps: {
        partId: `forms/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "forms",
        registryItem: item.name === "form-hooks" ? "form-hooks" : "forms-masterclass",
        showFrame: true,
      },
      defaultSpan: span(6, 2, 6),
    })
  }

  // 12. Blocks
  const blocksGroup = groups.find((g) => g.id === "blocks")
  const blockEntries: PaletteEntry[] = []
  for (const item of blocksGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    blockEntries.push({
      id: `block:${item.name}`,
      sectionId: "blocks",
      role: "block",
      title: cleanTitle,
      subtitle: "Block",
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

  // 13. Shells
  const shellsGroup = groups.find((g) => g.id === "shells")
  const shellEntries: PaletteEntry[] = []
  for (const item of shellsGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    shellEntries.push({
      id: `shell:${item.name}`,
      sectionId: "shells",
      role: "block",
      title: cleanTitle,
      subtitle: "Shell",
      previewKind: "app-shell",
      blockType: "catalog-part",
      defaultProps: {
        partId: `shells/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "shells",
        registryItem: "shells-structural-suite",
        showFrame: false,
      },
      defaultSpan: span(12, 3, 6),
    })
  }

  // 14. Curated Apps
  const appsGroup = groups.find((g) => g.id === "apps")
  const appEntries: PaletteEntry[] = []
  for (const item of appsGroup?.items ?? []) {
    const cleanTitle = stripParens(item.title)
    appEntries.push({
      id: `app:${item.name}`,
      sectionId: "apps",
      role: "block",
      title: cleanTitle,
      subtitle: "App Module",
      previewKind: "app-shell",
      blockType: "catalog-part",
      defaultProps: {
        partId: `apps/${item.name}`,
        demoFile: "",
        shellName: item.name,
        title: cleanTitle,
        subtitle: "",
        group: "apps",
        registryItem: `app-${item.name}`,
        showFrame: false,
      },
      defaultSpan: span(12, 3, 6),
    })
  }

  // 15. Marketing & Bento
  const marketingDefs = BLOCK_DEFINITIONS.filter((d) => d.category === "marketing")
  const marketingEntries: PaletteEntry[] = marketingDefs.map((def) => fromDef(def, "marketing"))

  const sections: PaletteSection[] = [
    { id: "core", title: "Core Blocks", entries: coreEntries },
    { id: "controls", title: "Controls & Inputs", entries: controlEntries },
    { id: "navigation", title: "Navigation & Chrome", entries: navigationEntries },
    { id: "containers", title: "Containers & Overlays", entries: containerAndOverlayEntries },
    { id: "components", title: "Components", entries: componentEntries },
    { id: "tables", title: "Data Tables", entries: tableEntries },
    { id: "charts", title: "Charts", entries: chartEntries },
    { id: "ai", title: "AI", entries: aiEntries },
    { id: "motion", title: "Motion", entries: motionEntries },
    { id: "backgrounds", title: "Backgrounds", entries: [...surfaceBackdropEntries, ...bgDemoEntries] },
    { id: "forms", title: "Forms & Hooks", entries: formEntries },
    { id: "blocks", title: "Blocks", entries: blockEntries },
    { id: "shells", title: "Shells", entries: shellEntries },
    { id: "apps", title: "Apps", entries: appEntries },
    { id: "marketing", title: "Marketing & Bento", entries: marketingEntries },
  ]
  return sections.filter((s) => s.entries.length > 0)
}

export const PALETTE_SECTIONS: PaletteSection[] = buildPaletteSections()
export const PALETTE_ENTRY_MAP: ReadonlyMap<string, PaletteEntry> = new Map(
  PALETTE_SECTIONS.flatMap((section) => section.entries.map((entry) => [entry.id, entry] as const)),
)
