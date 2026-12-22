import { useMemo, useState } from "react"
import {
  areaY,
  barX,
  barY,
  colorLegend,
  d3Curve,
  defineChart,
  dot,
  group as groupBars,
  lineY,
  link,
  rect,
  ruleY,
  text,
} from "@tanstack/charts"
import { boxY } from "@tanstack/charts/box"
import { differenceY } from "@tanstack/charts/difference"
import { sunburst } from "@tanstack/charts/hierarchy/sunburst"
import { treemap } from "@tanstack/charts/hierarchy/treemap"
import { sankeyDiagram } from "@tanstack/charts/network/sankey"
import { angleGrid, pie, polar, radialArc, radialArea, radialBarRadius, radialGrid, radialLine } from "@tanstack/charts/polar"
import { linearRegressionY } from "@tanstack/charts/regression"
import { ridgelineY } from "@tanstack/charts/ridgeline"
import { densityContour } from "@tanstack/charts/spatial/density"
import { hexbin } from "@tanstack/charts/spatial/hexbin"
import { voronoi } from "@tanstack/charts/spatial/voronoi"
import { tooltip } from "@tanstack/charts/tooltip"
import { vector } from "@tanstack/charts/vector"
import { violinY } from "@tanstack/charts/violin"
import { waffleY } from "@tanstack/charts/waffle"
import { Chart } from "@tanstack/react-charts"
import { bin, type Bin } from "d3-array"
import { scaleBand, scaleLinear, scaleOrdinal, scalePoint, scaleUtc } from "d3-scale"
import { curveCatmullRomClosed, curveMonotoneX, curveStepAfter, stack, stackOffsetExpand } from "d3-shape"

import { Button } from "@/registry/bases/base/ui/button"

// ---------------------------------------------------------------------------
// 1. Area & Line Family
// ---------------------------------------------------------------------------

interface MonthlyMetric {
  date: Date
  month: string
  visitors: number
}

const monthlyMetrics: MonthlyMetric[] = [
  { date: new Date(Date.UTC(2026, 0, 1)), month: "Jan", visitors: 1840 },
  { date: new Date(Date.UTC(2026, 1, 1)), month: "Feb", visitors: 2490 },
  { date: new Date(Date.UTC(2026, 2, 1)), month: "Mar", visitors: 2180 },
  { date: new Date(Date.UTC(2026, 3, 1)), month: "Apr", visitors: 3120 },
  { date: new Date(Date.UTC(2026, 4, 1)), month: "May", visitors: 2860 },
  { date: new Date(Date.UTC(2026, 5, 1)), month: "Jun", visitors: 3740 },
  { date: new Date(Date.UTC(2026, 6, 1)), month: "Jul", visitors: 3510 },
  { date: new Date(Date.UTC(2026, 7, 1)), month: "Aug", visitors: 4290 },
  { date: new Date(Date.UTC(2026, 8, 1)), month: "Sep", visitors: 3980 },
  { date: new Date(Date.UTC(2026, 9, 1)), month: "Oct", visitors: 4620 },
  { date: new Date(Date.UTC(2026, 10, 1)), month: "Nov", visitors: 5110 },
  { date: new Date(Date.UTC(2026, 11, 1)), month: "Dec", visitors: 5680 },
]

interface ChannelRow {
  date: Date
  channel: "Organic" | "Direct" | "Referral"
  value: number
}

const CHANNELS = ["Organic", "Direct", "Referral"] as const
const channelSeries: ChannelRow[] = monthlyMetrics.flatMap((row, i) => [
  { date: row.date, channel: "Organic", value: Math.round(row.visitors * 0.52) },
  { date: row.date, channel: "Direct", value: Math.round(row.visitors * (0.28 + (i % 3) * 0.02)) },
  { date: row.date, channel: "Referral", value: Math.round(row.visitors * (0.2 - (i % 2) * 0.02)) },
])

interface ChannelInterval extends ChannelRow {
  lower: number
  upper: number
}

function stackChannels(share: boolean): ChannelInterval[] {
  const dates = monthlyMetrics.map((m) => m.date)
  const byTime = new Map<number, Record<string, number>>()
  for (const row of channelSeries) {
    const t = row.date.getTime()
    const bucket = byTime.get(t) ?? {}
    bucket[row.channel] = row.value
    byTime.set(t, bucket)
  }
  const wide = dates.map((date) => ({
    date,
    Organic: byTime.get(date.getTime())?.Organic ?? 0,
    Direct: byTime.get(date.getTime())?.Direct ?? 0,
    Referral: byTime.get(date.getTime())?.Referral ?? 0,
  }))
  const generator = stack<(typeof wide)[number]>()
    .keys([...CHANNELS])
    .offset(
      share
        ? stackOffsetExpand
        : (series) => {
            for (let i = 1; i < series.length; i++) {
              for (let j = 0; j < series[i]!.length; j++) {
                const prev = series[i - 1]![j]![1]
                series[i]![j]![0] += prev
                series[i]![j]![1] += prev
              }
            }
          },
    )
  const layers = generator(wide)
  const out: ChannelInterval[] = []
  for (const layer of layers) {
    const channel = layer.key as ChannelRow["channel"]
    for (const pt of layer) {
      out.push({
        date: pt.data.date,
        channel,
        value: pt.data[channel],
        lower: pt[0],
        upper: pt[1],
      })
    }
  }
  return out
}

const areaDefinition = defineChart(({ width }) => ({
  marks: [
    ruleY([0], { strokeOpacity: 0.25 }),
    areaY(monthlyMetrics, {
      id: "visitors-area",
      x: "date",
      y: "visitors",
      fill: "var(--chart-1)",
      fillOpacity: 0.22,
      curve: d3Curve(curveMonotoneX),
    }),
    lineY(monthlyMetrics, {
      id: "visitors-line",
      x: "date",
      y: "visitors",
      stroke: "var(--chart-1)",
      strokeWidth: 2.5,
      curve: d3Curve(curveMonotoneX),
    }),
  ],
  scales: {
    x: { scale: scaleUtc, axis: { ticks: { count: width < 480 ? 4 : 6 } } },
    y: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "Visitors" } },
  },
  tooltip: {
    use: tooltip,
    items: [
      { channel: "y", label: "Visitors", text: (point: { yValue: unknown }) => Number(point.yValue).toLocaleString() },
      "x",
    ],
  },
}))

export function TanStackAreaDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={areaDefinition} ariaLabel="Monthly visitors area chart" height={300} />
    </div>
  )
}

export function TanStackMultiSeriesDemo() {
  const [mode, setMode] = useState<"line" | "stacked" | "share">("line")

  const definition = useMemo(() => {
    const intervals = mode === "line" ? [] : stackChannels(mode === "share")
    return defineChart(({ width }) => ({
      marks:
        mode === "line"
          ? [
              ruleY([0], { strokeOpacity: 0.25 }),
              lineY(channelSeries, {
                id: "channels-line",
                x: "date",
                y: "value",
                color: "channel",
                strokeWidth: 2.25,
                curve: d3Curve(curveMonotoneX),
              }),
            ]
          : [
              ruleY([0], { strokeOpacity: 0.25 }),
              areaY(intervals, {
                id: `channels-${mode}`,
                x: "date",
                y1: "lower",
                y2: "upper",
                color: "channel",
                fillOpacity: 0.78,
                curve: d3Curve(curveMonotoneX),
              }),
            ],
      scales: {
        x: { scale: scaleUtc, axis: { ticks: { count: width < 480 ? 4 : 6 } } },
        y: {
          scale: mode === "share" ? scaleLinear().domain([0, 1]) : scaleLinear,
          nice: 5,
          grid: true,
          axis: {
            ticks: {
              count: 5,
              format:
                mode === "share"
                  ? (v: unknown) => `${Math.round(Number(v) * 100)}%`
                  : (v: unknown) => Number(v).toLocaleString(),
            },
          },
        },
      },
      color: {
        scale: scaleOrdinal<string, string>()
          .domain([...CHANNELS])
          .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"]),
        legend: colorLegend({ label: "Channel", itemWidth: 110 }),
      },
      tooltip,
    }))
  }, [mode])

  return (
    <div className="flex w-full flex-col gap-3 text-foreground">
      <div className="flex flex-wrap gap-1.5">
        {(["line", "stacked", "share"] as const).map((next) => (
          <Button key={next} size="sm" variant={mode === next ? "default" : "outline"} onClick={() => setMode(next)}>
            {next === "line" ? "Multi-line" : next === "stacked" ? "Stacked area" : "100% share"}
          </Button>
        ))}
      </div>
      <Chart definition={definition} ariaLabel="Traffic channels multi-series chart" height={300} />
    </div>
  )
}

const differenceData = [
  { date: new Date(Date.UTC(2026, 0, 1)), actual: 42, target: 48 },
  { date: new Date(Date.UTC(2026, 1, 1)), actual: 51, target: 49 },
  { date: new Date(Date.UTC(2026, 2, 1)), actual: 58, target: 52 },
  { date: new Date(Date.UTC(2026, 3, 1)), actual: 49, target: 54 },
  { date: new Date(Date.UTC(2026, 4, 1)), actual: 46, target: 55 },
  { date: new Date(Date.UTC(2026, 5, 1)), actual: 61, target: 57 },
  { date: new Date(Date.UTC(2026, 6, 1)), actual: 68, target: 60 },
  { date: new Date(Date.UTC(2026, 7, 1)), actual: 64, target: 62 },
  { date: new Date(Date.UTC(2026, 8, 1)), actual: 59, target: 65 },
  { date: new Date(Date.UTC(2026, 9, 1)), actual: 74, target: 67 },
  { date: new Date(Date.UTC(2026, 10, 1)), actual: 79, target: 70 },
  { date: new Date(Date.UTC(2026, 11, 1)), actual: 86, target: 73 },
]

const differenceDefinition = defineChart(({ width }) => ({
  marks: [
    differenceY(differenceData, {
      id: "actual-vs-target",
      x: "date",
      y1: "target",
      y2: "actual",
      positiveFill: "var(--chart-1)",
      negativeFill: "var(--chart-5)",
      fillOpacity: 0.32,
      stroke: "var(--chart-1)",
      strokeWidth: 2,
      comparisonStroke: "var(--muted-foreground)",
      comparisonStrokeDasharray: "4 3",
      comparisonStrokeWidth: 1.5,
    }),
  ],
  scales: {
    x: { scale: scaleUtc, axis: { ticks: { count: width < 480 ? 4 : 6 } } },
    y: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "Score vs Target" } },
  },
  tooltip,
}))

export function TanStackDifferenceDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={differenceDefinition} ariaLabel="Actual versus target difference area chart" height={300} />
    </div>
  )
}

const stepLineDefinition = defineChart(({ width }) => ({
  marks: [
    ruleY([3500], { stroke: "var(--chart-5)", strokeDasharray: "5 4", strokeOpacity: 0.7 }),
    lineY(monthlyMetrics, {
      id: "step-visitors",
      x: "date",
      y: "visitors",
      stroke: "var(--chart-3)",
      strokeWidth: 2.25,
      curve: d3Curve(curveStepAfter),
      points: true,
    }),
  ],
  scales: {
    x: { scale: scaleUtc, axis: { ticks: { count: width < 480 ? 4 : 6 } } },
    y: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "Quota usage" } },
  },
  tooltip,
}))

export function TanStackStepLineDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={stepLineDefinition} ariaLabel="Step line chart with SLA threshold rule" height={290} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// 2. Bar & Ranking Family
// ---------------------------------------------------------------------------

interface QuarterRow {
  quarter: string
  tier: "Starter" | "Pro" | "Enterprise"
  revenue: number
}

const quarterData: QuarterRow[] = [
  { quarter: "Q1", tier: "Starter", revenue: 18 },
  { quarter: "Q1", tier: "Pro", revenue: 34 },
  { quarter: "Q1", tier: "Enterprise", revenue: 46 },
  { quarter: "Q2", tier: "Starter", revenue: 21 },
  { quarter: "Q2", tier: "Pro", revenue: 42 },
  { quarter: "Q2", tier: "Enterprise", revenue: 54 },
  { quarter: "Q3", tier: "Starter", revenue: 24 },
  { quarter: "Q3", tier: "Pro", revenue: 48 },
  { quarter: "Q3", tier: "Enterprise", revenue: 63 },
  { quarter: "Q4", tier: "Starter", revenue: 29 },
  { quarter: "Q4", tier: "Pro", revenue: 56 },
  { quarter: "Q4", tier: "Enterprise", revenue: 74 },
]

const groupedBarDefinition = defineChart(() => ({
  marks: [
    ruleY([0], { strokeOpacity: 0.25 }),
    barY(quarterData, {
      id: "quarter-bars",
      x: "quarter",
      y: "revenue",
      color: "tier",
      layout: groupBars({ padding: 0.14 }),
      radius: { end: 4 },
    }),
  ],
  scales: {
    x: { scale: scaleBand().padding(0.24), axis: { label: "Quarter" } },
    y: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "ARR ($k)" } },
  },
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["Starter", "Pro", "Enterprise"])
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"]),
    legend: colorLegend({ label: "Tier", itemWidth: 110 }),
  },
  tooltip: {
    use: tooltip,
    format: (point: { datum: QuarterRow }) => `${point.datum.quarter} · ${point.datum.tier}: $${point.datum.revenue}k`,
  },
}))

export function TanStackGroupedBarDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={groupedBarDefinition} ariaLabel="Quarterly ARR by tier grouped bar chart" height={310} />
    </div>
  )
}

interface LatencyRow {
  region: string
  p95: number
}

const regionLatency: LatencyRow[] = [
  { region: "us-east", p95: 38 },
  { region: "eu-west", p95: 52 },
  { region: "us-west", p95: 61 },
  { region: "ap-northeast", p95: 84 },
  { region: "sa-east", p95: 112 },
]

const horizontalBarDefinition = defineChart(() => ({
  marks: [
    barX(regionLatency, {
      id: "region-latency",
      x: "p95",
      y: "region",
      fill: "var(--chart-2)",
      radius: { end: 4 },
    }),
  ],
  scales: {
    x: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "p95 Latency · ms" } },
    y: { scale: scaleBand().padding(0.28), axis: { label: "Region" } },
  },
  tooltip: {
    use: tooltip,
    format: (point: { datum: LatencyRow }) => `${point.datum.region}: ${point.datum.p95} ms`,
  },
}))

export function TanStackHorizontalBarDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={horizontalBarDefinition} ariaLabel="Edge region p95 latency bar chart" height={280} />
    </div>
  )
}

interface WaterfallRow {
  step: string
  start: number
  end: number
  kind: "Base" | "Gain" | "Loss" | "Total"
}

const waterfallData: WaterfallRow[] = [
  { step: "Opening", start: 0, end: 120, kind: "Base" },
  { step: "New MRR", start: 120, end: 178, kind: "Gain" },
  { step: "Expansion", start: 178, end: 212, kind: "Gain" },
  { step: "Churn", start: 188, end: 212, kind: "Loss" },
  { step: "Contraction", start: 174, end: 188, kind: "Loss" },
  { step: "Closing", start: 0, end: 174, kind: "Total" },
]

const waterfallDefinition = defineChart(() => ({
  marks: [
    ruleY([0], { strokeOpacity: 0.25 }),
    barY(waterfallData, {
      id: "mrr-waterfall",
      x: "step",
      y1: "start",
      y2: "end",
      color: "kind",
      radius: 4,
    }),
  ],
  scales: {
    x: { scale: scaleBand().padding(0.28) },
    y: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "MRR ($k)" } },
  },
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["Base", "Gain", "Loss", "Total"])
      .range(["var(--chart-4)", "var(--chart-2)", "var(--chart-5)", "var(--chart-1)"]),
    legend: colorLegend({ itemWidth: 90 }),
  },
  tooltip,
}))

export function TanStackWaterfallDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={waterfallDefinition} ariaLabel="MRR bridge waterfall bar chart" height={300} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// 3. Scatter, Regression & Vector Family
// ---------------------------------------------------------------------------

interface ScatterPt {
  x: number
  y: number
  size: number
  cluster: "Core" | "Growth" | "Enterprise"
}

const scatterData: ScatterPt[] = Array.from({ length: 42 }, (_, i) => {
  const cluster = (["Core", "Growth", "Enterprise"] as const)[i % 3]!
  const base = cluster === "Core" ? 20 : cluster === "Growth" ? 45 : 68
  const x = 10 + ((i * 17) % 85)
  const y = Math.round(base * 0.45 + x * 0.62 + Math.sin(i * 1.9) * 14)
  return { x, y, size: 4 + (i % 5) * 2.2, cluster }
})

const scatterRegressionDefinition = defineChart(() => ({
  marks: [
    linearRegressionY(scatterData, {
      id: "regression-fit",
      x: "x",
      y: "y",
      ci: 0.95,
      stroke: "var(--chart-1)",
      strokeWidth: 2,
      fill: "var(--chart-1)",
      fillOpacity: 0.14,
    }),
    dot(scatterData, {
      id: "scatter-points",
      x: "x",
      y: "y",
      r: "size",
      color: "cluster",
      fillOpacity: 0.78,
      stroke: "var(--background)",
      strokeWidth: 1.2,
    }),
  ],
  scales: {
    x: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "Adoption score" } },
    y: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "Retention index" } },
  },
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["Core", "Growth", "Enterprise"])
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"]),
    legend: colorLegend({ itemWidth: 105 }),
  },
  tooltip,
}))

export function TanStackScatterRegressionDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={scatterRegressionDefinition} ariaLabel="Scatter plot with linear regression and confidence band" height={310} />
    </div>
  )
}

const vectorFieldData = Array.from({ length: 64 }, (_, idx) => {
  const gx = (idx % 8) + 1
  const gy = Math.floor(idx / 8) + 1
  const dx = Math.cos(gy * 0.55) - (gx - 4.5) * 0.12
  const dy = Math.sin(gx * 0.55) + (gy - 4.5) * 0.1
  const mag = Math.hypot(dx, dy)
  const angle = (Math.atan2(dx, dy) * 180) / Math.PI
  return { x: gx, y: gy, length: 10 + mag * 14, rotate: angle, band: mag > 1.1 ? "Strong" : mag > 0.65 ? "Moderate" : "Calm" }
})

const vectorFieldDefinition = defineChart(() => ({
  marks: [
    vector(vectorFieldData, {
      id: "wind-vectors",
      x: "x",
      y: "y",
      length: "length",
      rotate: "rotate",
      color: "band",
      strokeWidth: 1.8,
      headLength: 5,
    }),
  ],
  scales: {
    x: { scale: scaleLinear().domain([0, 9]), grid: true, axis: { label: "Longitude grid" } },
    y: { scale: scaleLinear().domain([0, 9]), grid: true, axis: { label: "Latitude grid" } },
  },
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["Calm", "Moderate", "Strong"])
      .range(["var(--chart-3)", "var(--chart-2)", "var(--chart-1)"]),
    legend: colorLegend({ itemWidth: 100 }),
  },
  tooltip,
}))

export function TanStackVectorFieldDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={vectorFieldDefinition} ariaLabel="Flow vector field chart" height={310} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// 4. Distribution Family (Histogram, Box, Violin, Ridgeline, Waffle)
// ---------------------------------------------------------------------------

const latencySamples = [
  18, 22, 24, 27, 29, 31, 32, 33, 35, 36, 36, 38, 39, 41, 42, 42, 44, 45, 46,
  47, 48, 48, 49, 51, 52, 53, 55, 56, 58, 61, 63, 66, 68, 72, 75, 79, 84, 92, 98,
]

const latencyBins: Bin<number, number>[] = bin<number, number>().domain([10, 105]).thresholds(10)(latencySamples)

const histogramDefinition = defineChart(() => ({
  marks: [
    ruleY([0], { strokeOpacity: 0.25 }),
    rect(latencyBins, {
      id: "latency-histogram",
      x1: (d) => d.x0 ?? 0,
      x2: (d) => d.x1 ?? 0,
      y1: () => 0,
      y2: (d) => d.length,
      inset: 1,
      fill: "var(--chart-4)",
      radius: 3,
    }),
  ],
  scales: {
    x: { scale: scaleLinear, nice: 6, axis: { label: "Response Time · ms" } },
    y: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "Requests" } },
  },
  tooltip: {
    use: tooltip,
    format: (point: { datum: Bin<number, number> }) => `${point.datum.x0}–${point.datum.x1} ms · ${point.datum.length} requests`,
  },
}))

export function TanStackHistogramDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={histogramDefinition} ariaLabel="Response time distribution histogram" height={290} />
    </div>
  )
}

const boxObservations = [
  ...[24, 28, 31, 33, 35, 38, 40, 42, 45, 49, 68].map((ms) => ({ service: "Auth", ms })),
  ...[32, 36, 41, 44, 48, 52, 55, 59, 64, 71, 94].map((ms) => ({ service: "API", ms })),
  ...[19, 21, 25, 27, 29, 31, 34, 37, 41, 44, 58].map((ms) => ({ service: "Edge", ms })),
  ...[45, 51, 56, 62, 68, 72, 76, 81, 88, 95, 118].map((ms) => ({ service: "Search", ms })),
]

const boxPlotDefinition = defineChart(() => ({
  marks: [
    boxY(boxObservations, {
      id: "service-latency-box",
      x: "service",
      y: "ms",
      fill: "var(--chart-1)",
      fillOpacity: 0.28,
      stroke: "var(--chart-1)",
      strokeWidth: 1.8,
      inset: 8,
    }),
  ],
  scales: {
    x: { scale: scaleBand().padding(0.35), axis: { label: "Service" } },
    y: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "Latency · ms" } },
  },
  tooltip,
}))

export function TanStackBoxPlotDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={boxPlotDefinition} ariaLabel="Service latency Tukey boxplot" height={300} />
    </div>
  )
}

function gaussianProfile(mean: number, spread: number, values: number[]) {
  return values.map((v) => Math.exp(-0.5 * ((v - mean) / spread) ** 2))
}

const violinPositions = Array.from({ length: 25 }, (_, i) => 10 + i * 4)
const violinData = [
  ...violinPositions.map((v, i) => ({ group: "Alpha", score: v, width: gaussianProfile(44, 14, violinPositions)[i]! })),
  ...violinPositions.map((v, i) => ({ group: "Beta", score: v, width: gaussianProfile(62, 16, violinPositions)[i]! })),
  ...violinPositions.map((v, i) => ({ group: "Gamma", score: v, width: gaussianProfile(74, 12, violinPositions)[i]! })),
  ...violinPositions.map((v, i) => ({ group: "Delta", score: v, width: gaussianProfile(52, 19, violinPositions)[i]! })),
]

const violinDefinition = defineChart(() => ({
  marks: [
    violinY(violinData, {
      id: "cohort-violin",
      x: "group",
      y: "score",
      width: "width",
      color: "group",
      fillOpacity: 0.55,
      strokeWidth: 1.5,
    }),
  ],
  scales: {
    x: { scale: scaleBand().padding(0.25), axis: { label: "Cohort" } },
    y: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "Benchmark score" } },
  },
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["Alpha", "Beta", "Gamma", "Delta"])
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"]),
  },
  tooltip,
}))

export function TanStackViolinDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={violinDefinition} ariaLabel="Cohort benchmark violin distribution" height={300} />
    </div>
  )
}

const ridgeXs = Array.from({ length: 30 }, (_, i) => i * 4)
const ridgeBands = [
  { band: "Mon", mean: 48, spread: 14 },
  { band: "Tue", mean: 56, spread: 16 },
  { band: "Wed", mean: 64, spread: 15 },
  { band: "Thu", mean: 58, spread: 18 },
  { band: "Fri", mean: 72, spread: 13 },
]
const ridgelineData = ridgeBands.flatMap((b) =>
  ridgeXs.map((x) => ({
    day: b.band,
    ms: x,
    height: Math.exp(-0.5 * ((x - b.mean) / b.spread) ** 2),
  })),
)

const ridgelineDefinition = defineChart(() => ({
  marks: [
    ridgelineY(ridgelineData, {
      id: "weekday-ridgeline",
      x: "ms",
      y: "day",
      height: "height",
      color: "day",
      overlap: 1.45,
      fillOpacity: 0.58,
      strokeWidth: 1.5,
    }),
  ],
  scales: {
    x: { scale: scaleLinear, nice: 5, axis: { label: "Duration · ms" } },
    y: { scale: scaleBand().padding(0.15) },
  },
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(ridgeBands.map((b) => b.band))
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]),
  },
  tooltip,
}))

export function TanStackRidgelineDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={ridgelineDefinition} ariaLabel="Weekday duration ridgeline chart" height={310} />
    </div>
  )
}

const waffleData = [
  { segment: "Active", count: 54 },
  { segment: "Trial", count: 24 },
  { segment: "Paused", count: 14 },
  { segment: "Churned", count: 8 },
]

const waffleDefinition = defineChart(() => ({
  scales: { x: null, y: null },
  marks: [
    waffleY(waffleData, {
      id: "account-waffle",
      y: "count",
      color: "segment",
      unit: 1,
      columns: 10,
      gap: 3,
      radius: 4,
    }),
  ],
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(waffleData.map((d) => d.segment))
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-5)"]),
    legend: colorLegend({ label: "Accounts (%)", itemWidth: 100 }),
  },
  tooltip,
}))

export function TanStackWaffleDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={waffleDefinition} ariaLabel="Account share waffle chart" height={300} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// 5. Spatial & Heatmap Family (Hexbin, Density Contour, Voronoi, Matrix)
// ---------------------------------------------------------------------------

const spatialPoints = Array.from({ length: 160 }, (_, i) => {
  const cluster = i % 3
  const cx = cluster === 0 ? 32 : cluster === 1 ? 66 : 52
  const cy = cluster === 0 ? 36 : cluster === 1 ? 64 : 28
  const a = (i * 2.39996) % (Math.PI * 2)
  const r = 4 + ((i * 7) % 24)
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, group: ["North", "Central", "South"][cluster]! }
})

const hexbinDefinition = defineChart(() => ({
  marks: [
    hexbin(spatialPoints, {
      id: "demand-hexbin",
      x: "x",
      y: "y",
      binWidth: 26,
      fill: (d) =>
        d.count > 6 ? "var(--chart-1)" : d.count > 3 ? "var(--chart-2)" : "var(--chart-3)",
      fillOpacity: 0.82,
      stroke: "var(--background)",
      strokeWidth: 1.5,
    }),
  ],
  scales: {
    x: { scale: scaleLinear().domain([0, 100]), grid: true, axis: { label: "X Coordinate" } },
    y: { scale: scaleLinear().domain([0, 100]), grid: true, axis: { label: "Y Coordinate" } },
  },
  tooltip,
}))

export function TanStackHexbinDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={hexbinDefinition} ariaLabel="Spatial hexbin density aggregation" height={300} />
    </div>
  )
}

const densityDefinition = defineChart(() => ({
  marks: [
    densityContour(spatialPoints, {
      id: "density-contours",
      x: "x",
      y: "y",
      bandwidth: 22,
      thresholds: 10,
      fill: "var(--chart-1)",
      fillOpacity: 0.14,
      stroke: "var(--chart-1)",
      strokeOpacity: 0.55,
      strokeWidth: 1,
    }),
    dot(spatialPoints.slice(0, 60), {
      id: "density-dots",
      x: "x",
      y: "y",
      r: 2.5,
      fill: "var(--chart-2)",
      fillOpacity: 0.65,
    }),
  ],
  scales: {
    x: { scale: scaleLinear().domain([0, 100]), axis: { label: "X Dimension" } },
    y: { scale: scaleLinear().domain([0, 100]), axis: { label: "Y Dimension" } },
  },
  tooltip,
}))

export function TanStackDensityDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={densityDefinition} ariaLabel="2D kernel density contour plot" height={300} />
    </div>
  )
}

const voronoiSites = spatialPoints.slice(0, 28)
const voronoiDefinition = defineChart(() => ({
  marks: [
    voronoi(voronoiSites, {
      id: "voronoi-cells",
      x: "x",
      y: "y",
      color: "group",
      fillOpacity: 0.22,
      stroke: "var(--border)",
      strokeWidth: 1.2,
    }),
    dot(voronoiSites, {
      id: "voronoi-sites",
      x: "x",
      y: "y",
      r: 4,
      color: "group",
      stroke: "var(--background)",
      strokeWidth: 1.5,
    }),
  ],
  scales: {
    x: { scale: scaleLinear().domain([0, 100]), axis: { label: "East" } },
    y: { scale: scaleLinear().domain([0, 100]), axis: { label: "North" } },
  },
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["North", "Central", "South"])
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"]),
    legend: colorLegend({ itemWidth: 95 }),
  },
  tooltip,
}))

export function TanStackVoronoiDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={voronoiDefinition} ariaLabel="Voronoi spatial tessellation" height={300} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// 6. Hierarchy & Flow Family (Treemap, Sunburst, Sankey)
// ---------------------------------------------------------------------------

const treemapRows = [
  { path: "Studio/Primitives/Button", size: 42 },
  { path: "Studio/Primitives/Table", size: 68 },
  { path: "Studio/Primitives/Dialog", size: 35 },
  { path: "Studio/Charts/Recharts", size: 54 },
  { path: "Studio/Charts/ECharts", size: 48 },
  { path: "Studio/Charts/TanStack", size: 62 },
  { path: "Studio/AI/Chat", size: 51 },
  { path: "Studio/AI/Agents", size: 39 },
  { path: "Studio/Builders/App", size: 74 },
  { path: "Studio/Builders/Bento", size: 44 },
]

const treemapDefinition = defineChart(() => ({
  scales: { x: null, y: null },
  marks: [
    treemap(treemapRows, {
      id: "studio-treemap",
      path: "path",
      value: "size",
      paddingInner: 4,
      paddingOuter: 4,
      radius: 6,
      color: (node) => node.ancestorIds[1] ?? node.name,
      fillOpacity: 0.85,
      label: (node) => `${node.name} (${node.value})`,
      labelFill: "var(--primary-foreground)",
      labelFontSize: 11,
    }),
  ],
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["Studio/Primitives", "Studio/Charts", "Studio/AI", "Studio/Builders"])
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"]),
  },
  tooltip,
}))

export function TanStackTreemapDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={treemapDefinition} ariaLabel="Package footprint treemap" height={310} />
    </div>
  )
}

const sunburstDefinition = defineChart(() => ({
  scales: { x: null, y: null },
  marks: [
    polar({
      id: "studio-sunburst-polar",
      inset: 8,
      scales: { angle: null, radius: null },
      marks: [
        sunburst(treemapRows, {
          id: "studio-sunburst",
          path: "path",
          value: "size",
          innerRadius: 28,
          ringPadding: 3,
          color: (node) => node.branchId ?? node.name,
          fillOpacity: 0.85,
          stroke: "var(--background)",
          strokeWidth: 1.2,
        }),
      ],
    }),
  ],
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["Studio/Primitives", "Studio/Charts", "Studio/AI", "Studio/Builders"])
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"]),
  },
  tooltip,
}))

export function TanStackSunburstDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={sunburstDefinition} ariaLabel="Hierarchical sunburst chart" height={310} />
    </div>
  )
}

const sankeyNodes = [
  { id: "Organic" },
  { id: "Paid" },
  { id: "Partner" },
  { id: "Landing" },
  { id: "Builder" },
  { id: "Export" },
]
const sankeyLinks = [
  { source: "Organic", target: "Landing", value: 48 },
  { source: "Paid", target: "Landing", value: 26 },
  { source: "Partner", target: "Builder", value: 18 },
  { source: "Landing", target: "Builder", value: 54 },
  { source: "Builder", target: "Export", value: 62 },
]

const sankeyDefinition = defineChart(() => ({
  scales: { x: null, y: null },
  marks: [
    sankeyDiagram({
      id: "funnel-sankey",
      nodes: sankeyNodes,
      links: sankeyLinks,
      nodeKey: "id",
      source: "source",
      target: "target",
      value: "value",
      nodeWidth: 16,
      nodePadding: 14,
      inset: { top: 8, right: 64, bottom: 8, left: 8 },
      marks: ({ nodes, links }) => [
        rect(links, {
          id: "sankey-links",
          x1: "x1",
          x2: "x2",
          y1: (d) => d.y1 - d.width / 2,
          y2: (d) => d.y2 + d.width / 2,
          fill: "var(--chart-2)",
          fillOpacity: 0.28,
        }),
        rect(nodes, {
          id: "sankey-nodes",
          x1: "x0",
          x2: "x1",
          y1: "y0",
          y2: "y1",
          fill: "var(--chart-1)",
          radius: 3,
        }),
        text(nodes, {
          id: "sankey-labels",
          x: (d) => d.x1 + 6,
          y: (d) => (d.y0 + d.y1) / 2,
          text: (d) => `${d.key}`,
          fill: "var(--foreground)",
          fontSize: 11,
          anchor: "start",
          dy: 4,
        }),
      ],
    }),
  ],
  tooltip,
}))

export function TanStackSankeyDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={sankeyDefinition} ariaLabel="Conversion flow Sankey diagram" height={300} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// 7. Polar & Radar Family (Pie/Donut, Radial Bar, Radar)
// ---------------------------------------------------------------------------

const pieData = [
  { label: "Design", value: 34 },
  { label: "Engineering", value: 28 },
  { label: "AI Ops", value: 22 },
  { label: "Analytics", value: 16 },
]

const pieSlices = pie(pieData, { value: "value", gapAngle: 0.03 })

const pieDefinition = defineChart(() => ({
  scales: { x: null, y: null },
  marks: [
    polar({
      id: "team-donut-polar",
      inset: 14,
      scales: { angle: null, radius: null },
      marks: [
        radialArc(pieSlices, {
          id: "team-donut",
          startAngle: "startAngle",
          endAngle: "endAngle",
          padAngle: "padAngle",
          color: (d) => d.label,
          innerRadius: ({ radius }) => radius * 0.56,
          outerRadius: ({ radius }) => radius,
          cornerRadius: 6,
        }),
      ],
    }),
  ],
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(pieData.map((d) => d.label))
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"]),
    legend: colorLegend({ itemWidth: 105 }),
  },
  tooltip,
}))

export function TanStackPolarPieDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={pieDefinition} ariaLabel="Polar donut share chart" height={300} />
    </div>
  )
}

const roseData = [
  { quarter: "North", score: 86 },
  { quarter: "NE", score: 64 },
  { quarter: "East", score: 92 },
  { quarter: "SE", score: 54 },
  { quarter: "South", score: 78 },
  { quarter: "SW", score: 69 },
  { quarter: "West", score: 88 },
  { quarter: "NW", score: 73 },
]

const radialBarDefinition = defineChart(() => ({
  scales: { x: null, y: null },
  marks: [
    polar({
      id: "rose-polar",
      inset: 18,
      guides: [
        radialGrid({ ticks: 4, stroke: "var(--border)", strokeOpacity: 0.6 }),
        angleGrid({ stroke: "var(--border)", strokeOpacity: 0.4, labels: true, labelFill: "var(--muted-foreground)", labelFontSize: 11 }),
      ],
      scales: {
        angle: { scale: scaleBand().padding(0.12) },
        radius: { scale: scaleLinear().domain([0, 100]) },
      },
      marks: [
        radialBarRadius(roseData, {
          id: "rose-bars",
          angle: "quarter",
          radius: "score",
          color: "quarter",
          fillOpacity: 0.85,
          cornerRadius: 4,
        }),
      ],
    }),
  ],
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(roseData.map((d) => d.quarter))
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]),
  },
  tooltip,
}))

export function TanStackRadialBarDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={radialBarDefinition} ariaLabel="Polar radial bar rose chart" height={310} />
    </div>
  )
}

const polarRadarData = [
  { axis: "Speed", series: "v2", value: 92 },
  { axis: "A11y", series: "v2", value: 88 },
  { axis: "Themes", series: "v2", value: 96 },
  { axis: "Charts", series: "v2", value: 94 },
  { axis: "Tables", series: "v2", value: 90 },
  { axis: "Motion", series: "v2", value: 85 },
  { axis: "Speed", series: "v1", value: 68 },
  { axis: "A11y", series: "v1", value: 72 },
  { axis: "Themes", series: "v1", value: 64 },
  { axis: "Charts", series: "v1", value: 58 },
  { axis: "Tables", series: "v1", value: 60 },
  { axis: "Motion", series: "v1", value: 52 },
]

const polarRadarDefinition = defineChart(() => ({
  scales: { x: null, y: null },
  marks: [
    polar({
      id: "capability-radar",
      inset: 22,
      guides: [
        radialGrid({ ticks: 4, shape: "polygon", stroke: "var(--border)", strokeOpacity: 0.65 }),
        angleGrid({ stroke: "var(--border)", strokeOpacity: 0.5, labels: true, labelFill: "var(--muted-foreground)", labelFontSize: 11 }),
      ],
      scales: {
        angle: { scale: scalePoint(), wrap: true },
        radius: { scale: scaleLinear().domain([0, 100]) },
      },
      marks: [
        radialArea(polarRadarData, {
          id: "radar-area",
          angle: "axis",
          radius: "value",
          color: "series",
          curve: curveCatmullRomClosed,
          fillOpacity: 0.25,
          strokeWidth: 2,
        }),
        radialLine(polarRadarData, {
          id: "radar-line",
          angle: "axis",
          radius: "value",
          color: "series",
          curve: curveCatmullRomClosed,
          strokeWidth: 2,
          points: true,
        }),
      ],
    }),
  ],
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["v2", "v1"])
      .range(["var(--chart-1)", "var(--chart-3)"]),
    legend: colorLegend({ itemWidth: 80 }),
  },
  tooltip,
}))

export function TanStackPolarRadarDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={polarRadarDefinition} ariaLabel="Polar capability radar chart" height={320} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// 8. Financial & Interval Family (Candlestick OHLC + Gantt Timeline)
// ---------------------------------------------------------------------------

interface OhlcRow {
  day: string
  open: number
  high: number
  low: number
  close: number
  dir: "Up" | "Down"
}

const ohlcData: OhlcRow[] = [
  { day: "D1", open: 142, high: 151, low: 138, close: 148, dir: "Up" },
  { day: "D2", open: 148, high: 156, low: 144, close: 153, dir: "Up" },
  { day: "D3", open: 153, high: 155, low: 141, close: 144, dir: "Down" },
  { day: "D4", open: 144, high: 152, low: 140, close: 150, dir: "Up" },
  { day: "D5", open: 150, high: 162, low: 148, close: 159, dir: "Up" },
  { day: "D6", open: 159, high: 164, low: 152, close: 154, dir: "Down" },
  { day: "D7", open: 154, high: 167, low: 151, close: 165, dir: "Up" },
  { day: "D8", open: 165, high: 171, low: 158, close: 161, dir: "Down" },
  { day: "D9", open: 161, high: 174, low: 159, close: 172, dir: "Up" },
  { day: "D10", open: 172, high: 179, low: 168, close: 176, dir: "Up" },
]

const candlestickDefinition = defineChart(() => ({
  marks: [
    link(ohlcData, {
      id: "ohlc-wicks",
      x1: "day",
      x2: "day",
      y1: "low",
      y2: "high",
      stroke: "var(--muted-foreground)",
      strokeWidth: 1.5,
    }),
    barY(ohlcData, {
      id: "ohlc-bodies",
      x: "day",
      y1: (d) => Math.min(d.open, d.close),
      y2: (d) => Math.max(d.open, d.close),
      color: "dir",
      radius: 2,
    }),
  ],
  scales: {
    x: { scale: scaleBand().padding(0.4) },
    y: { scale: scaleLinear().domain([134, 184]), grid: true, axis: { label: "Price ($)" } },
  },
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["Up", "Down"])
      .range(["var(--chart-2)", "var(--chart-5)"]),
    legend: colorLegend({ itemWidth: 85 }),
  },
  tooltip: {
    use: tooltip,
    format: (point: { datum: OhlcRow }) =>
      `${point.datum.day}: O ${point.datum.open} · H ${point.datum.high} · L ${point.datum.low} · C ${point.datum.close}`,
  },
}))

export function TanStackCandlestickDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={candlestickDefinition} ariaLabel="OHLC candlestick chart" height={300} />
    </div>
  )
}

const ganttTasks = [
  { task: "Tokens", start: 1, end: 4, phase: "Design" },
  { task: "Primitives", start: 3, end: 7, phase: "Design" },
  { task: "Charts", start: 5, end: 10, phase: "Build" },
  { task: "Tables", start: 6, end: 11, phase: "Build" },
  { task: "AI Suite", start: 8, end: 13, phase: "Build" },
  { task: "QA & Ship", start: 12, end: 15, phase: "Release" },
]

const ganttDefinition = defineChart(() => ({
  marks: [
    barX(ganttTasks, {
      id: "roadmap-gantt",
      y: "task",
      x1: "start",
      x2: "end",
      color: "phase",
      radius: 5,
    }),
  ],
  scales: {
    x: { scale: scaleLinear().domain([0, 16]), grid: true, axis: { label: "Sprint Week" } },
    y: { scale: scaleBand().padding(0.3) },
  },
  color: {
    scale: scaleOrdinal<string, string>()
      .domain(["Design", "Build", "Release"])
      .range(["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"]),
    legend: colorLegend({ itemWidth: 95 }),
  },
  tooltip,
}))

export function TanStackGanttDemo() {
  return (
    <div className="w-full text-foreground">
      <Chart definition={ganttDefinition} ariaLabel="Sprint roadmap Gantt timeline" height={290} />
    </div>
  )
}
