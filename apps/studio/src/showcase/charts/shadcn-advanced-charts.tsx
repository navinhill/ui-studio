import { useEffect, useMemo, useState } from "react"
import { Pause, Play, RotateCcw } from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  Treemap,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"

const CHART_VARS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const

function ChartCard({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string
  subtitle?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex w-full flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 text-card-foreground">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-sm font-semibold">{title}</h3>
          {subtitle ? <p className="text-muted-foreground text-xs">{subtitle}</p> : null}
        </div>
        {actions}
      </div>
      {children}
    </div>
  )
}

// 1. Vector Field
export function ShadcnVectorFieldDemo() {
  const [hovered, setHovered] = useState<number | null>(null)
  const vectors = useMemo(() => {
    const pts: { id: number; x: number; y: number; angle: number; mag: number }[] = []
    let id = 0
    for (let gy = 0; gy < 7; gy++) {
      for (let gx = 0; gx < 11; gx++) {
        const nx = (gx - 5) / 5
        const ny = (gy - 3) / 3
        const vx = -ny + Math.cos(nx * 2.2) * 0.45
        const vy = nx * 0.7 + Math.sin(ny * 2.4) * 0.45
        const mag = Math.min(1, Math.hypot(vx, vy) / 1.4)
        const angle = (Math.atan2(vy, vx) * 180) / Math.PI
        pts.push({ id: id++, x: 40 + gx * 44, y: 32 + gy * 36, angle, mag })
      }
    }
    return pts
  }, [])

  return (
    <ChartCard
      title="Vector Field"
      subtitle={hovered !== null ? `Vector #${hovered + 1} · magnitude ${(vectors[hovered]!.mag * 100).toFixed(0)}%` : "Hover any flow arrow to inspect direction & magnitude"}
    >
      <svg viewBox="0 0 520 280" className="h-[260px] w-full">
        {vectors.map((v) => {
          const len = 10 + v.mag * 18
          const color = v.mag > 0.68 ? CHART_VARS[0] : v.mag > 0.4 ? CHART_VARS[1] : CHART_VARS[2]
          const active = hovered === v.id
          return (
            <g
              key={v.id}
              transform={`translate(${v.x}, ${v.y}) rotate(${v.angle})`}
              onMouseEnter={() => setHovered(v.id)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer transition-opacity"
              opacity={hovered === null || active ? 1 : 0.45}
            >
              <line x1={-len / 2} y1={0} x2={len / 2} y2={0} stroke={color} strokeWidth={active ? 2.8 : 1.8} strokeLinecap="round" />
              <path d={`M ${len / 2 - 4} -3.5 L ${len / 2 + 1} 0 L ${len / 2 - 4} 3.5`} fill="none" stroke={color} strokeWidth={active ? 2.4 : 1.6} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )
        })}
      </svg>
    </ChartCard>
  )
}

// 2. Radial
export function ShadcnRadialDemo() {
  const data = [
    { name: "Latency", value: 92, fill: CHART_VARS[0] },
    { name: "Uptime", value: 99, fill: CHART_VARS[1] },
    { name: "Coverage", value: 84, fill: CHART_VARS[2] },
    { name: "Cache Hit", value: 78, fill: CHART_VARS[3] },
  ]
  return (
    <ChartCard title="Radial Progress Rings" subtitle="Multi-ring SLA telemetry bound to theme chart slots">
      <div className="h-[270px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart innerRadius="28%" outerRadius="96%" data={data} startAngle={90} endAngle={-210}>
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="value" cornerRadius={8} background={{ fill: "var(--muted)" }} />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "var(--ui-radius-panel)" }} />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

// 3. Density
export function ShadcnDensityDemo() {
  const curve = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => {
      const x = i * 2.5
      const a = Math.exp(-0.5 * ((x - 36) / 13) ** 2) * 0.9 + Math.exp(-0.5 * ((x - 74) / 10) ** 2) * 0.35
      const b = Math.exp(-0.5 * ((x - 62) / 16) ** 2) * 0.85
      return { x: Math.round(x), baseline: Number(a.toFixed(3)), variant: Number(b.toFixed(3)) }
    })
  }, [])
  return (
    <ChartCard title="Kernel Density Estimate" subtitle="Bimodal response distribution comparison">
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={curve}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="x" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "var(--ui-radius-panel)" }} />
            <Area type="monotone" dataKey="baseline" stroke={CHART_VARS[0]} fill={CHART_VARS[0]} fillOpacity={0.28} strokeWidth={2} />
            <Area type="monotone" dataKey="variant" stroke={CHART_VARS[1]} fill={CHART_VARS[1]} fillOpacity={0.28} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

// 4. Hexbin
export function ShadcnHexbinDemo() {
  const [selected, setSelected] = useState<{ q: number; r: number; val: number } | null>(null)
  const cells = useMemo(() => {
    const out: { q: number; r: number; cx: number; cy: number; val: number }[] = []
    const size = 18
    for (let r = 0; r < 6; r++) {
      for (let q = 0; q < 12; q++) {
        const cx = 36 + q * size * 1.82 + (r % 2) * (size * 0.91)
        const cy = 36 + r * size * 1.56
        const dist1 = Math.hypot(q - 3.2, r - 2.4)
        const dist2 = Math.hypot(q - 8.4, r - 3.1)
        const val = Math.max(1, Math.round(100 * (Math.exp(-dist1 * dist1 / 5) + 0.85 * Math.exp(-dist2 * dist2 / 6))))
        out.push({ q, r, cx, cy, val })
      }
    }
    return out
  }, [])
  const hexPoints = (cx: number, cy: number, r: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 6
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
    }).join(" ")

  return (
    <ChartCard
      title="Hexbin Density Grid"
      subtitle={selected ? `Bin (${selected.q}, ${selected.r}) · ${selected.val} events` : "Spatial hexagonal binning with hover readout"}
    >
      <svg viewBox="0 0 460 220" className="h-[240px] w-full">
        {cells.map((c) => {
          const op = Math.min(1, 0.14 + (c.val / 110) * 0.86)
          return (
            <polygon
              key={`${c.q}-${c.r}`}
              points={hexPoints(c.cx, c.cy, 15.5)}
              fill={CHART_VARS[0]}
              fillOpacity={op}
              stroke="var(--background)"
              strokeWidth={1.6}
              onMouseEnter={() => setSelected(c)}
              onMouseLeave={() => setSelected(null)}
              className="cursor-pointer transition-transform hover:opacity-100"
            />
          )
        })}
      </svg>
    </ChartCard>
  )
}

// 5. Diverging Bar
export function ShadcnDivergingDemo() {
  const rows = [
    { label: "Onboarding", pos: 68, neg: -14 },
    { label: "Performance", pos: 82, neg: -8 },
    { label: "Pricing", pos: 41, neg: -36 },
    { label: "Docs", pos: 74, neg: -12 },
    { label: "Exports", pos: 62, neg: -18 },
    { label: "Support", pos: 54, neg: -22 },
  ]
  return (
    <ChartCard title="Diverging Sentiment Bar" subtitle="Positive vs detracting survey balance around zero">
      <div className="flex flex-col gap-2.5 py-2">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[92px_1fr_1fr] items-center gap-2 text-xs">
            <span className="text-muted-foreground truncate text-right font-medium">{r.label}</span>
            <div className="flex justify-end">
              <div
                className="flex h-6 items-center justify-start rounded-l-[var(--ui-radius-control)] px-2 text-[10px] font-medium text-primary-foreground"
                style={{ width: `${Math.abs(r.neg)}%`, background: CHART_VARS[4] }}
              >
                {r.neg}%
              </div>
            </div>
            <div className="flex justify-start border-l border-border">
              <div
                className="flex h-6 items-center justify-end rounded-r-[var(--ui-radius-control)] px-2 text-[10px] font-medium text-primary-foreground"
                style={{ width: `${r.pos}%`, background: CHART_VARS[0] }}
              >
                +{r.pos}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </ChartCard>
  )
}

// 6. Treemap
export function ShadcnTreemapDemo() {
  const data = [
    { name: "Builders", size: 420 },
    { name: "Primitives", size: 360 },
    { name: "Charts", size: 310 },
    { name: "AI Suite", size: 280 },
    { name: "Data Tables", size: 240 },
    { name: "Motion", size: 190 },
    { name: "Backgrounds", size: 160 },
    { name: "Blocks", size: 220 },
  ]
  return (
    <ChartCard title="Treemap Composition" subtitle="Proportional module allocation">
      <div className="h-[270px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <Treemap
            data={data}
            dataKey="size"
            stroke="var(--background)"
            fill={CHART_VARS[0]}
            content={(props: { x?: number; y?: number; width?: number; height?: number; name?: string; index?: number }) => {
              const { x = 0, y = 0, width = 0, height = 0, name = "", index = 0 } = props
              if (width < 20 || height < 20) return <g />
              return (
                <g>
                  <rect
                    x={x + 2}
                    y={y + 2}
                    width={Math.max(0, width - 4)}
                    height={Math.max(0, height - 4)}
                    rx={6}
                    fill={CHART_VARS[index % CHART_VARS.length]}
                    fillOpacity={0.86}
                  />
                  {width > 60 && height > 30 ? (
                    <text x={x + 10} y={y + 22} fill="var(--primary-foreground)" fontSize={12} fontWeight={600}>
                      {name}
                    </text>
                  ) : null}
                </g>
              )
            }}
          />
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

// 7. Streamgraph
export function ShadcnStreamDemo() {
  const data = [
    { period: "Jan", web: 22, ios: 14, cli: 9, api: 16 },
    { period: "Feb", web: 28, ios: 18, cli: 12, api: 20 },
    { period: "Mar", web: 25, ios: 24, cli: 15, api: 23 },
    { period: "Apr", web: 34, ios: 22, cli: 18, api: 29 },
    { period: "May", web: 41, ios: 28, cli: 21, api: 34 },
    { period: "Jun", web: 38, ios: 35, cli: 24, api: 39 },
    { period: "Jul", web: 45, ios: 31, cli: 29, api: 44 },
  ]
  return (
    <ChartCard title="Streamgraph" subtitle="Organic silhouette flow across client surfaces">
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} stackOffset="silhouette">
            <XAxis dataKey="period" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "var(--ui-radius-panel)" }} />
            <Area type="monotone" dataKey="web" stackId="1" stroke="none" fill={CHART_VARS[0]} fillOpacity={0.85} />
            <Area type="monotone" dataKey="ios" stackId="1" stroke="none" fill={CHART_VARS[1]} fillOpacity={0.85} />
            <Area type="monotone" dataKey="cli" stackId="1" stroke="none" fill={CHART_VARS[2]} fillOpacity={0.85} />
            <Area type="monotone" dataKey="api" stackId="1" stroke="none" fill={CHART_VARS[3]} fillOpacity={0.85} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

// 8. Marimekko
export function ShadcnMarimekkoDemo() {
  const columns = [
    { market: "North America", share: 42, segments: [{ k: "SaaS", v: 55 }, { k: "Agency", v: 30 }, { k: "Ent", v: 15 }] },
    { market: "Europe", share: 31, segments: [{ k: "SaaS", v: 44 }, { k: "Agency", v: 36 }, { k: "Ent", v: 20 }] },
    { market: "APAC", share: 19, segments: [{ k: "SaaS", v: 50 }, { k: "Agency", v: 25 }, { k: "Ent", v: 25 }] },
    { market: "LATAM", share: 8, segments: [{ k: "SaaS", v: 62 }, { k: "Agency", v: 26 }, { k: "Ent", v: 12 }] },
  ]
  return (
    <ChartCard title="Marimekko Mosaic" subtitle="Variable-width columns encoding region revenue & segment mix">
      <div className="flex h-[240px] w-full gap-1.5">
        {columns.map((col) => (
          <div key={col.market} className="flex h-full flex-col gap-1" style={{ flexGrow: col.share }}>
            <div className="flex flex-1 flex-col gap-1 overflow-hidden rounded-[var(--ui-radius-control)]">
              {col.segments.map((seg, idx) => (
                <div
                  key={seg.k}
                  style={{ flexGrow: seg.v, background: CHART_VARS[idx] }}
                  className="flex items-center justify-center px-1 text-[10px] font-medium text-primary-foreground"
                  title={`${col.market} · ${seg.k}: ${seg.v}%`}
                >
                  {col.share >= 15 ? `${seg.k} ${seg.v}%` : ""}
                </div>
              ))}
            </div>
            <div className="text-muted-foreground truncate text-center text-[11px] font-medium">
              {col.market} ({col.share}%)
            </div>
          </div>
        ))}
      </div>
    </ChartCard>
  )
}

// 9. Waffle
export function ShadcnWaffleDemo() {
  const segments = [
    { label: "Enterprise", count: 44, color: CHART_VARS[0] },
    { label: "Pro", count: 31, color: CHART_VARS[1] },
    { label: "Starter", count: 17, color: CHART_VARS[2] },
    { label: "Free", count: 8, color: CHART_VARS[3] },
  ]
  const flat = segments.flatMap((s) => Array.from({ length: s.count }, () => s))
  return (
    <ChartCard title="Waffle Unit Grid" subtitle="10×10 unit grid representing 100% plan distribution">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="grid w-fit grid-cols-10 gap-1.5">
          {flat.map((cell, i) => (
            <div
              key={i}
              title={`${cell.label} (${cell.count}%)`}
              className="size-4 rounded-[3px] transition-transform hover:scale-110"
              style={{ background: cell.color }}
            />
          ))}
        </div>
        <div className="flex flex-col gap-2 text-xs">
          {segments.map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <span className="size-3 rounded-[3px]" style={{ background: s.color }} />
              <span className="font-medium">{s.label}</span>
              <span className="text-muted-foreground font-mono">{s.count}%</span>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  )
}

// 10. Gantt
export function ShadcnGanttDemo() {
  const items = [
    { name: "Theme Engine", start: 0, span: 35, progress: 100, color: CHART_VARS[0] },
    { name: "Base Primitives", start: 18, span: 40, progress: 100, color: CHART_VARS[1] },
    { name: "Multi-Engine Charts", start: 42, span: 34, progress: 82, color: CHART_VARS[2] },
    { name: "tablecn Grids", start: 55, span: 30, progress: 65, color: CHART_VARS[3] },
    { name: "AI & Motion", start: 68, span: 32, progress: 48, color: CHART_VARS[4] },
  ]
  return (
    <ChartCard title="Gantt Delivery Timeline" subtitle="Milestone windows and completion fill">
      <div className="flex flex-col gap-3 py-1">
        {items.map((row) => (
          <div key={row.name} className="grid grid-cols-[130px_1fr] items-center gap-3 text-xs">
            <span className="truncate font-medium">{row.name}</span>
            <div className="relative h-7 rounded-[var(--ui-radius-control)] bg-muted/50">
              <div
                className="absolute inset-y-1 flex items-center justify-end overflow-hidden rounded-[var(--ui-radius-control)] px-2 text-[10px] font-medium text-primary-foreground"
                style={{ left: `${row.start}%`, width: `${row.span}%`, background: row.color }}
              >
                {row.progress}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </ChartCard>
  )
}

// 11. Funnel
export function ShadcnFunnelDemo() {
  const stages = [
    { name: "Visitors", value: 18400, pct: 100 },
    { name: "Signups", value: 7360, pct: 40 },
    { name: "Activated", value: 4416, pct: 24 },
    { name: "Exported App", value: 2576, pct: 14 },
    { name: "Paid Team", value: 1472, pct: 8 },
  ]
  return (
    <ChartCard title="Conversion Funnel" subtitle="Stage-to-stage retention drop-off">
      <div className="flex flex-col items-center gap-2 py-2">
        {stages.map((s, idx) => (
          <div
            key={s.name}
            className="flex h-10 items-center justify-between rounded-[var(--ui-radius-control)] px-4 text-xs font-medium text-primary-foreground transition-all"
            style={{ width: `${Math.max(32, s.pct)}%`, background: CHART_VARS[idx % CHART_VARS.length] }}
          >
            <span className="truncate">{s.name}</span>
            <span className="font-mono">{s.value.toLocaleString()} ({s.pct}%)</span>
          </div>
        ))}
      </div>
    </ChartCard>
  )
}

// 12. Ridgeline
export function ShadcnRidgelineDemo() {
  const rows = [
    { label: "Q4", peak: 72, spread: 14, color: CHART_VARS[0] },
    { label: "Q3", peak: 58, spread: 16, color: CHART_VARS[1] },
    { label: "Q2", peak: 49, spread: 13, color: CHART_VARS[2] },
    { label: "Q1", peak: 38, spread: 15, color: CHART_VARS[3] },
  ]
  const pathFor = (peak: number, spread: number) => {
    const pts = Array.from({ length: 41 }, (_, i) => {
      const x = i * 10
      const y = 44 - Math.exp(-0.5 * ((x / 4 - peak) / spread) ** 2) * 38
      return `${x},${y.toFixed(1)}`
    })
    return `M 0,44 L ${pts.join(" L ")} L 400,44 Z`
  }
  return (
    <ChartCard title="Ridgeline Joyplot" subtitle="Quarterly latency profile shifts">
      <svg viewBox="0 0 460 210" className="h-[240px] w-full">
        {rows.map((row, idx) => (
          <g key={row.label} transform={`translate(42, ${14 + idx * 38})`}>
            <text x={-10} y={38} textAnchor="end" fontSize={11} fill="var(--muted-foreground)">
              {row.label}
            </text>
            <path d={pathFor(row.peak, row.spread)} fill={row.color} fillOpacity={0.55} stroke={row.color} strokeWidth={2} />
          </g>
        ))}
      </svg>
    </ChartCard>
  )
}

// 13. Live Line
export function ShadcnLiveLineDemo() {
  const [running, setRunning] = useState(true)
  const [series, setSeries] = useState(() =>
    Array.from({ length: 24 }, (_, i) => ({ t: i, rps: Math.round(420 + Math.sin(i * 0.5) * 85) })),
  )

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setSeries((prev) => {
        const last = prev[prev.length - 1]!
        const nextT = last.t + 1
        const nextVal = Math.max(180, Math.min(720, Math.round(last.rps + (Math.sin(nextT * 0.7) * 42 + (nextT % 3 === 0 ? 18 : -14)))))
        return [...prev.slice(1), { t: nextT, rps: nextVal }]
      })
    }, 900)
    return () => window.clearInterval(timer)
  }, [running])

  const latest = series[series.length - 1]?.rps ?? 0

  return (
    <ChartCard
      title="Live Streaming Line"
      subtitle={`Real-time edge throughput · ${latest} req/s`}
      actions={
        <div className="flex items-center gap-1.5">
          <Badge variant="outline" className="font-mono text-[10px]">
            {running ? "LIVE" : "PAUSED"}
          </Badge>
          <Button
            size="icon-xs"
            variant="outline"
            aria-label={running ? "Pause" : "Play"}
            title={running ? "Pause" : "Play"}
            aria-pressed={running}
            onClick={() => setRunning((v) => !v)}
          >
            {running ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </Button>
        </div>
      }
    >
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="t" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <YAxis domain={[150, 750]} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "var(--ui-radius-panel)" }} />
            <Area type="monotone" dataKey="rps" stroke={CHART_VARS[0]} fill={CHART_VARS[0]} fillOpacity={0.22} strokeWidth={2.2} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

// 14. Composed
export function ShadcnComposedDemo() {
  const data = [
    { month: "Jan", revenue: 42, costs: 24, margin: 43 },
    { month: "Feb", revenue: 51, costs: 28, margin: 45 },
    { month: "Mar", revenue: 48, costs: 26, margin: 46 },
    { month: "Apr", revenue: 64, costs: 32, margin: 50 },
    { month: "May", revenue: 72, costs: 35, margin: 51 },
    { month: "Jun", revenue: 81, costs: 38, margin: 53 },
  ]
  return (
    <ChartCard title="Composed Revenue + Margin" subtitle="Layered bars, area baseline, and trend line">
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "var(--ui-radius-panel)" }} />
            <Area type="monotone" dataKey="costs" fill={CHART_VARS[3]} fillOpacity={0.2} stroke={CHART_VARS[3]} />
            <Bar dataKey="revenue" fill={CHART_VARS[0]} radius={[4, 4, 0, 0]} barSize={22} />
            <Line type="monotone" dataKey="margin" stroke={CHART_VARS[1]} strokeWidth={2.5} dot={{ r: 3 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

// 15. Candlestick
export function ShadcnCandlestickDemo() {
  const candles = [
    { d: "Mon", o: 148, h: 158, l: 144, c: 155, vol: 42 },
    { d: "Tue", o: 155, h: 162, l: 151, c: 152, vol: 36 },
    { d: "Wed", o: 152, h: 166, l: 150, c: 164, vol: 58 },
    { d: "Thu", o: 164, h: 171, l: 160, c: 168, vol: 51 },
    { d: "Fri", o: 168, h: 170, l: 156, c: 159, vol: 46 },
    { d: "Mon 2", o: 159, h: 174, l: 158, c: 172, vol: 64 },
    { d: "Tue 2", o: 172, h: 179, l: 167, c: 177, vol: 60 },
    { d: "Wed 2", o: 177, h: 183, l: 172, c: 174, vol: 48 },
    { d: "Thu 2", o: 174, h: 186, l: 173, c: 184, vol: 72 },
  ]
  const [active, setActive] = useState(candles.length - 1)
  const min = 138
  const max = 190
  const yOf = (p: number) => 18 + ((max - p) / (max - min)) * 170
  const cur = candles[active]!

  return (
    <ChartCard
      title="Candlestick OHLC"
      subtitle={`${cur.d} · O $${cur.o}  H $${cur.h}  L $${cur.l}  C $${cur.c}  Vol ${cur.vol}k`}
    >
      <svg viewBox="0 0 500 225" className="h-[250px] w-full">
        {[145, 160, 175, 185].map((tick) => (
          <g key={tick}>
            <line x1={36} y1={yOf(tick)} x2={486} y2={yOf(tick)} stroke="var(--border)" strokeDasharray="3 3" />
            <text x={30} y={yOf(tick) + 4} textAnchor="end" fontSize={10} fill="var(--muted-foreground)">
              ${tick}
            </text>
          </g>
        ))}
        {candles.map((c, i) => {
          const x = 66 + i * 48
          const up = c.c >= c.o
          const col = up ? CHART_VARS[1] : CHART_VARS[4]
          const top = yOf(Math.max(c.o, c.c))
          const bot = yOf(Math.min(c.o, c.c))
          return (
            <g key={c.d} onMouseEnter={() => setActive(i)} className="cursor-pointer">
              <line x1={x} y1={yOf(c.h)} x2={x} y2={yOf(c.l)} stroke={col} strokeWidth={1.8} />
              <rect x={x - 10} y={top} width={20} height={Math.max(4, bot - top)} rx={3} fill={col} fillOpacity={active === i ? 1 : 0.8} />
              <text x={x} y={214} textAnchor="middle" fontSize={10} fill="var(--muted-foreground)">
                {c.d}
              </text>
            </g>
          )
        })}
      </svg>
    </ChartCard>
  )
}

// 16. Scatter
export function ShadcnScatterDemo() {
  const seriesA = [
    { x: 12, y: 34, z: 120 }, { x: 24, y: 48, z: 240 }, { x: 38, y: 59, z: 180 },
    { x: 52, y: 66, z: 310 }, { x: 68, y: 79, z: 260 }, { x: 84, y: 91, z: 380 },
  ]
  const seriesB = [
    { x: 18, y: 22, z: 160 }, { x: 31, y: 38, z: 210 }, { x: 46, y: 44, z: 150 },
    { x: 59, y: 57, z: 290 }, { x: 75, y: 63, z: 220 }, { x: 90, y: 74, z: 340 },
  ]
  return (
    <ChartCard title="Multi-Series Bubble Scatter" subtitle="Correlation across adoption, velocity, and account size">
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis type="number" dataKey="x" name="Velocity" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <YAxis type="number" dataKey="y" name="Score" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <ZAxis type="number" dataKey="z" range={[60, 320]} />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "var(--ui-radius-panel)" }} />
            <Scatter name="Enterprise" data={seriesA} fill={CHART_VARS[0]} fillOpacity={0.8} />
            <Scatter name="Mid-Market" data={seriesB} fill={CHART_VARS[2]} fillOpacity={0.8} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

// ---------------------------------------------------------------------------
// Geo Maps (4): Choropleth, Globe, Route Map, Bubble Map
// ---------------------------------------------------------------------------

const REGIONS = [
  { id: "na", name: "North America", value: 94, d: "M 36,48 L 152,36 L 178,78 L 146,118 L 96,122 L 58,96 Z" },
  { id: "sa", name: "South America", value: 58, d: "M 134,132 L 178,136 L 194,184 L 166,238 L 140,224 L 128,170 Z" },
  { id: "eu", name: "Europe", value: 86, d: "M 232,44 L 308,38 L 318,84 L 274,94 L 236,84 Z" },
  { id: "af", name: "Africa", value: 49, d: "M 234,98 L 306,96 L 328,144 L 298,214 L 258,208 L 230,148 Z" },
  { id: "as", name: "Asia", value: 79, d: "M 318,40 L 456,48 L 474,116 L 414,136 L 340,122 L 314,88 Z" },
  { id: "oc", name: "Oceania", value: 66, d: "M 404,162 L 472,164 L 480,214 L 424,220 L 398,194 Z" },
]

// 17. Choropleth
export function ShadcnChoroplethDemo() {
  const [active, setActive] = useState(REGIONS[0]!)
  return (
    <ChartCard
      title="Regional Choropleth Map"
      subtitle={`${active.name} · Adoption index ${active.value}/100`}
    >
      <svg viewBox="0 0 520 260" className="h-[260px] w-full rounded-[var(--ui-radius-control)] bg-muted/25">
        {REGIONS.map((reg) => {
          const opacity = 0.25 + (reg.value / 100) * 0.72
          const selected = active.id === reg.id
          return (
            <path
              key={reg.id}
              d={reg.d}
              fill={CHART_VARS[0]}
              fillOpacity={opacity}
              stroke={selected ? "var(--foreground)" : "var(--background)"}
              strokeWidth={selected ? 2.2 : 1.4}
              onMouseEnter={() => setActive(reg)}
              className="cursor-pointer transition-all"
            />
          )
        })}
      </svg>
    </ChartCard>
  )
}

// 18. Globe
export function ShadcnGlobeDemo() {
  const [lon, setLon] = useState(25)
  const [spin, setSpin] = useState(true)

  useEffect(() => {
    if (!spin) return
    const id = window.setInterval(() => setLon((v) => (v + 2.4) % 360), 70)
    return () => window.clearInterval(id)
  }, [spin])

  const hubs = [
    { name: "NYC", lat: 40, lon: -74 },
    { name: "LON", lat: 51, lon: 0 },
    { name: "FRA", lat: 50, lon: 8 },
    { name: "TYO", lat: 35, lon: 139 },
    { name: "SIN", lat: 1, lon: 103 },
    { name: "SYD", lat: -33, lon: 151 },
    { name: "SFO", lat: 37, lon: -122 },
  ]
  const R = 98
  const project = (lat: number, hubLon: number) => {
    const phi = (lat * Math.PI) / 180
    const lam = ((hubLon - lon) * Math.PI) / 180
    const x = 140 + R * Math.cos(phi) * Math.sin(lam)
    const y = 120 - R * Math.sin(phi)
    const visible = Math.cos(phi) * Math.cos(lam) > -0.1
    return { x, y, visible }
  }

  return (
    <ChartCard
      title="Interactive Orthographic Globe"
      subtitle="Rotating 3D edge network projection"
      actions={
        <div className="flex items-center gap-1.5">
          <Button
            size="icon-xs"
            variant="outline"
            aria-label={spin ? "Pause" : "Play"}
            title={spin ? "Pause" : "Play"}
            aria-pressed={spin}
            onClick={() => setSpin((s) => !s)}
          >
            {spin ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </Button>
          <Button size="icon-xs" variant="ghost" aria-label="Reset rotation" title="Reset" onClick={() => setLon(25)}>
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      }
    >
      <svg viewBox="0 0 280 240" className="mx-auto h-[250px] w-full max-w-[320px]">
        <circle cx={140} cy={120} r={R} fill="var(--muted)" fillOpacity={0.35} stroke="var(--border)" strokeWidth={1.5} />
        {[-60, -30, 0, 30, 60].map((lat) => {
          const ry = Math.cos((lat * Math.PI) / 180) * R
          const cy = 120 - Math.sin((lat * Math.PI) / 180) * R
          return <ellipse key={lat} cx={140} cy={cy} rx={ry} ry={Math.max(2, ry * 0.14)} fill="none" stroke="var(--border)" strokeOpacity={0.5} />
        })}
        {[0, 45, 90, 135].map((mer) => {
          const rx = Math.abs(Math.cos(((mer - lon) * Math.PI) / 180)) * R
          return <ellipse key={mer} cx={140} cy={120} rx={rx} ry={R} fill="none" stroke="var(--border)" strokeOpacity={0.45} />
        })}
        {hubs.map((h, i) => {
          const p = project(h.lat, h.lon)
          if (!p.visible) return null
          return (
            <g key={h.name}>
              <circle cx={p.x} cy={p.y} r={5} fill={CHART_VARS[i % CHART_VARS.length]} stroke="var(--background)" strokeWidth={1.5} />
              <text x={p.x + 8} y={p.y + 3} fontSize={9} fontWeight={600} fill="var(--foreground)">
                {h.name}
              </text>
            </g>
          )
        })}
      </svg>
    </ChartCard>
  )
}

// 19. Route Map
export function ShadcnRouteMapDemo() {
  const hubs = [
    { id: "SFO", x: 74, y: 84 },
    { id: "NYC", x: 152, y: 78 },
    { id: "LON", x: 252, y: 64 },
    { id: "FRA", x: 282, y: 72 },
    { id: "SIN", x: 406, y: 152 },
    { id: "TYO", x: 448, y: 92 },
  ]
  const routes = [
    { from: hubs[0]!, to: hubs[1]!, latency: "62ms" },
    { from: hubs[1]!, to: hubs[2]!, latency: "74ms" },
    { from: hubs[2]!, to: hubs[3]!, latency: "14ms" },
    { from: hubs[3]!, to: hubs[4]!, latency: "148ms" },
    { from: hubs[4]!, to: hubs[5]!, latency: "68ms" },
    { from: hubs[0]!, to: hubs[5]!, latency: "112ms" },
  ]
  const [selected, setSelected] = useState(routes[1]!)

  return (
    <ChartCard
      title="Geodesic Route Map"
      subtitle={`Active link: ${selected.from.id} → ${selected.to.id} (${selected.latency})`}
    >
      <svg viewBox="0 0 520 260" className="h-[260px] w-full rounded-[var(--ui-radius-control)] bg-muted/25">
        {REGIONS.map((reg) => (
          <path key={reg.id} d={reg.d} fill="var(--muted)" fillOpacity={0.55} stroke="var(--border)" strokeWidth={0.8} />
        ))}
        {routes.map((r, i) => {
          const mx = (r.from.x + r.to.x) / 2
          const my = Math.min(r.from.y, r.to.y) - 28
          const active = selected === r
          return (
            <path
              key={`${r.from.id}-${r.to.id}`}
              d={`M ${r.from.x},${r.from.y} Q ${mx},${my} ${r.to.x},${r.to.y}`}
              fill="none"
              stroke={CHART_VARS[i % CHART_VARS.length]}
              strokeWidth={active ? 3 : 1.8}
              strokeDasharray={active ? undefined : "5 4"}
              onMouseEnter={() => setSelected(r)}
              className="cursor-pointer transition-all"
            />
          )
        })}
        {hubs.map((h) => (
          <g key={h.id}>
            <circle cx={h.x} cy={h.y} r={5} fill={CHART_VARS[0]} stroke="var(--background)" strokeWidth={2} />
            <text x={h.x} y={h.y + 16} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--foreground)">
              {h.id}
            </text>
          </g>
        ))}
      </svg>
    </ChartCard>
  )
}

// 20. Bubble Map
export function ShadcnBubbleMapDemo() {
  const cities = [
    { name: "San Francisco", x: 74, y: 84, value: 420 },
    { name: "New York", x: 152, y: 78, value: 680 },
    { name: "São Paulo", x: 174, y: 186, value: 310 },
    { name: "London", x: 252, y: 64, value: 590 },
    { name: "Berlin", x: 286, y: 68, value: 440 },
    { name: "Singapore", x: 406, y: 152, value: 510 },
    { name: "Tokyo", x: 448, y: 92, value: 640 },
    { name: "Sydney", x: 454, y: 198, value: 290 },
  ]
  const [hovered, setHovered] = useState(cities[1]!)

  return (
    <ChartCard
      title="Proportional Bubble Map"
      subtitle={`${hovered.name} · ${hovered.value} active deployments`}
    >
      <svg viewBox="0 0 520 260" className="h-[260px] w-full rounded-[var(--ui-radius-control)] bg-muted/25">
        {REGIONS.map((reg) => (
          <path key={reg.id} d={reg.d} fill="var(--muted)" fillOpacity={0.55} stroke="var(--border)" strokeWidth={0.8} />
        ))}
        {cities.map((c, idx) => {
          const r = 6 + (c.value / 700) * 18
          const active = hovered.name === c.name
          return (
            <circle
              key={c.name}
              cx={c.x}
              cy={c.y}
              r={r}
              fill={CHART_VARS[idx % CHART_VARS.length]}
              fillOpacity={active ? 0.85 : 0.48}
              stroke={CHART_VARS[idx % CHART_VARS.length]}
              strokeWidth={active ? 2.4 : 1.4}
              onMouseEnter={() => setHovered(c)}
              className="cursor-pointer transition-all"
            />
          )
        })}
      </svg>
    </ChartCard>
  )
}
