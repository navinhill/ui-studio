import type { ComponentType } from "react"
import catalog from "../catalog/generated.json"
import curated from "./curated-groups.json"
import type { CatalogGroup, CatalogItem } from "../catalog/types"
import { demoModules, demoSources } from "./generated-modules"

type Loader = () => Promise<unknown>

const pickExport = <T extends Record<string, unknown>>(loader: () => Promise<T>, key: keyof T): Loader =>
  () => loader().then((mod) => ({ default: mod[key] }))

// Charts & Forms
const loadEvilRecharts = () => import("./charts/evilcharts-recharts")
const loadEvilECharts = () => import("./charts/evilcharts-echarts")
const loadTanStackCharts = () => import("./charts/tanstack-charts")
const loadFormsDemos = () => import("./forms/forms-demos")

// Layer 1 Primitives
const loadProDataTable = () => import("../primitives/data-table/pro-data-table")
const loadMediaPrimitives = () => import("../primitives/media/media-primitives")
const loadCodeEditor = () => import("../primitives/ide/code-editor")
const loadFileTree = () => import("../primitives/ide/file-tree")
const loadTerminalSurface = () => import("../primitives/ide/terminal-surface")
const loadAiChatPrimitives = () => import("../primitives/ai/ai-chat-primitives")
const loadNodeWorkflowCanvas = () => import("../primitives/canvas/node-workflow-canvas")
const loadNetworkGraph = () => import("../primitives/canvas/network-graph")
const loadRichTextEditor = () => import("../primitives/editor/rich-text-editor")

// Layer 2 Composed Blocks
const loadProDataTableCrud = () => import("./blocks/pro-data-table-crud")
const loadMediaGalleryBlock = () => import("./blocks/media-gallery-block")
const loadChangelogBlock = () => import("./blocks/changelog-block")
const loadAiChatWorkspace = () => import("./blocks/ai-chat-workspace")
const loadCanvasBlocks = () => import("./blocks/canvas-blocks")
const loadKanbanBoardBlock = () => import("./blocks/kanban-board-block")
const loadAuthBlocks = () => import("./blocks/auth-blocks")
const loadMarketingBlocks = () => import("./blocks/marketing-blocks")

// Layer 3 Structural Shells
const loadStructuralShells = () => import("./app-shells/structural-shells")

const curatedComponents: Record<string, Loader> = {
  // Charts
  "showcase/charts/evilcharts-recharts#area": pickExport(loadEvilRecharts, "EvilRechartsAreaDemo"),
  "showcase/charts/evilcharts-recharts#bar": pickExport(loadEvilRecharts, "EvilRechartsBarDemo"),
  "showcase/charts/evilcharts-recharts#line": pickExport(loadEvilRecharts, "EvilRechartsLineDemo"),
  "showcase/charts/evilcharts-recharts#composed": pickExport(loadEvilRecharts, "EvilRechartsComposedDemo"),
  "showcase/charts/evilcharts-recharts#pie": pickExport(loadEvilRecharts, "EvilRechartsPieDemo"),
  "showcase/charts/evilcharts-recharts#radar": pickExport(loadEvilRecharts, "EvilRechartsRadarDemo"),
  "showcase/charts/evilcharts-recharts#radial": pickExport(loadEvilRecharts, "EvilRechartsRadialDemo"),
  "showcase/charts/evilcharts-recharts#heatmap": pickExport(loadEvilRecharts, "EvilRechartsHeatmapDemo"),
  "showcase/charts/evilcharts-recharts#sankey": pickExport(loadEvilRecharts, "EvilRechartsSankeyDemo"),
  "showcase/charts/evilcharts-echarts#area": pickExport(loadEvilECharts, "EvilEChartsAreaDemo"),
  "showcase/charts/evilcharts-echarts#bar": pickExport(loadEvilECharts, "EvilEChartsBarDemo"),
  "showcase/charts/evilcharts-echarts#line": pickExport(loadEvilECharts, "EvilEChartsLineDemo"),
  "showcase/charts/evilcharts-echarts#composed": pickExport(loadEvilECharts, "EvilEChartsComposedDemo"),
  "showcase/charts/evilcharts-echarts#pie": pickExport(loadEvilECharts, "EvilEChartsPieDemo"),
  "showcase/charts/evilcharts-echarts#radar": pickExport(loadEvilECharts, "EvilEChartsRadarDemo"),
  "showcase/charts/evilcharts-echarts#radial": pickExport(loadEvilECharts, "EvilEChartsRadialDemo"),
  "showcase/charts/evilcharts-echarts#heatmap": pickExport(loadEvilECharts, "EvilEChartsHeatmapDemo"),
  "showcase/charts/evilcharts-echarts#sankey": pickExport(loadEvilECharts, "EvilEChartsSankeyDemo"),
  "showcase/charts/tanstack#area": pickExport(loadTanStackCharts, "TanStackAreaDemo"),
  "showcase/charts/tanstack#multi-series": pickExport(loadTanStackCharts, "TanStackMultiSeriesDemo"),
  "showcase/charts/tanstack#grouped-bar": pickExport(loadTanStackCharts, "TanStackGroupedBarDemo"),
  "showcase/charts/tanstack#horizontal-bar": pickExport(loadTanStackCharts, "TanStackHorizontalBarDemo"),
  "showcase/charts/tanstack#histogram": pickExport(loadTanStackCharts, "TanStackHistogramDemo"),
  // Forms
  "showcase/forms#registration": pickExport(loadFormsDemos, "RegistrationFormDemo"),
  "showcase/forms#validation-modes": pickExport(loadFormsDemos, "ValidationModesDemo"),
  "showcase/forms#multi-step-wizard": pickExport(loadFormsDemos, "MultiStepWizardDemo"),
  "showcase/forms#dynamic-field-array": pickExport(loadFormsDemos, "DynamicFieldArrayDemo"),
  "showcase/forms#hooks-sandbox": pickExport(loadFormsDemos, "FormHooksSandboxDemo"),
  // Layer 1 Primitives
  "primitives/pro-data-table#demo": pickExport(loadProDataTable, "ProDataTableDemo"),
  "primitives/media#demo": pickExport(loadMediaPrimitives, "MediaPrimitivesDemo"),
  "primitives/code-editor#demo": pickExport(loadCodeEditor, "CodeEditorDemo"),
  "primitives/file-tree#demo": pickExport(loadFileTree, "FileTreeDemo"),
  "primitives/terminal-surface#demo": pickExport(loadTerminalSurface, "TerminalSurfaceDemo"),
  "primitives/ai-chat#demo": pickExport(loadAiChatPrimitives, "AiChatPrimitivesDemo"),
  "primitives/node-workflow#demo": pickExport(loadNodeWorkflowCanvas, "NodeWorkflowCanvasDemo"),
  "primitives/network-graph#demo": pickExport(loadNetworkGraph, "NetworkGraphDemo"),
  "primitives/rich-text-editor#demo": pickExport(loadRichTextEditor, "RichTextEditorDemo"),
  // Layer 2 Composed Blocks
  "showcase/blocks#pro-data-table-crud": pickExport(loadProDataTableCrud, "ProDataTableCrudBlock"),
  "showcase/blocks#media-gallery": pickExport(loadMediaGalleryBlock, "MediaGalleryBlock"),
  "showcase/blocks#changelog": pickExport(loadChangelogBlock, "ChangelogBlock"),
  "showcase/blocks#ai-chat-workspace": pickExport(loadAiChatWorkspace, "AiChatWorkspaceBlock"),
  "showcase/blocks#node-workflow": pickExport(loadCanvasBlocks, "NodeWorkflowBlock"),
  "showcase/blocks#network-graph": pickExport(loadCanvasBlocks, "NetworkGraphBlock"),
  "showcase/blocks#kanban-board": pickExport(loadKanbanBoardBlock, "KanbanBoardBlock"),
  "showcase/blocks#auth-screens": pickExport(loadAuthBlocks, "AuthBlocksSuite"),
  "showcase/blocks#marketing-sections": pickExport(loadMarketingBlocks, "MarketingSectionsSuite"),
  // Layer 3 Structural Shells
  "showcase/app-shells#sidebar": pickExport(loadStructuralShells, "SidebarApplicationShell"),
  "showcase/app-shells#inset": pickExport(loadStructuralShells, "InsetFloatingShell"),
  "showcase/app-shells#dual-rail": pickExport(loadStructuralShells, "DualRailShell"),
  "showcase/app-shells#top-nav": pickExport(loadStructuralShells, "TopNavShell"),
  "showcase/app-shells#hybrid": pickExport(loadStructuralShells, "HybridNavShell"),
  "showcase/app-shells#workstation": pickExport(loadStructuralShells, "WorkstationSplitShell"),
  "showcase/app-shells#minimal": pickExport(loadStructuralShells, "MinimalFocusShell"),
}

const rawEvilRecharts = () => import("./charts/evilcharts-recharts.tsx?raw").then((m) => m.default)
const rawEvilECharts = () => import("./charts/evilcharts-echarts.tsx?raw").then((m) => m.default)
const rawTanStackCharts = () => import("./charts/tanstack-charts.tsx?raw").then((m) => m.default)
const rawFormsDemos = () => import("./forms/forms-demos.tsx?raw").then((m) => m.default)
const rawFormHooks = () => import("./forms/hooks.ts?raw").then((m) => m.default)
const rawStructuralShells = () => import("./app-shells/structural-shells.tsx?raw").then((m) => m.default)

const curatedSources: Record<string, Loader> = {
  ...Object.fromEntries(Object.keys(curatedComponents).filter((k) => k.startsWith("showcase/charts/evilcharts-recharts#")).map((k) => [k, rawEvilRecharts])),
  ...Object.fromEntries(Object.keys(curatedComponents).filter((k) => k.startsWith("showcase/charts/evilcharts-echarts#")).map((k) => [k, rawEvilECharts])),
  ...Object.fromEntries(Object.keys(curatedComponents).filter((k) => k.startsWith("showcase/charts/tanstack#")).map((k) => [k, rawTanStackCharts])),
  "showcase/forms#registration": rawFormsDemos,
  "showcase/forms#validation-modes": rawFormsDemos,
  "showcase/forms#multi-step-wizard": rawFormsDemos,
  "showcase/forms#dynamic-field-array": rawFormsDemos,
  "showcase/forms#hooks-sandbox": rawFormHooks,
  // Layer 1 Primitives source
  "primitives/pro-data-table#demo": () => import("../primitives/data-table/pro-data-table.tsx?raw").then((m) => m.default),
  "primitives/media#demo": () => import("../primitives/media/media-primitives.tsx?raw").then((m) => m.default),
  "primitives/code-editor#demo": () => import("../primitives/ide/code-editor.tsx?raw").then((m) => m.default),
  "primitives/file-tree#demo": () => import("../primitives/ide/file-tree.tsx?raw").then((m) => m.default),
  "primitives/terminal-surface#demo": () => import("../primitives/ide/terminal-surface.tsx?raw").then((m) => m.default),
  "primitives/ai-chat#demo": () => import("../primitives/ai/ai-chat-primitives.tsx?raw").then((m) => m.default),
  "primitives/node-workflow#demo": () => import("../primitives/canvas/node-workflow-canvas.tsx?raw").then((m) => m.default),
  "primitives/network-graph#demo": () => import("../primitives/canvas/network-graph.tsx?raw").then((m) => m.default),
  "primitives/rich-text-editor#demo": () => import("../primitives/editor/rich-text-editor.tsx?raw").then((m) => m.default),
  // Layer 2 Blocks source
  "showcase/blocks#pro-data-table-crud": () => import("./blocks/pro-data-table-crud.tsx?raw").then((m) => m.default),
  "showcase/blocks#media-gallery": () => import("./blocks/media-gallery-block.tsx?raw").then((m) => m.default),
  "showcase/blocks#changelog": () => import("./blocks/changelog-block.tsx?raw").then((m) => m.default),
  "showcase/blocks#ai-chat-workspace": () => import("./blocks/ai-chat-workspace.tsx?raw").then((m) => m.default),
  "showcase/blocks#node-workflow": () => import("./blocks/canvas-blocks.tsx?raw").then((m) => m.default),
  "showcase/blocks#network-graph": () => import("./blocks/canvas-blocks.tsx?raw").then((m) => m.default),
  "showcase/blocks#kanban-board": () => import("./blocks/kanban-board-block.tsx?raw").then((m) => m.default),
  "showcase/blocks#auth-screens": () => import("./blocks/auth-blocks.tsx?raw").then((m) => m.default),
  "showcase/blocks#marketing-sections": () => import("./blocks/marketing-blocks.tsx?raw").then((m) => m.default),
  // Layer 3 Structural Shells source
  "showcase/app-shells#sidebar": rawStructuralShells,
  "showcase/app-shells#inset": rawStructuralShells,
  "showcase/app-shells#dual-rail": rawStructuralShells,
  "showcase/app-shells#top-nav": rawStructuralShells,
  "showcase/app-shells#hybrid": rawStructuralShells,
  "showcase/app-shells#workstation": rawStructuralShells,
  "showcase/app-shells#minimal": rawStructuralShells,
}

const components: Record<string, Loader> = { ...(demoModules as Record<string, Loader>), ...curatedComponents }
const sources: Record<string, Loader> = { ...(demoSources as Record<string, Loader>), ...curatedSources }

const curatedPrimitiveItems: CatalogItem[] = [
  {
    name: "pro-data-table",
    title: "Pro Data Table",
    description: "TanStack Table v9 with drag column reorder, drag resize, column pinning, header menus, faceted filters, pagination, and CSV export.",
    source: "src/primitives/data-table/pro-data-table.tsx",
    docs: false,
    demos: [{ id: "primitive-pro-data-table", file: "primitives/pro-data-table#demo", rtl: false, mountable: true, blockedBy: [] }],
  },
  {
    name: "media-primitives",
    title: "Media & Uploader",
    description: "MediaCard, MediaGrid, keyboard MediaLightbox, and transport-agnostic FileDropzone.",
    source: "src/primitives/media/media-primitives.tsx",
    docs: false,
    demos: [{ id: "primitive-media", file: "primitives/media#demo", rtl: false, mountable: true, blockedBy: [] }],
  },
  {
    name: "code-editor",
    title: "Code Editor",
    description: "Token-synced CodeMirror 6 editor with language resolution, word wrap, and Mod-S save bindings.",
    source: "src/primitives/ide/code-editor.tsx",
    docs: false,
    demos: [{ id: "primitive-code-editor", file: "primitives/code-editor#demo", rtl: false, mountable: true, blockedBy: [] }],
  },
  {
    name: "file-tree",
    title: "File Tree",
    description: "Pluggable workspace explorer with search filtering, folder collapse, and unsaved indicators.",
    source: "src/primitives/ide/file-tree.tsx",
    docs: false,
    demos: [{ id: "primitive-file-tree", file: "primitives/file-tree#demo", rtl: false, mountable: true, blockedBy: [] }],
  },
  {
    name: "terminal-surface",
    title: "Terminal Surface",
    description: "Live xterm.js terminal automatically synced to ThemeParams CSS variables with sandbox or PTY adapter.",
    source: "src/primitives/ide/terminal-surface.tsx",
    docs: false,
    demos: [{ id: "primitive-terminal-surface", file: "primitives/terminal-surface#demo", rtl: false, mountable: true, blockedBy: [] }],
  },
  {
    name: "ai-chat-primitives",
    title: "AI Chat Primitives",
    description: "Framework-agnostic conversation stream, collapsible reasoning trace, artifact card, and prompt composer.",
    source: "src/primitives/ai/ai-chat-primitives.tsx",
    docs: false,
    demos: [{ id: "primitive-ai-chat", file: "primitives/ai-chat#demo", rtl: false, mountable: true, blockedBy: [] }],
  },
  {
    name: "node-workflow-canvas",
    title: "Node Workflow Canvas",
    description: "MIT @xyflow/react interactive node workflow canvas with custom token-styled nodes and simulation run.",
    source: "src/primitives/canvas/node-workflow-canvas.tsx",
    docs: false,
    demos: [{ id: "primitive-node-workflow", file: "primitives/node-workflow#demo", rtl: false, mountable: true, blockedBy: [] }],
  },
  {
    name: "network-graph",
    title: "Network Graph",
    description: "MIT D3 v7 relationship graph with Sherlock's deterministic hub/tier layout, force physics, zoom, and link mode.",
    source: "src/primitives/canvas/network-graph.tsx",
    docs: false,
    demos: [{ id: "primitive-network-graph", file: "primitives/network-graph#demo", rtl: false, mountable: true, blockedBy: [] }],
  },
  {
    name: "rich-text-editor",
    title: "Rich Text Editor",
    description: "Token-themed rich markdown document editor with toolbar shortcuts, live preview, and word count.",
    source: "src/primitives/editor/rich-text-editor.tsx",
    docs: false,
    demos: [{ id: "primitive-rich-text-editor", file: "primitives/rich-text-editor#demo", rtl: false, mountable: true, blockedBy: [] }],
  },
]

const curatedChartItems: CatalogItem[] = [
  {
    name: "evilcharts-recharts",
    title: "EvilCharts (Recharts)",
    description: "Nine EvilCharts Recharts primitives (Area, Bar, Line, Composed, Pie, Radar, Radial, Heatmap, Sankey) wired to --chart-1..5.",
    source: "src/showcase/charts/evilcharts-recharts.tsx",
    docs: false,
    layout: "grid",
    demos: [
      { id: "evil-recharts-area", file: "showcase/charts/evilcharts-recharts#area", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-recharts-bar", file: "showcase/charts/evilcharts-recharts#bar", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-recharts-line", file: "showcase/charts/evilcharts-recharts#line", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-recharts-composed", file: "showcase/charts/evilcharts-recharts#composed", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-recharts-pie", file: "showcase/charts/evilcharts-recharts#pie", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-recharts-radar", file: "showcase/charts/evilcharts-recharts#radar", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-recharts-radial", file: "showcase/charts/evilcharts-recharts#radial", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-recharts-heatmap", file: "showcase/charts/evilcharts-recharts#heatmap", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-recharts-sankey", file: "showcase/charts/evilcharts-recharts#sankey", rtl: false, mountable: true, blockedBy: [] },
    ],
  },
  {
    name: "evilcharts-echarts",
    title: "EvilCharts (ECharts)",
    description: "Nine EvilCharts ECharts primitives (Area, Bar, Line, Composed, Pie, Radar, Radial, Heatmap, Sankey) with live OKLCH theme syncing.",
    source: "src/showcase/charts/evilcharts-echarts.tsx",
    docs: false,
    layout: "grid",
    demos: [
      { id: "evil-echarts-area", file: "showcase/charts/evilcharts-echarts#area", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-echarts-bar", file: "showcase/charts/evilcharts-echarts#bar", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-echarts-line", file: "showcase/charts/evilcharts-echarts#line", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-echarts-composed", file: "showcase/charts/evilcharts-echarts#composed", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-echarts-pie", file: "showcase/charts/evilcharts-echarts#pie", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-echarts-radar", file: "showcase/charts/evilcharts-echarts#radar", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-echarts-radial", file: "showcase/charts/evilcharts-echarts#radial", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-echarts-heatmap", file: "showcase/charts/evilcharts-echarts#heatmap", rtl: false, mountable: true, blockedBy: [] },
      { id: "evil-echarts-sankey", file: "showcase/charts/evilcharts-echarts#sankey", rtl: false, mountable: true, blockedBy: [] },
    ],
  },
  {
    name: "tanstack-charts",
    title: "TanStack Charts",
    description: "Framework-agnostic D3 visualization grammar (@tanstack/charts + @tanstack/react-charts) wired to theme tokens.",
    source: "src/showcase/charts/tanstack-charts.tsx",
    docs: false,
    layout: "grid",
    demos: [
      { id: "tanstack-area", file: "showcase/charts/tanstack#area", rtl: false, mountable: true, blockedBy: [] },
      { id: "tanstack-multi-series", file: "showcase/charts/tanstack#multi-series", rtl: false, mountable: true, blockedBy: [] },
      { id: "tanstack-grouped-bar", file: "showcase/charts/tanstack#grouped-bar", rtl: false, mountable: true, blockedBy: [] },
      { id: "tanstack-horizontal-bar", file: "showcase/charts/tanstack#horizontal-bar", rtl: false, mountable: true, blockedBy: [] },
      { id: "tanstack-histogram", file: "showcase/charts/tanstack#histogram", rtl: false, mountable: true, blockedBy: [] },
    ],
  },
]

const componentCache = new Map<string, Promise<ComponentType>>()
const resolvedComponentCache = new Map<string, ComponentType>()
const sourceCache = new Map<string, Promise<string>>()

/** Returns a previously loaded demo component synchronously (zero flash on remount). */
export function getCachedDemoComponent(file: string): ComponentType | undefined {
  return resolvedComponentCache.get(file)
}

/** Loads a mounted demo module from the generated, catalog-backed import map. Cached. */
export function preloadDemo(file: string): Promise<ComponentType> {
  const cached = componentCache.get(file)
  if (cached) return cached
  const loader = components[file]
  if (!loader) return Promise.reject(new Error("No mounted module for " + file))
  const promise = loader().then((loaded) => {
    const mod = loaded as Record<string, unknown>
    const named = Object.entries(mod).find(
      ([key, value]) =>
        key !== "default" &&
        /^[A-Z]/.test(key) &&
        (typeof value === "function" || (typeof value === "object" && value !== null)),
    )
    const component = (mod.default ?? named?.[1]) as ComponentType | undefined
    if (!component) throw new Error("No component export in " + file)
    resolvedComponentCache.set(file, component)
    return component
  })
  componentCache.set(file, promise)
  promise.catch(() => componentCache.delete(file))
  return promise
}

export const loadDemoComponent = preloadDemo

/** Loads the source text of a mounted file. Cached; call only when code is shown. */
export function loadSource(file: string): Promise<string> {
  const cached = sourceCache.get(file)
  if (cached) return cached
  const loader = sources[file]
  const promise = loader ? loader().then((text) => String(text)) : Promise.resolve("")
  sourceCache.set(file, promise)
  promise.catch(() => sourceCache.delete(file))
  return promise
}

export function preloadDemos(files: string[], timeout = 1800) {
  if (!files.length || typeof window === "undefined") return
  const run = () => {
    for (const file of files) {
      if (!components[file] || componentCache.has(file)) continue
      void preloadDemo(file).catch(() => undefined)
    }
  }
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number }).requestIdleCallback
  if (typeof idle === "function") idle(run, { timeout })
  else window.setTimeout(run, 250)
}

export type CuratedKind = "builders" | "shells" | "icons" | "blocks" | "app-shells"
export type StudioGroup = CatalogGroup & { kind?: CuratedKind }

const upstreamGroups = (catalog.groups as StudioGroup[]).map((group) => {
  if (group.id === "components") {
    return {
      ...group,
      items: [...group.items, ...curatedPrimitiveItems].sort((a, b) => a.title.localeCompare(b.title)),
    }
  }
  if (group.id === "charts") {
    return { ...group, items: [group.items[0]!, ...curatedChartItems, ...group.items.slice(1)] }
  }
  return group
})

/** Upstream shadcn groups (augmented with Layer 1 Primitives, EvilCharts, TanStack Charts) plus curated Layers 2-4. */
export const groups: StudioGroup[] = [
  ...upstreamGroups,
  ...(curated as unknown as { groups: StudioGroup[] }).groups,
]
