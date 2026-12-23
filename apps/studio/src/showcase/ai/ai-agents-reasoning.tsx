import { useState } from "react"
import {
  Bot,
  Brain,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  Flag,
  GitCommitHorizontal,
  Layers,
  ListChecks,
  Loader2,
  ShieldAlert,
  Sparkles,
  Wrench,
  X,
} from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"

// 1. Agent, Subagent, Persona & Context Window Meter
export function AiAgentPersonaContextDemo() {
  const [persona, setPersona] = useState<"architect" | "designer" | "auditor">("architect")
  const tokensUsed = persona === "architect" ? 42800 : persona === "designer" ? 21400 : 68200
  const maxTokens = 128000
  const pct = Math.round((tokensUsed / maxTokens) * 100)

  const subagents = [
    { name: "Theme Auditor", role: "WCAG OKLCH", status: "done", duration: "1.4s" },
    { name: "Chart Compiler", role: "TanStack + Evil", status: "running", duration: "2.8s" },
    { name: "Registry Builder", role: "JSON Emit", status: "queued", duration: "—" },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">Agent · Subagent · Persona</Badge>
          <span className="inline-flex items-center gap-1 text-[11px] text-primary">
            <span className="size-2 rounded-full bg-primary animate-pulse" /> Active
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["architect", "designer", "auditor"] as const).map((p) => (
            <Button key={p} size="sm" variant={persona === p ? "default" : "outline"} className="h-7 capitalize text-xs" onClick={() => setPersona(p)}>
              <Bot className="mr-1 size-3.5" /> {p}
            </Button>
          ))}
        </div>

        <div className="space-y-2">
          {subagents.map((sa) => (
            <div key={sa.name} className="flex items-center justify-between rounded-[var(--ui-radius-control)] border border-border bg-background px-3 py-2 text-xs">
              <div className="flex items-center gap-2">
                {sa.status === "done" ? (
                  <CheckCircle2 className="size-3.5 text-primary" />
                ) : sa.status === "running" ? (
                  <Loader2 className="size-3.5 animate-spin text-primary" />
                ) : (
                  <Clock className="size-3.5 text-muted-foreground" />
                )}
                <div>
                  <div className="font-medium">{sa.name}</div>
                  <div className="text-muted-foreground text-[10px]">{sa.role}</div>
                </div>
              </div>
              <Badge variant="secondary" className="font-mono text-[10px]">{sa.duration}</Badge>
            </div>
          ))}
        </div>
      </div>

      {/* Context Window & Marker */}
      <div className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">Context · Checkpoint · Marker</Badge>
          <span className="font-mono text-xs text-muted-foreground">{pct}% used</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium"><Cpu className="size-3.5 text-primary" /> Context Window</span>
            <span className="font-mono text-muted-foreground">{tokensUsed.toLocaleString()} / {maxTokens.toLocaleString()} tok</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-[var(--ui-radius-pill)] bg-muted">
            <div className="h-full rounded-[var(--ui-radius-pill)] bg-primary transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-[var(--ui-radius-control)] border border-dashed border-border bg-background px-3 py-2.5 text-xs">
          <Flag className="size-3.5 text-primary" />
          <span className="font-medium">Checkpoint #4 · Pre-Migration Snapshot</span>
          <Button size="icon-xs" variant="ghost" aria-label="Restore checkpoint" title="Restore" className="ml-auto">
            <GitCommitHorizontal className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// 2. Chain of Thought, Reasoning, Plan, Task & Queue
export function AiReasoningPlanQueueDemo() {
  const [showThoughts, setShowThoughts] = useState(true)
  const [tasks, setTasks] = useState([
    { id: "t1", label: "Scan Cloudflare R2 navinhill-media bucket", done: true },
    { id: "t2", label: "Merge EvilCharts Recharts & ECharts engines", done: true },
    { id: "t3", label: "Wire tablecn faceted filters & spreadsheet grid", done: false },
    { id: "t4", label: "Run typecheck + library validation suite", done: false },
  ])
  const queue = [
    { id: "q1", label: "Verify mobile responsive breakpoints", priority: "Next" },
    { id: "q2", label: "Build open-code registry JSON payloads", priority: "Queued" },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Chain of Thought + Reasoning */}
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <Brain className="size-4 text-primary" /> Chain of Thought &amp; Reasoning
          </span>
          <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setShowThoughts((v) => !v)}>
            {showThoughts ? "Collapse" : "Expand"}
          </Button>
        </div>
        {showThoughts ? (
          <ol className="space-y-2 border-l-2 border-primary/40 pl-3 text-xs text-muted-foreground">
            <li><strong className="text-foreground">Step 1:</strong> Inspected `ThemeParams` schema and confirmed `selectChevrons: false` default.</li>
            <li><strong className="text-foreground">Step 2:</strong> Broadened CSS rule to suppress vendor Base UI `NativeSelect` &amp; `Combobox` chevrons.</li>
            <li><strong className="text-foreground">Step 3:</strong> Organized AI primitives into four domain subgroups with zero vendor edits.</li>
          </ol>
        ) : null}
      </div>

      {/* Plan, Task & Queue */}
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <ListChecks className="size-4 text-primary" /> Execution Plan &amp; Queue
          </span>
          <Badge variant="secondary" className="font-mono text-[10px]">
            {tasks.filter((t) => t.done).length}/{tasks.length} done
          </Badge>
        </div>
        <div className="space-y-1.5">
          {tasks.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
              className="flex w-full items-center gap-2 rounded-[var(--ui-radius-control)] border border-border/70 bg-background px-2.5 py-1.5 text-left text-xs hover:bg-[var(--ui-control-hover-bg)]"
            >
              <span className={"inline-flex size-4 items-center justify-center rounded-full border " + (t.done ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                {t.done ? <Check className="size-2.5" /> : null}
              </span>
              <span className={t.done ? "text-muted-foreground line-through" : ""}>{t.label}</span>
            </button>
          ))}
        </div>
        <div className="border-t border-border/60 pt-2">
          <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Queued follow-ups</div>
          <div className="flex flex-wrap gap-1.5">
            {queue.map((q) => (
              <Badge key={q.id} variant="outline" className="text-[10px]">
                <Layers className="mr-1 size-2.5" /> {q.label}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// 3. Tool Call, Trace & Human-in-the-Loop Confirmation
export function AiToolTraceConfirmationDemo() {
  const [decision, setDecision] = useState<"pending" | "approved" | "denied">("pending")

  const spans = [
    { name: "agent.plan", ms: 180, offset: 0, width: 22 },
    { name: "tool.storage_list(navinhill-media)", ms: 340, offset: 22, width: 38 },
    { name: "tool.write_file(NavinHillLogo.tsx)", ms: 210, offset: 60, width: 25 },
    { name: "verify.typecheck", ms: 140, offset: 85, width: 15 },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Tool & Trace */}
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <Wrench className="size-3.5 text-primary" /> Tool Execution &amp; Span Trace
          </span>
          <Badge variant="outline" className="font-mono text-[10px]">870 ms total</Badge>
        </div>
        <div className="space-y-2">
          {spans.map((sp) => (
            <div key={sp.name} className="space-y-1 text-[11px]">
              <div className="flex justify-between font-mono">
                <span className="truncate">{sp.name}</span>
                <span className="text-muted-foreground">{sp.ms}ms</span>
              </div>
              <div className="relative h-2 rounded-[var(--ui-radius-pill)] bg-muted">
                <div
                  className="absolute inset-y-0 rounded-[var(--ui-radius-pill)] bg-primary"
                  style={{ left: `${sp.offset}%`, width: `${sp.width}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Human Confirmation Gate */}
      <div className="flex flex-col justify-between gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-4 text-primary" />
          <span className="text-xs font-semibold">Tool Approval Confirmation</span>
        </div>
        <div className="rounded-[var(--ui-radius-control)] border border-border bg-background p-3 font-mono text-[11px]">
          <div className="text-muted-foreground">tool: deploy_registry_bundle</div>
          <div>target: apps/studio/public/r/</div>
          <div>files: 148 open-code JSON payloads</div>
        </div>
        {decision === "pending" ? (
          <div className="flex items-center gap-2">
            <Button size="sm" className="h-8 gap-1.5 text-xs" onClick={() => setDecision("approved")}>
              <Check className="size-3.5" /> Approve &amp; Run
            </Button>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs" onClick={() => setDecision("denied")}>
              <X className="size-3.5" /> Reject
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs">
            <Badge variant={decision === "approved" ? "default" : "destructive"} className="gap-1">
              <Sparkles className="size-3" /> {decision === "approved" ? "Approved by reviewer" : "Rejected by reviewer"}
            </Badge>
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setDecision("pending")}>
              Reset
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
