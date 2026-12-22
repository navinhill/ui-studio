import type { ComponentType } from "react"
import catalog from "../catalog/generated.json"
import curated from "./curated-groups.json"
import type { CatalogGroup, CatalogItem } from "../catalog/types"
import { demoModules, demoSources } from "./generated-modules"

type Loader = () => Promise<unknown>

const pickExport = <T extends Record<string, unknown>>(loader: () => Promise<T>, key: keyof T): Loader =>
  () => loader().then((mod) => ({ default: mod[key] }))

const loadEvilRecharts = () => import("./charts/evilcharts-recharts")
const loadEvilECharts = () => import("./charts/evilcharts-echarts")
const loadTanStackCharts = () => import("./charts/tanstack-charts")
const loadFormsDemos = () => import("./forms/forms-demos")

const curatedComponents: Record<string, Loader> = {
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
  "showcase/forms#registration": pickExport(loadFormsDemos, "RegistrationFormDemo"),
  "showcase/forms#validation-modes": pickExport(loadFormsDemos, "ValidationModesDemo"),
  "showcase/forms#multi-step-wizard": pickExport(loadFormsDemos, "MultiStepWizardDemo"),
  "showcase/forms#dynamic-field-array": pickExport(loadFormsDemos, "DynamicFieldArrayDemo"),
  "showcase/forms#hooks-sandbox": pickExport(loadFormsDemos, "FormHooksSandboxDemo"),
}

const rawEvilRecharts = () => import("./charts/evilcharts-recharts.tsx?raw").then((m) => m.default)
const rawEvilECharts = () => import("./charts/evilcharts-echarts.tsx?raw").then((m) => m.default)
const rawTanStackCharts = () => import("./charts/tanstack-charts.tsx?raw").then((m) => m.default)
const rawFormsDemos = () => import("./forms/forms-demos.tsx?raw").then((m) => m.default)
const rawFormHooks = () => import("./forms/hooks.ts?raw").then((m) => m.default)

const curatedSources: Record<string, Loader> = {
  ...Object.fromEntries(Object.keys(curatedComponents).filter((k) => k.startsWith("showcase/charts/evilcharts-recharts#")).map((k) => [k, rawEvilRecharts])),
  ...Object.fromEntries(Object.keys(curatedComponents).filter((k) => k.startsWith("showcase/charts/evilcharts-echarts#")).map((k) => [k, rawEvilECharts])),
  ...Object.fromEntries(Object.keys(curatedComponents).filter((k) => k.startsWith("showcase/charts/tanstack#")).map((k) => [k, rawTanStackCharts])),
  "showcase/forms#registration": rawFormsDemos,
  "showcase/forms#validation-modes": rawFormsDemos,
  "showcase/forms#multi-step-wizard": rawFormsDemos,
  "showcase/forms#dynamic-field-array": rawFormsDemos,
  "showcase/forms#hooks-sandbox": rawFormHooks,
}

const components: Record<string, Loader> = { ...(demoModules as Record<string, Loader>), ...curatedComponents }
const sources: Record<string, Loader> = { ...(demoSources as Record<string, Loader>), ...curatedSources }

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

// Demo modules and their source text are cached for the whole session: the
// browser caches the chunks, and these maps skip re-resolving the module and
// re-reading source on every page visit.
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

/** Loads the source text of a mounted vendor file. Cached; call only when code is shown. */
export function loadSource(file: string): Promise<string> {
  const cached = sourceCache.get(file)
  if (cached) return cached
  const loader = sources[file]
  const promise = loader ? loader().then((text) => String(text)) : Promise.resolve("")
  sourceCache.set(file, promise)
  promise.catch(() => sourceCache.delete(file))
  return promise
}

/**
 * Warms demo modules when the browser is idle. Used for the current page's
 * remaining demos and for link hover intent so scrolling and revisits are instant.
 */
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

export type CuratedKind = "builders" | "shells" | "icons"
export type StudioGroup = CatalogGroup & { kind?: CuratedKind }

const upstreamGroups = (catalog.groups as StudioGroup[]).map((group) =>
  group.id === "charts"
    ? { ...group, items: [group.items[0]!, ...curatedChartItems, ...group.items.slice(1)] }
    : group,
)

/** Upstream shadcn groups (augmented with EvilCharts + TanStack Charts) plus curated groups. */
export const groups: StudioGroup[] = [
  ...upstreamGroups,
  ...(curated as unknown as { groups: StudioGroup[] }).groups,
]
