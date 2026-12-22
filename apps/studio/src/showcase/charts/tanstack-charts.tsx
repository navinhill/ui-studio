import { useMemo, useState } from "react"
import {
  areaY,
  barX,
  barY,
  colorLegend,
  d3Curve,
  defineChart,
  group as groupBars,
  lineY,
  rect,
  ruleY,
} from "@tanstack/charts"
import { tooltip } from "@tanstack/charts/tooltip"
import { Chart } from "@tanstack/react-charts"
import { bin, type Bin } from "d3-array"
import { scaleBand, scaleLinear, scaleOrdinal, scaleUtc } from "d3-scale"
import { curveMonotoneX, stack, stackOffsetExpand } from "d3-shape"

import { Button } from "@/registry/bases/base/ui/button"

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
  { date: row.date, channel: "Referral", value: Math.round(row.visitors * (0.20 - (i % 2) * 0.02)) },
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
    .offset(share ? stackOffsetExpand : (series) => {
      for (let i = 1; i < series.length; i++) {
        for (let j = 0; j < series[i]!.length; j++) {
          const prev = series[i - 1]![j]![1]
          series[i]![j]![0] += prev
          series[i]![j]![1] += prev
        }
      }
    })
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
    x: {
      scale: scaleUtc,
      axis: { ticks: { count: width < 480 ? 4 : 6 } },
    },
    y: {
      scale: scaleLinear,
      nice: 5,
      grid: true,
      axis: { label: "Visitors" },
    },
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
              format: mode === "share"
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
    x: { scale: scaleLinear, nice: 5, grid: true, axis: { label: "p95 latency (ms)" } },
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
    x: { scale: scaleLinear, nice: 6, axis: { label: "Response time (ms)" } },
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
