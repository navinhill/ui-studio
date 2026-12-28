import { EvilAreaChart } from "@/registry/charts/recharts-area-chart"
import { EvilBarChart } from "@/registry/charts/recharts-bar-chart"
import { EvilComposedChart } from "@/registry/charts/recharts-composed-chart"
import { EvilHeatmapChart, type HeatmapDatum } from "@/registry/charts/recharts-heatmap-chart"
import { EvilLineChart } from "@/registry/charts/recharts-line-chart"
import { EvilPieChart } from "@/registry/charts/recharts-pie-chart"
import { EvilRadarChart } from "@/registry/charts/recharts-radar-chart"
import { EvilRadialChart } from "@/registry/charts/recharts-radial-chart"
import { EvilSankeyChart } from "@/registry/charts/recharts-sankey-chart"
import { EChartsAreaChart } from "@/registry/charts/echarts-area-chart"
import { EChartsBarChart } from "@/registry/charts/echarts-bar-chart"
import { EChartsComposedChart } from "@/registry/charts/echarts-composed-chart"
import { EChartsLineChart } from "@/registry/charts/echarts-line-chart"
import { EChartsPieChart } from "@/registry/charts/echarts-pie-chart"
import { EChartsRadarChart } from "@/registry/charts/echarts-radar-chart"
import { EChartsRadialChart } from "@/registry/charts/echarts-radial-chart"
import { EChartsSankeyChart, type SankeyData as EChartsSankeyData } from "@/registry/charts/echarts-sankey-chart"
import type { ChartConfig as RechartsConfig } from "@/registry/ui/recharts-chart"
import type { ChartConfig as EChartsConfig } from "@/registry/ui/echarts-chart"
import type { SankeyData } from "recharts"

import { useThemeRevision } from "@/theme/theme-sync"

const tokenColor = (slot: 1 | 2 | 3 | 4 | 5) => ({
  light: [`var(--chart-${slot})`],
  dark: [`var(--chart-${slot})`],
})

const monthlyData = [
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

const trafficConfig = {
  desktop: { label: "Desktop", colors: tokenColor(1) },
  mobile: { label: "Mobile", colors: tokenColor(2) },
} satisfies RechartsConfig & EChartsConfig

const revenueConfig = {
  revenue: { label: "Revenue", colors: tokenColor(1) },
  profit: { label: "Profit", colors: tokenColor(3) },
} satisfies RechartsConfig & EChartsConfig

const shareData = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
  { browser: "edge", visitors: 173 },
  { browser: "other", visitors: 90 },
]

const shareConfig = {
  chrome: { label: "Chrome", colors: tokenColor(1) },
  safari: { label: "Safari", colors: tokenColor(2) },
  firefox: { label: "Firefox", colors: tokenColor(3) },
  edge: { label: "Edge", colors: tokenColor(4) },
  other: { label: "Other", colors: tokenColor(5) },
} satisfies RechartsConfig & EChartsConfig

const radarData = [
  { skill: "Design", desktop: 186, mobile: 110 },
  { skill: "Tokens", desktop: 305, mobile: 215 },
  { skill: "Motion", desktop: 237, mobile: 160 },
  { skill: "A11y", desktop: 265, mobile: 210 },
  { skill: "Charts", desktop: 240, mobile: 175 },
  { skill: "Forms", desktop: 220, mobile: 185 },
]

function buildActivity(seed: number): HeatmapDatum[] {
  let state = seed
  const rand = () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
  const end = Date.UTC(2026, 11, 15)
  const out: HeatmapDatum[] = []
  for (let i = 180; i >= 0; i--) {
    const day = new Date(end - i * 86_400_000)
    if (rand() > 0.72) continue
    out.push({ date: day.toISOString().slice(0, 10), value: Math.round(rand() * 12) + 1 })
  }
  return out
}

const activityHeatmap = buildActivity(47)
const activityConfig = {
  contributions: {
    label: "Workouts",
    colors: {
      light: [
        "color-mix(in oklab, var(--chart-2) 22%, var(--background))",
        "color-mix(in oklab, var(--chart-2) 48%, var(--background))",
        "color-mix(in oklab, var(--chart-2) 74%, var(--background))",
        "var(--chart-2)",
      ],
      dark: [
        "color-mix(in oklab, var(--chart-2) 24%, var(--background))",
        "color-mix(in oklab, var(--chart-2) 50%, var(--background))",
        "color-mix(in oklab, var(--chart-2) 76%, var(--background))",
        "var(--chart-2)",
      ],
    },
  },
} satisfies RechartsConfig

const sankeyData: SankeyData & EChartsSankeyData = {
  nodes: [
    { name: "Search" },
    { name: "Social" },
    { name: "Direct" },
    { name: "Docs" },
    { name: "Builder" },
    { name: "Export" },
    { name: "Deploy" },
  ],
  links: [
    { source: 0, target: 3, value: 36000 },
    { source: 1, target: 3, value: 22000 },
    { source: 2, target: 4, value: 19000 },
    { source: 3, target: 4, value: 44000 },
    { source: 4, target: 5, value: 41000 },
    { source: 5, target: 6, value: 33000 },
  ],
}

const sankeyConfig = {
  Search: { label: "Search", colors: tokenColor(1) },
  Social: { label: "Social", colors: tokenColor(2) },
  Direct: { label: "Direct", colors: tokenColor(3) },
  Docs: { label: "Docs", colors: tokenColor(4) },
  Builder: { label: "Builder", colors: tokenColor(1) },
  Export: { label: "Export", colors: tokenColor(2) },
  Deploy: { label: "Deploy", colors: tokenColor(3) },
} satisfies RechartsConfig & EChartsConfig

// --- Area Variants ---

export function EvilAreaHatchedDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilAreaChart data={monthlyData} config={trafficConfig} className="h-full w-full p-2" xDataKey="month">
        <EvilAreaChart.Grid />
        <EvilAreaChart.XAxis dataKey="month" tickFormatter={(v: string | number) => String(v).slice(0, 3)} />
        <EvilAreaChart.Legend isClickable />
        <EvilAreaChart.Tooltip variant="frosted-glass" />
        <EvilAreaChart.Area dataKey="desktop" variant="hatched" isClickable />
        <EvilAreaChart.Area dataKey="mobile" variant="dotted" isClickable />
      </EvilAreaChart>
    </div>
  )
}

export function EvilAreaDashedBumpDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsAreaChart data={monthlyData} config={trafficConfig} className="h-full w-full p-2" stackType="expanded" xDataKey="month">
        <EChartsAreaChart.Grid />
        <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(v: string | number) => String(v).slice(0, 3)} />
        <EChartsAreaChart.Legend isClickable />
        <EChartsAreaChart.Tooltip variant="frosted-glass" />
        <EChartsAreaChart.Area dataKey="desktop" variant="dotted" strokeVariant="animated-dashed" isClickable />
        <EChartsAreaChart.Area dataKey="mobile" variant="gradient" strokeVariant="dashed" isClickable />
      </EChartsAreaChart>
    </div>
  )
}

// --- Bar Variants ---

export function EvilBarHatchedDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilBarChart data={monthlyData} config={trafficConfig} className="h-full w-full p-2" xDataKey="month">
        <EvilBarChart.Grid />
        <EvilBarChart.XAxis dataKey="month" tickFormatter={(v: string | number) => String(v).slice(0, 3)} />
        <EvilBarChart.Legend isClickable />
        <EvilBarChart.Tooltip variant="frosted-glass" />
        <EvilBarChart.Bar dataKey="desktop" variant="hatched" isClickable />
        <EvilBarChart.Bar dataKey="mobile" variant="duotone" isClickable />
      </EvilBarChart>
    </div>
  )
}

export function EvilBarGlowingStackedDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsBarChart data={monthlyData} config={trafficConfig} className="h-full w-full p-2" stackType="stacked" xDataKey="month">
        <EChartsBarChart.Grid />
        <EChartsBarChart.XAxis dataKey="month" tickFormatter={(v: string | number) => String(v).slice(0, 3)} />
        <EChartsBarChart.Legend isClickable />
        <EChartsBarChart.Tooltip />
        <EChartsBarChart.Bar dataKey="desktop" variant="gradient" isClickable />
        <EChartsBarChart.Bar dataKey="mobile" variant="duotone" isClickable />
      </EChartsBarChart>
    </div>
  )
}

export function EvilBarHorizontalStripedDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilBarChart data={monthlyData.slice(0, 7)} config={trafficConfig} className="h-full w-full p-2" layout="horizontal" xDataKey="month">
        <EvilBarChart.Grid />
        <EvilBarChart.XAxis dataKey="month" tickFormatter={(v: string | number) => String(v).slice(0, 3)} />
        <EvilBarChart.Legend isClickable />
        <EvilBarChart.Tooltip />
        <EvilBarChart.Bar dataKey="desktop" variant="stripped" isClickable />
        <EvilBarChart.Bar dataKey="mobile" variant="gradient" isClickable />
      </EvilBarChart>
    </div>
  )
}

// --- Line Variants ---

export function EvilLineAnimatedDashedDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilLineChart data={monthlyData} config={trafficConfig} className="h-full w-full p-2" xDataKey="month">
        <EvilLineChart.Grid />
        <EvilLineChart.XAxis dataKey="month" tickFormatter={(v: string | number) => String(v).slice(0, 3)} />
        <EvilLineChart.Legend isClickable />
        <EvilLineChart.Tooltip variant="frosted-glass" />
        <EvilLineChart.Line dataKey="desktop" strokeVariant="animated-dashed" isClickable>
          <EvilLineChart.Dot variant="ping" />
          <EvilLineChart.ActiveDot variant="colored-border" />
        </EvilLineChart.Line>
        <EvilLineChart.Line dataKey="mobile" strokeVariant="dashed" isClickable>
          <EvilLineChart.Dot variant="border" />
          <EvilLineChart.ActiveDot variant="default" />
        </EvilLineChart.Line>
      </EvilLineChart>
    </div>
  )
}

export function EvilLineStepEChartsDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsLineChart data={monthlyData} config={trafficConfig} className="h-full w-full p-2" xDataKey="month">
        <EChartsLineChart.Grid />
        <EChartsLineChart.XAxis dataKey="month" tickFormatter={(v: string | number) => String(v).slice(0, 3)} />
        <EChartsLineChart.Legend isClickable />
        <EChartsLineChart.Tooltip variant="frosted-glass" />
        <EChartsLineChart.Line dataKey="desktop" strokeVariant="animated-dashed" isClickable>
          <EChartsLineChart.Dot variant="ping" />
        </EChartsLineChart.Line>
        <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
          <EChartsLineChart.Dot variant="colored-border" />
        </EChartsLineChart.Line>
      </EChartsLineChart>
    </div>
  )
}

// --- Composed Variants ---

export function EvilComposedHatchedDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilComposedChart data={revenueData} config={revenueConfig} className="h-full w-full p-2" xDataKey="month">
        <EvilComposedChart.Grid />
        <EvilComposedChart.XAxis dataKey="month" tickFormatter={(v: string | number) => String(v).slice(0, 3)} />
        <EvilComposedChart.Legend isClickable />
        <EvilComposedChart.Tooltip variant="frosted-glass" />
        <EvilComposedChart.Bar dataKey="revenue" variant="hatched" isClickable />
        <EvilComposedChart.Line dataKey="profit" strokeVariant="animated-dashed" isClickable>
          <EvilComposedChart.Dot variant="ping" />
        </EvilComposedChart.Line>
      </EvilComposedChart>
    </div>
  )
}

export function EvilComposedDuotoneEChartsDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsComposedChart data={revenueData} config={revenueConfig} className="h-full w-full p-2" xDataKey="month">
        <EChartsComposedChart.Grid />
        <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(v: string | number) => String(v).slice(0, 3)} />
        <EChartsComposedChart.Legend isClickable />
        <EChartsComposedChart.Tooltip variant="frosted-glass" />
        <EChartsComposedChart.Bar dataKey="revenue" variant="duotone" isClickable />
        <EChartsComposedChart.Line dataKey="profit" strokeVariant="dashed" isClickable>
          <EChartsComposedChart.Dot variant="colored-border" />
        </EChartsComposedChart.Line>
      </EChartsComposedChart>
    </div>
  )
}

// --- Pie & Donut Variants ---

export function EvilPieDonutPaddedDemo() {
  return (
    <div className="h-[320px] w-full">
      <EvilPieChart className="h-full w-full p-2" data={shareData} dataKey="visitors" nameKey="browser" config={shareConfig}>
        <EvilPieChart.Legend isClickable />
        <EvilPieChart.Tooltip variant="frosted-glass" />
        <EvilPieChart.Pie innerRadius="52%" paddingAngle={5} cornerRadius={8} isClickable />
      </EvilPieChart>
    </div>
  )
}

export function EvilPieDonutEChartsDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[320px] w-full" key={rev}>
      <EChartsPieChart className="h-full w-full p-2" data={shareData} dataKey="visitors" nameKey="browser" config={shareConfig}>
        <EChartsPieChart.Legend isClickable />
        <EChartsPieChart.Tooltip variant="frosted-glass" />
        <EChartsPieChart.Pie innerRadius="55%" paddingAngle={4} cornerRadius={6} isClickable />
      </EChartsPieChart>
    </div>
  )
}

// --- Radar Variants ---

export function EvilRadarLinesOnlyDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilRadarChart data={radarData} config={trafficConfig} className="h-full w-full p-2">
        <EvilRadarChart.PolarGrid gridType="circle" />
        <EvilRadarChart.PolarAngleAxis dataKey="skill" />
        <EvilRadarChart.Legend isClickable />
        <EvilRadarChart.Tooltip variant="frosted-glass" />
        <EvilRadarChart.Radar dataKey="desktop" variant="lines" isClickable>
          <EvilRadarChart.Dot variant="ping" />
        </EvilRadarChart.Radar>
        <EvilRadarChart.Radar dataKey="mobile" variant="lines" isClickable>
          <EvilRadarChart.Dot variant="border" />
        </EvilRadarChart.Radar>
      </EvilRadarChart>
    </div>
  )
}

export function EvilRadarCircleEChartsDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsRadarChart data={radarData} config={trafficConfig} className="h-full w-full p-2">
        <EChartsRadarChart.PolarGrid gridType="circle" />
        <EChartsRadarChart.PolarAngleAxis dataKey="skill" />
        <EChartsRadarChart.Legend isClickable />
        <EChartsRadarChart.Tooltip variant="frosted-glass" />
        <EChartsRadarChart.Radar dataKey="desktop" variant="lines" isClickable>
          <EChartsRadarChart.Dot variant="colored-border" />
        </EChartsRadarChart.Radar>
        <EChartsRadarChart.Radar dataKey="mobile" variant="filled" isClickable />
      </EChartsRadarChart>
    </div>
  )
}

// --- Radial Variants ---

export function EvilRadialSemiDemo() {
  return (
    <div className="h-[320px] w-full">
      <EvilRadialChart className="h-full w-full p-2" data={shareData} nameKey="browser" config={shareConfig} variant="semi">
        <EvilRadialChart.Legend isClickable />
        <EvilRadialChart.Tooltip variant="frosted-glass" />
        <EvilRadialChart.RadialBar dataKey="visitors" isClickable />
      </EvilRadialChart>
    </div>
  )
}

export function EvilRadialSemiEChartsDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[320px] w-full" key={rev}>
      <EChartsRadialChart className="h-full w-full p-2" data={shareData} nameKey="browser" config={shareConfig} variant="semi">
        <EChartsRadialChart.Legend isClickable />
        <EChartsRadialChart.Tooltip variant="frosted-glass" />
        <EChartsRadialChart.RadialBar dataKey="visitors" isClickable />
      </EChartsRadialChart>
    </div>
  )
}

// --- Heatmap Variants ---

export function EvilHeatmapRoundedDemo() {
  return (
    <div className="h-[260px] w-full">
      <EvilHeatmapChart className="h-full w-full p-2" data={activityHeatmap} config={activityConfig}>
        <EvilHeatmapChart.Cell dataKey="contributions" radius={6} />
        <EvilHeatmapChart.MonthLabel />
        <EvilHeatmapChart.DayLabel />
        <EvilHeatmapChart.Tooltip variant="frosted-glass" />
        <EvilHeatmapChart.Legend />
      </EvilHeatmapChart>
    </div>
  )
}

// --- Sankey Variants ---

export function EvilSankeyGradientDemo() {
  return (
    <div className="h-[340px] w-full">
      <EvilSankeyChart className="h-full w-full p-2" data={sankeyData} config={sankeyConfig}>
        <EvilSankeyChart.Node isClickable>
          <EvilSankeyChart.NodeLabel position="inside" showValues />
        </EvilSankeyChart.Node>
        <EvilSankeyChart.Link variant="gradient" />
        <EvilSankeyChart.Tooltip variant="frosted-glass" />
      </EvilSankeyChart>
    </div>
  )
}

export function EvilSankeySolidEChartsDemo() {
  const rev = useThemeRevision()
  return (
    <div className="h-[340px] w-full" key={rev}>
      <EChartsSankeyChart className="h-full w-full p-2" data={sankeyData} config={sankeyConfig}>
        <EChartsSankeyChart.Node isClickable>
          <EChartsSankeyChart.NodeLabel position="outside" showValues />
        </EChartsSankeyChart.Node>
        <EChartsSankeyChart.Link variant="solid" />
        <EChartsSankeyChart.Tooltip variant="frosted-glass" />
      </EChartsSankeyChart>
    </div>
  )
}
