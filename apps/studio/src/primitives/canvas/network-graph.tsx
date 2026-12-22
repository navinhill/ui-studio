import { useEffect, useMemo, useRef, useState } from "react"
import { drag } from "d3-drag"
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force"
import { select } from "d3-selection"
import { zoom, zoomIdentity, type ZoomBehavior } from "d3-zoom"
import { Compass, Link2, Maximize2, Orbit, Search, ZoomIn, ZoomOut } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { computeStructuredGraphLayout } from "./graph-layout"

export interface NetworkGraphNode {
  id: string
  label: string
  group: string
  summary?: string
  isHub?: boolean
}

export interface NetworkGraphEdge {
  id?: string
  source: string
  target: string
  label?: string
  weight?: number
}

interface SimNode extends SimulationNodeDatum, NetworkGraphNode {
  connections: number
}

interface SimLink extends SimulationLinkDatum<SimNode> {
  label?: string
  weight: number
}

const GROUP_TONE_VARS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export interface NetworkGraphProps {
  nodes: NetworkGraphNode[]
  edges: NetworkGraphEdge[]
  height?: number
  onAddEdge?: (sourceId: string, targetId: string) => void
  className?: string
}

/**
 * Interactive D3 v7 Network Graph ported from Sherlock's NetworkGraph and wired
 * 100% to ui-studio semantic tokens (--chart-1..5, --foreground, --border, --card).
 * Supports both Structured Hub/Tier layout and Force-Directed physics, zoom/pan,
 * drag-to-pin, 1-hop neighborhood spotlight, and live Link Mode.
 */
export function NetworkGraph({
  nodes,
  edges,
  height = 460,
  onAddEdge,
  className,
}: NetworkGraphProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null)

  const [layoutMode, setLayoutMode] = useState<"structured" | "force">("structured")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeGroup, setActiveGroup] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [linkingMode, setLinkingMode] = useState(false)
  const [linkSourceId, setLinkSourceId] = useState<string | null>(null)
  const [size, setSize] = useState({ width: 720, height })

  const groups = useMemo(
    () => Array.from(new Set(nodes.map((n) => n.group))).sort(),
    [nodes],
  )
  const groupColorMap = useMemo(
    () =>
      new Map(
        groups.map((group, idx) => [group, GROUP_TONE_VARS[idx % GROUP_TONE_VARS.length]!] as const),
      ),
    [groups],
  )

  const filteredNodes = useMemo(() => {
    const q = search.trim().toLowerCase()
    return nodes.filter((node) => {
      if (activeGroup !== "all" && node.group !== activeGroup) return false
      if (q && !node.label.toLowerCase().includes(q) && !node.group.toLowerCase().includes(q)) return false
      return true
    })
  }, [activeGroup, nodes, search])

  const filteredNodeIds = useMemo(() => new Set(filteredNodes.map((n) => n.id)), [filteredNodes])
  const filteredEdges = useMemo(
    () => edges.filter((e) => filteredNodeIds.has(e.source) && filteredNodeIds.has(e.target)),
    [edges, filteredNodeIds],
  )

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) ?? null,
    [nodes, selectedId],
  )

  const neighborMap = useMemo(() => {
    const map = new Map<string, Set<string>>()
    for (const n of nodes) map.set(n.id, new Set())
    for (const e of edges) {
      map.get(e.source)?.add(e.target)
      map.get(e.target)?.add(e.source)
    }
    return map
  }, [edges, nodes])

  useEffect(() => {
    const host = containerRef.current
    if (!host) return
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect
      if (rect && rect.width > 80) {
        setSize({ width: Math.round(rect.width), height })
      }
    })
    ro.observe(host)
    return () => ro.disconnect()
  }, [height])

  useEffect(() => {
    const svgEl = svgRef.current
    if (!svgEl) return

    const degree = new Map<string, number>()
    for (const n of filteredNodes) degree.set(n.id, 0)
    for (const e of filteredEdges) {
      degree.set(e.source, (degree.get(e.source) ?? 0) + 1)
      degree.set(e.target, (degree.get(e.target) ?? 0) + 1)
    }

    const targets = computeStructuredGraphLayout(
      filteredNodes.map((n) => ({ id: n.id, connections: degree.get(n.id) ?? 0, isHub: n.isHub })),
      filteredEdges.map((e) => ({ source: e.source, target: e.target })),
      size.width,
      size.height,
    )

    const simNodes: SimNode[] = filteredNodes.map((node) => {
      const target = targets[node.id]
      return {
        ...node,
        connections: degree.get(node.id) ?? 0,
        x: target?.x ?? size.width / 2,
        y: target?.y ?? size.height / 2,
      }
    })

    const simLinks: SimLink[] = filteredEdges.map((e) => ({
      source: e.source,
      target: e.target,
      label: e.label,
      weight: e.weight ?? 1,
    }))

    const svg = select(svgEl)
    svg.selectAll("*").remove()

    const rootG = svg.append("g").attr("class", "network-root")

    const zoomBehavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.35, 3])
      .on("zoom", (event) => {
        rootG.attr("transform", event.transform.toString())
      })
    svg.call(zoomBehavior)
    zoomRef.current = zoomBehavior

    const linkGroup = rootG.append("g").attr("class", "links")
    const linkSelection = linkGroup
      .selectAll<SVGLineElement, SimLink>("line")
      .data(simLinks)
      .join("line")
      .attr("stroke", "var(--border)")
      .attr("stroke-opacity", 0.85)
      .attr("stroke-width", (d) => Math.max(1.25, Math.min(3, d.weight)))

    const nodeGroup = rootG
      .append("g")
      .attr("class", "nodes")
      .selectAll<SVGGElement, SimNode>("g")
      .data(simNodes, (d) => d.id)
      .join("g")
      .attr("cursor", "pointer")
      .on("click", (event, d) => {
        event.stopPropagation()
        if (linkingMode && onAddEdge) {
          if (!linkSourceId) {
            setLinkSourceId(d.id)
          } else if (linkSourceId !== d.id) {
            onAddEdge(linkSourceId, d.id)
            setLinkSourceId(null)
          }
          return
        }
        setSelectedId((prev) => (prev === d.id ? null : d.id))
      })

    nodeGroup
      .append("circle")
      .attr("r", (d) => (d.isHub ? 17 : 10 + Math.min(6, d.connections)))
      .attr("fill", (d) => `color-mix(in oklab, ${groupColorMap.get(d.group) ?? "var(--chart-1)"} 24%, var(--card))`)
      .attr("stroke", (d) =>
        d.id === linkSourceId
          ? "var(--destructive)"
          : d.id === selectedId
            ? "var(--primary)"
            : groupColorMap.get(d.group) ?? "var(--chart-1)",
      )
      .attr("stroke-width", (d) => (d.id === selectedId || d.id === linkSourceId ? 3 : 2))

    nodeGroup
      .append("text")
      .text((d) => d.label)
      .attr("y", (d) => (d.isHub ? 30 : 23))
      .attr("text-anchor", "middle")
      .attr("fill", "var(--foreground)")
      .attr("font-size", (d) => (d.isHub ? "11px" : "10px"))
      .attr("font-weight", (d) => (d.isHub ? "600" : "500"))
      .style("pointer-events", "none")

    const endpointId = (endpoint: string | number | SimNode) =>
      typeof endpoint === "object" ? endpoint.id : String(endpoint)
    const endpointCoord = (endpoint: string | number | SimNode, axis: "x" | "y") =>
      typeof endpoint === "object" ? (endpoint[axis] ?? 0) : 0

    const activeNeighbors = selectedId ? neighborMap.get(selectedId) : null
    if (selectedId && activeNeighbors) {
      nodeGroup.attr("opacity", (d) => (d.id === selectedId || activeNeighbors.has(d.id) ? 1 : 0.28))
      linkSelection
        .attr("stroke", (d) => {
          const s = endpointId(d.source)
          const t = endpointId(d.target)
          return s === selectedId || t === selectedId ? "var(--primary)" : "var(--border)"
        })
        .attr("stroke-opacity", (d) => {
          const s = endpointId(d.source)
          const t = endpointId(d.target)
          return s === selectedId || t === selectedId ? 1 : 0.2
        })
    }

    const simulation = forceSimulation<SimNode>(simNodes)
      .force(
        "link",
        forceLink<SimNode, SimLink>(simLinks)
          .id((d) => d.id)
          .distance(layoutMode === "structured" ? 86 : 105)
          .strength(layoutMode === "structured" ? 0.2 : 0.65),
      )
      .force("charge", forceManyBody().strength(layoutMode === "structured" ? -120 : -280))
      .force("collide", forceCollide<SimNode>().radius((d) => (d.isHub ? 34 : 26)))
      .force(
        "x",
        forceX<SimNode>((d) => targets[d.id]?.x ?? size.width / 2).strength(
          layoutMode === "structured" ? 0.42 : 0.08,
        ),
      )
      .force(
        "y",
        forceY<SimNode>((d) => targets[d.id]?.y ?? size.height / 2).strength(
          layoutMode === "structured" ? 0.42 : 0.08,
        ),
      )

    const dragBehavior = drag<SVGGElement, SimNode>()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.25).restart()
        d.fx = d.x
        d.fy = d.y
      })
      .on("drag", (event, d) => {
        d.fx = event.x
        d.fy = event.y
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0)
        d.fx = d.x
        d.fy = d.y
      })

    nodeGroup.call(dragBehavior)

    simulation.on("tick", () => {
      linkSelection
        .attr("x1", (d) => endpointCoord(d.source, "x"))
        .attr("y1", (d) => endpointCoord(d.source, "y"))
        .attr("x2", (d) => endpointCoord(d.target, "x"))
        .attr("y2", (d) => endpointCoord(d.target, "y"))

      nodeGroup.attr("transform", (d) => `translate(${d.x ?? 0},${d.y ?? 0})`)
    })

    svg.on("click", () => {
      setSelectedId(null)
      setLinkSourceId(null)
    })

    return () => {
      simulation.stop()
    }
  }, [filteredEdges, filteredNodes, groupColorMap, layoutMode, linkSourceId, linkingMode, neighborMap, onAddEdge, selectedId, size.height, size.width])

  const zoomBy = (factor: number) => {
    if (!svgRef.current || !zoomRef.current) return
    select(svgRef.current).call(zoomRef.current.scaleBy, factor)
  }

  const resetView = () => {
    if (!svgRef.current || !zoomRef.current) return
    select(svgRef.current).call(zoomRef.current.transform, zoomIdentity)
  }

  return (
    <div className={cn("border-border bg-card flex w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border", className)}>
      <div className="border-border bg-[var(--ui-panel,var(--muted)/40)] flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative w-44">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter nodes..."
              className="h-7 pl-7 text-xs"
            />
          </div>
          <Button
            type="button"
            size="xs"
            variant={layoutMode === "structured" ? "secondary" : "ghost"}
            onClick={() => setLayoutMode("structured")}
          >
            <Compass className="mr-1 size-3.5" /> Structured
          </Button>
          <Button
            type="button"
            size="xs"
            variant={layoutMode === "force" ? "secondary" : "ghost"}
            onClick={() => setLayoutMode("force")}
          >
            <Orbit className="mr-1 size-3.5" /> Force
          </Button>
          {onAddEdge ? (
            <Button
              type="button"
              size="xs"
              variant={linkingMode ? "default" : "outline"}
              onClick={() => {
                setLinkingMode((v) => !v)
                setLinkSourceId(null)
              }}
            >
              <Link2 className="mr-1 size-3.5" />
              {linkingMode ? (linkSourceId ? "Pick target..." : "Pick source...") : "Link nodes"}
            </Button>
          ) : null}
        </div>

        <div className="flex items-center gap-1">
          <Button type="button" size="icon-xs" variant="outline" aria-label="Zoom in" onClick={() => zoomBy(1.25)}>
            <ZoomIn className="size-3.5" />
          </Button>
          <Button type="button" size="icon-xs" variant="outline" aria-label="Zoom out" onClick={() => zoomBy(0.8)}>
            <ZoomOut className="size-3.5" />
          </Button>
          <Button type="button" size="icon-xs" variant="outline" aria-label="Reset zoom" onClick={resetView}>
            <Maximize2 className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-3 py-1.5 text-[11px]">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveGroup("all")}
            className={cn(
              "rounded-full px-2 py-0.5 transition-colors",
              activeGroup === "all" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
            )}
          >
            All ({nodes.length})
          </button>
          {groups.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setActiveGroup(group)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 transition-colors",
                activeGroup === group ? "bg-secondary text-secondary-foreground font-medium" : "text-muted-foreground hover:bg-muted",
              )}
            >
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: groupColorMap.get(group) }}
              />
              {group}
            </button>
          ))}
        </div>
        <span className="text-muted-foreground tabular-nums">
          {filteredNodes.length} nodes · {filteredEdges.length} edges
        </span>
      </div>

      <div className="relative grid grid-cols-1 lg:grid-cols-[1fr_230px]">
        <div ref={containerRef} style={{ height }} className="bg-background relative w-full overflow-hidden">
          <svg
            ref={svgRef}
            width={size.width}
            height={size.height}
            className="block h-full w-full"
            role="img"
            aria-label="Interactive network graph"
          />
        </div>

        <aside className="border-border bg-[var(--ui-panel,var(--card))] flex flex-col gap-2.5 border-t p-3 text-xs lg:border-t-0 lg:border-l">
          <span className="workbench-label text-[10px] text-muted-foreground">Graph inspector</span>
          {selectedNode ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{selectedNode.label}</span>
                <Badge variant="secondary">{selectedNode.group}</Badge>
              </div>
              {selectedNode.summary ? (
                <p className="text-muted-foreground leading-relaxed">{selectedNode.summary}</p>
              ) : null}
              <div className="border-border border-t pt-2">
                <span className="text-muted-foreground text-[11px]">
                  Connected ({neighborMap.get(selectedNode.id)?.size ?? 0})
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {Array.from(neighborMap.get(selectedNode.id) ?? []).map((nid) => {
                    const target = nodes.find((n) => n.id === nid)
                    return target ? (
                      <button
                        key={nid}
                        type="button"
                        onClick={() => setSelectedId(nid)}
                        className="border-border bg-card hover:border-primary/60 rounded-md border px-2 py-0.5 text-[11px]"
                      >
                        {target.label}
                      </button>
                    ) : null
                  })}
                </div>
              </div>
            </>
          ) : (
            <p className="text-muted-foreground leading-relaxed">
              Click a node to inspect its neighborhood, drag to pin coordinates, or switch between Sherlock&apos;s structured hub layout and live force physics.
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}

export const SAMPLE_GRAPH_NODES: NetworkGraphNode[] = [
  { id: "theme", label: "Theme Engine", group: "Core", isHub: true, summary: "OKLCH token generator, WCAG contrast guard, and CSS emitter." },
  { id: "builder", label: "Visual Builder", group: "Core", isHub: true, summary: "App & Bento document model with 5 export targets." },
  { id: "registry", label: "Open Registry", group: "Core", isHub: true, summary: "Framework-agnostic JSON payload catalog." },
  { id: "baseui", label: "Base UI Primitives", group: "Primitives", summary: "60+ accessible headless primitives." },
  { id: "table", label: "Pro DataTable", group: "Primitives", summary: "TanStack Table v9 with reorder, resize, pin, and export." },
  { id: "evilcharts", label: "EvilCharts", group: "Charts", summary: "Recharts + ECharts themed visualization suite." },
  { id: "tanstack", label: "TanStack Charts", group: "Charts", summary: "D3 grammar visualization primitives." },
  { id: "xyflow", label: "Workflow Canvas", group: "Canvas", summary: "MIT @xyflow/react node workflow editor." },
  { id: "d3graph", label: "Network Graph", group: "Canvas", summary: "D3 structured hub/tier relationship explorer." },
  { id: "ide", label: "IDE Workbench", group: "Apps", summary: "CodeMirror 6, FileTree, and xterm.js workspace." },
  { id: "mail", label: "Mail App", group: "Apps", summary: "Three-pane inbox and compose workspace." },
  { id: "shells", label: "App Shells", group: "Shells", summary: "7 content-agnostic navigation chrome patterns." },
]

export const SAMPLE_GRAPH_EDGES: NetworkGraphEdge[] = [
  { source: "theme", target: "baseui", weight: 2 },
  { source: "theme", target: "evilcharts", weight: 2 },
  { source: "theme", target: "tanstack", weight: 1.5 },
  { source: "theme", target: "shells", weight: 2 },
  { source: "theme", target: "builder", weight: 2.5 },
  { source: "builder", target: "registry", weight: 2 },
  { source: "builder", target: "shells", weight: 2 },
  { source: "builder", target: "table", weight: 1.5 },
  { source: "builder", target: "xyflow", weight: 1.5 },
  { source: "registry", target: "baseui", weight: 2 },
  { source: "registry", target: "evilcharts", weight: 1.5 },
  { source: "registry", target: "table", weight: 1.5 },
  { source: "shells", target: "ide", weight: 1.5 },
  { source: "shells", target: "mail", weight: 1.5 },
  { source: "xyflow", target: "d3graph", weight: 1.5 },
]

export function NetworkGraphDemo() {
  const [edges, setEdges] = useState<NetworkGraphEdge[]>(SAMPLE_GRAPH_EDGES)
  return (
    <NetworkGraph
      nodes={SAMPLE_GRAPH_NODES}
      edges={edges}
      height={440}
      onAddEdge={(source, target) =>
        setEdges((prev) =>
          prev.some((e) => (e.source === source && e.target === target) || (e.source === target && e.target === source))
            ? prev
            : [...prev, { source, target, weight: 2 }],
        )
      }
    />
  )
}
