import { useCallback, useMemo, useState, type KeyboardEvent } from "react"
import { Copy, Plus, Rows3, Search, Trash2 } from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Checkbox } from "@/registry/bases/base/ui/checkbox"
import { Input } from "@/registry/bases/base/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"

type RowHeight = "short" | "medium" | "tall"

interface GridRow {
  id: string
  account: string
  stage: "Lead" | "Qualified" | "Proposal" | "Closed Won"
  arr: number
  owner: string
  active: boolean
  renewalDate: string
  website: string
}

const INITIAL_ROWS: GridRow[] = [
  { id: "r1", account: "Northstar Labs", stage: "Closed Won", arr: 84000, owner: "Elena Vance", active: true, renewalDate: "2027-03-15", website: "northstar.dev" },
  { id: "r2", account: "Vellum Systems", stage: "Proposal", arr: 52000, owner: "Marcus Reid", active: true, renewalDate: "2027-01-20", website: "vellum.io" },
  { id: "r3", account: "Meridian Cloud", stage: "Qualified", arr: 118000, owner: "Priya Nair", active: true, renewalDate: "2027-05-01", website: "meridian.cloud" },
  { id: "r4", account: "Kestrel Robotics", stage: "Lead", arr: 36000, owner: "Liam Chen", active: false, renewalDate: "2027-02-11", website: "kestrel.ai" },
  { id: "r5", account: "Atelier Foundry", stage: "Closed Won", arr: 64000, owner: "Sora Takahashi", active: true, renewalDate: "2027-06-30", website: "atelier.design" },
  { id: "r6", account: "Solstice Health", stage: "Proposal", arr: 92000, owner: "Devon Brooks", active: true, renewalDate: "2027-04-08", website: "solstice.med" },
  { id: "r7", account: "Opal Telemetry", stage: "Qualified", arr: 47000, owner: "Elena Vance", active: false, renewalDate: "2027-03-28", website: "opal.metrics" },
  { id: "r8", account: "Cinder Commerce", stage: "Closed Won", arr: 135000, owner: "Marcus Reid", active: true, renewalDate: "2027-07-19", website: "cinder.shop" },
]

const COLUMNS = [
  { key: "account", label: "Account", type: "text" },
  { key: "stage", label: "Stage", type: "select" },
  { key: "arr", label: "ARR ($)", type: "number" },
  { key: "owner", label: "Owner", type: "text" },
  { key: "active", label: "Active", type: "checkbox" },
  { key: "renewalDate", label: "Renewal", type: "date" },
  { key: "website", label: "Domain", type: "url" },
] as const

const STAGES: GridRow["stage"][] = ["Lead", "Qualified", "Proposal", "Closed Won"]

const ROW_HEIGHT_CLASS: Record<RowHeight, string> = {
  short: "h-9",
  medium: "h-11",
  tall: "h-14",
}

export function TablecnDataGridDemo() {
  const [rows, setRows] = useState<GridRow[]>(INITIAL_ROWS)
  const [focused, setFocused] = useState<{ r: number; c: number }>({ r: 0, c: 0 })
  const [editing, setEditing] = useState<{ r: number; c: number } | null>(null)
  const [search, setSearch] = useState("")
  const [rowHeight, setRowHeight] = useState<RowHeight>("short")
  const [copiedNotice, setCopiedNotice] = useState("")

  const visibleRows = useMemo(() => {
    if (!search.trim()) return rows
    const q = search.trim().toLowerCase()
    return rows.filter((row) => Object.values(row).some((v) => String(v).toLowerCase().includes(q)))
  }, [rows, search])

  const updateCell = useCallback(<K extends keyof GridRow>(rowId: string, key: K, value: GridRow[K]) => {
    setRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, [key]: value } : r)))
  }, [])

  const handleGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (editing) {
      if (e.key === "Escape") {
        setEditing(null)
        e.preventDefault()
      }
      return
    }
    const maxR = visibleRows.length - 1
    const maxC = COLUMNS.length - 1
    if (e.key === "ArrowDown") {
      setFocused((p) => ({ ...p, r: Math.min(maxR, p.r + 1) }))
      e.preventDefault()
    } else if (e.key === "ArrowUp") {
      setFocused((p) => ({ ...p, r: Math.max(0, p.r - 1) }))
      e.preventDefault()
    } else if (e.key === "ArrowRight" || e.key === "Tab") {
      setFocused((p) => ({ ...p, c: Math.min(maxC, p.c + 1) }))
      e.preventDefault()
    } else if (e.key === "ArrowLeft") {
      setFocused((p) => ({ ...p, c: Math.max(0, p.c - 1) }))
      e.preventDefault()
    } else if (e.key === "Enter") {
      const col = COLUMNS[focused.c]
      const row = visibleRows[focused.r]
      if (col && row) {
        if (col.type === "checkbox") updateCell(row.id, "active", !row.active)
        else setEditing(focused)
      }
      e.preventDefault()
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c") {
      const row = visibleRows[focused.r]
      const col = COLUMNS[focused.c]
      if (row && col) {
        void navigator.clipboard?.writeText(String(row[col.key]))
        setCopiedNotice(`Copied "${row[col.key]}"`)
        window.setTimeout(() => setCopiedNotice(""), 1600)
      }
    }
  }

  const addRow = () => {
    const next: GridRow = {
      id: `r${Date.now()}`,
      account: "New Workspace",
      stage: "Lead",
      arr: 25000,
      owner: "Elena Vance",
      active: true,
      renewalDate: "2027-08-01",
      website: "example.dev",
    }
    setRows((prev) => [...prev, next])
  }

  const copyAllTsv = () => {
    const header = COLUMNS.map((c) => c.label).join("\t")
    const lines = visibleRows.map((r) => COLUMNS.map((c) => String(r[c.key])).join("\t"))
    void navigator.clipboard?.writeText([header, ...lines].join("\n"))
    setCopiedNotice(`Copied ${visibleRows.length} rows as TSV`)
    window.setTimeout(() => setCopiedNotice(""), 1800)
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 text-card-foreground">
      {/* Spreadsheet Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find in grid..."
              className="h-8 w-52 pl-8 text-xs"
            />
          </div>
          <Select value={rowHeight} onValueChange={(v) => setRowHeight(v as RowHeight)}>
            <SelectTrigger className="h-8 w-32 text-xs" aria-label="Row height">
              <Rows3 className="mr-1.5 size-3.5 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="short">Short rows</SelectItem>
              <SelectItem value="medium">Medium rows</SelectItem>
              <SelectItem value="tall">Tall rows</SelectItem>
            </SelectContent>
          </Select>
          {copiedNotice ? <Badge variant="secondary" className="text-[11px]">{copiedNotice}</Badge> : null}
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="icon-sm" variant="outline" aria-label="Copy TSV" title="Copy TSV" onClick={copyAllTsv}>
            <Copy className="size-3.5" />
          </Button>
          <Button size="icon-sm" aria-label="Add row" title="Add row" onClick={addRow}>
            <Plus className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Keyboard-navigable Spreadsheet Grid */}
      <div
        tabIndex={0}
        onKeyDown={handleGridKeyDown}
        role="grid"
        aria-label="tablecn spreadsheet data grid"
        className="overflow-x-auto rounded-[var(--ui-radius-control)] border border-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="w-10 border-r border-border px-2.5 py-2 text-center font-mono text-[10px] text-muted-foreground">#</th>
              {COLUMNS.map((col) => (
                <th key={col.key} className="border-r border-border px-3 py-2 font-medium text-muted-foreground last:border-r-0">
                  {col.label}
                </th>
              ))}
              <th className="w-10 px-2 py-2" />
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, rIdx) => (
              <tr key={row.id} className={"border-b border-border/70 last:border-b-0 " + ROW_HEIGHT_CLASS[rowHeight]}>
                <td className="border-r border-border/70 bg-muted/20 px-2.5 text-center font-mono text-[10px] text-muted-foreground">
                  {rIdx + 1}
                </td>
                {COLUMNS.map((col, cIdx) => {
                  const isFocused = focused.r === rIdx && focused.c === cIdx
                  const isEditing = editing?.r === rIdx && editing?.c === cIdx

                  return (
                    <td
                      key={col.key}
                      onClick={() => setFocused({ r: rIdx, c: cIdx })}
                      onDoubleClick={() => col.type !== "checkbox" && setEditing({ r: rIdx, c: cIdx })}
                      className={
                        "relative border-r border-border/70 px-3 align-middle last:border-r-0 " +
                        (isFocused ? "ring-2 ring-inset ring-primary bg-[var(--ui-control-active-bg)]/50" : "hover:bg-[var(--ui-control-hover-bg)]/40")
                      }
                    >
                      {col.type === "checkbox" ? (
                        <Checkbox
                          checked={row.active}
                          onCheckedChange={(checked) => updateCell(row.id, "active", Boolean(checked))}
                          aria-label={`Active for ${row.account}`}
                        />
                      ) : col.type === "select" ? (
                        isEditing ? (
                          <Select
                            value={row.stage}
                            onValueChange={(v) => {
                              updateCell(row.id, "stage", v as GridRow["stage"])
                              setEditing(null)
                            }}
                          >
                            <SelectTrigger className="h-7 w-28 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {STAGES.map((st) => (
                                <SelectItem key={st} value={st}>{st}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge variant={row.stage === "Closed Won" ? "default" : row.stage === "Proposal" ? "secondary" : "outline"} className="text-[10px]">
                            {row.stage}
                          </Badge>
                        )
                      ) : isEditing ? (
                        <input
                          autoFocus
                          type={col.type === "number" ? "number" : col.type === "date" ? "date" : "text"}
                          defaultValue={String(row[col.key])}
                          onBlur={(e) => {
                            const val = col.type === "number" ? Number(e.target.value) || 0 : e.target.value
                            updateCell(row.id, col.key as keyof GridRow, val as never)
                            setEditing(null)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") e.currentTarget.blur()
                            if (e.key === "Escape") setEditing(null)
                          }}
                          className="h-7 w-full bg-background px-1.5 text-xs outline-none"
                        />
                      ) : col.type === "number" ? (
                        <span className="font-mono tabular-nums">${row.arr.toLocaleString()}</span>
                      ) : col.type === "url" ? (
                        <span className="text-primary underline decoration-primary/40 underline-offset-2">{row.website}</span>
                      ) : (
                        <span className="truncate font-medium">{String(row[col.key])}</span>
                      )}
                    </td>
                  )
                })}
                <td className="px-2 text-center">
                  <button
                    type="button"
                    aria-label={`Remove ${row.account}`}
                    onClick={() => setRows((prev) => prev.filter((item) => item.id !== row.id))}
                    className="text-muted-foreground hover:text-destructive inline-flex size-6 items-center justify-center rounded"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span>Arrow keys / Tab to navigate · Enter or double-click to edit · Ctrl+C to copy cell</span>
        <span className="font-mono">
          Active cell: R{focused.r + 1}C{focused.c + 1} · Total ARR ${visibleRows.reduce((s, r) => s + r.arr, 0).toLocaleString()}
        </span>
      </div>
    </div>
  )
}
