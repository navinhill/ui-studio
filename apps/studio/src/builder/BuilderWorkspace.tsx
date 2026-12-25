import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragMoveEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import { Popover } from "@base-ui/react/popover"
import {
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Download,
  File,
  FileText,
  Folder,
  GitBranch,
  Grid2x2Check,
  GripVertical,
  Hand,
  Laptop,
  Layers,
  LayoutGrid,
  Link2,
  Maximize2,
  Minus,
  Moon,
  MoreHorizontal,
  MousePointer2,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Search,
  Share,
  Shuffle,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react"

import {
  addNode,
  addOverlay,
  addScreen,
  BUILDER_PRESETS,
  canRedo,
  canUndo,
  commitHistory,
  createHistory,
  createNodeId,
  createPresetDocument,
  createShareLink,
  decodeShareLink,
  defaultBentoTileVariant,
  duplicateNode,
  findParentTarget,
  flushHistoryGroup,
  getBlockDefinition,
  getBlockRole,
  hasSharePayload,
  insertBesideNode,
  insertStackedNode,
  moveNode,
  redoHistory,
  removeNode,
  removeOverlay,
  removeScreen,
  reorderChildren,
  resizeBentoTile,
  setBackdrop,
  setBentoColumns,
  setNodeAction,
  shuffleChildren,
  tidyScreen,
  undoHistory,
  updateChrome,
  updateNode,
  updateNodeProps,
  updateOverlay,
  updateScreen,
  wrapNodeInContainer,
  type ActionBinding,
  type BackdropConfig,
  type BackdropTarget,
  type BentoGridNode,
  type BentoTileNode,
  type Breakpoint,
  type BuilderNode,
  type CommitHistoryOptions,
  type ContainerNode,
  type NodeId,
  type OverlayId,
  type ParentTarget,
  type PlacementRole,
  type ScreenId,
  type ScreenTransition,
  type ShellVariant,
  type StudioDocument,
  type WidgetNode,
} from "@navin_hill/ui-studio-builder"
import { CONTROL_RANGES, type ShellSettings, type ThemeParams } from "@navin_hill/ui-studio-theme"
import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Separator } from "@/registry/bases/base/ui/separator"
import { Switch } from "@/registry/bases/base/ui/switch"

import { EdgeResize } from "../components/EdgeResize"
import { NavinHillLogo } from "../components/NavinHillLogo"
import { StudioSmoothTabs } from "../components/StudioSidebar"
import { fetchAgentBuilds, readBuildQueryParam, subscribeAgentBuilds, type AgentBuildRecord } from "./agent-bridge"
import { BackdropLayer } from "./backdrops"
import { collectProjectsBackup, downloadProjectsBackup, parseProjectsUpload, restoreProjectsBackup } from "./backup"
import { LiveElementPreview } from "./BlockPreviewThumb"
import { BlockRenderer } from "./BlockRenderer"
import { PALETTE_ENTRY_MAP, PALETTE_SECTIONS, type PaletteEntry, type PaletteSectionId } from "./catalog-parts"
import { ExportDialog } from "./ExportDialog"
import { FlowArrows } from "./FlowArrows"
import { NodeInspector, type InspectorSelection } from "./NodeInspector"
import {
  createProject,
  createProjectSaver,
  duplicateProject,
  LAST_PROJECT_KEY,
  listProjects,
  openProjectsBackend,
  receiveProject,
  resolveInitialProject,
  type ProjectBackend,
  type ProjectMeta,
  type ProjectSaver,
} from "./projects"
import { projectPointerToGridCell, type GridCellProjection } from "./grid-dnd"
import {
  computeDropPlacementFromPoint,
  DEVICE_FRAME_DIMENSIONS,
  NodeView,
  OverlaySurface,
  ScreenSurface,
  splitScreenRoots,
  type DragPayload,
  type DropIntent,
} from "./ScreenRenderer"

const VIEWPORT_WIDTHS: Record<Breakpoint, string> = {
  lg: "100%",
  md: "768px",
  sm: "410px",
}

const BUILDER_SIDEBAR_TABS = [
  { key: "elements", label: "Elements", icon: LayoutGrid },
  { key: "layers", label: "Layers", icon: Layers },
] as const

const MIN_ZOOM = 0.25
const MAX_ZOOM = 2.2
const FRAME_GAP = 100

function defaultScreenPositions(doc: StudioDocument): Map<ScreenId, { x: number; y: number }> {
  const map = new Map<ScreenId, { x: number; y: number }>()
  let cursorX = 0
  for (const s of doc.screens) {
    if (s.canvasPos) {
      map.set(s.id, s.canvasPos)
      cursorX = Math.max(cursorX, s.canvasPos.x + DEVICE_FRAME_DIMENSIONS[s.device ?? "tablet"].width + FRAME_GAP)
    } else {
      map.set(s.id, { x: cursorX, y: 0 })
      cursorX += DEVICE_FRAME_DIMENSIONS[s.device ?? "tablet"].width + FRAME_GAP
    }
  }
  return map
}

function defaultOverlayPositions(
  doc: StudioDocument,
  screenMap: Map<ScreenId, { x: number; y: number }>,
): Map<OverlayId, { x: number; y: number }> {
  const map = new Map<OverlayId, { x: number; y: number }>()
  let maxX = 0
  for (const s of doc.screens) {
    const pos = screenMap.get(s.id) ?? { x: 0, y: 0 }
    maxX = Math.max(maxX, pos.x + DEVICE_FRAME_DIMENSIONS[s.device ?? "tablet"].width)
  }
  let cursorY = 0
  for (const ov of doc.overlays) {
    if (ov.canvasPos) {
      map.set(ov.id, ov.canvasPos)
    } else {
      map.set(ov.id, { x: maxX + FRAME_GAP, y: cursorY })
      cursorY += 340
    }
  }
  return map
}

function createNodesFromEntry(entry: PaletteEntry): { root: BuilderNode; extra: Record<NodeId, BuilderNode> } {
  if (entry.role === "container") {
    if (entry.containerKind === "bento-grid") {
      const grid: BentoGridNode = {
        id: createNodeId("bento"),
        kind: "bento-grid",
        label: "Bento Grid",
        cols: { sm: 1, md: 6, lg: 12 },
        rowHeight: 148,
        gap: 16,
        dense: true,
        children: [],
      }
      return { root: grid, extra: {} }
    }
    const isRow = entry.containerKind === "row"
    const isCard = entry.containerKind === "card"
    const container: ContainerNode = {
      id: createNodeId(isCard ? "card" : isRow ? "row" : "stack"),
      kind: "container",
      label: entry.title,
      surface: isCard ? "panel" : "transparent",
      layout: {
        type: "stack",
        direction: isRow ? "horizontal" : "vertical",
        gap: isRow ? 8 : 12,
        align: isRow ? "center" : "stretch",
        wrap: isRow,
        padding: isCard ? "md" : "none",
      },
      children: [],
    }
    return { root: container, extra: {} }
  }

  const def = getBlockDefinition(entry.blockType)
  const id = createNodeId(def?.kind === "marketing" ? "m" : "w")
  const props = { ...(def?.defaultProps ?? {}), ...(entry.defaultProps ?? {}) }
  const node: BuilderNode =
    def?.kind === "marketing"
      ? { id, kind: "marketing", label: entry.title, blockType: entry.blockType, props }
      : { id, kind: "widget", label: entry.title, blockType: entry.blockType, props }
  return { root: node, extra: {} }
}

function wrapInBentoTile(
  entry: PaletteEntry,
  inner: BuilderNode,
  grid: BentoGridNode,
  breakpoint?: Breakpoint,
  spanOverride?: { colSpan: number; rowSpan: number; colStart?: number; rowStart?: number },
): { tile: BentoTileNode; extra: Record<NodeId, BuilderNode> } {
  const tileId = createNodeId("t")
  const span: BentoTileNode["span"] = {
    sm: { colSpan: Math.min(grid.cols.sm, entry.defaultSpan.sm.colSpan), rowSpan: entry.defaultSpan.sm.rowSpan },
    md: { colSpan: Math.min(grid.cols.md, entry.defaultSpan.md.colSpan), rowSpan: entry.defaultSpan.md.rowSpan },
    lg: { colSpan: Math.min(grid.cols.lg, entry.defaultSpan.lg.colSpan), rowSpan: entry.defaultSpan.lg.rowSpan },
  }
  if (breakpoint && spanOverride) {
    const colSpan = Math.max(1, Math.min(grid.cols[breakpoint], spanOverride.colSpan))
    const rowSpan = Math.max(1, Math.min(12, spanOverride.rowSpan))
    span[breakpoint] = {
      colSpan,
      rowSpan,
      ...(spanOverride.colStart != null
        ? { colStart: Math.max(1, Math.min(grid.cols[breakpoint] - colSpan + 1, spanOverride.colStart)) }
        : {}),
      ...(spanOverride.rowStart != null ? { rowStart: Math.max(1, spanOverride.rowStart) } : {}),
    }
  }
  const tile: BentoTileNode = {
    id: tileId,
    kind: "bento-tile",
    label: entry.title,
    span,
    variant: defaultBentoTileVariant(entry.blockType),
    padding: "none",
    children: [inner.id],
  }
  return { tile, extra: { [inner.id]: inner } }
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

/**
 * Uniform Studio floating action toolbar pinned cleanly to the top-right corner
 * of every tile, section, or container item.
 */
function ItemActionBar({
  visible,
  draggable,
  dragListeners,
  dragAttributes,
  span,
  maxCols,
  onResize,
  onDuplicate,
  onRemove,
}: {
  visible: boolean
  draggable?: boolean
  dragListeners?: Record<string, unknown>
  dragAttributes?: Record<string, unknown>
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
      onPointerDown={(e) => e.stopPropagation()}
      className={
        "bg-[var(--ui-panel)] text-foreground border-[var(--ui-divider)] absolute -top-4 right-2 z-20 flex h-8 w-fit items-center gap-0.5 rounded-[var(--ui-radius-control)] border px-1.5 shadow-[var(--shadow-md)] transition-opacity " +
        (visible ? "opacity-100" : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100")
      }
    >
      {draggable ? (
        <span
          {...dragListeners}
          {...dragAttributes}
          title="Drag to move"
          className="text-muted-foreground hover:text-foreground inline-flex size-7 cursor-grab items-center justify-center rounded-[var(--ui-radius-control)] active:cursor-grabbing"
        >
          <GripVertical className="size-3.5" />
        </span>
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
    data: { source: "palette", entry, role: entry.role } satisfies DragPayload,
  })
  const roleTag =
    entry.role === "background"
      ? "Layer"
      : entry.role === "overlay"
        ? "Overlay"
        : entry.role === "chrome"
          ? "Chrome"
          : entry.role === "container"
            ? "Layout"
            : previewSpan

  return (
    <div
      ref={setNodeRef}
      data-builder-block={entry.id}
      data-dragging={isDragging ? "true" : "false"}
      {...attributes}
      {...listeners}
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
      className={
        "group/item border-[var(--ui-divider)] bg-card/60 hover:border-primary/60 hover:bg-[var(--ui-control-hover-bg)] flex shrink-0 cursor-grab touch-none flex-col gap-1.5 rounded-[var(--ui-radius-control)] border p-1.5 text-left transition-all active:cursor-grabbing " +
        (isDragging ? "opacity-40 ring-1 ring-primary" : "")
      }
    >
      <LiveElementPreview entry={entry} />
      <div className="flex items-center justify-between gap-2 px-1 pb-0.5">
        <span className="truncate text-xs font-medium">{entry.title}</span>
        <span className="flex shrink-0 items-center gap-1">
          {roleTag ? (
            <span className="text-muted-foreground font-mono text-[10px]">{roleTag}</span>
          ) : null}
          <Plus className="text-muted-foreground group-hover/item:text-primary size-3.5 transition-colors" />
        </span>
      </div>
    </div>
  )
}

function DroppableNextGhost({
  dropId,
  gridId,
  colSpan,
  rowSpan,
  isEmpty,
  previewEntry,
  activeDrag,
  onClick,
  labelFallback,
}: {
  dropId: string
  gridId?: NodeId
  colSpan?: number
  rowSpan?: number
  isEmpty: boolean
  previewEntry?: PaletteEntry
  activeDrag: DragPayload | null
  onClick: () => void
  labelFallback: string
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: dropId,
    data: { targetKind: "ghost", gridId },
  })
  const active = isOver || Boolean(previewEntry)
  return (
    <button
      ref={setNodeRef}
      type="button"
      data-builder-ghost="next"
      data-drop-over={isOver ? "true" : "false"}
      aria-label={previewEntry ? `Place ${previewEntry.title}` : labelFallback}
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
              : "border-[var(--ui-divider)] bg-muted/15 text-muted-foreground hover:border-primary/50 hover:bg-primary/[0.04] hover:text-foreground")
      }
    >
      <span
        className={
          "inline-flex size-8 items-center justify-center rounded-full border border-dashed transition-colors " +
          (active ? "border-primary/60 bg-primary/10 text-primary" : "border-[var(--ui-divider)] bg-background/80")
        }
      >
        <Plus className="size-4" />
      </span>
      {previewEntry ? (
        <div className="space-y-0.5">
          <div className="text-xs font-medium">{previewEntry.title}</div>
          {colSpan && rowSpan ? (
            <div className="text-muted-foreground font-mono text-[10px]">
              {colSpan}×{rowSpan}
            </div>
          ) : null}
        </div>
      ) : null}
    </button>
  )
}

function DroppableBlueprintSlot({
  dropId,
  gridId,
  colSpan,
  rowSpan,
  activeEntry,
}: {
  dropId: string
  gridId: NodeId
  colSpan: number
  rowSpan: number
  activeEntry?: PaletteEntry
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: dropId,
    data: { targetKind: "blueprint", gridId, colSpan, rowSpan },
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
            : "border-[var(--ui-divider)] bg-muted/10 opacity-70")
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

function DroppableBentoGridSurface({
  grid,
  cols,
  isDragging,
  projection,
  dragLabel,
  registerGridDom,
  children,
}: {
  grid: BentoGridNode
  cols: number
  isDragging: boolean
  projection: GridCellProjection | null
  dragLabel?: string
  registerGridDom: (gridId: NodeId, el: HTMLDivElement | null) => void
  children: ReactNode
}) {
  const { setNodeRef } = useDroppable({
    id: `drop:grid:${grid.id}`,
    data: { targetKind: "bento-grid", targetId: grid.id },
  })
  const showProjection = Boolean(projection && projection.gridId === grid.id)
  const guideCols = Array.from({ length: cols }, (_, i) => i)
  const hasGridBackdrop = Boolean(grid.backdrop && grid.backdrop.kind !== "none")

  return (
    <div
      ref={(node) => {
        setNodeRef(node)
        registerGridDom(grid.id, node)
      }}
      data-builder-bento={grid.id}
      data-has-backdrop={hasGridBackdrop ? "true" : undefined}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gap: `${grid.gap}px`,
        gridAutoRows: `minmax(${grid.rowHeight}px, auto)`,
        gridAutoFlow: grid.dense ? "dense" : "row",
      }}
      className={
        "relative min-h-[200px] " +
        (hasGridBackdrop ? "overflow-hidden rounded-[var(--ui-radius-panel)] p-3" : "")
      }
    >
      <BackdropLayer backdrop={grid.backdrop} />
      {/* Subtle 12-col track helper guides shown ONLY while actively dragging */}
      {isDragging ? (
        <div
          aria-hidden="true"
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: `${grid.gap}px`,
          }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          {guideCols.map((c) => (
            <div
              key={c}
              className="border-primary/12 bg-primary/[0.015] h-full rounded-[var(--ui-radius-control)] border border-dashed"
            />
          ))}
        </div>
      ) : null}

      {children}

      {/* Live 2D cell projection ghost showing exact landing coordinates */}
      {showProjection && projection ? (
        <div
          aria-hidden="true"
          data-builder-drop-preview=""
          style={{
            gridColumn: `${projection.colStart} / span ${projection.colSpan}`,
            gridRow: `${projection.rowStart} / span ${projection.rowSpan}`,
          }}
          className="border-primary bg-primary/12 text-primary pointer-events-none z-20 flex min-h-[96px] flex-col items-center justify-center gap-1 rounded-[var(--ui-radius-panel)] border-2 border-dashed px-3 text-center shadow-sm"
        >
          <span className="text-xs font-semibold">
            {projection.overlappingTileId
              ? projection.insertAfter
                ? `Insert after · ${dragLabel ?? "Item"}`
                : `Insert before · ${dragLabel ?? "Item"}`
              : `Place ${dragLabel ?? "Item"}`}
          </span>
          <span className="font-mono text-[10px] opacity-80">
            C{projection.colStart} · R{projection.rowStart} · {projection.colSpan}×{projection.rowSpan}
          </span>
        </div>
      ) : null}
    </div>
  )
}

function DroppablePageCanvas({
  screenId,
  scrollRef,
  onClearSelection,
  children,
}: {
  screenId: ScreenId
  scrollRef: React.RefObject<HTMLElement | null>
  onClearSelection: () => void
  children: ReactNode
}) {
  const { setNodeRef } = useDroppable({
    id: `drop:screen:${screenId}`,
    data: { targetKind: "screen", targetId: screenId },
  })
  return (
    <section
      ref={(node) => {
        setNodeRef(node)
        scrollRef.current = node
      }}
      data-builder-canvas=""
      className="min-w-0 min-h-0 flex-1 overflow-y-auto overscroll-contain p-4"
      onClick={onClearSelection}
    >
      {children}
    </section>
  )
}

function InteractiveBentoTile({
  tile,
  gridId,
  doc,
  breakpoint,
  maxCols,
  getGridEl,
  rowHeight,
  gap,
  selectedId,
  activeDrag,
  activeDropIntent,
  onSelect,
  onResize,
  onResizeEnd,
  onDuplicate,
  onRemove,
}: {
  tile: BentoTileNode
  gridId: NodeId
  doc: StudioDocument
  breakpoint: Breakpoint
  maxCols: number
  getGridEl: (id: NodeId) => HTMLDivElement | null
  rowHeight: number
  gap: number
  selectedId: NodeId | null
  activeDrag: DragPayload | null
  activeDropIntent: DropIntent | null
  onSelect: (id: NodeId) => void
  onResize: (patch: { colSpan?: number; rowSpan?: number; colStart?: number; rowStart?: number }, dragging?: boolean) => void
  onResizeEnd: () => void
  onDuplicate: () => void
  onRemove: () => void
}) {
  const tileElRef = useRef<HTMLDivElement | null>(null)
  const span = tile.span[breakpoint]
  const selected = selectedId === tile.id
  const primaryChild = tile.children.length === 1 ? doc.nodes[tile.children[0]!] : null
  const isComposedMulti = tile.children.length > 1 || (primaryChild && primaryChild.kind === "container")

  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    isDragging,
  } = useDraggable({
    id: `node:${tile.id}`,
    data: { source: "node", nodeId: tile.id, role: "container", parentGridId: gridId } satisfies DragPayload,
  })

  const { setNodeRef: setDropRef } = useDroppable({
    id: `drop:node:${tile.id}`,
    data: {
      targetKind: "node",
      targetId: tile.id,
      parentGridId: gridId,
      canAcceptInside: true,
      allowHorizontal: false,
    },
  })

  const isOver =
    activeDropIntent?.targetKind === "node" && activeDropIntent.targetId === tile.id
  const dropMode: "backdrop" | "inside" | "insert" =
    activeDrag?.role === "background"
      ? "backdrop"
      : activeDrag?.role === "element"
        ? "inside"
        : "insert"

  const startResize = (axis: "right" | "bottom" | "corner") => (event: React.PointerEvent) => {
    event.preventDefault()
    event.stopPropagation()
    const gridEl = getGridEl(gridId)
    if (!gridEl) return
    const rect = gridEl.getBoundingClientRect()
    const tileRect = tileElRef.current?.getBoundingClientRect()
    const colStep = (rect.width + gap) / Math.max(1, maxCols)
    const measuredRowUnit = tileRect ? Math.max(rowHeight, (tileRect.height + gap) / Math.max(1, span.rowSpan)) : rowHeight + gap
    const startX = event.clientX
    const startY = event.clientY
    const startCols = span.colSpan
    const startRows = span.rowSpan
    let lastCols = startCols
    let lastRows = startRows

    const onMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY
      const nextCols =
        axis === "bottom"
          ? startCols
          : Math.max(1, Math.min(maxCols, startCols + Math.round(dx / Math.max(32, colStep))))
      const nextRows =
        axis === "right"
          ? startRows
          : Math.max(1, Math.min(12, startRows + Math.round(dy / Math.max(56, measuredRowUnit))))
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

  const colSpan = Math.min(maxCols, span.colSpan)
  const gridColumn = span.colStart
    ? `${Math.max(1, Math.min(maxCols - colSpan + 1, span.colStart))} / span ${colSpan}`
    : `span ${colSpan} / span ${colSpan}`
  const gridRow = span.rowStart
    ? `${Math.max(1, span.rowStart)} / span ${span.rowSpan}`
    : `span ${span.rowSpan} / span ${span.rowSpan}`

  const hasBackdrop = Boolean(tile.backdrop && tile.backdrop.kind !== "none")

  return (
    <div
      ref={(node) => {
        tileElRef.current = node
        setDragRef(node)
        setDropRef(node)
      }}
      data-builder-tile={tile.id}
      data-has-backdrop={hasBackdrop ? "true" : undefined}
      data-drop-over={isOver ? "true" : "false"}
      data-dragging={isDragging ? "true" : "false"}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(tile.id)
      }}
      {...listeners}
      {...attributes}
      style={{ gridColumn, gridRow }}
      className={
        "group relative z-10 flex h-full min-w-0 touch-none flex-col rounded-[var(--ui-radius-panel)] transition-shadow " +
        variantRing +
        (isDragging ? " opacity-35" : "") +
        (isOver
          ? " ring-2 ring-primary ring-offset-2 ring-offset-background"
          : selected
            ? " ring-2 ring-primary ring-offset-2 ring-offset-background"
            : " hover:ring-1 hover:ring-primary/40")
      }
    >
      {isOver ? (
        <div className="bg-primary text-primary-foreground pointer-events-none absolute -top-3 left-3 z-30 rounded-[var(--ui-radius-control)] px-2 py-0.5 text-[10px] font-medium shadow-sm">
          {dropMode === "backdrop" ? "Apply backdrop" : dropMode === "inside" ? "Add inside tile" : "Insert here"}
        </div>
      ) : null}

      <ItemActionBar
        visible={selected}
        draggable
        dragListeners={listeners as unknown as Record<string, unknown>}
        dragAttributes={attributes as unknown as Record<string, unknown>}
        span={span}
        maxCols={maxCols}
        onResize={(patch) => onResize(patch, false)}
        onDuplicate={onDuplicate}
        onRemove={onRemove}
      />

      <div
        data-builder-tile-inner=""
        className="relative flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden rounded-[inherit]"
      >
        <BackdropLayer backdrop={tile.backdrop} />
        <div
          data-builder-block-wrap=""
          className="relative z-10 flex h-full min-h-0 w-full flex-1 flex-col"
        >
          {isComposedMulti ? (
            <div
              data-builder-tile-surface=""
              className="border-[var(--ui-divider)] bg-card/85 flex h-full flex-1 flex-col gap-2.5 rounded-[var(--ui-radius-panel)] border p-3.5"
            >
              {tile.children.map((cid) => (
                <NodeView
                  key={cid}
                  nodeId={cid}
                  ctx={{
                    doc,
                    breakpoint,
                    selectedNodeId: selectedId,
                    activeDrag,
                    activeDropIntent,
                    onSelectNode: onSelect,
                    onDuplicateNode: () => onDuplicate(),
                    onDeleteNode: () => onRemove(),
                  }}
                />
              ))}
            </div>
          ) : primaryChild && (primaryChild.kind === "widget" || primaryChild.kind === "marketing") ? (
            <div data-builder-block-wrap="" className="flex h-full min-h-0 w-full flex-1 flex-col">
              <BlockRenderer blockType={primaryChild.blockType} props={primaryChild.props} nodeId={primaryChild.id} />
            </div>
          ) : (
            <div
              data-builder-tile-surface=""
              className="border-[var(--ui-divider)] bg-card text-muted-foreground flex h-full flex-1 items-center justify-center rounded-[var(--ui-radius-panel)] border p-4"
            >
              <Plus className="size-4 opacity-50" />
            </div>
          )}
        </div>
      </div>

      {/* Right-edge width resize handle */}
      <button
        type="button"
        aria-label="Drag right edge to resize width"
        title="Drag right edge to resize width"
        onPointerDown={startResize("right")}
        className={
          "hover:bg-primary/60 absolute top-3 right-0 bottom-5 z-20 w-1.5 cursor-ew-resize rounded-full transition-opacity " +
          (selected ? "bg-primary/35 opacity-100" : "opacity-0 group-hover:opacity-100")
        }
      />

      {/* Bottom-edge height resize handle */}
      <button
        type="button"
        aria-label="Drag bottom edge to resize height"
        title="Drag bottom edge to resize height"
        onPointerDown={startResize("bottom")}
        className={
          "hover:bg-primary/60 absolute right-5 bottom-0 left-3 z-20 h-1.5 cursor-ns-resize rounded-full transition-opacity " +
          (selected ? "bg-primary/35 opacity-100" : "opacity-0 group-hover:opacity-100")
        }
      />

      {/* Bottom-right corner resize handle (width + height) */}
      <button
        type="button"
        aria-label="Drag corner to resize tile"
        title="Drag corner to resize width & height"
        onPointerDown={startResize("corner")}
        className={
          "border-primary/80 absolute right-1.5 bottom-1.5 z-20 size-3.5 cursor-nwse-resize rounded-br-[3px] border-r-2 border-b-2 transition-opacity " +
          (selected ? "opacity-100" : "opacity-0 group-hover:opacity-80")
        }
      />
    </div>
  )
}

function LayersHierarchyTree({
  doc,
  activeScreenId,
  selection,
  onSelectScreen,
  onSelectOverlay,
  onSelectNode,
  onAddScreen,
  onRemoveScreen,
  onAddOverlay,
  onRemoveOverlay,
}: {
  doc: StudioDocument
  activeScreenId: ScreenId
  selection: InspectorSelection
  onSelectScreen: (id: ScreenId) => void
  onSelectOverlay: (id: OverlayId) => void
  onSelectNode: (id: NodeId) => void
  onAddScreen: () => void
  onRemoveScreen: (id: ScreenId) => void
  onAddOverlay: () => void
  onRemoveOverlay: (id: OverlayId) => void
}) {
  const renderNode = (nodeId: NodeId, depth: number) => {
    const node = doc.nodes[nodeId]
    if (!node) return null
    const selected = selection?.kind === "node" && selection.nodeId === nodeId
    const children =
      node.kind === "container" || node.kind === "bento-grid" || node.kind === "bento-tile" ? node.children : []
    return (
      <div key={nodeId}>
        <button
          type="button"
          onClick={() => onSelectNode(nodeId)}
          style={{ paddingLeft: 10 + depth * 12 }}
          className={
            "flex w-full items-center gap-1.5 rounded-[var(--ui-radius-control)] py-1 pr-2 text-left text-[11px] transition-colors " +
            (selected
              ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
              : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")
          }
        >
          <span className="truncate">
            {node.label || (node.kind === "widget" || node.kind === "marketing" ? node.blockType : node.kind)}
          </span>
        </button>
        {children.map((cid) => renderNode(cid, depth + 1))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3.5 text-xs">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="workbench-label text-muted-foreground">Screens</span>
          <Button type="button" size="icon-xs" variant="outline" aria-label="New screen" title="New screen" onClick={onAddScreen}>
            <Plus className="size-3.5" />
          </Button>
        </div>
        <div className="flex flex-col gap-1">
          {doc.screens.map((s) => {
            const isActive = s.id === activeScreenId
            const isSelected = selection?.kind === "screen" && selection.screenId === s.id
            return (
              <div key={s.id} className="space-y-0.5">
                <div
                  className={
                    "flex items-center justify-between gap-1 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 transition-colors " +
                    (isSelected || isActive
                      ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                      : "hover:bg-[var(--ui-control-hover-bg)]")
                  }
                >
                  <button type="button" className="flex flex-1 items-center gap-1.5 truncate text-left" onClick={() => onSelectScreen(s.id)}>
                    <File className="size-3.5 shrink-0 opacity-75" />
                    <span className="truncate">{s.title}</span>
                  </button>
                  {doc.screens.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Remove ${s.title}`}
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => onRemoveScreen(s.id)}
                    >
                      <Trash2 className="size-3" />
                    </button>
                  ) : null}
                </div>
                {isActive && s.rootIds.length > 0 ? (
                  <div className="space-y-0.5 pb-1">{s.rootIds.map((rid) => renderNode(rid, 1))}</div>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>

      <Separator />

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="workbench-label text-muted-foreground">Overlays</span>
          <Button type="button" size="icon-xs" variant="outline" aria-label="New overlay" title="New overlay" onClick={onAddOverlay}>
            <Plus className="size-3.5" />
          </Button>
        </div>
        {doc.overlays.length === 0 ? (
          <p className="text-muted-foreground text-[11px]">
            Drop a Dialog, Side Sheet, or Bottom Drawer from Elements to add an interactive overlay.
          </p>
        ) : (
          <div className="flex flex-col gap-1">
            {doc.overlays.map((o) => {
              const isSelected = selection?.kind === "overlay" && selection.overlayId === o.id
              return (
                <div key={o.id} className="space-y-0.5">
                  <div
                    className={
                      "flex items-center justify-between gap-1 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 transition-colors " +
                      (isSelected
                        ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                        : "hover:bg-[var(--ui-control-hover-bg)]")
                    }
                  >
                    <button type="button" className="flex-1 truncate text-left" onClick={() => onSelectOverlay(o.id)}>
                      {o.title}
                    </button>
                    <span className="text-muted-foreground font-mono text-[10px]">{o.kind}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${o.title}`}
                      className="text-muted-foreground hover:text-destructive ml-1"
                      onClick={() => onRemoveOverlay(o.id)}
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                  {isSelected && o.rootIds.length > 0 ? (
                    <div className="space-y-0.5 pb-1">{o.rootIds.map((rid) => renderNode(rid, 1))}</div>
                  ) : null}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export function BuilderWorkspace({
  mode = "studio",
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
  mode?: "bento" | "app" | "studio"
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
  const defaultPresetId = mode === "bento" ? "bento-product-12" : "app-saas-dashboard"

  const [history, setHistory] = useState(() => createHistory(createPresetDocument(defaultPresetId, activeTheme)))
  const doc = history.present

  const [backend, setBackend] = useState<ProjectBackend | null>(null)
  const [activeProject, setActiveProject] = useState<ProjectMeta | null>(null)
  const [savedProjects, setSavedProjects] = useState<ProjectMeta[]>([])
  const saverRef = useRef<ProjectSaver | null>(null)
  const projectFileRef = useRef<HTMLInputElement | null>(null)

  const [viewMode, setViewMode] = useState<"page" | "flow">(() => activeTheme.shell.builder.defaultView ?? "page")
  const [activeScreenId, setActiveScreenId] = useState<ScreenId>(() => doc.screens[0]!.id)
  const [selection, setSelection] = useState<InspectorSelection>(null)
  const [selectedLinkId, setSelectedLinkId] = useState<string | null>(null)
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("lg")

  const [leftOpen, setLeftOpen] = useState(true)
  const [leftTab, setLeftTab] = useState<"elements" | "layers">("elements")
  const [inspectorOpen, setInspectorOpen] = useState(true)
  const [exportOpen, setExportOpen] = useState(false)
  const [projectMenuOpen, setProjectMenuOpen] = useState(false)
  const [tidyMenuOpen, setTidyMenuOpen] = useState(false)
  const [undoMenuOpen, setUndoMenuOpen] = useState(false)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [shareCopied, setShareCopied] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  const [hoveredEntryId, setHoveredEntryId] = useState<string | null>(null)
  const [activeDrag, setActiveDrag] = useState<DragPayload | null>(null)
  const [gridProjection, setGridProjection] = useState<GridCellProjection | null>(null)
  const [activeDropIntent, setActiveDropIntent] = useState<DropIntent | null>(null)
  const [blockQuery, setBlockQuery] = useState("")
  const [agentBuilds, setAgentBuilds] = useState<AgentBuildRecord[]>([])
  const [activeAgentBuildId, setActiveAgentBuildId] = useState<string | null>(() => readBuildQueryParam())
  const lastSyncedBuildStamp = useRef<string>("")
  const [openSections, setOpenSections] = useState<Set<PaletteSectionId>>(
    () => new Set(["core", "controls", "containers", "charts"]),
  )

  // Spatial Flow View state
  const [tool, setTool] = useState<"select" | "hand">("select")
  const [spacePanning, setSpacePanning] = useState(false)
  const [showFlows, setShowFlows] = useState(true)
  const [view, setView] = useState({ x: 64, y: 56, z: 0.8 })

  const gridDomMapRef = useRef<Map<NodeId, HTMLDivElement>>(new Map())
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const canvasScrollRef = useRef<HTMLElement | null>(null)
  const blockSearchRef = useRef<HTMLInputElement | null>(null)
  const flowViewportRef = useRef<HTMLDivElement | null>(null)
  const flowStageRef = useRef<HTMLDivElement | null>(null)
  const pendingScrollIdRef = useRef<NodeId | null>(null)

  const registerGridDom = useCallback((gridId: NodeId, el: HTMLDivElement | null) => {
    if (el) gridDomMapRef.current.set(gridId, el)
    else gridDomMapRef.current.delete(gridId)
  }, [])
  const getGridEl = useCallback((gridId: NodeId) => gridDomMapRef.current.get(gridId) ?? null, [])

  // Track exact live pointer coordinates while dragging so 2D grid cells & directional drop bars project accurately.
  useEffect(() => {
    if (!activeDrag) return
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    return () => window.removeEventListener("pointermove", onPointerMove)
  }, [activeDrag])

  const dndSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  )

  const collisionDetection = useCallback<CollisionDetection>((args) => {
    const pointerHits = pointerWithin(args)
    if (pointerHits.length > 0) {
      // Prefer innermost specific droppable (blueprint / ghost / node) before falling back to bento-grid / screen
      const priority = (id: string) => {
        if (id.startsWith("drop:blueprint:")) return 0
        if (id.startsWith("drop:ghost:")) return 1
        if (id.startsWith("drop:node:")) return 2
        if (id.startsWith("drop:grid:")) return 3
        if (id.startsWith("drop:overlay:")) return 4
        return 5
      }
      return [...pointerHits].sort((a, b) => priority(String(a.id)) - priority(String(b.id)))
    }
    return rectIntersection(args)
  }, [])

  const flashToast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2200)
  }, [])

  const commit = useCallback((updater: (current: StudioDocument) => StudioDocument, options?: CommitHistoryOptions) => {
    setHistory((prev) => commitHistory(prev, updater(prev.present), options))
  }, [])

  // Multi-project IndexedDB initialization + incoming #docz= share link support
  useEffect(() => {
    let alive = true
    void (async () => {
      const b = await openProjectsBackend()
      if (!alive) return
      setBackend(b)

      const incomingShare = hasSharePayload(window.location.hash) ? await decodeShareLink(window.location.hash) : null
      if (!alive) return

      const initial = await resolveInitialProject(b, null, () => createPresetDocument(defaultPresetId, activeTheme))
      if (!alive) return

      if (incomingShare) {
        const received = await receiveProject(b, initial.meta, incomingShare)
        if (!alive) return
        setActiveProject(received)
        setHistory(createHistory(incomingShare))
        setActiveScreenId(incomingShare.screens[0]?.id ?? "screen-1")
        try {
          localStorage.setItem(LAST_PROJECT_KEY, received.id)
        } catch {}
        flashToast(`Opened shared project: ${incomingShare.name}`)
        window.history.replaceState(null, "", "#/builders/studio")
      } else if (initial.doc) {
        setActiveProject(initial.meta)
        setHistory(createHistory({ ...initial.doc, theme: structuredClone(activeTheme) }))
        setActiveScreenId(initial.doc.screens[0]?.id ?? "screen-1")
      }
    })()
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!backend || !activeProject) return
    const saver = createProjectSaver(backend, activeProject, (updatedMeta) => {
      setActiveProject(updatedMeta)
    })
    saverRef.current = saver
    saver.push(doc)
    return () => {
      saver.dispose()
      saverRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backend, activeProject?.id])

  useEffect(() => {
    saverRef.current?.push(doc)
  }, [doc])

  // Live Agent MCP Preview bridge (dev server only so static builds have zero 404s)
  useEffect(() => {
    if (!import.meta.env.DEV) return
    let alive = true
    const syncBuilds = async () => {
      const list = await fetchAgentBuilds()
      if (!alive) return
      setAgentBuilds(list)

      const requestedId = readBuildQueryParam()
      const targetId = requestedId ?? activeAgentBuildId
      if (!targetId) return
      const match = list.find((b) => b.id === targetId)
      if (!match) return
      const stamp = `${match.id}:${match.updatedAt}`
      if (stamp === lastSyncedBuildStamp.current) return
      lastSyncedBuildStamp.current = stamp
      setActiveAgentBuildId(match.id)
      setHistory(createHistory(match.doc))
      setActiveScreenId(match.doc.screens[0]?.id ?? "screen-1")
      setSelection(null)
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
  }, [activeAgentBuildId, onApplyTheme])

  const activeScreen = useMemo(
    () => doc.screens.find((s) => s.id === activeScreenId) ?? doc.screens[0]!,
    [doc.screens, activeScreenId],
  )
  useEffect(() => {
    if (activeScreen.id !== activeScreenId) setActiveScreenId(activeScreen.id)
  }, [activeScreen.id, activeScreenId])

  const selectedNodeId: NodeId | null = selection?.kind === "node" ? selection.nodeId : null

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

  const screenPositions = useMemo(() => defaultScreenPositions(doc), [doc])
  const overlayPositions = useMemo(() => defaultOverlayPositions(doc, screenPositions), [doc, screenPositions])

  const fitFlowCanvas = useCallback(() => {
    const vp = flowViewportRef.current
    if (!vp) return
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity
    for (const s of doc.screens) {
      const pos = screenPositions.get(s.id) ?? { x: 0, y: 0 }
      const dims = DEVICE_FRAME_DIMENSIONS[s.device ?? "tablet"]
      minX = Math.min(minX, pos.x)
      minY = Math.min(minY, pos.y - 36)
      maxX = Math.max(maxX, pos.x + dims.width)
      maxY = Math.max(maxY, pos.y + dims.minHeight)
    }
    for (const o of doc.overlays) {
      const pos = overlayPositions.get(o.id) ?? { x: 0, y: 0 }
      minX = Math.min(minX, pos.x)
      minY = Math.min(minY, pos.y - 36)
      maxX = Math.max(maxX, pos.x + 340)
      maxY = Math.max(maxY, pos.y + 300)
    }
    if (!Number.isFinite(minX)) return
    const pad = 64
    const rect = vp.getBoundingClientRect()
    const contentW = Math.max(320, maxX - minX)
    const contentH = Math.max(320, maxY - minY)
    const z = Math.max(MIN_ZOOM, Math.min(1.0, Math.min((rect.width - pad * 2) / contentW, (rect.height - pad * 2) / contentH)))
    const x = (rect.width - contentW * z) / 2 - minX * z
    const y = (rect.height - contentH * z) / 2 - minY * z
    setView({ x, y, z })
  }, [doc.screens, doc.overlays, screenPositions, overlayPositions])

  useEffect(() => {
    if (viewMode !== "flow") return
    const id = requestAnimationFrame(() => fitFlowCanvas())
    return () => cancelAnimationFrame(id)
  }, [viewMode, fitFlowCanvas])

  // Auto-scroll newly added element into view in Page mode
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

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return

      if (viewMode === "flow" && e.code === "Space" && !e.repeat) {
        e.preventDefault()
        setSpacePanning(true)
        return
      }
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault()
        setHistory((h) => (e.shiftKey ? redoHistory(h) : undoHistory(h)))
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault()
        setHistory((h) => redoHistory(h))
      } else if (viewMode === "flow" && e.key.toLowerCase() === "v" && !mod) {
        setTool("select")
      } else if (viewMode === "flow" && e.key.toLowerCase() === "h" && !mod) {
        setTool("hand")
      } else if (viewMode === "flow" && e.key === "0" && !mod) {
        fitFlowCanvas()
      } else if (e.key === "Escape") {
        setSelection(null)
        setSelectedLinkId(null)
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpacePanning(false)
    }
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
    }
  }, [viewMode, fitFlowCanvas])

  // Flow wheel pan/zoom
  useEffect(() => {
    if (viewMode !== "flow") return
    const vp = flowViewportRef.current
    if (!vp) return
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        const rect = vp.getBoundingClientRect()
        const cx = e.clientX - rect.left
        const cy = e.clientY - rect.top
        const factor = Math.exp(-e.deltaY * 0.002)
        setView((v) => {
          const nextZ = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, v.z * factor))
          const ratio = nextZ / v.z
          return { x: cx - (cx - v.x) * ratio, y: cy - (cy - v.y) * ratio, z: nextZ }
        })
      } else {
        e.preventDefault()
        setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }))
      }
    }
    vp.addEventListener("wheel", onWheel, { passive: false })
    return () => vp.removeEventListener("wheel", onWheel)
  }, [viewMode])

  // Role-Aware Smart Drop Handler (works identically in Page view and Flow view!)
  const handleSmartDrop = useCallback(
    (
      intent: DropIntent,
      payload: DragPayload,
      bentoPlacement?: { index?: number; spanOverride?: { colSpan: number; rowSpan: number; colStart?: number; rowStart?: number } },
    ) => {
      // 1. Surface Backdrop -> bind directly onto Screen, Overlay, or Container/Tile without consuming layout space!
      if (payload.role === "background" && payload.entry?.backdrop) {
        const target: BackdropTarget =
          intent.targetKind === "screen"
            ? { kind: "screen", screenId: intent.targetId }
            : intent.targetKind === "overlay"
              ? { kind: "overlay", overlayId: intent.targetId }
              : { kind: "node", nodeId: intent.targetId }
        commit((cur) => setBackdrop(cur, target, payload.entry!.backdrop))
        flashToast(`Applied ${payload.entry.title} backdrop`)
        return
      }

      // 2. Overlay -> register companion Dialog / Sheet / Drawer frame without taking a tile!
      if (payload.role === "overlay" && payload.entry) {
        const kind = payload.entry.overlayKind ?? "dialog"
        const btnClose: WidgetNode = {
          id: createNodeId("btn"),
          kind: "widget",
          label: "Done",
          blockType: "ui-button",
          props: { label: "Done", icon: "check", variant: "default", size: "sm", fullWidth: false, pill: false },
          actions: { click: { kind: "close-overlay" } },
        }
        let createdId: OverlayId = ""
        commit((cur) => {
          const added = addOverlay(
            cur,
            {
              title: payload.entry!.title,
              description: "Wire any button Trigger to open this overlay",
              kind,
              side: kind === "sheet" ? "right" : kind === "drawer" ? "bottom" : undefined,
              rootIds: [btnClose.id],
            },
            { [btnClose.id]: btnClose },
          )
          createdId = added.overlayId
          return added.doc
        })
        if (createdId) {
          setSelection({ kind: "overlay", overlayId: createdId })
          flashToast(`Added ${payload.entry.title} overlay`)
        }
        return
      }

      // 3. Moving an existing node on canvas
      if (payload.source === "node" && payload.nodeId) {
        const movedId = payload.nodeId
        if (intent.targetKind === "screen") {
          commit((cur) => moveNode(cur, movedId, { kind: "screen", screenId: intent.targetId }))
        } else if (intent.targetKind === "overlay") {
          commit((cur) => moveNode(cur, movedId, { kind: "overlay", overlayId: intent.targetId }))
        } else if (intent.targetKind === "node" && intent.targetId !== movedId) {
          const targetNode = doc.nodes[intent.targetId]
          if (!targetNode) return
          if (intent.placement === "inside" && (targetNode.kind === "container" || targetNode.kind === "bento-tile" || targetNode.kind === "bento-grid")) {
            commit((cur) => moveNode(cur, movedId, { kind: "node", nodeId: intent.targetId }, bentoPlacement?.index))
          } else if (intent.placement === "left" || intent.placement === "right") {
            commit((cur) => {
              const moving = cur.nodes[movedId]
              if (!moving) return cur
              const subtree: Record<NodeId, BuilderNode> = {}
              const collect = (id: NodeId) => {
                const n = cur.nodes[id]
                if (!n) return
                subtree[id] = n
                if (n.kind === "container" || n.kind === "bento-grid" || n.kind === "bento-tile") {
                  for (const cid of n.children) collect(cid)
                }
              }
              collect(movedId)
              const without = removeNode(cur, movedId)
              if (!without.nodes[intent.targetId]) return cur
              const { [movedId]: rootMoved, ...restSubtree } = subtree
              return insertBesideNode(without, intent.targetId, rootMoved!, intent.placement as "left" | "right", restSubtree)
            })
          } else {
            const parent = findParentTarget(doc, intent.targetId)
            if (parent) {
              const siblings =
                parent.kind === "screen"
                  ? doc.screens.find((s) => s.id === parent.screenId)?.rootIds
                  : parent.kind === "overlay"
                    ? doc.overlays.find((o) => o.id === parent.overlayId)?.rootIds
                    : (doc.nodes[parent.nodeId] as ContainerNode | BentoGridNode | BentoTileNode | undefined)?.children
              const idx = siblings?.indexOf(intent.targetId) ?? 0
              const destIdx = intent.placement === "top" ? idx : idx + 1
              commit((cur) => moveNode(cur, movedId, parent, destIdx))
            }
          }
        }
        return
      }

      // 4. Dropping a NEW PaletteEntry
      if (payload.source === "palette" && payload.entry) {
        const entry = payload.entry
        const { root, extra } = createNodesFromEntry(entry)

        // Chrome always docks to the screen root
        if (entry.role === "chrome") {
          const targetScreenId = intent.targetKind === "screen" ? intent.targetId : activeScreen.id
          commit((cur) => addNode(cur, { kind: "screen", screenId: targetScreenId }, root, undefined, extra))
          setSelection({ kind: "node", nodeId: root.id })
          return
        }

        if (intent.targetKind === "overlay") {
          commit((cur) => addNode(cur, { kind: "overlay", overlayId: intent.targetId }, root, undefined, extra))
          setSelection({ kind: "node", nodeId: root.id })
          return
        }

        if (intent.targetKind === "screen") {
          const targetScreen = doc.screens.find((s) => s.id === intent.targetId) ?? activeScreen
          // If dropping a standard block onto a screen whose primary root is a Bento Grid, place cleanly as a Bento Tile
          const screenBento = targetScreen.rootIds
            .map((id) => doc.nodes[id])
            .find((n): n is BentoGridNode => n?.kind === "bento-grid")
          if (screenBento && entry.role === "block") {
            const { tile, extra: tileExtra } = wrapInBentoTile(entry, root, screenBento, breakpoint, bentoPlacement?.spanOverride)
            pendingScrollIdRef.current = tile.id
            commit((cur) =>
              addNode(cur, { kind: "node", nodeId: screenBento.id }, tile, bentoPlacement?.index, { ...extra, ...tileExtra }),
            )
            setSelection({ kind: "node", nodeId: tile.id })
            return
          }
          pendingScrollIdRef.current = root.id
          commit((cur) => addNode(cur, { kind: "screen", screenId: targetScreen.id }, root, bentoPlacement?.index, extra))
          setSelection({ kind: "node", nodeId: root.id })
          return
        }

        const targetNode = doc.nodes[intent.targetId]
        if (!targetNode) return

        // Dropping into a BentoGrid wraps in a BentoTile automatically
        if (targetNode.kind === "bento-grid" && intent.placement === "inside") {
          const { tile, extra: tileExtra } = wrapInBentoTile(entry, root, targetNode, breakpoint, bentoPlacement?.spanOverride)
          pendingScrollIdRef.current = tile.id
          commit((cur) =>
            addNode(cur, { kind: "node", nodeId: targetNode.id }, tile, bentoPlacement?.index, { ...extra, ...tileExtra }),
          )
          setSelection({ kind: "node", nodeId: tile.id })
          return
        }

        // Dropping inside a Container or BentoTile appends directly (compose controls cleanly inside!)
        if (intent.placement === "inside" && (targetNode.kind === "container" || targetNode.kind === "bento-tile")) {
          commit((cur) => addNode(cur, { kind: "node", nodeId: targetNode.id }, root, undefined, extra))
          setSelection({ kind: "node", nodeId: root.id })
          return
        }

        // Dropping Left/Right forms or joins a horizontal x-axis row!
        if (intent.placement === "left" || intent.placement === "right") {
          const sameButtonPair =
            targetNode.kind === "widget" &&
            root.kind === "widget" &&
            (targetNode.blockType === "ui-button" || targetNode.blockType === "ui-icon-button") &&
            (root.blockType === "ui-button" || root.blockType === "ui-icon-button")
          commit((cur) =>
            insertBesideNode(cur, intent.targetId, root, intent.placement as "left" | "right", extra, {
              connected: sameButtonPair,
            }),
          )
          setSelection({ kind: "node", nodeId: root.id })
          return
        }

        // Dropping Top/Bottom stacks vertically on y-axis
        commit((cur) => insertStackedNode(cur, intent.targetId, root, intent.placement as "top" | "bottom", extra))
        setSelection({ kind: "node", nodeId: root.id })
      }
    },
    [doc, activeScreen, breakpoint, commit, flashToast],
  )

  const handleAddEntry = useCallback((
    entry: PaletteEntry,
    placement?: { gridId?: NodeId; index?: number; spanOverride?: { colSpan: number; rowSpan: number; colStart?: number; rowStart?: number } },
  ) => {
    if (entry.role === "overlay") {
      handleSmartDrop({ targetKind: "screen", targetId: activeScreen.id, placement: "inside" }, { source: "palette", entry, role: entry.role })
      return
    }
    if (entry.role === "background") {
      const target: DropIntent =
        selection?.kind === "node" && (doc.nodes[selection.nodeId]?.kind === "container" || doc.nodes[selection.nodeId]?.kind === "bento-tile")
          ? { targetKind: "node", targetId: selection.nodeId, placement: "inside" }
          : selection?.kind === "overlay"
            ? { targetKind: "overlay", targetId: selection.overlayId, placement: "inside" }
            : { targetKind: "screen", targetId: activeScreen.id, placement: "inside" }
      handleSmartDrop(target, { source: "palette", entry, role: entry.role })
      return
    }
    if (entry.role === "chrome") {
      handleSmartDrop({ targetKind: "screen", targetId: activeScreen.id, placement: "inside" }, { source: "palette", entry, role: entry.role })
      return
    }
    if (placement?.gridId) {
      handleSmartDrop(
        { targetKind: "node", targetId: placement.gridId, placement: "inside" },
        { source: "palette", entry, role: entry.role },
        { index: placement.index, spanOverride: placement.spanOverride },
      )
      return
    }
    // Strictly respect whichever overlay, grid, container, tile, or section the user has highlighted!
    if (selection?.kind === "overlay") {
      handleSmartDrop({ targetKind: "overlay", targetId: selection.overlayId, placement: "inside" }, { source: "palette", entry, role: entry.role })
      return
    }
    if (selection?.kind === "node") {
      const sel = doc.nodes[selection.nodeId]
      if (sel?.kind === "bento-grid") {
        handleSmartDrop(
          { targetKind: "node", targetId: sel.id, placement: "inside" },
          { source: "palette", entry, role: entry.role },
          placement,
        )
        return
      }
      if (sel?.kind === "container") {
        handleSmartDrop(
          { targetKind: "node", targetId: sel.id, placement: "inside" },
          { source: "palette", entry, role: entry.role },
        )
        return
      }
      if (sel?.kind === "bento-tile") {
        if (entry.role === "element") {
          handleSmartDrop({ targetKind: "node", targetId: sel.id, placement: "inside" }, { source: "palette", entry, role: entry.role })
          return
        }
        // Adding a block/chart/container while a tile is highlighted places a new sibling tile right after it in THAT grid!
        const tileParent = findParentTarget(doc, sel.id)
        if (tileParent?.kind === "node" && doc.nodes[tileParent.nodeId]?.kind === "bento-grid") {
          const owningGrid = doc.nodes[tileParent.nodeId] as BentoGridNode
          const afterIdx = owningGrid.children.indexOf(sel.id) + 1
          handleSmartDrop(
            { targetKind: "node", targetId: owningGrid.id, placement: "inside" },
            { source: "palette", entry, role: entry.role },
            { index: afterIdx > 0 ? afterIdx : undefined },
          )
          return
        }
      }
      if (sel && (sel.kind === "widget" || sel.kind === "marketing")) {
        const parent = findParentTarget(doc, sel.id)
        if (parent?.kind === "node") {
          const parentNode = doc.nodes[parent.nodeId]
          if (parentNode?.kind === "container") {
            const afterIdx = parentNode.children.indexOf(sel.id) + 1
            handleSmartDrop(
              { targetKind: "node", targetId: parentNode.id, placement: "inside" },
              { source: "palette", entry, role: entry.role },
              { index: afterIdx > 0 ? afterIdx : undefined },
            )
            return
          }
          if (parentNode?.kind === "bento-tile") {
            if (entry.role === "element") {
              handleSmartDrop({ targetKind: "node", targetId: parentNode.id, placement: "inside" }, { source: "palette", entry, role: entry.role })
              return
            }
            const grandParent = findParentTarget(doc, parentNode.id)
            if (grandParent?.kind === "node" && doc.nodes[grandParent.nodeId]?.kind === "bento-grid") {
              const owningGrid = doc.nodes[grandParent.nodeId] as BentoGridNode
              const afterIdx = owningGrid.children.indexOf(parentNode.id) + 1
              handleSmartDrop(
                { targetKind: "node", targetId: owningGrid.id, placement: "inside" },
                { source: "palette", entry, role: entry.role },
                { index: afterIdx > 0 ? afterIdx : undefined },
              )
              return
            }
          }
        } else if (parent?.kind === "screen") {
          const scr = doc.screens.find((s) => s.id === parent.screenId)
          const afterIdx = scr ? scr.rootIds.indexOf(sel.id) + 1 : undefined
          handleSmartDrop(
            { targetKind: "screen", targetId: parent.screenId, placement: "inside" },
            { source: "palette", entry, role: entry.role },
            { index: afterIdx && afterIdx > 0 ? afterIdx : undefined },
          )
          return
        } else if (parent?.kind === "overlay") {
          handleSmartDrop({ targetKind: "overlay", targetId: parent.overlayId, placement: "inside" }, { source: "palette", entry, role: entry.role })
          return
        }
      }
    }
    if (primaryBentoGrid && entry.role !== "container") {
      handleSmartDrop(
        { targetKind: "node", targetId: primaryBentoGrid.id, placement: "inside" },
        { source: "palette", entry, role: entry.role },
        placement,
      )
      return
    }
    handleSmartDrop({ targetKind: "screen", targetId: activeScreen.id, placement: "inside" }, { source: "palette", entry, role: entry.role }, placement)
  }, [activeScreen.id, doc, handleSmartDrop, primaryBentoGrid, selection])

  // Compute live 2D grid cell projection & directional drop intent from @dnd-kit pointer state
  const updateDragFeedback = useCallback(
    (payload: DragPayload | null, over: DragOverEvent["over"] | DragMoveEvent["over"]) => {
      if (!payload || !over) {
        setGridProjection(null)
        setActiveDropIntent(null)
        return
      }
      const data = over.data.current as
        | {
            targetKind?: string
            targetId?: string
            parentGridId?: NodeId
            canAcceptInside?: boolean
            allowHorizontal?: boolean
          }
        | undefined
      if (!data?.targetKind) {
        setGridProjection(null)
        setActiveDropIntent(null)
        return
      }

      const pt = pointerRef.current

      // Determine whether this hover should project onto a 2D BentoGrid cell
      const targetGridId: NodeId | null =
        data.targetKind === "bento-grid" && data.targetId
          ? data.targetId
          : data.targetKind === "node" &&
              data.parentGridId &&
              payload.role !== "background" &&
              payload.role !== "element" &&
              payload.role !== "chrome" &&
              payload.role !== "overlay"
            ? data.parentGridId
            : null

      if (targetGridId) {
        const grid = doc.nodes[targetGridId]
        const gridEl = gridDomMapRef.current.get(targetGridId)
        if (grid?.kind === "bento-grid" && gridEl) {
          const movingTile =
            payload.source === "node" && payload.nodeId && doc.nodes[payload.nodeId]?.kind === "bento-tile"
              ? (doc.nodes[payload.nodeId] as BentoTileNode)
              : null
          const colSpan = movingTile
            ? Math.min(grid.cols[breakpoint], movingTile.span[breakpoint].colSpan)
            : payload.entry
              ? Math.min(grid.cols[breakpoint], payload.entry.defaultSpan[breakpoint].colSpan)
              : Math.min(grid.cols[breakpoint], 4)
          const rowSpan = movingTile
            ? movingTile.span[breakpoint].rowSpan
            : payload.entry
              ? payload.entry.defaultSpan[breakpoint].rowSpan
              : 1

          const proj = projectPointerToGridCell({
            grid,
            gridEl,
            doc,
            breakpoint,
            clientX: pt.x,
            clientY: pt.y,
            colSpan,
            rowSpan,
            excludeTileId: movingTile?.id,
          })
          setGridProjection(proj)
          setActiveDropIntent(null)
          return
        }
      }

      setGridProjection(null)

      if (data.targetKind === "node" && data.targetId) {
        if (payload.source === "node" && payload.nodeId === data.targetId) {
          setActiveDropIntent(null)
          return
        }
        if (payload.role === "chrome" || payload.role === "overlay") {
          setActiveDropIntent({ targetKind: "screen", targetId: activeScreen.id, placement: "inside" })
          return
        }
        const placement = computeDropPlacementFromPoint(
          over.rect,
          pt.x,
          pt.y,
          Boolean(data.canAcceptInside),
          payload.role,
          Boolean(data.allowHorizontal),
        )
        setActiveDropIntent({ targetKind: "node", targetId: data.targetId, placement })
        return
      }

      if (data.targetKind === "screen" && data.targetId) {
        setActiveDropIntent({ targetKind: "screen", targetId: data.targetId, placement: "inside" })
        return
      }
      if (data.targetKind === "overlay" && data.targetId) {
        setActiveDropIntent({ targetKind: "overlay", targetId: data.targetId, placement: "inside" })
        return
      }
      setActiveDropIntent(null)
    },
    [activeScreen.id, breakpoint, doc],
  )

  const handleDndStart = useCallback((event: DragStartEvent) => {
    const payload = event.active.data.current as DragPayload | undefined
    if (!payload) return
    const activator = event.activatorEvent as PointerEvent | MouseEvent | undefined
    if (activator && "clientX" in activator) {
      pointerRef.current = { x: activator.clientX, y: activator.clientY }
    }
    setActiveDrag(payload)
  }, [])

  const handleDndMove = useCallback(
    (event: DragMoveEvent) => {
      const payload = event.active.data.current as DragPayload | undefined
      updateDragFeedback(payload ?? null, event.over)
    },
    [updateDragFeedback],
  )

  const handleDndOver = useCallback(
    (event: DragOverEvent) => {
      const payload = event.active.data.current as DragPayload | undefined
      updateDragFeedback(payload ?? null, event.over)
    },
    [updateDragFeedback],
  )

  const handleDndCancel = useCallback(() => {
    setActiveDrag(null)
    setGridProjection(null)
    setActiveDropIntent(null)
  }, [])

  const handleDndEnd = useCallback(
    (event: DragEndEvent) => {
      const payload = event.active.data.current as DragPayload | undefined
      const over = event.over
      const currentProjection = gridProjection
      const currentIntent = activeDropIntent

      setActiveDrag(null)
      setGridProjection(null)
      setActiveDropIntent(null)

      if (!payload || !over) return
      const data = over.data.current as
        | {
            targetKind?: string
            targetId?: string
            gridId?: NodeId
            colSpan?: number
            rowSpan?: number
          }
        | undefined
      if (!data?.targetKind) return

      // 1. Blueprint slot drop (Blank Page)
      if (data.targetKind === "blueprint" && data.gridId && payload.source === "palette" && payload.entry) {
        handleAddEntry(payload.entry, {
          gridId: data.gridId,
          spanOverride: { colSpan: data.colSpan ?? 4, rowSpan: data.rowSpan ?? 1 },
        })
        return
      }

      // 2. Next Ghost slot drop
      if (data.targetKind === "ghost") {
        if (payload.source === "palette" && payload.entry) {
          if (data.gridId) handleAddEntry(payload.entry, { gridId: data.gridId })
          else handleSmartDrop({ targetKind: "screen", targetId: activeScreen.id, placement: "inside" }, payload)
        } else if (payload.source === "node" && payload.nodeId) {
          if (data.gridId) {
            const targetGrid = doc.nodes[data.gridId]
            if (targetGrid?.kind === "bento-grid") {
              commit((cur) => {
                const moved = moveNode(cur, payload.nodeId!, { kind: "node", nodeId: targetGrid.id })
                return resizeBentoTile(moved, payload.nodeId!, breakpoint, { colStart: undefined, rowStart: undefined })
              })
            }
          } else {
            commit((cur) => moveNode(cur, payload.nodeId!, { kind: "screen", screenId: activeScreen.id }))
          }
        }
        return
      }

      // 3. Live 2D Bento Grid placement / cross-grid move / collision-free reorder
      if (currentProjection) {
        const targetGrid = doc.nodes[currentProjection.gridId]
        if (targetGrid?.kind === "bento-grid") {
          if (payload.source === "palette" && payload.entry) {
            if (currentProjection.overlappingTileId) {
              const targetIdx = targetGrid.children.indexOf(currentProjection.overlappingTileId)
              const insertAt = currentProjection.insertAfter ? targetIdx + 1 : targetIdx
              handleAddEntry(payload.entry, {
                gridId: targetGrid.id,
                index: Math.max(0, insertAt),
              })
            } else {
              handleAddEntry(payload.entry, {
                gridId: targetGrid.id,
                spanOverride: {
                  colSpan: currentProjection.colSpan,
                  rowSpan: currentProjection.rowSpan,
                  colStart: currentProjection.colStart,
                  rowStart: currentProjection.rowStart,
                },
              })
            }
            return
          }

          if (payload.source === "node" && payload.nodeId) {
            const movingId = payload.nodeId
            const movingNode = doc.nodes[movingId]
            if (!movingNode) return

            // Moving an existing BentoTile (same grid OR across different grids!)
            if (movingNode.kind === "bento-tile") {
              if (currentProjection.overlappingTileId) {
                const hitId = currentProjection.overlappingTileId
                const fromIdx = targetGrid.children.indexOf(movingId)
                const targetIdx = targetGrid.children.indexOf(hitId)
                const insertAt = currentProjection.insertAfter
                  ? fromIdx !== -1 && fromIdx < targetIdx
                    ? targetIdx
                    : targetIdx + 1
                  : fromIdx !== -1 && fromIdx < targetIdx
                    ? Math.max(0, targetIdx - 1)
                    : targetIdx
                commit((cur) => {
                  const moved = moveNode(cur, movingId, { kind: "node", nodeId: targetGrid.id }, insertAt)
                  return resizeBentoTile(moved, movingId, breakpoint, { colStart: undefined, rowStart: undefined })
                })
              } else {
                commit((cur) => {
                  const moved = moveNode(cur, movingId, { kind: "node", nodeId: targetGrid.id })
                  return resizeBentoTile(moved, movingId, breakpoint, {
                    colStart: currentProjection.colStart,
                    rowStart: currentProjection.rowStart,
                    colSpan: currentProjection.colSpan,
                    rowSpan: currentProjection.rowSpan,
                  })
                })
              }
              setSelection({ kind: "node", nodeId: movingId })
              return
            }

            // Dragging a non-tile node from another section into a BentoGrid -> wrap it in a tile at that exact spot!
            const tileId = createNodeId("t")
            const newTile: BentoTileNode = {
              id: tileId,
              kind: "bento-tile",
              label: movingNode.label ?? "Tile",
              span: {
                sm: { colSpan: 1, rowSpan: 1 },
                md: { colSpan: Math.min(targetGrid.cols.md, currentProjection.colSpan), rowSpan: currentProjection.rowSpan },
                lg: {
                  colSpan: Math.min(targetGrid.cols.lg, currentProjection.colSpan),
                  rowSpan: currentProjection.rowSpan,
                  ...(!currentProjection.overlappingTileId
                    ? { colStart: currentProjection.colStart, rowStart: currentProjection.rowStart }
                    : {}),
                },
              },
              variant: "card",
              padding: "none",
              children: [],
            }
            commit((cur) => {
              const withTile = addNode(cur, { kind: "node", nodeId: targetGrid.id }, newTile)
              return moveNode(withTile, movingId, { kind: "node", nodeId: tileId })
            })
            setSelection({ kind: "node", nodeId: tileId })
            return
          }
        }
      }

      // 4. Directional / inside drop on Container, Tile, Widget, Screen, or Overlay
      if (currentIntent) {
        handleSmartDrop(currentIntent, payload)
      } else if (data.targetKind === "screen" && data.targetId) {
        handleSmartDrop({ targetKind: "screen", targetId: data.targetId, placement: "inside" }, payload)
      } else if (data.targetKind === "overlay" && data.targetId) {
        handleSmartDrop({ targetKind: "overlay", targetId: data.targetId, placement: "inside" }, payload)
      }
    },
    [activeDropIntent, activeScreen.id, breakpoint, commit, doc, gridProjection, handleAddEntry, handleSmartDrop],
  )

  const focusElementsPanel = () => {
    setLeftOpen(true)
    setLeftTab("elements")
    requestAnimationFrame(() => blockSearchRef.current?.focus())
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
      setSelection(null)
      if (match.doc.theme && onApplyTheme) onApplyTheme(match.doc.theme)
      return
    }
    setActiveAgentBuildId(null)
    lastSyncedBuildStamp.current = ""
    const next = createPresetDocument(presetId, activeTheme)
    setHistory((h) => commitHistory(h, next))
    setActiveScreenId(next.screens[0]!.id)
    setSelection(null)
  }

  const handleReset = () => {
    const fresh = createPresetDocument(defaultPresetId, activeTheme)
    setHistory(createHistory(fresh))
    setActiveScreenId(fresh.screens[0]!.id)
    setSelection(null)
  }

  const handleCopyShareLink = async () => {
    try {
      const link = await createShareLink(doc, `${window.location.origin}${window.location.pathname}`)
      await navigator.clipboard.writeText(link)
      setShareCopied(true)
      flashToast("Copied portable share link")
      window.setTimeout(() => setShareCopied(false), 1600)
    } catch {
      flashToast("Unable to copy share link")
    }
  }

  const handleAddScreen = () => {
    let maxX = 0
    for (const s of doc.screens) {
      const pos = screenPositions.get(s.id) ?? { x: 0, y: 0 }
      maxX = Math.max(maxX, pos.x + DEVICE_FRAME_DIMENSIONS[s.device ?? "tablet"].width)
    }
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
        device: "tablet",
        canvasPos: { x: maxX + FRAME_GAP, y: 0 },
        rootIds: [],
        layout: { surface: "flat", density: "comfortable", maxWidth: "full", padding: "md" },
      })
      setActiveScreenId(added.screenId)
      return addNode(added.doc, { kind: "screen", screenId: added.screenId }, grid)
    })
  }

  const handleAddOverlay = () => {
    const btnClose: WidgetNode = {
      id: createNodeId("btn"),
      kind: "widget",
      label: "Done",
      blockType: "ui-button",
      props: { label: "Done", icon: "check", variant: "default", size: "sm", fullWidth: false, pill: false },
      actions: { click: { kind: "close-overlay" } },
    }
    let createdId: OverlayId = ""
    commit((cur) => {
      const added = addOverlay(
        cur,
        {
          title: `Overlay ${cur.overlays.length + 1}`,
          description: "Triggered modal or sheet",
          kind: "dialog",
          rootIds: [btnClose.id],
        },
        { [btnClose.id]: btnClose },
      )
      createdId = added.overlayId
      return added.doc
    })
    if (createdId) {
      setSelection({ kind: "overlay", overlayId: createdId })
      setInspectorOpen(true)
    }
  }

  const toggleSection = (sectionId: PaletteSectionId) => {
    setOpenSections((current) => {
      const next = new Set(current)
      if (next.has(sectionId)) next.delete(sectionId)
      else next.add(sectionId)
      return next
    })
  }

  const startPan = (e: React.PointerEvent) => {
    const startX = e.clientX
    const startY = e.clientY
    const origX = view.x
    const origY = view.y
    const onMove = (ev: PointerEvent) => {
      setView((v) => ({ ...v, x: origX + (ev.clientX - startX), y: origY + (ev.clientY - startY) }))
    }
    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const startFrameDrag = (
    e: React.PointerEvent,
    kind: "screen" | "overlay",
    id: string,
    origPos: { x: number; y: number },
  ) => {
    e.stopPropagation()
    const startX = e.clientX
    const startY = e.clientY
    const zoom = view.z
    let moved = false
    const onMove = (ev: PointerEvent) => {
      const dx = Math.round((ev.clientX - startX) / zoom)
      const dy = Math.round((ev.clientY - startY) / zoom)
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true
      if (!moved) return
      const nextPos = { x: origPos.x + dx, y: origPos.y + dy }
      if (kind === "screen") {
        commit((cur) => updateScreen(cur, id, { canvasPos: nextPos }), { groupKey: `drag-frame:${id}` })
      } else {
        commit((cur) => updateOverlay(cur, id, { canvasPos: nextPos }), { groupKey: `drag-overlay:${id}` })
      }
    }
    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const hoveredEntry =
    (activeDrag?.source === "palette" ? activeDrag.entry : undefined) ??
    (hoveredEntryId ? PALETTE_ENTRY_MAP.get(hoveredEntryId) : undefined)

  const activeDragLabel =
    activeDrag?.source === "palette"
      ? activeDrag.entry?.title
      : activeDrag?.nodeId
        ? (doc.nodes[activeDrag.nodeId]?.label ?? "Element")
        : undefined

  const normalizedQuery = blockQuery.trim().toLowerCase()
  const effectivePan = tool === "hand" || spacePanning

  const renderBentoGrid = (grid: BentoGridNode) => {
    const cols = grid.cols[breakpoint]
    const isEmpty = grid.children.length === 0
    const defaultGhostCols = isEmpty
      ? cols >= 12 ? 6 : cols >= 6 ? 3 : cols >= 4 ? 2 : cols >= 3 ? 2 : 1
      : cols >= 12 ? 4 : cols >= 6 ? 3 : 1
    const defaultGhostRows = isEmpty && cols >= 12 ? 2 : 1
    const ghostColSpan = hoveredEntry ? Math.min(cols, hoveredEntry.defaultSpan[breakpoint].colSpan) : defaultGhostCols
    const ghostRowSpan = hoveredEntry ? hoveredEntry.defaultSpan[breakpoint].rowSpan : defaultGhostRows

    return (
      <DroppableBentoGridSurface
        grid={grid}
        cols={cols}
        isDragging={Boolean(activeDrag)}
        projection={gridProjection}
        dragLabel={activeDragLabel}
        registerGridDom={registerGridDom}
      >
        {grid.children.map((childId) => {
          const tile = doc.nodes[childId]
          if (!tile || tile.kind !== "bento-tile") return null
          return (
            <InteractiveBentoTile
              key={tile.id}
              tile={tile}
              gridId={grid.id}
              doc={doc}
              breakpoint={breakpoint}
              maxCols={cols}
              getGridEl={getGridEl}
              rowHeight={grid.rowHeight}
              gap={grid.gap}
              selectedId={selectedNodeId}
              activeDrag={activeDrag}
              activeDropIntent={activeDropIntent}
              onSelect={(id) => setSelection({ kind: "node", nodeId: id })}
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
                    setSelection({ kind: "node", nodeId: res.newId })
                  }
                  return res.doc
                })
              }}
              onRemove={() => {
                commit((c) => removeNode(c, tile.id))
                if (selectedNodeId === tile.id) setSelection(null)
              }}
            />
          )
        })}

        {/* Active Empty Space Ghost droppable slot (hidden while live 2D projection ghost is active on this grid) */}
        {gridProjection?.gridId !== grid.id ? (
          <DroppableNextGhost
            dropId={`drop:ghost:${grid.id}`}
            gridId={grid.id}
            colSpan={ghostColSpan}
            rowSpan={ghostRowSpan}
            isEmpty={isEmpty}
            previewEntry={hoveredEntry}
            activeDrag={activeDrag}
            onClick={focusElementsPanel}
            labelFallback="Next element places here"
          />
        ) : null}

        {/* Individual droppable blueprint slots when starting on a Blank Page */}
        {isEmpty && gridProjection?.gridId !== grid.id
          ? getBlankBlueprintSlots(cols).map((slot, idx) => (
              <DroppableBlueprintSlot
                key={idx}
                dropId={`drop:blueprint:${grid.id}:${idx}`}
                gridId={grid.id}
                colSpan={Math.min(cols, slot.colSpan)}
                rowSpan={slot.rowSpan}
                activeEntry={activeDrag?.source === "palette" ? activeDrag.entry : undefined}
              />
            ))
          : null}
      </DroppableBentoGridSurface>
    )
  }

  const { navRails, topBars, bottomNavs, floatingToolbars, bodyIds } = useMemo(
    () => splitScreenRoots(doc, activeScreen.rootIds),
    [doc, activeScreen.rootIds],
  )

  const refreshProjects = useCallback(async () => {
    if (!backend) return
    setSavedProjects(await listProjects(backend))
  }, [backend])

  useEffect(() => {
    if (projectMenuOpen) void refreshProjects()
  }, [projectMenuOpen, refreshProjects])

  const handleOpenSavedProject = async (meta: ProjectMeta) => {
    if (!backend) return
    const loadedDoc = await backend.doc(meta.id)
    if (!loadedDoc) return
    setActiveProject(meta)
    setHistory(createHistory({ ...loadedDoc, theme: structuredClone(activeTheme) }))
    setActiveScreenId(loadedDoc.screens[0]?.id ?? "screen-1")
    setSelection(null)
    setProjectMenuOpen(false)
    try {
      localStorage.setItem(LAST_PROJECT_KEY, meta.id)
    } catch {}
    flashToast(`Opened ${meta.title || loadedDoc.name}`)
  }

  const handleCreateBlankProject = async () => {
    if (!backend) {
      handlePresetChange("blank-page")
      setProjectMenuOpen(false)
      return
    }
    const blank = createPresetDocument("blank-page", activeTheme)
    const meta = await createProject(backend, blank, { edited: true })
    setActiveProject(meta)
    setHistory(createHistory(blank))
    setActiveScreenId(blank.screens[0]?.id ?? "screen-1")
    setSelection(null)
    setProjectMenuOpen(false)
    await refreshProjects()
    flashToast("Created new blank project")
  }

  const handleDuplicateActiveProject = async () => {
    if (!backend || !activeProject) return
    const copy = await duplicateProject(backend, activeProject.id)
    if (copy) {
      const loadedDoc = await backend.doc(copy.id)
      if (loadedDoc) {
        setActiveProject(copy)
        setHistory(createHistory({ ...loadedDoc, theme: structuredClone(activeTheme) }))
        setActiveScreenId(loadedDoc.screens[0]?.id ?? "screen-1")
        setSelection(null)
      }
      await refreshProjects()
      setProjectMenuOpen(false)
      flashToast(`Duplicated as ${copy.title}`)
    }
  }

  const handleDeleteSavedProject = async (id: string) => {
    if (!backend || savedProjects.length <= 1) return
    await backend.remove(id)
    const remaining = await listProjects(backend)
    setSavedProjects(remaining)
    if (activeProject?.id === id && remaining[0]) {
      await handleOpenSavedProject(remaining[0])
    }
  }

  const handleExportAllProjects = async () => {
    if (!backend) return
    const backup = await collectProjectsBackup(backend)
    downloadProjectsBackup(backup)
    setProjectMenuOpen(false)
    flashToast(`Exported ${backup.projects.length} project${backup.projects.length === 1 ? "" : "s"}`)
  }

  const handleImportProjectsFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file || !backend) return
    const parsed = parseProjectsUpload(await file.text())
    if (!parsed || parsed.entries.length === 0) {
      flashToast("Invalid backup or project JSON")
      return
    }
    const res = await restoreProjectsBackup(backend, parsed.entries)
    await refreshProjects()
    if (res.created[0]) await handleOpenSavedProject(res.created[0])
    flashToast(`Imported ${res.added} project${res.added === 1 ? "" : "s"}`)
  }

  const shellEnabled = Boolean(doc.chrome.shellVariant || doc.chrome.showNav || doc.chrome.showHeader)
  const workbenchBuilderShell: ShellVariant = activeTheme.shell.builder.shellVariant ?? "sidebar"
  const activeShellVariant: ShellVariant = shellEnabled ? (doc.chrome.shellVariant ?? workbenchBuilderShell) : "sidebar"

  // Live-sync builder shell variant changes from Workbench -> Shell -> Builder when Shell is enabled
  const prevWorkbenchShellRef = useRef(activeTheme.shell.builder)
  useEffect(() => {
    const prev = prevWorkbenchShellRef.current
    const curr = activeTheme.shell.builder
    prevWorkbenchShellRef.current = curr
    if (
      prev.shellVariant === curr.shellVariant &&
      prev.showNav === curr.showNav &&
      prev.showHeader === curr.showHeader
    ) {
      return
    }
    if (!shellEnabled) return
    commit((c) =>
      updateChrome(c, {
        shellVariant: curr.shellVariant,
        showNav: curr.showNav && curr.shellVariant !== "minimal" && curr.shellVariant !== "top-nav",
        showHeader: curr.showHeader && curr.shellVariant !== "minimal",
      }),
    )
  }, [activeTheme.shell.builder, shellEnabled, commit])

  const handleToggleShell = () => {
    if (shellEnabled) {
      commit((c) => updateChrome(c, { shellVariant: undefined, showNav: false, showHeader: false }))
      flashToast("Switched to Canvas Only")
    } else {
      const cfg = activeTheme.shell.builder
      commit((c) =>
        updateChrome(c, {
          shellVariant: cfg.shellVariant,
          showNav: cfg.showNav && cfg.shellVariant !== "minimal" && cfg.shellVariant !== "top-nav",
          showHeader: cfg.showHeader && cfg.shellVariant !== "minimal",
        }),
      )
      flashToast(`Enabled ${cfg.shellVariant} shell`)
    }
  }

  const handleViewportSelect = (bp: Breakpoint) => {
    setBreakpoint(bp)
    if (viewMode === "flow") {
      const device = bp === "lg" ? "desktop" : bp === "md" ? "tablet" : "phone"
      commit((cur) => updateScreen(cur, activeScreen.id, { device }))
    }
  }

  const handleAlign = (direction: "top" | "bottom" | "left" | "right" | "center") => {
    if (viewMode === "flow") {
      commit((cur) => {
        if (cur.screens.length < 2) return cur
        const positions = defaultScreenPositions(cur)
        if (direction === "top" || direction === "bottom") {
          const ys = cur.screens.map((s) => (positions.get(s.id) ?? { x: 0, y: 0 }).y)
          const targetY = direction === "top" ? Math.min(...ys) : Math.max(...ys)
          return cur.screens.reduce(
            (acc, s) => updateScreen(acc, s.id, { canvasPos: { x: (positions.get(s.id) ?? { x: 0, y: 0 }).x, y: targetY } }),
            cur,
          )
        }
        const xs = cur.screens.map((s) => (positions.get(s.id) ?? { x: 0, y: 0 }).x)
        const targetX = direction === "left" ? Math.min(...xs) : direction === "right" ? Math.max(...xs) : Math.round((Math.min(...xs) + Math.max(...xs)) / 2)
        return cur.screens.reduce(
          (acc, s) => updateScreen(acc, s.id, { canvasPos: { x: targetX, y: (positions.get(s.id) ?? { x: 0, y: 0 }).y } }),
          cur,
        )
      })
      flashToast(`Aligned screens ${direction}`)
      return
    }
    const targetNode = selectedNodeId ? doc.nodes[selectedNodeId] : null
    if (targetNode && targetNode.kind === "container") {
      const alignMap = { top: "start", left: "start", bottom: "end", right: "end", center: "center" } as const
      commit((cur) =>
        updateNode<ContainerNode>(cur, targetNode.id, (n) => ({
          ...n,
          layout: { ...n.layout, align: alignMap[direction] },
        })),
      )
      flashToast(`Aligned container ${direction}`)
    } else {
      const maxWidth = direction === "center" ? "narrow" : direction === "left" || direction === "right" ? "content" : "full"
      commit((cur) => updateScreen(cur, activeScreen.id, { layout: { ...activeScreen.layout, maxWidth } }))
      flashToast(`Aligned screen ${direction}`)
    }
  }

  const handleArrangeFlowFrames = () => {
    commit((cur) => {
      let cursorX = 0
      let next = cur
      for (const s of cur.screens) {
        next = updateScreen(next, s.id, { canvasPos: { x: cursorX, y: 0 } })
        cursorX += DEVICE_FRAME_DIMENSIONS[s.device ?? "tablet"].width + FRAME_GAP
      }
      let cursorY = 0
      for (const o of cur.overlays) {
        next = updateOverlay(next, o.id, { canvasPos: { x: cursorX, y: cursorY } })
        cursorY += 340
      }
      return next
    })
    flashToast("Arranged flow frames evenly")
  }

  const handleCompactGrid = () => {
    if (primaryBentoGrid) {
      commit((cur) =>
        updateNode<BentoGridNode>(cur, primaryBentoGrid.id, (g) => ({
          ...g,
          dense: true,
          gap: 12,
        })),
      )
      flashToast("Compacted Bento grid")
    } else {
      commit((cur) => tidyScreen(cur, activeScreen.id))
      flashToast("Compacted layout")
    }
  }

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(liveDocForExport, null, 2))
      flashToast("Copied document JSON")
    } catch {
      flashToast("Unable to copy JSON")
    }
  }

  const handleCopySummaryMarkdown = async () => {
    const md = [
      `# ${doc.name}`,
      ``,
      `- Screens: ${doc.screens.map((s) => `${s.title} (${s.route})`).join(", ")}`,
      `- Overlays: ${doc.overlays.length}`,
      `- Nodes: ${Object.keys(doc.nodes).length}`,
      ``,
      "```json",
      JSON.stringify(liveDocForExport, null, 2),
      "```",
    ].join("\n")
    try {
      await navigator.clipboard.writeText(md)
      flashToast("Copied project Markdown")
    } catch {
      flashToast("Unable to copy Markdown")
    }
  }

  const activeProjectTitle = activeAgentBuildId
    ? (agentBuilds.find((b) => b.id === activeAgentBuildId)?.title ?? doc.name)
    : (activeProject?.title || BUILDER_PRESETS.find((p) => p.id === doc.id)?.title || doc.name)

  return (
    <DndContext
      sensors={dndSensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDndStart}
      onDragMove={handleDndMove}
      onDragOver={handleDndOver}
      onDragEnd={handleDndEnd}
      onDragCancel={handleDndCancel}
    >
    <div className="studio-builder-root" data-builder-mode={mode}>
      {/* Full-Height Left Elements & Layers Sidebar */}
      {leftOpen ? (
        <aside
          className="studio-builder-panel studio-builder-panel--left shrink-0"
          style={{ width: "var(--ui-shell-builder-elements-width, 268px)" }}
          aria-label="Elements and layers panel"
        >
          {/* Left panel header houses the Elements / Layers nav tabs */}
          <div className="studio-builder-panel-header">
            <div className="w-full min-w-0">
              <StudioSmoothTabs
                tabs={BUILDER_SIDEBAR_TABS}
                activeTabKey={leftTab}
                onSelect={(key) => setLeftTab(key as "elements" | "layers")}
                ariaLabel="Builder sidebar views"
              />
            </div>
          </div>

          {/* Search input sits cleanly at top of panel when on Elements tab */}
          {leftTab === "elements" ? (
            <div className="px-2.5 pt-2.5 pb-2">
              <div className="border-border/60 bg-muted/65 focus-within:border-primary/50 focus-within:bg-background focus-within:ring-primary/20 flex h-9 w-full min-w-0 items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 transition-all focus-within:ring-2">
                <Search className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
                <input
                  ref={blockSearchRef}
                  type="search"
                  value={blockQuery}
                  onChange={(e) => setBlockQuery(e.target.value)}
                  placeholder="Filter elements..."
                  aria-label="Filter elements"
                  className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-xs font-medium outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                {blockQuery ? (
                  <button
                    type="button"
                    aria-label="Clear filter"
                    onClick={() => setBlockQuery("")}
                    className="text-muted-foreground hover:text-foreground inline-flex size-5 items-center justify-center rounded-full"
                  >
                    <X className="size-3" />
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="studio-builder-panel-body">
            {leftTab === "layers" ? (
              <div className="flex flex-col gap-4 p-3 text-xs">
                <LayersHierarchyTree
                  doc={doc}
                  activeScreenId={activeScreen.id}
                  selection={selection}
                  onSelectScreen={(id) => {
                    setActiveScreenId(id)
                    setSelection({ kind: "screen", screenId: id })
                  }}
                  onSelectOverlay={(id) => {
                    setSelection({ kind: "overlay", overlayId: id })
                    setInspectorOpen(true)
                  }}
                  onSelectNode={(id) => {
                    setSelection({ kind: "node", nodeId: id })
                    setInspectorOpen(true)
                  }}
                  onAddScreen={handleAddScreen}
                  onRemoveScreen={(id) => commit((c) => removeScreen(c, id))}
                  onAddOverlay={handleAddOverlay}
                  onRemoveOverlay={(id) => {
                    if (selection?.kind === "overlay" && selection.overlayId === id) setSelection(null)
                    commit((c) => removeOverlay(c, id))
                  }}
                />

                <Separator />

                <div className="flex flex-col gap-3">
                  <span className="workbench-label text-muted-foreground">Shell Chrome</span>
                  <div className="flex items-center justify-between">
                    <span>App Shell</span>
                    <Switch checked={shellEnabled} onCheckedChange={() => handleToggleShell()} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Sidebar Navigation</span>
                    <Switch
                      checked={doc.chrome.showNav}
                      onCheckedChange={(v) => commit((c) => updateChrome(c, { showNav: Boolean(v) }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Top Header</span>
                    <Switch
                      checked={doc.chrome.showHeader}
                      onCheckedChange={(v) => commit((c) => updateChrome(c, { showHeader: Boolean(v) }))}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2 px-2.5 pt-1 pb-3">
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
                            const previewSpan =
                              primaryBentoGrid && entry.role === "block"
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

      {/* Unified Right Workspace Column: single continuous header spanning Main Canvas + Inspector */}
      <div className="studio-builder-workspace @container">
        <header
          className="studio-builder-header"
          style={
            {
              "--builder-inspector-offset": inspectorOpen
                ? "var(--ui-shell-builder-inspector-width, 280px)"
                : "0px",
            } as CSSProperties
          }
        >
          {/* Left Group: optional hidden-sidebar trigger, Elements Panel toggle, and Project Selector */}
          <div className="relative z-10 flex min-w-0 items-center gap-1.5">
            {sidebarHidden ? (
              <>
                <a
                  href="#/"
                  aria-label="n_h home"
                  className="inline-flex shrink-0 items-center text-foreground transition-opacity hover:opacity-80"
                >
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
              onClick={() => setLeftOpen((o) => !o)}
              aria-label={leftOpen ? "Close elements panel" : "Open elements panel"}
              aria-pressed={leftOpen}
              data-active={leftOpen ? "true" : undefined}
              data-builder-left-toggle=""
              title={leftOpen ? "Close elements panel" : "Open elements panel"}
              className="studio-icon-button shrink-0"
            >
              {leftOpen ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}
            </button>

            <Popover.Root open={projectMenuOpen} onOpenChange={setProjectMenuOpen}>
              <Popover.Trigger
                type="button"
                aria-label="Project and starter menu"
                data-builder-project-trigger=""
                className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] text-foreground hover:bg-[var(--ui-control-hover-bg)] data-[popup-open]:bg-[var(--ui-control-active-bg)] inline-flex h-8 w-[184px] max-w-full min-w-0 cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 text-left text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <Folder className="text-muted-foreground size-3.5 shrink-0" />
                <span className="truncate">{activeProjectTitle}</span>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Positioner side="bottom" align="start" sideOffset={8} className="isolate z-[80]">
                  <Popover.Popup
                    aria-label="Projects and starters menu"
                    className="border-border bg-[var(--popover)] text-popover-foreground w-68 rounded-[var(--ui-radius-panel)] border p-1.5 shadow-[var(--shadow-md)] backdrop-blur-xl outline-none"
                  >
                    <button
                      type="button"
                      onClick={() => void handleCreateBlankProject()}
                      className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium transition-colors"
                    >
                      <Plus className="text-muted-foreground size-3.5 shrink-0" />
                      New Blank Project
                    </button>
                    {activeProject ? (
                      <button
                        type="button"
                        onClick={() => void handleDuplicateActiveProject()}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium transition-colors"
                      >
                        <Copy className="text-muted-foreground size-3.5 shrink-0" />
                        Duplicate Current
                      </button>
                    ) : null}

                    {savedProjects.length > 0 ? (
                      <>
                        <div className="bg-border my-1.5 h-px" />
                        <div className="text-muted-foreground px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase">
                          Projects
                        </div>
                        <div className="flex max-h-36 flex-col gap-0.5 overflow-y-auto">
                          {savedProjects.map((proj) => {
                            const isCurrent = proj.id === activeProject?.id && !activeAgentBuildId
                            return (
                              <div
                                key={proj.id}
                                className={
                                  "group flex items-center justify-between gap-1 rounded-[var(--ui-radius-control)] px-2 py-1 text-xs transition-colors " +
                                  (isCurrent
                                    ? "bg-[var(--ui-control-active-bg)] text-foreground font-medium"
                                    : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")
                                }
                              >
                                <button
                                  type="button"
                                  onClick={() => void handleOpenSavedProject(proj)}
                                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 truncate text-left"
                                >
                                  <span className="truncate">{proj.title}</span>
                                  {isCurrent ? <Check className="text-primary size-3 shrink-0" /> : null}
                                </button>
                                {savedProjects.length > 1 ? (
                                  <button
                                    type="button"
                                    aria-label={`Delete ${proj.title}`}
                                    onClick={() => void handleDeleteSavedProject(proj.id)}
                                    className="text-muted-foreground hover:text-destructive opacity-0 transition-opacity group-hover:opacity-100"
                                  >
                                    <Trash2 className="size-3" />
                                  </button>
                                ) : null}
                              </div>
                            )
                          })}
                        </div>
                      </>
                    ) : null}

                    <div className="bg-border my-1.5 h-px" />
                    <div className="text-muted-foreground px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase">
                      Starters
                    </div>
                    <div className="flex max-h-44 flex-col gap-0.5 overflow-y-auto">
                      {agentBuilds.map((b) => (
                        <button
                          key={`agent:${b.id}`}
                          type="button"
                          onClick={() => {
                            handlePresetChange(`agent:${b.id}`)
                            setProjectMenuOpen(false)
                          }}
                          className="text-foreground/85 hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors"
                        >
                          <span className="truncate">{b.title}</span>
                          <Badge variant="outline" className="text-[9px]">Agent</Badge>
                        </button>
                      ))}
                      {BUILDER_PRESETS.map((p) => {
                        const isCurrent = doc.id === p.id && !activeAgentBuildId
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              handlePresetChange(p.id)
                              setProjectMenuOpen(false)
                            }}
                            className={
                              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors " +
                              (isCurrent
                                ? "bg-[var(--ui-control-active-bg)] text-foreground font-medium"
                                : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")
                            }
                          >
                            <span className="truncate">{p.title}</span>
                            {isCurrent ? <Check className="text-primary size-3.5 shrink-0" /> : null}
                          </button>
                        )
                      })}
                    </div>

                    <div className="bg-border my-1.5 h-px" />
                    <div className="flex items-center gap-1.5 p-0.5">
                      <button
                        type="button"
                        aria-label="Import JSON"
                        title="Import JSON"
                        onClick={() => projectFileRef.current?.click()}
                        className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] flex h-8 flex-1 cursor-pointer items-center justify-center rounded-[var(--ui-radius-control)] border transition-colors"
                      >
                        <Upload className="size-3.5 shrink-0" />
                      </button>
                      <button
                        type="button"
                        aria-label="Export backup"
                        title="Export backup"
                        onClick={() => void handleExportAllProjects()}
                        className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] flex h-8 flex-1 cursor-pointer items-center justify-center rounded-[var(--ui-radius-control)] border transition-colors"
                      >
                        <Download className="size-3.5 shrink-0" />
                      </button>
                      <input
                        ref={projectFileRef}
                        type="file"
                        accept="application/json,.json"
                        className="sr-only"
                        onChange={(e) => void handleImportProjectsFile(e)}
                      />
                    </div>
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>
          </div>

          {/* Center Anchor: ONLY the Screen Size group defines the horizontal center over the Main Canvas;
              flanking groups (Page/Play + Flow tools) anchor directly OFF its edge. */}
          <div className="studio-builder-header-center" data-builder-header-center="">
            <div className="pointer-events-auto relative flex items-center gap-2">
              <div
                className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] inline-flex h-8 shrink-0 items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5"
                role="group"
                aria-label="Viewport size"
                data-builder-viewport-group=""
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
                      onClick={() => handleViewportSelect(bp)}
                      className={
                        "inline-flex size-7 shrink-0 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] transition-colors " +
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

              {/* Right-flanking mode controls placed OFF the right edge of the centered sizing group */}
              <div
                data-builder-flank="right"
                className="absolute left-[calc(100%+8px)] flex shrink-0 items-center gap-1.5 whitespace-nowrap"
              >
                <div
                  className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] inline-flex h-8 shrink-0 items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5"
                  role="group"
                  aria-label="Canvas mode"
                  data-builder-view-group=""
                >
                  <button
                    type="button"
                    title="Page"
                    aria-label="Page view"
                    aria-pressed={viewMode === "page"}
                    onClick={() => setViewMode("page")}
                    className={
                      "inline-flex size-7 shrink-0 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] transition-colors " +
                      (viewMode === "page"
                        ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                        : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                    }
                  >
                    <File className="size-3.5 shrink-0" />
                  </button>
                  <button
                    type="button"
                    title="Play"
                    aria-label="Play flow"
                    aria-pressed={viewMode === "flow"}
                    onClick={() => setViewMode("flow")}
                    className={
                      "inline-flex size-7 shrink-0 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] transition-colors " +
                      (viewMode === "flow"
                        ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                        : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                    }
                  >
                    <Play className="size-3.5 shrink-0" />
                  </button>
                </div>

                {viewMode === "flow" ? (
                  <div
                    className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] inline-flex h-8 shrink-0 items-center justify-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5"
                    role="group"
                    aria-label="Flow canvas tools"
                    data-builder-flow-tools=""
                  >
                    <button
                      type="button"
                      title="Select tool (V)"
                      aria-label="Select tool"
                      aria-pressed={tool === "select"}
                      onClick={() => setTool("select")}
                      className={
                        "inline-flex size-7 shrink-0 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] transition-colors " +
                        (tool === "select"
                          ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                          : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                      }
                    >
                      <MousePointer2 className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Hand pan tool (H or Space)"
                      aria-label="Hand pan tool"
                      aria-pressed={tool === "hand"}
                      onClick={() => setTool("hand")}
                      className={
                        "inline-flex size-7 shrink-0 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] transition-colors " +
                        (tool === "hand"
                          ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                          : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                      }
                    >
                      <Hand className="size-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Right Group: ALL action icons (Tidy, History, Exports, Inspector toggle, Search, Theme, Workbench)
              stay unified at the far right above Canvas + Inspector */}
          <div className="relative z-10 flex shrink-0 items-center gap-1.5">
              {/* Tidy & Alignment Split Button Group */}
              <div
                role="group"
                aria-label="Layout tidy actions"
                className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] hidden h-8 shrink-0 items-center divide-x divide-[var(--ui-divider)] overflow-hidden rounded-[var(--ui-radius-control)] border @[920px]:inline-flex"
              >
              <button
                type="button"
                onClick={() => {
                  commit((cur) => tidyScreen(cur, activeScreen.id))
                  flashToast("Tidied screen layout")
                }}
                aria-label="Tidy layout"
                title="Tidy layout"
                className="text-foreground hover:bg-[var(--ui-control-hover-bg)] inline-flex h-full cursor-pointer items-center justify-center px-2.5 text-xs font-medium transition-colors"
              >
                <Grid2x2Check className="size-3.5 shrink-0" />
              </button>
              <Popover.Root open={tidyMenuOpen} onOpenChange={setTidyMenuOpen}>
                <Popover.Trigger
                  type="button"
                  aria-label="More tidy and alignment actions"
                  className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex h-full w-6.5 cursor-pointer items-center justify-center transition-colors"
                >
                  <MoreHorizontal className="size-3.5" />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="bottom" align="end" sideOffset={6} className="isolate z-[80]">
                    <Popover.Popup
                      aria-label="Tidy and alignment menu"
                      className="border-border bg-[var(--popover)] text-popover-foreground w-52 rounded-[var(--ui-radius-panel)] border p-1 shadow-[var(--shadow-md)] outline-none"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          commit((cur) => tidyScreen(cur, activeScreen.id))
                          flashToast("Tidied screen layout")
                          setTidyMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <Grid2x2Check className="text-muted-foreground size-3.5" />
                        Tidy Layout
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleShuffle()
                          setTidyMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <Shuffle className="text-muted-foreground size-3.5" />
                        Shuffle Layout
                      </button>
                      <div className="bg-border my-1 h-px" />
                      <button
                        type="button"
                        onClick={() => { handleAlign("top"); setTidyMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <AlignStartHorizontal className="text-muted-foreground size-3.5" />
                        Align Top
                      </button>
                      <button
                        type="button"
                        onClick={() => { handleAlign("bottom"); setTidyMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <AlignEndHorizontal className="text-muted-foreground size-3.5" />
                        Align Bottom
                      </button>
                      <button
                        type="button"
                        onClick={() => { handleAlign("left"); setTidyMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <AlignStartVertical className="text-muted-foreground size-3.5" />
                        Align Left
                      </button>
                      <button
                        type="button"
                        onClick={() => { handleAlign("right"); setTidyMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <AlignEndVertical className="text-muted-foreground size-3.5" />
                        Align Right
                      </button>
                      <button
                        type="button"
                        onClick={() => { handleAlign("center"); setTidyMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <AlignCenterVertical className="text-muted-foreground size-3.5" />
                        Center Horizontally
                      </button>
                      <div className="bg-border my-1 h-px" />
                      <button
                        type="button"
                        onClick={() => { handleCompactGrid(); setTidyMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <LayoutGrid className="text-muted-foreground size-3.5" />
                        Compact Grid
                      </button>
                      <button
                        type="button"
                        onClick={() => { handleArrangeFlowFrames(); setTidyMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <AlignHorizontalDistributeCenter className="text-muted-foreground size-3.5" />
                        Distribute Flow Frames
                      </button>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            </div>

            {/* Undo / History Split Button Group */}
            <div
              role="group"
              aria-label="History actions"
              className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] inline-flex h-8 shrink-0 items-center divide-x divide-[var(--ui-divider)] overflow-hidden rounded-[var(--ui-radius-control)] border"
            >
              <button
                type="button"
                onClick={() => setHistory((h) => undoHistory(h))}
                disabled={!canUndo(history)}
                aria-label="Undo"
                title="Undo"
                className="text-foreground hover:bg-[var(--ui-control-hover-bg)] inline-flex h-full cursor-pointer items-center justify-center px-2.5 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-35"
              >
                <Undo2 className="size-3.5 shrink-0" />
              </button>
              <Popover.Root open={undoMenuOpen} onOpenChange={setUndoMenuOpen}>
                <Popover.Trigger
                  type="button"
                  aria-label="More history actions"
                  className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex h-full w-6.5 cursor-pointer items-center justify-center transition-colors"
                >
                  <MoreHorizontal className="size-3.5" />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="bottom" align="end" sideOffset={6} className="isolate z-[80]">
                    <Popover.Popup
                      aria-label="History menu"
                      className="border-border bg-[var(--popover)] text-popover-foreground w-44 rounded-[var(--ui-radius-panel)] border p-1 shadow-[var(--shadow-md)] outline-none"
                    >
                      <button
                        type="button"
                        disabled={!canUndo(history)}
                        onClick={() => { setHistory((h) => undoHistory(h)); setUndoMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium disabled:pointer-events-none disabled:opacity-40"
                      >
                        <Undo2 className="text-muted-foreground size-3.5" />
                        Undo
                      </button>
                      <button
                        type="button"
                        disabled={!canRedo(history)}
                        onClick={() => { setHistory((h) => redoHistory(h)); setUndoMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium disabled:pointer-events-none disabled:opacity-40"
                      >
                        <Redo2 className="text-muted-foreground size-3.5" />
                        Redo
                      </button>
                      <div className="bg-border my-1 h-px" />
                      <button
                        type="button"
                        onClick={() => { handleReset(); setUndoMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <RotateCcw className="text-muted-foreground size-3.5" />
                        Reset Starter
                      </button>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            </div>

            {/* Export / Share / Copy Split Button Group */}
            <div
              role="group"
              aria-label="Export and share actions"
              className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] inline-flex h-8 shrink-0 items-center divide-x divide-[var(--ui-divider)] overflow-hidden rounded-[var(--ui-radius-control)] border"
            >
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                aria-label="Export"
                title="Export code & manifest"
                className="text-foreground hover:bg-[var(--ui-control-hover-bg)] inline-flex h-full cursor-pointer items-center justify-center px-2.5 text-xs font-medium transition-colors"
              >
                <Share className="size-3.5 shrink-0" />
              </button>
              <Popover.Root open={exportMenuOpen} onOpenChange={setExportMenuOpen}>
                <Popover.Trigger
                  type="button"
                  aria-label="More export and share actions"
                  className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex h-full w-6.5 cursor-pointer items-center justify-center transition-colors"
                >
                  <MoreHorizontal className="size-3.5" />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="bottom" align="end" sideOffset={6} className="isolate z-[80]">
                    <Popover.Popup
                      aria-label="Export and share menu"
                      className="border-border bg-[var(--popover)] text-popover-foreground min-w-[148px] rounded-[var(--ui-radius-panel)] border p-1 shadow-[var(--shadow-md)] backdrop-blur-xl outline-none"
                    >
                      <button
                        type="button"
                        onClick={() => { setExportOpen(true); setExportMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium whitespace-nowrap"
                      >
                        <Code2 className="text-muted-foreground size-3.5 shrink-0" />
                        Export Code
                      </button>
                      <button
                        type="button"
                        onClick={() => { void handleCopyShareLink(); setExportMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium whitespace-nowrap"
                      >
                        {shareCopied ? <Check className="text-primary size-3.5 shrink-0" /> : <Link2 className="text-muted-foreground size-3.5 shrink-0" />}
                        Copy Link
                      </button>
                      <button
                        type="button"
                        onClick={() => { void handleCopyJson(); setExportMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium whitespace-nowrap"
                      >
                        <Copy className="text-muted-foreground size-3.5 shrink-0" />
                        Copy JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => { void handleCopySummaryMarkdown(); setExportMenuOpen(false) }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium whitespace-nowrap"
                      >
                        <FileText className="text-muted-foreground size-3.5 shrink-0" />
                        Copy MD
                      </button>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            </div>

              <span className="bg-[var(--ui-divider)] mx-0.5 h-4 w-px shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setInspectorOpen((o) => !o)}
                aria-label={inspectorOpen ? "Close inspector panel" : "Open inspector panel"}
                aria-pressed={inspectorOpen}
                data-active={inspectorOpen ? "true" : undefined}
                data-builder-inspector-toggle=""
                title={inspectorOpen ? "Close inspector panel" : "Open inspector panel"}
                className="studio-icon-button"
              >
                {inspectorOpen ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}
              </button>

              {showCommandTrigger && onOpenCommand ? (
                <button
                  type="button"
                  onClick={onOpenCommand}
                  aria-label="Open command search"
                  data-global-command-trigger=""
                  title="Search Studio (⌘K)"
                  className="studio-icon-button"
                >
                  <Search className="size-4 shrink-0" />
                </button>
              ) : null}

              {showShellToggles ? (
                <>
                  <span className="bg-[var(--ui-divider)] mx-0.5 h-4 w-px shrink-0" aria-hidden="true" />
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
                    title="Open workbench"
                    className="studio-icon-button"
                  >
                    <Palette className="size-4" />
                  </button>
                </>
              ) : null}
          </div>
        </header>

        {/* Body row below unified header: Main Canvas shifts cleanly when Inspector opens */}
        <div className="studio-builder-body">
          <div className="studio-builder-main @container">

        {/* CENTER WORKSPACE: Page Mode (Polished Studio Canvas) OR Flow Mode (Multi-Screen Spatial Board) */}
        {viewMode === "page" ? (
          <DroppablePageCanvas
            screenId={activeScreen.id}
            scrollRef={canvasScrollRef}
            onClearSelection={() => setSelection(null)}
          >
            {(() => {
              const showAppChrome = shellEnabled
              const shellVariant: ShellVariant = activeShellVariant
              const isInset = showAppChrome && shellVariant === "inset"
              const isDualRail = showAppChrome && shellVariant === "dual-rail"
              const isTopNav = showAppChrome && shellVariant === "top-nav"
              const isHybrid = showAppChrome && shellVariant === "hybrid"
              const isWorkstation = showAppChrome && shellVariant === "workstation"
              const isMinimal = showAppChrome && shellVariant === "minimal"
              const showLeftNav = showAppChrome && doc.chrome.showNav && breakpoint !== "sm" && !isTopNav && !isMinimal

              return (
                <div
                  data-builder-stage=""
                  data-app-shell-variant={showAppChrome ? shellVariant : "none"}
                  style={{ width: VIEWPORT_WIDTHS[breakpoint], maxWidth: "100%" }}
                  className={
                    "border-[var(--ui-divider)] relative mx-auto flex min-h-[600px] flex-col overflow-hidden rounded-[var(--ui-radius-shell)] border shadow-sm transition-[width] duration-200 " +
                    (isInset ? "bg-[var(--ui-rail,var(--muted)/40)]" : "bg-background")
                  }
                >
                  <BackdropLayer backdrop={activeScreen.backdrop} />

                  {/* Legacy / App Shell Top Header */}
                  {showAppChrome && (doc.chrome.showHeader || isTopNav || isHybrid || isWorkstation) ? (
                    <div className="border-[var(--ui-divider)] bg-card/80 relative z-10 flex items-center justify-between gap-3 border-b px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <span className="text-body-semibold">{doc.chrome.brandTitle || doc.name}</span>
                        {isTopNav || isHybrid ? (
                          <nav className="hidden items-center gap-1 sm:flex" aria-label="Top app navigation">
                            {doc.screens.map((s) => (
                              <button
                                key={s.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setActiveScreenId(s.id)
                                  setSelection(null)
                                }}
                                className={
                                  "rounded-[var(--ui-radius-control)] px-2 py-1 text-xs transition-colors " +
                                  (s.id === activeScreen.id
                                    ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                                    : "text-muted-foreground hover:text-foreground")
                                }
                              >
                                {s.title}
                              </button>
                            ))}
                          </nav>
                        ) : (
                          <Badge variant="outline" className="text-[10px]">
                            {activeScreen.title}
                          </Badge>
                        )}
                      </div>
                      <span className="text-muted-foreground font-mono text-[11px]">
                        {doc.app.baseRoute}
                        {activeScreen.route === "/" ? "" : activeScreen.route}
                      </span>
                    </div>
                  ) : null}

                  <div className="relative z-10 flex min-h-0 flex-1">
                    {/* Docked Navigation Rail (directly clickable & editable!) */}
                    {navRails.map((rail) => (
                      <div
                        key={rail.id}
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelection({ kind: "node", nodeId: rail.id })
                        }}
                        className={
                          "relative shrink-0 cursor-pointer " +
                          (selectedNodeId === rail.id ? "ring-2 ring-primary ring-inset" : "hover:ring-1 hover:ring-primary/40 hover:ring-inset")
                        }
                      >
                        <BlockRenderer blockType={rail.blockType} props={rail.props} nodeId={rail.id} />
                      </div>
                    ))}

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
                            onClick={(e) => {
                              e.stopPropagation()
                              setActiveScreenId(s.id)
                              setSelection(null)
                            }}
                            className={
                              "flex size-7 items-center justify-center rounded-[var(--ui-radius-control)] font-mono text-[10px] " +
                              (s.id === activeScreen.id
                                ? "bg-[var(--ui-control-active-bg)] text-primary font-semibold"
                                : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)]")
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
                            onClick={(e) => {
                              e.stopPropagation()
                              setActiveScreenId(s.id)
                              setSelection(null)
                            }}
                            className={
                              "rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors " +
                              (s.id === activeScreen.id
                                ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                                : "hover:bg-sidebar-accent/50")
                            }
                          >
                            {s.title}
                          </button>
                        ))}
                      </nav>
                    ) : null}

                    <div className="flex min-w-0 flex-1 flex-col">
                      {/* Docked Top App Bar(s) */}
                      {topBars.map((bar) => (
                        <div
                          key={bar.id}
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelection({ kind: "node", nodeId: bar.id })
                          }}
                          className={
                            "relative cursor-pointer " +
                            (selectedNodeId === bar.id ? "ring-2 ring-primary ring-inset" : "hover:ring-1 hover:ring-primary/40 hover:ring-inset")
                          }
                        >
                          <BlockRenderer blockType={bar.blockType} props={bar.props} nodeId={bar.id} />
                        </div>
                      ))}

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
                          {bodyIds.length === 1 && primaryBentoGrid ? (
                            renderBentoGrid(primaryBentoGrid)
                          ) : (
                            <div className="flex flex-col gap-5">
                              {bodyIds.map((rootId) => {
                                const node = doc.nodes[rootId]
                                if (!node) return null
                                if (node.kind === "bento-grid") {
                                  return <div key={rootId}>{renderBentoGrid(node)}</div>
                                }
                                return (
                                  <NodeView
                                    key={rootId}
                                    nodeId={rootId}
                                    ctx={{
                                      doc,
                                      breakpoint,
                                      selectedNodeId,
                                      activeDrag,
                                      activeDropIntent,
                                      onSelectNode: (id) => setSelection({ kind: "node", nodeId: id }),
                                      onDuplicateNode: (id) => {
                                        commit((c) => {
                                          const res = duplicateNode(c, id)
                                          if (res.newId) setSelection({ kind: "node", nodeId: res.newId })
                                          return res.doc
                                        })
                                      },
                                      onDeleteNode: (id) => {
                                        commit((c) => removeNode(c, id))
                                        if (selectedNodeId === id) setSelection(null)
                                      },
                                      onResizeTile: (tileId, patch) =>
                                        commit((c) => resizeBentoTile(c, tileId, breakpoint, patch)),
                                    }}
                                  />
                                )
                              })}

                              {!primaryBentoGrid ? (
                                <DroppableNextGhost
                                  dropId={`drop:ghost:screen:${activeScreen.id}`}
                                  isEmpty={bodyIds.length === 0}
                                  previewEntry={hoveredEntry}
                                  activeDrag={activeDrag}
                                  onClick={focusElementsPanel}
                                  labelFallback="Next section or control places here"
                                />
                              ) : null}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Docked Floating Toolbar */}
                      {floatingToolbars.length > 0 ? (
                        <div className="flex justify-center pb-4">
                          {floatingToolbars.map((tb) => (
                            <div
                              key={tb.id}
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelection({ kind: "node", nodeId: tb.id })
                              }}
                              className={
                                "cursor-pointer rounded-full " +
                                (selectedNodeId === tb.id ? "ring-2 ring-primary ring-offset-2" : "")
                              }
                            >
                              <BlockRenderer blockType={tb.blockType} props={tb.props} nodeId={tb.id} />
                            </div>
                          ))}
                        </div>
                      ) : null}

                      {/* Docked Bottom Navigation */}
                      {bottomNavs.map((bn) => (
                        <div
                          key={bn.id}
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelection({ kind: "node", nodeId: bn.id })
                          }}
                          className={
                            "relative cursor-pointer " +
                            (selectedNodeId === bn.id ? "ring-2 ring-primary ring-inset" : "hover:ring-1 hover:ring-primary/40 hover:ring-inset")
                          }
                        >
                          <BlockRenderer blockType={bn.blockType} props={bn.props} nodeId={bn.id} />
                        </div>
                      ))}
                    </div>

                    {isHybrid && breakpoint === "lg" ? (
                      <aside className="border-[var(--ui-divider)] bg-[var(--ui-panel,var(--card))] flex w-44 shrink-0 flex-col gap-2 border-l p-3 text-[11px]">
                        <span className="workbench-label text-[10px] text-muted-foreground">Context</span>
                        <div className="border-[var(--ui-divider)] text-muted-foreground rounded-[var(--ui-radius-control)] border border-dashed p-2.5">
                          Hybrid shell right context drawer
                        </div>
                      </aside>
                    ) : null}
                  </div>

                  {isWorkstation ? (
                    <footer className="border-[var(--ui-divider)] bg-[var(--ui-panel,var(--card))] text-muted-foreground relative z-10 flex h-6 shrink-0 items-center justify-between border-t px-3 font-mono text-[10px]">
                      <span>
                        {doc.chrome.brandTitle || doc.name} · {activeScreen.title}
                      </span>
                      <span>
                        {doc.app.baseRoute}
                        {activeScreen.route === "/" ? "" : activeScreen.route}
                      </span>
                    </footer>
                  ) : null}
                </div>
              )
            })()}
          </DroppablePageCanvas>
        ) : (
          /* FLOW VIEW: Spatial Multi-Screen Canvas + Companion Overlays + Cubic Bezier Flow Curves */
          <div
            ref={flowViewportRef}
            data-builder-flow-canvas=""
            onPointerDown={(e) => {
              if (e.button === 1 || effectivePan) {
                e.preventDefault()
                startPan(e)
                return
              }
              if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.canvasBg === "true") {
                setSelection(null)
                setSelectedLinkId(null)
              }
            }}
            className={
              "relative min-w-0 flex-1 overflow-hidden select-none " +
              (effectivePan ? "cursor-grab active:cursor-grabbing" : "cursor-default")
            }
            style={{
              backgroundImage: "radial-gradient(color-mix(in oklch, var(--foreground) 12%, transparent) 1px, transparent 1px)",
              backgroundSize: `${Math.max(12, 20 * view.z)}px ${Math.max(12, 20 * view.z)}px`,
              backgroundPosition: `${view.x}px ${view.y}px`,
            }}
          >
            <div
              ref={flowStageRef}
              data-canvas-bg="true"
              style={{
                transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})`,
                transformOrigin: "0 0",
              }}
              className="absolute top-0 left-0 will-change-transform"
            >
              {doc.screens.map((screen) => {
                const pos = screenPositions.get(screen.id) ?? { x: 0, y: 0 }
                const device = screen.device ?? "tablet"
                const dims = DEVICE_FRAME_DIMENSIONS[device]
                const isScreenSelected = selection?.kind === "screen" && selection.screenId === screen.id

                return (
                  <div
                    key={screen.id}
                    style={{ left: pos.x, top: pos.y, width: dims.width }}
                    className="absolute flex flex-col gap-2"
                  >
                    <div
                      onPointerDown={(e) => {
                        if (effectivePan) return
                        setActiveScreenId(screen.id)
                        setSelection({ kind: "screen", screenId: screen.id })
                        startFrameDrag(e, "screen", screen.id, pos)
                      }}
                      className="flex cursor-grab items-center justify-between gap-2 px-1 active:cursor-grabbing"
                    >
                      <div className="flex items-center gap-1.5">
                        <div
                          onPointerDown={(e) => e.stopPropagation()}
                          className="border-[var(--ui-divider)] bg-[var(--ui-panel)] flex items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5 shadow-xs"
                        >
                          {(
                            [
                              { id: "phone", icon: Smartphone, label: "Phone" },
                              { id: "tablet", icon: Tablet, label: "Tablet" },
                              { id: "desktop", icon: Laptop, label: "Desktop" },
                            ] as const
                          ).map(({ id, icon: Icon, label }) => (
                            <button
                              key={id}
                              type="button"
                              title={label}
                              onClick={() => commit((cur) => updateScreen(cur, screen.id, { device: id }))}
                              className={
                                "inline-flex size-6 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] transition-colors " +
                                (device === id
                                  ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                                  : "text-muted-foreground hover:text-foreground")
                              }
                            >
                              <Icon className="size-3" />
                            </button>
                          ))}
                        </div>
                        <span className="text-foreground text-xs font-semibold">{screen.title}</span>
                      </div>

                      {doc.screens.length > 1 ? (
                        <button
                          type="button"
                          title="Delete screen"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => {
                            if (isScreenSelected) setSelection(null)
                            commit((cur) => removeScreen(cur, screen.id))
                          }}
                          className="text-muted-foreground hover:text-destructive inline-flex size-6 items-center justify-center rounded-[var(--ui-radius-control)]"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      ) : null}
                    </div>

                    <div
                      data-flow-target={`screen:${screen.id}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        setActiveScreenId(screen.id)
                        setSelection({ kind: "screen", screenId: screen.id })
                        setSelectedLinkId(null)
                      }}
                      style={{ minHeight: dims.minHeight }}
                      className={
                        "bg-background relative flex flex-col overflow-hidden rounded-[var(--ui-radius-shell)] border-2 shadow-[var(--shadow-lg)] transition-all " +
                        (isScreenSelected
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-[var(--ui-divider)] hover:border-primary/40")
                      }
                    >
                      <ScreenSurface
                        screen={screen}
                        ctx={{
                          doc,
                          breakpoint: dims.breakpoint,
                          selectedNodeId,
                          activeDrag,
                          activeDropIntent,
                          onSelectNode: (nodeId) => {
                            setActiveScreenId(screen.id)
                            setSelection({ kind: "node", nodeId })
                            setSelectedLinkId(null)
                            setInspectorOpen(true)
                          },
                          onDuplicateNode: (nodeId) => {
                            commit((cur) => {
                              const res = duplicateNode(cur, nodeId)
                              if (res.newId) setSelection({ kind: "node", nodeId: res.newId })
                              return res.doc
                            })
                          },
                          onDeleteNode: (nodeId) => {
                            setSelection(null)
                            commit((cur) => removeNode(cur, nodeId))
                          },
                          onResizeTile: (tileId, patch) =>
                            commit((cur) => resizeBentoTile(cur, tileId, dims.breakpoint, patch)),
                        }}
                      />
                    </div>
                  </div>
                )
              })}

              {doc.overlays.map((overlay) => {
                const pos = overlayPositions.get(overlay.id) ?? { x: 1400, y: 40 }
                const isOverlaySelected = selection?.kind === "overlay" && selection.overlayId === overlay.id
                return (
                  <div
                    key={overlay.id}
                    style={{ left: pos.x, top: pos.y, width: 340 }}
                    className="absolute flex flex-col gap-2"
                  >
                    <div
                      onPointerDown={(e) => {
                        if (effectivePan) return
                        setSelection({ kind: "overlay", overlayId: overlay.id })
                        startFrameDrag(e, "overlay", overlay.id, pos)
                      }}
                      className="flex cursor-grab items-center justify-between gap-2 px-1 active:cursor-grabbing"
                    >
                      <div className="flex items-center gap-1.5">
                        <Badge variant="secondary" className="text-[10px] uppercase">
                          {overlay.kind}
                        </Badge>
                        <span className="text-foreground text-xs font-semibold">{overlay.title}</span>
                      </div>
                      <button
                        type="button"
                        title="Delete overlay"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => {
                          if (isOverlaySelected) setSelection(null)
                          commit((cur) => removeOverlay(cur, overlay.id))
                        }}
                        className="text-muted-foreground hover:text-destructive inline-flex size-6 items-center justify-center rounded-[var(--ui-radius-control)]"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>

                    <div
                      data-flow-target={`overlay:${overlay.id}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelection({ kind: "overlay", overlayId: overlay.id })
                        setSelectedLinkId(null)
                      }}
                      className={
                        "rounded-[var(--ui-radius-panel)] transition-all " +
                        (isOverlaySelected ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "")
                      }
                    >
                      <OverlaySurface
                        overlay={overlay}
                        ctx={{
                          doc,
                          breakpoint: "sm",
                          selectedNodeId,
                          activeDrag,
                          activeDropIntent,
                          onSelectNode: (nodeId) => {
                            setSelection({ kind: "node", nodeId })
                            setSelectedLinkId(null)
                            setInspectorOpen(true)
                          },
                          onDuplicateNode: (nodeId) => {
                            commit((cur) => {
                              const res = duplicateNode(cur, nodeId)
                              if (res.newId) setSelection({ kind: "node", nodeId: res.newId })
                              return res.doc
                            })
                          },
                          onDeleteNode: (nodeId) => {
                            setSelection(null)
                            commit((cur) => removeNode(cur, nodeId))
                          },
                        }}
                      />
                    </div>
                  </div>
                )
              })}

              <FlowArrows
                stageRef={flowStageRef}
                doc={doc}
                zoom={view.z}
                visible={showFlows}
                selectedLinkId={selectedLinkId}
                onSelectLink={setSelectedLinkId}
                onChangeTransition={(nodeId, slot, transition: ScreenTransition) => {
                  commit((cur) => {
                    const n = cur.nodes[nodeId]
                    if (!n || (n.kind !== "widget" && n.kind !== "marketing")) return cur
                    const existing = n.actions?.[slot]
                    if (!existing || (existing.kind !== "navigate" && existing.kind !== "open-overlay")) return cur
                    return setNodeAction(cur, nodeId, slot, { ...existing, transition })
                  })
                }}
                onRemoveLink={(nodeId, slot) => commit((cur) => setNodeAction(cur, nodeId, slot, undefined))}
              />
            </div>

            {/* Studio-styled Flow Canvas Bottom Controls */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute right-4 bottom-4 z-30 flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={handleAddScreen}
                aria-label="Add page"
                title="Add page"
                className="border-[var(--ui-divider)] bg-[var(--ui-panel)] text-foreground hover:bg-[var(--ui-control-hover-bg)] flex size-8 items-center justify-center rounded-[var(--ui-radius-control)] border shadow-[var(--shadow-md)]"
              >
                <File className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={handleAddOverlay}
                aria-label="Add overlay"
                title="Add overlay"
                className="border-[var(--ui-divider)] bg-[var(--ui-panel)] text-foreground hover:bg-[var(--ui-control-hover-bg)] flex size-8 items-center justify-center rounded-[var(--ui-radius-control)] border shadow-[var(--shadow-md)]"
              >
                <Layers className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowFlows((v) => !v)}
                aria-label="Toggle flow arrows"
                title="Toggle flow arrows"
                aria-pressed={showFlows}
                className={
                  "border-[var(--ui-divider)] bg-[var(--ui-panel)] flex size-8 items-center justify-center rounded-[var(--ui-radius-control)] border shadow-[var(--shadow-md)] transition-colors " +
                  (showFlows ? "text-primary border-primary/50" : "text-muted-foreground hover:text-foreground")
                }
              >
                <GitBranch className="size-3.5" />
              </button>
              <div className="border-[var(--ui-divider)] bg-[var(--ui-panel)] flex h-8 items-center gap-0.5 rounded-[var(--ui-radius-control)] border px-1 shadow-[var(--shadow-md)]">
                <button
                  type="button"
                  title="Zoom out"
                  onClick={() => setView((v) => ({ ...v, z: Math.max(MIN_ZOOM, v.z / 1.15) }))}
                  className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex size-6 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)]"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="w-10 text-center font-mono text-[11px] font-medium tabular-nums">
                  {Math.round(view.z * 100)}%
                </span>
                <button
                  type="button"
                  title="Zoom in"
                  onClick={() => setView((v) => ({ ...v, z: Math.min(MAX_ZOOM, v.z * 1.15) }))}
                  className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex size-6 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)]"
                >
                  <Plus className="size-3.5" />
                </button>
                <button
                  type="button"
                  title="Fit all screens (0)"
                  onClick={fitFlowCanvas}
                  className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex size-6 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)]"
                >
                  <Maximize2 className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Contextual Inspector Panel opens cleanly below unified header, shifting Main Canvas */}
      </div>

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
            <div className="studio-builder-panel-body">
              <NodeInspector
                doc={doc}
                selection={selection}
                breakpoint={breakpoint}
                parentGrid={primaryBentoGrid}
                onUpdateScreen={(screenId, patch) => commit((cur) => updateScreen(cur, screenId, patch))}
                onDeleteScreen={(screenId) => {
                  setSelection(null)
                  commit((cur) => removeScreen(cur, screenId))
                }}
                onUpdateOverlay={(overlayId, patch) => commit((cur) => updateOverlay(cur, overlayId, patch))}
                onDeleteOverlay={(overlayId) => {
                  setSelection(null)
                  commit((cur) => removeOverlay(cur, overlayId))
                }}
                onUpdateContainer={(nodeId, updater) => commit((cur) => updateNode<ContainerNode>(cur, nodeId, updater))}
                onUpdateGrid={(gridId, patch) =>
                  commit((cur) => updateNode<BentoGridNode>(cur, gridId, (g) => ({ ...g, ...patch })), {
                    groupKey: `grid:${gridId}`,
                  })
                }
                onSetGridColumns={(gridId, cols) => commit((cur) => setBentoColumns(cur, gridId, cols))}
                onResizeTile={(tileId, patch) => commit((cur) => resizeBentoTile(cur, tileId, breakpoint, patch))}
                onChangeTileVariant={(tileId, variant) =>
                  commit((cur) => updateNode<BentoTileNode>(cur, tileId, (t) => ({ ...t, variant })))
                }
                onUpdateProps={(nodeId, patch, groupKey) =>
                  commit((cur) => updateNodeProps(cur, nodeId, patch), groupKey ? { groupKey } : undefined)
                }
                onSetAction={(nodeId, slot, action: ActionBinding | undefined) =>
                  commit((cur) => setNodeAction(cur, nodeId, slot, action))
                }
                onSetBackdrop={(target: BackdropTarget, backdrop: BackdropConfig | undefined) =>
                  commit((cur) => setBackdrop(cur, target, backdrop))
                }
                onAddBeside={(nodeId, side) => {
                  const sibling: WidgetNode = {
                    id: createNodeId("btn"),
                    kind: "widget",
                    label: "Action",
                    blockType: "ui-button",
                    props: { label: "Secondary", icon: "", variant: "secondary", size: "sm", fullWidth: false, pill: true },
                  }
                  commit((cur) => insertBesideNode(cur, nodeId, sibling, side, {}, { connected: true }))
                  setSelection({ kind: "node", nodeId: sibling.id })
                }}
                onWrapInCard={(nodeId) => {
                  let containerId: NodeId | null = null
                  commit((cur) => {
                    const res = wrapNodeInContainer(cur, nodeId, { surface: "panel", padding: "md", label: "Card" })
                    containerId = res.containerId
                    return res.doc
                  })
                  if (containerId) setSelection({ kind: "node", nodeId: containerId })
                }}
                onDuplicate={(nodeId) => {
                  commit((cur) => {
                    const res = duplicateNode(cur, nodeId)
                    if (res.newId) {
                      pendingScrollIdRef.current = res.newId
                      setSelection({ kind: "node", nodeId: res.newId })
                    }
                    return res.doc
                  })
                }}
                onDelete={(nodeId) => {
                  setSelection(null)
                  commit((cur) => removeNode(cur, nodeId))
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
      </div>

        {toastMsg ? (
          <div className="bg-[var(--ui-panel)] text-foreground border-[var(--ui-divider)] pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-[var(--ui-radius-control)] border px-3 py-1.5 text-xs font-medium shadow-[var(--shadow-md)]">
            {toastMsg}
          </div>
        ) : null}

      {/* Multi-Target Code & Manifest Exporter */}
      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        doc={liveDocForExport}
        screenId={activeScreen.id}
        dark={dark}
        onImportDocument={(imported) => {
          setHistory((h) => commitHistory(h, imported))
          setActiveScreenId(imported.screens[0]?.id ?? "screen-1")
          setSelection(null)
        }}
      />
    </div>
    <DragOverlay dropAnimation={null}>
      {activeDrag ? (
        <div className="border-primary/60 bg-[var(--ui-panel)]/95 text-foreground pointer-events-none flex items-center gap-2 rounded-[var(--ui-radius-control)] border px-3 py-2 text-xs font-medium shadow-[var(--shadow-lg)] backdrop-blur-sm">
          <GripVertical className="text-primary size-3.5 shrink-0" />
          <span className="truncate">{activeDragLabel ?? "Element"}</span>
          {gridProjection ? (
            <span className="bg-primary/12 text-primary rounded px-1.5 py-0.5 font-mono text-[10px]">
              C{gridProjection.colStart}·R{gridProjection.rowStart} ({gridProjection.colSpan}×{gridProjection.rowSpan})
            </span>
          ) : null}
        </div>
      ) : null}
    </DragOverlay>
    </DndContext>
  )
}
