import { Component, lazy, Suspense, useEffect, useState, type ComponentType, type ReactNode } from "react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/bases/base/ui/card"
import { Input } from "@/registry/bases/base/ui/input"
import { Label } from "@/registry/bases/base/ui/label"
import { Progress } from "@/registry/bases/base/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/bases/base/ui/table"

import { getCachedDemoComponent, loadDemoComponent } from "../showcase/modules"
import { getShell } from "../showcase/shells"
import { defaultShellConfig, ShellConfigProvider } from "../showcase/shells/shell-config"

const EvilRechartsArea = lazy(() =>
  import("../showcase/charts/evilcharts-recharts").then((m) => ({ default: m.EvilRechartsAreaDemo })),
)
const EvilEChartsArea = lazy(() =>
  import("../showcase/charts/evilcharts-echarts").then((m) => ({ default: m.EvilEChartsAreaDemo })),
)
const TanStackGroupedBar = lazy(() =>
  import("../showcase/charts/tanstack-charts").then((m) => ({ default: m.TanStackGroupedBarDemo })),
)
const TanStackArea = lazy(() =>
  import("../showcase/charts/tanstack-charts").then((m) => ({ default: m.TanStackAreaDemo })),
)
const TanStackHorizontalBar = lazy(() =>
  import("../showcase/charts/tanstack-charts").then((m) => ({ default: m.TanStackHorizontalBarDemo })),
)
const TanStackHistogram = lazy(() =>
  import("../showcase/charts/tanstack-charts").then((m) => ({ default: m.TanStackHistogramDemo })),
)

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback)
const num = (v: unknown, fallback = 0) => (typeof v === "number" && Number.isFinite(v) ? v : fallback)
const bool = (v: unknown, fallback = false) => (typeof v === "boolean" ? v : fallback)

function ChartFallback() {
  return <div className="bg-muted/40 h-[240px] w-full animate-pulse rounded-md" />
}

class PartErrorBoundary extends Component<{ title: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="text-muted-foreground flex h-full min-h-24 items-center justify-center p-4 text-xs">
          Unable to preview {this.props.title}
        </div>
      )
    }
    return this.props.children
  }
}

function CatalogPartRenderer({
  demoFile,
  shellName,
  partId,
  title,
  subtitle,
  showFrame,
}: {
  demoFile: string
  shellName: string
  partId: string
  title: string
  subtitle: string
  showFrame: boolean
}) {
  const [Loaded, setLoaded] = useState<ComponentType | null>(() =>
    demoFile ? (getCachedDemoComponent(demoFile) ?? null) : null,
  )
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!demoFile) {
      setLoaded(null)
      setError(false)
      return
    }
    const syncCached = getCachedDemoComponent(demoFile)
    if (syncCached) {
      setLoaded(() => syncCached)
      setError(false)
      return
    }
    let alive = true
    setError(false)
    loadDemoComponent(demoFile)
      .then((comp) => {
        if (alive) setLoaded(() => comp)
      })
      .catch(() => {
        if (alive) setError(true)
      })
    return () => {
      alive = false
    }
  }, [demoFile])

  const isSidebarPart = partId.includes("sidebar")
  const ShellComponent = shellName ? getShell(shellName) : undefined

  const inner = ShellComponent ? (
    <ShellConfigProvider config={defaultShellConfig(shellName)}>
      <div className="w-full overflow-hidden rounded-[var(--ui-radius-panel)]">
        <Suspense fallback={<div className="bg-muted/30 h-48 w-full animate-pulse rounded-md" />}>
          <ShellComponent />
        </Suspense>
      </div>
    </ShellConfigProvider>
  ) : error ? (
    <div className="text-muted-foreground flex min-h-24 items-center justify-center text-xs">
      Preview unavailable for {title}
    </div>
  ) : Loaded ? (
    <div
      data-preview-frame={isSidebarPart ? "viewport" : undefined}
      style={isSidebarPart && !showFrame ? { height: "100%" } : undefined}
      className={
        isSidebarPart
          ? "h-full w-full"
          : partId.startsWith("charts/")
            ? "h-full w-full [&>*]:w-full"
            : "flex min-h-full w-full items-center justify-center p-2"
      }
    >
      <Loaded />
    </div>
  ) : (
    <div className="bg-muted/35 h-32 w-full animate-pulse rounded-md" />
  )

  if (!showFrame) {
    return (
      <PartErrorBoundary title={title}>
        <div className="h-full w-full overflow-hidden">{inner}</div>
      </PartErrorBoundary>
    )
  }

  return (
    <PartErrorBoundary title={title}>
      <Card className="flex h-full flex-col overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {subtitle ? <CardDescription className="text-xs">{subtitle}</CardDescription> : null}
        </CardHeader>
        <CardContent className="min-h-0 flex-1 overflow-auto pt-1">{inner}</CardContent>
      </Card>
    </PartErrorBoundary>
  )
}

/**
 * Live canvas renderer mapping each Builder block type onto real, theme-reactive
 * catalog primitives (Base UI, EvilCharts Recharts/ECharts, TanStack Charts, Forms).
 */
export function BlockRenderer({
  blockType,
  props,
}: {
  blockType: string
  props: Record<string, unknown>
}) {
  switch (blockType) {
    case "kpi-card": {
      const positive = bool(props.positive, true)
      return (
        <Card className="flex h-full flex-col justify-between">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-muted-foreground text-xs font-medium">{str(props.label, "Metric")}</CardTitle>
            <Badge variant={positive ? "secondary" : "destructive"}>{str(props.delta, "+0%")}</Badge>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="font-heading text-2xl font-semibold tracking-tight">{str(props.value, "0")}</div>
            <p className="text-muted-foreground mt-1 text-xs">{str(props.note)}</p>
          </CardContent>
        </Card>
      )
    }

    case "stat-progress": {
      const pct = Math.max(0, Math.min(100, num(props.percent, 75)))
      return (
        <Card className="flex h-full flex-col justify-between">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium">{str(props.title, "Progress")}</CardTitle>
              <span className="text-muted-foreground font-mono text-xs">{pct}%</span>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 pt-0">
            <Progress value={pct} />
            <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
              <span>{str(props.current)}</span>
              <span>{str(props.hint)}</span>
            </div>
          </CardContent>
        </Card>
      )
    }

    case "chart-evil-area": {
      const useECharts = props.engine === "echarts"
      return (
        <Card className="flex h-full flex-col">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">{str(props.title, "Traffic")}</CardTitle>
                <CardDescription className="text-xs">{str(props.subtitle)}</CardDescription>
              </div>
              <Badge variant="outline">{useECharts ? "ECharts" : "Recharts"}</Badge>
            </div>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-hidden pt-0">
            <Suspense fallback={<ChartFallback />}>
              {useECharts ? <EvilEChartsArea /> : <EvilRechartsArea />}
            </Suspense>
          </CardContent>
        </Card>
      )
    }

    case "chart-tanstack-series": {
      const variant = str(props.variant, "grouped-bar")
      return (
        <Card className="flex h-full flex-col">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">{str(props.title, "TanStack Chart")}</CardTitle>
                <CardDescription className="text-xs">{str(props.subtitle)}</CardDescription>
              </div>
              <Badge variant="outline">TanStack</Badge>
            </div>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-hidden pt-0">
            <Suspense fallback={<ChartFallback />}>
              {variant === "area" ? (
                <TanStackArea />
              ) : variant === "horizontal-bar" ? (
                <TanStackHorizontalBar />
              ) : variant === "histogram" ? (
                <TanStackHistogram />
              ) : (
                <TanStackGroupedBar />
              )}
            </Suspense>
          </CardContent>
        </Card>
      )
    }

    case "data-table-card": {
      const showSearch = bool(props.showSearch, true)
      return (
        <Card className="flex h-full flex-col">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-3">
            <div>
              <CardTitle className="text-base">{str(props.title, "Records")}</CardTitle>
              <CardDescription className="text-xs">{str(props.subtitle)}</CardDescription>
            </div>
            {showSearch ? <Input placeholder={`Filter ${str(props.resource, "records")}...`} className="h-8 w-44" readOnly /> : null}
          </CardHeader>
          <CardContent className="flex-1 overflow-x-auto pt-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Workspace</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  ["Rosewood Atelier", "Enterprise", "Active"],
                  ["Eucordia Events", "Pro", "Active"],
                  ["Studio Admin", "Internal", "Synced"],
                ].map(([name, plan, status]) => (
                  <TableRow key={name}>
                    <TableCell className="font-medium">{name}</TableCell>
                    <TableCell className="text-muted-foreground">{plan}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="secondary">{status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )
    }

    case "activity-feed": {
      const dense = bool(props.dense, false)
      return (
        <Card className="flex h-full flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{str(props.title, "Recent Activity")}</CardTitle>
            <CardDescription className="text-xs">{str(props.subtitle)}</CardDescription>
          </CardHeader>
          <CardContent className={"flex flex-1 flex-col pt-0 " + (dense ? "gap-2 text-xs" : "gap-3 text-sm")}>
            {[
              ["Published theme tokens v1.0", "2m ago"],
              ["Synced 99 open-code registry items", "14m ago"],
              ["Added TanStack Charts telemetry view", "1h ago"],
              ["Updated WCAG AA contrast audit", "3h ago"],
            ].map(([msg, time]) => (
              <div key={msg} className="border-border/60 flex items-center justify-between gap-2 border-b pb-2 last:border-b-0 last:pb-0">
                <span className="truncate">{msg}</span>
                <span className="text-muted-foreground shrink-0 text-xs">{time}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )
    }

    case "ai-chat-card": {
      return (
        <Card className="flex h-full min-w-0 flex-col overflow-hidden">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">{str(props.title, "Studio Assistant")}</CardTitle>
            <Badge variant="outline" className="shrink-0">{str(props.modelLabel, "ctx.chat")}</Badge>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-2 pt-0 text-xs">
            <div className="bg-muted text-muted-foreground rounded-md p-2.5">
              Connected to host capability <code className="font-mono">ctx.chat</code>. Ask to summarize KPIs or draft a new screen.
            </div>
            <div className="bg-primary/10 text-foreground self-end rounded-md p-2.5">
              Show Q4 ARR breakdown by tier
            </div>
          </CardContent>
          <CardFooter className="gap-2 pt-2">
            <Input placeholder={str(props.placeholder, "Ask anything...")} className="h-8 text-xs" readOnly />
            <Button size="sm" type="button">Send</Button>
          </CardFooter>
        </Card>
      )
    }

    case "form-card": {
      return (
        <Card className="flex h-full flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{str(props.title, "Quick Capture")}</CardTitle>
            <CardDescription className="text-xs">{str(props.description)}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-0">
            <div className="flex flex-col gap-1">
              <Label className="text-xs">Name</Label>
              <Input placeholder="Workspace name" className="h-8 text-xs" readOnly />
            </div>
            <div className="flex flex-col gap-1">
              <Label className="text-xs">Email</Label>
              <Input type="email" placeholder="team@company.com" className="h-8 text-xs" readOnly />
            </div>
          </CardContent>
          <CardFooter className="justify-end pt-2">
            <Button size="sm" type="button">{str(props.submitLabel, "Save")}</Button>
          </CardFooter>
        </Card>
      )
    }

    case "bento-feature-card": {
      return (
        <Card className="flex h-full flex-col justify-between">
          <CardHeader className="space-y-2 pb-2">
            <Badge variant="secondary" className="w-fit">{str(props.eyebrow, "Feature")}</Badge>
            <CardTitle className="font-heading text-lg leading-snug">{str(props.title)}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-muted-foreground text-sm leading-relaxed">{str(props.body)}</p>
          </CardContent>
          <CardFooter className="pt-2">
            <Button size="sm" variant="outline" type="button">{str(props.ctaLabel, "Learn more")}</Button>
          </CardFooter>
        </Card>
      )
    }

    case "hero-split": {
      return (
        <section className="border-border bg-card flex h-full flex-col items-start justify-center gap-4 rounded-[var(--ui-radius-panel)] border p-8">
          <Badge variant="secondary">{str(props.eyebrow)}</Badge>
          <h2 className="font-heading max-w-2xl text-3xl font-semibold tracking-tight">{str(props.headline)}</h2>
          <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">{str(props.subcopy)}</p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button type="button">{str(props.primaryCta, "Get Started")}</Button>
            <Button variant="outline" type="button">{str(props.secondaryCta, "Learn More")}</Button>
          </div>
        </section>
      )
    }

    case "pricing-tiers": {
      const highlight = str(props.highlightTier, "Studio")
      return (
        <section className="flex flex-col gap-4">
          <div>
            <h3 className="font-heading text-xl font-semibold">{str(props.heading)}</h3>
            <p className="text-muted-foreground text-xs">{str(props.subheading)}</p>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              { name: "Starter", price: "$0", desc: "Core primitives + theme CSS", featured: false },
              { name: highlight, price: "$29", desc: "Full builders, charts & registry", featured: true },
              { name: "Enterprise", price: "Custom", desc: "Dedicated design systems & SSO", featured: false },
            ].map((tier) => (
              <Card key={tier.name} className={tier.featured ? "border-primary" : ""}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm">{tier.name}</CardTitle>
                    {tier.featured ? <Badge>Popular</Badge> : null}
                  </div>
                  <div className="font-heading text-2xl font-semibold">{tier.price}</div>
                </CardHeader>
                <CardContent className="text-muted-foreground pt-0 text-xs">{tier.desc}</CardContent>
                <CardFooter className="pt-2">
                  <Button size="sm" variant={tier.featured ? "default" : "outline"} className="w-full" type="button">
                    Choose {tier.name}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )
    }

    case "cta-banner": {
      return (
        <section className="border-border bg-card flex h-full flex-col items-start justify-between gap-4 rounded-[var(--ui-radius-panel)] border p-6 md:flex-row md:items-center">
          <div>
            <h3 className="font-heading text-lg font-semibold">{str(props.title)}</h3>
            <p className="text-muted-foreground text-sm">{str(props.description)}</p>
          </div>
          <Button type="button">{str(props.ctaLabel, "Continue")}</Button>
        </section>
      )
    }

    case "catalog-part": {
      return (
        <CatalogPartRenderer
          demoFile={str(props.demoFile)}
          shellName={str(props.shellName)}
          partId={str(props.partId)}
          title={str(props.title, "Studio Part")}
          subtitle={str(props.subtitle)}
          showFrame={bool(props.showFrame, true)}
        />
      )
    }

    default:
      return (
        <Card className="flex h-full items-center justify-center p-4">
          <span className="text-muted-foreground text-xs">Unknown block: {blockType}</span>
        </Card>
      )
  }
}
