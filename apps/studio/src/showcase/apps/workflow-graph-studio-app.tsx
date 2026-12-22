import { useState } from "react"
import { GitBranch, Share2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  NetworkGraph,
  SAMPLE_GRAPH_EDGES,
  SAMPLE_GRAPH_NODES,
  type NetworkGraphEdge,
} from "@/primitives/canvas/network-graph"
import { NodeWorkflowCanvas } from "@/primitives/canvas/node-workflow-canvas"

/**
 * Unified Workflow & Graph Studio App combining MIT @xyflow/react pipelines
 * with the Sherlock-ported D3 structured/force NetworkGraph.
 */
export function WorkflowGraphStudioApp() {
  const [edges, setEdges] = useState<NetworkGraphEdge[]>(SAMPLE_GRAPH_EDGES)

  return (
    <div className="bg-background flex w-full flex-col gap-4 p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-lg font-semibold tracking-tight">Workflow & Graph Studio</h2>
          <p className="text-muted-foreground text-xs">
            Design node automation pipelines or explore entity relationships — 100% MIT licensed.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge variant="secondary">@xyflow/react</Badge>
          <Badge variant="outline">D3 v7 Graph</Badge>
        </div>
      </header>

      <Tabs defaultValue="workflow" className="w-full">
        <TabsList className="mb-3">
          <TabsTrigger value="workflow" className="gap-1.5">
            <GitBranch className="size-3.5" /> Automation Workflow
          </TabsTrigger>
          <TabsTrigger value="network" className="gap-1.5">
            <Share2 className="size-3.5" /> Relationship Graph
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workflow">
          <NodeWorkflowCanvas height={500} />
        </TabsContent>

        <TabsContent value="network">
          <NetworkGraph
            nodes={SAMPLE_GRAPH_NODES}
            edges={edges}
            height={500}
            onAddEdge={(source, target) =>
              setEdges((prev) =>
                prev.some(
                  (e) =>
                    (e.source === source && e.target === target) ||
                    (e.source === target && e.target === source),
                )
                  ? prev
                  : [...prev, { source, target, weight: 2 }],
              )
            }
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
