import { lazy, Suspense } from "react"
import { createColumnHelper } from "@tanstack/react-table"
import { ArrowDownLeft, ArrowUpRight, CreditCard, Landmark, Wallet } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ProDataTable, type ProDataTableFeatures } from "@/primitives/data-table/pro-data-table"

const EvilEChartsBar = lazy(() =>
  import("@/showcase/charts/evilcharts-echarts").then((m) => ({ default: m.EvilEChartsBarDemo })),
)

interface LedgerEntry {
  id: string
  date: string
  merchant: string
  category: "Infrastructure" | "Payroll" | "Revenue" | "Software"
  direction: "Inflow" | "Outflow"
  amount: number
  status: "Settled" | "Pending"
}

const LEDGER_DATA: LedgerEntry[] = [
  { id: "tx-1", date: "2026-12-21", merchant: "Stripe Settlement #891", category: "Revenue", direction: "Inflow", amount: 42850, status: "Settled" },
  { id: "tx-2", date: "2026-12-20", merchant: "Cloudflare Workers", category: "Infrastructure", direction: "Outflow", amount: -1420, status: "Settled" },
  { id: "tx-3", date: "2026-12-19", merchant: "Gusto Payroll Run", category: "Payroll", direction: "Outflow", amount: -28400, status: "Settled" },
  { id: "tx-4", date: "2026-12-18", merchant: "Enterprise Invoice #047", category: "Revenue", direction: "Inflow", amount: 18500, status: "Pending" },
  { id: "tx-5", date: "2026-12-16", merchant: "Linear & Figma Seats", category: "Software", direction: "Outflow", amount: -890, status: "Settled" },
  { id: "tx-6", date: "2026-12-14", merchant: "Neon Postgres Cluster", category: "Infrastructure", direction: "Outflow", amount: -640, status: "Settled" },
]

const colHelper = createColumnHelper<ProDataTableFeatures, LedgerEntry>()
const multiFilter = (row: { getValue: (id: string) => unknown }, id: string, val: unknown) =>
  !Array.isArray(val) || val.length === 0 || val.includes(String(row.getValue(id)))

const LEDGER_COLUMNS = colHelper.columns([
  colHelper.accessor("date", {
    id: "date",
    header: "Date",
    size: 115,
    cell: ({ getValue }) => <span className="font-mono text-xs text-muted-foreground">{getValue()}</span>,
  }),
  colHelper.accessor("merchant", {
    id: "merchant",
    header: "Counterparty",
    size: 220,
    cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
  }),
  colHelper.accessor("category", {
    id: "category",
    header: "Category",
    size: 130,
    filterFn: multiFilter,
    cell: ({ getValue }) => <Badge variant="outline">{getValue()}</Badge>,
  }),
  colHelper.accessor("amount", {
    id: "amount",
    header: "Amount",
    size: 130,
    cell: ({ getValue }) => {
      const n = getValue()
      return (
        <span className={"inline-flex items-center gap-1 font-mono tabular-nums " + (n >= 0 ? "text-primary font-medium" : "")}>
          {n >= 0 ? <ArrowDownLeft className="size-3" /> : <ArrowUpRight className="size-3 text-muted-foreground" />}
          {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Math.abs(n))}
        </span>
      )
    },
  }),
  colHelper.accessor("status", {
    id: "status",
    header: "Status",
    size: 110,
    filterFn: multiFilter,
    cell: ({ getValue }) => <Badge variant={getValue() === "Settled" ? "secondary" : "outline"}>{getValue()}</Badge>,
  }),
])

export function FinanceOpsApp() {
  return (
    <div className="bg-background flex w-full flex-col gap-5 p-5">
      <header>
        <h2 className="font-heading text-lg font-semibold tracking-tight">Treasury & Finance Operations</h2>
        <p className="text-muted-foreground text-xs">Operating cash, monthly burn, and exportable transaction ledger.</p>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { title: "Operating Balance", value: "$1,482,910", note: "Checking ·••4821", icon: Landmark },
          { title: "Monthly Net Cashflow", value: "+$61,350", note: "+12.1% vs Nov", icon: Wallet },
          { title: "Corporate Card Spend", value: "$14,280", note: "24% of $60k limit", icon: CreditCard },
        ].map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <CardTitle className="text-muted-foreground text-xs font-medium">{card.title}</CardTitle>
                <Icon className="text-muted-foreground size-4" />
              </CardHeader>
              <CardContent>
                <div className="font-heading text-2xl font-semibold">{card.value}</div>
                <p className="text-muted-foreground mt-1 text-xs">{card.note}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Cashflow Breakdown</CardTitle>
          <CardDescription className="text-xs">ECharts canvas synced live to OKLCH ThemeParams.</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="bg-muted/40 h-56 animate-pulse rounded-md" />}>
            <EvilEChartsBar />
          </Suspense>
        </CardContent>
      </Card>

      <ProDataTable
        title="Transaction Ledger"
        data={LEDGER_DATA}
        columns={LEDGER_COLUMNS}
        getRowId={(r) => r.id}
        searchPlaceholder="Search merchant or category..."
        facetedFilters={[
          {
            columnId: "category",
            label: "Category",
            options: ["Revenue", "Infrastructure", "Payroll", "Software"].map((v) => ({ label: v, value: v })),
          },
          {
            columnId: "status",
            label: "Status",
            options: ["Settled", "Pending"].map((v) => ({ label: v, value: v })),
          },
        ]}
        initialPageSize={6}
        csvFileName="treasury-ledger.csv"
      />
    </div>
  )
}
