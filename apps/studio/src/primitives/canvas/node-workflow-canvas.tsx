import { useCallback, useMemo, useState } from "react"
import {
  addEdge,
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { Bot, CheckCircle2, GitBranch, Play, Plus, RotateCcw, Send, Webhook, Zap } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export type WorkflowNodeKind = "trigger" | "agent" | "action" | "condition" | "output"
export type WorkflowRunStatus = "idle" | "running" | "success"

export interface WorkflowNodeData extends Record<string, unknown> {
  label: string
  subtitle: string
  kind: WorkflowNodeKind
  status?: WorkflowRunStatus
}

export type WorkflowNode = Node<WorkflowNodeData, "studioNode">

const KIND_META: Record<
  WorkflowNodeKind,
  { badge: string; toneVar: string; icon: typeof Zap }
> = {
  trigger: { badge: "Trigger", toneVar: "var(--chart-1)", icon: Webhook },
  agent: { badge: "AI Agent", toneVar: "var(--chart-2)", icon: Bot },
  action: { badge: "Action", toneVar: "var(--chart-3)", icon: Zap },
  condition: { badge: "Branch", toneVar: "var(--chart-4)", icon: GitBranch },
  output: { badge: "Output", toneVar: "var(--chart-5)", icon: Send },
}

function StudioWorkflowNode({ data, selected }: NodeProps<WorkflowNode>) {
  const meta = KIND_META[data.kind] ?? KIND_META.action
  const Icon = meta.icon
  const status = data.status ?? "idle"

  return (
    <div
      className={cn(
        "min-w-[200px] rounded-[var(--ui-radius-panel)] border bg-card px-3 py-2.5 text-card-foreground shadow-[var(--shadow-sm)] transition-all",
        selected ? "border-primary ring-2 ring-primary/25" : "border-border",
      )}
    >
      {data.kind !== "trigger" ? (
        <Handle
          type="target"
          position={Position.Left}
          style={{ width: 9, height: 9, background: meta.toneVar, border: "2px solid var(--card)" }}
        />
      ) : null}

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="flex size-7 shrink-0 items-center justify-center rounded-[var(--ui-radius-control)]"
            style={{
              backgroundColor: `color-mix(in oklab, ${meta.toneVar} 18%, var(--card))`,
              color: meta.toneVar,
            }}
          >
            <Icon className="size-3.5" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold">{data.label}</div>
            <div className="text-muted-foreground truncate text-[11px]">{data.subtitle}</div>
          </div>
        </div>
        {status === "success" ? (
          <CheckCircle2 className="text-primary size-3.5 shrink-0" />
        ) : status === "running" ? (
          <span className="bg-primary mt-1 size-2 shrink-0 animate-ping rounded-full" />
        ) : null}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/70 pt-1.5">
        <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
          {meta.badge}
        </Badge>
        <span className="text-muted-foreground font-mono text-[10px]">{status}</span>
      </div>

      {data.kind !== "output" ? (
        <Handle
          type="source"
          position={Position.Right}
          style={{ width: 9, height: 9, background: meta.toneVar, border: "2px solid var(--card)" }}
        />
      ) : null}
    </div>
  )
}

export const DEFAULT_WORKFLOW_NODES: WorkflowNode[] = [
  {
    id: "n-trigger",
    type: "studioNode",
    position: { x: 24, y: 120 },
    data: { label: "Webhook Event", subtitle: "POST /hooks/intake", kind: "trigger", status: "idle" },
  },
  {
    id: "n-agent",
    type: "studioNode",
    position: { x: 280, y: 60 },
    data: { label: "Triage Agent", subtitle: "Classify intent & SLA", kind: "agent", status: "idle" },
  },
  {
    id: "n-cond",
    type: "studioNode",
    position: { x: 280, y: 200 },
    data: { label: "Priority Check", subtitle: "score >= 0.85", kind: "condition", status: "idle" },
  },
  {
    id: "n-action",
    type: "studioNode",
    position: { x: 545, y: 80 },
    data: { label: "Sync Registry", subtitle: "Update workspace item", kind: "action", status: "idle" },
  },
  {
    id: "n-out",
    type: "studioNode",
    position: { x: 545, y: 215 },
    data: { label: "Notify Channel", subtitle: "Dispatch digest card", kind: "output", status: "idle" },
  },
]

export const DEFAULT_WORKFLOW_EDGES: Edge[] = [
  { id: "e-1", source: "n-trigger", target: "n-agent", animated: false },
  { id: "e-2", source: "n-trigger", target: "n-cond", animated: false },
  { id: "e-3", source: "n-agent", target: "n-action", animated: false },
  { id: "e-4", source: "n-cond", target: "n-out", animated: false },
]

export interface NodeWorkflowCanvasProps {
  initialNodes?: WorkflowNode[]
  initialEdges?: Edge[]
  height?: number
  className?: string
}

/**
 * MIT-licensed @xyflow/react workflow canvas wired to ui-studio semantic tokens.
 */
export function NodeWorkflowCanvas({
  initialNodes = DEFAULT_WORKFLOW_NODES,
  initialEdges = DEFAULT_WORKFLOW_EDGES,
  height = 460,
  className,
}: NodeWorkflowCanvasProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNode>(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initialEdges)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [running, setRunning] = useState(false)

  const nodeTypes = useMemo(() => ({ studioNode: StudioWorkflowNode }), [])
  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedId) ?? null,
    [nodes, selectedId],
  )

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, animated: running }, eds))
    },
    [running, setEdges],
  )

  const addStepNode = (kind: WorkflowNodeKind) => {
    const id = `n-${Date.now().toString(36)}`
    const count = nodes.length
    const next: WorkflowNode = {
      id,
      type: "studioNode",
      position: { x: 110 + (count % 4) * 165, y: 60 + Math.floor(count / 4) * 130 },
      data: {
        label: `New ${KIND_META[kind].badge}`,
        subtitle: "Double-click to configure",
        kind,
        status: "idle",
      },
    }
    setNodes((prev) => [...prev, next])
    setSelectedId(id)
  }

  const runSimulation = () => {
    if (running) return
    setRunning(true)
    setEdges((prev) => prev.map((e) => ({ ...e, animated: true })))
    setNodes((prev) => prev.map((n) => ({ ...n, data: { ...n.data, status: "running" } })))
    window.setTimeout(() => {
      setNodes((prev) => prev.map((n) => ({ ...n, data: { ...n.data, status: "success" } })))
      setEdges((prev) => prev.map((e) => ({ ...e, animated: false })))
      setRunning(false)
    }, 1100)
  }

  const resetCanvas = () => {
    setNodes(initialNodes)
    setEdges(initialEdges)
    setSelectedId(null)
    setRunning(false)
  }

  const updateSelected = (patch: Partial<WorkflowNodeData>) => {
    if (!selectedId) return
    setNodes((prev) =>
      prev.map((node) => (node.id === selectedId ? { ...node, data: { ...node.data, ...patch } } : node)),
    )
  }

  return (
    <div className={cn("border-border bg-card flex w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border", className)}>
      <div className="border-border bg-[var(--ui-panel,var(--muted)/40)] flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["trigger", "agent", "action", "condition", "output"] as WorkflowNodeKind[]).map((kind) => (
            <Button key={kind} type="button" size="xs" variant="outline" onClick={() => addStepNode(kind)}>
              <Plus className="mr-1 size-3" />
              {KIND_META[kind].badge}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="icon-xs"
            variant="default"
            aria-label={running ? "Running simulation" : "Simulate run"}
            title={running ? "Running..." : "Simulate run"}
            disabled={running}
            onClick={runSimulation}
          >
            <Play className="size-3.5" />
          </Button>
          <Button type="button" size="icon-xs" variant="ghost" aria-label="Reset canvas" title="Reset" onClick={resetCanvas}>
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="relative grid grid-cols-1 lg:grid-cols-[1fr_240px]">
        <div style={{ height }} className="bg-background w-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => setSelectedId(node.id)}
            onPaneClick={() => setSelectedId(null)}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            proOptions={{ hideAttribution: true }}
          >
            <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="var(--border)" />
            <Controls showInteractive={false} />
            <MiniMap
              pannable
              zoomable
              nodeColor="var(--primary)"
              maskColor="color-mix(in oklab, var(--background) 70%, transparent)"
              style={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
            />
          </ReactFlow>
        </div>

        <aside className="border-border bg-[var(--ui-panel,var(--card))] flex flex-col gap-3 border-t p-3 text-xs lg:border-t-0 lg:border-l">
          <span className="workbench-label text-[10px] text-muted-foreground">Node inspector</span>
          {selectedNode ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <Label className="text-[11px]">Label</Label>
                <Input
                  value={selectedNode.data.label}
                  onChange={(e) => updateSelected({ label: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-[11px]">Subtitle</Label>
                <Input
                  value={selectedNode.data.subtitle}
                  onChange={(e) => updateSelected({ subtitle: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="text-muted-foreground flex items-center justify-between text-[11px]">
                <span>Type</span>
                <Badge variant="secondary">{KIND_META[selectedNode.data.kind].badge}</Badge>
              </div>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => {
                  setNodes((prev) => prev.filter((n) => n.id !== selectedNode.id))
                  setEdges((prev) => prev.filter((e) => e.source !== selectedNode.id && e.target !== selectedNode.id))
                  setSelectedId(null)
                }}
              >
                Remove node
              </Button>
            </div>
          ) : (
            <p className="text-muted-foreground leading-relaxed">
              Click any node to edit its label and configuration, drag handles to connect edges, or run a live simulation.
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}

export function NodeWorkflowCanvasDemo() {
  return <NodeWorkflowCanvas height={420} />
}
