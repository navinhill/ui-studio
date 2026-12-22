import { EvilAreaChart } from "@/registry/charts/recharts-area-chart"
import { EvilBarChart } from "@/registry/charts/recharts-bar-chart"
import { EvilComposedChart } from "@/registry/charts/recharts-composed-chart"
import { EvilHeatmapChart, type HeatmapDatum } from "@/registry/charts/recharts-heatmap-chart"
import { EvilLineChart } from "@/registry/charts/recharts-line-chart"
import { EvilPieChart } from "@/registry/charts/recharts-pie-chart"
import { EvilRadarChart } from "@/registry/charts/recharts-radar-chart"
import { EvilRadialChart } from "@/registry/charts/recharts-radial-chart"
import { EvilSankeyChart } from "@/registry/charts/recharts-sankey-chart"
import type { ChartConfig } from "@/registry/ui/recharts-chart"
import type { SankeyData } from "recharts"

const tokenColor = (slot: 1 | 2 | 3 | 4 | 5) => ({
  light: [`var(--chart-${slot})`],
  dark: [`var(--chart-${slot})`],
})

const monthlyTraffic = [
  { month: "January", desktop: 342, mobile: 245 },
  { month: "February", desktop: 876, mobile: 654 },
  { month: "March", desktop: 512, mobile: 387 },
  { month: "April", desktop: 629, mobile: 521 },
  { month: "May", desktop: 458, mobile: 412 },
  { month: "June", desktop: 781, mobile: 598 },
  { month: "July", desktop: 394, mobile: 312 },
  { month: "August", desktop: 925, mobile: 743 },
  { month: "September", desktop: 647, mobile: 489 },
  { month: "October", desktop: 532, mobile: 476 },
  { month: "November", desktop: 803, mobile: 687 },
  { month: "December", desktop: 410, mobile: 325 },
]

const trafficConfig = {
  desktop: { label: "Desktop", colors: tokenColor(1) },
  mobile: { label: "Mobile", colors: tokenColor(2) },
} satisfies ChartConfig

const revenueData = [
  { month: "January", revenue: 4200, profit: 1800 },
  { month: "February", revenue: 5800, profit: 2400 },
  { month: "March", revenue: 4100, profit: 1600 },
  { month: "April", revenue: 6200, profit: 2800 },
  { month: "May", revenue: 5400, profit: 2200 },
  { month: "June", revenue: 7800, profit: 3400 },
  { month: "July", revenue: 6100, profit: 2600 },
  { month: "August", revenue: 8200, profit: 3800 },
  { month: "September", revenue: 5900, profit: 2500 },
  { month: "October", revenue: 6800, profit: 3000 },
  { month: "November", revenue: 7200, profit: 3200 },
  { month: "December", revenue: 9100, profit: 4200 },
]

const revenueConfig = {
  revenue: { label: "Revenue", colors: tokenColor(1) },
  profit: { label: "Profit", colors: tokenColor(3) },
} satisfies ChartConfig

const browserData = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
  { browser: "edge", visitors: 173 },
  { browser: "other", visitors: 90 },
]

const browserConfig = {
  chrome: { label: "Chrome", colors: tokenColor(1) },
  safari: { label: "Safari", colors: tokenColor(2) },
  firefox: { label: "Firefox", colors: tokenColor(3) },
  edge: { label: "Edge", colors: tokenColor(4) },
  other: { label: "Other", colors: tokenColor(5) },
} satisfies ChartConfig

const radarData = [
  { skill: "Design", desktop: 186, mobile: 110 },
  { skill: "Tokens", desktop: 305, mobile: 215 },
  { skill: "Motion", desktop: 237, mobile: 160 },
  { skill: "A11y", desktop: 265, mobile: 210 },
  { skill: "Charts", desktop: 240, mobile: 175 },
  { skill: "Forms", desktop: 220, mobile: 185 },
]

function buildContributions(seed: number): HeatmapDatum[] {
  let state = seed
  const random = () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
  const end = Date.UTC(2026, 11, 15)
  const data: HeatmapDatum[] = []
  for (let i = 364; i >= 0; i--) {
    const day = new Date(end - i * 86_400_000)
    const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6
    if (random() >= (weekend ? 0.35 : 0.82)) continue
    data.push({ date: day.toISOString().slice(0, 10), value: Math.round(random() * (weekend ? 6 : 14)) + 1 })
  }
  return data
}

const heatmapData = buildContributions(11)
const heatmapConfig = {
  contributions: {
    label: "Activity",
    colors: {
      light: [
        "color-mix(in oklab, var(--chart-1) 22%, var(--background))",
        "color-mix(in oklab, var(--chart-1) 48%, var(--background))",
        "color-mix(in oklab, var(--chart-1) 74%, var(--background))",
        "var(--chart-1)",
      ],
      dark: [
        "color-mix(in oklab, var(--chart-1) 24%, var(--background))",
        "color-mix(in oklab, var(--chart-1) 50%, var(--background))",
        "color-mix(in oklab, var(--chart-1) 76%, var(--background))",
        "var(--chart-1)",
      ],
    },
  },
} satisfies ChartConfig

const sankeyData: SankeyData = {
  nodes: [
    { name: "Organic" },
    { name: "Referral" },
    { name: "Direct" },
    { name: "Landing" },
    { name: "Studio" },
    { name: "Export" },
    { name: "Publish" },
    { name: "Bounce" },
  ],
  links: [
    { source: 0, target: 3, value: 42000 },
    { source: 1, target: 3, value: 28000 },
    { source: 2, target: 3, value: 18000 },
    { source: 3, target: 4, value: 56000 },
    { source: 3, target: 7, value: 32000 },
    { source: 4, target: 5, value: 38000 },
    { source: 4, target: 7, value: 18000 },
    { source: 5, target: 6, value: 29000 },
    { source: 5, target: 7, value: 9000 },
  ],
}

const sankeyConfig = {
  Organic: { label: "Organic", colors: tokenColor(1) },
  Referral: { label: "Referral", colors: tokenColor(2) },
  Direct: { label: "Direct", colors: tokenColor(3) },
  Landing: { label: "Landing", colors: tokenColor(1) },
  Studio: { label: "Studio", colors: tokenColor(2) },
  Export: { label: "Export", colors: tokenColor(4) },
  Publish: { label: "Publish", colors: tokenColor(3) },
  Bounce: { label: "Bounce", colors: tokenColor(5) },
} satisfies ChartConfig

export function EvilRechartsAreaDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilAreaChart data={monthlyTraffic} config={trafficConfig} className="h-full w-full p-2" stackType="stacked" xDataKey="month">
        <EvilAreaChart.Grid />
        <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value: string | number) => String(value).slice(0, 3)} />
        <EvilAreaChart.Brush formatLabel={(value: string | number) => String(value).slice(0, 3)} />
        <EvilAreaChart.Legend isClickable />
        <EvilAreaChart.Tooltip />
        <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
          <EvilAreaChart.Dot variant="border" />
          <EvilAreaChart.ActiveDot variant="colored-border" />
        </EvilAreaChart.Area>
        <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
          <EvilAreaChart.Dot variant="border" />
          <EvilAreaChart.ActiveDot variant="colored-border" />
        </EvilAreaChart.Area>
      </EvilAreaChart>
    </div>
  )
}

export function EvilRechartsBarDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilBarChart data={monthlyTraffic} config={trafficConfig} className="h-full w-full p-2" xDataKey="month">
        <EvilBarChart.Grid />
        <EvilBarChart.XAxis dataKey="month" tickFormatter={(value: string | number) => String(value).slice(0, 3)} />
        <EvilBarChart.Brush formatLabel={(value: string | number) => String(value).slice(0, 3)} />
        <EvilBarChart.Legend isClickable />
        <EvilBarChart.Tooltip />
        <EvilBarChart.Bar dataKey="desktop" variant="default" isClickable />
        <EvilBarChart.Bar dataKey="mobile" variant="default" isClickable />
      </EvilBarChart>
    </div>
  )
}

export function EvilRechartsLineDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilLineChart data={monthlyTraffic} config={trafficConfig} className="h-full w-full p-2" xDataKey="month">
        <EvilLineChart.XAxis dataKey="month" tickFormatter={(value: string | number) => String(value).slice(0, 3)} />
        <EvilLineChart.Brush formatLabel={(value: string | number) => String(value).slice(0, 3)} />
        <EvilLineChart.Legend isClickable />
        <EvilLineChart.Tooltip />
        <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
          <EvilLineChart.Dot variant="border" />
          <EvilLineChart.ActiveDot variant="colored-border" />
        </EvilLineChart.Line>
        <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
          <EvilLineChart.Dot variant="border" />
          <EvilLineChart.ActiveDot variant="colored-border" />
        </EvilLineChart.Line>
      </EvilLineChart>
    </div>
  )
}

export function EvilRechartsComposedDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilComposedChart data={revenueData} config={revenueConfig} className="h-full w-full p-2" xDataKey="month">
        <EvilComposedChart.Grid />
        <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value: string | number) => String(value).slice(0, 3)} />
        <EvilComposedChart.Brush formatLabel={(value: string | number) => String(value).slice(0, 3)} />
        <EvilComposedChart.Legend isClickable />
        <EvilComposedChart.Tooltip />
        <EvilComposedChart.Bar dataKey="revenue" isClickable />
        <EvilComposedChart.Line dataKey="profit" isClickable>
          <EvilComposedChart.ActiveDot variant="colored-border" />
          <EvilComposedChart.Dot variant="default" />
        </EvilComposedChart.Line>
      </EvilComposedChart>
    </div>
  )
}

export function EvilRechartsPieDemo() {
  return (
    <div className="h-[320px] w-full">
      <EvilPieChart className="h-full w-full p-2" data={browserData} dataKey="visitors" nameKey="browser" config={browserConfig}>
        <EvilPieChart.Legend isClickable />
        <EvilPieChart.Tooltip />
        <EvilPieChart.Pie isClickable />
      </EvilPieChart>
    </div>
  )
}

export function EvilRechartsRadarDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilRadarChart data={radarData} config={trafficConfig} className="h-full w-full p-2">
        <EvilRadarChart.PolarGrid />
        <EvilRadarChart.PolarAngleAxis dataKey="skill" />
        <EvilRadarChart.Legend isClickable />
        <EvilRadarChart.Tooltip />
        <EvilRadarChart.Radar dataKey="desktop" variant="filled" isClickable>
          <EvilRadarChart.Dot variant="colored-border" />
          <EvilRadarChart.ActiveDot variant="default" />
        </EvilRadarChart.Radar>
        <EvilRadarChart.Radar dataKey="mobile" variant="filled" isClickable>
          <EvilRadarChart.Dot variant="colored-border" />
          <EvilRadarChart.ActiveDot variant="default" />
        </EvilRadarChart.Radar>
      </EvilRadarChart>
    </div>
  )
}

export function EvilRechartsRadialDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilRadialChart className="h-full w-full p-2" data={browserData} nameKey="browser" config={browserConfig} variant="full">
        <EvilRadialChart.Legend isClickable />
        <EvilRadialChart.Tooltip />
        <EvilRadialChart.RadialBar dataKey="visitors" isClickable />
      </EvilRadialChart>
    </div>
  )
}

export function EvilRechartsHeatmapDemo() {
  return (
    <div className="h-[260px] w-full">
      <EvilHeatmapChart className="h-full w-full p-2" data={heatmapData} config={heatmapConfig}>
        <EvilHeatmapChart.Cell dataKey="contributions" />
        <EvilHeatmapChart.MonthLabel />
        <EvilHeatmapChart.DayLabel />
        <EvilHeatmapChart.Tooltip />
        <EvilHeatmapChart.Legend />
      </EvilHeatmapChart>
    </div>
  )
}

export function EvilRechartsSankeyDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilSankeyChart className="h-full w-full p-2" data={sankeyData} config={sankeyConfig}>
        <EvilSankeyChart.Node isClickable>
          <EvilSankeyChart.NodeLabel position="outside" showValues />
        </EvilSankeyChart.Node>
        <EvilSankeyChart.Link variant="source" />
        <EvilSankeyChart.Tooltip />
      </EvilSankeyChart>
    </div>
  )
}
