import { EChartsAreaChart } from "@/registry/charts/echarts-area-chart"
import { EChartsBarChart } from "@/registry/charts/echarts-bar-chart"
import { EChartsComposedChart } from "@/registry/charts/echarts-composed-chart"
import { EChartsHeatmapChart, type HeatmapDatum } from "@/registry/charts/echarts-heatmap-chart"
import { EChartsLineChart } from "@/registry/charts/echarts-line-chart"
import { EChartsPieChart } from "@/registry/charts/echarts-pie-chart"
import { EChartsRadarChart } from "@/registry/charts/echarts-radar-chart"
import { EChartsRadialChart } from "@/registry/charts/echarts-radial-chart"
import { EChartsSankeyChart, type SankeyData } from "@/registry/charts/echarts-sankey-chart"
import type { ChartConfig } from "@/registry/ui/echarts-chart"

import { useThemeRevision } from "@/theme/theme-sync"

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

const heatmapData = buildContributions(23)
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

export function EvilEChartsAreaDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsAreaChart data={monthlyTraffic} config={trafficConfig} className="h-full w-full p-2" stackType="stacked" xDataKey="month">
        <EChartsAreaChart.Grid />
        <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value: string | number) => String(value).slice(0, 3)} />
        <EChartsAreaChart.Brush formatLabel={(value: string | number) => String(value).slice(0, 3)} />
        <EChartsAreaChart.Legend isClickable />
        <EChartsAreaChart.Tooltip />
        <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
          <EChartsAreaChart.Dot variant="border" />
          <EChartsAreaChart.ActiveDot variant="colored-border" />
        </EChartsAreaChart.Area>
        <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
          <EChartsAreaChart.Dot variant="border" />
          <EChartsAreaChart.ActiveDot variant="colored-border" />
        </EChartsAreaChart.Area>
      </EChartsAreaChart>
    </div>
  )
}

export function EvilEChartsBarDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsBarChart data={monthlyTraffic} config={trafficConfig} className="h-full w-full p-2" xDataKey="month">
        <EChartsBarChart.Grid />
        <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value: string | number) => String(value).slice(0, 3)} />
        <EChartsBarChart.Brush formatLabel={(value: string | number) => String(value).slice(0, 3)} />
        <EChartsBarChart.Legend isClickable />
        <EChartsBarChart.Tooltip />
        <EChartsBarChart.Bar dataKey="desktop" variant="default" isClickable />
        <EChartsBarChart.Bar dataKey="mobile" variant="default" isClickable />
      </EChartsBarChart>
    </div>
  )
}

export function EvilEChartsLineDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsLineChart data={monthlyTraffic} config={trafficConfig} className="h-full w-full p-2" xDataKey="month">
        <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value: string | number) => String(value).slice(0, 3)} />
        <EChartsLineChart.Brush formatLabel={(value: string | number) => String(value).slice(0, 3)} />
        <EChartsLineChart.Legend isClickable />
        <EChartsLineChart.Tooltip />
        <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
          <EChartsLineChart.Dot variant="border" />
          <EChartsLineChart.ActiveDot variant="colored-border" />
        </EChartsLineChart.Line>
        <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
          <EChartsLineChart.Dot variant="border" />
          <EChartsLineChart.ActiveDot variant="colored-border" />
        </EChartsLineChart.Line>
      </EChartsLineChart>
    </div>
  )
}

export function EvilEChartsComposedDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsComposedChart data={revenueData} config={revenueConfig} className="h-full w-full p-2" xDataKey="month">
        <EChartsComposedChart.Grid />
        <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value: string | number) => String(value).slice(0, 3)} />
        <EChartsComposedChart.Brush formatLabel={(value: string | number) => String(value).slice(0, 3)} />
        <EChartsComposedChart.Legend isClickable />
        <EChartsComposedChart.Tooltip />
        <EChartsComposedChart.Bar dataKey="revenue" isClickable />
        <EChartsComposedChart.Line dataKey="profit" isClickable>
          <EChartsComposedChart.ActiveDot variant="colored-border" />
          <EChartsComposedChart.Dot variant="default" />
        </EChartsComposedChart.Line>
      </EChartsComposedChart>
    </div>
  )
}

export function EvilEChartsPieDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[320px] w-full" key={rev}>
      <EChartsPieChart className="h-full w-full p-2" data={browserData} dataKey="visitors" nameKey="browser" config={browserConfig}>
        <EChartsPieChart.Legend isClickable />
        <EChartsPieChart.Tooltip />
        <EChartsPieChart.Pie isClickable />
      </EChartsPieChart>
    </div>
  )
}

export function EvilEChartsRadarDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsRadarChart data={radarData} config={trafficConfig} className="h-full w-full p-2">
        <EChartsRadarChart.PolarGrid />
        <EChartsRadarChart.PolarAngleAxis dataKey="skill" />
        <EChartsRadarChart.Legend isClickable />
        <EChartsRadarChart.Tooltip />
        <EChartsRadarChart.Radar dataKey="desktop" variant="filled" isClickable>
          <EChartsRadarChart.Dot variant="colored-border" />
          <EChartsRadarChart.ActiveDot variant="default" />
        </EChartsRadarChart.Radar>
        <EChartsRadarChart.Radar dataKey="mobile" variant="filled" isClickable>
          <EChartsRadarChart.Dot variant="colored-border" />
          <EChartsRadarChart.ActiveDot variant="default" />
        </EChartsRadarChart.Radar>
      </EChartsRadarChart>
    </div>
  )
}

export function EvilEChartsRadialDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsRadialChart className="h-full w-full p-2" data={browserData} nameKey="browser" config={browserConfig} variant="full">
        <EChartsRadialChart.Legend isClickable />
        <EChartsRadialChart.Tooltip />
        <EChartsRadialChart.RadialBar dataKey="visitors" isClickable />
      </EChartsRadialChart>
    </div>
  )
}

export function EvilEChartsHeatmapDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[260px] w-full" key={rev}>
      <EChartsHeatmapChart className="h-full w-full p-2" data={heatmapData} config={heatmapConfig}>
        <EChartsHeatmapChart.Cell dataKey="contributions" />
        <EChartsHeatmapChart.MonthLabel />
        <EChartsHeatmapChart.DayLabel />
        <EChartsHeatmapChart.Tooltip />
        <EChartsHeatmapChart.Legend />
      </EChartsHeatmapChart>
    </div>
  )
}

export function EvilEChartsSankeyDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsSankeyChart className="h-full w-full p-2" data={sankeyData} config={sankeyConfig}>
        <EChartsSankeyChart.Node isClickable>
          <EChartsSankeyChart.NodeLabel position="outside" showValues />
        </EChartsSankeyChart.Node>
        <EChartsSankeyChart.Link variant="source" />
        <EChartsSankeyChart.Tooltip />
      </EChartsSankeyChart>
    </div>
  )
}
