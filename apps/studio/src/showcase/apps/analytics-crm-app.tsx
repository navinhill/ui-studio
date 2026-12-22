import { lazy, Suspense, useState } from "react"
import { createColumnHelper } from "@tanstack/react-table"
import { ArrowUpRight, DollarSign, TrendingUp, Users } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ProDataTable, type ProDataTableFeatures } from "@/primitives/data-table/pro-data-table"

const EvilRechartsArea = lazy(() =>
  import("@/showcase/charts/evilcharts-recharts").then((m) => ({ default: m.EvilRechartsAreaDemo })),
)
const TanStackGroupedBar = lazy(() =>
  import("@/showcase/charts/tanstack-charts").then((m) => ({ default: m.TanStackGroupedBarDemo })),
)

interface CrmAccount {
  id: string
  company: string
  stage: "Discovery" | "Proposal" | "Negotiation" | "Closed Won"
  owner: string
  arr: number
  health: "Healthy" | "Watch" | "Expansion"
}

const CRM_ACCOUNTS: CrmAccount[] = [
  { id: "acc-1", company: "Northstar Labs", stage: "Closed Won", owner: "Elena R.", arr: 84000, health: "Expansion" },
  { id: "acc-2", company: "Meridian Health", stage: "Negotiation", owner: "Marcus V.", arr: 126000, health: "Healthy" },
  { id: "acc-3", company: "Helios Robotics", stage: "Proposal", owner: "Sora T.", arr: 62000, health: "Healthy" },
  { id: "acc-4", company: "Atelier Rosewood", stage: "Closed Won", owner: "Elena R.", arr: 48000, health: "Expansion" },
  { id: "acc-5", company: "Cobalt Logistics", stage: "Discovery", owner: "Jordan W.", arr: 95000, health: "Watch" },
  { id: "acc-6", company: "Vanguard Bio", stage: "Negotiation", owner: "Marcus V.", arr: 152000, health: "Healthy" },
]

const colHelper = createColumnHelper<ProDataTableFeatures, CrmAccount>()
const multiFilter = (row: { getValue: (id: string) => unknown }, id: string, val: unknown) =>
  !Array.isArray(val) || val.length === 0 || val.includes(String(row.getValue(id)))

const CRM_COLUMNS = colHelper.columns([
  colHelper.accessor("company", {
    id: "company",
    header: "Account",
    size: 190,
    cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
  }),
  colHelper.accessor("stage", {
    id: "stage",
    header: "Stage",
    size: 135,
    filterFn: multiFilter,
    cell: ({ getValue }) => <Badge variant="secondary">{getValue()}</Badge>,
  }),
  colHelper.accessor("owner", {
    id: "owner",
    header: "Owner",
    size: 120,
  }),
  colHelper.accessor("arr", {
    id: "arr",
    header: "ARR",
    size: 120,
    cell: ({ getValue }) => (
      <span className="font-mono tabular-nums">
        {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(getValue())}
      </span>
    ),
  }),
  colHelper.accessor("health", {
    id: "health",
    header: "Health",
    size: 115,
    filterFn: multiFilter,
    cell: ({ getValue }) => {
      const v = getValue()
      return <Badge variant={v === "Watch" ? "destructive" : "outline"}>{v}</Badge>
    },
  }),
])

export function AnalyticsCrmApp() {
  const [chartTab, setChartTab] = useState<"revenue" | "pipeline">("revenue")

  return (
    <div className="bg-background flex w-full flex-col gap-5 p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-lg font-semibold tracking-tight">Revenue Analytics & CRM</h2>
          <p className="text-muted-foreground text-xs">Unified KPIs, multi-engine charts, and filterable account pipeline.</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="xs"
            variant={chartTab === "revenue" ? "secondary" : "ghost"}
            onClick={() => setChartTab("revenue")}
          >
            Revenue Trend
          </Button>
          <Button
            type="button"
            size="xs"
            variant={chartTab === "pipeline" ? "secondary" : "ghost"}
            onClick={() => setChartTab("pipeline")}
          >
            Pipeline Cohort
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: "Annual Recurring Revenue", value: "$567,000", delta: "+18.4%", icon: DollarSign },
          { label: "Weighted Pipeline", value: "$435,000", delta: "+9.2%", icon: TrendingUp },
          { label: "Enterprise Accounts", value: "42", delta: "+6 QoQ", icon: Users },
        ].map((kpi) => {
          const Icon = kpi.icon
          return (
            <Card key={kpi.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <CardTitle className="text-muted-foreground text-xs font-medium">{kpi.label}</CardTitle>
                <Icon className="text-muted-foreground size-4" />
              </CardHeader>
              <CardContent className="flex items-baseline justify-between">
                <span className="font-heading text-2xl font-semibold">{kpi.value}</span>
                <Badge variant="secondary" className="gap-0.5 text-[10px]">
                  <ArrowUpRight className="size-3" /> {kpi.delta}
                </Badge>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">
            {chartTab === "revenue" ? "Monthly Recurring Revenue" : "Pipeline Conversion by Quarter"}
          </CardTitle>
          <CardDescription className="text-xs">
            Live theme-synced chart powered by EvilCharts and TanStack Charts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="bg-muted/40 h-56 animate-pulse rounded-md" />}>
            {chartTab === "revenue" ? <EvilRechartsArea /> : <TanStackGroupedBar />}
          </Suspense>
        </CardContent>
      </Card>

      <ProDataTable
        title="Active Accounts"
        data={CRM_ACCOUNTS}
        columns={CRM_COLUMNS}
        getRowId={(row) => row.id}
        searchPlaceholder="Search accounts or owners..."
        facetedFilters={[
          {
            columnId: "stage",
            label: "Stage",
            options: ["Discovery", "Proposal", "Negotiation", "Closed Won"].map((v) => ({ label: v, value: v })),
          },
          {
            columnId: "health",
            label: "Health",
            options: ["Healthy", "Expansion", "Watch"].map((v) => ({ label: v, value: v })),
          },
        ]}
        initialPageSize={6}
        csvFileName="crm-accounts.csv"
      />
    </div>
  )
}
