import { useState } from "react"
import { GitBranch, Share2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  NetworkGraph,
  SAMPLE_GRAPH_EDGES,
  SAMPLE_GRAPH_NODES,
  type NetworkGraphEdge,
} from "@/primitives/canvas/network-graph"
import { NodeWorkflowCanvas } from "@/primitives/canvas/node-workflow-canvas"

export function NodeWorkflowBlock() {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="text-primary size-4" />
          <h3 className="font-heading text-base font-semibold tracking-tight">Automation Workflow</h3>
        </div>
        <Badge variant="outline">MIT · @xyflow/react</Badge>
      </div>
      <NodeWorkflowCanvas height={460} />
    </div>
  )
}

export function NetworkGraphBlock() {
  const [edges, setEdges] = useState<NetworkGraphEdge[]>(SAMPLE_GRAPH_EDGES)
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Share2 className="text-primary size-4" />
          <h3 className="font-heading text-base font-semibold tracking-tight">System Relationship Graph</h3>
        </div>
        <Badge variant="outline">MIT · D3 Structured + Force</Badge>
      </div>
      <NetworkGraph
        nodes={SAMPLE_GRAPH_NODES}
        edges={edges}
        height={460}
        onAddEdge={(source, target) =>
          setEdges((prev) =>
            prev.some((e) => (e.source === source && e.target === target) || (e.source === target && e.target === source))
              ? prev
              : [...prev, { source, target, weight: 2 }],
          )
        }
      />
    </div>
  )
}
