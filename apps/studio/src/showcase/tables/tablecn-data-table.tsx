import { useMemo, useState } from "react"
import { format } from "date-fns"
import {
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnVisibilityState,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar as CalendarIcon,
  Check,
  Download,
  Filter,
  ListFilter,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/registry/bases/base/ui/checkbox"
import { formatIsoDate, parseDateValue } from "@/components/ui/date-picker"
import { Input } from "@/registry/bases/base/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/bases/base/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"
import { Separator } from "@/registry/bases/base/ui/separator"
import { Slider } from "@/registry/bases/base/ui/slider"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/bases/base/ui/table"

export interface TaskRecord {
  id: string
  code: string
  title: string
  status: "todo" | "in-progress" | "done" | "canceled"
  priority: "low" | "medium" | "high"
  label: "feature" | "bug" | "enhancement" | "documentation"
  estimatedHours: number
  owner: string
  createdAt: string
}

const FEATURES = tableFeatures({
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
  },
})

const INITIAL_TASKS: TaskRecord[] = [
  { id: "1", code: "TASK-4102", title: "Ship parametric OKLCH contrast solver across dark presets", status: "done", priority: "high", label: "feature", estimatedHours: 14, owner: "Elena Vance", createdAt: "2026-11-04" },
  { id: "2", code: "TASK-4103", title: "Add multi-sort & faceted count toolbar for tablecn", status: "in-progress", priority: "high", label: "feature", estimatedHours: 18, owner: "Marcus Reid", createdAt: "2026-11-09" },
  { id: "3", code: "TASK-4104", title: "Eliminate default chevron icons across dropdown triggers", status: "done", priority: "medium", label: "enhancement", estimatedHours: 4, owner: "Sora Takahashi", createdAt: "2026-11-12" },
  { id: "4", code: "TASK-4105", title: "Merge EvilCharts Recharts and ECharts engines under one vendor", status: "in-progress", priority: "high", label: "enhancement", estimatedHours: 12, owner: "Devon Brooks", createdAt: "2026-11-14" },
  { id: "5", code: "TASK-4106", title: "Fix keyboard focus trap inside nested dialog sheets", status: "todo", priority: "high", label: "bug", estimatedHours: 6, owner: "Priya Nair", createdAt: "2026-11-18" },
  { id: "6", code: "TASK-4107", title: "Document TanStack Charts polar and spatial mark recipes", status: "in-progress", priority: "medium", label: "documentation", estimatedHours: 10, owner: "Liam Chen", createdAt: "2026-11-21" },
  { id: "7", code: "TASK-4108", title: "Wire Cloudflare R2 navinhill brand SVGs and favicon manifest", status: "done", priority: "medium", label: "feature", estimatedHours: 3, owner: "Elena Vance", createdAt: "2026-11-24" },
  { id: "8", code: "TASK-4109", title: "Add streaming telemetry support to Live Line chart", status: "todo", priority: "low", label: "feature", estimatedHours: 8, owner: "Marcus Reid", createdAt: "2026-11-27" },
  { id: "9", code: "TASK-4110", title: "Audit reduced-motion fallbacks for motion-primitives", status: "todo", priority: "medium", label: "enhancement", estimatedHours: 7, owner: "Sora Takahashi", createdAt: "2026-12-01" },
  { id: "10", code: "TASK-4111", title: "Resolve RTL popover alignment in Bento Grid inspector", status: "canceled", priority: "low", label: "bug", estimatedHours: 5, owner: "Devon Brooks", createdAt: "2026-12-04" },
  { id: "11", code: "TASK-4112", title: "Build dedicated AI component suite with tool & reasoning traces", status: "in-progress", priority: "high", label: "feature", estimatedHours: 22, owner: "Priya Nair", createdAt: "2026-12-08" },
  { id: "12", code: "TASK-4113", title: "Optimize procedural canvas shaders on high-DPI displays", status: "done", priority: "medium", label: "enhancement", estimatedHours: 9, owner: "Liam Chen", createdAt: "2026-12-11" },
  { id: "13", code: "TASK-4114", title: "Export CSV and TSV snapshots from tablecn action bar", status: "done", priority: "low", label: "feature", estimatedHours: 4, owner: "Marcus Reid", createdAt: "2026-12-14" },
  { id: "14", code: "TASK-4115", title: "Write interactive demos for 35 utility React hooks", status: "in-progress", priority: "medium", label: "documentation", estimatedHours: 16, owner: "Elena Vance", createdAt: "2026-12-18" },
]

const STATUS_OPTIONS = [
  { value: "todo", label: "Todo" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
] as const

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const

export function TablecnDataTableDemo() {
  const [rows, setRows] = useState<TaskRecord[]>(INITIAL_TASKS)
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }])
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({})
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 8 })
  const [globalFilter, setGlobalFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState<string[]>([])
  const [priorityFilter, setPriorityFilter] = useState<string[]>([])
  const [hoursRange, setHoursRange] = useState<[number, number]>([0, 24])
  const [dateAfter, setDateAfter] = useState("")
  const [datePopoverOpen, setDatePopoverOpen] = useState(false)

  const filteredData = useMemo(() => {
    return rows.filter((row) => {
      if (statusFilter.length && !statusFilter.includes(row.status)) return false
      if (priorityFilter.length && !priorityFilter.includes(row.priority)) return false
      if (row.estimatedHours < hoursRange[0] || row.estimatedHours > hoursRange[1]) return false
      if (dateAfter && row.createdAt < dateAfter) return false
      if (globalFilter.trim()) {
        const q = globalFilter.trim().toLowerCase()
        const hay = `${row.code} ${row.title} ${row.owner} ${row.label}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [rows, statusFilter, priorityFilter, hoursRange, dateAfter, globalFilter])

  const statusCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of rows) map.set(r.status, (map.get(r.status) ?? 0) + 1)
    return map
  }, [rows])

  const priorityCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of rows) map.set(r.priority, (map.get(r.priority) ?? 0) + 1)
    return map
  }, [rows])

  const columns = useMemo<ColumnDef<typeof FEATURES, TaskRecord>[]>(
    () => [
      {
        id: "select",
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all"
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(Boolean(checked))}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${row.original.code}`}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(Boolean(checked))}
          />
        ),
      },
      {
        accessorKey: "code",
        header: "Task",
        cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.code}</span>,
      },
      {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => (
          <div className="flex max-w-[380px] items-center gap-2">
            <Badge variant="outline" className="shrink-0 capitalize text-[10px]">
              {row.original.label}
            </Badge>
            <span className="truncate font-medium">{row.original.title}</span>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const s = row.original.status
          const variant = s === "done" ? "default" : s === "in-progress" ? "secondary" : "outline"
          return <Badge variant={variant} className="capitalize">{s.replace("-", " ")}</Badge>
        },
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => <span className="capitalize text-xs font-medium">{row.original.priority}</span>,
      },
      {
        accessorKey: "estimatedHours",
        header: "Est. Hours",
        cell: ({ row }) => <span className="font-mono text-xs tabular-nums">{row.original.estimatedHours}h</span>,
      },
      {
        accessorKey: "owner",
        header: "Owner",
        cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.owner}</span>,
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.createdAt}</span>,
      },
    ],
    [],
  )

  const table = useTable({
    features: FEATURES,
    data: filteredData,
    columns,
    getRowId: (row) => row.id,
    state: { sorting, columnVisibility, rowSelection, pagination },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
  })

  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k])
  const hasFilters = Boolean(globalFilter || statusFilter.length || priorityFilter.length || hoursRange[0] > 0 || hoursRange[1] < 24 || dateAfter)

  const toggleMulti = (list: string[], setList: (next: string[]) => void, value: string) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  const bulkSetStatus = (status: TaskRecord["status"]) => {
    setRows((prev) => prev.map((r) => (rowSelection[r.id] ? { ...r, status } : r)))
  }

  const bulkDelete = () => {
    setRows((prev) => prev.filter((r) => !rowSelection[r.id]))
    setRowSelection({})
  }

  const exportCsv = () => {
    const target = selectedIds.length ? filteredData.filter((r) => rowSelection[r.id]) : filteredData
    const header = "code,title,status,priority,label,estimatedHours,owner,createdAt"
    const body = target
      .map((r) => [r.code, `"${r.title.replace(/"/g, '""')}"`, r.status, r.priority, r.label, r.estimatedHours, r.owner, r.createdAt].join(","))
      .join("\n")
    const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "tablecn-tasks.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex w-full flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 text-card-foreground">
      {/* tablecn Advanced Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <Input
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Filter tasks, owners, labels..."
              className="h-8 w-56 pl-8 text-xs"
            />
          </div>

          <Popover>
            <PopoverTrigger render={<Button variant="outline" size="sm" className="h-8 gap-1.5 border-dashed text-xs" />}>
              <Plus className="size-3.5" />
              Status
              {statusFilter.length ? (
                <>
                  <Separator orientation="vertical" className="mx-1 h-3.5" />
                  <Badge variant="secondary" className="px-1.5 text-[10px]">{statusFilter.length}</Badge>
                </>
              ) : null}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-48 p-1.5">
              {STATUS_OPTIONS.map((opt) => {
                const active = statusFilter.includes(opt.value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleMulti(statusFilter, setStatusFilter, opt.value)}
                    className="flex w-full items-center justify-between rounded-[var(--ui-radius-control)] px-2 py-1.5 text-xs hover:bg-[var(--ui-control-hover-bg)]"
                  >
                    <span className="flex items-center gap-2">
                      <span className={"inline-flex size-3.5 items-center justify-center rounded-[3px] border " + (active ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                        {active ? <Check className="size-2.5" /> : null}
                      </span>
                      {opt.label}
                    </span>
                    <span className="text-muted-foreground font-mono text-[10px]">{statusCounts.get(opt.value) ?? 0}</span>
                  </button>
                )
              })}
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger render={<Button variant="outline" size="sm" className="h-8 gap-1.5 border-dashed text-xs" />}>
              <Filter className="size-3.5" />
              Priority
              {priorityFilter.length ? (
                <>
                  <Separator orientation="vertical" className="mx-1 h-3.5" />
                  <Badge variant="secondary" className="px-1.5 text-[10px]">{priorityFilter.length}</Badge>
                </>
              ) : null}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-44 p-1.5">
              {PRIORITY_OPTIONS.map((opt) => {
                const active = priorityFilter.includes(opt.value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleMulti(priorityFilter, setPriorityFilter, opt.value)}
                    className="flex w-full items-center justify-between rounded-[var(--ui-radius-control)] px-2 py-1.5 text-xs hover:bg-[var(--ui-control-hover-bg)]"
                  >
                    <span className="flex items-center gap-2">
                      <span className={"inline-flex size-3.5 items-center justify-center rounded-[3px] border " + (active ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                        {active ? <Check className="size-2.5" /> : null}
                      </span>
                      {opt.label}
                    </span>
                    <span className="text-muted-foreground font-mono text-[10px]">{priorityCounts.get(opt.value) ?? 0}</span>
                  </button>
                )
              })}
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger render={<Button variant="outline" size="sm" className="h-8 gap-1.5 border-dashed text-xs" />}>
              <ListFilter className="size-3.5" />
              Hours: {hoursRange[0]}–{hoursRange[1]}h
            </PopoverTrigger>
            <PopoverContent align="start" className="w-60 space-y-3 p-3">
              <div className="flex items-center justify-between text-xs font-medium">
                <span>Estimated Hours</span>
                <span className="font-mono text-muted-foreground">{hoursRange[0]}h – {hoursRange[1]}h</span>
              </div>
              <Slider
                value={hoursRange}
                min={0}
                max={24}
                step={1}
                onValueChange={(val) => {
                  if (Array.isArray(val) && val.length === 2) setHoursRange([Number(val[0]), Number(val[1])])
                }}
              />
            </PopoverContent>
          </Popover>

          <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
            <PopoverTrigger render={<Button variant="outline" size="sm" className="h-8 gap-1.5 border-dashed text-xs tabular-nums" />}>
              <CalendarIcon className="size-3.5" />
              {dateAfter && parseDateValue(dateAfter) ? `After ${format(parseDateValue(dateAfter)!, "MMM d, yyyy")}` : "Created Date"}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto overflow-hidden p-0">
              <Calendar
                mode="single"
                captionLayout="dropdown"
                selected={parseDateValue(dateAfter)}
                defaultMonth={parseDateValue(dateAfter)}
                onSelect={(next) => {
                  setDateAfter(formatIsoDate(next))
                  if (next) setDatePopoverOpen(false)
                }}
              />
              {dateAfter ? (
                <div className="border-border flex items-center justify-between border-t px-3 py-1.5">
                  <span className="text-muted-foreground font-mono text-[11px] tabular-nums">{dateAfter}</span>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    aria-label="Clear date"
                    title="Clear date"
                    onClick={() => {
                      setDateAfter("")
                      setDatePopoverOpen(false)
                    }}
                  >
                    <X className="size-3.5" />
                  </Button>
                </div>
              ) : null}
            </PopoverContent>
          </Popover>

          {hasFilters ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Reset filters"
              title="Reset filters"
              onClick={() => {
                setGlobalFilter("")
                setStatusFilter([])
                setPriorityFilter([])
                setHoursRange([0, 24])
                setDateAfter("")
              }}
            >
              <X className="size-3.5" />
            </Button>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={sorting.length ? `Sort (${sorting.length} active)` : "Sort"}
                  title={sorting.length ? `Sort (${sorting.length} active)` : "Sort"}
                />
              }
            >
              <ArrowUpDown className="size-3.5" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 space-y-2 p-3">
              <div className="flex items-center justify-between text-xs font-medium">
                <span>Multi-column sort</span>
                {sorting.length ? (
                  <button type="button" onClick={() => setSorting([])} className="text-muted-foreground hover:text-foreground">
                    Clear
                  </button>
                ) : null}
              </div>
              {sorting.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border border-border px-2 py-1 text-xs">
                  <span className="capitalize">{s.id}</span>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-1.5 text-[11px]"
                      onClick={() => setSorting((prev) => prev.map((item) => (item.id === s.id ? { ...item, desc: !item.desc } : item)))}
                    >
                      {s.desc ? "Desc" : "Asc"}
                    </Button>
                    <button
                      type="button"
                      onClick={() => setSorting((prev) => prev.filter((item) => item.id !== s.id))}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-1 pt-1">
                {(["title", "status", "priority", "estimatedHours", "createdAt"] as const)
                  .filter((col) => !sorting.some((s) => s.id === col))
                  .map((col) => (
                    <Button
                      key={col}
                      size="sm"
                      variant="outline"
                      className="h-6 px-2 text-[10px] capitalize"
                      onClick={() => setSorting((prev) => [...prev, { id: col, desc: false }])}
                    >
                      + {col}
                    </Button>
                  ))}
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger render={<Button variant="outline" size="icon-sm" aria-label="Toggle columns" title="Toggle columns" />}>
              <SlidersHorizontal className="size-3.5" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-44 p-1.5">
              {table
                .getAllColumns()
                .filter((col) => col.getCanHide())
                .map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => col.toggleVisibility(!col.getIsVisible())}
                    className="flex w-full items-center gap-2 rounded-[var(--ui-radius-control)] px-2 py-1.5 text-xs capitalize hover:bg-[var(--ui-control-hover-bg)]"
                  >
                    <Check className={"size-3.5 " + (col.getIsVisible() ? "opacity-100" : "opacity-0")} />
                    {col.id}
                  </button>
                ))}
            </PopoverContent>
          </Popover>

          <Button variant="outline" size="icon-sm" aria-label="Export CSV" title="Export CSV" onClick={exportCsv}>
            <Download className="size-3.5" />
          </Button>
        </div>
      </div>

      {selectedIds.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border border-primary/40 bg-[var(--ui-control-active-bg)] px-3 py-2 text-xs">
          <span className="font-medium">
            {selectedIds.length} row{selectedIds.length === 1 ? "" : "s"} selected
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_OPTIONS.map((opt) => (
              <Button key={opt.value} size="sm" variant="outline" className="h-7 text-xs" onClick={() => bulkSetStatus(opt.value)}>
                {opt.label}
              </Button>
            ))}
            <Button size="icon-xs" variant="destructive" aria-label="Delete selected" title="Delete selected" onClick={bulkDelete}>
              <Trash2 className="size-3.5" />
            </Button>
            <Button size="icon-xs" variant="ghost" aria-label="Clear selection" title="Clear selection" onClick={() => setRowSelection({})}>
              <X className="size-3.5" />
            </Button>
          </div>
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-[var(--ui-radius-control)] border border-border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => {
                  const sorted = header.column.getIsSorted()
                  return (
                    <TableHead key={header.id} className="whitespace-nowrap text-xs">
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 font-medium hover:text-foreground"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === "asc" ? <ArrowUp className="size-3" /> : sorted === "desc" ? <ArrowDown className="size-3" /> : <ArrowUpDown className="size-3 opacity-45" />}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-2.5 text-sm">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-sm text-muted-foreground">
                  No tasks match the current filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <div>
          Showing {table.getRowModel().rows.length} of {filteredData.length} filtered rows ({rows.length} total)
        </div>
        <div className="flex items-center gap-2">
          <span>Rows</span>
          <Select value={String(pagination.pageSize)} onValueChange={(v) => setPagination((p) => ({ ...p, pageIndex: 0, pageSize: Number(v) }))}>
            <SelectTrigger className="h-7 w-16 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[5, 8, 12, 20].map((sz) => (
                <SelectItem key={sz} value={String(sz)}>{sz}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span>
            Page {pagination.pageIndex + 1} / {Math.max(1, table.getPageCount())}
          </span>
          <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            Prev
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Next
          </Button>
          {rows.length !== INITIAL_TASKS.length ? (
            <Button size="icon-xs" variant="ghost" aria-label="Restore rows" title="Restore" onClick={() => setRows(INITIAL_TASKS)}>
              <RotateCcw className="size-3.5" />
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
