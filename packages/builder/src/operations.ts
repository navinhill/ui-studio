import type { ThemeParams } from "@navin_hill/ui-studio-theme"

import type {
  BentoGridNode,
  BentoTileNode,
  BentoTilePlacement,
  Breakpoint,
  BuilderNode,
  NodeId,
  ParentTarget,
  ScreenId,
  ScreenNode,
  ShellChromeConfig,
  StudioDocument,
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
  // Guarantee a visible change when possible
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
  const maxCols = parentGrid ? parentGrid.cols[breakpoint] : 12
  const current = tile.span[breakpoint]
  const colSpan = Math.max(1, Math.min(maxCols, Math.round(patch.colSpan ?? current.colSpan)))
  const rowSpan = Math.max(1, Math.min(8, Math.round(patch.rowSpan ?? current.rowSpan)))
  const nextTile: BentoTileNode = {
    ...tile,
    span: {
      ...tile.span,
      [breakpoint]: { ...current, ...patch, colSpan, rowSpan },
    },
  }
  return stamp({ ...doc, nodes: { ...doc.nodes, [tileId]: nextTile } })
}

/** Updates BentoGrid column counts and proportionally clamps child tile spans so the document stays valid. */
export function setBentoColumns(
  doc: StudioDocument,
  gridId: NodeId,
  cols: Record<Breakpoint, number>,
): StudioDocument {
  const grid = doc.nodes[gridId]
  if (!grid || grid.kind !== "bento-grid") return doc
  const nextNodes: Record<NodeId, BuilderNode> = {
    ...doc.nodes,
    [gridId]: { ...grid, cols },
  }
  for (const childId of grid.children) {
    const child = nextNodes[childId]
    if (!child || child.kind !== "bento-tile") continue
    const prevSpan = child.span
    const scale = (bp: Breakpoint) => {
      const ratio = prevSpan[bp].colSpan / Math.max(1, grid.cols[bp])
      return Math.max(1, Math.min(cols[bp], Math.round(ratio * cols[bp])))
    }
    nextNodes[childId] = {
      ...child,
      span: {
        sm: { ...prevSpan.sm, colSpan: Math.min(cols.sm, Math.max(1, prevSpan.sm.colSpan)) },
        md: { ...prevSpan.md, colSpan: scale("md") },
        lg: { ...prevSpan.lg, colSpan: scale("lg") },
      },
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
    if (list) nextDoc = setChildList(doc, parent, list.filter((id) => id !== nodeId))
  }

  // Garbage-collect unreachable nodes
  const reachable = new Set<NodeId>()
  const mark = (id: NodeId) => {
    if (reachable.has(id)) return
    const n = nextDoc.nodes[id]
    if (!n) return
    reachable.add(id)
    for (const cid of nodeChildren(n)) mark(cid)
  }
  for (const s of nextDoc.screens) for (const r of s.rootIds) mark(r)
  for (const o of nextDoc.overlays) for (const r of o.rootIds) mark(r)

  const prunedNodes: Record<NodeId, BuilderNode> = {}
  for (const [id, node] of Object.entries(nextDoc.nodes)) {
    if (reachable.has(id)) prunedNodes[id] = node
  }
  return stamp({ ...nextDoc, nodes: prunedNodes })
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

export function removeScreen(doc: StudioDocument, screenId: ScreenId): StudioDocument {
  if (doc.screens.length <= 1) return doc
  const nextScreens = doc.screens.filter((s) => s.id !== screenId)
  const nextNavGroups = doc.chrome.navGroups.map((g) => ({
    ...g,
    items: g.items.filter((i) => i.screenId !== screenId),
  }))
  const nextDoc: StudioDocument = {
    ...doc,
    screens: nextScreens,
    chrome: { ...doc.chrome, navGroups: nextNavGroups },
  }
  // Prune nodes that only belonged to the removed screen
  const reachable = new Set<NodeId>()
  const mark = (id: NodeId) => {
    if (reachable.has(id)) return
    const n = nextDoc.nodes[id]
    if (!n) return
    reachable.add(id)
    for (const cid of nodeChildren(n)) mark(cid)
  }
  for (const s of nextDoc.screens) for (const r of s.rootIds) mark(r)
  for (const o of nextDoc.overlays) for (const r of o.rootIds) mark(r)
  const prunedNodes: Record<NodeId, BuilderNode> = {}
  for (const [id, node] of Object.entries(nextDoc.nodes)) {
    if (reachable.has(id)) prunedNodes[id] = node
  }
  return stamp({ ...nextDoc, nodes: prunedNodes })
}

export function updateChrome(doc: StudioDocument, patch: Partial<ShellChromeConfig>): StudioDocument {
  return stamp({ ...doc, chrome: { ...doc.chrome, ...patch } })
}

export function setDocumentTheme(doc: StudioDocument, theme: ThemeParams): StudioDocument {
  return stamp({ ...doc, theme: structuredClone(theme) })
}
