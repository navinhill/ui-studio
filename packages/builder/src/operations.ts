import type { ThemeParams } from "@navin_hill/ui-studio-theme"

import { isChromeBlock } from "./blocks.ts"
import type {
  ActionBinding,
  BackdropConfig,
  BackdropTarget,
  BentoGridNode,
  BentoTileNode,
  BentoTilePlacement,
  Breakpoint,
  BuilderNode,
  ContainerNode,
  NodeId,
  OverlayId,
  OverlayNode,
  PaddingScale,
  ParentTarget,
  ScreenId,
  ScreenNode,
  ShellChromeConfig,
  StudioDocument,
  SurfaceOverride,
} from "./schema.ts"
import { nodeChildren } from "./validate.ts"

let counter = 0

export function createNodeId(prefix = "node"): NodeId {
  counter += 1
  const rand = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10)
  return `${prefix}_${rand}_${counter.toString(36)}`
}

function stamp(doc: StudioDocument): StudioDocument {
  return { ...doc, updatedAt: new Date().toISOString() }
}

function getChildList(doc: StudioDocument, target: ParentTarget): NodeId[] | null {
  if (target.kind === "screen") {
    return doc.screens.find((s) => s.id === target.screenId)?.rootIds ?? null
  }
  if (target.kind === "overlay") {
    return doc.overlays.find((o) => o.id === target.overlayId)?.rootIds ?? null
  }
  const parent = doc.nodes[target.nodeId]
  if (!parent) return null
  if (parent.kind === "container" || parent.kind === "bento-grid" || parent.kind === "bento-tile") {
    return parent.children
  }
  return null
}

function setChildList(doc: StudioDocument, target: ParentTarget, nextChildren: NodeId[]): StudioDocument {
  if (target.kind === "screen") {
    return {
      ...doc,
      screens: doc.screens.map((s) => (s.id === target.screenId ? { ...s, rootIds: nextChildren } : s)),
    }
  }
  if (target.kind === "overlay") {
    return {
      ...doc,
      overlays: doc.overlays.map((o) => (o.id === target.overlayId ? { ...o, rootIds: nextChildren } : o)),
    }
  }
  const parent = doc.nodes[target.nodeId]
  if (!parent || (parent.kind !== "container" && parent.kind !== "bento-grid" && parent.kind !== "bento-tile")) {
    return doc
  }
  return {
    ...doc,
    nodes: { ...doc.nodes, [parent.id]: { ...parent, children: nextChildren } },
  }
}

export function findParentTarget(doc: StudioDocument, nodeId: NodeId): ParentTarget | null {
  for (const screen of doc.screens) {
    if (screen.rootIds.includes(nodeId)) return { kind: "screen", screenId: screen.id }
  }
  for (const overlay of doc.overlays) {
    if (overlay.rootIds.includes(nodeId)) return { kind: "overlay", overlayId: overlay.id }
  }
  for (const node of Object.values(doc.nodes)) {
    if (nodeChildren(node).includes(nodeId)) return { kind: "node", nodeId: node.id }
  }
  return null
}

function isDescendant(doc: StudioDocument, ancestorId: NodeId, candidateId: NodeId): boolean {
  if (ancestorId === candidateId) return true
  const node = doc.nodes[ancestorId]
  if (!node) return false
  for (const childId of nodeChildren(node)) {
    if (isDescendant(doc, childId, candidateId)) return true
  }
  return false
}

function isHorizontalStack(node: BuilderNode | undefined): node is ContainerNode {
  if (!node || node.kind !== "container" || node.layout.type !== "stack") return false
  const dir = node.layout.direction
  return dir === "horizontal" || (typeof dir === "object" && dir.lg === "horizontal")
}

function isVerticalStack(node: BuilderNode | undefined): node is ContainerNode {
  if (!node || node.kind !== "container" || node.layout.type !== "stack") return false
  const dir = node.layout.direction
  return dir === "vertical" || (typeof dir === "object" && dir.lg === "vertical")
}

/** An anonymous inline row wrapper created by beside-dropping (no card surface or backdrop). */
function isAnonymousWrapper(node: BuilderNode | undefined): node is ContainerNode {
  if (!node || node.kind !== "container" || node.layout.type !== "stack") return false
  if (node.surface && node.surface !== "transparent") return false
  if (node.backdrop && node.backdrop.kind !== "none") return false
  if (node.layout.padding && node.layout.padding !== "none") return false
  return true
}

function gcUnreachable(doc: StudioDocument): StudioDocument {
  const reachable = new Set<NodeId>()
  const mark = (id: NodeId) => {
    if (reachable.has(id)) return
    const n = doc.nodes[id]
    if (!n) return
    reachable.add(id)
    for (const cid of nodeChildren(n)) mark(cid)
  }
  for (const s of doc.screens) for (const r of s.rootIds) mark(r)
  for (const o of doc.overlays) for (const r of o.rootIds) mark(r)

  const prunedNodes: Record<NodeId, BuilderNode> = {}
  for (const [id, node] of Object.entries(doc.nodes)) {
    if (reachable.has(id)) prunedNodes[id] = node
  }
  return { ...doc, nodes: prunedNodes }
}

export function addNode(
  doc: StudioDocument,
  target: ParentTarget,
  node: BuilderNode,
  index?: number,
  extraNodes: Record<NodeId, BuilderNode> = {},
): StudioDocument {
  const list = getChildList(doc, target)
  if (!list) return doc
  const nextList = [...list]
  const insertAt = index == null ? nextList.length : Math.max(0, Math.min(nextList.length, index))
  nextList.splice(insertAt, 0, node.id)
  const withNodes: StudioDocument = {
    ...doc,
    nodes: { ...doc.nodes, ...extraNodes, [node.id]: node },
  }
  return stamp(setChildList(withNodes, target, nextList))
}

/**
 * Inserts `newNode` horizontally beside `anchorId` (left or right).
 * - If `anchorId` is already inside a horizontal stack container, inserts directly into that row.
 * - Otherwise, wraps `[anchorId, newNode]` in a clean horizontal stack container in-place.
 */
export function insertBesideNode(
  doc: StudioDocument,
  anchorId: NodeId,
  newNode: BuilderNode,
  side: "left" | "right",
  extraNodes: Record<NodeId, BuilderNode> = {},
  opts: { connected?: boolean; gap?: number } = {},
): StudioDocument {
  const parent = findParentTarget(doc, anchorId)
  if (!parent) return doc
  const siblings = getChildList(doc, parent)
  if (!siblings) return doc
  const anchorIdx = siblings.indexOf(anchorId)
  if (anchorIdx === -1) return doc

  if (parent.kind === "node" && isHorizontalStack(doc.nodes[parent.nodeId])) {
    const insertAt = side === "left" ? anchorIdx : anchorIdx + 1
    return addNode(doc, parent, newNode, insertAt, extraNodes)
  }

  const rowId = createNodeId("row")
  const connected = Boolean(opts.connected)
  const rowNode: ContainerNode = {
    id: rowId,
    kind: "container",
    label: connected ? "Action Group" : "Row",
    surface: "transparent",
    layout: {
      type: "stack",
      direction: "horizontal",
      gap: opts.gap ?? (connected ? 2 : 8),
      align: "center",
      wrap: !connected,
      connected,
      padding: "none",
    },
    children: side === "left" ? [newNode.id, anchorId] : [anchorId, newNode.id],
  }

  const nextSiblings = [...siblings]
  nextSiblings.splice(anchorIdx, 1, rowId)
  const withNodes: StudioDocument = {
    ...doc,
    nodes: { ...doc.nodes, ...extraNodes, [newNode.id]: newNode, [rowId]: rowNode },
  }
  return stamp(setChildList(withNodes, parent, nextSiblings))
}

/**
 * Inserts `newNode` vertically above or below `anchorId`.
 * - If `anchorId` lives in a vertical stack, screen, overlay, or bento tile, inserts directly as a sibling.
 * - If `anchorId` lives inside a horizontal row, inserts into the row's vertical parent (or wraps).
 */
export function insertStackedNode(
  doc: StudioDocument,
  anchorId: NodeId,
  newNode: BuilderNode,
  side: "top" | "bottom",
  extraNodes: Record<NodeId, BuilderNode> = {},
): StudioDocument {
  const parent = findParentTarget(doc, anchorId)
  if (!parent) return doc
  const siblings = getChildList(doc, parent)
  if (!siblings) return doc
  const anchorIdx = siblings.indexOf(anchorId)
  if (anchorIdx === -1) return doc

  if (
    parent.kind === "screen" ||
    parent.kind === "overlay" ||
    (parent.kind === "node" && (doc.nodes[parent.nodeId]?.kind === "bento-tile" || isVerticalStack(doc.nodes[parent.nodeId])))
  ) {
    const insertAt = side === "top" ? anchorIdx : anchorIdx + 1
    return addNode(doc, parent, newNode, insertAt, extraNodes)
  }

  // Anchor is inside a horizontal row or grid — wrap anchor + newNode in a vertical stack
  const stackId = createNodeId("stack")
  const stackNode: ContainerNode = {
    id: stackId,
    kind: "container",
    label: "Stack",
    surface: "transparent",
    layout: { type: "stack", direction: "vertical", gap: 8, align: "stretch", padding: "none" },
    children: side === "top" ? [newNode.id, anchorId] : [anchorId, newNode.id],
  }
  const nextSiblings = [...siblings]
  nextSiblings.splice(anchorIdx, 1, stackId)
  const withNodes: StudioDocument = {
    ...doc,
    nodes: { ...doc.nodes, ...extraNodes, [newNode.id]: newNode, [stackId]: stackNode },
  }
  return stamp(setChildList(withNodes, parent, nextSiblings))
}

/** Wraps an existing node in a Card or Stack container in-place. */
export function wrapNodeInContainer(
  doc: StudioDocument,
  nodeId: NodeId,
  opts: {
    direction?: "vertical" | "horizontal"
    surface?: SurfaceOverride
    padding?: PaddingScale
    connected?: boolean
    label?: string
  } = {},
): { doc: StudioDocument; containerId: NodeId | null } {
  const parent = findParentTarget(doc, nodeId)
  if (!parent || !doc.nodes[nodeId]) return { doc, containerId: null }
  const siblings = getChildList(doc, parent)
  if (!siblings) return { doc, containerId: null }
  const idx = siblings.indexOf(nodeId)
  if (idx === -1) return { doc, containerId: null }

  const containerId = createNodeId("box")
  const direction = opts.direction ?? "vertical"
  const container: ContainerNode = {
    id: containerId,
    kind: "container",
    label: opts.label ?? (opts.surface === "panel" ? "Card" : direction === "horizontal" ? "Row" : "Stack"),
    surface: opts.surface ?? "panel",
    layout: {
      type: "stack",
      direction,
      gap: opts.connected ? 2 : 12,
      align: direction === "horizontal" ? "center" : "stretch",
      connected: opts.connected,
      padding: opts.padding ?? (opts.surface === "panel" ? "md" : "none"),
    },
    children: [nodeId],
  }

  const nextSiblings = [...siblings]
  nextSiblings.splice(idx, 1, containerId)
  const nextDoc = stamp(
    setChildList({ ...doc, nodes: { ...doc.nodes, [containerId]: container } }, parent, nextSiblings),
  )
  return { doc: nextDoc, containerId }
}

export function reorderChildren(
  doc: StudioDocument,
  target: ParentTarget,
  fromIndex: number,
  toIndex: number,
): StudioDocument {
  const list = getChildList(doc, target)
  if (!list) return doc
  if (fromIndex < 0 || fromIndex >= list.length || toIndex < 0 || toIndex >= list.length || fromIndex === toIndex) {
    return doc
  }
  const next = [...list]
  const [moved] = next.splice(fromIndex, 1)
  if (!moved) return doc
  next.splice(toIndex, 0, moved)
  return stamp(setChildList(doc, target, next))
}

export function moveNode(
  doc: StudioDocument,
  nodeId: NodeId,
  target: ParentTarget,
  targetIndex?: number,
): StudioDocument {
  if (!doc.nodes[nodeId]) return doc
  if (target.kind === "node" && isDescendant(doc, nodeId, target.nodeId)) return doc
  const source = findParentTarget(doc, nodeId)
  if (!source) return doc

  const sourceList = getChildList(doc, source)
  if (!sourceList) return doc
  const fromIdx = sourceList.indexOf(nodeId)
  if (fromIdx === -1) return doc

  const sameParent =
    source.kind === target.kind &&
    ((source.kind === "screen" && target.kind === "screen" && source.screenId === target.screenId) ||
      (source.kind === "overlay" && target.kind === "overlay" && source.overlayId === target.overlayId) ||
      (source.kind === "node" && target.kind === "node" && source.nodeId === target.nodeId))

  if (sameParent) {
    const dest = targetIndex == null ? sourceList.length - 1 : Math.max(0, Math.min(sourceList.length - 1, targetIndex))
    return reorderChildren(doc, source, fromIdx, dest)
  }

  const prunedSource = sourceList.filter((id) => id !== nodeId)
  const docAfterRemove = setChildList(doc, source, prunedSource)
  const destList = getChildList(docAfterRemove, target)
  if (!destList) return doc
  const nextDest = [...destList]
  const insertAt = targetIndex == null ? nextDest.length : Math.max(0, Math.min(nextDest.length, targetIndex))
  nextDest.splice(insertAt, 0, nodeId)
  return stamp(setChildList(docAfterRemove, target, nextDest))
}

/** Deterministic or pseudo-random shuffle of children (used by Bento & Page Shuffle action). */
export function shuffleChildren(doc: StudioDocument, target: ParentTarget, seed?: number): StudioDocument {
  const list = getChildList(doc, target)
  if (!list || list.length < 2) return doc
  const next = [...list]
  let state = (seed ?? Date.now()) >>> 0
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const tmp = next[i]!
    next[i] = next[j]!
    next[j] = tmp
  }
  if (next.every((id, idx) => id === list[idx])) {
    const first = next.shift()!
    next.push(first)
  }
  return stamp(setChildList(doc, target, next))
}

export function updateNode<T extends BuilderNode>(
  doc: StudioDocument,
  nodeId: NodeId,
  updater: (node: T) => T,
): StudioDocument {
  const existing = doc.nodes[nodeId]
  if (!existing) return doc
  const updated = updater(existing as T)
  return stamp({ ...doc, nodes: { ...doc.nodes, [nodeId]: updated } })
}

export function updateNodeProps(
  doc: StudioDocument,
  nodeId: NodeId,
  patch: Record<string, unknown>,
): StudioDocument {
  const existing = doc.nodes[nodeId]
  if (!existing || (existing.kind !== "widget" && existing.kind !== "marketing")) return doc
  return stamp({
    ...doc,
    nodes: {
      ...doc.nodes,
      [nodeId]: { ...existing, props: { ...existing.props, ...patch } },
    },
  })
}

export function setNodeAction(
  doc: StudioDocument,
  nodeId: NodeId,
  slot: string,
  action: ActionBinding | undefined,
): StudioDocument {
  const existing = doc.nodes[nodeId]
  if (!existing || (existing.kind !== "widget" && existing.kind !== "marketing")) return doc
  const nextActions = { ...(existing.actions ?? {}) }
  if (action) nextActions[slot] = action
  else delete nextActions[slot]
  return stamp({
    ...doc,
    nodes: {
      ...doc.nodes,
      [nodeId]: {
        ...existing,
        actions: Object.keys(nextActions).length ? nextActions : undefined,
      },
    },
  })
}

/** Binds or clears a backdrop on a Screen, Overlay, or Container/Tile node without consuming a layout slot. */
export function setBackdrop(
  doc: StudioDocument,
  target: BackdropTarget,
  backdrop: BackdropConfig | undefined,
): StudioDocument {
  const normalized = backdrop && backdrop.kind !== "none" ? backdrop : undefined
  if (target.kind === "screen") {
    return stamp({
      ...doc,
      screens: doc.screens.map((s) => (s.id === target.screenId ? { ...s, backdrop: normalized } : s)),
    })
  }
  if (target.kind === "overlay") {
    return stamp({
      ...doc,
      overlays: doc.overlays.map((o) => (o.id === target.overlayId ? { ...o, backdrop: normalized } : o)),
    })
  }
  const existing = doc.nodes[target.nodeId]
  if (!existing) return doc
  return stamp({
    ...doc,
    nodes: { ...doc.nodes, [existing.id]: { ...existing, backdrop: normalized } },
  })
}

export function resizeBentoTile(
  doc: StudioDocument,
  tileId: NodeId,
  breakpoint: Breakpoint,
  patch: Partial<BentoTilePlacement>,
): StudioDocument {
  const tile = doc.nodes[tileId]
  if (!tile || tile.kind !== "bento-tile") return doc
  const parentTarget = findParentTarget(doc, tileId)
  const parentGrid =
    parentTarget?.kind === "node" && doc.nodes[parentTarget.nodeId]?.kind === "bento-grid"
      ? (doc.nodes[parentTarget.nodeId] as BentoGridNode)
      : null
  const maxCols = parentGrid ? parentGrid.cols[breakpoint] : 24
  const current = tile.span[breakpoint]
  const colSpan = Math.max(1, Math.min(maxCols, Math.round(patch.colSpan ?? current.colSpan)))
  const rowSpan = Math.max(1, Math.min(12, Math.round(patch.rowSpan ?? current.rowSpan)))
  const nextPlacement: BentoTilePlacement = { ...current, ...patch, colSpan, rowSpan }
  if ("colStart" in patch) {
    if (patch.colStart == null) delete nextPlacement.colStart
    else nextPlacement.colStart = Math.max(1, Math.min(maxCols - colSpan + 1, Math.round(patch.colStart)))
  } else if (nextPlacement.colStart != null) {
    nextPlacement.colStart = Math.max(1, Math.min(maxCols - colSpan + 1, nextPlacement.colStart))
  }
  if ("rowStart" in patch) {
    if (patch.rowStart == null) delete nextPlacement.rowStart
    else nextPlacement.rowStart = Math.max(1, Math.min(48, Math.round(patch.rowStart)))
  }
  const nextTile: BentoTileNode = {
    ...tile,
    span: {
      ...tile.span,
      [breakpoint]: nextPlacement,
    },
  }
  return stamp({ ...doc, nodes: { ...doc.nodes, [tileId]: nextTile } })
}

export function setBentoColumns(
  doc: StudioDocument,
  gridId: NodeId,
  cols: Record<Breakpoint, number>,
): StudioDocument {
  const grid = doc.nodes[gridId]
  if (!grid || grid.kind !== "bento-grid") return doc
  const clampedCols: Record<Breakpoint, number> = {
    sm: Math.max(1, Math.min(24, Math.round(cols.sm))),
    md: Math.max(1, Math.min(24, Math.round(cols.md))),
    lg: Math.max(1, Math.min(24, Math.round(cols.lg))),
  }
  const nextNodes: Record<NodeId, BuilderNode> = {
    ...doc.nodes,
    [gridId]: { ...grid, cols: clampedCols },
  }
  for (const childId of grid.children) {
    const child = nextNodes[childId]
    if (!child || child.kind !== "bento-tile") continue
    const prevSpan = child.span
    const adapt = (bp: Breakpoint): BentoTilePlacement => {
      const ratio = prevSpan[bp].colSpan / Math.max(1, grid.cols[bp])
      const colSpan =
        bp === "sm"
          ? Math.min(clampedCols.sm, Math.max(1, prevSpan.sm.colSpan))
          : Math.max(1, Math.min(clampedCols[bp], Math.round(ratio * clampedCols[bp])))
      const next: BentoTilePlacement = { colSpan, rowSpan: prevSpan[bp].rowSpan }
      if (prevSpan[bp].colStart != null) {
        next.colStart = Math.max(1, Math.min(clampedCols[bp] - colSpan + 1, prevSpan[bp].colStart!))
      }
      if (prevSpan[bp].rowStart != null) next.rowStart = prevSpan[bp].rowStart
      return next
    }
    nextNodes[childId] = {
      ...child,
      span: { sm: adapt("sm"), md: adapt("md"), lg: adapt("lg") },
    }
  }
  return stamp({ ...doc, nodes: nextNodes })
}

export function duplicateNode(doc: StudioDocument, nodeId: NodeId): { doc: StudioDocument; newId: NodeId | null } {
  const target = findParentTarget(doc, nodeId)
  if (!target || !doc.nodes[nodeId]) return { doc, newId: null }
  const siblings = getChildList(doc, target)
  if (!siblings) return { doc, newId: null }

  const clonedNodes: Record<NodeId, BuilderNode> = {}
  const cloneSubtree = (id: NodeId): NodeId => {
    const orig = doc.nodes[id]!
    const freshId = createNodeId(orig.kind.replace("-", "_"))
    const copy = structuredClone(orig)
    copy.id = freshId
    if (copy.kind === "container" || copy.kind === "bento-grid" || copy.kind === "bento-tile") {
      copy.children = copy.children.map((cid) => cloneSubtree(cid))
    }
    clonedNodes[freshId] = copy
    return freshId
  }

  const newRootId = cloneSubtree(nodeId)
  const insertAt = siblings.indexOf(nodeId) + 1
  const nextSiblings = [...siblings]
  nextSiblings.splice(insertAt, 0, newRootId)

  const nextDoc = stamp(setChildList({ ...doc, nodes: { ...doc.nodes, ...clonedNodes } }, target, nextSiblings))
  return { doc: nextDoc, newId: newRootId }
}

export function removeNode(doc: StudioDocument, nodeId: NodeId): StudioDocument {
  if (!doc.nodes[nodeId]) return doc
  const parent = findParentTarget(doc, nodeId)
  let nextDoc = doc
  if (parent) {
    const list = getChildList(doc, parent)
    if (list) {
      const remaining = list.filter((id) => id !== nodeId)
      nextDoc = setChildList(doc, parent, remaining)
      // Automatically unwrap an anonymous single-child row/stack wrapper so trees stay clean
      if (parent.kind === "node" && remaining.length === 1 && isAnonymousWrapper(nextDoc.nodes[parent.nodeId])) {
        const grandParent = findParentTarget(nextDoc, parent.nodeId)
        if (grandParent) {
          const gpList = getChildList(nextDoc, grandParent)
          if (gpList) {
            const replaced = gpList.map((id) => (id === parent.nodeId ? remaining[0]! : id))
            nextDoc = setChildList(nextDoc, grandParent, replaced)
          }
        }
      }
    }
  }
  return stamp(gcUnreachable(nextDoc))
}

export function addScreen(doc: StudioDocument, screen: Omit<ScreenNode, "id">): { doc: StudioDocument; screenId: ScreenId } {
  const screenId = createNodeId("screen")
  const created: ScreenNode = { ...screen, id: screenId }
  const navGroups = doc.chrome.navGroups.length
    ? doc.chrome.navGroups.map((g, i) =>
        i === 0
          ? { ...g, items: [...g.items, { id: createNodeId("nav"), label: created.title, screenId }] }
          : g,
      )
    : [{ id: "nav_main", label: "Navigation", items: [{ id: createNodeId("nav"), label: created.title, screenId }] }]
  return {
    screenId,
    doc: stamp({
      ...doc,
      screens: [...doc.screens, created],
      chrome: { ...doc.chrome, navGroups },
    }),
  }
}

export function updateScreen(
  doc: StudioDocument,
  screenId: ScreenId,
  patch: Partial<Omit<ScreenNode, "id">>,
): StudioDocument {
  return stamp({
    ...doc,
    screens: doc.screens.map((s) => (s.id === screenId ? { ...s, ...patch } : s)),
  })
}

export function removeScreen(doc: StudioDocument, screenId: ScreenId): StudioDocument {
  if (doc.screens.length <= 1) return doc
  const nextScreens = doc.screens.filter((s) => s.id !== screenId)
  const nextNavGroups = doc.chrome.navGroups.map((g) => ({
    ...g,
    items: g.items.filter((i) => i.screenId !== screenId),
  }))
  // Clean up any actions targeting the removed screen
  const nextNodes: Record<NodeId, BuilderNode> = {}
  for (const [id, node] of Object.entries(doc.nodes)) {
    if ((node.kind === "widget" || node.kind === "marketing") && node.actions) {
      const cleaned: Record<string, ActionBinding> = {}
      for (const [slot, act] of Object.entries(node.actions)) {
        if (act.kind === "navigate" && act.screenId === screenId) continue
        cleaned[slot] = act
      }
      nextNodes[id] = { ...node, actions: Object.keys(cleaned).length ? cleaned : undefined }
    } else {
      nextNodes[id] = node
    }
  }
  const nextDoc: StudioDocument = {
    ...doc,
    screens: nextScreens,
    chrome: { ...doc.chrome, navGroups: nextNavGroups },
    nodes: nextNodes,
  }
  return stamp(gcUnreachable(nextDoc))
}

export function addOverlay(
  doc: StudioDocument,
  overlay: Omit<OverlayNode, "id">,
  extraNodes: Record<NodeId, BuilderNode> = {},
): { doc: StudioDocument; overlayId: OverlayId } {
  const overlayId = createNodeId("overlay")
  const created: OverlayNode = { ...overlay, id: overlayId }
  return {
    overlayId,
    doc: stamp({
      ...doc,
      overlays: [...doc.overlays, created],
      nodes: { ...doc.nodes, ...extraNodes },
    }),
  }
}

export function updateOverlay(
  doc: StudioDocument,
  overlayId: OverlayId,
  patch: Partial<Omit<OverlayNode, "id">>,
): StudioDocument {
  return stamp({
    ...doc,
    overlays: doc.overlays.map((o) => (o.id === overlayId ? { ...o, ...patch } : o)),
  })
}

export function removeOverlay(doc: StudioDocument, overlayId: OverlayId): StudioDocument {
  const nextOverlays = doc.overlays.filter((o) => o.id !== overlayId)
  const nextNodes: Record<NodeId, BuilderNode> = {}
  for (const [id, node] of Object.entries(doc.nodes)) {
    if ((node.kind === "widget" || node.kind === "marketing") && node.actions) {
      const cleaned: Record<string, ActionBinding> = {}
      for (const [slot, act] of Object.entries(node.actions)) {
        if (act.kind === "open-overlay" && act.overlayId === overlayId) continue
        cleaned[slot] = act
      }
      nextNodes[id] = { ...node, actions: Object.keys(cleaned).length ? cleaned : undefined }
    } else {
      nextNodes[id] = node
    }
  }
  return stamp(gcUnreachable({ ...doc, overlays: nextOverlays, nodes: nextNodes }))
}

/**
 * Rule-based reversible Tidy for one screen (inspired by m3e-canvas Tidy, adapted for structured CSS Grid/Flex):
 * 1. Canonicalizes docked chrome order (nav-rail, top-bar, body, bottom-nav, floating-toolbar)
 * 2. Unwraps redundant single-child anonymous stack wrappers
 * 3. Snaps stack gaps to 4px grid rhythm and balances BentoGrid orphan tiles cleanly
 */
export function tidyScreen(doc: StudioDocument, screenId: ScreenId): StudioDocument {
  const screen = doc.screens.find((s) => s.id === screenId)
  if (!screen) return doc

  const nextNodes: Record<NodeId, BuilderNode> = { ...doc.nodes }

  const unwrapList = (ids: NodeId[]): NodeId[] => {
    const out: NodeId[] = []
    for (const id of ids) {
      const n = nextNodes[id]
      if (!n) continue
      if (n.kind === "container" && n.layout.type === "stack" && isAnonymousWrapper(n)) {
        const cleanedKids = unwrapList(n.children)
        if (cleanedKids.length === 0) continue
        if (cleanedKids.length === 1) {
          out.push(cleanedKids[0]!)
          continue
        }
        const snappedGap = Math.max(2, Math.round(n.layout.gap / 4) * 4)
        nextNodes[id] = {
          ...n,
          layout: { ...n.layout, gap: n.layout.connected ? 2 : snappedGap },
          children: cleanedKids,
        }
        out.push(id)
        continue
      }
      if (n.kind === "container") {
        const cleanedKids = unwrapList(n.children)
        nextNodes[id] = { ...n, children: cleanedKids }
      } else if (n.kind === "bento-grid") {
        // Clear explicit manual pin positions on Tidy so dense auto-pack balances rows cleanly
        const tiles = n.children.filter((cid) => nextNodes[cid]?.kind === "bento-tile")
        const maxCols = n.cols.lg
        let rowUsed = 0
        for (let i = 0; i < tiles.length; i++) {
          const tile = nextNodes[tiles[i]!] as BentoTileNode
          const span = Math.min(maxCols, tile.span.lg.colSpan)
          if (rowUsed + span > maxCols) rowUsed = 0
          rowUsed += span
          const isLast = i === tiles.length - 1
          const expanded =
            isLast && rowUsed > 0 && rowUsed < maxCols && maxCols - rowUsed <= 4
              ? Math.min(maxCols, span + (maxCols - rowUsed))
              : span
          nextNodes[tile.id] = {
            ...tile,
            span: {
              sm: { colSpan: tile.span.sm.colSpan, rowSpan: tile.span.sm.rowSpan },
              md: { colSpan: tile.span.md.colSpan, rowSpan: tile.span.md.rowSpan },
              lg: { colSpan: expanded, rowSpan: tile.span.lg.rowSpan },
            },
          }
        }
        nextNodes[id] = { ...n, dense: true, gap: Math.max(8, Math.round(n.gap / 4) * 4) }
      }
      out.push(id)
    }
    return out
  }

  const cleanedRoots = unwrapList(screen.rootIds)

  // Canonicalize chrome ordering at screen root
  const chromeRank = (id: NodeId): number => {
    const n = nextNodes[id]
    if (!n || n.kind !== "widget" || !isChromeBlock(n.blockType)) return 2
    if (n.blockType === "nav-rail") return 0
    if (n.blockType === "top-bar") return 1
    if (n.blockType === "bottom-nav") return 3
    return 4
  }
  const orderedRoots = [...cleanedRoots].sort((a, b) => chromeRank(a) - chromeRank(b))

  const nextScreens = doc.screens.map((s) => (s.id === screenId ? { ...s, rootIds: orderedRoots } : s))
  return stamp(gcUnreachable({ ...doc, screens: nextScreens, nodes: nextNodes }))
}

export function updateChrome(doc: StudioDocument, patch: Partial<ShellChromeConfig>): StudioDocument {
  return stamp({ ...doc, chrome: { ...doc.chrome, ...patch } })
}

export function setDocumentTheme(doc: StudioDocument, theme: ThemeParams): StudioDocument {
  return stamp({ ...doc, theme: structuredClone(theme) })
}
