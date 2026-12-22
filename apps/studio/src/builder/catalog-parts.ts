import { BLOCK_DEFINITIONS, type BentoTilePlacement, type Breakpoint } from "@navin_hill/ui-studio-builder"

import { groups } from "../showcase/modules"

export type PaletteSectionId = "core" | "components" | "charts" | "forms" | "apps" | "marketing"

export interface PaletteEntry {
  id: string
  sectionId: PaletteSectionId
  title: string
  subtitle?: string
  previewKind: string
  blockType: string
  defaultProps?: Record<string, unknown>
  defaultSpan: Record<Breakpoint, BentoTilePlacement>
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
  if (["sidebar", "data-table", "calendar", "carousel", "resizable", "command", "questionnaire", "trace"].includes(name)) {
    return span(6, 2, 6)
  }
  if (["accordion", "card", "chart", "code-block", "date-picker", "dialog", "drawer", "empty", "field", "form", "item", "menubar", "message", "message-scroller", "scroll-area", "sheet", "table", "tabs", "typography"].includes(name)) {
    return span(6, 2, 6)
  }
  return span(4, 1, 3)
}

function componentPreviewKind(name: string): string {
  if (["sidebar", "menubar", "breadcrumb", "pagination", "tabs"].includes(name)) return "nav"
  if (["table", "data-table", "item"].includes(name)) return "data-table-card"
  if (["calendar", "date-picker"].includes(name)) return "calendar"
  if (["code-block", "kbd", "trace"].includes(name)) return "code"
  if (["chart"].includes(name)) return "chart-evil-area"
  if (["progress", "slider", "spinner", "skeleton"].includes(name)) return "stat-progress"
  if (["input", "textarea", "input-group", "input-otp", "field", "select", "native-select", "combobox", "checkbox", "radio-group", "switch", "label", "questionnaire"].includes(name)) return "form-card"
  if (["button", "button-group", "toggle", "toggle-group", "badge", "avatar", "marker"].includes(name)) return "controls"
  if (["dialog", "alert-dialog", "drawer", "sheet", "popover", "hover-card", "dropdown-menu", "context-menu", "command", "tooltip"].includes(name)) return "overlay"
  if (["bubble", "message", "message-scroller", "attachment"].includes(name)) return "ai-chat-card"
  if (["accordion", "collapsible", "alert", "toast", "empty", "card", "carousel", "resizable", "scroll-area", "separator", "typography"].includes(name)) return "bento-feature-card"
  return "controls"
}

function chartPreviewKind(name: string): string {
  const lower = name.toLowerCase()
  if (lower.includes("pie") || lower.includes("donut")) return "chart-pie"
  if (lower.includes("radar")) return "chart-radar"
  if (lower.includes("radial")) return "chart-radial"
  if (lower.includes("line") || lower.includes("multi-series")) return "chart-line"
  if (lower.includes("bar") || lower.includes("histogram")) return "chart-tanstack-series"
  if (lower.includes("heatmap")) return "chart-heatmap"
  if (lower.includes("sankey")) return "chart-sankey"
  return "chart-evil-area"
}

const EVIL_DEMO_LABELS: Record<string, string> = {
  area: "Area",
  bar: "Bar",
  line: "Line",
  composed: "Composed",
  pie: "Pie",
  radar: "Radar",
  radial: "Radial",
  heatmap: "Heatmap",
  sankey: "Sankey",
}

const TANSTACK_DEMO_LABELS: Record<string, string> = {
  area: "Area",
  "multi-series": "Multi-Series",
  "grouped-bar": "Grouped Bar",
  "horizontal-bar": "Horizontal Bar",
  histogram: "Histogram",
}

function buildPaletteSections(): PaletteSection[] {
  // 1. Core editable app/bento blocks (excluding catalog-part & marketing)
  const coreDefs = BLOCK_DEFINITIONS.filter(
    (d) => d.type !== "catalog-part" && d.category !== "marketing" && d.category !== "charts",
  )
  const coreEntries: PaletteEntry[] = coreDefs.map((def) => ({
    id: `core:${def.type}`,
    sectionId: "core",
    title: stripParens(def.title),
    previewKind: def.type,
    blockType: def.type,
    defaultSpan: def.defaultBentoSpan,
  }))

  // 2. Marketing & Bento editorial blocks
  const marketingDefs = BLOCK_DEFINITIONS.filter((d) => d.category === "marketing")
  const marketingEntries: PaletteEntry[] = marketingDefs.map((def) => ({
    id: `marketing:${def.type}`,
    sectionId: "marketing",
    title: stripParens(def.title),
    previewKind: def.type,
    blockType: def.type,
    defaultSpan: def.defaultBentoSpan,
  }))

  // 3. All mountable Base UI Components from catalog
  const compGroup = groups.find((g) => g.id === "components")
  const componentEntries: PaletteEntry[] = []
  for (const item of compGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    componentEntries.push({
      id: `component:${item.name}`,
      sectionId: "components",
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

  // 4. All Charts: EvilCharts Recharts (9), EvilCharts ECharts (9), TanStack Charts (5), Shadcn Recharts (70)
  const chartsGroup = groups.find((g) => g.id === "charts")
  const chartEntries: PaletteEntry[] = []
  for (const item of chartsGroup?.items ?? []) {
    if (item.name === "all") continue
    if (item.name === "evilcharts-recharts" || item.name === "evilcharts-echarts") {
      const engine = item.name === "evilcharts-echarts" ? "ECharts" : "Recharts"
      for (const demo of item.demos) {
        if (!demo.mountable) continue
        const slug = demo.file.split("#")[1] ?? demo.id
        const label = EVIL_DEMO_LABELS[slug] ?? slug
        const title = `EvilCharts ${engine} · ${label}`
        chartEntries.push({
          id: `chart:${demo.id}`,
          sectionId: "charts",
          title,
          subtitle: `EvilCharts ${engine}`,
          previewKind: chartPreviewKind(slug),
          blockType: "catalog-part",
          defaultProps: {
            partId: `charts/${demo.id}`,
            demoFile: demo.file,
            shellName: "",
            title,
            subtitle: `EvilCharts ${engine}`,
            group: "charts",
            registryItem: `${demo.id}-chart`,
            showFrame: true,
          },
          defaultSpan: span(6, 2, 6),
        })
      }
      continue
    }
    if (item.name === "tanstack-charts") {
      for (const demo of item.demos) {
        if (!demo.mountable) continue
        const slug = demo.file.split("#")[1] ?? demo.id
        const label = TANSTACK_DEMO_LABELS[slug] ?? slug
        const title = `TanStack · ${label}`
        chartEntries.push({
          id: `chart:${demo.id}`,
          sectionId: "charts",
          title,
          subtitle: "TanStack Charts",
          previewKind: chartPreviewKind(slug),
          blockType: "catalog-part",
          defaultProps: {
            partId: `charts/${demo.id}`,
            demoFile: demo.file,
            shellName: "",
            title,
            subtitle: "TanStack Charts",
            group: "charts",
            registryItem: "charts-tanstack",
            showFrame: true,
          },
          defaultSpan: span(6, 2, 6),
        })
      }
      continue
    }
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    chartEntries.push({
      id: `chart:${item.name}`,
      sectionId: "charts",
      title: cleanTitle,
      subtitle: "Recharts",
      previewKind: chartPreviewKind(item.name),
      blockType: "catalog-part",
      defaultProps: {
        partId: `charts/${item.name}`,
        demoFile: demo.file,
        shellName: "",
        title: cleanTitle,
        subtitle: "",
        group: "charts",
        registryItem: item.name,
        showFrame: false,
      },
      defaultSpan: span(6, 2, 6),
    })
  }

  // 5. All Forms & Hooks
  const formsGroup = groups.find((g) => g.id === "forms")
  const formEntries: PaletteEntry[] = []
  for (const item of formsGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    formEntries.push({
      id: `form:${item.name}`,
      sectionId: "forms",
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
        registryItem: item.name === "form-hooks" ? "form-hooks" : "form-demos",
        showFrame: true,
      },
      defaultSpan: span(6, 2, 6),
    })
  }

  // 6. All Curated App Shells / Modules
  const appsGroup = groups.find((g) => g.id === "apps")
  const appEntries: PaletteEntry[] = []
  for (const item of appsGroup?.items ?? []) {
    const cleanTitle = stripParens(item.title)
    appEntries.push({
      id: `app:${item.name}`,
      sectionId: "apps",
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

  return [
    { id: "core", title: "Core Blocks", entries: coreEntries },
    { id: "components", title: "Components", entries: componentEntries },
    { id: "charts", title: "Charts", entries: chartEntries },
    { id: "forms", title: "Forms & Hooks", entries: formEntries },
    { id: "apps", title: "Apps & Shells", entries: appEntries },
    { id: "marketing", title: "Marketing & Bento", entries: marketingEntries },
  ]
}

export const PALETTE_SECTIONS: PaletteSection[] = buildPaletteSections()
export const PALETTE_ENTRY_MAP: ReadonlyMap<string, PaletteEntry> = new Map(
  PALETTE_SECTIONS.flatMap((section) => section.entries.map((entry) => [entry.id, entry] as const)),
)
