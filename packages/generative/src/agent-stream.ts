/**
 * AgentStreamPort (roadmap P4 / B1 / B2): the ONE typed streaming contract
 * every agent backend must implement — AI SDK 7 (`ai`), AG-UI 1.0
 * (`@ag-ui/client`), CopilotKit, jami-studio, durable runs, etc.
 *
 * Design rules:
 *  - Additive evolution of the shell `ChatTransport` seam
 *    (packages/shell/src/context.ts): a plain `ChatTransport` can be adapted
 *    by emitting only `text` parts; nothing here breaks existing hosts.
 *  - Generative payloads (A2UI envelopes, prose chunks, MCP Apps `ui://`
 *    resources) travel as typed parts, never as raw vendor payloads.
 *  - Approvals are explicit decisions through the port — the stream can
 *    request approval but never grant it (intent-out, permission-in).
 *  - Zero runtime deps: types + a tiny normalize helper only.
 */

/** One streamed part of an agent turn. Discriminated on `type`. */
export type AgentStreamPart =
  | { type: "text"; text: string }
  | { type: "reasoning"; text: string }
  | { type: "tool-call"; callId: string; toolName: string; args: unknown }
  | { type: "tool-result"; callId: string; result: unknown; isError?: boolean }
  | { type: "approval-request"; requestId: string; toolName: string; args: unknown; risk?: string }
  | { type: "declarative-surface"; envelope: unknown; surfaceId?: string }
  | { type: "prose"; chunk: string }
  | { type: "mcp-app-resource"; resourceUri: string; mimeType: string; html: string }
  | { type: "plan"; steps: Array<{ id: string; title: string; status: "pending" | "in-progress" | "done" }> }
  | { type: "citation"; id: string; title: string; url?: string }
  | { type: "checkpoint"; id: string; summary: string }
  | { type: "error"; code: string; message: string }

export type AgentStreamPartType = AgentStreamPart["type"]

export interface AgentStreamRequest {
  messages: Array<{ role: "user" | "assistant" | "system"; content: string }>
  /** Optional structured context forwarded to the backend (thread id, tools, …). */
  context?: Record<string, unknown>
  signal?: AbortSignal
}

export type ApprovalDecision = "approve" | "reject"

export interface AgentStreamPort {
  /** Run one turn, emitting typed parts. Resolves when the turn completes. */
  stream(request: AgentStreamRequest, onPart: (part: AgentStreamPart) => void): Promise<void>
  /** Answer a pending approval request. Backends without HITL reject here. */
  decideApproval?(requestId: string, decision: ApprovalDecision): Promise<void>
  /** Dispatch a declarative action intent (from an A2UI surface) mid-stream. */
  dispatchAction?(intent: { actionId: string; params: Record<string, unknown>; surfaceId?: string }): Promise<void>
  /** Cancel the in-flight turn. */
  stop(): void
}

/** A part sink that fans out to typed listeners; unknown part types are ignored. */
export interface PartHandlers {
  text?: (part: Extract<AgentStreamPart, { type: "text" }>) => void
  reasoning?: (part: Extract<AgentStreamPart, { type: "reasoning" }>) => void
  "tool-call"?: (part: Extract<AgentStreamPart, { type: "tool-call" }>) => void
  "tool-result"?: (part: Extract<AgentStreamPart, { type: "tool-result" }>) => void
  "approval-request"?: (part: Extract<AgentStreamPart, { type: "approval-request" }>) => void
  "declarative-surface"?: (part: Extract<AgentStreamPart, { type: "declarative-surface" }>) => void
  prose?: (part: Extract<AgentStreamPart, { type: "prose" }>) => void
  "mcp-app-resource"?: (part: Extract<AgentStreamPart, { type: "mcp-app-resource" }>) => void
  plan?: (part: Extract<AgentStreamPart, { type: "plan" }>) => void
  citation?: (part: Extract<AgentStreamPart, { type: "citation" }>) => void
  checkpoint?: (part: Extract<AgentStreamPart, { type: "checkpoint" }>) => void
  error?: (part: Extract<AgentStreamPart, { type: "error" }>) => void
}

export function dispatchPart(part: AgentStreamPart, handlers: PartHandlers): void {
  const handler = handlers[part.type] as ((p: AgentStreamPart) => void) | undefined
  handler?.(part)
}

/** Type guard for the generative part family. */
export function isGenerativePart(part: AgentStreamPart): boolean {
  return (
    part.type === "declarative-surface" ||
    part.type === "prose" ||
    part.type === "mcp-app-resource"
  )
}

/**
 * Adapter: wrap a plain `ChatTransport` (shell seam) as an AgentStreamPort.
 * Existing hosts keep working; only `text` parts are ever emitted.
 */
export function fromChatTransport(transport: {
  stream(request: { messages: Array<{ role: "user" | "assistant" | "system"; content: string }>; signal?: AbortSignal }, onText: (delta: string) => void): Promise<void>
}): AgentStreamPort {
  return {
    async stream(request, onPart) {
      await transport.stream(
        { messages: request.messages, signal: request.signal },
        (delta) => onPart({ type: "text", text: delta }),
      )
    },
    async decideApproval() {
      throw new Error("This backend has no approval flow")
    },
    stop() {
      // ChatTransport has no cancellation of its own; callers use AbortSignal.
    },
  }
}