import { useCallback, useMemo, useState, type CSSProperties, type ReactNode } from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { arrayMove, horizontalListSortingStrategy, SortableContext, useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  columnFacetingFeature,
  columnFilteringFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludes,
  filterFn_equalsString,
  filterFn_includesString,
  flexRender,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnOrderState,
  type ColumnPinningState,
  type ColumnSizingState,
  type ColumnVisibilityState,
  type Header,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Columns3,
  Download,
  EyeOff,
  Filter,
  GripVertical,
  MoreVertical,
  Pin,
  PinOff,
  RotateCcw,
  Rows3,
  Search,
  X,
} from "lucide-react"
import { z } from "zod"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

/**
 * Shared TanStack Table v9 feature contract for ProDataTable.
 * Includes sorting, multi-facet filtering, global search, pagination, selection,
 * column visibility, drag-and-drop column ordering, column pinning, and drag resize.
 */
export const proDataTableFeatures = tableFeatures({
  columnFacetingFeature,
  columnFilteringFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: {
    arrIncludes: filterFn_arrIncludes,
    equalsString: filterFn_equalsString,
    includesString: filterFn_includesString,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
})

export type ProDataTableFeatures = typeof proDataTableFeatures

export interface ProDataTableFacetedFilter {
  columnId: string
  label: string
  options: Array<{ label: string; value: string }>
}

export interface ProDataTableProps<TData extends object> {
  data: TData[]
  columns: ColumnDef<ProDataTableFeatures, TData, unknown>[]
  getRowId?: (row: TData, index: number) => string
  title?: string
  description?: string
  searchPlaceholder?: string
  facetedFilters?: ProDataTableFacetedFilter[]
  initialPageSize?: number
  enableRowSelection?: boolean
  enableColumnReorder?: boolean
  enableColumnResize?: boolean
  enableCsvExport?: boolean
  csvFileName?: string
  toolbarActions?: ReactNode
  bulkActions?: (selectedRows: TData[], clearSelection: () => void) => ReactNode
  onRowClick?: (row: TData) => void
  className?: string
}

function getPinnedStyles(
  pinned: false | "start" | "end",
  offsetPx: number,
  isHeader: boolean,
): CSSProperties {
  if (!pinned) return {}
  return {
    position: "sticky",
    left: pinned === "start" ? `${offsetPx}px` : undefined,
    right: pinned === "end" ? `${offsetPx}px` : undefined,
    zIndex: isHeader ? 20 : 10,
    backgroundColor: isHeader ? "var(--ui-panel, var(--card))" : "var(--card)",
    boxShadow:
      pinned === "start"
        ? "1px 0 0 0 var(--border)"
        : "-1px 0 0 0 var(--border)",
  }
}

function SortableTableHead<TData extends object>({
  header,
  enableReorder,
  enableResize,
  compact,
}: {
  header: Header<ProDataTableFeatures, TData, unknown>
  enableReorder: boolean
  enableResize: boolean
  compact: boolean
}) {
  const column = header.column
  const pinned = column.getIsPinned()
  const isFixedSystemCol = column.id === "__select" || column.id === "__actions"
  const canDrag = enableReorder && !isFixedSystemCol && !pinned

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column.id,
    disabled: !canDrag,
  })

  const sorted = column.getIsSorted()
  const canSort = column.getCanSort()
  const canHide = column.getCanHide()
  const canPin = column.getCanPin() && !isFixedSystemCol
  const canResize = enableResize && column.getCanResize() && !isFixedSystemCol

  const style: CSSProperties = {
    width: header.getSize(),
    minWidth: header.getSize(),
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.65 : 1,
    ...getPinnedStyles(
      pinned,
      pinned === "start" ? column.getStart("start") : pinned === "end" ? column.getAfter("end") : 0,
      true,
    ),
  }

  return (
    <TableHead
      ref={setNodeRef}
      style={style}
      colSpan={header.colSpan}
      className={cn(
        "group/th relative select-none border-b border-border bg-[var(--ui-panel,var(--muted)/40)] align-middle font-medium text-foreground",
        compact ? "h-9 px-2.5 text-xs" : "h-10 px-3 text-xs",
      )}
    >
      {header.isPlaceholder ? null : (
        <div className="flex items-center justify-between gap-1">
          <div className="flex min-w-0 items-center gap-1">
            {canDrag ? (
              <button
                type="button"
                aria-label={`Reorder ${column.id} column`}
                title="Drag to reorder column"
                className="text-muted-foreground/60 hover:text-foreground inline-flex size-5 shrink-0 cursor-grab items-center justify-center rounded-sm active:cursor-grabbing"
                {...attributes}
                {...listeners}
              >
                <GripVertical className="size-3.5" />
              </button>
            ) : null}

            {canSort ? (
              <button
                type="button"
                onClick={column.getToggleSortingHandler()}
                className="inline-flex min-w-0 items-center gap-1.5 truncate text-left font-medium hover:text-primary"
              >
                <span className="truncate">
                  {flexRender(column.columnDef.header, header.getContext())}
                </span>
                {sorted === "asc" ? (
                  <ArrowUp className="size-3.5 shrink-0 text-primary" />
                ) : sorted === "desc" ? (
                  <ArrowDown className="size-3.5 shrink-0 text-primary" />
                ) : (
                  <ArrowUpDown className="size-3 shrink-0 opacity-40 group-hover/th:opacity-80" />
                )}
              </button>
            ) : (
              <span className="truncate">
                {flexRender(column.columnDef.header, header.getContext())}
              </span>
            )}
          </div>

          {!isFixedSystemCol && (canSort || canPin || canHide) ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label={`Column options for ${column.id}`}
                    className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex size-6 shrink-0 items-center justify-center rounded-sm opacity-0 transition-opacity focus-visible:opacity-100 group-hover/th:opacity-100 data-[popup-open]:opacity-100"
                  />
                }
              >
                <MoreVertical className="size-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Column options
                  </DropdownMenuLabel>
                  {canSort ? (
                    <>
                      <DropdownMenuItem onClick={() => column.toggleSorting(false, false)}>
                        <ArrowUp className="mr-2 size-3.5" />
                        Sort ascending
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => column.toggleSorting(true, false)}>
                        <ArrowDown className="mr-2 size-3.5" />
                        Sort descending
                      </DropdownMenuItem>
                      {sorted ? (
                        <DropdownMenuItem onClick={() => column.clearSorting()}>
                          <RotateCcw className="mr-2 size-3.5" />
                          Clear sort
                        </DropdownMenuItem>
                      ) : null}
                    </>
                  ) : null}
                  {canPin ? (
                    <>
                      <DropdownMenuSeparator />
                      {pinned !== "start" ? (
                        <DropdownMenuItem onClick={() => column.pin("start")}>
                          <Pin className="mr-2 size-3.5" />
                          Pin to left
                        </DropdownMenuItem>
                      ) : null}
                      {pinned !== "end" ? (
                        <DropdownMenuItem onClick={() => column.pin("end")}>
                          <Pin className="mr-2 size-3.5" />
                          Pin to right
                        </DropdownMenuItem>
                      ) : null}
                      {pinned ? (
                        <DropdownMenuItem onClick={() => column.pin(false)}>
                          <PinOff className="mr-2 size-3.5" />
                          Unpin column
                        </DropdownMenuItem>
                      ) : null}
                    </>
                  ) : null}
                  {canHide ? (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
                        <EyeOff className="mr-2 size-3.5" />
                        Hide column
                      </DropdownMenuItem>
                    </>
                  ) : null}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      )}

      {canResize ? (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={`Resize ${column.id} column`}
          onMouseDown={header.getResizeHandler()}
          onTouchStart={header.getResizeHandler()}
          onDoubleClick={() => column.resetSize()}
          className={cn(
            "absolute top-1 right-0 bottom-1 w-1.5 cursor-col-resize touch-none select-none rounded-full transition-colors",
            column.getIsResizing()
              ? "bg-primary opacity-100"
              : "bg-transparent hover:bg-primary/50",
          )}
        />
      ) : null}
    </TableHead>
  )
}

function escapeCsvCell(value: unknown): string {
  const raw = Array.isArray(value) ? value.join("; ") : value == null ? "" : String(value)
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`
  }
  return raw
}

export function ProDataTable<TData extends object>({
  data,
  columns,
  getRowId,
  title,
  description,
  searchPlaceholder = "Search records...",
  facetedFilters = [],
  initialPageSize = 8,
  enableRowSelection = true,
  enableColumnReorder = true,
  enableColumnResize = true,
  enableCsvExport = true,
  csvFileName = "export.csv",
  toolbarActions,
  bulkActions,
  onRowClick,
  className,
}: ProDataTableProps<TData>) {
  const allColumns = useMemo<ColumnDef<ProDataTableFeatures, TData, unknown>[]>(() => {
    if (!enableRowSelection) return columns
    const selectCol: ColumnDef<ProDataTableFeatures, TData, unknown> = {
      id: "__select",
      size: 42,
      minSize: 42,
      maxSize: 42,
      enableSorting: false,
      enableHiding: false,
      enableResizing: false,
      enablePinning: true,
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
          onCheckedChange={(checked) => table.toggleAllPageRowsSelected(Boolean(checked))}
          aria-label="Select all rows on page"
        />
      ),
      cell: ({ row }) => (
        <div onClick={(event) => event.stopPropagation()}>
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(Boolean(checked))}
            aria-label={`Select row ${row.id}`}
          />
        </div>
      ),
    }
    return [selectCol, ...columns]
  }, [columns, enableRowSelection])

  const defaultOrder = useMemo(
    () =>
      allColumns
        .map((col, idx) => col.id ?? ("accessorKey" in col && typeof col.accessorKey === "string" ? col.accessorKey : `col-${idx}`)),
    [allColumns],
  )

  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({})
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(defaultOrder)
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({
    start: enableRowSelection ? ["__select"] : [],
    end: [],
  })
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({})
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  })
  const [compact, setCompact] = useState(false)

  const table = useTable({
    features: proDataTableFeatures,
    data,
    columns: allColumns,
    getRowId,
    columnResizeMode: "onChange",
    enableColumnResizing: enableColumnResize,
    enableRowSelection,
    enableColumnPinning: true,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
      columnOrder,
      columnPinning,
      columnSizing,
      rowSelection,
      pagination,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnPinningChange: setColumnPinning,
    onColumnSizingChange: setColumnSizing,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
  })

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  )

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setColumnOrder((current) => {
      const oldIndex = current.indexOf(String(active.id))
      const newIndex = current.indexOf(String(over.id))
      if (oldIndex < 0 || newIndex < 0) return current
      return arrayMove(current, oldIndex, newIndex)
    })
  }, [])

  const resetLayout = useCallback(() => {
    setSorting([])
    setColumnFilters([])
    setGlobalFilter("")
    setColumnVisibility({})
    setColumnOrder(defaultOrder)
    setColumnPinning({ start: enableRowSelection ? ["__select"] : [], end: [] })
    setColumnSizing({})
    setPagination({ pageIndex: 0, pageSize: initialPageSize })
  }, [defaultOrder, enableRowSelection, initialPageSize])

  const exportCsv = useCallback(() => {
    const visibleLeafColumns = table
      .getVisibleLeafColumns()
      .filter((col) => col.id !== "__select" && col.id !== "__actions")
    const headerRow = visibleLeafColumns.map((col) => escapeCsvCell(col.id)).join(",")
    const bodyRows = table.getFilteredRowModel().rows.map((row) =>
      visibleLeafColumns.map((col) => escapeCsvCell(row.getValue(col.id))).join(","),
    )
    const csv = [headerRow, ...bodyRows].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = csvFileName
    link.click()
    URL.revokeObjectURL(url)
  }, [csvFileName, table])

  const selectedRows = table.getFilteredSelectedRowModel().rows.map((row) => row.original)
  const hasActiveFilters = Boolean(
    globalFilter ||
      columnFilters.length > 0 ||
      sorting.length > 0 ||
      Object.keys(columnSizing).length > 0 ||
      Object.values(columnVisibility).some((v) => v === false) ||
      (columnPinning.start?.filter((id) => id !== "__select").length ?? 0) > 0 ||
      (columnPinning.end?.length ?? 0) > 0,
  )

  const clearSelection = useCallback(() => setRowSelection({}), [])

  return (
    <div className={cn("flex w-full flex-col gap-3", className)}>
      {title || description ? (
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            {title ? <h3 className="font-heading text-base font-semibold tracking-tight">{title}</h3> : null}
            {description ? <p className="text-muted-foreground text-xs">{description}</p> : null}
          </div>
          {toolbarActions ? <div className="flex items-center gap-2">{toolbarActions}</div> : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] max-w-xs flex-1">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <Input
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              placeholder={searchPlaceholder}
              className="h-8 pl-8 pr-7 text-xs"
            />
            {globalFilter ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setGlobalFilter("")}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          {facetedFilters.map((facet) => {
            const col = table.getColumn(facet.columnId)
            if (!col) return null
            const selected = (col.getFilterValue() as string[] | undefined) ?? []
            return (
              <DropdownMenu key={facet.columnId}>
                <DropdownMenuTrigger
                  render={
                    <Button variant="outline" size="sm" className="h-8 gap-1.5 border-dashed text-xs" />
                  }
                >
                  <Filter className="size-3.5 text-muted-foreground" />
                  <span>{facet.label}</span>
                  {selected.length > 0 ? (
                    <Badge variant="secondary" className="ml-0.5 rounded-sm px-1.5 py-0 text-[10px]">
                      {selected.length}
                    </Badge>
                  ) : null}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="text-[11px] text-muted-foreground">
                      Filter {facet.label}
                    </DropdownMenuLabel>
                    {facet.options.map((opt) => {
                      const isChecked = selected.includes(opt.value)
                      return (
                        <DropdownMenuCheckboxItem
                          key={opt.value}
                          checked={isChecked}
                          onCheckedChange={(checked) => {
                            const next = checked
                              ? [...selected, opt.value]
                              : selected.filter((item) => item !== opt.value)
                            col.setFilterValue(next.length ? next : undefined)
                          }}
                        >
                          {opt.label}
                        </DropdownMenuCheckboxItem>
                      )
                    })}
                    {selected.length > 0 ? (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => col.setFilterValue(undefined)}>
                          Clear filter
                        </DropdownMenuItem>
                      </>
                    ) : null}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )
          })}

          {hasActiveFilters ? (
            <Button variant="ghost" size="sm" onClick={resetLayout} className="h-8 gap-1 px-2 text-xs">
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!title && !description && toolbarActions ? toolbarActions : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCompact((v) => !v)}
            title={compact ? "Switch to comfortable rows" : "Switch to compact rows"}
            className="h-8 gap-1.5 text-xs"
          >
            <Rows3 className="size-3.5" />
            <span className="hidden sm:inline">{compact ? "Compact" : "Comfortable"}</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs" />}
            >
              <Columns3 className="size-3.5" />
              <span className="hidden sm:inline">Columns</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-[11px] text-muted-foreground">
                  Toggle columns
                </DropdownMenuLabel>
                {table
                  .getAllColumns()
                  .filter((col) => col.getCanHide() && col.id !== "__select" && col.id !== "__actions")
                  .map((col) => (
                    <DropdownMenuCheckboxItem
                      key={col.id}
                      checked={col.getIsVisible()}
                      onCheckedChange={(checked) => col.toggleVisibility(Boolean(checked))}
                      className="capitalize"
                    >
                      {col.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {enableCsvExport ? (
            <Button variant="outline" size="sm" onClick={exportCsv} className="h-8 gap-1.5 text-xs">
              <Download className="size-3.5" />
              <span className="hidden sm:inline">CSV</span>
            </Button>
          ) : null}
        </div>
      </div>

      {selectedRows.length > 0 && bulkActions ? (
        <div className="border-primary/30 bg-primary/5 flex flex-wrap items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border px-3 py-1.5 text-xs">
          <span className="font-medium">
            {selectedRows.length} {selectedRows.length === 1 ? "row" : "rows"} selected
          </span>
          <div className="flex items-center gap-2">
            {bulkActions(selectedRows, clearSelection)}
          </div>
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-[var(--ui-radius-panel)] border border-border bg-card">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <Table style={{ width: Math.max(table.getTotalSize(), 600), minWidth: "100%" }}>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                  <SortableContext
                    items={columnOrder}
                    strategy={horizontalListSortingStrategy}
                  >
                    {headerGroup.headers.map((header) => (
                      <SortableTableHead
                        key={header.id}
                        header={header}
                        enableReorder={enableColumnReorder}
                        enableResize={enableColumnResize}
                        compact={compact}
                      />
                    ))}
                  </SortableContext>
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    className={cn(onRowClick && "cursor-pointer")}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const pinned = cell.column.getIsPinned()
                      const cellStyle: CSSProperties = {
                        width: cell.column.getSize(),
                        minWidth: cell.column.getSize(),
                        ...getPinnedStyles(
                          pinned,
                          pinned === "start"
                            ? cell.column.getStart("start")
                            : pinned === "end"
                              ? cell.column.getAfter("end")
                              : 0,
                          false,
                        ),
                      }
                      return (
                        <TableCell
                          key={cell.id}
                          style={cellStyle}
                          className={cn(
                            "truncate",
                            compact ? "px-2.5 py-1.5 text-xs" : "px-3 py-2.5 text-sm",
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={table.getVisibleLeafColumns().length}
                    className="text-muted-foreground h-28 text-center text-sm"
                  >
                    No matching records found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span>
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} selected
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span>Rows</span>
            <Select
              value={String(pagination.pageSize)}
              onValueChange={(val) => {
                if (val) table.setPageSize(Number(val))
              }}
            >
              <SelectTrigger className="h-7 w-16 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[5, 8, 12, 20, 50].map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <span className="tabular-nums">
            Page {pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
          </span>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              aria-label="First page"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.setPageIndex(0)}
            >
              <ChevronsLeft className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              aria-label="Previous page"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeft className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              aria-label="Next page"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              <ChevronRight className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              aria-label="Last page"
              disabled={!table.getCanNextPage()}
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            >
              <ChevronsRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Demo dataset & showcase wrapper (adapted from _ops/data-table1.tsx)        */
/* -------------------------------------------------------------------------- */

export const inventoryRecordSchema = z.object({
  id: z.string(),
  sku: z.string(),
  item: z.string(),
  category: z.enum(["Electronics", "Accessories", "Footwear", "Apparel", "Audio"]),
  status: z.enum(["In Stock", "Low Stock", "Backorder"]),
  price: z.number(),
  channels: z.array(z.enum(["In store", "Online"])),
  updatedAt: z.string(),
})

export type InventoryRecord = z.infer<typeof inventoryRecordSchema>

export const INITIAL_INVENTORY_DATA: InventoryRecord[] = inventoryRecordSchema.array().parse([
  { id: "prod-001", sku: "TC-001", item: "Tablet Studio Case", category: "Electronics", status: "In Stock", price: 83.24, channels: ["In store", "Online"], updatedAt: "2026-12-18" },
  { id: "prod-002", sku: "SW-002", item: "Chrono Smart Watch", category: "Electronics", status: "In Stock", price: 246.27, channels: ["In store", "Online"], updatedAt: "2026-12-17" },
  { id: "prod-003", sku: "WS-003", item: "Merino Knit Sweater", category: "Apparel", status: "Low Stock", price: 168.27, channels: ["In store"], updatedAt: "2026-12-16" },
  { id: "prod-004", sku: "WE-004", item: "ANC Wireless Earbuds", category: "Audio", status: "In Stock", price: 147.75, channels: ["In store", "Online"], updatedAt: "2026-12-15" },
  { id: "prod-005", sku: "LS-005", item: "Folio Laptop Sleeve", category: "Accessories", status: "In Stock", price: 98.02, channels: ["Online"], updatedAt: "2026-12-14" },
  { id: "prod-006", sku: "RS-006", item: "Tempo Running Shoes", category: "Footwear", status: "In Stock", price: 208.26, channels: ["In store", "Online"], updatedAt: "2026-12-13" },
  { id: "prod-007", sku: "WJ-007", item: "Alpine Shell Jacket", category: "Apparel", status: "Backorder", price: 288.06, channels: ["Online"], updatedAt: "2026-12-12" },
  { id: "prod-008", sku: "PC-008", item: "MagSafe Leather Case", category: "Accessories", status: "In Stock", price: 68.08, channels: ["In store", "Online"], updatedAt: "2026-12-11" },
  { id: "prod-009", sku: "FT-009", item: "Biometric Ring Tracker", category: "Electronics", status: "Low Stock", price: 299.00, channels: ["Online"], updatedAt: "2026-12-10" },
  { id: "prod-010", sku: "SG-010", item: "Polarized Aviator Frames", category: "Accessories", status: "In Stock", price: 124.50, channels: ["In store"], updatedAt: "2026-12-09" },
  { id: "prod-011", sku: "HD-011", item: "Reference Studio Monitors", category: "Audio", status: "In Stock", price: 429.99, channels: ["Online"], updatedAt: "2026-12-08" },
  { id: "prod-012", sku: "TR-012", item: "Trail Approach Boots", category: "Footwear", status: "Low Stock", price: 234.00, channels: ["In store", "Online"], updatedAt: "2026-12-07" },
])

const inventoryColumnHelper = createColumnHelper<ProDataTableFeatures, InventoryRecord>()

const multiSelectFilterFn = (
  row: { getValue: (id: string) => unknown },
  columnId: string,
  filterValue: unknown,
) => {
  if (!Array.isArray(filterValue) || filterValue.length === 0) return true
  const val = row.getValue(columnId)
  if (Array.isArray(val)) return filterValue.some((f) => val.includes(f))
  return filterValue.includes(String(val))
}

export const INVENTORY_COLUMNS = inventoryColumnHelper.columns([
  inventoryColumnHelper.accessor("sku", {
    id: "sku",
    header: "SKU",
    size: 110,
    minSize: 80,
    cell: ({ getValue }) => <span className="font-mono text-xs text-muted-foreground">{getValue()}</span>,
  }),
  inventoryColumnHelper.accessor("item", {
    id: "item",
    header: "Product",
    size: 210,
    minSize: 140,
    cell: ({ getValue }) => <span className="font-medium text-foreground">{getValue()}</span>,
  }),
  inventoryColumnHelper.accessor("category", {
    id: "category",
    header: "Category",
    size: 135,
    minSize: 100,
    filterFn: multiSelectFilterFn,
    cell: ({ getValue }) => <Badge variant="outline">{getValue()}</Badge>,
  }),
  inventoryColumnHelper.accessor("status", {
    id: "status",
    header: "Status",
    size: 125,
    minSize: 100,
    filterFn: multiSelectFilterFn,
    cell: ({ getValue }) => {
      const value = getValue()
      const variant = value === "In Stock" ? "secondary" : value === "Low Stock" ? "outline" : "destructive"
      return <Badge variant={variant}>{value}</Badge>
    },
  }),
  inventoryColumnHelper.accessor("price", {
    id: "price",
    header: "Price",
    size: 115,
    minSize: 90,
    cell: ({ getValue }) => (
      <span className="font-mono tabular-nums">
        {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(getValue())}
      </span>
    ),
  }),
  inventoryColumnHelper.accessor("channels", {
    id: "channels",
    header: "Channels",
    size: 165,
    minSize: 120,
    enableSorting: false,
    cell: ({ getValue }) => (
      <div className="flex flex-wrap gap-1">
        {getValue().map((ch) => (
          <Badge key={ch} variant="secondary" className="text-[10px]">
            {ch}
          </Badge>
        ))}
      </div>
    ),
  }),
  inventoryColumnHelper.accessor("updatedAt", {
    id: "updatedAt",
    header: "Updated",
    size: 120,
    minSize: 95,
    cell: ({ getValue }) => <span className="text-xs text-muted-foreground tabular-nums">{getValue()}</span>,
  }),
])

export function ProDataTableDemo() {
  return (
    <ProDataTable
      title="Product Inventory"
      description="Drag column grips to reorder, drag column edges to resize, use header menus to pin or hide, and filter by category or status."
      data={INITIAL_INVENTORY_DATA}
      columns={INVENTORY_COLUMNS}
      getRowId={(row) => row.id}
      searchPlaceholder="Filter SKU, product, category..."
      facetedFilters={[
        {
          columnId: "category",
          label: "Category",
          options: ["Electronics", "Accessories", "Audio", "Apparel", "Footwear"].map((v) => ({
            label: v,
            value: v,
          })),
        },
        {
          columnId: "status",
          label: "Status",
          options: ["In Stock", "Low Stock", "Backorder"].map((v) => ({
            label: v,
            value: v,
          })),
        },
      ]}
      initialPageSize={6}
      csvFileName="ui-studio-inventory.csv"
    />
  )
}
