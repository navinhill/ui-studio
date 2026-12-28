/**
 * MockAgentStream: a scripted `AgentStreamPort` for tests, demos, and
 * scenario fixtures. Deterministic part sequences, recorded approval
 * decisions, no network. Scenarios are plain data so snapshots stay stable.
 */

import type { AgentStreamPart, AgentStreamPort, AgentStreamRequest, ApprovalDecision } from "./agent-stream.ts"

export interface MockScenario {
  name: string
  description: string
  parts: AgentStreamPart[]
  /** Fail the turn with this error after emitting all parts (optional). */
  failWith?: { code: string; message: string }
}

export interface MockRunRecord {
  scenario: string
  emitted: AgentStreamPart[]
  approvals: Array<{ requestId: string; decision: ApprovalDecision }>
  stopped: boolean
}

export class MockAgentStream implements AgentStreamPort {
  private stopped = false
  private aborter: AbortController | null = null
  readonly approvals: Array<{ requestId: string; decision: ApprovalDecision }> = []
  readonly scenario: MockScenario

  constructor(scenario: MockScenario) {
    this.scenario = scenario
  }

  async stream(request: AgentStreamRequest, onPart: (part: AgentStreamPart) => void): Promise<void> {
    this.stopped = false
    this.aborter = new AbortController()
    for (const part of this.scenario.parts) {
      if (this.stopped || request.signal?.aborted || this.aborter.signal.aborted) return
      onPart(part)
    }
    if (this.scenario.failWith && !this.stopped) {
      onPart({ type: "error", code: this.scenario.failWith.code, message: this.scenario.failWith.message })
    }
  }

  async decideApproval(requestId: string, decision: ApprovalDecision): Promise<void> {
    this.approvals.push({ requestId, decision })
  }

  stop(): void {
    this.stopped = true
    this.aborter?.abort()
  }

  /** Snapshot of everything this run recorded (for assertions). */
  record(scenarioName: string, emitted: AgentStreamPart[]): MockRunRecord {
    return { scenario: scenarioName, emitted, approvals: [...this.approvals], stopped: this.stopped }
  }
}

// ---------------------------------------------------------------------------
// Built-in scenarios (conformance fixtures double as demos)
// ---------------------------------------------------------------------------

const dashboardScenario: MockScenario = {
  name: "dashboard",
  description: "Structured A2UI dashboard: createSurface with metric + progress + table.",
  parts: [
    { type: "text", text: "Building your operations dashboard." },
    {
      type: "declarative-surface",
      surfaceId: "ops",
      envelope: {
        surfaceId: "ops",
        catalogId: "ui-studio/default@1",
        dataModel: {
          kpi: { label: "Open Incidents", value: "3", delta: "-2 vs last week" },
          rows: [
            ["api-gateway", "healthy", "12ms"],
            ["billing", "degraded", "340ms"],
          ],
        },
        components: [
          { id: "root", component: "stack", direction: "vertical", gap: 4, children: ["k1", "p1", "t1"] },
          { id: "k1", component: "metric", label: { "@path": "/kpi/label" }, value: { "@path": "/kpi/value" }, delta: { "@path": "/kpi/delta" } },
          { id: "p1", component: "progress", label: "SLA burn", value: 62, max: 100 },
          { id: "t1", component: "table", columns: ["service", "status", "p95"], rows: { "@path": "/rows" } },
        ],
      },
    },
  ],
}

const proseWidgetsScenario: MockScenario = {
  name: "prose-widgets",
  description: "Streaming prose with inline declarative tags.",
  parts: [
    { type: "prose", chunk: "Revenue is up again this quarter — " },
    { type: "prose", chunk: '{% metric label="MRR" value="$42k" delta="+14%" /%} ' },
    { type: "prose", chunk: "and deploy health is " },
    { type: "prose", chunk: '{% progress label="CI green" value=88 max=100 /%}.' },
  ],
}

const approvalScenario: MockScenario = {
  name: "approval-gated",
  description: "A destructive tool call that must wait for an approval decision.",
  parts: [
    { type: "text", text: "This needs your approval." },
    { type: "approval-request", requestId: "req-1", toolName: "deleteWorkspace", args: { workspaceId: "ws-9" }, risk: "high" },
  ],
}

export const MOCK_SCENARIOS: Readonly<Record<string, MockScenario>> = {
  [dashboardScenario.name]: dashboardScenario,
  [proseWidgetsScenario.name]: proseWidgetsScenario,
  [approvalScenario.name]: approvalScenario,
}

export function getMockScenario(name: string): MockScenario | undefined {
  return MOCK_SCENARIOS[name]
}