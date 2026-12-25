import { useMemo, useState } from "react"
import { Plus, Printer, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"

interface InvoiceLine {
  id: string
  description: string
  qty: number
  rate: number
}

const CLIENTS = [
  { id: "c-1", name: "Northstar Labs", email: "ap@northstar.io", address: "420 Market St, San Francisco, CA" },
  { id: "c-2", name: "Meridian Health", email: "finance@meridian.org", address: "88 Congress Ave, Austin, TX" },
  { id: "c-3", name: "Atelier Rosewood", email: "studio@rosewood.co", address: "14 Crosby St, New York, NY" },
]

const fmtMoney = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n)

/**
 * Interactive Invoice Builder absorbed cleanly from studio-admin/invoice.
 * Split form editor paired with live A4 invoice paper preview and automatic calculations.
 */
export function InvoiceBuilderApp() {
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-048")
  const [clientId, setClientId] = useState(CLIENTS[0]!.id)
  const [issueDate, setIssueDate] = useState("2026-12-22")
  const [dueDate, setDueDate] = useState("2027-01-21")
  const [taxRate, setTaxRate] = useState(8.5)
  const [discount, setDiscount] = useState(250)
  const [lines, setLines] = useState<InvoiceLine[]>([
    { id: "l-1", description: "Design System Architecture & OKLCH Tokens", qty: 1, rate: 4800 },
    { id: "l-2", description: "Visual App & Bento Builder Integration", qty: 2, rate: 1650 },
    { id: "l-3", description: "Open-Code Registry & CLI Pipeline Setup", qty: 1, rate: 1400 },
  ])

  const client = CLIENTS.find((c) => c.id === clientId) ?? CLIENTS[0]!

  const totals = useMemo(() => {
    const subtotal = lines.reduce((sum, l) => sum + l.qty * l.rate, 0)
    const afterDiscount = Math.max(0, subtotal - discount)
    const tax = afterDiscount * (taxRate / 100)
    return { subtotal, tax, total: afterDiscount + tax }
  }, [discount, lines, taxRate])

  const updateLine = (id: string, patch: Partial<InvoiceLine>) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  }

  const addLine = () => {
    setLines((prev) => [
      ...prev,
      { id: `l-${Date.now()}`, description: "Additional engineering sprint", qty: 1, rate: 950 },
    ])
  }

  return (
    <div className="bg-background grid min-h-[600px] w-full grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
      {/* Editor column */}
      <section className="border-border flex flex-col gap-5 border-b p-5 lg:border-r lg:border-b-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-semibold tracking-tight">Invoice Builder</h2>
            <p className="text-muted-foreground text-xs">Edit client details, line items, and tax adjustments with live paper preview.</p>
          </div>
          <Button type="button" size="icon-xs" variant="outline" aria-label="Print" title="Print" onClick={() => window.print()}>
            <Printer className="size-3.5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="grid gap-1">
            <Label className="text-xs">Invoice #</Label>
            <Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="h-8 font-mono text-xs" />
          </div>
          <div className="grid gap-1">
            <Label className="text-xs">Client</Label>
            <Select value={clientId} onValueChange={(v) => v && setClientId(v)}>
              <SelectTrigger className="h-8 w-full text-xs">
                <SelectValue>{client.name}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {CLIENTS.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1">
            <Label htmlFor="invoice-issue-date" className="text-xs">Issue Date</Label>
            <DatePicker
              id="invoice-issue-date"
              size="sm"
              value={issueDate}
              onValueChange={setIssueDate}
              placeholder="Select issue date"
            />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="invoice-due-date" className="text-xs">Due Date</Label>
            <DatePicker
              id="invoice-due-date"
              size="sm"
              value={dueDate}
              onValueChange={setDueDate}
              placeholder="Select due date"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Line Items</Label>
            <Button type="button" size="icon-xs" variant="outline" aria-label="Add line" title="Add line" onClick={addLine}>
              <Plus className="size-3.5" />
            </Button>
          </div>
          <div className="flex flex-col gap-2">
            {lines.map((line) => (
              <div key={line.id} className="grid grid-cols-[1fr_64px_92px_28px] items-center gap-2">
                <Input
                  value={line.description}
                  onChange={(e) => updateLine(line.id, { description: e.target.value })}
                  className="h-8 text-xs"
                />
                <Input
                  type="number"
                  min={1}
                  value={line.qty}
                  onChange={(e) => updateLine(line.id, { qty: Math.max(1, Number(e.target.value) || 1) })}
                  className="h-8 text-xs"
                />
                <Input
                  type="number"
                  min={0}
                  value={line.rate}
                  onChange={(e) => updateLine(line.id, { rate: Math.max(0, Number(e.target.value) || 0) })}
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="Remove line"
                  disabled={lines.length <= 1}
                  onClick={() => setLines((prev) => prev.filter((l) => l.id !== line.id))}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1">
            <Label className="text-xs">Tax Rate %</Label>
            <Input
              type="number"
              step="0.5"
              value={taxRate}
              onChange={(e) => setTaxRate(Math.max(0, Number(e.target.value) || 0))}
              className="h-8 text-xs"
            />
          </div>
          <div className="grid gap-1">
            <Label className="text-xs">Discount USD</Label>
            <Input
              type="number"
              value={discount}
              onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
              className="h-8 text-xs"
            />
          </div>
        </div>
      </section>

      {/* Live Paper Preview */}
      <section className="bg-[var(--ui-panel,var(--muted)/35)] flex items-start justify-center p-6">
        <div className="border-border bg-card flex w-full max-w-lg flex-col gap-5 rounded-[var(--ui-radius-panel)] border p-6 shadow-[var(--shadow-sm)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-heading text-lg font-semibold">ui-studio LLC</div>
              <div className="text-muted-foreground text-xs">billing@ui-studio.dev</div>
            </div>
            <div className="text-right">
              <Badge variant="secondary" className="font-mono text-xs">{invoiceNumber}</Badge>
              <div className="text-muted-foreground mt-1 text-[11px]">Due {dueDate}</div>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <div className="workbench-label text-[10px] text-muted-foreground">Bill To</div>
              <div className="mt-1 font-medium">{client.name}</div>
              <div className="text-muted-foreground">{client.email}</div>
              <div className="text-muted-foreground">{client.address}</div>
            </div>
            <div className="text-right">
              <div className="workbench-label text-[10px] text-muted-foreground">Issued</div>
              <div className="mt-1 font-mono">{issueDate}</div>
            </div>
          </div>

          <div className="border-border overflow-hidden rounded-[var(--ui-radius-control)] border text-xs">
            <div className="bg-muted/40 grid grid-cols-[1fr_44px_76px_84px] gap-2 px-3 py-2 font-medium">
              <span>Description</span>
              <span className="text-right">Qty</span>
              <span className="text-right">Rate</span>
              <span className="text-right">Amount</span>
            </div>
            <div className="divide-border divide-y">
              {lines.map((line) => (
                <div key={line.id} className="grid grid-cols-[1fr_44px_76px_84px] gap-2 px-3 py-2">
                  <span className="truncate">{line.description}</span>
                  <span className="text-right tabular-nums">{line.qty}</span>
                  <span className="text-right font-mono tabular-nums">{fmtMoney(line.rate)}</span>
                  <span className="text-right font-mono font-medium tabular-nums">
                    {fmtMoney(line.qty * line.rate)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="ml-auto flex w-56 flex-col gap-1.5 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{fmtMoney(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Discount</span>
              <span className="font-mono tabular-nums">-{fmtMoney(discount)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Tax ({taxRate}%)</span>
              <span className="font-mono tabular-nums">{fmtMoney(totals.tax)}</span>
            </div>
            <Separator className="my-1" />
            <div className="flex justify-between text-sm font-semibold">
              <span>Total Due</span>
              <span className="font-mono tabular-nums">{fmtMoney(totals.total)}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
