import { z } from "zod"

import type { BentoTilePlacement, Breakpoint, BuilderNode, PlacementRole } from "./schema.ts"
import { PRIMITIVE_BLOCK_DEFINITIONS, type NavSlotItem } from "./primitives.ts"

export type BlockCategory =
  | "controls"
  | "navigation"
  | "content"
  | "inputs"
  | "app-metrics"
  | "charts"
  | "data"
  | "forms"
  | "workspace"
  | "marketing"

export interface InspectorField {
  key: string
  label: string
  control: "text" | "textarea" | "number" | "boolean" | "select" | "icon"
  options?: Array<{ value: string; label: string }>
  min?: number
  max?: number
  step?: number
}

export interface ImportSpec {
  from: string
  names: string[]
}

export interface BlockEmitResult {
  imports: ImportSpec[]
  jsx: string
}

export interface BlockDefinition<TProps = Record<string, unknown>> {
  type: string
  kind: "widget" | "marketing"
  role?: PlacementRole
  category: BlockCategory
  title: string
  description: string
  defaultBentoSpan: Record<Breakpoint, BentoTilePlacement>
  defaultProps: TProps
  propSchema: z.ZodType<TProps>
  inspector: InspectorField[]
  triggerSlots?: Array<{ slot: string; label: string }>
  registryDeps: string[]
  npmDeps: string[]
  emitJsx: (props: TProps) => BlockEmitResult
  emitHtml: (props: TProps) => string
}

const esc = (value: unknown) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")

const span = (lg: number, lgRows: number, md = Math.min(6, lg), sm = 1): Record<Breakpoint, BentoTilePlacement> => ({
  sm: { colSpan: sm, rowSpan: 1 },
  md: { colSpan: md, rowSpan: lgRows },
  lg: { colSpan: lg, rowSpan: lgRows },
})

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback)
const num = (v: unknown, fallback = 0) => (typeof v === "number" && Number.isFinite(v) ? v : fallback)
const bool = (v: unknown, fallback = false) => (typeof v === "boolean" ? v : fallback)

export const BLOCK_DEFINITIONS: BlockDefinition<Record<string, unknown>>[] = [
  // -------------------------------------------------------------------------
  // App Metrics
  // -------------------------------------------------------------------------
  {
    type: "kpi-card",
    kind: "widget",
    category: "app-metrics",
    title: "KPI Metric Card",
    description: "Primary metric tile with trend badge and contextual subtext.",
    defaultBentoSpan: span(3, 1, 3),
    defaultProps: {
      label: "Monthly Recurring Revenue",
      value: "$48,920",
      delta: "+14.2%",
      positive: true,
      note: "Compared to last 30 days",
    },
    propSchema: z.object({
      label: z.string(),
      value: z.string(),
      delta: z.string(),
      positive: z.boolean(),
      note: z.string(),
    }),
    inspector: [
      { key: "label", label: "Label", control: "text" },
      { key: "value", label: "Value", control: "text" },
      { key: "delta", label: "Delta Badge", control: "text" },
      { key: "positive", label: "Positive Trend", control: "boolean" },
      { key: "note", label: "Footer Note", control: "text" },
    ],
    registryDeps: ["ui-card", "ui-badge"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/card", names: ["Card", "CardContent", "CardHeader", "CardTitle"] },
        { from: "@/components/ui/badge", names: ["Badge"] },
      ],
      jsx: `<Card className="h-full">
  <CardHeader className="flex flex-row items-center justify-between pb-2">
    <CardTitle className="text-sm font-medium text-muted-foreground">${esc(p.label)}</CardTitle>
    <Badge variant="${bool(p.positive, true) ? "secondary" : "destructive"}">${esc(p.delta)}</Badge>
  </CardHeader>
  <CardContent>
    <div className="text-2xl font-semibold tracking-tight">${esc(p.value)}</div>
    <p className="mt-1 text-xs text-muted-foreground">${esc(p.note)}</p>
  </CardContent>
</Card>`,
    }),
    emitHtml: (p) => `<article class="us-card">
  <div class="us-row-between"><span class="us-muted us-sm">${esc(p.label)}</span><span class="us-badge${bool(p.positive, true) ? "" : " us-badge-danger"}">${esc(p.delta)}</span></div>
  <div class="us-kpi">${esc(p.value)}</div>
  <p class="us-muted us-xs">${esc(p.note)}</p>
</article>`,
  },
  {
    type: "stat-progress",
    kind: "widget",
    category: "app-metrics",
    title: "Progress & Quota",
    description: "Goal/usage meter backed by Progress and Badge primitives.",
    defaultBentoSpan: span(4, 1, 3),
    defaultProps: {
      title: "Release Readiness",
      current: "18 / 24 milestones",
      percent: 75,
      hint: "On track for Friday cut",
    },
    propSchema: z.object({
      title: z.string(),
      current: z.string(),
      percent: z.number().min(0).max(100),
      hint: z.string(),
    }),
    inspector: [
      { key: "title", label: "Title", control: "text" },
      { key: "current", label: "Status Label", control: "text" },
      { key: "percent", label: "Percent", control: "number", min: 0, max: 100, step: 5 },
      { key: "hint", label: "Hint", control: "text" },
    ],
    registryDeps: ["ui-card", "ui-progress"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/card", names: ["Card", "CardContent", "CardHeader", "CardTitle"] },
        { from: "@/components/ui/progress", names: ["Progress"] },
      ],
      jsx: `<Card className="h-full">
  <CardHeader className="pb-2">
    <div className="flex items-center justify-between gap-2">
      <CardTitle className="text-sm font-medium">${esc(p.title)}</CardTitle>
      <span className="text-xs text-muted-foreground">${num(p.percent, 75)}%</span>
    </div>
  </CardHeader>
  <CardContent className="space-y-2">
    <Progress value={${num(p.percent, 75)}} />
    <div className="flex items-center justify-between text-xs text-muted-foreground">
      <span>${esc(p.current)}</span>
      <span>${esc(p.hint)}</span>
    </div>
  </CardContent>
</Card>`,
    }),
    emitHtml: (p) => `<article class="us-card">
  <div class="us-row-between"><strong>${esc(p.title)}</strong><span class="us-muted us-xs">${num(p.percent, 75)}%</span></div>
  <div class="us-progress"><div class="us-progress-bar" style="width:${num(p.percent, 75)}%"></div></div>
  <div class="us-row-between us-muted us-xs"><span>${esc(p.current)}</span><span>${esc(p.hint)}</span></div>
</article>`,
  },

  // -------------------------------------------------------------------------
  // Charts (Recharts, EvilCharts Recharts/ECharts, TanStack Charts)
  // -------------------------------------------------------------------------
  {
    type: "chart-evil-area",
    kind: "widget",
    category: "charts",
    title: "EvilCharts Area",
    description: "Stacked gradient area chart with interactive brush and --chart-1..2 tokens.",
    defaultBentoSpan: span(8, 2, 6),
    defaultProps: {
      title: "Traffic & Engagement",
      subtitle: "Desktop vs Mobile sessions across 12 months",
      engine: "recharts",
    },
    propSchema: z.object({
      title: z.string(),
      subtitle: z.string(),
      engine: z.enum(["recharts", "echarts"]),
    }),
    inspector: [
      { key: "title", label: "Title", control: "text" },
      { key: "subtitle", label: "Subtitle", control: "text" },
      {
        key: "engine",
        label: "Chart Engine",
        control: "select",
        options: [
          { value: "recharts", label: "EvilCharts Recharts" },
          { value: "echarts", label: "EvilCharts ECharts" },
        ],
      },
    ],
    registryDeps: ["ui-card", "evil-recharts-area-chart", "evil-echarts-area-chart"],
    npmDeps: ["recharts", "echarts"],
    emitJsx: (p) => {
      const echarts = p.engine === "echarts"
      return {
        imports: [
          { from: "@/components/ui/card", names: ["Card", "CardContent", "CardDescription", "CardHeader", "CardTitle"] },
          {
            from: echarts ? "@/components/charts/evilcharts/charts/echarts-area-chart" : "@/components/charts/evilcharts/charts/recharts-area-chart",
            names: [echarts ? "EChartsAreaChart" : "EvilAreaChart"],
          },
        ],
        jsx: `<Card className="h-full">
  <CardHeader>
    <CardTitle>${esc(p.title)}</CardTitle>
    <CardDescription>${esc(p.subtitle)}</CardDescription>
  </CardHeader>
  <CardContent className="h-[260px]">
    {/* Bind your series data & config using var(--chart-1) and var(--chart-2) */}
    <${echarts ? "EChartsAreaChart" : "EvilAreaChart"} data={trafficData} config={trafficConfig} xDataKey="month" stackType="stacked" className="h-full w-full" />
  </CardContent>
</Card>`,
      }
    },
    emitHtml: (p) => `<article class="us-card">
  <header class="us-card-head"><h3>${esc(p.title)}</h3><p class="us-muted us-xs">${esc(p.subtitle)}</p></header>
  <svg class="us-svg-chart" viewBox="0 0 420 150" role="img" aria-label="${esc(p.title)}">
    <path d="M0 120 L60 92 L120 105 L180 68 L240 82 L300 44 L360 56 L420 26 L420 150 L0 150 Z" fill="var(--chart-1)" fill-opacity="0.22" />
    <path d="M0 120 L60 92 L120 105 L180 68 L240 82 L300 44 L360 56 L420 26" fill="none" stroke="var(--chart-1)" stroke-width="2.5" />
    <path d="M0 136 L60 118 L120 124 L180 96 L240 104 L300 78 L360 88 L420 64" fill="none" stroke="var(--chart-2)" stroke-width="2" />
  </svg>
</article>`,
  },
  {
    type: "chart-tanstack-series",
    kind: "widget",
    category: "charts",
    title: "TanStack Charts",
    description: "Framework-agnostic D3 grammar chart wired to theme tokens.",
    defaultBentoSpan: span(6, 2, 6),
    defaultProps: {
      title: "Quarterly ARR by Tier",
      subtitle: "Powered by @tanstack/charts + d3-scale",
      variant: "grouped-bar",
    },
    propSchema: z.object({
      title: z.string(),
      subtitle: z.string(),
      variant: z.enum(["area", "grouped-bar", "horizontal-bar", "histogram"]),
    }),
    inspector: [
      { key: "title", label: "Title", control: "text" },
      { key: "subtitle", label: "Subtitle", control: "text" },
      {
        key: "variant",
        label: "Chart Variant",
        control: "select",
        options: [
          { value: "grouped-bar", label: "Grouped Bar" },
          { value: "area", label: "Smooth Area" },
          { value: "horizontal-bar", label: "Horizontal Bar" },
          { value: "histogram", label: "Histogram" },
        ],
      },
    ],
    registryDeps: ["ui-card", "charts-tanstack"],
    npmDeps: ["@tanstack/charts", "@tanstack/react-charts", "d3-scale", "d3-shape", "d3-array"],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/card", names: ["Card", "CardContent", "CardDescription", "CardHeader", "CardTitle"] },
        { from: "@/components/charts/tanstack-charts", names: ["TanStackGroupedBarDemo"] },
      ],
      jsx: `<Card className="h-full">
  <CardHeader>
    <CardTitle>${esc(p.title)}</CardTitle>
    <CardDescription>${esc(p.subtitle)}</CardDescription>
  </CardHeader>
  <CardContent>
    <TanStackGroupedBarDemo />
  </CardContent>
</Card>`,
    }),
    emitHtml: (p) => `<article class="us-card">
  <header class="us-card-head"><h3>${esc(p.title)}</h3><p class="us-muted us-xs">${esc(p.subtitle)}</p></header>
  <svg class="us-svg-chart" viewBox="0 0 360 150" role="img" aria-label="${esc(p.title)}">
    <rect x="24" y="88" width="24" height="54" rx="4" fill="var(--chart-1)" />
    <rect x="52" y="58" width="24" height="84" rx="4" fill="var(--chart-2)" />
    <rect x="116" y="74" width="24" height="68" rx="4" fill="var(--chart-1)" />
    <rect x="144" y="42" width="24" height="100" rx="4" fill="var(--chart-2)" />
    <rect x="208" y="64" width="24" height="78" rx="4" fill="var(--chart-1)" />
    <rect x="236" y="28" width="24" height="114" rx="4" fill="var(--chart-2)" />
    <rect x="300" y="50" width="24" height="92" rx="4" fill="var(--chart-1)" />
    <rect x="328" y="18" width="24" height="124" rx="4" fill="var(--chart-2)" />
  </svg>
</article>`,
  },

  // -------------------------------------------------------------------------
  // Data & Workspace Widgets
  // -------------------------------------------------------------------------
  {
    type: "data-table-card",
    kind: "widget",
    category: "data",
    title: "Data Table",
    description: "Sortable, filterable record table backed by semantic surface tokens.",
    defaultBentoSpan: span(8, 2, 6),
    defaultProps: {
      title: "Active Accounts",
      subtitle: "Recent workspaces synced via ctx.data",
      resource: "accounts",
      showSearch: true,
    },
    propSchema: z.object({
      title: z.string(),
      subtitle: z.string(),
      resource: z.string(),
      showSearch: z.boolean(),
    }),
    inspector: [
      { key: "title", label: "Title", control: "text" },
      { key: "subtitle", label: "Subtitle", control: "text" },
      { key: "resource", label: "Data Resource", control: "text" },
      { key: "showSearch", label: "Show Search Bar", control: "boolean" },
    ],
    registryDeps: ["ui-card", "ui-table", "ui-input", "ui-badge"],
    npmDeps: ["@tanstack/react-table"],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/card", names: ["Card", "CardContent", "CardDescription", "CardHeader", "CardTitle"] },
        { from: "@/components/ui/table", names: ["Table", "TableBody", "TableCell", "TableHead", "TableHeader", "TableRow"] },
        { from: "@/components/ui/badge", names: ["Badge"] },
      ],
      jsx: `<Card className="h-full">
  <CardHeader>
    <CardTitle>${esc(p.title)}</CardTitle>
    <CardDescription>${esc(p.subtitle)}</CardDescription>
  </CardHeader>
  <CardContent>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Workspace</TableHead>
          <TableHead>Plan</TableHead>
          <TableHead className="text-right">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">Rosewood Atelier</TableCell>
          <TableCell>Enterprise</TableCell>
          <TableCell className="text-right"><Badge variant="secondary">Active</Badge></TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">Eucordia Events</TableCell>
          <TableCell>Pro</TableCell>
          <TableCell className="text-right"><Badge variant="secondary">Active</Badge></TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </CardContent>
</Card>`,
    }),
    emitHtml: (p) => `<article class="us-card">
  <header class="us-card-head"><h3>${esc(p.title)}</h3><p class="us-muted us-xs">${esc(p.subtitle)}</p></header>
  <table class="us-table">
    <thead><tr><th>Workspace</th><th>Plan</th><th style="text-align:right">Status</th></tr></thead>
    <tbody>
      <tr><td>Rosewood Atelier</td><td>Enterprise</td><td style="text-align:right"><span class="us-badge">Active</span></td></tr>
      <tr><td>Eucordia Events</td><td>Pro</td><td style="text-align:right"><span class="us-badge">Active</span></td></tr>
    </tbody>
  </table>
</article>`,
  },
  {
    type: "activity-feed",
    kind: "widget",
    category: "workspace",
    title: "Activity Feed",
    description: "Chronological event stream for operational dashboards.",
    defaultBentoSpan: span(4, 2, 6),
    defaultProps: {
      title: "Recent Activity",
      subtitle: "Live audit trail",
      dense: false,
    },
    propSchema: z.object({ title: z.string(), subtitle: z.string(), dense: z.boolean() }),
    inspector: [
      { key: "title", label: "Title", control: "text" },
      { key: "subtitle", label: "Subtitle", control: "text" },
      { key: "dense", label: "Compact Rows", control: "boolean" },
    ],
    registryDeps: ["ui-card", "ui-badge"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/card", names: ["Card", "CardContent", "CardDescription", "CardHeader", "CardTitle"] },
      ],
      jsx: `<Card className="h-full">
  <CardHeader>
    <CardTitle>${esc(p.title)}</CardTitle>
    <CardDescription>${esc(p.subtitle)}</CardDescription>
  </CardHeader>
  <CardContent className="space-y-3 text-sm">
    <div className="flex items-center justify-between gap-2"><span>Published theme tokens v1.0</span><span className="text-xs text-muted-foreground">2m ago</span></div>
    <div className="flex items-center justify-between gap-2"><span>Synced 99 open-code registry items</span><span className="text-xs text-muted-foreground">14m ago</span></div>
    <div className="flex items-center justify-between gap-2"><span>Added TanStack Charts telemetry view</span><span className="text-xs text-muted-foreground">1h ago</span></div>
  </CardContent>
</Card>`,
    }),
    emitHtml: (p) => `<article class="us-card">
  <header class="us-card-head"><h3>${esc(p.title)}</h3><p class="us-muted us-xs">${esc(p.subtitle)}</p></header>
  <ul class="us-list">
    <li class="us-row-between"><span>Published theme tokens v1.0</span><span class="us-muted us-xs">2m ago</span></li>
    <li class="us-row-between"><span>Synced 99 registry items</span><span class="us-muted us-xs">14m ago</span></li>
    <li class="us-row-between"><span>Added TanStack Charts view</span><span class="us-muted us-xs">1h ago</span></li>
  </ul>
</article>`,
  },
  {
    type: "ai-chat-card",
    kind: "widget",
    category: "workspace",
    title: "AI Copilot Panel",
    description: "Model-agnostic chat panel wired to packages/shell ctx.chat transport.",
    defaultBentoSpan: span(4, 2, 6),
    defaultProps: {
      title: "Studio Assistant",
      placeholder: "Ask about your workspace data...",
      modelLabel: "ctx.chat",
    },
    propSchema: z.object({ title: z.string(), placeholder: z.string(), modelLabel: z.string() }),
    inspector: [
      { key: "title", label: "Title", control: "text" },
      { key: "placeholder", label: "Input Placeholder", control: "text" },
      { key: "modelLabel", label: "Transport Badge", control: "text" },
    ],
    registryDeps: ["ui-card", "ui-input", "ui-button", "ui-badge"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/card", names: ["Card", "CardContent", "CardFooter", "CardHeader", "CardTitle"] },
        { from: "@/components/ui/badge", names: ["Badge"] },
        { from: "@/components/ui/input", names: ["Input"] },
        { from: "@/components/ui/button", names: ["Button"] },
      ],
      jsx: `<Card className="flex h-full flex-col">
  <CardHeader className="flex flex-row items-center justify-between pb-3">
    <CardTitle className="text-sm">${esc(p.title)}</CardTitle>
    <Badge variant="outline">${esc(p.modelLabel)}</Badge>
  </CardHeader>
  <CardContent className="flex-1 space-y-2 text-sm">
    <div className="rounded-md bg-muted p-3 text-muted-foreground">Ready to inspect tables, charts, or generate views.</div>
  </CardContent>
  <CardFooter className="gap-2">
    <Input placeholder="${esc(p.placeholder)}" />
    <Button size="sm">Send</Button>
  </CardFooter>
</Card>`,
    }),
    emitHtml: (p) => `<article class="us-card">
  <div class="us-row-between"><strong>${esc(p.title)}</strong><span class="us-badge">${esc(p.modelLabel)}</span></div>
  <div class="us-note">Ready to inspect tables, charts, or generate views.</div>
  <div class="us-row-gap"><input class="us-input" placeholder="${esc(p.placeholder)}" /><button class="us-btn">Send</button></div>
</article>`,
  },

  // -------------------------------------------------------------------------
  // Forms
  // -------------------------------------------------------------------------
  {
    type: "form-card",
    kind: "widget",
    category: "forms",
    title: "Validated Form Card",
    description: "React Hook Form + Zod v4 form card backed by useZodForm.",
    defaultBentoSpan: span(6, 2, 6),
    defaultProps: {
      title: "Quick Capture",
      description: "Validated with Zod + auto-saved draft",
      submitLabel: "Save Record",
    },
    propSchema: z.object({ title: z.string(), description: z.string(), submitLabel: z.string() }),
    inspector: [
      { key: "title", label: "Title", control: "text" },
      { key: "description", label: "Description", control: "text" },
      { key: "submitLabel", label: "Submit Label", control: "text" },
    ],
    registryDeps: ["ui-card", "ui-input", "ui-button", "ui-field", "form-hooks"],
    npmDeps: ["react-hook-form", "@hookform/resolvers", "zod"],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/card", names: ["Card", "CardContent", "CardDescription", "CardFooter", "CardHeader", "CardTitle"] },
        { from: "@/components/ui/input", names: ["Input"] },
        { from: "@/components/ui/button", names: ["Button"] },
        { from: "@/components/ui/label", names: ["Label"] },
      ],
      jsx: `<Card className="h-full">
  <CardHeader>
    <CardTitle>${esc(p.title)}</CardTitle>
    <CardDescription>${esc(p.description)}</CardDescription>
  </CardHeader>
  <CardContent className="space-y-3">
    <div className="space-y-1.5"><Label>Name</Label><Input placeholder="Project name" /></div>
    <div className="space-y-1.5"><Label>Email</Label><Input type="email" placeholder="team@company.com" /></div>
  </CardContent>
  <CardFooter className="justify-end">
    <Button>${esc(p.submitLabel)}</Button>
  </CardFooter>
</Card>`,
    }),
    emitHtml: (p) => `<article class="us-card">
  <header class="us-card-head"><h3>${esc(p.title)}</h3><p class="us-muted us-xs">${esc(p.description)}</p></header>
  <form class="us-stack">
    <label class="us-field"><span>Name</span><input class="us-input" placeholder="Project name" /></label>
    <label class="us-field"><span>Email</span><input class="us-input" type="email" placeholder="team@company.com" /></label>
    <button type="submit" class="us-btn">${esc(p.submitLabel)}</button>
  </form>
</article>`,
  },

  // -------------------------------------------------------------------------
  // Marketing & Bento Feature Blocks (Secondary Use Case)
  // -------------------------------------------------------------------------
  {
    type: "bento-feature-card",
    kind: "marketing",
    category: "marketing",
    title: "Bento Feature Spotlight",
    description: "Editorial spotlight tile for bento grids and product overviews.",
    defaultBentoSpan: span(6, 1, 6),
    defaultProps: {
      eyebrow: "Design System",
      title: "One Theme Model Everywhere",
      body: "Parametric OKLCH colors, WCAG AA ink contrast, semantic radii, and live typography paired automatically across light and dark modes.",
      ctaLabel: "Explore Tokens",
    },
    propSchema: z.object({
      eyebrow: z.string(),
      title: z.string(),
      body: z.string(),
      ctaLabel: z.string(),
    }),
    inspector: [
      { key: "eyebrow", label: "Eyebrow Badge", control: "text" },
      { key: "title", label: "Heading", control: "text" },
      { key: "body", label: "Body Copy", control: "textarea" },
      { key: "ctaLabel", label: "Action Label", control: "text" },
    ],
    registryDeps: ["ui-card", "ui-badge", "ui-button"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/card", names: ["Card", "CardContent", "CardFooter", "CardHeader", "CardTitle"] },
        { from: "@/components/ui/badge", names: ["Badge"] },
        { from: "@/components/ui/button", names: ["Button"] },
      ],
      jsx: `<Card className="flex h-full flex-col justify-between">
  <CardHeader className="space-y-2">
    <Badge variant="secondary" className="w-fit">${esc(p.eyebrow)}</Badge>
    <CardTitle className="font-heading text-xl">${esc(p.title)}</CardTitle>
  </CardHeader>
  <CardContent>
    <p className="text-sm text-muted-foreground">${esc(p.body)}</p>
  </CardContent>
  <CardFooter>
    <Button size="sm" variant="outline">${esc(p.ctaLabel)}</Button>
  </CardFooter>
</Card>`,
    }),
    emitHtml: (p) => `<article class="us-card us-stack">
  <span class="us-badge">${esc(p.eyebrow)}</span>
  <h3 class="us-heading">${esc(p.title)}</h3>
  <p class="us-muted us-sm">${esc(p.body)}</p>
  <div><button class="us-btn us-btn-outline">${esc(p.ctaLabel)}</button></div>
</article>`,
  },
  {
    type: "hero-split",
    kind: "marketing",
    category: "marketing",
    title: "Hero Section",
    description: "App launch hero banner with headline, subcopy, and primary/secondary CTAs.",
    defaultBentoSpan: span(12, 2, 6),
    defaultProps: {
      eyebrow: "Introducing ui-studio v1",
      headline: "Design, compose, and ship real apps from one studio.",
      subcopy: "Drag-and-drop shells, multi-engine charts, validated forms, and marketing pages all backed by one parametric OKLCH theme.",
      primaryCta: "Launch Studio",
      secondaryCta: "Inspect Code",
    },
    propSchema: z.object({
      eyebrow: z.string(),
      headline: z.string(),
      subcopy: z.string(),
      primaryCta: z.string(),
      secondaryCta: z.string(),
    }),
    inspector: [
      { key: "eyebrow", label: "Eyebrow", control: "text" },
      { key: "headline", label: "Headline", control: "textarea" },
      { key: "subcopy", label: "Subcopy", control: "textarea" },
      { key: "primaryCta", label: "Primary CTA", control: "text" },
      { key: "secondaryCta", label: "Secondary CTA", control: "text" },
    ],
    registryDeps: ["ui-badge", "ui-button"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/badge", names: ["Badge"] },
        { from: "@/components/ui/button", names: ["Button"] },
      ],
      jsx: `<section className="flex flex-col items-start gap-4 rounded-xl border bg-card p-8 md:p-12">
  <Badge variant="secondary">${esc(p.eyebrow)}</Badge>
  <h1 className="max-w-2xl font-heading text-3xl font-semibold tracking-tight md:text-5xl">${esc(p.headline)}</h1>
  <p className="max-w-xl text-base text-muted-foreground">${esc(p.subcopy)}</p>
  <div className="flex flex-wrap gap-3 pt-2">
    <Button>${esc(p.primaryCta)}</Button>
    <Button variant="outline">${esc(p.secondaryCta)}</Button>
  </div>
</section>`,
    }),
    emitHtml: (p) => `<section class="us-card us-hero">
  <span class="us-badge">${esc(p.eyebrow)}</span>
  <h1 class="us-hero-title">${esc(p.headline)}</h1>
  <p class="us-muted">${esc(p.subcopy)}</p>
  <div class="us-row-gap"><button class="us-btn">${esc(p.primaryCta)}</button><button class="us-btn us-btn-outline">${esc(p.secondaryCta)}</button></div>
</section>`,
  },
  {
    type: "pricing-tiers",
    kind: "marketing",
    category: "marketing",
    title: "Pricing Tiers",
    description: "Clean 3-tier pricing section styled with semantic accent & surface tokens.",
    defaultBentoSpan: span(12, 2, 6),
    defaultProps: {
      heading: "Simple, transparent pricing",
      subheading: "Own your code from day one.",
      highlightTier: "Studio",
    },
    propSchema: z.object({ heading: z.string(), subheading: z.string(), highlightTier: z.string() }),
    inspector: [
      { key: "heading", label: "Heading", control: "text" },
      { key: "subheading", label: "Subheading", control: "text" },
      { key: "highlightTier", label: "Highlighted Tier", control: "text" },
    ],
    registryDeps: ["ui-card", "ui-badge", "ui-button"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/card", names: ["Card", "CardContent", "CardFooter", "CardHeader", "CardTitle"] },
        { from: "@/components/ui/badge", names: ["Badge"] },
        { from: "@/components/ui/button", names: ["Button"] },
      ],
      jsx: `<section className="space-y-6">
  <div className="space-y-1">
    <h2 className="font-heading text-2xl font-semibold">${esc(p.heading)}</h2>
    <p className="text-sm text-muted-foreground">${esc(p.subheading)}</p>
  </div>
  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
    {[
      { name: "Starter", price: "$0", note: "Open-source core + theme tokens" },
      { name: "${esc(p.highlightTier)}", price: "$29", note: "Full builders, charts & registry", featured: true },
      { name: "Enterprise", price: "Custom", note: "Dedicated design systems & SSO" },
    ].map((tier) => (
      <Card key={tier.name} className={tier.featured ? "border-primary" : ""}>
        <CardHeader>
          <div className="flex items-center justify-between"><CardTitle>{tier.name}</CardTitle>{tier.featured ? <Badge>Popular</Badge> : null}</div>
          <div className="text-3xl font-semibold">{tier.price}</div>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">{tier.note}</CardContent>
        <CardFooter><Button className="w-full" variant={tier.featured ? "default" : "outline"}>Choose {tier.name}</Button></CardFooter>
      </Card>
    ))}
  </div>
</section>`,
    }),
    emitHtml: (p) => `<section class="us-stack">
  <div><h2 class="us-heading">${esc(p.heading)}</h2><p class="us-muted us-sm">${esc(p.subheading)}</p></div>
  <div class="us-grid-3">
    <article class="us-card"><h4>Starter</h4><div class="us-kpi">$0</div><p class="us-muted us-xs">Open-source core</p></article>
    <article class="us-card us-card-accent"><h4>${esc(p.highlightTier)}</h4><div class="us-kpi">$29</div><p class="us-muted us-xs">Full builders &amp; charts</p></article>
    <article class="us-card"><h4>Enterprise</h4><div class="us-kpi">Custom</div><p class="us-muted us-xs">Dedicated design systems</p></article>
  </div>
</section>`,
  },
  {
    type: "cta-banner",
    kind: "marketing",
    category: "marketing",
    title: "CTA Banner",
    description: "Focused conversion band for app & marketing pages.",
    defaultBentoSpan: span(12, 1, 6),
    defaultProps: {
      title: "Ready to ship your next app?",
      description: "Export clean React TSX, static HTML+CSS, or an AppManifest in one click.",
      ctaLabel: "Export Project",
    },
    propSchema: z.object({ title: z.string(), description: z.string(), ctaLabel: z.string() }),
    inspector: [
      { key: "title", label: "Headline", control: "text" },
      { key: "description", label: "Description", control: "text" },
      { key: "ctaLabel", label: "Button Label", control: "text" },
    ],
    registryDeps: ["ui-button"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [{ from: "@/components/ui/button", names: ["Button"] }],
      jsx: `<section className="flex flex-col items-start justify-between gap-4 rounded-xl border bg-card p-6 md:flex-row md:items-center">
  <div>
    <h3 className="font-heading text-lg font-semibold">${esc(p.title)}</h3>
    <p className="text-sm text-muted-foreground">${esc(p.description)}</p>
  </div>
  <Button>${esc(p.ctaLabel)}</Button>
</section>`,
    }),
    emitHtml: (p) => `<section class="us-card us-row-between">
  <div><h3 class="us-heading">${esc(p.title)}</h3><p class="us-muted us-sm">${esc(p.description)}</p></div>
  <button class="us-btn">${esc(p.ctaLabel)}</button>
</section>`,
  },

  // -------------------------------------------------------------------------
  // Generic Catalog Part Bridge (wires all Studio components, charts, forms & apps)
  // -------------------------------------------------------------------------
  {
    type: "catalog-part",
    kind: "widget",
    category: "workspace",
    title: "Studio Part",
    description: "Any live Studio component, chart, form, or app module.",
    defaultBentoSpan: span(6, 2, 6),
    defaultProps: {
      partId: "",
      demoFile: "",
      shellName: "",
      title: "Studio Part",
      subtitle: "",
      group: "components",
      registryItem: "",
      showFrame: true,
    },
    propSchema: z.object({
      partId: z.string(),
      demoFile: z.string(),
      shellName: z.string(),
      title: z.string(),
      subtitle: z.string(),
      group: z.string(),
      registryItem: z.string(),
      showFrame: z.boolean(),
    }),
    inspector: [
      { key: "title", label: "Title", control: "text" },
      { key: "subtitle", label: "Subtitle", control: "text" },
      { key: "showFrame", label: "Card Frame", control: "boolean" },
    ],
    registryDeps: ["ui-card"],
    npmDeps: [],
    emitJsx: (p) => {
      const title = str(p.title, "Studio Part")
      const subtitle = str(p.subtitle)
      const partId = str(p.partId, "component")
      const registryItem = str(p.registryItem)
      const showFrame = bool(p.showFrame, true)
      const safeName = title.replace(/[^a-zA-Z0-9]+/g, "") || "StudioPart"
      const importFrom = registryItem
        ? `@/components/registry/${registryItem}`
        : `@/components/studio/${partId.replace(/[^a-zA-Z0-9/-]+/g, "-")}`
      if (!showFrame) {
        return {
          imports: [{ from: importFrom, names: [safeName] }],
          jsx: `<${safeName} />`,
        }
      }
      return {
        imports: [
          { from: "@/components/ui/card", names: ["Card", "CardContent", "CardDescription", "CardHeader", "CardTitle"] },
          { from: importFrom, names: [safeName] },
        ],
        jsx: `<Card className="h-full">
  <CardHeader className="pb-2">
    <CardTitle className="text-base">${esc(title)}</CardTitle>${subtitle ? `\n    <CardDescription className="text-xs">${esc(subtitle)}</CardDescription>` : ""}
  </CardHeader>
  <CardContent>
    <${safeName} />
  </CardContent>
</Card>`,
      }
    },
    emitHtml: (p) => {
      const title = str(p.title, "Studio Part")
      const subtitle = str(p.subtitle)
      return `<article class="us-card">
  <header class="us-card-head"><h3>${esc(title)}</h3>${subtitle ? `<p class="us-muted us-xs">${esc(subtitle)}</p>` : ""}</header>
  <div class="us-note">${esc(title)} module</div>
</article>`
    },
  },
  {
    type: "ascii-surface",
    kind: "widget",
    category: "content",
    title: "ASCII Art & Telemetry",
    description: "Animated ASCII scene, chart, widget, logo, or display banner powered by @navin_hill/ascii.",
    defaultBentoSpan: span(6, 2, 6),
    defaultProps: {
      mode: "piece",
      piece: "tokyo-rain",
      bannerText: "NAVIN",
      bannerFont: "bold",
      colorMode: "native",
      playing: true,
      title: "",
    },
    propSchema: z.object({
      mode: z.enum(["piece", "banner"]),
      piece: z.string(),
      bannerText: z.string(),
      bannerFont: z.enum(["block", "slim", "tall", "bold", "round", "wide", "mixed", "italic"]),
      colorMode: z.enum(["native", "theme-ink", "theme-palette"]),
      playing: z.boolean(),
      title: z.string(),
    }),
    inspector: [
      {
        key: "mode",
        label: "Mode",
        control: "select",
        options: [
          { value: "piece", label: "Library Piece" },
          { value: "banner", label: "Display Banner" },
        ],
      },
      {
        key: "piece",
        label: "Piece",
        control: "select",
        options: [
          { value: "tokyo-rain", label: "Tokyo Rain" },
          { value: "ocean-sunset", label: "Ocean Sunset" },
          { value: "winter-night", label: "Winter Night" },
          { value: "fuji", label: "Mount Fuji" },
          { value: "sparkline", label: "Sparkline" },
          { value: "bar-chart", label: "Bar Chart" },
          { value: "heatmap", label: "Heatmap" },
          { value: "cpu-meters", label: "CPU Meters" },
          { value: "git-graph", label: "Git Graph" },
          { value: "analog-clock", label: "Analog Clock" },
          { value: "gauge", label: "Gauge" },
          { value: "split-flap", label: "Split Flap" },
          { value: "donut", label: "Donut" },
          { value: "black-hole", label: "Black Hole" },
          { value: "matrix-rain", label: "Matrix Rain" },
        ],
      },
      { key: "bannerText", label: "Banner Text", control: "text" },
      {
        key: "bannerFont",
        label: "Banner Font",
        control: "select",
        options: [
          { value: "bold", label: "Bold" },
          { value: "block", label: "Block" },
          { value: "tall", label: "Tall" },
          { value: "slim", label: "Slim" },
          { value: "round", label: "Round" },
          { value: "wide", label: "Wide" },
          { value: "mixed", label: "Mixed" },
          { value: "italic", label: "Italic" },
        ],
      },
      {
        key: "colorMode",
        label: "Color Mode",
        control: "select",
        options: [
          { value: "native", label: "Native Palette" },
          { value: "theme-ink", label: "Theme Ink" },
          { value: "theme-palette", label: "Theme Palette" },
        ],
      },
      { key: "playing", label: "Animate", control: "boolean" },
      { key: "title", label: "Optional Title", control: "text" },
    ],
    registryDeps: ["ascii-react"],
    npmDeps: ["@navin_hill/ascii"],
    emitJsx: (p) => {
      const mode = str(p.mode, "piece")
      const colorMode = str(p.colorMode, "native")
      const pausedAttr = bool(p.playing, true) ? "" : " paused"
      const colorAttr = colorMode === "native" ? "" : ` colorMode="${esc(colorMode)}"`
      const title = str(p.title)
      if (mode === "banner") {
        return {
          imports: [
            { from: "@navin_hill/ascii/react", names: ["Banner"] },
            { from: "@/components/ui/card", names: ["Card", "CardContent"] },
          ],
          jsx: `<Card className="h-full overflow-hidden">
  <CardContent className="flex h-full flex-col items-center justify-center p-4">${title ? `\n    <div className="mb-2 self-start text-xs font-medium text-muted-foreground">${esc(title)}</div>` : ""}
    <Banner text="${esc(str(p.bannerText, "NAVIN"))}" font="${esc(str(p.bannerFont, "bold"))}"${colorAttr}${pausedAttr} className="w-full" />
  </CardContent>
</Card>`,
        }
      }
      return {
        imports: [
          { from: "@navin_hill/ascii/react", names: ["Ascii"] },
          { from: "@/components/ui/card", names: ["Card", "CardContent"] },
        ],
        jsx: `<Card className="h-full overflow-hidden">
  <CardContent className="flex h-full flex-col items-center justify-center p-4">${title ? `\n    <div className="mb-2 self-start text-xs font-medium text-muted-foreground">${esc(title)}</div>` : ""}
    <Ascii piece="${esc(str(p.piece, "tokyo-rain"))}"${colorAttr}${pausedAttr} className="w-full" />
  </CardContent>
</Card>`,
      }
    },
    emitHtml: (p) => {
      const mode = str(p.mode, "piece")
      if (mode === "banner") {
        return `<article class="us-card"><ascii-banner text="${esc(str(p.bannerText, "NAVIN"))}" font="${esc(str(p.bannerFont, "bold"))}"></ascii-banner></article>`
      }
      return `<article class="us-card"><ascii-art name="${esc(str(p.piece, "tokyo-rain"))}"></ascii-art></article>`
    },
  },
  ...PRIMITIVE_BLOCK_DEFINITIONS,
]

export const BLOCK_MAP: ReadonlyMap<string, BlockDefinition<Record<string, unknown>>> = new Map(
  BLOCK_DEFINITIONS.map((def) => [def.type, def]),
)

export function getBlockDefinition(type: string): BlockDefinition<Record<string, unknown>> | undefined {
  return BLOCK_MAP.get(type)
}

export function getBlockRole(type: string): PlacementRole {
  return BLOCK_MAP.get(type)?.role ?? "block"
}

export function isChromeBlock(type: string): boolean {
  return getBlockRole(type) === "chrome"
}

/** Returns all triggerable slots for any node (single-click controls, cards, or multi-item nav/tab bars). */
export function getTriggerSlots(node: BuilderNode): Array<{ slot: string; label: string }> {
  if (node.kind !== "widget" && node.kind !== "marketing") return []
  const def = BLOCK_MAP.get(node.blockType)
  if (node.blockType === "nav-rail" || node.blockType === "bottom-nav" || node.blockType === "floating-toolbar" || node.blockType === "ui-tabs") {
    const items = Array.isArray(node.props.items) ? (node.props.items as NavSlotItem[]) : []
    return items.map((item, idx) => ({
      slot: `item:${idx}`,
      label: item.label?.trim() || `Item ${idx + 1}`,
    }))
  }
  if (def?.triggerSlots?.length) return def.triggerSlots
  return [{ slot: "click", label: "On Click" }]
}

export function getBlocksByCategory(category: BlockCategory) {
  return BLOCK_DEFINITIONS.filter((def) => def.category === category)
}

export function normalizePropsForBlock(type: string, input: Record<string, unknown>): Record<string, unknown> {
  const def = BLOCK_MAP.get(type)
  if (!def) return input
  return { ...def.defaultProps, ...input }
}

export const BLOCK_CATEGORY_LABELS: Record<BlockCategory, string> = {
  controls: "Controls",
  navigation: "Navigation & Chrome",
  content: "Content",
  inputs: "Inputs",
  "app-metrics": "App Metrics",
  charts: "Charts",
  data: "Tables & Data",
  forms: "Forms",
  workspace: "Workspace",
  marketing: "Marketing & Bento",
}

export function defaultBentoTileVariant(type: string): "card" | "elevated" | "outline" | "accent" | "flush" {
  return type === "cta-banner" ? "accent" : "card"
}

export function describeBlock(type: string): string {
  const def = BLOCK_MAP.get(type)
  return def ? `${def.title} · ${str(def.category)}` : type
}

export type { NavSlotItem }
