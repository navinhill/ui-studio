import type { ComponentType, ReactNode } from "react"
import type { SankeyData as RechartsSankeyData } from "recharts"

export interface ChartConfigItem {
  label?: ReactNode
  icon?: ComponentType
  colors?: {
    light?: string[]
    dark?: string[]
  }
}

export type ChartConfig = Record<string, ChartConfigItem>

export interface HeatmapDatum {
  date: string
  value: number
}

export interface SankeyNode {
  name: string
}

export interface SankeyLink {
  source: number | string
  target: number | string
  value: number
}

export type SankeyData = RechartsSankeyData | { nodes: SankeyNode[]; links: SankeyLink[] }

type ChartSlot = ComponentType<Record<string, unknown>>

type CompoundChart = ChartSlot & {
  Grid: ChartSlot
  XAxis: ChartSlot
  YAxis: ChartSlot
  Brush: ChartSlot
  Legend: ChartSlot
  Tooltip: ChartSlot
  Background: ChartSlot
  Area: ChartSlot
  Bar: ChartSlot
  Line: ChartSlot
  Dot: ChartSlot
  ActiveDot: ChartSlot
  Pie: ChartSlot
  Label: ChartSlot
  PolarGrid: ChartSlot
  PolarAngleAxis: ChartSlot
  Radar: ChartSlot
  RadialBar: ChartSlot
  Cell: ChartSlot
  MonthLabel: ChartSlot
  DayLabel: ChartSlot
  Node: ChartSlot
  NodeLabel: ChartSlot
  Link: ChartSlot
}

export declare const EvilAreaChart: CompoundChart
export declare const EvilBarChart: CompoundChart
export declare const EvilLineChart: CompoundChart
export declare const EvilComposedChart: CompoundChart
export declare const EvilPieChart: CompoundChart
export declare const EvilRadarChart: CompoundChart
export declare const EvilRadialChart: CompoundChart
export declare const EvilHeatmapChart: CompoundChart
export declare const EvilSankeyChart: CompoundChart

export declare const EChartsAreaChart: CompoundChart
export declare const EChartsBarChart: CompoundChart
export declare const EChartsLineChart: CompoundChart
export declare const EChartsComposedChart: CompoundChart
export declare const EChartsPieChart: CompoundChart
export declare const EChartsRadarChart: CompoundChart
export declare const EChartsRadialChart: CompoundChart
export declare const EChartsHeatmapChart: CompoundChart
export declare const EChartsSankeyChart: CompoundChart
