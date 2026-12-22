import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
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
  type Breakpoint,
  type CommitHistoryOptions,
  type ContainerNode,
  type NodeId,
  type ParentTarget,
  type ScreenId,
  type ShellVariant,
  type StudioDocument,
  type WidgetNode,
} from "@navin_hill/ui-studio-builder"
import { CONTROL_RANGES, type ShellSettings, type ThemeParams } from "@navin_hill/ui-studio-theme"
import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Input } from "@/registry/bases/base/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"
import { Separator } from "@/registry/bases/base/ui/separator"
import { Switch } from "@/registry/bases/base/ui/switch"

import { EdgeResize } from "../components/EdgeResize"
import { NavinHillLogo } from "../components/NavinHillLogo"
import { fetchAgentBuilds, readBuildQueryParam, subscribeAgentBuilds, type AgentBuildRecord } from "./agent-bridge"
import { LiveElementPreview } from "./BlockPreviewThumb"
import { BlockRenderer } from "./BlockRenderer"
import { PALETTE_ENTRY_MAP, PALETTE_SECTIONS, type PaletteEntry, type PaletteSectionId } from "./catalog-parts"
import { ExportDialog } from "./ExportDialog"
import { NodeInspector } from "./NodeInspector"
import { clearBuilderDocument, loadBuilderDocument, saveBuilderDocument } from "./storage"

const VIEWPORT_WIDTHS: Record<Breakpoint, string> = {
  lg: "100%",
  md: "768px",
  sm: "410px",
}

const SHELL_VARIANT_OPTIONS: Array<{ value: ShellVariant; label: string }> = [
  { value: "sidebar", label: "Sidebar Shell" },
  { value: "inset", label: "Inset Floating" },
  { value: "dual-rail", label: "Dual Rail" },
  { value: "top-nav", label: "Top Navigation" },
  { value: "hybrid", label: "Hybrid Shell" },
  { value: "workstation", label: "Workstation Split" },
  { value: "minimal", label: "Minimal Focus" },
]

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

const smartCollisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args)
  if (pointerCollisions.length > 0) return pointerCollisions
  return closestCenter(args)
}

function DraggablePaletteCard({
  entry,
  previewSpan,
  onClick,
  onHover,
}: {
  entry: PaletteEntry
  previewSpan: string | null
  onClick: () => void
  onHover: (id: string | null) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:${entry.id}`,
    data: { source: "palette", entry },
  })
  return (
    <div
      ref={setNodeRef}
      data-builder-block={entry.id}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
      onMouseEnter={() => onHover(entry.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(entry.id)}
      onBlur={() => onHover(null)}
      {...attributes}
      {...listeners}
      className={
        "group/item border-border/80 bg-card/60 hover:border-primary/60 hover:bg-[var(--ui-control-hover-bg)] flex shrink-0 cursor-grab flex-col gap-1.5 rounded-[var(--ui-radius-control)] border p-1.5 text-left transition-all active:cursor-grabbing " +
        (isDragging ? "opacity-40" : "")
      }
    >
      <LiveElementPreview entry={entry} />
      <div className="flex items-center justify-between gap-2 px-1 pb-0.5">
        <span className="truncate text-xs font-medium">{entry.title}</span>
        <span className="flex shrink-0 items-center gap-1">
          {previewSpan ? (
            <span className="text-muted-foreground font-mono text-[10px]">{previewSpan}</span>
          ) : null}
          <Plus className="text-muted-foreground group-hover/item:text-primary size-3.5 transition-colors" />
        </span>
      </div>
    </div>
  )
}

function DroppableNextGhost({
  id,
  data,
  colSpan,
  rowSpan,
  isEmpty,
  previewEntry,
  isPaletteDragging,
  onClick,
  labelFallback,
}: {
  id: string
  data: Record<string, unknown>
  colSpan?: number
  rowSpan?: number
  isEmpty: boolean
  previewEntry?: PaletteEntry
  isPaletteDragging: boolean
  onClick: () => void
  labelFallback: string
}) {
  const { setNodeRef, isOver } = useDroppable({ id, data })
  const active = isOver || Boolean(previewEntry)
  return (
    <button
      ref={setNodeRef}
      type="button"
      data-builder-ghost="next"
      data-drop-over={isOver ? "true" : "false"}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      style={
        colSpan && rowSpan
          ? {
              gridColumn: `span ${colSpan} / span ${colSpan}`,
              gridRow: `span ${rowSpan} / span ${rowSpan}`,
            }
          : undefined
      }
      className={
        "group/ghost flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-[var(--ui-radius-panel)] border-2 border-dashed px-4 py-5 text-center transition-all " +
        (isOver
          ? "border-primary bg-primary/12 text-primary ring-2 ring-primary/30 shadow-sm"
          : active
            ? "border-primary/70 bg-primary/[0.06] text-primary shadow-sm"
            : isEmpty
              ? "border-primary/45 bg-primary/[0.03] text-foreground hover:border-primary/70 hover:bg-primary/[0.06]"
              : "border-border/80 bg-muted/15 text-muted-foreground hover:border-primary/50 hover:bg-primary/[0.04] hover:text-foreground")
      }
    >
      <span
        className={
          "inline-flex size-8 items-center justify-center rounded-full border border-dashed transition-colors " +
          (active ? "border-primary/60 bg-primary/10 text-primary" : "border-border bg-background/80")
        }
      >
        <Plus className="size-4" />
      </span>
      <div className="space-y-0.5">
        <div className="text-xs font-medium">
          {isOver && previewEntry
            ? `Drop ${previewEntry.title} here`
            : previewEntry
              ? `Place ${previewEntry.title}`
              : labelFallback}
        </div>
        {colSpan && rowSpan ? (
          <div className="text-muted-foreground font-mono text-[10px]">
            {colSpan}×{rowSpan} · {isPaletteDragging ? "Drop into this slot" : previewEntry ? "Click or drag to place" : "Drag or click from Elements"}
          </div>
        ) : null}
      </div>
    </button>
  )
}

function DroppableBlueprintSlot({
  id,
  gridId,
  colSpan,
  rowSpan,
  activeEntry,
}: {
  id: string
  gridId: NodeId
  colSpan: number
  rowSpan: number
  activeEntry?: PaletteEntry
}) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { kind: "bento-blueprint", gridId, colSpan, rowSpan },
  })
  return (
    <div
      ref={setNodeRef}
      data-builder-ghost="blueprint"
      data-drop-over={isOver ? "true" : "false"}
      style={{
        gridColumn: `span ${colSpan} / span ${colSpan}`,
        gridRow: `span ${rowSpan} / span ${rowSpan}`,
      }}
      className={
        "flex flex-col justify-between rounded-[var(--ui-radius-panel)] border border-dashed p-4 transition-all " +
        (isOver
          ? "border-primary bg-primary/12 text-primary border-2 opacity-100 ring-2 ring-primary/30"
          : activeEntry
            ? "border-primary/35 bg-primary/[0.03] opacity-85"
            : "border-border/60 bg-muted/10 opacity-70")
      }
    >
      {isOver && activeEntry ? (
        <div className="m-auto flex flex-col items-center gap-1 text-center">
          <Plus className="size-4" />
          <span className="text-xs font-medium">Drop {activeEntry.title}</span>
          <span className="font-mono text-[10px] opacity-80">{colSpan}×{rowSpan}</span>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <span className="bg-muted-foreground/15 h-2 w-20 rounded-full" />
            <span className="text-muted-foreground/60 font-mono text-[10px]">{colSpan}×{rowSpan}</span>
          </div>
          <div className="space-y-2">
            <span className="bg-muted-foreground/10 block h-2 w-3/4 rounded-full" />
            <span className="bg-muted-foreground/10 block h-2 w-1/2 rounded-full" />
          </div>
        </>
      )}
    </div>
  )
}

function SortableBentoTile({
  tile,
  gridId,
  index,
  doc,
  breakpoint,
  maxCols,
  gridRef,
  rowHeight,
  gap,
  selected,
  paletteDragging,
  onSelect,
  onResize,
  onResizeEnd,
  onDuplicate,
  onRemove,
}: {
  tile: BentoTileNode
  gridId: NodeId
  index: number
  doc: StudioDocument
  breakpoint: Breakpoint
  maxCols: number
  gridRef: React.RefObject<HTMLDivElement | null>
  rowHeight: number
  gap: number
  selected: boolean
  paletteDragging: boolean
  onSelect: () => void
  onResize: (patch: { colSpan?: number; rowSpan?: number }, dragging?: boolean) => void
  onResizeEnd: () => void
  onDuplicate: () => void
  onRemove: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging, isOver } = useSortable({
    id: tile.id,
    data: { source: "tile", gridId, tileId: tile.id, index },
  })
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

  const showPaletteDropTarget = paletteDragging && isOver

  return (
    <div
      ref={setNodeRef}
      data-builder-tile={tile.id}
      data-drop-over={showPaletteDropTarget ? "true" : "false"}
      onClick={(e) => { e.stopPropagation(); onSelect() }}
      style={{
        transform: paletteDragging ? undefined : CSS.Transform.toString(transform),
        transition: paletteDragging ? undefined : transition,
        gridColumn: `span ${Math.min(maxCols, span.colSpan)} / span ${Math.min(maxCols, span.colSpan)}`,
        gridRow: `span ${span.rowSpan} / span ${span.rowSpan}`,
      }}
      className={
        "group relative min-w-0 rounded-[var(--ui-radius-panel)] transition-shadow " +
        variantRing +
        (isDragging ? " z-30 opacity-80 shadow-xl" : "") +
        (showPaletteDropTarget
          ? " ring-2 ring-primary ring-offset-2 ring-offset-background"
          : selected
            ? " ring-2 ring-primary ring-offset-2 ring-offset-background"
            : " hover:ring-1 hover:ring-primary/40")
      }
    >
      {showPaletteDropTarget ? (
        <div className="bg-primary text-primary-foreground pointer-events-none absolute -top-3 left-3 z-30 rounded-full px-2.5 py-0.5 text-[10px] font-medium shadow-sm">
          Insert here
        </div>
      ) : null}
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
  index,
  selected,
  paletteDragging,
  onSelect,
  onDuplicate,
  onRemove,
  children,
}: {
  nodeId: NodeId
  index: number
  selected: boolean
  paletteDragging: boolean
  onSelect: () => void
  onDuplicate: () => void
  onRemove: () => void
  children: React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging, isOver } = useSortable({
    id: nodeId,
    data: { source: "section", nodeId, index },
  })
  const showPaletteDropTarget = paletteDragging && isOver
  return (
    <div
      ref={setNodeRef}
      data-builder-section={nodeId}
      data-drop-over={showPaletteDropTarget ? "true" : "false"}
      onClick={(e) => { e.stopPropagation(); onSelect() }}
      style={{
        transform: paletteDragging ? undefined : CSS.Transform.toString(transform),
        transition: paletteDragging ? undefined : transition,
      }}
      className={
        "group relative rounded-[var(--ui-radius-panel)] " +
        (isDragging ? "z-30 opacity-80" : "") +
        (showPaletteDropTarget
          ? " ring-2 ring-primary ring-offset-2 ring-offset-background"
          : selected
            ? " ring-2 ring-primary ring-offset-2 ring-offset-background"
            : " hover:ring-1 hover:ring-primary/40")
      }
    >
      {showPaletteDropTarget ? (
        <div className="bg-primary text-primary-foreground pointer-events-none absolute -top-3 left-3 z-30 rounded-full px-2.5 py-0.5 text-[10px] font-medium shadow-sm">
          Insert here
        </div>
      ) : null}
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
  onUpdateShell,
  onApplyTheme,
  dark,
  onToggleDark,
  workbenchOpen,
  onToggleWorkbench,
  showShellToggles = false,
  showCommandTrigger = false,
  onOpenCommand,
  sidebarHidden = false,
  onOpenSidebar,
}: {
  mode: "bento" | "app"
  activeTheme: ThemeParams
  onUpdateShell?: (patch: Partial<ShellSettings>) => void
  onApplyTheme?: (theme: ThemeParams) => void
  dark: boolean
  onToggleDark: () => void
  workbenchOpen: boolean
  onToggleWorkbench: () => void
  showShellToggles?: boolean
  showCommandTrigger?: boolean
  onOpenCommand?: () => void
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
  const [hoveredEntryId, setHoveredEntryId] = useState<string | null>(null)
  const [activeDragEntry, setActiveDragEntry] = useState<PaletteEntry | null>(null)
  const [blockQuery, setBlockQuery] = useState("")
  const [agentBuilds, setAgentBuilds] = useState<AgentBuildRecord[]>([])
  const [activeAgentBuildId, setActiveAgentBuildId] = useState<string | null>(() => readBuildQueryParam())
  const lastSyncedBuildStamp = useRef<string>("")
  const [openSections, setOpenSections] = useState<Set<PaletteSectionId>>(
    () => new Set(mode === "bento" ? ["core", "charts"] : ["core", "components", "charts"]),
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

  // Live Agent MCP Preview bridge: loads published agent builds and live-syncs updates via SSE
  useEffect(() => {
    let alive = true
    const syncBuilds = async () => {
      const list = await fetchAgentBuilds()
      if (!alive) return
      const matching = list.filter((b) => b.mode === mode)
      setAgentBuilds(matching)

      const requestedId = readBuildQueryParam()
      const targetId = requestedId ?? activeAgentBuildId
      if (!targetId) return
      const match = matching.find((b) => b.id === targetId)
      if (!match) return
      const stamp = `${match.id}:${match.updatedAt}`
      if (stamp === lastSyncedBuildStamp.current) return
      lastSyncedBuildStamp.current = stamp
      setActiveAgentBuildId(match.id)
      setHistory(createHistory(match.doc))
      setActiveScreenId(match.doc.screens[0]?.id ?? "screen-1")
      setSelectedId(null)
      if (match.doc.theme && onApplyTheme) onApplyTheme(match.doc.theme)
    }

    void syncBuilds()
    const unsubscribe = subscribeAgentBuilds(() => {
      void syncBuilds()
    })
    const onHash = () => {
      const nextId = readBuildQueryParam()
      if (nextId) {
        setActiveAgentBuildId(nextId)
        lastSyncedBuildStamp.current = ""
        void syncBuilds()
      }
    }
    window.addEventListener("hashchange", onHash)
    return () => {
      alive = false
      unsubscribe()
      window.removeEventListener("hashchange", onHash)
    }
  }, [mode, activeAgentBuildId, onApplyTheme])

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

  const handleAddEntry = (
    entry: PaletteEntry,
    placement?: {
      gridId?: NodeId
      index?: number
      spanOverride?: { colSpan: number; rowSpan: number }
    },
  ) => {
    const def = getBlockDefinition(entry.blockType)
    if (!def) return
    const innerId = createNodeId(def.kind === "marketing" ? "m" : "w")
    const mergedProps = { ...def.defaultProps, ...(entry.defaultProps ?? {}) }
    const innerNode: WidgetNode | StudioDocument["nodes"][string] =
      def.kind === "marketing"
        ? { id: innerId, kind: "marketing", label: entry.title, blockType: def.type, props: mergedProps }
        : { id: innerId, kind: "widget", label: entry.title, blockType: def.type, props: mergedProps }

    const targetGridNode = placement?.gridId ? doc.nodes[placement.gridId] : primaryBentoGrid
    const grid = targetGridNode?.kind === "bento-grid" ? targetGridNode : null

    if (grid) {
      const tileId = createNodeId("t")
      const cols = grid.cols
      const span = {
        sm: { colSpan: Math.min(cols.sm, entry.defaultSpan.sm.colSpan), rowSpan: entry.defaultSpan.sm.rowSpan },
        md: { colSpan: Math.min(cols.md, entry.defaultSpan.md.colSpan), rowSpan: entry.defaultSpan.md.rowSpan },
        lg: { colSpan: Math.min(cols.lg, entry.defaultSpan.lg.colSpan), rowSpan: entry.defaultSpan.lg.rowSpan },
      }
      if (placement?.spanOverride) {
        span[breakpoint] = {
          colSpan: Math.max(1, Math.min(cols[breakpoint], placement.spanOverride.colSpan)),
          rowSpan: Math.max(1, Math.min(4, placement.spanOverride.rowSpan)),
        }
      }
      const tile: BentoTileNode = {
        id: tileId,
        kind: "bento-tile",
        label: entry.title,
        span,
        variant: defaultBentoTileVariant(def.type),
        padding: "none",
        children: [innerId],
      }
      pendingScrollIdRef.current = tileId
      commit((current) =>
        addNode(current, { kind: "node", nodeId: grid.id }, tile, placement?.index, { [innerId]: innerNode }),
      )
      setSelectedId(tileId)
      return
    }

    pendingScrollIdRef.current = innerId
    commit((current) => addNode(current, { kind: "screen", screenId: activeScreen.id }, innerNode, placement?.index))
    setSelectedId(innerId)
  }

  const focusElementsPanel = () => {
    setLeftOpen(true)
    setLeftTab("blocks")
    requestAnimationFrame(() => blockSearchRef.current?.focus())
  }

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as { source?: string; entry?: PaletteEntry } | undefined
    if (data?.source === "palette" && data.entry) {
      setActiveDragEntry(data.entry)
    } else {
      setActiveDragEntry(null)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    const activeData = active.data.current as
      | { source: "palette"; entry: PaletteEntry }
      | { source: "tile"; gridId: NodeId; tileId: NodeId; index: number }
      | { source: "section"; nodeId: NodeId; index: number }
      | undefined

    setActiveDragEntry(null)
    if (!over || !activeData) return

    // 1. Drag from Elements palette onto a specific slot (blueprint slot, end ghost, existing tile, or screen section)
    if (activeData.source === "palette") {
      const overData = over.data.current as
        | { kind: "bento-blueprint"; gridId: NodeId; colSpan: number; rowSpan: number }
        | { kind: "bento-end"; gridId: NodeId }
        | { kind: "screen-end"; screenId: ScreenId }
        | { source: "tile"; gridId: NodeId; tileId: NodeId; index: number }
        | { source: "section"; nodeId: NodeId; index: number }
        | undefined
      if (!overData) return

      if ("kind" in overData && overData.kind === "bento-blueprint") {
        handleAddEntry(activeData.entry, {
          gridId: overData.gridId,
          spanOverride: { colSpan: overData.colSpan, rowSpan: overData.rowSpan },
        })
        return
      }
      if ("kind" in overData && overData.kind === "bento-end") {
        handleAddEntry(activeData.entry, { gridId: overData.gridId })
        return
      }
      if ("kind" in overData && overData.kind === "screen-end") {
        handleAddEntry(activeData.entry)
        return
      }
      if ("source" in overData && overData.source === "tile") {
        handleAddEntry(activeData.entry, { gridId: overData.gridId, index: overData.index })
        return
      }
      if ("source" in overData && overData.source === "section") {
        handleAddEntry(activeData.entry, { index: overData.index })
        return
      }
      return
    }

    if (active.id === over.id) return

    // 2. Reordering existing Bento tiles
    if (activeData.source === "tile") {
      const gridNode = doc.nodes[activeData.gridId]
      if (!gridNode || gridNode.kind !== "bento-grid") return
      const from = gridNode.children.indexOf(String(active.id))
      const overId = String(over.id)
      const to =
        overId === `drop:bento-end:${gridNode.id}`
          ? gridNode.children.length - 1
          : gridNode.children.indexOf(overId)
      if (from === -1 || to === -1 || from === to) return
      commit((current) => reorderChildren(current, { kind: "node", nodeId: gridNode.id }, from, to))
      return
    }

    // 3. Reordering existing Screen sections
    if (activeData.source === "section") {
      const from = activeScreen.rootIds.indexOf(String(active.id))
      const to = activeScreen.rootIds.indexOf(String(over.id))
      if (from === -1 || to === -1 || from === to) return
      commit((current) => reorderChildren(current, { kind: "screen", screenId: activeScreen.id }, from, to))
    }
  }

  const handleShuffle = () => {
    const target: ParentTarget = primaryBentoGrid
      ? { kind: "node", nodeId: primaryBentoGrid.id }
      : { kind: "screen", screenId: activeScreen.id }
    commit((current) => shuffleChildren(current, target))
  }

  const handlePresetChange = (presetId: string) => {
    if (presetId.startsWith("agent:")) {
      const id = presetId.slice(6)
      const match = agentBuilds.find((b) => b.id === id)
      if (!match) return
      setActiveAgentBuildId(match.id)
      lastSyncedBuildStamp.current = `${match.id}:${match.updatedAt}`
      setHistory((h) => commitHistory(h, match.doc))
      setActiveScreenId(match.doc.screens[0]!.id)
      setSelectedId(null)
      if (match.doc.theme && onApplyTheme) onApplyTheme(match.doc.theme)
      return
    }
    setActiveAgentBuildId(null)
    lastSyncedBuildStamp.current = ""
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

  const toggleSection = (sectionId: PaletteSectionId) => {
    setOpenSections((current) => {
      const next = new Set(current)
      if (next.has(sectionId)) next.delete(sectionId)
      else next.add(sectionId)
      return next
    })
  }

  const presetOptions = useMemo(
    () => (mode === "bento" ? BUILDER_PRESETS.filter((p) => p.mode === "bento") : BUILDER_PRESETS),
    [mode],
  )

  const hoveredEntry = activeDragEntry ?? (hoveredEntryId ? PALETTE_ENTRY_MAP.get(hoveredEntryId) : undefined)
  const paletteDragging = activeDragEntry !== null

  const renderBentoGrid = (grid: BentoGridNode) => {
    const cols = grid.cols[breakpoint]
    const isEmpty = grid.children.length === 0
    const defaultGhostCols = isEmpty
      ? (cols >= 12 ? 6 : cols >= 6 ? 3 : cols >= 4 ? 2 : cols >= 3 ? 2 : 1)
      : (cols >= 12 ? 4 : cols >= 6 ? 3 : 1)
    const defaultGhostRows = isEmpty && cols >= 12 ? 2 : 1
    const ghostColSpan = hoveredEntry ? Math.min(cols, hoveredEntry.defaultSpan[breakpoint].colSpan) : defaultGhostCols
    const ghostRowSpan = hoveredEntry ? hoveredEntry.defaultSpan[breakpoint].rowSpan : defaultGhostRows

    return (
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
          {grid.children.map((childId, idx) => {
            const tile = doc.nodes[childId]
            if (!tile || tile.kind !== "bento-tile") return null
            return (
              <SortableBentoTile
                key={tile.id}
                tile={tile}
                gridId={grid.id}
                index={idx}
                doc={doc}
                breakpoint={breakpoint}
                maxCols={cols}
                gridRef={gridRef}
                rowHeight={grid.rowHeight}
                gap={grid.gap}
                selected={selectedId === tile.id}
                paletteDragging={paletteDragging}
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

          {/* Active Empty Space Ghost droppable slot */}
          <DroppableNextGhost
            id={`drop:bento-end:${grid.id}`}
            data={{ kind: "bento-end", gridId: grid.id }}
            colSpan={ghostColSpan}
            rowSpan={ghostRowSpan}
            isEmpty={isEmpty}
            previewEntry={hoveredEntry}
            isPaletteDragging={paletteDragging}
            onClick={focusElementsPanel}
            labelFallback="Next element places here"
          />

          {/* Individual droppable blueprint slots when starting on a Blank Page */}
          {isEmpty
            ? getBlankBlueprintSlots(cols).map((slot, idx) => (
                <DroppableBlueprintSlot
                  key={idx}
                  id={`drop:blueprint:${grid.id}:${idx}`}
                  gridId={grid.id}
                  colSpan={Math.min(cols, slot.colSpan)}
                  rowSpan={slot.rowSpan}
                  activeEntry={activeDragEntry ?? undefined}
                />
              ))
            : null}
        </div>
      </SortableContext>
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
              <a href="#/" aria-label="n_h home" className="inline-flex shrink-0 items-center text-foreground transition-opacity hover:opacity-80">
                <NavinHillLogo className="h-[18px] w-[31px]" />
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

          <Select
            value={activeAgentBuildId ? `agent:${activeAgentBuildId}` : doc.id}
            onValueChange={(v) => v && handlePresetChange(String(v))}
          >
            <SelectTrigger className="h-8 w-44 text-xs xl:w-52" aria-label="Starter preset">
              <SelectValue>
                {activeAgentBuildId
                  ? (agentBuilds.find((b) => b.id === activeAgentBuildId)?.title ?? doc.name)
                  : (presetOptions.find((p) => p.id === doc.id)?.title ?? doc.name)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {agentBuilds.map((b) => (
                <SelectItem key={`agent:${b.id}`} value={`agent:${b.id}`}>
                  {b.title}
                </SelectItem>
              ))}
              {presetOptions.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {mode === "app" ? (
            <Select
              value={doc.chrome.shellVariant ?? "sidebar"}
              onValueChange={(val) => {
                if (!val) return
                const next = val as ShellVariant
                commit((c) =>
                  updateChrome(c, {
                    shellVariant: next,
                    showNav: next !== "minimal" && next !== "top-nav",
                    showHeader: next !== "minimal",
                  }),
                )
              }}
            >
              <SelectTrigger className="hidden h-8 w-36 text-xs xl:inline-flex" aria-label="App shell layout">
                <SelectValue>
                  {SHELL_VARIANT_OPTIONS.find((o) => o.value === (doc.chrome.shellVariant ?? "sidebar"))?.label ?? "Sidebar Shell"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {SHELL_VARIANT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}

          {primaryBentoGrid ? (
            <div
              className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] hidden items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5 lg:flex"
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

        {/* Naturally centered Viewport Switcher inside the Builder Header */}
        <div
          className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] inline-flex items-center gap-0.5 justify-self-center rounded-[var(--ui-radius-control)] border p-0.5"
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

        <div className="flex shrink-0 items-center justify-self-end gap-1">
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

          {showCommandTrigger && onOpenCommand ? (
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Open command search"
              data-global-command-trigger=""
              title="Search Studio · ⌘K"
              className="border-border bg-[var(--ui-control-bg)] text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex h-8 cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 text-xs font-medium transition-colors"
            >
              <Search className="size-3.5 shrink-0" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="border-border bg-background/80 rounded border px-1 font-mono text-[10px]">⌘K</kbd>
            </button>
          ) : null}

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

      {/* Main 3-Pane Independently Scrolling Builder Body (unified DndContext for drag-from-palette + reorder) */}
      <DndContext
        sensors={sensors}
        collisionDetection={smartCollisionDetection}
        onDragStart={handleDragStart}
        onDragCancel={() => setActiveDragEntry(null)}
        onDragEnd={handleDragEnd}
      >
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Elements / Screens Panel */}
        {leftOpen ? (
          <aside
            className="studio-builder-panel studio-builder-panel--left shrink-0"
            style={{ width: "var(--ui-shell-builder-elements-width, 268px)" }}
            aria-label="Elements panel"
          >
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
                    <div className="flex flex-col gap-1">
                      <span className="text-muted-foreground text-[11px]">Shell Layout</span>
                      <Select
                        value={doc.chrome.shellVariant ?? "sidebar"}
                        onValueChange={(val) => {
                          if (!val) return
                          const next = val as ShellVariant
                          commit((c) =>
                            updateChrome(c, {
                              shellVariant: next,
                              showNav: next !== "minimal" && next !== "top-nav",
                              showHeader: next !== "minimal",
                            }),
                          )
                        }}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue>
                            {SHELL_VARIANT_OPTIONS.find((o) => o.value === (doc.chrome.shellVariant ?? "sidebar"))?.label ?? "Sidebar Shell"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {SHELL_VARIANT_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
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
                    {PALETTE_SECTIONS.map((section) => {
                      const entries = normalizedQuery
                        ? section.entries.filter(
                            (entry) =>
                              entry.title.toLowerCase().includes(normalizedQuery) ||
                              (entry.subtitle?.toLowerCase().includes(normalizedQuery) ?? false) ||
                              section.title.toLowerCase().includes(normalizedQuery),
                          )
                        : section.entries
                      if (!entries.length) return null
                      const isOpen = normalizedQuery.length > 0 || openSections.has(section.id)
                      return (
                        <section
                          key={section.id}
                          data-builder-category={section.id}
                          className="border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] overflow-hidden rounded-[var(--ui-radius-panel)] border"
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleSection(section.id)}
                            className="hover:bg-[var(--ui-control-hover-bg)] flex min-h-9 w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors"
                          >
                            <span className="workbench-label text-muted-foreground">{section.title}</span>
                            <span className="flex items-center gap-1.5">
                              <span className="text-muted-foreground font-mono text-[10px]">{entries.length}</span>
                              {isOpen ? (
                                <ChevronDown className="text-muted-foreground size-3.5 shrink-0" />
                              ) : (
                                <ChevronRight className="text-muted-foreground size-3.5 shrink-0" />
                              )}
                            </span>
                          </button>

                          {isOpen ? (
                            <div
                              data-builder-section-scroll={section.id}
                              className="border-[var(--ui-divider)] flex max-h-[324px] flex-col gap-2 overflow-y-auto overscroll-contain border-t p-2"
                            >
                              {entries.map((entry) => {
                                const previewSpan = primaryBentoGrid
                                  ? `${Math.min(primaryBentoGrid.cols[breakpoint], entry.defaultSpan[breakpoint].colSpan)}×${entry.defaultSpan[breakpoint].rowSpan}`
                                  : null
                                return (
                                  <DraggablePaletteCard
                                    key={entry.id}
                                    entry={entry}
                                    previewSpan={previewSpan}
                                    onClick={() => handleAddEntry(entry)}
                                    onHover={(id) =>
                                      setHoveredEntryId((cur) => (id ? id : cur === entry.id ? null : cur))
                                    }
                                  />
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
            {activeTheme.shell.resizing.panel && onUpdateShell ? (
              <EdgeResize
                axis="vertical"
                edge="right"
                label="Resize builder elements panel"
                value={activeTheme.shell.builderElementsWidth}
                min={CONTROL_RANGES.shell.builderElementsWidth.min}
                max={CONTROL_RANGES.shell.builderElementsWidth.max}
                onChange={(builderElementsWidth) => onUpdateShell({ builderElementsWidth })}
              />
            ) : null}
          </aside>
        ) : null}

        {/* Center Main Content Area: Independent Canvas Scroller */}
        <section
          ref={canvasScrollRef}
          data-builder-canvas=""
          className="min-w-0 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-10"
          onClick={() => setSelectedId(null)}
        >
            {(() => {
              const shellVariant: ShellVariant = doc.chrome.shellVariant ?? "sidebar"
              const isInset = mode === "app" && shellVariant === "inset"
              const isDualRail = mode === "app" && shellVariant === "dual-rail"
              const isTopNav = mode === "app" && shellVariant === "top-nav"
              const isHybrid = mode === "app" && shellVariant === "hybrid"
              const isWorkstation = mode === "app" && shellVariant === "workstation"
              const isMinimal = mode === "app" && shellVariant === "minimal"
              const showLeftNav = mode === "app" && doc.chrome.showNav && breakpoint !== "sm" && !isTopNav && !isMinimal

              return (
            <div
              data-app-shell-variant={mode === "app" ? shellVariant : "bento"}
              style={{ width: VIEWPORT_WIDTHS[breakpoint], maxWidth: "100%" }}
              className={
                "border-[var(--ui-divider)] mx-auto flex min-h-[600px] flex-col overflow-hidden rounded-[var(--ui-radius-shell)] border shadow-sm transition-[width] duration-200 " +
                (isInset ? "bg-[var(--ui-rail,var(--muted)/40)]" : "bg-background")
              }
            >
              {mode === "app" && (doc.chrome.showHeader || isTopNav || isHybrid || isWorkstation) ? (
                <div className="border-[var(--ui-divider)] bg-card/80 flex items-center justify-between gap-3 border-b px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <span className="font-heading text-sm font-semibold">{doc.chrome.brandTitle || doc.name}</span>
                    {isTopNav || isHybrid ? (
                      <nav className="hidden items-center gap-1 sm:flex" aria-label="Top app navigation">
                        {doc.screens.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setActiveScreenId(s.id); setSelectedId(null) }}
                            className={
                              "rounded-[var(--ui-radius-control)] px-2 py-1 text-xs transition-colors " +
                              (s.id === activeScreen.id ? "bg-[var(--ui-control-active-bg)] text-primary font-medium" : "text-muted-foreground hover:text-foreground")
                            }
                          >
                            {s.title}
                          </button>
                        ))}
                      </nav>
                    ) : (
                      <Badge variant="outline" className="text-[10px]">{activeScreen.title}</Badge>
                    )}
                  </div>
                  <span className="text-muted-foreground font-mono text-[11px]">
                    {doc.app.baseRoute}{activeScreen.route === "/" ? "" : activeScreen.route}
                  </span>
                </div>
              ) : null}

              <div className="flex min-h-0 flex-1">
                {isDualRail && breakpoint !== "sm" ? (
                  <div className="border-[var(--ui-divider)] bg-[var(--ui-rail,var(--muted)/40)] flex w-11 shrink-0 flex-col items-center gap-2 border-r py-3">
                    <span className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded text-[10px] font-bold">
                      {(doc.chrome.brandTitle || doc.name).slice(0, 1).toUpperCase()}
                    </span>
                    {doc.screens.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        title={s.title}
                        onClick={(e) => { e.stopPropagation(); setActiveScreenId(s.id); setSelectedId(null) }}
                        className={
                          "flex size-7 items-center justify-center rounded-[var(--ui-radius-control)] font-mono text-[10px] " +
                          (s.id === activeScreen.id ? "bg-[var(--ui-control-active-bg)] text-primary font-semibold" : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)]")
                        }
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                ) : null}

                {showLeftNav ? (
                  <nav
                    className={
                      "border-[var(--ui-divider)] bg-sidebar text-sidebar-foreground flex w-44 shrink-0 flex-col gap-1 p-3 " +
                      (isInset ? "" : "border-r")
                    }
                    aria-label="Composed app navigation"
                  >
                    <span className="workbench-label text-muted-foreground px-2 pb-1">
                      {isWorkstation ? "Explorer" : "Workspace"}
                    </span>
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

                <div
                  className={
                    "min-w-0 flex-1 " +
                    (isInset
                      ? "p-2.5 pl-0"
                      : isMinimal
                        ? "mx-auto w-full max-w-3xl px-6 py-8"
                        : "px-5 pt-6 pb-6")
                  }
                >
                  <div
                    className={
                      isInset
                        ? "border-[var(--ui-divider)] bg-background h-full rounded-[var(--ui-radius-panel)] border px-5 pt-6 pb-6 shadow-xs"
                        : "h-full"
                    }
                  >
                  {activeScreen.rootIds.length === 1 && primaryBentoGrid ? (
                    renderBentoGrid(primaryBentoGrid)
                  ) : (
                    <SortableContext items={activeScreen.rootIds} strategy={rectSortingStrategy}>
                      <div className="flex flex-col gap-7">
                        {activeScreen.rootIds.map((rootId, idx) => {
                          const node = doc.nodes[rootId]
                          if (!node) return null
                          if (node.kind === "bento-grid") {
                            return <div key={rootId}>{renderBentoGrid(node)}</div>
                          }
                          return (
                            <SortableSectionCard
                              key={rootId}
                              nodeId={rootId}
                              index={idx}
                              selected={selectedId === rootId}
                              paletteDragging={paletteDragging}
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
                          <DroppableNextGhost
                            id={`drop:screen-end:${activeScreen.id}`}
                            data={{ kind: "screen-end", screenId: activeScreen.id }}
                            isEmpty={activeScreen.rootIds.length === 0}
                            previewEntry={hoveredEntry}
                            isPaletteDragging={paletteDragging}
                            onClick={focusElementsPanel}
                            labelFallback="Next section places here"
                          />
                        ) : null}
                      </div>
                    </SortableContext>
                  )}
                  </div>
                </div>

                {isHybrid && breakpoint === "lg" ? (
                  <aside className="border-[var(--ui-divider)] bg-[var(--ui-panel,var(--card))] hidden w-44 shrink-0 flex-col gap-2 border-l p-3 text-[11px] xl:flex">
                    <span className="workbench-label text-[10px] text-muted-foreground">Context</span>
                    <div className="border-border text-muted-foreground rounded-[var(--ui-radius-control)] border border-dashed p-2.5">
                      Hybrid shell right context drawer
                    </div>
                  </aside>
                ) : null}
              </div>

              {isWorkstation ? (
                <footer className="border-[var(--ui-divider)] bg-[var(--ui-panel,var(--card))] text-muted-foreground flex h-6 shrink-0 items-center justify-between border-t px-3 font-mono text-[10px]">
                  <span>{doc.chrome.brandTitle || doc.name} · {activeScreen.title}</span>
                  <span>{doc.app.baseRoute}{activeScreen.route === "/" ? "" : activeScreen.route}</span>
                </footer>
              ) : null}
            </div>
              )
            })()}
          </section>

        {/* Right Contextual Inspector Panel */}
        {inspectorOpen ? (
          <aside
            className="studio-builder-panel studio-builder-panel--right shrink-0"
            style={{ width: "var(--ui-shell-builder-inspector-width, 280px)" }}
            aria-label="Inspector panel"
          >
            {activeTheme.shell.resizing.panel && onUpdateShell ? (
              <EdgeResize
                axis="vertical"
                edge="left"
                label="Resize builder inspector panel"
                value={activeTheme.shell.builderInspectorWidth}
                min={CONTROL_RANGES.shell.builderInspectorWidth.min}
                max={CONTROL_RANGES.shell.builderInspectorWidth.max}
                onChange={(builderInspectorWidth) => onUpdateShell({ builderInspectorWidth })}
              />
            ) : null}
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
      <DragOverlay dropAnimation={null}>
        {activeDragEntry ? (
          <div className="border-primary bg-[var(--ui-panel)] text-foreground pointer-events-none flex w-56 items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border px-3 py-2 shadow-[var(--shadow-lg)]">
            <div className="flex min-w-0 items-center gap-2">
              <GripVertical className="text-primary size-3.5 shrink-0" />
              <span className="truncate text-xs font-medium">{activeDragEntry.title}</span>
            </div>
            {primaryBentoGrid ? (
              <span className="bg-primary/15 text-primary shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium">
                {Math.min(primaryBentoGrid.cols[breakpoint], activeDragEntry.defaultSpan[breakpoint].colSpan)}×
                {activeDragEntry.defaultSpan[breakpoint].rowSpan}
              </span>
            ) : null}
          </div>
        ) : null}
      </DragOverlay>
      </DndContext>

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
