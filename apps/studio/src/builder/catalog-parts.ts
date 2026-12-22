import { BLOCK_DEFINITIONS, type BentoTilePlacement, type Breakpoint } from "@navin_hill/ui-studio-builder"

import { groups } from "../showcase/modules"

export type PaletteSectionId =
  | "core"
  | "components"
  | "blocks"
  | "shells"
  | "charts"
  | "forms"
  | "apps"
  | "marketing"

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
  if (
    [
      "pro-data-table",
      "media-primitives",
      "node-workflow-canvas",
      "network-graph",
      "code-editor",
      "terminal-surface",
      "ai-chat-primitives",
      "rich-text-editor",
    ].includes(name)
  ) {
    return span(12, 3, 6)
  }
  if (["sidebar", "data-table", "calendar", "carousel", "resizable", "command", "questionnaire", "trace", "file-tree"].includes(name)) {
    return span(6, 2, 6)
  }
  if (["accordion", "card", "chart", "code-block", "date-picker", "dialog", "drawer", "empty", "field", "form", "item", "menubar", "message", "message-scroller", "scroll-area", "sheet", "table", "tabs", "typography"].includes(name)) {
    return span(6, 2, 6)
  }
  return span(4, 1, 3)
}

function componentPreviewKind(name: string): string {
  if (["sidebar", "menubar", "breadcrumb", "pagination", "tabs", "file-tree"].includes(name)) return "nav"
  if (["table", "data-table", "pro-data-table", "item"].includes(name)) return "data-table-card"
  if (["calendar", "date-picker"].includes(name)) return "calendar"
  if (["code-block", "code-editor", "terminal-surface", "kbd", "trace"].includes(name)) return "code"
  if (["chart", "network-graph", "node-workflow-canvas"].includes(name)) return "chart-evil-area"
  if (["progress", "slider", "spinner", "skeleton"].includes(name)) return "stat-progress"
  if (["input", "textarea", "rich-text-editor", "input-group", "input-otp", "field", "select", "native-select", "combobox", "checkbox", "radio-group", "switch", "label", "questionnaire"].includes(name)) return "form-card"
  if (["button", "button-group", "toggle", "toggle-group", "badge", "avatar", "marker"].includes(name)) return "controls"
  if (["dialog", "alert-dialog", "drawer", "sheet", "popover", "hover-card", "dropdown-menu", "context-menu", "command", "tooltip"].includes(name)) return "overlay"
  if (["bubble", "message", "message-scroller", "attachment", "ai-chat-primitives"].includes(name)) return "ai-chat-card"
  return "bento-feature-card"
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
  // 1. Core editable app/bento blocks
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

  // 3. All mountable Components (Base UI + Layer 1 Primitives)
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

  // 4. All Layer 2 Composed Blocks
  const blocksGroup = groups.find((g) => g.id === "blocks")
  const blockEntries: PaletteEntry[] = []
  for (const item of blocksGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    blockEntries.push({
      id: `block:${item.name}`,
      sectionId: "blocks",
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

  // 5. All Layer 3 Pure Structural Shells
  const shellsGroup = groups.find((g) => g.id === "shells")
  const shellEntries: PaletteEntry[] = []
  for (const item of shellsGroup?.items ?? []) {
    const demo = item.demos.find((d) => d.mountable && !d.rtl)
    if (!demo) continue
    const cleanTitle = stripParens(item.title)
    shellEntries.push({
      id: `shell:${item.name}`,
      sectionId: "shells",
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
        registryItem: `shell-${item.name}`,
        showFrame: false,
      },
      defaultSpan: span(12, 3, 6),
    })
  }

  // 6. All Charts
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

  // 7. All Forms & Hooks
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

  // 8. All Curated Apps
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
    { id: "blocks", title: "Blocks", entries: blockEntries },
    { id: "shells", title: "Shells", entries: shellEntries },
    { id: "charts", title: "Charts", entries: chartEntries },
    { id: "forms", title: "Forms & Hooks", entries: formEntries },
    { id: "apps", title: "Apps", entries: appEntries },
    { id: "marketing", title: "Marketing & Bento", entries: marketingEntries },
  ]
}

export const PALETTE_SECTIONS: PaletteSection[] = buildPaletteSections()
export const PALETTE_ENTRY_MAP: ReadonlyMap<string, PaletteEntry> = new Map(
  PALETTE_SECTIONS.flatMap((section) => section.entries.map((entry) => [entry.id, entry] as const)),
)
