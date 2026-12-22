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
  Code2,
  Copy,
  GripVertical,
  Laptop,
  Layers,
  Minus,
  Plus,
  Redo2,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Smartphone,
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"
import { Separator } from "@/registry/bases/base/ui/separator"
import { Switch } from "@/registry/bases/base/ui/switch"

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
  onResize: (patch: { colSpan?: number; rowSpan?: number }) => void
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

    const onMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY
      const nextCols = Math.max(1, Math.min(maxCols, startCols + Math.round(dx / Math.max(40, colWidth + gap))))
      const nextRows = Math.max(1, Math.min(4, startRows + Math.round(dy / Math.max(60, rowHeight + gap))))
      if (nextCols !== span.colSpan || nextRows !== span.rowSpan) {
        onResize({ colSpan: nextCols, rowSpan: nextRows })
      }
    }
    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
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
      {/* Floating tile chrome on hover / selection */}
      <div
        className={
          "bg-popover/95 text-popover-foreground border-border absolute -top-3 right-2 left-2 z-20 flex items-center justify-between gap-1 rounded-[var(--ui-radius-control)] border px-1.5 py-0.5 shadow-sm backdrop-blur-sm transition-opacity " +
          (selected ? "opacity-100" : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100")
        }
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Drag tile"
            className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="size-3.5" />
          </button>
          <span className="font-mono text-[10px] text-muted-foreground">
            {Math.min(maxCols, span.colSpan)}×{span.rowSpan}
          </span>
          <button
            type="button"
            aria-label="Narrow tile"
            disabled={span.colSpan <= 1}
            onClick={(e) => { e.stopPropagation(); onResize({ colSpan: span.colSpan - 1 }) }}
            className="hover:bg-muted rounded p-0.5 disabled:opacity-30"
          >
            <Minus className="size-3" />
          </button>
          <button
            type="button"
            aria-label="Widen tile"
            disabled={span.colSpan >= maxCols}
            onClick={(e) => { e.stopPropagation(); onResize({ colSpan: span.colSpan + 1 }) }}
            className="hover:bg-muted rounded p-0.5 disabled:opacity-30"
          >
            <Plus className="size-3" />
          </button>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            aria-label="Duplicate tile"
            onClick={(e) => { e.stopPropagation(); onDuplicate() }}
            className="text-muted-foreground hover:bg-muted hover:text-foreground rounded p-0.5"
          >
            <Copy className="size-3" />
          </button>
          <button
            type="button"
            aria-label="Delete tile"
            onClick={(e) => { e.stopPropagation(); onRemove() }}
            className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive rounded p-0.5"
          >
            <Trash2 className="size-3" />
          </button>
        </div>
      </div>

      <div className="h-full w-full">
        {child && (child.kind === "widget" || child.kind === "marketing") ? (
          <BlockRenderer blockType={child.blockType} props={child.props} />
        ) : (
          <div className="border-border bg-card flex h-full items-center justify-center rounded-[var(--ui-radius-panel)] border p-4 text-xs text-muted-foreground">
            Empty tile
          </div>
        )}
      </div>

      {/* Bottom-right interactive drag resize corner */}
      <button
        type="button"
        aria-label="Drag to resize tile"
        title="Drag corner to resize span"
        onPointerDown={startCornerResize}
        className={
          "border-primary/70 absolute right-1 bottom-1 z-20 size-3.5 cursor-nwse-resize rounded-br-[3px] border-r-2 border-b-2 transition-opacity " +
          (selected ? "opacity-90" : "opacity-0 group-hover:opacity-75")
        }
      />
    </div>
  )
}

function SortableSectionCard({
  nodeId,
  doc,
  selected,
  onSelect,
  onDuplicate,
  onRemove,
  children,
}: {
  nodeId: NodeId
  doc: StudioDocument
  selected: boolean
  onSelect: () => void
  onDuplicate: () => void
  onRemove: () => void
  children: React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: nodeId })
  const node = doc.nodes[nodeId]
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
      <div
        className={
          "bg-popover/95 text-popover-foreground border-border absolute -top-3 right-2 z-20 flex items-center gap-1 rounded-[var(--ui-radius-control)] border px-1.5 py-0.5 text-[10px] shadow-sm transition-opacity " +
          (selected ? "opacity-100" : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100")
        }
      >
        <button type="button" aria-label="Drag section" className="cursor-grab active:cursor-grabbing" {...attributes} {...listeners}>
          <GripVertical className="size-3.5" />
        </button>
        <span className="text-muted-foreground px-1">{node?.label ?? node?.kind}</span>
        <button type="button" aria-label="Duplicate section" onClick={(e) => { e.stopPropagation(); onDuplicate() }} className="hover:bg-muted rounded p-0.5">
          <Copy className="size-3" />
        </button>
        <button type="button" aria-label="Delete section" onClick={(e) => { e.stopPropagation(); onRemove() }} className="hover:text-destructive rounded p-0.5">
          <Trash2 className="size-3" />
        </button>
      </div>
      {children}
    </div>
  )
}

export function BuilderWorkspace({
  mode,
  activeTheme,
  dark,
}: {
  mode: "bento" | "app"
  activeTheme: ThemeParams
  dark: boolean
}) {
  const slotKey = mode === "bento" ? "bento-builder" : "app-builder"
  const defaultPresetId = mode === "bento" ? "bento-product-12" : "app-saas-dashboard"

  const [history, setHistory] = useState(() => createHistory(loadBuilderDocument(slotKey, defaultPresetId, activeTheme)))
  const doc = history.present
  const [activeScreenId, setActiveScreenId] = useState<ScreenId>(() => doc.screens[0]!.id)
  const [selectedId, setSelectedId] = useState<NodeId | null>(null)
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("lg")
  const [leftTab, setLeftTab] = useState<"blocks" | "screens">("blocks")
  const [inspectorOpen, setInspectorOpen] = useState(true)
  const [exportOpen, setExportOpen] = useState(false)
  const gridRef = useRef<HTMLDivElement | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const commit = useCallback((updater: (current: StudioDocument) => StudioDocument) => {
    setHistory((prev) => commitHistory(prev, updater(prev.present)))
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

  // Locate primary BentoGrid on the active screen (if present)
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
      commit((current) => addNode(current, { kind: "node", nodeId: primaryBentoGrid.id }, tile, undefined, { [innerId]: innerNode }))
      setSelectedId(tileId)
      return
    }

    commit((current) => addNode(current, { kind: "screen", screenId: activeScreen.id }, innerNode))
    setSelectedId(innerId)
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

  const presetOptions = useMemo(
    () =>
      mode === "bento"
        ? BUILDER_PRESETS.filter((p) => p.mode === "bento")
        : BUILDER_PRESETS,
    [mode],
  )

  const renderBentoGrid = (grid: BentoGridNode) => {
    const cols = grid.cols[breakpoint]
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
                  onResize={(patch) => commit((c) => resizeBentoTile(c, tile.id, breakpoint, patch))}
                  onDuplicate={() => {
                    commit((c) => {
                      const res = duplicateNode(c, tile.id)
                      if (res.newId) setSelectedId(res.newId)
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
            {grid.children.length === 0 ? (
              <div
                style={{ gridColumn: `1 / -1` }}
                className="border-border text-muted-foreground flex min-h-40 items-center justify-center rounded-[var(--ui-radius-panel)] border border-dashed text-sm"
              >
                Click any block on the left palette to drop it into this Bento grid.
              </div>
            ) : null}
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
            return (
              <div
                key={cid}
                onClick={(e) => { e.stopPropagation(); setSelectedId(cid) }}
                className={
                  "rounded-[var(--ui-radius-panel)] " +
                  (selectedId === cid ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "hover:ring-1 hover:ring-primary/40")
                }
              >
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

  return (
    <div className="flex min-h-[calc(100svh-16px)] flex-col" data-builder-mode={mode}>
      {/* Top Builder Toolbar */}
      <header className="border-border bg-card/60 sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-sm font-semibold">
            {mode === "bento" ? "Bento Builder" : "App Builder"}
          </h1>
          <Badge variant="secondary" className="font-mono text-[10px]">
            {primaryBentoGrid ? `${primaryBentoGrid.children.length} tiles` : `${activeScreen.rootIds.length} sections`}
          </Badge>
          <Select value={doc.id} onValueChange={(v) => v && handlePresetChange(String(v))}>
            <SelectTrigger className="h-8 w-56 text-xs" aria-label="Starter preset">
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
            <div className="flex items-center gap-1 rounded-[var(--ui-radius-control)] border p-0.5">
              {BENTO_COLUMN_PRESETS.map((preset) => (
                <Button
                  key={preset.id}
                  type="button"
                  size="sm"
                  variant={activeColPreset === preset.id ? "default" : "ghost"}
                  className="h-6 px-2 text-[11px]"
                  onClick={() => commit((c) => setBentoColumns(c, primaryBentoGrid.id, { ...preset.cols }))}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pr-20">
          {/* Responsive Breakpoint Switcher */}
          <div className="flex items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5" role="group" aria-label="Viewport breakpoint">
            {(
              [
                ["lg", Laptop, "Desktop (lg)"],
                ["md", Tablet, "Tablet (md)"],
                ["sm", Smartphone, "Mobile (sm)"],
              ] as const
            ).map(([bp, Icon, label]) => (
              <Button
                key={bp}
                type="button"
                size="icon"
                variant={breakpoint === bp ? "default" : "ghost"}
                className="size-7"
                title={label}
                aria-label={label}
                aria-pressed={breakpoint === bp}
                onClick={() => setBreakpoint(bp)}
              >
                <Icon className="size-3.5" />
              </Button>
            ))}
          </div>

          <Button type="button" size="sm" variant="outline" className="h-8 px-2.5 text-xs" onClick={handleShuffle}>
            <Shuffle className="mr-1.5 size-3.5" />
            Shuffle
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="size-8"
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            disabled={!canUndo(history)}
            onClick={() => setHistory((h) => undoHistory(h))}
          >
            <Undo2 className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="size-8"
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            disabled={!canRedo(history)}
            onClick={() => setHistory((h) => redoHistory(h))}
          >
            <Redo2 className="size-3.5" />
          </Button>
          <Button type="button" size="icon" variant="outline" className="size-8" title="Reset to preset" aria-label="Reset" onClick={handleReset}>
            <RotateCcw className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant={inspectorOpen ? "secondary" : "outline"}
            className="size-8"
            title="Toggle inspector"
            aria-label="Toggle inspector"
            onClick={() => setInspectorOpen((v) => !v)}
          >
            <SlidersHorizontal className="size-3.5" />
          </Button>
          <Button type="button" size="sm" className="h-8 px-3 text-xs" onClick={() => setExportOpen(true)}>
            <Code2 className="mr-1.5 size-3.5" />
            Export
          </Button>
        </div>
      </header>

      {/* Main 3-Pane Builder Body */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[248px_1fr_auto]">
        {/* Left Palette & Screens Rail */}
        <aside className="border-border bg-card/30 flex flex-col border-r">
          {mode === "app" ? (
            <div className="border-border grid grid-cols-2 gap-1 border-b p-2">
              <Button type="button" size="sm" variant={leftTab === "blocks" ? "default" : "ghost"} className="h-7 text-xs" onClick={() => setLeftTab("blocks")}>
                <Plus className="mr-1 size-3.5" />
                Blocks
              </Button>
              <Button type="button" size="sm" variant={leftTab === "screens" ? "default" : "ghost"} className="h-7 text-xs" onClick={() => setLeftTab("screens")}>
                <Layers className="mr-1 size-3.5" />
                Screens ({doc.screens.length})
              </Button>
            </div>
          ) : null}

          {leftTab === "screens" && mode === "app" ? (
            <div className="flex flex-col gap-3 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">App Screens</span>
                <Button type="button" size="sm" variant="outline" className="h-6 px-2 text-[11px]" onClick={handleAddScreen}>
                  <Plus className="mr-1 size-3" />
                  New
                </Button>
              </div>
              <div className="flex flex-col gap-1">
                {doc.screens.map((s) => (
                  <div
                    key={s.id}
                    className={
                      "flex items-center justify-between gap-1 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 " +
                      (s.id === activeScreen.id ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted")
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
              <div className="flex flex-col gap-2.5">
                <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">App Shell Chrome</span>
                <div className="flex items-center justify-between">
                  <span>Show Sidebar Nav</span>
                  <Switch checked={doc.chrome.showNav} onCheckedChange={(v) => commit((c) => updateChrome(c, { showNav: Boolean(v) }))} />
                </div>
                <div className="flex items-center justify-between">
                  <span>Show Top Header</span>
                  <Switch checked={doc.chrome.showHeader} onCheckedChange={(v) => commit((c) => updateChrome(c, { showHeader: Boolean(v) }))} />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 overflow-y-auto p-3">
              {primaryBentoGrid ? (
                <div className="border-border bg-background/60 flex items-center justify-between rounded-[var(--ui-radius-control)] border px-2.5 py-1.5 text-xs">
                  <span className="text-muted-foreground">Dense packing</span>
                  <Switch
                    checked={primaryBentoGrid.dense}
                    onCheckedChange={(checked) =>
                      commit((c) => updateNode<BentoGridNode>(c, primaryBentoGrid.id, (g) => ({ ...g, dense: Boolean(checked) })))
                    }
                  />
                </div>
              ) : null}
              {CATEGORIES.map((category) => {
                const defs = BLOCK_DEFINITIONS.filter((d) => d.category === category)
                if (!defs.length) return null
                return (
                  <div key={category} className="flex flex-col gap-1.5">
                    <span className="text-muted-foreground px-1 text-[10px] font-medium uppercase tracking-wider">
                      {BLOCK_CATEGORY_LABELS[category]}
                    </span>
                    {defs.map((def) => (
                      <button
                        key={def.type}
                        type="button"
                        onClick={() => handleAddBlock(def.type)}
                        className="border-border/80 bg-background hover:border-primary/50 hover:bg-muted/40 flex flex-col items-start gap-0.5 rounded-[var(--ui-radius-control)] border px-2.5 py-2 text-left transition-colors"
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-xs font-medium">{def.title}</span>
                          <Plus className="text-muted-foreground size-3 shrink-0" />
                        </div>
                        <span className="text-muted-foreground line-clamp-1 text-[11px]">{def.description}</span>
                      </button>
                    ))}
                  </div>
                )
              })}
            </div>
          )}
        </aside>

        {/* Center Live Interactive Canvas */}
        <section
          className="bg-muted/20 flex min-w-0 flex-col items-center overflow-auto p-5"
          onClick={() => setSelectedId(null)}
        >
          <div
            style={{ width: VIEWPORT_WIDTHS[breakpoint], maxWidth: "100%" }}
            className="border-border bg-background flex min-h-[640px] flex-col overflow-hidden rounded-[var(--ui-radius-shell)] border shadow-sm transition-[width] duration-200"
          >
            {mode === "app" && doc.chrome.showHeader ? (
              <div className="border-border bg-card/70 flex items-center justify-between border-b px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-heading text-sm font-semibold">{doc.chrome.brandTitle || doc.name}</span>
                  <Badge variant="outline" className="text-[10px]">{activeScreen.title}</Badge>
                </div>
                <span className="text-muted-foreground font-mono text-[11px]">{doc.app.baseRoute}{activeScreen.route === "/" ? "" : activeScreen.route}</span>
              </div>
            ) : null}

            <div className="flex min-h-0 flex-1">
              {mode === "app" && doc.chrome.showNav && breakpoint !== "sm" ? (
                <nav className="border-border bg-sidebar text-sidebar-foreground flex w-48 shrink-0 flex-col gap-1 border-r p-3" aria-label="Composed app navigation">
                  <span className="text-muted-foreground px-2 pb-1 text-[10px] font-medium uppercase tracking-wider">Workspace</span>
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

              <div className="min-w-0 flex-1 p-5">
                {activeScreen.rootIds.length === 1 && primaryBentoGrid ? (
                  renderBentoGrid(primaryBentoGrid)
                ) : (
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleScreenDragEnd}>
                    <SortableContext items={activeScreen.rootIds} strategy={rectSortingStrategy}>
                      <div className="flex flex-col gap-6">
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
                              doc={doc}
                              selected={selectedId === rootId}
                              onSelect={() => setSelectedId(rootId)}
                              onDuplicate={() => {
                                commit((c) => {
                                  const res = duplicateNode(c, rootId)
                                  if (res.newId) setSelectedId(res.newId)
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
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Right Contextual Props & Span Inspector */}
        {inspectorOpen ? (
          <aside className="border-border bg-card/30 w-full border-l lg:w-72">
            <NodeInspector
              doc={doc}
              selectedId={selectedId}
              breakpoint={breakpoint}
              parentGrid={primaryBentoGrid}
              onResizeTile={(tileId, patch) => commit((c) => resizeBentoTile(c, tileId, breakpoint, patch))}
              onChangeTileVariant={(tileId, variant) =>
                commit((c) => updateNode<BentoTileNode>(c, tileId, (t) => ({ ...t, variant })))
              }
              onUpdateProps={(nodeId, patch) => commit((c) => updateNodeProps(c, nodeId, patch))}
              onDuplicate={(nodeId) => {
                commit((c) => {
                  const res = duplicateNode(c, nodeId)
                  if (res.newId) setSelectedId(res.newId)
                  return res.doc
                })
              }}
              onDelete={(nodeId) => {
                commit((c) => removeNode(c, nodeId))
                setSelectedId(null)
              }}
              onUpdateAppMeta={(patch) =>
                commit((c) => ({
                  ...c,
                  name: patch.name ?? c.name,
                  chrome: patch.name ? { ...c.chrome, brandTitle: patch.name } : c.chrome,
                  app: { ...c.app, ...patch },
                }))
              }
            />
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
