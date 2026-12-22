import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  ChevronDown,
  ChevronRight,
  Copy,
  GripVertical,
  Laptop,
  Layers,
  Minus,
  Moon,
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRight,
  PanelRightClose,
  Plus,
  Redo2,
  RotateCcw,
  Search,
  Share,
  Shuffle,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Tablet,
  Trash2,
  Undo2,
} from "lucide-react"

import {
  addNode,
  addScreen,
  BENTO_COLUMN_PRESETS,
  BLOCK_CATEGORY_LABELS,
  BLOCK_DEFINITIONS,
  BUILDER_PRESETS,
  canRedo,
  canUndo,
  commitHistory,
  createHistory,
  createNodeId,
  createPresetDocument,
  defaultBentoTileVariant,
  duplicateNode,
  flushHistoryGroup,
  getBlockDefinition,
  redoHistory,
  removeNode,
  removeScreen,
  reorderChildren,
  resizeBentoTile,
  setBentoColumns,
  shuffleChildren,
  undoHistory,
  updateChrome,
  updateNode,
  updateNodeProps,
  type BentoGridNode,
  type BentoTileNode,
  type BlockCategory,
  type Breakpoint,
  type CommitHistoryOptions,
  type ContainerNode,
  type NodeId,
  type ParentTarget,
  type ScreenId,
  type StudioDocument,
  type WidgetNode,
} from "@navin_hill/ui-studio-builder"
import type { ThemeParams } from "@navin_hill/ui-studio-theme"
import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Input } from "@/registry/bases/base/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"
import { Separator } from "@/registry/bases/base/ui/separator"
import { Switch } from "@/registry/bases/base/ui/switch"

import { BlockPreviewThumb } from "./BlockPreviewThumb"
import { BlockRenderer } from "./BlockRenderer"
import { ExportDialog } from "./ExportDialog"
import { NodeInspector } from "./NodeInspector"
import { clearBuilderDocument, loadBuilderDocument, saveBuilderDocument } from "./storage"

const VIEWPORT_WIDTHS: Record<Breakpoint, string> = {
  lg: "100%",
  md: "768px",
  sm: "410px",
}

const CATEGORIES: BlockCategory[] = ["app-metrics", "charts", "data", "forms", "workspace", "marketing"]

/**
 * Uniform floating action toolbar pinned cleanly to the top-right corner
 * of every tile, section, or container item across both Bento and App builders.
 */
function ItemActionBar({
  visible,
  dragAttributes,
  dragListeners,
  span,
  maxCols,
  onResize,
  onDuplicate,
  onRemove,
}: {
  visible: boolean
  dragAttributes?: Record<string, unknown>
  dragListeners?: Record<string, unknown>
  span?: { colSpan: number; rowSpan: number }
  maxCols?: number
  onResize?: (patch: { colSpan?: number; rowSpan?: number }) => void
  onDuplicate: () => void
  onRemove: () => void
}) {
  return (
    <div
      data-builder-action-bar=""
      onClick={(e) => e.stopPropagation()}
      className={
        "bg-[var(--ui-panel)] text-foreground border-[var(--ui-divider)] absolute -top-4 right-2 z-20 flex h-8 w-fit items-center gap-0.5 rounded-[var(--ui-radius-control)] border px-1.5 shadow-[var(--shadow-md)] transition-opacity " +
        (visible ? "opacity-100" : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100")
      }
    >
      {dragListeners ? (
        <button
          type="button"
          aria-label="Drag item"
          title="Drag to reorder"
          className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex size-7 cursor-grab items-center justify-center rounded-[var(--ui-radius-control)] active:cursor-grabbing"
          {...(dragAttributes ?? {})}
          {...(dragListeners ?? {})}
        >
          <GripVertical className="size-3.5" />
        </button>
      ) : null}

      {span && maxCols && onResize ? (
        <>
          <span className="bg-[var(--ui-divider)] mx-0.5 h-4 w-px" aria-hidden="true" />
          <button
            type="button"
            aria-label="Narrow tile"
            title="Narrow tile"
            disabled={span.colSpan <= 1}
            onClick={() => onResize({ colSpan: span.colSpan - 1 })}
            className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex size-7 items-center justify-center rounded-[var(--ui-radius-control)] disabled:opacity-30"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="text-muted-foreground px-1 text-center font-mono text-[11px] font-medium tabular-nums">
            {Math.min(maxCols, span.colSpan)}×{span.rowSpan}
          </span>
          <button
            type="button"
            aria-label="Widen tile"
            title="Widen tile"
            disabled={span.colSpan >= maxCols}
            onClick={() => onResize({ colSpan: span.colSpan + 1 })}
            className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex size-7 items-center justify-center rounded-[var(--ui-radius-control)] disabled:opacity-30"
          >
            <Plus className="size-3.5" />
          </button>
        </>
      ) : null}

      <span className="bg-[var(--ui-divider)] mx-0.5 h-4 w-px" aria-hidden="true" />
      <button
        type="button"
        aria-label="Duplicate item"
        title="Duplicate"
        onClick={onDuplicate}
        className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex size-7 items-center justify-center rounded-[var(--ui-radius-control)]"
      >
        <Copy className="size-3.5" />
      </button>
      <button
        type="button"
        aria-label="Delete item"
        title="Delete"
        onClick={onRemove}
        className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive inline-flex size-7 items-center justify-center rounded-[var(--ui-radius-control)]"
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  )
}

function SortableBentoTile({
  tile,
  doc,
  breakpoint,
  maxCols,
  gridRef,
  rowHeight,
  gap,
  selected,
  onSelect,
  onResize,
  onResizeEnd,
  onDuplicate,
  onRemove,
}: {
  tile: BentoTileNode
  doc: StudioDocument
  breakpoint: Breakpoint
  maxCols: number
  gridRef: React.RefObject<HTMLDivElement | null>
  rowHeight: number
  gap: number
  selected: boolean
  onSelect: () => void
  onResize: (patch: { colSpan?: number; rowSpan?: number }, dragging?: boolean) => void
  onResizeEnd: () => void
  onDuplicate: () => void
  onRemove: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tile.id })
  const span = tile.span[breakpoint]
  const childId = tile.children[0]
  const child = childId ? doc.nodes[childId] : null

  const startCornerResize = (event: React.PointerEvent) => {
    event.preventDefault()
    event.stopPropagation()
    const gridEl = gridRef.current
    if (!gridEl) return
    const rect = gridEl.getBoundingClientRect()
    const colWidth = (rect.width - gap * (maxCols - 1)) / Math.max(1, maxCols)
    const startX = event.clientX
    const startY = event.clientY
    const startCols = span.colSpan
    const startRows = span.rowSpan
    let lastCols = startCols
    let lastRows = startRows

    const onMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY
      const nextCols = Math.max(1, Math.min(maxCols, startCols + Math.round(dx / Math.max(40, colWidth + gap))))
      const nextRows = Math.max(1, Math.min(4, startRows + Math.round(dy / Math.max(60, rowHeight + gap))))
      if (nextCols !== lastCols || nextRows !== lastRows) {
        lastCols = nextCols
        lastRows = nextRows
        onResize({ colSpan: nextCols, rowSpan: nextRows }, true)
      }
    }
    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      onResizeEnd()
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const variantRing =
    tile.variant === "elevated"
      ? "shadow-[var(--shadow-md)]"
      : tile.variant === "accent"
        ? "ring-1 ring-primary/50"
        : ""

  return (
    <div
      ref={setNodeRef}
      data-builder-tile={tile.id}
      onClick={(e) => { e.stopPropagation(); onSelect() }}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        gridColumn: `span ${Math.min(maxCols, span.colSpan)} / span ${Math.min(maxCols, span.colSpan)}`,
        gridRow: `span ${span.rowSpan} / span ${span.rowSpan}`,
      }}
      className={
        "group relative min-w-0 rounded-[var(--ui-radius-panel)] transition-shadow " +
        variantRing +
        (isDragging ? " z-30 opacity-80 shadow-xl" : "") +
        (selected ? " ring-2 ring-primary ring-offset-2 ring-offset-background" : " hover:ring-1 hover:ring-primary/40")
      }
    >
      <ItemActionBar
        visible={selected}
        dragAttributes={attributes as unknown as Record<string, unknown>}
        dragListeners={listeners as unknown as Record<string, unknown>}
        span={span}
        maxCols={maxCols}
        onResize={(patch) => onResize(patch, false)}
        onDuplicate={onDuplicate}
        onRemove={onRemove}
      />

      <div className="h-full w-full">
        {child && (child.kind === "widget" || child.kind === "marketing") ? (
          <BlockRenderer blockType={child.blockType} props={child.props} />
        ) : (
          <div className="border-border bg-card flex h-full items-center justify-center rounded-[var(--ui-radius-panel)] border p-4 text-xs text-muted-foreground">
            Empty tile
          </div>
        )}
      </div>

      <button
        type="button"
        aria-label="Drag to resize tile"
        title="Drag corner to resize"
        onPointerDown={startCornerResize}
        className={
          "border-primary/70 absolute right-1.5 bottom-1.5 z-20 size-3.5 cursor-nwse-resize rounded-br-[3px] border-r-2 border-b-2 transition-opacity " +
          (selected ? "opacity-90" : "opacity-0 group-hover:opacity-75")
        }
      />
    </div>
  )
}

function SortableSectionCard({
  nodeId,
  selected,
  onSelect,
  onDuplicate,
  onRemove,
  children,
}: {
  nodeId: NodeId
  selected: boolean
  onSelect: () => void
  onDuplicate: () => void
  onRemove: () => void
  children: React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: nodeId })
  return (
    <div
      ref={setNodeRef}
      data-builder-section={nodeId}
      onClick={(e) => { e.stopPropagation(); onSelect() }}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={
        "group relative rounded-[var(--ui-radius-panel)] " +
        (isDragging ? "z-30 opacity-80" : "") +
        (selected ? " ring-2 ring-primary ring-offset-2 ring-offset-background" : " hover:ring-1 hover:ring-primary/40")
      }
    >
      <ItemActionBar
        visible={selected}
        dragAttributes={attributes as unknown as Record<string, unknown>}
        dragListeners={listeners as unknown as Record<string, unknown>}
        onDuplicate={onDuplicate}
        onRemove={onRemove}
      />
      {children}
    </div>
  )
}

/** Ambient blueprint ghost skeleton rendered when starting from a Blank Page. */
function getBlankBlueprintSlots(cols: number): Array<{ colSpan: number; rowSpan: number }> {
  if (cols >= 12) {
    return [
      { colSpan: 3, rowSpan: 1 },
      { colSpan: 3, rowSpan: 1 },
      { colSpan: 6, rowSpan: 1 },
      { colSpan: 8, rowSpan: 2 },
      { colSpan: 4, rowSpan: 2 },
    ]
  }
  if (cols === 6) {
    return [
      { colSpan: 3, rowSpan: 1 },
      { colSpan: 3, rowSpan: 1 },
      { colSpan: 6, rowSpan: 2 },
    ]
  }
  if (cols === 4) {
    return [
      { colSpan: 2, rowSpan: 1 },
      { colSpan: 2, rowSpan: 1 },
      { colSpan: 2, rowSpan: 1 },
    ]
  }
  if (cols === 3) {
    return [
      { colSpan: 1, rowSpan: 1 },
      { colSpan: 2, rowSpan: 1 },
      { colSpan: 1, rowSpan: 1 },
    ]
  }
  if (cols === 2) {
    return [
      { colSpan: 1, rowSpan: 1 },
      { colSpan: 2, rowSpan: 1 },
    ]
  }
  return [
    { colSpan: 1, rowSpan: 1 },
    { colSpan: 1, rowSpan: 1 },
  ]
}

export function BuilderWorkspace({
  mode,
  activeTheme,
  dark,
  onToggleDark,
  workbenchOpen,
  onToggleWorkbench,
  showShellToggles = false,
  sidebarHidden = false,
  onOpenSidebar,
}: {
  mode: "bento" | "app"
  activeTheme: ThemeParams
  dark: boolean
  onToggleDark: () => void
  workbenchOpen: boolean
  onToggleWorkbench: () => void
  showShellToggles?: boolean
  sidebarHidden?: boolean
  onOpenSidebar?: () => void
}) {
  const slotKey = mode === "bento" ? "bento-builder" : "app-builder"
  const defaultPresetId = mode === "bento" ? "bento-product-12" : "app-saas-dashboard"

  const [history, setHistory] = useState(() => createHistory(loadBuilderDocument(slotKey, defaultPresetId, activeTheme)))
  const doc = history.present
  const [activeScreenId, setActiveScreenId] = useState<ScreenId>(() => doc.screens[0]!.id)
  const [selectedId, setSelectedId] = useState<NodeId | null>(null)
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("lg")
  const [leftOpen, setLeftOpen] = useState(true)
  const [leftTab, setLeftTab] = useState<"blocks" | "screens">("blocks")
  const [inspectorOpen, setInspectorOpen] = useState(true)
  const [exportOpen, setExportOpen] = useState(false)
  const [hoveredBlockType, setHoveredBlockType] = useState<string | null>(null)
  const [blockQuery, setBlockQuery] = useState("")
  const [openCategories, setOpenCategories] = useState<Set<BlockCategory>>(
    () => new Set(mode === "bento" ? ["app-metrics", "charts", "marketing"] : ["app-metrics", "charts", "data"]),
  )

  const gridRef = useRef<HTMLDivElement | null>(null)
  const canvasScrollRef = useRef<HTMLElement | null>(null)
  const blockSearchRef = useRef<HTMLInputElement | null>(null)
  const pendingScrollIdRef = useRef<NodeId | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const commit = useCallback((updater: (current: StudioDocument) => StudioDocument, options?: CommitHistoryOptions) => {
    setHistory((prev) => commitHistory(prev, updater(prev.present), options))
  }, [])

  // Persist current document locally
  useEffect(() => {
    saveBuilderDocument(slotKey, doc)
  }, [slotKey, doc])

  // Keep activeScreenId valid after undo/preset switches
  const activeScreen = useMemo(
    () => doc.screens.find((s) => s.id === activeScreenId) ?? doc.screens[0]!,
    [doc.screens, activeScreenId],
  )
  useEffect(() => {
    if (activeScreen.id !== activeScreenId) setActiveScreenId(activeScreen.id)
  }, [activeScreen.id, activeScreenId])

  // Auto-scroll newly added element into view ONLY when it falls outside the canvas viewport
  useEffect(() => {
    const targetId = pendingScrollIdRef.current
    if (!targetId) return
    pendingScrollIdRef.current = null

    const frame = requestAnimationFrame(() => {
      const scroller = canvasScrollRef.current
      if (!scroller) return
      const el = scroller.querySelector<HTMLElement>(
        `[data-builder-tile="${targetId}"], [data-builder-section="${targetId}"]`,
      )
      if (!el) return
      const elRect = el.getBoundingClientRect()
      const scrollerRect = scroller.getBoundingClientRect()
      const isOutside =
        elRect.top < scrollerRect.top + 8 ||
        elRect.bottom > scrollerRect.bottom - 8 ||
        elRect.left < scrollerRect.left + 8 ||
        elRect.right > scrollerRect.right - 8
      if (isOutside) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [doc])

  // Keyboard Undo / Redo / Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault()
        setHistory((h) => (e.shiftKey ? redoHistory(h) : undoHistory(h)))
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault()
        setHistory((h) => redoHistory(h))
      } else if (e.key === "Escape") {
        setSelectedId(null)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const primaryBentoGrid = useMemo<BentoGridNode | null>(() => {
    for (const rootId of activeScreen.rootIds) {
      const node = doc.nodes[rootId]
      if (node?.kind === "bento-grid") return node
    }
    return null
  }, [activeScreen.rootIds, doc.nodes])

  const liveDocForExport = useMemo<StudioDocument>(
    () => ({ ...doc, theme: activeTheme }),
    [doc, activeTheme],
  )

  const handleAddBlock = (blockType: string) => {
    const def = getBlockDefinition(blockType)
    if (!def) return
    const innerId = createNodeId(def.kind === "marketing" ? "m" : "w")
    const innerNode: WidgetNode | StudioDocument["nodes"][string] =
      def.kind === "marketing"
        ? { id: innerId, kind: "marketing", label: def.title, blockType: def.type, props: { ...def.defaultProps } }
        : { id: innerId, kind: "widget", label: def.title, blockType: def.type, props: { ...def.defaultProps } }

    if (primaryBentoGrid) {
      const tileId = createNodeId("t")
      const cols = primaryBentoGrid.cols
      const tile: BentoTileNode = {
        id: tileId,
        kind: "bento-tile",
        label: def.title,
        span: {
          sm: { colSpan: Math.min(cols.sm, def.defaultBentoSpan.sm.colSpan), rowSpan: def.defaultBentoSpan.sm.rowSpan },
          md: { colSpan: Math.min(cols.md, def.defaultBentoSpan.md.colSpan), rowSpan: def.defaultBentoSpan.md.rowSpan },
          lg: { colSpan: Math.min(cols.lg, def.defaultBentoSpan.lg.colSpan), rowSpan: def.defaultBentoSpan.lg.rowSpan },
        },
        variant: defaultBentoTileVariant(def.type),
        padding: "none",
        children: [innerId],
      }
      pendingScrollIdRef.current = tileId
      commit((current) => addNode(current, { kind: "node", nodeId: primaryBentoGrid.id }, tile, undefined, { [innerId]: innerNode }))
      setSelectedId(tileId)
      return
    }

    pendingScrollIdRef.current = innerId
    commit((current) => addNode(current, { kind: "screen", screenId: activeScreen.id }, innerNode))
    setSelectedId(innerId)
  }

  const focusElementsPanel = () => {
    setLeftOpen(true)
    setLeftTab("blocks")
    requestAnimationFrame(() => blockSearchRef.current?.focus())
  }

  const handleBentoDragEnd = (grid: BentoGridNode, event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const from = grid.children.indexOf(String(active.id))
    const to = grid.children.indexOf(String(over.id))
    if (from === -1 || to === -1) return
    commit((current) => reorderChildren(current, { kind: "node", nodeId: grid.id }, from, to))
  }

  const handleScreenDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const from = activeScreen.rootIds.indexOf(String(active.id))
    const to = activeScreen.rootIds.indexOf(String(over.id))
    if (from === -1 || to === -1) return
    commit((current) => reorderChildren(current, { kind: "screen", screenId: activeScreen.id }, from, to))
  }

  const handleShuffle = () => {
    const target: ParentTarget = primaryBentoGrid
      ? { kind: "node", nodeId: primaryBentoGrid.id }
      : { kind: "screen", screenId: activeScreen.id }
    commit((current) => shuffleChildren(current, target))
  }

  const handlePresetChange = (presetId: string) => {
    const next = createPresetDocument(presetId, activeTheme)
    setHistory((h) => commitHistory(h, next))
    setActiveScreenId(next.screens[0]!.id)
    setSelectedId(null)
  }

  const handleReset = () => {
    clearBuilderDocument(slotKey)
    const fresh = createPresetDocument(defaultPresetId, activeTheme)
    setHistory(createHistory(fresh))
    setActiveScreenId(fresh.screens[0]!.id)
    setSelectedId(null)
  }

  const handleAddScreen = () => {
    const idx = doc.screens.length + 1
    const gridId = createNodeId("bento")
    const grid: BentoGridNode = {
      id: gridId,
      kind: "bento-grid",
      label: "Bento Grid",
      cols: { sm: 1, md: 6, lg: 12 },
      rowHeight: 148,
      gap: 16,
      dense: true,
      children: [],
    }
    commit((current) => {
      const added = addScreen(current, {
        slug: `view-${idx}`,
        title: `View ${idx}`,
        route: `/view-${idx}`,
        rootIds: [],
        layout: { surface: "flat", density: "comfortable", maxWidth: "full", padding: "md" },
      })
      setActiveScreenId(added.screenId)
      return addNode(added.doc, { kind: "screen", screenId: added.screenId }, grid)
    })
  }

  const toggleCategory = (category: BlockCategory) => {
    setOpenCategories((current) => {
      const next = new Set(current)
      if (next.has(category)) next.delete(category)
      else next.add(category)
      return next
    })
  }

  const presetOptions = useMemo(
    () => (mode === "bento" ? BUILDER_PRESETS.filter((p) => p.mode === "bento") : BUILDER_PRESETS),
    [mode],
  )

  const hoveredDef = hoveredBlockType ? getBlockDefinition(hoveredBlockType) : undefined

  const renderBentoGrid = (grid: BentoGridNode) => {
    const cols = grid.cols[breakpoint]
    const isEmpty = grid.children.length === 0
    const defaultGhostCols = isEmpty
      ? (cols >= 12 ? 6 : cols >= 6 ? 3 : cols >= 4 ? 2 : cols >= 3 ? 2 : 1)
      : (cols >= 12 ? 4 : cols >= 6 ? 3 : 1)
    const defaultGhostRows = isEmpty && cols >= 12 ? 2 : 1
    const ghostColSpan = hoveredDef ? Math.min(cols, hoveredDef.defaultBentoSpan[breakpoint].colSpan) : defaultGhostCols
    const ghostRowSpan = hoveredDef ? hoveredDef.defaultBentoSpan[breakpoint].rowSpan : defaultGhostRows

    return (
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => handleBentoDragEnd(grid, e)}>
        <SortableContext items={grid.children} strategy={rectSortingStrategy}>
          <div
            ref={gridRef}
            data-builder-bento={grid.id}
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gap: `${grid.gap}px`,
              gridAutoRows: `minmax(${grid.rowHeight}px, auto)`,
              gridAutoFlow: grid.dense ? "dense" : "row",
            }}
          >
            {grid.children.map((childId) => {
              const tile = doc.nodes[childId]
              if (!tile || tile.kind !== "bento-tile") return null
              return (
                <SortableBentoTile
                  key={tile.id}
                  tile={tile}
                  doc={doc}
                  breakpoint={breakpoint}
                  maxCols={cols}
                  gridRef={gridRef}
                  rowHeight={grid.rowHeight}
                  gap={grid.gap}
                  selected={selectedId === tile.id}
                  onSelect={() => setSelectedId(tile.id)}
                  onResize={(patch, dragging) =>
                    commit(
                      (c) => resizeBentoTile(c, tile.id, breakpoint, patch),
                      dragging ? { groupKey: `resize:${tile.id}`, windowMs: 10000 } : undefined,
                    )
                  }
                  onResizeEnd={() => setHistory((h) => flushHistoryGroup(h))}
                  onDuplicate={() => {
                    commit((c) => {
                      const res = duplicateNode(c, tile.id)
                      if (res.newId) {
                        pendingScrollIdRef.current = res.newId
                        setSelectedId(res.newId)
                      }
                      return res.doc
                    })
                  }}
                  onRemove={() => {
                    commit((c) => removeNode(c, tile.id))
                    if (selectedId === tile.id) setSelectedId(null)
                  }}
                />
              )
            })}

            {/* Active Empty Space Ghost indicating exact placement for the next selected element */}
            <button
              type="button"
              data-builder-ghost="next"
              onClick={(e) => {
                e.stopPropagation()
                focusElementsPanel()
              }}
              style={{
                gridColumn: `span ${ghostColSpan} / span ${ghostColSpan}`,
                gridRow: `span ${ghostRowSpan} / span ${ghostRowSpan}`,
              }}
              className={
                "group/ghost flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-[var(--ui-radius-panel)] border-2 border-dashed px-4 py-5 text-center transition-all " +
                (hoveredDef
                  ? "border-primary/70 bg-primary/[0.06] text-primary shadow-sm"
                  : isEmpty
                    ? "border-primary/45 bg-primary/[0.03] text-foreground hover:border-primary/70 hover:bg-primary/[0.06]"
                    : "border-border/80 bg-muted/15 text-muted-foreground hover:border-primary/50 hover:bg-primary/[0.04] hover:text-foreground")
              }
            >
              <span
                className={
                  "inline-flex size-8 items-center justify-center rounded-full border border-dashed transition-colors " +
                  (hoveredDef ? "border-primary/60 bg-primary/10 text-primary" : "border-border bg-background/80")
                }
              >
                <Plus className="size-4" />
              </span>
              <div className="space-y-0.5">
                <div className="text-xs font-medium">
                  {hoveredDef ? `Place ${hoveredDef.title}` : "Next element places here"}
                </div>
                <div className="text-muted-foreground font-mono text-[10px]">
                  {ghostColSpan}×{ghostRowSpan} · {hoveredDef ? "Click element to insert" : "Pick from Elements panel"}
                </div>
              </div>
            </button>

            {/* Ambient ghost blueprint slots when starting on a Blank Page */}
            {isEmpty
              ? getBlankBlueprintSlots(cols).map((slot, idx) => (
                  <div
                    key={idx}
                    data-builder-ghost="blueprint"
                    aria-hidden="true"
                    style={{
                      gridColumn: `span ${Math.min(cols, slot.colSpan)} / span ${Math.min(cols, slot.colSpan)}`,
                      gridRow: `span ${slot.rowSpan} / span ${slot.rowSpan}`,
                    }}
                    className="border-border/60 bg-muted/10 pointer-events-none flex flex-col justify-between rounded-[var(--ui-radius-panel)] border border-dashed p-4 opacity-70"
                  >
                    <div className="flex items-center justify-between">
                      <span className="bg-muted-foreground/15 h-2 w-20 rounded-full" />
                      <span className="bg-muted-foreground/15 h-2 w-8 rounded-full" />
                    </div>
                    <div className="space-y-2">
                      <span className="bg-muted-foreground/10 block h-2 w-3/4 rounded-full" />
                      <span className="bg-muted-foreground/10 block h-2 w-1/2 rounded-full" />
                    </div>
                  </div>
                ))
              : null}
          </div>
        </SortableContext>
      </DndContext>
    )
  }

  const renderRootNode = (rootId: NodeId) => {
    const node = doc.nodes[rootId]
    if (!node) return null
    if (node.kind === "bento-grid") return renderBentoGrid(node)
    if (node.kind === "container") {
      const container = node as ContainerNode
      const cols = container.layout.type === "grid"
        ? (typeof container.layout.cols === "number" ? container.layout.cols : (container.layout.cols[breakpoint] ?? 1))
        : 1
      return (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: `${"gap" in container.layout ? container.layout.gap : 16}px`,
          }}
        >
          {container.children.map((cid) => {
            const child = doc.nodes[cid]
            if (!child || (child.kind !== "widget" && child.kind !== "marketing")) return null
            const isSelected = selectedId === cid
            return (
              <div
                key={cid}
                data-builder-tile={cid}
                onClick={(e) => { e.stopPropagation(); setSelectedId(cid) }}
                className={
                  "group relative rounded-[var(--ui-radius-panel)] " +
                  (isSelected ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "hover:ring-1 hover:ring-primary/40")
                }
              >
                <ItemActionBar
                  visible={isSelected}
                  onDuplicate={() => {
                    commit((c) => {
                      const res = duplicateNode(c, cid)
                      if (res.newId) {
                        pendingScrollIdRef.current = res.newId
                        setSelectedId(res.newId)
                      }
                      return res.doc
                    })
                  }}
                  onRemove={() => {
                    commit((c) => removeNode(c, cid))
                    if (selectedId === cid) setSelectedId(null)
                  }}
                />
                <BlockRenderer blockType={child.blockType} props={child.props} />
              </div>
            )
          })}
        </div>
      )
    }
    if (node.kind === "widget" || node.kind === "marketing") {
      return <BlockRenderer blockType={node.blockType} props={node.props} />
    }
    return null
  }

  const activeColPreset = primaryBentoGrid
    ? BENTO_COLUMN_PRESETS.find((p) => p.cols.lg === primaryBentoGrid.cols.lg)?.id ?? "12-col"
    : "12-col"

  const normalizedQuery = blockQuery.trim().toLowerCase()

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden" data-builder-mode={mode}>
      {/* Studio-aligned Builder Header: exact --ui-shell-toolbar-height matching catalog & workbench */}
      <header className="studio-builder-header">
        <div className="flex min-w-0 items-center gap-2">
          {sidebarHidden ? (
            <>
              <a href="#/" className="shrink-0 whitespace-nowrap font-heading text-sm font-semibold tracking-tight">
                ui-studio
              </a>
              <button
                type="button"
                onClick={onOpenSidebar}
                aria-label="Open sidebar"
                title="Open sidebar"
                className="studio-icon-button"
              >
                <PanelLeftOpen className="size-4" />
              </button>
              <span className="bg-[var(--ui-divider)] mx-0.5 h-4 w-px shrink-0" aria-hidden="true" />
            </>
          ) : null}

          <button
            type="button"
            onClick={() => setLeftOpen((v) => !v)}
            data-active={leftOpen ? "true" : "false"}
            aria-pressed={leftOpen}
            aria-label="Toggle elements panel"
            title="Elements panel"
            className="studio-icon-button"
          >
            <PanelLeft className="size-4" />
          </button>

          <h1 className="font-heading shrink-0 whitespace-nowrap text-sm font-semibold">
            {mode === "bento" ? "Bento Builder" : "App Builder"}
          </h1>

          <Select value={doc.id} onValueChange={(v) => v && handlePresetChange(String(v))}>
            <SelectTrigger className="h-8 w-44 text-xs sm:w-52" aria-label="Starter preset">
              <SelectValue>
                {presetOptions.find((p) => p.id === doc.id)?.title ?? doc.name}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {presetOptions.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {primaryBentoGrid ? (
            <div
              className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] hidden items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5 md:flex"
              role="group"
              aria-label="Grid columns"
            >
              {BENTO_COLUMN_PRESETS.map((preset) => {
                const active = activeColPreset === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    title={`${preset.label} columns`}
                    onClick={() => commit((c) => setBentoColumns(c, primaryBentoGrid.id, { ...preset.cols }))}
                    className={
                      "inline-flex h-6 min-w-7 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] px-2 font-mono text-[11px] font-medium transition-colors " +
                      (active
                        ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                        : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                    }
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleShuffle}
            aria-label="Shuffle layout"
            title="Shuffle layout"
            className="studio-icon-button"
          >
            <Shuffle className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setHistory((h) => undoHistory(h))}
            disabled={!canUndo(history)}
            aria-label="Undo"
            title="Undo"
            className="studio-icon-button disabled:pointer-events-none disabled:opacity-35"
          >
            <Undo2 className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setHistory((h) => redoHistory(h))}
            disabled={!canRedo(history)}
            aria-label="Redo"
            title="Redo"
            className="studio-icon-button disabled:pointer-events-none disabled:opacity-35"
          >
            <Redo2 className="size-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset starter"
            title="Reset starter"
            className="studio-icon-button"
          >
            <RotateCcw className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            aria-label="Export"
            title="Export"
            className="studio-icon-button"
          >
            <Share className="size-4" />
          </button>

          <span className="bg-[var(--ui-divider)] mx-1 h-4 w-px shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setInspectorOpen((v) => !v)}
            data-active={inspectorOpen ? "true" : "false"}
            aria-pressed={inspectorOpen}
            aria-label="Toggle inspector panel"
            title="Inspector panel"
            className="studio-icon-button"
          >
            <PanelRight className="size-4" />
          </button>

          {showShellToggles ? (
            <>
              <span className="bg-[var(--ui-divider)] mx-1 h-4 w-px shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={onToggleDark}
                aria-pressed={dark}
                aria-label={dark ? "Use light mode" : "Use dark mode"}
                title={dark ? "Switch to light mode" : "Switch to dark mode"}
                className="studio-icon-button"
              >
                {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </button>
              <button
                type="button"
                onClick={onToggleWorkbench}
                aria-label="Open workbench"
                aria-pressed={workbenchOpen}
                data-active={workbenchOpen ? "true" : "false"}
                title="Theme workbench"
                className="studio-icon-button"
              >
                <SlidersHorizontal className="size-4" />
              </button>
            </>
          ) : null}
        </div>
      </header>

      {/* Main 3-Pane Independently Scrolling Builder Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Elements / Screens Panel */}
        {leftOpen ? (
          <aside className="studio-builder-panel studio-builder-panel--left w-[268px] shrink-0" aria-label="Elements panel">
            <div className="studio-builder-panel-header">
              {mode === "app" ? (
                <div className="flex items-center gap-1" role="tablist" aria-label="Left panel views">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={leftTab === "blocks"}
                    data-active={leftTab === "blocks" ? "true" : "false"}
                    onClick={() => setLeftTab("blocks")}
                    className="workbench-label hover:bg-[var(--ui-control-hover-bg)] data-[active=true]:bg-[var(--ui-control-active-bg)] data-[active=true]:text-primary rounded-[var(--ui-radius-control)] px-2 py-1 transition-colors"
                  >
                    Elements
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={leftTab === "screens"}
                    data-active={leftTab === "screens" ? "true" : "false"}
                    onClick={() => setLeftTab("screens")}
                    className="workbench-label hover:bg-[var(--ui-control-hover-bg)] data-[active=true]:bg-[var(--ui-control-active-bg)] data-[active=true]:text-primary inline-flex items-center gap-1.5 rounded-[var(--ui-radius-control)] px-2 py-1 transition-colors"
                  >
                    <Layers className="size-3" />
                    Screens
                    <span className="text-muted-foreground font-mono text-[10px]">{doc.screens.length}</span>
                  </button>
                </div>
              ) : (
                <span className="workbench-label text-muted-foreground">Elements</span>
              )}
              <button
                type="button"
                onClick={() => setLeftOpen(false)}
                aria-label="Close elements panel"
                title="Close elements panel"
                className="studio-icon-button size-7"
              >
                <PanelLeftClose className="size-3.5" />
              </button>
            </div>

            <div className="studio-builder-panel-body">
              {leftTab === "screens" && mode === "app" ? (
                <div className="flex flex-col gap-4 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="workbench-label text-muted-foreground">App Screens</span>
                    <Button type="button" size="sm" variant="outline" className="h-7 px-2 text-[11px]" onClick={handleAddScreen}>
                      <Plus className="mr-1 size-3" />
                      New
                    </Button>
                  </div>
                  <div className="flex flex-col gap-1">
                    {doc.screens.map((s) => (
                      <div
                        key={s.id}
                        className={
                          "flex items-center justify-between gap-1 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 transition-colors " +
                          (s.id === activeScreen.id
                            ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                            : "hover:bg-[var(--ui-control-hover-bg)]")
                        }
                      >
                        <button type="button" className="flex-1 text-left" onClick={() => { setActiveScreenId(s.id); setSelectedId(null) }}>
                          {s.title}
                        </button>
                        {doc.screens.length > 1 ? (
                          <button
                            type="button"
                            aria-label={`Remove ${s.title}`}
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => commit((c) => removeScreen(c, s.id))}
                          >
                            <Trash2 className="size-3" />
                          </button>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  <Separator />
                  <div className="flex flex-col gap-3">
                    <span className="workbench-label text-muted-foreground">App Shell Chrome</span>
                    <div className="flex items-center justify-between">
                      <span>Sidebar Navigation</span>
                      <Switch checked={doc.chrome.showNav} onCheckedChange={(v) => commit((c) => updateChrome(c, { showNav: Boolean(v) }))} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Top Header</span>
                      <Switch checked={doc.chrome.showHeader} onCheckedChange={(v) => commit((c) => updateChrome(c, { showHeader: Boolean(v) }))} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 p-3">
                  <div className="relative">
                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
                    <Input
                      ref={blockSearchRef}
                      value={blockQuery}
                      onChange={(e) => setBlockQuery(e.target.value)}
                      placeholder="Filter elements..."
                      aria-label="Filter elements"
                      className="h-8 pl-8 text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    {CATEGORIES.map((category) => {
                      const defs = BLOCK_DEFINITIONS.filter((d) => {
                        if (d.category !== category) return false
                        if (!normalizedQuery) return true
                        return (
                          d.title.toLowerCase().includes(normalizedQuery) ||
                          d.description.toLowerCase().includes(normalizedQuery) ||
                          BLOCK_CATEGORY_LABELS[category].toLowerCase().includes(normalizedQuery)
                        )
                      })
                      if (!defs.length) return null
                      const isOpen = normalizedQuery.length > 0 || openCategories.has(category)
                      return (
                        <section
                          key={category}
                          data-builder-category={category}
                          className="border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] overflow-hidden rounded-[var(--ui-radius-panel)] border"
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleCategory(category)}
                            className="hover:bg-[var(--ui-control-hover-bg)] flex min-h-9 w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors"
                          >
                            <span className="workbench-label text-muted-foreground">{BLOCK_CATEGORY_LABELS[category]}</span>
                            <span className="flex items-center gap-1.5">
                              <span className="text-muted-foreground font-mono text-[10px]">{defs.length}</span>
                              {isOpen ? (
                                <ChevronDown className="text-muted-foreground size-3.5 shrink-0" />
                              ) : (
                                <ChevronRight className="text-muted-foreground size-3.5 shrink-0" />
                              )}
                            </span>
                          </button>

                          {isOpen ? (
                            <div className="border-[var(--ui-divider)] flex flex-col gap-2 border-t p-2">
                              {defs.map((def) => {
                                const previewSpan = primaryBentoGrid
                                  ? `${Math.min(primaryBentoGrid.cols[breakpoint], def.defaultBentoSpan[breakpoint].colSpan)}×${def.defaultBentoSpan[breakpoint].rowSpan}`
                                  : null
                                return (
                                  <button
                                    key={def.type}
                                    type="button"
                                    data-builder-block={def.type}
                                    onClick={() => handleAddBlock(def.type)}
                                    onMouseEnter={() => setHoveredBlockType(def.type)}
                                    onMouseLeave={() => setHoveredBlockType((cur) => (cur === def.type ? null : cur))}
                                    onFocus={() => setHoveredBlockType(def.type)}
                                    onBlur={() => setHoveredBlockType((cur) => (cur === def.type ? null : cur))}
                                    className="group/item border-border/80 bg-background hover:border-primary/60 hover:bg-[var(--ui-control-hover-bg)] flex flex-col gap-2 rounded-[var(--ui-radius-control)] border p-2 text-left transition-all"
                                  >
                                    <BlockPreviewThumb blockType={def.type} />
                                    <div className="flex items-center justify-between gap-2 px-0.5">
                                      <span className="truncate text-xs font-medium">{def.title}</span>
                                      <span className="flex shrink-0 items-center gap-1">
                                        {previewSpan ? (
                                          <span className="text-muted-foreground font-mono text-[10px]">{previewSpan}</span>
                                        ) : null}
                                        <Plus className="text-muted-foreground group-hover/item:text-primary size-3.5 transition-colors" />
                                      </span>
                                    </div>
                                  </button>
                                )
                              })}
                            </div>
                          ) : null}
                        </section>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </aside>
        ) : null}

        {/* Center Main Content Area: Naturally Centered Viewport Switcher + Independent Canvas Scroller */}
        <div className="flex min-w-0 min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex shrink-0 items-center justify-center px-5 pt-3 pb-2">
            <div
              className="border-[var(--ui-divider)] bg-[var(--ui-panel)] inline-flex items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5 shadow-xs"
              role="group"
              aria-label="Viewport size"
            >
              {(
                [
                  ["lg", Laptop, "Desktop"],
                  ["md", Tablet, "Tablet"],
                  ["sm", Smartphone, "Mobile"],
                ] as const
              ).map(([bp, Icon, label]) => {
                const active = breakpoint === bp
                return (
                  <button
                    key={bp}
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-pressed={active}
                    onClick={() => setBreakpoint(bp)}
                    className={
                      "inline-flex size-7 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] transition-colors " +
                      (active
                        ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                        : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                    }
                  >
                    <Icon className="size-3.5" />
                  </button>
                )
              })}
            </div>
          </div>

          <section
            ref={canvasScrollRef}
            data-builder-canvas=""
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-2 pb-10"
            onClick={() => setSelectedId(null)}
          >
            <div
              style={{ width: VIEWPORT_WIDTHS[breakpoint], maxWidth: "100%" }}
              className="border-[var(--ui-divider)] bg-background mx-auto flex min-h-[600px] flex-col rounded-[var(--ui-radius-shell)] border shadow-sm transition-[width] duration-200"
            >
              {mode === "app" && doc.chrome.showHeader ? (
                <div className="border-[var(--ui-divider)] bg-card/70 flex items-center justify-between rounded-t-[var(--ui-radius-shell)] border-b px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-sm font-semibold">{doc.chrome.brandTitle || doc.name}</span>
                    <Badge variant="outline" className="text-[10px]">{activeScreen.title}</Badge>
                  </div>
                  <span className="text-muted-foreground font-mono text-[11px]">
                    {doc.app.baseRoute}{activeScreen.route === "/" ? "" : activeScreen.route}
                  </span>
                </div>
              ) : null}

              <div className="flex min-h-0 flex-1">
                {mode === "app" && doc.chrome.showNav && breakpoint !== "sm" ? (
                  <nav
                    className="border-[var(--ui-divider)] bg-sidebar text-sidebar-foreground flex w-48 shrink-0 flex-col gap-1 border-r p-3"
                    aria-label="Composed app navigation"
                  >
                    <span className="workbench-label text-muted-foreground px-2 pb-1">Workspace</span>
                    {doc.screens.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setActiveScreenId(s.id); setSelectedId(null) }}
                        className={
                          "rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors " +
                          (s.id === activeScreen.id ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "hover:bg-sidebar-accent/50")
                        }
                      >
                        {s.title}
                      </button>
                    ))}
                  </nav>
                ) : null}

                <div className="min-w-0 flex-1 px-5 pt-6 pb-6">
                  {activeScreen.rootIds.length === 1 && primaryBentoGrid ? (
                    renderBentoGrid(primaryBentoGrid)
                  ) : (
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleScreenDragEnd}>
                      <SortableContext items={activeScreen.rootIds} strategy={rectSortingStrategy}>
                        <div className="flex flex-col gap-7">
                          {activeScreen.rootIds.map((rootId) => {
                            const node = doc.nodes[rootId]
                            if (!node) return null
                            if (node.kind === "bento-grid") {
                              return <div key={rootId}>{renderBentoGrid(node)}</div>
                            }
                            return (
                              <SortableSectionCard
                                key={rootId}
                                nodeId={rootId}
                                selected={selectedId === rootId}
                                onSelect={() => setSelectedId(rootId)}
                                onDuplicate={() => {
                                  commit((c) => {
                                    const res = duplicateNode(c, rootId)
                                    if (res.newId) {
                                      pendingScrollIdRef.current = res.newId
                                      setSelectedId(res.newId)
                                    }
                                    return res.doc
                                  })
                                }}
                                onRemove={() => {
                                  commit((c) => removeNode(c, rootId))
                                  if (selectedId === rootId) setSelectedId(null)
                                }}
                              >
                                {renderRootNode(rootId)}
                              </SortableSectionCard>
                            )
                          })}

                          {/* Empty Space Ghost for non-bento screens */}
                          {!primaryBentoGrid ? (
                            <button
                              type="button"
                              data-builder-ghost="next"
                              onClick={(e) => {
                                e.stopPropagation()
                                focusElementsPanel()
                              }}
                              className={
                                "flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-[var(--ui-radius-panel)] border-2 border-dashed px-4 py-4 text-center transition-all " +
                                (hoveredDef
                                  ? "border-primary/70 bg-primary/[0.06] text-primary"
                                  : "border-border/80 bg-muted/15 text-muted-foreground hover:border-primary/50 hover:bg-primary/[0.04] hover:text-foreground")
                              }
                            >
                              <Plus className="size-4" />
                              <span className="text-xs font-medium">
                                {hoveredDef ? `Place ${hoveredDef.title}` : "Next section places here"}
                              </span>
                            </button>
                          ) : null}
                        </div>
                      </SortableContext>
                    </DndContext>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Contextual Inspector Panel */}
        {inspectorOpen ? (
          <aside className="studio-builder-panel studio-builder-panel--right w-[280px] shrink-0" aria-label="Inspector panel">
            <div className="studio-builder-panel-header">
              <span className="workbench-label text-muted-foreground">Inspector</span>
              <button
                type="button"
                onClick={() => setInspectorOpen(false)}
                aria-label="Close inspector panel"
                title="Close inspector panel"
                className="studio-icon-button size-7"
              >
                <PanelRightClose className="size-3.5" />
              </button>
            </div>
            <div className="studio-builder-panel-body">
              <NodeInspector
                doc={doc}
                selectedId={selectedId}
                breakpoint={breakpoint}
                parentGrid={primaryBentoGrid}
                onResizeTile={(tileId, patch) => commit((c) => resizeBentoTile(c, tileId, breakpoint, patch))}
                onChangeTileVariant={(tileId, variant) =>
                  commit((c) => updateNode<BentoTileNode>(c, tileId, (t) => ({ ...t, variant })))
                }
                onUpdateGrid={(gridId, patch) =>
                  commit((c) => updateNode<BentoGridNode>(c, gridId, (g) => ({ ...g, ...patch })), { groupKey: `grid:${gridId}` })
                }
                onUpdateProps={(nodeId, patch, groupKey) =>
                  commit((c) => updateNodeProps(c, nodeId, patch), groupKey ? { groupKey } : undefined)
                }
                onDuplicate={(nodeId) => {
                  commit((c) => {
                    const res = duplicateNode(c, nodeId)
                    if (res.newId) {
                      pendingScrollIdRef.current = res.newId
                      setSelectedId(res.newId)
                    }
                    return res.doc
                  })
                }}
                onDelete={(nodeId) => {
                  commit((c) => removeNode(c, nodeId))
                  setSelectedId(null)
                }}
                onUpdateAppMeta={(patch, groupKey) =>
                  commit(
                    (c) => ({
                      ...c,
                      name: patch.name ?? c.name,
                      chrome: patch.name ? { ...c.chrome, brandTitle: patch.name } : c.chrome,
                      app: { ...c.app, ...patch },
                    }),
                    groupKey ? { groupKey } : undefined,
                  )
                }
              />
            </div>
          </aside>
        ) : null}
      </div>

      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        doc={liveDocForExport}
        screenId={activeScreen.id}
        dark={dark}
        onImportDocument={(imported) => {
          setHistory((h) => commitHistory(h, imported))
          setActiveScreenId(imported.screens[0]!.id)
          setSelectedId(null)
        }}
      />
    </div>
  )
}
