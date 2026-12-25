import { useDraggable, useDroppable } from "@dnd-kit/core"
import { Copy, GripVertical, Minus, Plus, Trash2 } from "lucide-react"

import {
  getBlockRole,
  type ActionBinding,
  type BentoGridNode,
  type BentoTileNode,
  type Breakpoint,
  type ContainerNode,
  type NodeId,
  type OverlayNode,
  type PaddingScale,
  type PlacementRole,
  type ScreenDevice,
  type ScreenNode,
  type StudioDocument,
  type WidgetNode,
} from "@navin_hill/ui-studio-builder"

import { BackdropLayer } from "./backdrops"
import { BlockRenderer } from "./BlockRenderer"
import type { PaletteEntry } from "./catalog-parts"

export const DEVICE_FRAME_DIMENSIONS: Record<ScreenDevice, { width: number; minHeight: number; breakpoint: Breakpoint }> = {
  phone: { width: 392, minHeight: 740, breakpoint: "sm" },
  tablet: { width: 768, minHeight: 620, breakpoint: "md" },
  desktop: { width: 1120, minHeight: 680, breakpoint: "lg" },
}

export type DropPlacement = "left" | "right" | "top" | "bottom" | "inside"

export interface DropIntent {
  targetKind: "node" | "screen" | "overlay"
  targetId: string
  placement: DropPlacement
}

export interface DragPayload {
  source: "palette" | "node"
  entry?: PaletteEntry
  nodeId?: NodeId
  role: PlacementRole
  parentGridId?: NodeId
}

const PAD_CLS: Record<PaddingScale, string> = {
  none: "",
  sm: "p-2.5",
  md: "p-4",
  lg: "p-6",
}

export function splitScreenRoots(doc: StudioDocument, rootIds: NodeId[]) {
  const navRails: WidgetNode[] = []
  const topBars: WidgetNode[] = []
  const bottomNavs: WidgetNode[] = []
  const floatingToolbars: WidgetNode[] = []
  const bodyIds: NodeId[] = []

  for (const id of rootIds) {
    const node = doc.nodes[id]
    if (!node) continue
    if (node.kind === "widget" && getBlockRole(node.blockType) === "chrome") {
      if (node.blockType === "nav-rail") navRails.push(node)
      else if (node.blockType === "top-bar") topBars.push(node)
      else if (node.blockType === "bottom-nav") bottomNavs.push(node)
      else if (node.blockType === "floating-toolbar") floatingToolbars.push(node)
      else bodyIds.push(id)
    } else {
      bodyIds.push(id)
    }
  }
  return { navRails, topBars, bottomNavs, floatingToolbars, bodyIds }
}

function DropIndicator({ placement, label }: { placement: DropPlacement; label?: string }) {
  if (placement === "inside") {
    return (
      <div className="border-primary bg-primary/8 pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-[inherit] border-2 border-dashed">
        {label ? (
          <span className="bg-primary text-primary-foreground rounded-full px-2.5 py-0.5 text-[10px] font-medium shadow-sm">
            {label}
          </span>
        ) : null}
      </div>
    )
  }
  const barCls =
    placement === "left"
      ? "top-0 bottom-0 -left-1.5 w-1"
      : placement === "right"
        ? "top-0 bottom-0 -right-1.5 w-1"
        : placement === "top"
          ? "left-0 right-0 -top-1.5 h-1"
          : "left-0 right-0 -bottom-1.5 h-1"
  return (
    <div
      className={`bg-primary pointer-events-none absolute z-30 rounded-full shadow-[0_0_0_2px_var(--background)] ${barCls}`}
    />
  )
}

function NodeMiniBar({
  visible,
  span,
  maxCols,
  dragListeners,
  dragAttributes,
  onResize,
  onDuplicate,
  onDelete,
}: {
  visible: boolean
  span?: { colSpan: number; rowSpan: number }
  maxCols?: number
  dragListeners?: Record<string, unknown>
  dragAttributes?: Record<string, unknown>
  onResize?: (patch: { colSpan?: number; rowSpan?: number }) => void
  onDuplicate: () => void
  onDelete: () => void
}) {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className={
        "bg-[var(--ui-panel)] text-foreground border-[var(--ui-divider)] absolute -top-3.5 right-1.5 z-30 flex h-7 items-center gap-0.5 rounded-[var(--ui-radius-control)] border px-1 shadow-[var(--shadow-md)] transition-opacity " +
        (visible ? "opacity-100" : "pointer-events-none opacity-0 group-hover/node:pointer-events-auto group-hover/node:opacity-100")
      }
    >
      <span
        {...dragListeners}
        {...dragAttributes}
        className="text-muted-foreground inline-flex size-5 cursor-grab items-center justify-center active:cursor-grabbing"
      >
        <GripVertical className="size-3" />
      </span>
      {span && maxCols && onResize ? (
        <>
          <button
            type="button"
            disabled={span.colSpan <= 1}
            onClick={() => onResize({ colSpan: span.colSpan - 1 })}
            className="text-muted-foreground hover:text-foreground inline-flex size-5 items-center justify-center disabled:opacity-30"
          >
            <Minus className="size-3" />
          </button>
          <span className="text-muted-foreground px-0.5 font-mono text-[10px]">
            {Math.min(maxCols, span.colSpan)}×{span.rowSpan}
          </span>
          <button
            type="button"
            disabled={span.colSpan >= maxCols}
            onClick={() => onResize({ colSpan: span.colSpan + 1 })}
            className="text-muted-foreground hover:text-foreground inline-flex size-5 items-center justify-center disabled:opacity-30"
          >
            <Plus className="size-3" />
          </button>
        </>
      ) : null}
      <button
        type="button"
        title="Duplicate"
        onClick={onDuplicate}
        className="text-muted-foreground hover:text-foreground inline-flex size-5 items-center justify-center"
      >
        <Copy className="size-3" />
      </button>
      <button
        type="button"
        title="Delete"
        onClick={onDelete}
        className="text-muted-foreground hover:text-destructive inline-flex size-5 items-center justify-center"
      >
        <Trash2 className="size-3" />
      </button>
    </div>
  )
}

export interface ScreenRenderProps {
  doc: StudioDocument
  breakpoint: Breakpoint
  isPreview?: boolean
  selectedNodeId?: NodeId | null
  activeDrag?: DragPayload | null
  activeDropIntent?: DropIntent | null
  toggleState?: Record<string, boolean>
  onSelectNode?: (nodeId: NodeId) => void
  onDuplicateNode?: (nodeId: NodeId) => void
  onDeleteNode?: (nodeId: NodeId) => void
  onResizeTile?: (tileId: NodeId, patch: { colSpan?: number; rowSpan?: number; colStart?: number; rowStart?: number }) => void
  onTrigger?: (action: ActionBinding, nodeId: string, slot: string) => void
}

export function computeDropPlacementFromPoint(
  rect: { left: number; top: number; width: number; height: number },
  clientX: number,
  clientY: number,
  canAcceptInside: boolean,
  role: PlacementRole,
  allowHorizontal: boolean,
): DropPlacement {
  if (role === "background") return "inside"
  const rx = (clientX - rect.left) / Math.max(1, rect.width)
  const ry = (clientY - rect.top) / Math.max(1, rect.height)

  if (canAcceptInside && rx > 0.18 && rx < 0.82 && ry > 0.2 && ry < 0.8) {
    return "inside"
  }
  if (allowHorizontal) {
    if (rx <= 0.25) return "left"
    if (rx >= 0.75) return "right"
  }
  return ry < 0.5 ? "top" : "bottom"
}

export function NodeView({
  nodeId,
  ctx,
  connectedPos,
  connectedAxis,
  parentMaxCols,
}: {
  nodeId: NodeId
  ctx: ScreenRenderProps
  connectedPos?: "solo" | "first" | "middle" | "last"
  connectedAxis?: "horizontal" | "vertical"
  parentMaxCols?: number
}) {
  const node = ctx.doc.nodes[nodeId]
  const canAcceptInside = Boolean(
    node && (node.kind === "container" || node.kind === "bento-grid" || node.kind === "bento-tile"),
  )
  const nodeRole: PlacementRole = !node
    ? "element"
    : node.kind === "container" || node.kind === "bento-grid" || node.kind === "bento-tile"
      ? "container"
      : node.kind === "widget" || node.kind === "marketing"
        ? getBlockRole(node.blockType)
        : "element"
  const allowHorizontal = Boolean(node && nodeRole !== "chrome" && node.kind !== "bento-grid" && node.kind !== "bento-tile")

  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    isDragging,
  } = useDraggable({
    id: `node:${nodeId}`,
    disabled: Boolean(ctx.isPreview),
    data: { source: "node", nodeId, role: nodeRole } satisfies DragPayload,
  })

  const { setNodeRef: setDropRef } = useDroppable({
    id: `drop:node:${nodeId}`,
    disabled: Boolean(ctx.isPreview),
    data: {
      targetKind: "node",
      targetId: nodeId,
      canAcceptInside,
      allowHorizontal,
    },
  })

  const setRef = (el: HTMLElement | null) => {
    setDragRef(el)
    setDropRef(el)
  }

  if (!node) return null

  const isSelected = !ctx.isPreview && ctx.selectedNodeId === nodeId
  const drag = ctx.activeDrag
  const hoverPlacement: DropPlacement | null =
    ctx.activeDropIntent?.targetKind === "node" && ctx.activeDropIntent.targetId === nodeId
      ? ctx.activeDropIntent.placement
      : null

  const selectHandlers = ctx.isPreview
    ? {}
    : {
        onClick: (e: React.MouseEvent) => {
          e.stopPropagation()
          ctx.onSelectNode?.(nodeId)
        },
      }

  const ringCls = ctx.isPreview
    ? ""
    : isSelected
      ? " ring-2 ring-primary ring-offset-1 ring-offset-background"
      : " hover:ring-1 hover:ring-primary/45"

  const dropLabel =
    hoverPlacement === "inside"
      ? drag?.role === "background"
        ? "Apply backdrop"
        : `Drop inside ${node.label ?? node.kind}`
      : undefined

  // 1. ContainerNode (vertical/horizontal stack, card, grid)
  if (node.kind === "container") {
    const c = node as ContainerNode
    const stackLayout = c.layout.type === "stack" ? c.layout : null
    const dir = stackLayout
      ? typeof stackLayout.direction === "string"
        ? stackLayout.direction
        : (stackLayout.direction[ctx.breakpoint] ?? stackLayout.direction.lg ?? "vertical")
      : "vertical"
    const isRow = dir === "horizontal"
    const connected = Boolean(stackLayout?.connected)
    const pad = stackLayout ? PAD_CLS[stackLayout.padding ?? "none"] : c.layout.type === "grid" ? PAD_CLS[c.layout.padding ?? "none"] : ""
    const surfaceCls =
      c.surface === "panel"
        ? "border border-border bg-card text-card-foreground rounded-[var(--ui-radius-panel)] shadow-xs"
        : c.surface === "surface"
          ? "bg-muted/40 rounded-[var(--ui-radius-panel)]"
          : c.surface === "rail"
            ? "bg-sidebar border border-border rounded-[var(--ui-radius-panel)]"
            : "rounded-[var(--ui-radius-control)]"

    const layoutStyle: React.CSSProperties =
      c.layout.type === "grid"
        ? {
            display: "grid",
            gridTemplateColumns: `repeat(${typeof c.layout.cols === "number" ? c.layout.cols : (c.layout.cols[ctx.breakpoint] ?? c.layout.cols.lg ?? 2)}, minmax(0, 1fr))`,
            gap: c.layout.gap,
          }
        : stackLayout
          ? {
              display: "flex",
              flexDirection: isRow ? "row" : "column",
              flexWrap: stackLayout.wrap ? "wrap" : undefined,
              alignItems:
                stackLayout.align === "center"
                  ? "center"
                  : stackLayout.align === "end"
                    ? "flex-end"
                    : stackLayout.align === "start"
                      ? "flex-start"
                      : isRow
                        ? "center"
                        : "stretch",
              justifyContent:
                stackLayout.justify === "between"
                  ? "space-between"
                  : stackLayout.justify === "center"
                    ? "center"
                    : stackLayout.justify === "end"
                      ? "flex-end"
                      : undefined,
              gap: stackLayout.gap,
            }
          : { display: "flex", flexDirection: "column", gap: 12 }

    return (
      <div
        ref={setRef}
        data-builder-node={nodeId}
        {...selectHandlers}
        {...(!ctx.isPreview ? listeners : {})}
        {...(!ctx.isPreview ? attributes : {})}
        style={layoutStyle}
        className={`group/node relative transition-shadow ${surfaceCls} ${pad} ${ringCls} ${isDragging ? "opacity-40" : ""} ${isRow && c.surface === "transparent" ? "w-fit max-w-full" : "w-full"}`}
      >
        <BackdropLayer backdrop={c.backdrop} />
        {!ctx.isPreview ? (
          <NodeMiniBar
            visible={isSelected}
            dragListeners={listeners as unknown as Record<string, unknown>}
            dragAttributes={attributes as unknown as Record<string, unknown>}
            onDuplicate={() => ctx.onDuplicateNode?.(nodeId)}
            onDelete={() => ctx.onDeleteNode?.(nodeId)}
          />
        ) : null}
        {c.children.length === 0 && !ctx.isPreview ? (
          <div className="border-border/70 text-muted-foreground relative z-10 flex min-h-16 w-full items-center justify-center rounded-[var(--ui-radius-control)] border border-dashed px-3 py-4 text-xs">
            <span className="opacity-60">+</span>
          </div>
        ) : (
          c.children.map((cid, idx) => {
            const pos =
              !connected || c.children.length <= 1
                ? "solo"
                : idx === 0
                  ? "first"
                  : idx === c.children.length - 1
                    ? "last"
                    : "middle"
            return (
              <NodeView
                key={cid}
                nodeId={cid}
                ctx={ctx}
                connectedPos={pos}
                connectedAxis={connected ? (isRow ? "horizontal" : "vertical") : undefined}
              />
            )
          })
        )}
        {hoverPlacement ? <DropIndicator placement={hoverPlacement} label={dropLabel} /> : null}
      </div>
    )
  }

  // 2. BentoGridNode
  if (node.kind === "bento-grid") {
    const grid = node as BentoGridNode
    const cols = grid.cols[ctx.breakpoint]
    return (
      <div
        ref={setRef}
        data-builder-node={nodeId}
        {...selectHandlers}
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridAutoRows: `minmax(${grid.rowHeight}px, auto)`,
          gap: grid.gap,
          gridAutoFlow: grid.dense ? "dense" : "row",
        }}
        data-has-backdrop={grid.backdrop && grid.backdrop.kind !== "none" ? "true" : undefined}
        className={`group/node relative w-full overflow-hidden rounded-[var(--ui-radius-panel)] transition-shadow ${grid.backdrop && grid.backdrop.kind !== "none" ? "p-3" : ""} ${ringCls}`}
      >
        <BackdropLayer backdrop={grid.backdrop} />
        {!ctx.isPreview ? (
          <NodeMiniBar
            visible={isSelected}
            dragListeners={listeners as unknown as Record<string, unknown>}
            dragAttributes={attributes as unknown as Record<string, unknown>}
            onDuplicate={() => ctx.onDuplicateNode?.(nodeId)}
            onDelete={() => ctx.onDeleteNode?.(nodeId)}
          />
        ) : null}
        {grid.children.length === 0 && !ctx.isPreview ? (
          <div
            style={{ gridColumn: `span ${cols} / span ${cols}` }}
            className="border-border text-muted-foreground flex min-h-32 flex-col items-center justify-center rounded-[var(--ui-radius-panel)] border-2 border-dashed text-xs"
          >
            <span className="font-mono text-[11px] opacity-60">{cols} cols</span>
          </div>
        ) : (
          grid.children.map((tid) => <NodeView key={tid} nodeId={tid} ctx={ctx} parentMaxCols={cols} />)
        )}
        {hoverPlacement ? <DropIndicator placement={hoverPlacement} label={dropLabel} /> : null}
      </div>
    )
  }

  // 3. BentoTileNode (supports explicit 2D colStart/rowStart + multi-child fill!)
  if (node.kind === "bento-tile") {
    const tile = node as BentoTileNode
    const maxCols = parentMaxCols ?? 12
    const sp = tile.span[ctx.breakpoint]
    const colSpan = Math.min(maxCols, sp.colSpan)
    const isMulti = tile.children.length > 1
    const variantCls =
      tile.variant === "elevated"
        ? "shadow-[var(--shadow-md)]"
        : tile.variant === "accent"
          ? "ring-1 ring-primary/50"
          : ""
    const gridColumn = sp.colStart
      ? `${Math.max(1, Math.min(maxCols - colSpan + 1, sp.colStart))} / span ${colSpan}`
      : `span ${colSpan} / span ${colSpan}`
    const gridRow = sp.rowStart
      ? `${Math.max(1, sp.rowStart)} / span ${sp.rowSpan}`
      : `span ${sp.rowSpan} / span ${sp.rowSpan}`

    const hasBackdrop = Boolean(tile.backdrop && tile.backdrop.kind !== "none")

    return (
      <div
        ref={setRef}
        data-builder-node={nodeId}
        data-builder-tile={nodeId}
        data-has-backdrop={hasBackdrop ? "true" : undefined}
        {...selectHandlers}
        {...(!ctx.isPreview ? listeners : {})}
        {...(!ctx.isPreview ? attributes : {})}
        style={{ gridColumn, gridRow }}
        className={`group/node relative flex h-full min-w-0 flex-col rounded-[var(--ui-radius-panel)] transition-shadow ${variantCls} ${ringCls} ${isDragging ? "opacity-40" : ""}`}
      >
        {!ctx.isPreview ? (
          <NodeMiniBar
            visible={isSelected}
            span={sp}
            maxCols={maxCols}
            dragListeners={listeners as unknown as Record<string, unknown>}
            dragAttributes={attributes as unknown as Record<string, unknown>}
            onResize={(patch) => ctx.onResizeTile?.(tile.id, patch)}
            onDuplicate={() => ctx.onDuplicateNode?.(nodeId)}
            onDelete={() => ctx.onDeleteNode?.(nodeId)}
          />
        ) : null}
        <div
          data-builder-tile-inner=""
          className="relative flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden rounded-[inherit]"
        >
          <BackdropLayer backdrop={tile.backdrop} />
          <div
            data-builder-block-wrap=""
            data-builder-tile-surface={isMulti ? "" : undefined}
            className={
              "relative z-10 flex h-full min-h-0 w-full flex-1 flex-col " +
              (isMulti ? "border-border bg-card gap-2.5 rounded-[var(--ui-radius-panel)] border p-4" : "")
            }
          >
            {tile.children.map((cid) => (
              <NodeView key={cid} nodeId={cid} ctx={ctx} />
            ))}
          </div>
        </div>
        {hoverPlacement ? <DropIndicator placement={hoverPlacement} label={dropLabel} /> : null}
      </div>
    )
  }

  // 4. WidgetNode or MarketingNode
  if (node.kind === "widget" || node.kind === "marketing") {
    const inlineControl =
      nodeRole === "element" &&
      (node.blockType === "ui-button" ||
        node.blockType === "ui-icon-button" ||
        node.blockType === "ui-badge" ||
        node.blockType === "ui-tabs")
    const isFullButton = node.blockType === "ui-button" && Boolean(node.props.fullWidth)
    return (
      <div
        ref={setRef}
        data-builder-node={nodeId}
        {...selectHandlers}
        {...(!ctx.isPreview ? listeners : {})}
        {...(!ctx.isPreview ? attributes : {})}
        className={
          `group/node relative z-10 rounded-[var(--ui-radius-control)] transition-shadow ${ringCls} ${isDragging ? "opacity-40" : ""} ` +
          (inlineControl && !isFullButton ? "w-fit max-w-full" : "w-full") +
          (nodeRole === "block" ? " flex h-full flex-1 flex-col" : "")
        }
      >
        {!ctx.isPreview && nodeRole !== "chrome" ? (
          <NodeMiniBar
            visible={isSelected}
            dragListeners={listeners as unknown as Record<string, unknown>}
            dragAttributes={attributes as unknown as Record<string, unknown>}
            onDuplicate={() => ctx.onDuplicateNode?.(nodeId)}
            onDelete={() => ctx.onDeleteNode?.(nodeId)}
          />
        ) : null}
        <BlockRenderer
          blockType={node.blockType}
          props={node.props}
          nodeId={node.id}
          actions={node.actions}
          isPreview={ctx.isPreview}
          toggleState={ctx.toggleState}
          onTrigger={ctx.onTrigger}
          connectedPos={connectedPos}
          connectedAxis={connectedAxis}
        />
        {hoverPlacement ? <DropIndicator placement={hoverPlacement} label={dropLabel} /> : null}
      </div>
    )
  }

  return null
}

/**
 * Renders a full ScreenNode with docked Chrome (nav-rail, top-bar, bottom-nav, floating-toolbar),
 * optional Screen Backdrop, and composable body (stacks, rows, cards, bento grids, primitives).
 */
export function ScreenSurface({
  screen,
  ctx,
}: {
  screen: ScreenNode
  ctx: ScreenRenderProps
}) {
  const { setNodeRef } = useDroppable({
    id: `drop:screen:${screen.id}`,
    disabled: Boolean(ctx.isPreview),
    data: { targetKind: "screen", targetId: screen.id },
  })
  const { navRails, topBars, bottomNavs, floatingToolbars, bodyIds } = splitScreenRoots(ctx.doc, screen.rootIds)
  const bodyPad = PAD_CLS[screen.layout?.padding ?? "md"]
  const drag = ctx.activeDrag
  const bodyDropOver =
    !ctx.isPreview &&
    ctx.activeDropIntent?.targetKind === "screen" &&
    ctx.activeDropIntent.targetId === screen.id

  return (
    <div
      ref={setNodeRef}
      data-builder-stage=""
      className="bg-background text-foreground relative flex h-full w-full flex-1 overflow-hidden"
    >
      <BackdropLayer backdrop={screen.backdrop} />

      {/* Left-docked Navigation Rails */}
      {navRails.map((rail) => (
        <div
          key={rail.id}
          onClick={(e) => {
            if (ctx.isPreview) return
            e.stopPropagation()
            ctx.onSelectNode?.(rail.id)
          }}
          className={
            "relative z-10 flex h-full shrink-0 " +
            (!ctx.isPreview && ctx.selectedNodeId === rail.id
              ? "ring-2 ring-inset ring-primary"
              : !ctx.isPreview
                ? "hover:ring-1 hover:ring-inset hover:ring-primary/40"
                : "")
          }
        >
          <BlockRenderer
            blockType={rail.blockType}
            props={rail.props}
            nodeId={rail.id}
            actions={rail.actions}
            isPreview={ctx.isPreview}
            toggleState={ctx.toggleState}
            onTrigger={ctx.onTrigger}
          />
        </div>
      ))}

      {/* Main Column: Top Bars + Scrollable Body + Floating Toolbars + Bottom Navs */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-hidden">
        {topBars.map((bar) => (
          <div
            key={bar.id}
            onClick={(e) => {
              if (ctx.isPreview) return
              e.stopPropagation()
              ctx.onSelectNode?.(bar.id)
            }}
            className={
              "relative shrink-0 " +
              (!ctx.isPreview && ctx.selectedNodeId === bar.id
                ? "ring-2 ring-inset ring-primary"
                : !ctx.isPreview
                  ? "hover:ring-1 hover:ring-inset hover:ring-primary/40"
                  : "")
            }
          >
            <BlockRenderer
              blockType={bar.blockType}
              props={bar.props}
              nodeId={bar.id}
              actions={bar.actions}
              isPreview={ctx.isPreview}
              toggleState={ctx.toggleState}
              onTrigger={ctx.onTrigger}
            />
          </div>
        ))}

        {/* Body */}
        <div className={`relative flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto ${bodyPad}`}>
          {bodyIds.length === 0 && !ctx.isPreview ? (
            <div className="border-border/75 text-muted-foreground flex flex-1 flex-col items-center justify-center gap-1.5 rounded-[var(--ui-radius-panel)] border-2 border-dashed p-6 text-center text-xs">
              <span className="text-foreground font-medium">Drop controls, cards, chrome, backdrops, or a Bento Grid</span>
              <span>Drop on the left or right edge of any control to pair horizontally</span>
            </div>
          ) : (
            bodyIds.map((id) => <NodeView key={id} nodeId={id} ctx={ctx} />)
          )}
        </div>

        {/* Floating Toolbars */}
        {floatingToolbars.length > 0 ? (
          <div className="pointer-events-none flex justify-center px-4 pb-3">
            {floatingToolbars.map((tb) => (
              <div
                key={tb.id}
                onClick={(e) => {
                  if (ctx.isPreview) return
                  e.stopPropagation()
                  ctx.onSelectNode?.(tb.id)
                }}
                className={
                  "pointer-events-auto rounded-full " +
                  (!ctx.isPreview && ctx.selectedNodeId === tb.id ? "ring-2 ring-primary ring-offset-2" : "")
                }
              >
                <BlockRenderer
                  blockType={tb.blockType}
                  props={tb.props}
                  nodeId={tb.id}
                  actions={tb.actions}
                  isPreview={ctx.isPreview}
                  toggleState={ctx.toggleState}
                  onTrigger={ctx.onTrigger}
                />
              </div>
            ))}
          </div>
        ) : null}

        {/* Bottom Docked Navigation Bars */}
        {bottomNavs.map((nav) => (
          <div
            key={nav.id}
            onClick={(e) => {
              if (ctx.isPreview) return
              e.stopPropagation()
              ctx.onSelectNode?.(nav.id)
            }}
            className={
              "relative shrink-0 " +
              (!ctx.isPreview && ctx.selectedNodeId === nav.id
                ? "ring-2 ring-inset ring-primary"
                : !ctx.isPreview
                  ? "hover:ring-1 hover:ring-inset hover:ring-primary/40"
                  : "")
            }
          >
            <BlockRenderer
              blockType={nav.blockType}
              props={nav.props}
              nodeId={nav.id}
              actions={nav.actions}
              isPreview={ctx.isPreview}
              toggleState={ctx.toggleState}
              onTrigger={ctx.onTrigger}
            />
          </div>
        ))}
      </div>

      {bodyDropOver && drag ? (
        <DropIndicator
          placement="inside"
          label={
            drag.role === "background"
              ? `Apply backdrop to ${screen.title}`
              : drag.role === "chrome"
                ? `Dock ${drag.entry?.title ?? "Chrome"} on ${screen.title}`
                : `Add to ${screen.title}`
          }
        />
      ) : null}
    </div>
  )
}

/** Renders an OverlayNode (Dialog, Sheet, or Drawer) on the spatial canvas or inside live Preview. */
export function OverlaySurface({
  overlay,
  ctx,
}: {
  overlay: OverlayNode
  ctx: ScreenRenderProps
}) {
  const { setNodeRef } = useDroppable({
    id: `drop:overlay:${overlay.id}`,
    disabled: Boolean(ctx.isPreview),
    data: { targetKind: "overlay", targetId: overlay.id },
  })
  const drag = ctx.activeDrag
  const dropOver =
    !ctx.isPreview &&
    ctx.activeDropIntent?.targetKind === "overlay" &&
    ctx.activeDropIntent.targetId === overlay.id

  return (
    <div
      ref={setNodeRef}
      className="bg-card text-card-foreground border-border relative flex h-full w-full flex-col gap-3 overflow-hidden rounded-[var(--ui-radius-panel)] border p-4 shadow-[var(--shadow-lg)]"
    >
      <BackdropLayer backdrop={overlay.backdrop} />
      {overlay.kind === "drawer" ? (
        <div className="bg-muted-foreground/30 relative z-10 mx-auto h-1 w-10 rounded-full" />
      ) : null}
      <div className="relative z-10">
        <div className="text-body-semibold text-foreground">{overlay.title}</div>
        {overlay.description ? <div className="text-muted-foreground text-caption-1-regular">{overlay.description}</div> : null}
      </div>
      <div className="relative z-10 flex flex-1 flex-col gap-3">
        {overlay.rootIds.length === 0 && !ctx.isPreview ? (
          <div className="border-border text-muted-foreground flex min-h-20 items-center justify-center rounded-[var(--ui-radius-control)] border border-dashed text-xs">
            Drop fields, text, or buttons here
          </div>
        ) : (
          overlay.rootIds.map((id) => <NodeView key={id} nodeId={id} ctx={ctx} />)
        )}
      </div>
      {dropOver && drag ? (
        <DropIndicator
          placement="inside"
          label={drag.role === "background" ? "Apply backdrop" : `Add to ${overlay.title}`}
        />
      ) : null}
    </div>
  )
}
