import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FolderOpen,
  GitBranch,
  Hand,
  Laptop,
  Layers,
  Link2,
  Maximize2,
  Minus,
  Moon,
  MousePointer2,
  PanelLeft,
  PanelLeftOpen,
  PanelRight,
  Play,
  Plus,
  Redo2,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Trash2,
  Undo2,
  Wand2,
} from "lucide-react"

import {
  addNode,
  addOverlay,
  addScreen,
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
  resizeBentoTile,
  setBackdrop,
  setBentoColumns,
  setNodeAction,
  tidyScreen,
  undoHistory,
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
  type OverlayNode,
  type PlacementRole,
  type ScreenDevice,
  type ScreenId,
  type ScreenTransition,
  type StudioDocument,
  type WidgetNode,
} from "@navin_hill/ui-studio-builder"
import type { ShellSettings, ThemeParams } from "@navin_hill/ui-studio-theme"
import { Input } from "@/registry/bases/base/ui/input"

import { NavinHillLogo } from "../components/NavinHillLogo"
import { fetchAgentBuilds, readBuildQueryParam, subscribeAgentBuilds } from "./agent-bridge"
import { PALETTE_SECTIONS, type PaletteEntry, type PaletteSectionId } from "./catalog-parts"
import { ExportDialog } from "./ExportDialog"
import { FlowArrows } from "./FlowArrows"
import { BuilderIcon } from "./icon-map"
import { NodeInspector, type InspectorSelection } from "./NodeInspector"
import { PreviewModal } from "./PreviewModal"
import {
  createProjectSaver,
  LAST_PROJECT_KEY,
  openProjectsBackend,
  receiveProject,
  resolveInitialProject,
  type ProjectBackend,
  type ProjectMeta,
  type ProjectSaver,
} from "./projects"
import { ProjectsDialog } from "./ProjectsDialog"
import {
  DEVICE_FRAME_DIMENSIONS,
  OverlaySurface,
  ScreenSurface,
  type DragPayload,
  type DropIntent,
} from "./ScreenRenderer"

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

function defaultOverlayPositions(doc: StudioDocument, screenMap: Map<ScreenId, { x: number; y: number }>): Map<OverlayId, { x: number; y: number }> {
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

function wrapInBentoTile(entry: PaletteEntry, inner: BuilderNode, grid: BentoGridNode): { tile: BentoTileNode; extra: Record<NodeId, BuilderNode> } {
  const tileId = createNodeId("t")
  const lgSpan = Math.min(grid.cols.lg, entry.defaultSpan.lg.colSpan)
  const mdSpan = Math.min(grid.cols.md, entry.defaultSpan.md.colSpan)
  const smSpan = Math.min(grid.cols.sm, entry.defaultSpan.sm.colSpan)
  const tile: BentoTileNode = {
    id: tileId,
    kind: "bento-tile",
    label: entry.title,
    span: {
      sm: { colSpan: smSpan, rowSpan: 1 },
      md: { colSpan: mdSpan, rowSpan: entry.defaultSpan.md.rowSpan },
      lg: { colSpan: lgSpan, rowSpan: entry.defaultSpan.lg.rowSpan },
    },
    variant: defaultBentoTileVariant(entry.blockType),
    padding: "none",
    children: [inner.id],
  }
  return { tile, extra: { [inner.id]: inner } }
}

function LayersTree({
  doc,
  selection,
  onSelect,
  onFocusFrame,
}: {
  doc: StudioDocument
  selection: InspectorSelection
  onSelect: (sel: InspectorSelection) => void
  onFocusFrame: (pos: { x: number; y: number }, width: number, height: number) => void
}) {
  const screenPos = useMemo(() => defaultScreenPositions(doc), [doc])
  const overlayPos = useMemo(() => defaultOverlayPositions(doc, screenPos), [doc, screenPos])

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
          onClick={() => onSelect({ kind: "node", nodeId })}
          style={{ paddingLeft: 12 + depth * 14 }}
          className={
            "flex w-full items-center gap-1.5 rounded-[var(--ui-radius-control)] py-1 pr-2 text-left text-xs transition-colors " +
            (selected ? "bg-primary/14 text-primary font-medium" : "text-foreground/80 hover:bg-muted")
          }
        >
          <span className="truncate">{node.label || (node.kind === "widget" || node.kind === "marketing" ? node.blockType : node.kind)}</span>
        </button>
        {children.map((cid) => renderNode(cid, depth + 1))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 p-2.5 text-xs">
      <div className="flex flex-col gap-1">
        <span className="workbench-label text-muted-foreground px-1">Screens</span>
        {doc.screens.map((s) => {
          const active = selection?.kind === "screen" && selection.screenId === s.id
          const dims = DEVICE_FRAME_DIMENSIONS[s.device ?? "tablet"]
          return (
            <div key={s.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  onSelect({ kind: "screen", screenId: s.id })
                  const pos = screenPos.get(s.id)
                  if (pos) onFocusFrame(pos, dims.width, dims.minHeight)
                }}
                className={
                  "flex w-full items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2 py-1.5 text-left font-medium transition-colors " +
                  (active ? "bg-primary/14 text-primary" : "text-foreground hover:bg-muted")
                }
              >
                <span className="truncate">{s.title}</span>
                <span className="text-muted-foreground font-mono text-[10px]">{s.device ?? "tablet"}</span>
              </button>
              <div className="space-y-0.5">{s.rootIds.map((id) => renderNode(id, 1))}</div>
            </div>
          )
        })}
      </div>

      {doc.overlays.length > 0 ? (
        <div className="flex flex-col gap-1">
          <span className="workbench-label text-muted-foreground px-1">Overlays</span>
          {doc.overlays.map((o) => {
            const active = selection?.kind === "overlay" && selection.overlayId === o.id
            return (
              <div key={o.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelect({ kind: "overlay", overlayId: o.id })
                    const pos = overlayPos.get(o.id)
                    if (pos) onFocusFrame(pos, 340, 280)
                  }}
                  className={
                    "flex w-full items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2 py-1.5 text-left font-medium transition-colors " +
                    (active ? "bg-primary/14 text-primary" : "text-foreground hover:bg-muted")
                  }
                >
                  <span className="truncate">{o.title}</span>
                  <span className="text-muted-foreground font-mono text-[10px]">{o.kind}</span>
                </button>
                <div className="space-y-0.5">{o.rootIds.map((id) => renderNode(id, 1))}</div>
              </div>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

export function BuilderWorkspace({
  mode = "app",
  activeTheme,
  onApplyTheme,
  dark,
  onToggleDark,
  workbenchOpen,
  onToggleWorkbench,
  showShellToggles = false,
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
  const initialPreset = mode === "bento" ? "bento-product-12" : "studio-flow-starter"

  const [history, setHistory] = useState(() => createHistory(createPresetDocument(initialPreset, activeTheme)))
  const doc = history.present

  const [backend, setBackend] = useState<ProjectBackend | null>(null)
  const [activeProject, setActiveProject] = useState<ProjectMeta | null>(null)
  const saverRef = useRef<ProjectSaver | null>(null)

  const [selection, setSelection] = useState<InspectorSelection>(null)
  const [selectedLinkId, setSelectedLinkId] = useState<string | null>(null)
  const [tool, setTool] = useState<"select" | "hand">("select")
  const [spacePanning, setSpacePanning] = useState(false)
  const [view, setView] = useState({ x: 80, y: 76, z: 0.85 })
  const [showFlows, setShowFlows] = useState(true)
  const [leftOpen, setLeftOpen] = useState(true)
  const [leftTab, setLeftTab] = useState<"parts" | "layers">("parts")
  const [rightOpen, setRightOpen] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [openSections, setOpenSections] = useState<Set<PaletteSectionId>>(
    () => new Set(["controls", "navigation", "containers", "content", "overlays", "backdrops"]),
  )
  const [activeDrag, setActiveDrag] = useState<DragPayload | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [projectsOpen, setProjectsOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [shareCopied, setShareCopied] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const lastAgentStamp = useRef("")

  const flashToast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2200)
  }, [])

  const commit = useCallback((updater: (current: StudioDocument) => StudioDocument, options?: CommitHistoryOptions) => {
    setHistory((prev) => commitHistory(prev, updater(prev.present), options))
  }, [])

  // Initialize IndexedDB Multi-Project backend + handle incoming #docz= share links
  useEffect(() => {
    let alive = true
    void (async () => {
      const b = await openProjectsBackend()
      if (!alive) return
      setBackend(b)

      const incomingShare = hasSharePayload(window.location.hash) ? await decodeShareLink(window.location.hash) : null
      if (!alive) return

      const initial = await resolveInitialProject(b, null, () => createPresetDocument(initialPreset, activeTheme))
      if (!alive) return

      if (incomingShare) {
        const received = await receiveProject(b, initial.meta, incomingShare)
        if (!alive) return
        setActiveProject(received)
        setHistory(createHistory(incomingShare))
        try {
          localStorage.setItem(LAST_PROJECT_KEY, received.id)
        } catch {}
        flashToast(`Opened shared project: ${incomingShare.name}`)
        // Clean docz from hash without reloading
        window.history.replaceState(null, "", "#/builders/studio")
      } else if (initial.doc) {
        setActiveProject(initial.meta)
        setHistory(createHistory({ ...initial.doc, theme: structuredClone(activeTheme) }))
      }
    })()
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Bind atomic ProjectSaver whenever activeProject changes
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

  // Push document edits into atomic saver
  useEffect(() => {
    saverRef.current?.push(doc)
  }, [doc])

  // Live MCP Agent Bridge (?build=<id> + SSE in dev mode only so static builds have zero 404s)
  useEffect(() => {
    if (!import.meta.env.DEV) return
    let alive = true
    const syncBuild = async () => {
      const targetId = readBuildQueryParam()
      if (!targetId) return
      const builds = await fetchAgentBuilds()
      if (!alive) return
      const match = builds.find((b) => b.id === targetId)
      if (!match) return
      const stamp = `${match.id}:${match.updatedAt}`
      if (stamp === lastAgentStamp.current) return
      lastAgentStamp.current = stamp
      setHistory(createHistory(match.doc))
      setSelection(null)
      if (match.doc.theme && onApplyTheme) onApplyTheme(match.doc.theme)
    }
    void syncBuild()
    const unsub = subscribeAgentBuilds(() => void syncBuild())
    const onHash = () => {
      lastAgentStamp.current = ""
      void syncBuild()
    }
    window.addEventListener("hashchange", onHash)
    return () => {
      alive = false
      unsub()
      window.removeEventListener("hashchange", onHash)
    }
  }, [onApplyTheme])

  const screenPositions = useMemo(() => defaultScreenPositions(doc), [doc])
  const overlayPositions = useMemo(() => defaultOverlayPositions(doc, screenPositions), [doc, screenPositions])

  const fitCanvas = useCallback(() => {
    const vp = viewportRef.current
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
    const pad = 72
    const rect = vp.getBoundingClientRect()
    const contentW = Math.max(320, maxX - minX)
    const contentH = Math.max(320, maxY - minY)
    const z = Math.max(MIN_ZOOM, Math.min(1.05, Math.min((rect.width - pad * 2) / contentW, (rect.height - pad * 2) / contentH)))
    const x = (rect.width - contentW * z) / 2 - minX * z
    const y = (rect.height - contentH * z) / 2 - minY * z + 18
    setView({ x, y, z })
  }, [doc.screens, doc.overlays, screenPositions, overlayPositions])

  // Auto-fit once after initial mount
  const didFitRef = useRef(false)
  useEffect(() => {
    if (didFitRef.current) return
    didFitRef.current = true
    const id = requestAnimationFrame(() => fitCanvas())
    return () => cancelAnimationFrame(id)
  }, [fitCanvas])

  const focusFrame = useCallback((pos: { x: number; y: number }, width: number, height: number) => {
    const vp = viewportRef.current
    if (!vp) return
    const rect = vp.getBoundingClientRect()
    const z = Math.min(1, Math.max(0.55, Math.min((rect.width - 140) / width, (rect.height - 160) / height)))
    setView({
      x: (rect.width - width * z) / 2 - pos.x * z,
      y: (rect.height - height * z) / 2 - pos.y * z + 12,
      z,
    })
  }, [])

  // Active Screen fallback for Export / Preview / Click-to-Add
  const activeScreenId: ScreenId = useMemo(() => {
    if (selection?.kind === "screen") return selection.screenId
    if (selection?.kind === "node") {
      // Walk up to owning screen
      let cur: NodeId = selection.nodeId
      for (let i = 0; i < 20; i++) {
        const p = findParentTarget(doc, cur)
        if (!p) break
        if (p.kind === "screen") return p.screenId
        if (p.kind === "node") cur = p.nodeId
        else break
      }
    }
    return doc.screens[0]!.id
  }, [selection, doc])

  // Role-Aware Smart Drop Handler!
  const handleSmartDrop = useCallback(
    (intent: DropIntent, payload: DragPayload) => {
      // 1. Backdrop drop -> bind directly onto Screen, Overlay, or Container (zero slot consumed!)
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

      // 2. Overlay drop -> create companion Overlay frame on spatial canvas
      if (payload.role === "overlay" && payload.entry) {
        const kind = payload.entry.overlayKind ?? "dialog"
        const btnClose: WidgetNode = {
          id: createNodeId("btn"),
          kind: "widget",
          label: "Close",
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
        if (createdId) setSelection({ kind: "overlay", overlayId: createdId })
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
            commit((cur) => moveNode(cur, movedId, { kind: "node", nodeId: intent.targetId }))
          } else if (intent.placement === "left" || intent.placement === "right") {
            // Reparent beside target node horizontally!
            commit((cur) => {
              const moving = cur.nodes[movedId]
              if (!moving) return cur
              const parent = findParentTarget(cur, movedId)
              if (!parent) return cur
              // Clone subtree removal via move/detach cleanly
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
            // Vertical insert above/below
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

        // Chrome always docks to the owning Screen root
        if (entry.role === "chrome") {
          const targetScreenId = intent.targetKind === "screen" ? intent.targetId : activeScreenId
          commit((cur) => addNode(cur, { kind: "screen", screenId: targetScreenId }, root, undefined, extra))
          setSelection({ kind: "node", nodeId: root.id })
          return
        }

        if (intent.targetKind === "screen") {
          commit((cur) => addNode(cur, { kind: "screen", screenId: intent.targetId }, root, undefined, extra))
          setSelection({ kind: "node", nodeId: root.id })
          return
        }

        if (intent.targetKind === "overlay") {
          commit((cur) => addNode(cur, { kind: "overlay", overlayId: intent.targetId }, root, undefined, extra))
          setSelection({ kind: "node", nodeId: root.id })
          return
        }

        const targetNode = doc.nodes[intent.targetId]
        if (!targetNode) return

        // Dropping into a BentoGrid wraps in a BentoTile automatically
        if (targetNode.kind === "bento-grid" && intent.placement === "inside") {
          const { tile, extra: tileExtra } = wrapInBentoTile(entry, root, targetNode)
          commit((cur) => addNode(cur, { kind: "node", nodeId: targetNode.id }, tile, undefined, { ...extra, ...tileExtra }))
          setSelection({ kind: "node", nodeId: tile.id })
          return
        }

        // Dropping inside a Container or BentoTile appends directly (building blocks naturally!)
        if (intent.placement === "inside" && (targetNode.kind === "container" || targetNode.kind === "bento-tile")) {
          commit((cur) => addNode(cur, { kind: "node", nodeId: targetNode.id }, root, undefined, extra))
          setSelection({ kind: "node", nodeId: root.id })
          return
        }

        // Dropping Left / Right of an element forms or joins a horizontal x-axis flex row!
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

        // Dropping Top / Bottom stacks cleanly on y-axis
        commit((cur) => insertStackedNode(cur, intent.targetId, root, intent.placement as "top" | "bottom", extra))
        setSelection({ kind: "node", nodeId: root.id })
      }
    },
    [doc, activeScreenId, commit, flashToast],
  )

  // Quick click-to-add from palette (respects selection context!)
  const handlePaletteClick = useCallback(
    (entry: PaletteEntry) => {
      if (entry.role === "overlay") {
        handleSmartDrop({ targetKind: "screen", targetId: activeScreenId, placement: "inside" }, { source: "palette", entry, role: entry.role })
        return
      }
      if (entry.role === "background") {
        const target: DropIntent =
          selection?.kind === "node" && doc.nodes[selection.nodeId]?.kind === "container"
            ? { targetKind: "node", targetId: selection.nodeId, placement: "inside" }
            : selection?.kind === "overlay"
              ? { targetKind: "overlay", targetId: selection.overlayId, placement: "inside" }
              : { targetKind: "screen", targetId: activeScreenId, placement: "inside" }
        handleSmartDrop(target, { source: "palette", entry, role: entry.role })
        return
      }
      if (entry.role === "chrome") {
        handleSmartDrop({ targetKind: "screen", targetId: activeScreenId, placement: "inside" }, { source: "palette", entry, role: entry.role })
        return
      }
      if (selection?.kind === "overlay") {
        handleSmartDrop({ targetKind: "overlay", targetId: selection.overlayId, placement: "inside" }, { source: "palette", entry, role: entry.role })
        return
      }
      if (selection?.kind === "node") {
        const sel = doc.nodes[selection.nodeId]
        if (sel && (sel.kind === "container" || sel.kind === "bento-grid" || sel.kind === "bento-tile")) {
          handleSmartDrop({ targetKind: "node", targetId: sel.id, placement: "inside" }, { source: "palette", entry, role: entry.role })
          return
        }
        if (sel && sel.kind === "widget" && getBlockRole(sel.blockType) === "element" && entry.role === "element") {
          handleSmartDrop({ targetKind: "node", targetId: sel.id, placement: "bottom" }, { source: "palette", entry, role: entry.role })
          return
        }
      }
      handleSmartDrop({ targetKind: "screen", targetId: activeScreenId, placement: "inside" }, { source: "palette", entry, role: entry.role })
    },
    [selection, doc, activeScreenId, handleSmartDrop],
  )

  // Panning & Zooming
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

  // Wheel pan + Ctrl/Cmd zoom around cursor
  useEffect(() => {
    const vp = viewportRef.current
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
        // Only pan canvas if not scrolling inside a scrollable body with overflow
        const scrollable = (e.target as HTMLElement | null)?.closest(".overflow-y-auto")
        if (scrollable && scrollable.scrollHeight > scrollable.clientHeight + 2) return
        e.preventDefault()
        setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }))
      }
    }
    vp.addEventListener("wheel", onWheel, { passive: false })
    return () => vp.removeEventListener("wheel", onWheel)
  }, [])

  // Keyboard shortcuts (V, H, Space, P, Undo/Redo, Delete, Duplicate, Zoom)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const inEditable = Boolean(target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable))
      if (inEditable) return

      if (e.code === "Space" && !e.repeat) {
        e.preventDefault()
        setSpacePanning(true)
        return
      }

      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault()
        setHistory((prev) => (e.shiftKey ? redoHistory(prev) : undoHistory(prev)))
        return
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault()
        setHistory((prev) => redoHistory(prev))
        return
      }
      if (mod && e.key.toLowerCase() === "d" && selection?.kind === "node") {
        e.preventDefault()
        commit((cur) => duplicateNode(cur, selection.nodeId).doc)
        return
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selection?.kind === "node") {
        e.preventDefault()
        const id = selection.nodeId
        setSelection(null)
        commit((cur) => removeNode(cur, id))
        return
      }
      if (e.key.toLowerCase() === "v" && !mod) setTool("select")
      else if (e.key.toLowerCase() === "h" && !mod) setTool("hand")
      else if (e.key.toLowerCase() === "p" && !mod) setPreviewOpen((v) => !v)
      else if (e.key === "0" && !mod) fitCanvas()
      else if ((e.key === "=" || e.key === "+") && !mod) setView((v) => ({ ...v, z: Math.min(MAX_ZOOM, v.z * 1.15) }))
      else if (e.key === "-" && !mod) setView((v) => ({ ...v, z: Math.max(MIN_ZOOM, v.z / 1.15) }))
      else if (e.key === "Escape") {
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
  }, [selection, commit, fitCanvas])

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
    const n = doc.screens.length + 1
    let newId: ScreenId = ""
    commit((cur) => {
      const topBar: WidgetNode = {
        id: createNodeId("bar"),
        kind: "widget",
        label: "Top App Bar",
        blockType: "top-bar",
        props: { title: `Screen ${n}`, leadingIcon: "arrow-left", trailingIcon: "", size: "md", bordered: true },
        actions: { leading: { kind: "back", transition: "slide" } },
      }
      const added = addScreen(cur, {
        slug: `screen-${n}`,
        title: `Screen ${n}`,
        route: `/screen-${n}`,
        device: "phone",
        canvasPos: { x: maxX + FRAME_GAP, y: 0 },
        rootIds: [topBar.id],
        layout: { surface: "flat", density: "comfortable", maxWidth: "full", padding: "md" },
      })
      newId = added.screenId
      return { ...added.doc, nodes: { ...added.doc.nodes, [topBar.id]: topBar } }
    })
    if (newId) setSelection({ kind: "screen", screenId: newId })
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
    if (createdId) setSelection({ kind: "overlay", overlayId: createdId })
  }

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return PALETTE_SECTIONS
    return PALETTE_SECTIONS.map((s) => ({
      ...s,
      entries: s.entries.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          (e.subtitle ?? "").toLowerCase().includes(q) ||
          e.role.includes(q),
      ),
    })).filter((s) => s.entries.length > 0)
  }, [searchQuery])

  const effectivePan = tool === "hand" || spacePanning
  const activeBreakpoint: Breakpoint =
    DEVICE_FRAME_DIMENSIONS[doc.screens.find((s) => s.id === activeScreenId)?.device ?? "tablet"].breakpoint

  return (
    <div className="bg-[var(--ui-surface,var(--background))] text-foreground relative flex h-full min-h-0 w-full overflow-hidden">
      {/* LEFT ICON RAIL + COLLAPSIBLE PARTS / LAYERS PANEL */}
      <aside className="border-border bg-[var(--ui-panel,var(--card))] z-20 flex h-full shrink-0 border-r">
        {/* Crisp vertical icon rail */}
        <div className="border-border flex w-12 flex-col items-center gap-1.5 border-r py-2.5">
          {sidebarHidden && onOpenSidebar ? (
            <button
              type="button"
              onClick={onOpenSidebar}
              title="Open Studio Sidebar"
              className="text-muted-foreground hover:bg-muted hover:text-foreground mb-1 inline-flex size-8 items-center justify-center rounded-[var(--ui-radius-control)]"
            >
              <PanelLeftOpen className="size-4" />
            </button>
          ) : (
            <a href="#/" title="n_h Studio" className="mb-1 inline-flex size-8 items-center justify-center">
              <NavinHillLogo variant="icon" className="size-4" />
            </a>
          )}
          <button
            type="button"
            title="Parts Palette"
            onClick={() => {
              if (leftOpen && leftTab === "parts") setLeftOpen(false)
              else {
                setLeftTab("parts")
                setLeftOpen(true)
              }
            }}
            className={
              "inline-flex size-8 items-center justify-center rounded-[var(--ui-radius-control)] transition-colors " +
              (leftOpen && leftTab === "parts"
                ? "bg-primary/14 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground")
            }
          >
            <Plus className="size-4" />
          </button>
          <button
            type="button"
            title="Layers & Screens"
            onClick={() => {
              if (leftOpen && leftTab === "layers") setLeftOpen(false)
              else {
                setLeftTab("layers")
                setLeftOpen(true)
              }
            }}
            className={
              "inline-flex size-8 items-center justify-center rounded-[var(--ui-radius-control)] transition-colors " +
              (leftOpen && leftTab === "layers"
                ? "bg-primary/14 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground")
            }
          >
            <Layers className="size-4" />
          </button>
          <div className="flex-1" />
          <button
            type="button"
            title="Projects"
            onClick={() => setProjectsOpen(true)}
            className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-8 items-center justify-center rounded-[var(--ui-radius-control)]"
          >
            <FolderOpen className="size-4" />
          </button>
        </div>

        {/* Left Panel Drawer */}
        {leftOpen ? (
          <div className="flex h-full w-64 flex-col overflow-hidden">
            <div className="border-border flex h-11 shrink-0 items-center justify-between border-b px-3">
              <span className="font-heading text-xs font-semibold">
                {leftTab === "parts" ? "Parts" : "Layers"}
              </span>
              <button
                type="button"
                onClick={() => setLeftOpen(false)}
                title="Collapse panel"
                className="text-muted-foreground hover:text-foreground inline-flex size-6 items-center justify-center rounded-[var(--ui-radius-control)]"
              >
                <PanelLeft className="size-3.5" />
              </button>
            </div>

            {leftTab === "parts" ? (
              <>
                <div className="border-border shrink-0 border-b p-2.5">
                  <div className="relative">
                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search parts, chrome, backdrops..."
                      className="h-8 pl-8 text-xs"
                    />
                  </div>
                </div>
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-2.5">
                  {filteredSections.map((section) => {
                    const expanded = searchQuery.trim().length > 0 || openSections.has(section.id)
                    return (
                      <div key={section.id} className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenSections((prev) => {
                              const next = new Set(prev)
                              if (next.has(section.id)) next.delete(section.id)
                              else next.add(section.id)
                              return next
                            })
                          }
                          className="text-muted-foreground hover:text-foreground flex w-full items-center justify-between px-1 text-[11px] font-medium"
                        >
                          <span>{section.title}</span>
                          {expanded ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                        </button>
                        {expanded ? (
                          <div className="grid grid-cols-2 gap-1.5">
                            {section.entries.map((entry) => (
                              <button
                                key={entry.id}
                                type="button"
                                draggable
                                onDragStart={(e) => {
                                  e.dataTransfer.setData("text/plain", entry.id)
                                  e.dataTransfer.effectAllowed = "copy"
                                  setActiveDrag({ source: "palette", entry, role: entry.role })
                                }}
                                onDragEnd={() => setActiveDrag(null)}
                                onClick={() => handlePaletteClick(entry)}
                                title={entry.subtitle ? `${entry.title} — ${entry.subtitle}` : entry.title}
                                className="border-border/80 bg-background/70 hover:border-primary/60 hover:bg-accent/35 group flex flex-col items-center justify-center gap-1.5 rounded-[var(--ui-radius-panel)] border px-2 py-2.5 text-center transition-colors active:cursor-grabbing"
                              >
                                <span className="text-muted-foreground group-hover:text-primary inline-flex size-6 items-center justify-center transition-colors">
                                  <BuilderIcon name={entry.icon || (entry.role === "background" ? "sparkles" : "layers")} className="size-4" />
                                </span>
                                <span className="line-clamp-2 text-[11px] leading-tight font-medium">{entry.title}</span>
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </>
            ) : (
              <div className="min-h-0 flex-1 overflow-y-auto">
                <LayersTree
                  doc={doc}
                  selection={selection}
                  onSelect={(sel) => {
                    setSelection(sel)
                    setRightOpen(true)
                  }}
                  onFocusFrame={focusFrame}
                />
              </div>
            )}
          </div>
        ) : null}
      </aside>

      {/* CENTER SPATIAL PAN & ZOOM CANVAS */}
      <div
        ref={viewportRef}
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
        onDragOver={(e) => {
          if (activeDrag?.role === "overlay") {
            e.preventDefault()
          }
        }}
        onDrop={(e) => {
          if (activeDrag?.role === "overlay") {
            e.preventDefault()
            handleSmartDrop({ targetKind: "screen", targetId: activeScreenId, placement: "inside" }, activeDrag)
            setActiveDrag(null)
          }
        }}
        className={
          "relative min-w-0 flex-1 overflow-hidden select-none " +
          (effectivePan ? "cursor-grab active:cursor-grabbing" : "cursor-default")
        }
        style={{
          backgroundImage: "radial-gradient(color-mix(in oklch, var(--foreground) 11%, transparent) 1px, transparent 1px)",
          backgroundSize: `${Math.max(12, 20 * view.z)}px ${Math.max(12, 20 * view.z)}px`,
          backgroundPosition: `${view.x}px ${view.y}px`,
        }}
      >
        {/* TOP FLOATING TOOLBAR PILL (compact icon-first pill bar, fits cleanly at any viewport) */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-none absolute top-3 right-3 left-3 z-40 flex items-center justify-between gap-1.5"
        >
          {/* Project title pill on top-left */}
          <button
            type="button"
            onClick={() => setProjectsOpen(true)}
            title="Switch or manage projects"
            className="bg-card/92 border-border pointer-events-auto flex h-9 max-w-36 shrink items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold shadow-[var(--shadow-md)] backdrop-blur-md transition-colors hover:border-primary/50"
          >
            <FolderOpen className="text-primary size-3.5 shrink-0" />
            <span className="truncate">{doc.name}</span>
          </button>

          {/* Center floating pill bar */}
          <div className="bg-card/92 border-border pointer-events-auto flex h-9 shrink-0 items-center gap-0.5 rounded-full border px-1 shadow-[var(--shadow-md)] backdrop-blur-md">
            <button
              type="button"
              title="Select tool (V)"
              onClick={() => setTool("select")}
              className={
                "inline-flex size-7 items-center justify-center rounded-full transition-colors " +
                (tool === "select" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")
              }
            >
              <MousePointer2 className="size-3.5" />
            </button>
            <button
              type="button"
              title="Hand pan tool (H or Space)"
              onClick={() => setTool("hand")}
              className={
                "inline-flex size-7 items-center justify-center rounded-full transition-colors " +
                (tool === "hand" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")
              }
            >
              <Hand className="size-3.5" />
            </button>

            <span className="bg-border mx-0.5 h-4 w-px" />

            <button
              type="button"
              title="Add screen"
              onClick={handleAddScreen}
              className="text-foreground/85 hover:bg-muted inline-flex size-7 items-center justify-center rounded-full transition-colors"
            >
              <Plus className="size-3.5" />
            </button>
            <button
              type="button"
              title="Add dialog or sheet overlay"
              onClick={handleAddOverlay}
              className="text-foreground/85 hover:bg-muted inline-flex size-7 items-center justify-center rounded-full transition-colors"
            >
              <Sparkles className="size-3.5" />
            </button>
            <button
              type="button"
              title="Interactive Preview (P)"
              onClick={() => setPreviewOpen(true)}
              className="bg-primary text-primary-foreground inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-medium transition-opacity hover:opacity-90"
            >
              <Play className="size-3 fill-current" />
              <span>Play</span>
            </button>

            <span className="bg-border mx-0.5 h-4 w-px" />

            <button
              type="button"
              title="Undo (Ctrl+Z)"
              disabled={!canUndo(history)}
              onClick={() => setHistory((prev) => undoHistory(prev))}
              className="text-foreground/85 hover:bg-muted inline-flex size-7 items-center justify-center rounded-full disabled:opacity-35"
            >
              <Undo2 className="size-3.5" />
            </button>
            <button
              type="button"
              title="Redo (Ctrl+Shift+Z)"
              disabled={!canRedo(history)}
              onClick={() => setHistory((prev) => redoHistory(prev))}
              className="text-foreground/85 hover:bg-muted inline-flex size-7 items-center justify-center rounded-full disabled:opacity-35"
            >
              <Redo2 className="size-3.5" />
            </button>
            <button
              type="button"
              title="Tidy active screen layout"
              onClick={() => {
                commit((cur) => tidyScreen(cur, activeScreenId))
                flashToast("Tidied screen layout")
              }}
              className="text-foreground/85 hover:bg-muted inline-flex size-7 items-center justify-center rounded-full"
            >
              <Wand2 className="size-3.5" />
            </button>
            <button
              type="button"
              title="Copy share link"
              onClick={() => void handleCopyShareLink()}
              className="text-foreground/85 hover:bg-muted inline-flex size-7 items-center justify-center rounded-full"
            >
              {shareCopied ? <Check className="text-primary size-3.5" /> : <Link2 className="size-3.5" />}
            </button>
            <button
              type="button"
              title="Export TSX, HTML+CSS, Registry CLI, Manifest or JSON"
              onClick={() => setExportOpen(true)}
              className="text-foreground/85 hover:bg-muted inline-flex size-7 items-center justify-center rounded-full"
            >
              <Download className="size-3.5" />
            </button>
          </div>

          {/* Right studio utility toggles */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-1">
            {showShellToggles ? (
              <div className="bg-card/92 border-border flex h-9 items-center gap-0.5 rounded-full border px-1 shadow-[var(--shadow-md)] backdrop-blur-md">
                <button
                  type="button"
                  title={dark ? "Switch to light mode" : "Switch to dark mode"}
                  onClick={onToggleDark}
                  className="text-foreground/85 hover:bg-muted inline-flex size-7 items-center justify-center rounded-full"
                >
                  {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
                </button>
                <button
                  type="button"
                  title="Theme Workbench"
                  onClick={onToggleWorkbench}
                  className={
                    "inline-flex size-7 items-center justify-center rounded-full transition-colors " +
                    (workbenchOpen ? "bg-primary text-primary-foreground" : "text-foreground/85 hover:bg-muted")
                  }
                >
                  <SlidersHorizontal className="size-3.5" />
                </button>
              </div>
            ) : null}
            {!rightOpen ? (
              <button
                type="button"
                title="Open Inspector"
                onClick={() => setRightOpen(true)}
                className="bg-card/92 border-border text-foreground/85 hover:bg-muted inline-flex size-9 items-center justify-center rounded-full border shadow-[var(--shadow-md)] backdrop-blur-md"
              >
                <PanelRight className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* TRANSFORMED SPATIAL STAGE */}
        <div
          ref={stageRef}
          data-canvas-bg="true"
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})`,
            transformOrigin: "0 0",
          }}
          className="absolute top-0 left-0 will-change-transform"
        >
          {/* Screens */}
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
                {/* Floating Screen Header Pill (device switcher + draggable title, just like screenshot!) */}
                <div
                  onPointerDown={(e) => {
                    if (effectivePan) return
                    setSelection({ kind: "screen", screenId: screen.id })
                    startFrameDrag(e, "screen", screen.id, pos)
                  }}
                  className="flex cursor-grab items-center justify-between gap-2 px-1 active:cursor-grabbing"
                >
                  <div className="flex items-center gap-1.5">
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      className="bg-card/95 border-border flex items-center gap-0.5 rounded-full border p-0.5 shadow-xs"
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
                            "inline-flex size-6 items-center justify-center rounded-full transition-colors " +
                            (device === id
                              ? "bg-primary text-primary-foreground"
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
                        if (selection?.kind === "screen" && selection.screenId === screen.id) setSelection(null)
                        commit((cur) => removeScreen(cur, screen.id))
                      }}
                      className="text-muted-foreground hover:text-destructive inline-flex size-6 items-center justify-center rounded-full"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  ) : null}
                </div>

                {/* Device Bezel Frame */}
                <div
                  data-flow-target={`screen:${screen.id}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelection({ kind: "screen", screenId: screen.id })
                    setSelectedLinkId(null)
                  }}
                  style={{ minHeight: dims.minHeight }}
                  className={
                    "bg-background relative flex flex-col overflow-hidden rounded-[22px] border-[3px] shadow-[var(--shadow-lg,0_16px_40px_rgba(0,0,0,0.14))] transition-all " +
                    (isScreenSelected
                      ? "border-primary ring-4 ring-primary/15"
                      : "border-foreground/20 hover:border-foreground/35")
                  }
                >
                  <ScreenSurface
                    screen={screen}
                    ctx={{
                      doc,
                      breakpoint: dims.breakpoint,
                      selectedNodeId: selection?.kind === "node" ? selection.nodeId : null,
                      activeDrag,
                      onSelectNode: (nodeId) => {
                        setSelection({ kind: "node", nodeId })
                        setSelectedLinkId(null)
                        setRightOpen(true)
                      },
                      onStartNodeDrag: (nodeId, role) => setActiveDrag({ source: "node", nodeId, role }),
                      onEndDrag: () => setActiveDrag(null),
                      onSmartDrop: (intent, payload) => {
                        handleSmartDrop(intent, payload)
                        setActiveDrag(null)
                      },
                      onDuplicateNode: (nodeId) => {
                        const res = duplicateNode(doc, nodeId)
                        commit(() => res.doc)
                        if (res.newId) setSelection({ kind: "node", nodeId: res.newId })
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

          {/* Companion Overlays (Dialog / Sheet / Drawer frames on spatial canvas) */}
          {doc.overlays.map((overlay) => {
            const pos = overlayPositions.get(overlay.id) ?? { x: 920, y: 540 }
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
                    <span className="bg-chart-2/15 text-chart-2 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase">
                      {overlay.kind}
                    </span>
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
                    className="text-muted-foreground hover:text-destructive inline-flex size-6 items-center justify-center rounded-full"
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
                      selectedNodeId: selection?.kind === "node" ? selection.nodeId : null,
                      activeDrag,
                      onSelectNode: (nodeId) => {
                        setSelection({ kind: "node", nodeId })
                        setSelectedLinkId(null)
                        setRightOpen(true)
                      },
                      onStartNodeDrag: (nodeId, role) => setActiveDrag({ source: "node", nodeId, role }),
                      onEndDrag: () => setActiveDrag(null),
                      onSmartDrop: (intent, payload) => {
                        handleSmartDrop(intent, payload)
                        setActiveDrag(null)
                      },
                      onDuplicateNode: (nodeId) => {
                        const res = duplicateNode(doc, nodeId)
                        commit(() => res.doc)
                        if (res.newId) setSelection({ kind: "node", nodeId: res.newId })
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

          {/* Interactive Cubic Bezier Flow Curves */}
          <FlowArrows
            stageRef={stageRef}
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

        {/* BOTTOM-RIGHT FLOATING CONTROLS (Flow Toggle + Zoom Pill, just like screenshot!) */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute right-4 bottom-4 z-40 flex items-center gap-2"
        >
          <button
            type="button"
            title={showFlows ? "Hide Bezier flow arrows" : "Show Bezier flow arrows"}
            onClick={() => setShowFlows((v) => !v)}
            className={
              "bg-card/92 border-border flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium shadow-[var(--shadow-md)] backdrop-blur-md transition-colors " +
              (showFlows ? "text-primary border-primary/40" : "text-muted-foreground hover:text-foreground")
            }
          >
            <GitBranch className="size-3.5" />
            Flows
          </button>

          <div className="bg-card/92 border-border flex h-9 items-center gap-0.5 rounded-full border px-1.5 shadow-[var(--shadow-md)] backdrop-blur-md">
            <button
              type="button"
              title="Zoom out (-)"
              onClick={() => setView((v) => ({ ...v, z: Math.max(MIN_ZOOM, v.z / 1.15) }))}
              className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-full"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-11 text-center font-mono text-[11px] font-medium tabular-nums">
              {Math.round(view.z * 100)}%
            </span>
            <button
              type="button"
              title="Zoom in (+)"
              onClick={() => setView((v) => ({ ...v, z: Math.min(MAX_ZOOM, v.z * 1.15) }))}
              className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-full"
            >
              <Plus className="size-3.5" />
            </button>
            <button
              type="button"
              title="Fit all screens (0)"
              onClick={fitCanvas}
              className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-full"
            >
              <Maximize2 className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Transient status toast */}
        {toastMsg ? (
          <div className="bg-popover text-popover-foreground border-border pointer-events-none absolute bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-[var(--shadow-md)]">
            {toastMsg}
          </div>
        ) : null}
      </div>

      {/* RIGHT TWO-TAB INSPECTOR (Design | Trigger) */}
      {rightOpen ? (
        <aside className="border-border bg-[var(--ui-panel,var(--card))] z-20 flex h-full w-76 shrink-0 flex-col border-l">
          <div className="border-border flex h-11 shrink-0 items-center justify-between border-b px-3">
            <span className="font-heading text-xs font-semibold">Inspector</span>
            <button
              type="button"
              title="Close inspector"
              onClick={() => setRightOpen(false)}
              className="text-muted-foreground hover:text-foreground inline-flex size-6 items-center justify-center rounded-[var(--ui-radius-control)]"
            >
              <PanelRight className="size-3.5" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <NodeInspector
              doc={doc}
              selection={selection}
              breakpoint={activeBreakpoint}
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
                commit((cur) => updateNode<BentoGridNode>(cur, gridId, (g) => ({ ...g, ...patch })))
              }
              onSetGridColumns={(gridId, cols) => commit((cur) => setBentoColumns(cur, gridId, cols))}
              onResizeTile={(tileId, patch) => commit((cur) => resizeBentoTile(cur, tileId, activeBreakpoint, patch))}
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
                const res = duplicateNode(doc, nodeId)
                commit(() => res.doc)
                if (res.newId) setSelection({ kind: "node", nodeId: res.newId })
              }}
              onDelete={(nodeId) => {
                setSelection(null)
                commit((cur) => removeNode(cur, nodeId))
              }}
              onUpdateAppMeta={(patch, groupKey) =>
                commit(
                  (cur) => ({
                    ...cur,
                    name: patch.name ?? cur.name,
                    app: { ...cur.app, ...patch },
                  }),
                  groupKey ? { groupKey } : undefined,
                )
              }
            />
          </div>
        </aside>
      ) : null}

      {/* MODALS */}
      <PreviewModal
        open={previewOpen}
        doc={doc}
        initialScreenId={activeScreenId}
        onClose={() => setPreviewOpen(false)}
      />

      <ProjectsDialog
        open={projectsOpen}
        onOpenChange={setProjectsOpen}
        backend={backend}
        activeProjectId={activeProject?.id ?? null}
        activeTheme={activeTheme}
        onSelectProject={(meta, loadedDoc) => {
          setActiveProject(meta)
          setHistory(createHistory(loadedDoc))
          setSelection(null)
          setSelectedLinkId(null)
          try {
            localStorage.setItem(LAST_PROJECT_KEY, meta.id)
          } catch {}
          requestAnimationFrame(() => fitCanvas())
        }}
      />

      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        doc={doc}
        screenId={activeScreenId}
        dark={dark}
        onImportDocument={(imported) => {
          commit(() => imported)
          setSelection(null)
          flashToast(`Imported ${imported.name}`)
        }}
      />
    </div>
  )
}
