import { createDefaultTheme, type ThemeParams } from "@navin_hill/ui-studio-theme"

import { BLOCK_MAP, defaultBentoTileVariant } from "./blocks.ts"
import {
  BUILDER_SCHEMA_VERSION,
  type BentoGridNode,
  type BentoTileNode,
  type BentoTilePlacement,
  type Breakpoint,
  type BuilderNode,
  type DocumentMode,
  type NodeId,
  type StudioDocument,
} from "./schema.ts"

export interface BuilderPresetMeta {
  id: string
  title: string
  description: string
  mode: DocumentMode
  create: (theme?: ThemeParams) => StudioDocument
}

interface TileSpec {
  id: string
  blockType: string
  span: Record<Breakpoint, BentoTilePlacement>
  props?: Record<string, unknown>
  variant?: BentoTileNode["variant"]
}

function makeBentoDocument(opts: {
  id: string
  name: string
  description: string
  mode: DocumentMode
  slug: string
  cols: Record<Breakpoint, number>
  rowHeight?: number
  gap?: number
  tiles: TileSpec[]
  theme?: ThemeParams
}): StudioDocument {
  const nodes: Record<NodeId, BuilderNode> = {}
  const tileIds: NodeId[] = []

  for (const spec of opts.tiles) {
    const def = BLOCK_MAP.get(spec.blockType)
    const widgetId = `w_${spec.id}`
    const tileId = `t_${spec.id}`
    const kind = def?.kind ?? "widget"
    nodes[widgetId] =
      kind === "marketing"
        ? {
            id: widgetId,
            kind: "marketing",
            label: def?.title ?? spec.blockType,
            blockType: spec.blockType,
            props: { ...(def?.defaultProps ?? {}), ...(spec.props ?? {}) },
          }
        : {
            id: widgetId,
            kind: "widget",
            label: def?.title ?? spec.blockType,
            blockType: spec.blockType,
            props: { ...(def?.defaultProps ?? {}), ...(spec.props ?? {}) },
          }
    nodes[tileId] = {
      id: tileId,
      kind: "bento-tile",
      label: def?.title ?? spec.blockType,
      span: spec.span,
      variant: spec.variant ?? defaultBentoTileVariant(spec.blockType),
      padding: "none",
      children: [widgetId],
    }
    tileIds.push(tileId)
  }

  const gridId = "bento_root"
  const grid: BentoGridNode = {
    id: gridId,
    kind: "bento-grid",
    label: "Bento Grid",
    cols: opts.cols,
    rowHeight: opts.rowHeight ?? 148,
    gap: opts.gap ?? 16,
    dense: true,
    children: tileIds,
  }
  nodes[gridId] = grid

  const screenId = "screen_main"
  return {
    version: BUILDER_SCHEMA_VERSION,
    id: opts.id,
    name: opts.name,
    description: opts.description,
    mode: opts.mode,
    theme: structuredClone(opts.theme ?? createDefaultTheme()),
    app: {
      slug: opts.slug,
      title: opts.name,
      baseRoute: `/workspace/${opts.slug}`,
      mount: "content-panel",
      capabilities: ["data"],
    },
    chrome: {
      brandTitle: opts.name,
      showHeader: opts.mode === "app",
      headerMode: opts.mode === "app" ? "full" : "minimal",
      showNav: opts.mode === "app",
      navMode: opts.mode === "app" ? "full" : "hidden",
      showFooter: false,
      navGroups: [
        {
          id: "nav_primary",
          label: "Workspace",
          items: [{ id: "nav_overview", label: "Overview", screenId }],
        },
      ],
      headerActions: [],
    },
    screens: [
      {
        id: screenId,
        slug: "overview",
        title: "Overview",
        route: "/",
        rootIds: [gridId],
        layout: { surface: "flat", density: "comfortable", maxWidth: "full", padding: "md" },
      },
    ],
    overlays: [],
    nodes,
    dataSources: {
      accounts: {
        id: "accounts",
        label: "Accounts",
        kind: "resource",
        resource: "accounts",
        sampleData: [
          { workspace: "Rosewood Atelier", plan: "Enterprise", status: "Active" },
          { workspace: "Eucordia Events", plan: "Pro", status: "Active" },
        ],
      },
    },
    updatedAt: new Date().toISOString(),
  }
}

const s = (lg: number, lgRows: number, md: number, mdRows = lgRows, sm = 1): Record<Breakpoint, BentoTilePlacement> => ({
  sm: { colSpan: sm, rowSpan: 1 },
  md: { colSpan: md, rowSpan: mdRows },
  lg: { colSpan: lg, rowSpan: lgRows },
})

export const BUILDER_PRESETS: BuilderPresetMeta[] = [
  {
    id: "bento-blank",
    title: "Blank Page",
    description: "Empty 12-column canvas with ghost slots ready for your first elements.",
    mode: "bento",
    create: (theme) =>
      makeBentoDocument({
        id: "bento-blank",
        name: "Blank Page",
        description: "Clean 12-column bento canvas ready to compose from scratch.",
        mode: "bento",
        slug: "blank-page",
        cols: { sm: 1, md: 6, lg: 12 },
        tiles: [],
        theme,
      }),
  },
  {
    id: "bento-product-12",
    title: "Product Bento",
    description: "Asymmetric 12-column bento pairing spotlight, live charts, KPIs, and activity.",
    mode: "bento",
    create: (theme) =>
      makeBentoDocument({
        id: "bento-product-12",
        name: "Product Bento",
        description: "Industry-standard 12-column asymmetric product bento grid.",
        mode: "bento",
        slug: "product-bento",
        cols: { sm: 1, md: 6, lg: 12 },
        tiles: [
          { id: "spot", blockType: "bento-feature-card", span: s(6, 2, 6, 2), props: { eyebrow: "Unified Engine", title: "Compose Real Apps Visually", body: "Arrange live charts, forms, and KPI cards on a responsive 12-column bento grid backed by one OKLCH theme.", ctaLabel: "Explore Studio" } },
          { id: "kpi1", blockType: "kpi-card", span: s(3, 1, 3, 1), props: { label: "Active Apps", value: "24", delta: "+6", positive: true, note: "Published this quarter" } },
          { id: "kpi2", blockType: "kpi-card", span: s(3, 1, 3, 1), props: { label: "Registry Items", value: "99", delta: "MIT", positive: true, note: "Open-code & agnostic" } },
          { id: "prog", blockType: "stat-progress", span: s(6, 1, 6, 1), props: { title: "WCAG AA Contrast Audit", current: "11 / 11 pairs passing", percent: 100, hint: "Light + Dark verified" } },
          { id: "chart", blockType: "chart-evil-area", span: s(8, 2, 6, 2), props: { title: "Workspace Adoption", subtitle: "Sessions across EvilCharts Recharts engine", engine: "recharts" } },
          { id: "feed", blockType: "activity-feed", span: s(4, 2, 6, 2) },
        ],
        theme,
      }),
  },
  {
    id: "bento-telemetry-12",
    title: "Telemetry & Charts Bento",
    description: "Multi-engine analytics grid combining EvilCharts and TanStack Charts.",
    mode: "bento",
    create: (theme) =>
      makeBentoDocument({
        id: "bento-telemetry-12",
        name: "Telemetry Bento",
        description: "Multi-engine chart telemetry layout.",
        mode: "bento",
        slug: "telemetry-bento",
        cols: { sm: 1, md: 6, lg: 12 },
        tiles: [
          { id: "k1", blockType: "kpi-card", span: s(3, 1, 3, 1), props: { label: "Requests / min", value: "14.8k", delta: "+9.4%", positive: true, note: "Edge workers" } },
          { id: "k2", blockType: "kpi-card", span: s(3, 1, 3, 1), props: { label: "p95 Latency", value: "38 ms", delta: "-6 ms", positive: true, note: "Global median" } },
          { id: "k3", blockType: "kpi-card", span: s(3, 1, 3, 1), props: { label: "Error Rate", value: "0.02%", delta: "Nominal", positive: true, note: "Last 24h" } },
          { id: "k4", blockType: "stat-progress", span: s(3, 1, 3, 1), props: { title: "Cache Hit Ratio", current: "94.2% edge", percent: 94, hint: "Healthy" } },
          { id: "c1", blockType: "chart-evil-area", span: s(6, 2, 6, 2), props: { title: "Edge Traffic", subtitle: "Canvas-rendered EvilCharts ECharts engine", engine: "echarts" } },
          { id: "c2", blockType: "chart-tanstack-series", span: s(6, 2, 6, 2), props: { title: "Quarterly ARR", subtitle: "D3 grammar via @tanstack/charts", variant: "grouped-bar" } },
        ],
        theme,
      }),
  },
  {
    id: "bento-editorial-3col",
    title: "Editorial 3-Column Bento",
    description: "Classic 3-column balanced bento for feature & product highlights.",
    mode: "bento",
    create: (theme) =>
      makeBentoDocument({
        id: "bento-editorial-3col",
        name: "Editorial Bento",
        description: "Clean 3-column bento layout.",
        mode: "bento",
        slug: "editorial-bento",
        cols: { sm: 1, md: 2, lg: 3 },
        tiles: [
          { id: "f1", blockType: "bento-feature-card", span: s(2, 1, 2, 1), props: { eyebrow: "Theme Engine", title: "Parametric OKLCH Palette", body: "100 curated presets, 8 style profiles, and automatic WCAG ink selection.", ctaLabel: "Open Workbench" } },
          { id: "k1", blockType: "kpi-card", span: s(1, 1, 1, 1), props: { label: "Presets", value: "100", delta: "3 families", positive: true, note: "Atelier, TweakCN, DaisyUI" } },
          { id: "c1", blockType: "ai-chat-card", span: s(1, 2, 1, 2) },
          { id: "t1", blockType: "data-table-card", span: s(2, 2, 2, 2) },
        ],
        theme,
      }),
  },
  {
    id: "app-blank",
    title: "Blank App",
    description: "Empty multi-screen app shell with ghost slots ready for your workspace blocks.",
    mode: "app",
    create: (theme) =>
      makeBentoDocument({
        id: "app-blank",
        name: "Blank App",
        description: "Clean app shell ready to compose screens and live blocks.",
        mode: "app",
        slug: "blank-app",
        cols: { sm: 1, md: 6, lg: 12 },
        tiles: [],
        theme,
      }),
  },
  {
    id: "app-saas-dashboard",
    title: "SaaS Analytics App",
    description: "Multi-screen app shell with Dashboard, Accounts & Forms, and Settings screens.",
    mode: "app",
    create: (theme) => {
      const base = makeBentoDocument({
        id: "app-saas-dashboard",
        name: "Studio Analytics",
        description: "Multi-screen SaaS workspace with live KPIs, multi-engine charts, data table, and AI copilot.",
        mode: "app",
        slug: "studio-analytics",
        cols: { sm: 1, md: 6, lg: 12 },
        tiles: [
          { id: "mrr", blockType: "kpi-card", span: s(4, 1, 3, 1), props: { label: "Monthly Revenue", value: "$64,200", delta: "+18.4%", positive: true, note: "Net new ARR" } },
          { id: "users", blockType: "kpi-card", span: s(4, 1, 3, 1), props: { label: "Active Teams", value: "1,284", delta: "+11.2%", positive: true, note: "Rolling 30 days" } },
          { id: "quota", blockType: "stat-progress", span: s(4, 1, 6, 1), props: { title: "Quarterly Target", current: "$64k / $80k", percent: 80, hint: "Ahead of plan" } },
          { id: "area", blockType: "chart-evil-area", span: s(8, 2, 6, 2), props: { title: "Revenue Trajectory", subtitle: "Stacked desktop & mobile conversions", engine: "recharts" } },
          { id: "copilot", blockType: "ai-chat-card", span: s(4, 2, 6, 2) },
          { id: "table", blockType: "data-table-card", span: s(12, 2, 6, 2) },
        ],
        theme,
      })

      // Add a second screen: Capture & Forms
      const screen2Id = "screen_forms"
      const formNodeId = "w_capture_form"
      const feedNodeId = "w_capture_feed"
      const stackId = "c_forms_grid"
      base.nodes[formNodeId] = {
        id: formNodeId,
        kind: "widget",
        label: "Validated Form Card",
        blockType: "form-card",
        props: { ...BLOCK_MAP.get("form-card")!.defaultProps, title: "Create Workspace", submitLabel: "Provision" },
      }
      base.nodes[feedNodeId] = {
        id: feedNodeId,
        kind: "widget",
        label: "Activity Feed",
        blockType: "activity-feed",
        props: { ...BLOCK_MAP.get("activity-feed")!.defaultProps },
      }
      base.nodes[stackId] = {
        id: stackId,
        kind: "container",
        label: "Two-Column Workspace",
        layout: { type: "grid", cols: { sm: 1, md: 2, lg: 2 }, gap: 16 },
        children: [formNodeId, feedNodeId],
      }
      base.screens.push({
        id: screen2Id,
        slug: "intake",
        title: "Intake & Forms",
        route: "/intake",
        rootIds: [stackId],
        layout: { surface: "flat", density: "comfortable", maxWidth: "full", padding: "md" },
      })
      base.chrome.navGroups[0]!.items.push({ id: "nav_intake", label: "Intake & Forms", screenId: screen2Id })
      base.app.capabilities = ["data", "chat"]
      return base
    },
  },
  {
    id: "site-app-launch",
    title: "App Launch Marketing Page",
    description: "Secondary site use-case: Hero + Product Bento + Pricing + CTA on one theme.",
    mode: "site",
    create: (theme) => {
      const heroId = "m_hero"
      const pricingId = "m_pricing"
      const ctaId = "m_cta"
      const doc = makeBentoDocument({
        id: "site-app-launch",
        name: "App Launch Site",
        description: "Marketing landing page sharing the app's exact ThemeParams.",
        mode: "site",
        slug: "app-launch-site",
        cols: { sm: 1, md: 6, lg: 12 },
        tiles: [
          { id: "spot1", blockType: "bento-feature-card", span: s(6, 1, 6, 1), props: { eyebrow: "Visual Studio", title: "Build Apps First", body: "Compose dashboards, sidebars, charts, and forms with zero vendor lock-in.", ctaLabel: "Start Building" } },
          { id: "spot2", blockType: "bento-feature-card", span: s(6, 1, 6, 1), props: { eyebrow: "Export Anywhere", title: "TSX, Static HTML & Registry", body: "Export clean React code, standalone HTML+CSS, or an AppManifest in one click.", ctaLabel: "View Exports" } },
        ],
        theme,
      })
      doc.nodes[heroId] = { id: heroId, kind: "marketing", label: "Hero Section", blockType: "hero-split", props: { ...BLOCK_MAP.get("hero-split")!.defaultProps } }
      doc.nodes[pricingId] = { id: pricingId, kind: "marketing", label: "Pricing Tiers", blockType: "pricing-tiers", props: { ...BLOCK_MAP.get("pricing-tiers")!.defaultProps } }
      doc.nodes[ctaId] = { id: ctaId, kind: "marketing", label: "CTA Banner", blockType: "cta-banner", props: { ...BLOCK_MAP.get("cta-banner")!.defaultProps } }
      doc.screens[0]!.title = "Landing"
      doc.screens[0]!.rootIds = [heroId, "bento_root", pricingId, ctaId]
      return doc
    },
  },
]

export function getBuilderPreset(id: string): BuilderPresetMeta | undefined {
  return BUILDER_PRESETS.find((p) => p.id === id)
}

export function createPresetDocument(id: string, theme?: ThemeParams): StudioDocument {
  const preset = getBuilderPreset(id) ?? BUILDER_PRESETS[0]!
  return preset.create(theme)
}
