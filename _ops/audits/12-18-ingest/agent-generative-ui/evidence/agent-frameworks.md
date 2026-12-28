Agent is idle (waiting for messages). agent_id: eee3dc7f-368b-44aa-8b6f-a8c691fe4c88, agent_type: research, status: idle, description: Audit agent UI frameworks, elapsed: 571s, total_turns: 1

[Turn 0]
# UI Studio integration audit

## Executive summary

**Verified:** The three projects are complementary, not interchangeable. **AI SDK** provides the strongest provider-neutral tool/agent loop and UI-message streaming contracts, but its normal UI layer is headless and has no general component catalog. **CopilotKit** provides a complete frontend–runtime–agent stack around **AG-UI**, with the broadest set of generative-UI variants, but also the most runtime coupling and several experimental or high-trust rendering surfaces. **assistant-ui** provides the strongest chat primitives, runtime adapters, tool renderer registry, and approval UI model, but its canonical message schema is internal to assistant-ui rather than a universal wire protocol.

**Recommendation:** UI Studio should own a small, versioned, protocol-neutral message/tool/UI catalog model; use AI SDK and AG-UI through separate adapters; optionally use assistant-ui for presentation; and select exactly one MCP Apps host. Do not unify AI SDK tool parts, AG-UI messages/events, and assistant-ui `ThreadMessage` objects by casting them into one another. Important dependency boundaries include CopilotKit Runtime’s AI SDK v6 range versus the audited AI SDK/assistant-ui v7 integration, and CopilotKit’s A2UI 1.0 catalog Zod 3 requirement versus assistant-ui’s Zod 4 packages.

### Evidence labels and scope

- **[V] Verified** — checked against the pinned source and/or current official documentation.
- **[I] Inference/recommendation** — architectural conclusion, not a claim made by upstream.
- **[U] Unknown** — not established within the scoped audit.
- Source was examined at the exact requested SHAs. Official documentation was retrieved currently, so documentation statements are not implicitly claims about every historical release.
- The audit focused on UI contracts, runtimes, tools, generative UI, registries, MCP/skills, distribution, and security—not unrelated provider implementations. No files were edited and no runtime tests were run.

| Repository / pinned revision | Purpose and maturity | License / maintenance evidence |
|---|---|---|
| `jamesnavinhill/ai` at [`7309a1…`](https://github.com/jamesnavinhill/ai/commit/7309a128ddb74a5a4506331ce6a1b88b55e369c4) | **[V]** Provider-neutral AI/tool/agent toolkit with optional headless UI hooks. Pinned packages include `ai@7.1.21` and `@ai-sdk/react@4.0.217`. AI SDK UI is the production-recommended UI path; RSC is explicitly experimental. [Manifest](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/package.json#L2-L17), [React manifest](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/react/package.json#L1-L7), [RSC docs](https://ai-sdk.dev/docs/ai-sdk-rsc/overview). | **[V]** Apache-2.0; pinned commit dated 2026-12-28 and fork parent is `vercel/ai`. [License](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/LICENSE#L1-L13). |
| `jamesnavinhill/CopilotKit` at [`922acb…`](https://github.com/jamesnavinhill/CopilotKit/commit/922acb9a4d4d6708f43b92ede3b5a38c340d8671) | **[V]** Full AG-UI application stack. Package version is `1.93.2`, while current APIs are imported from `/v2`; v1 and `@copilotkit/react-ui` are deprecated. Some A2UI/components APIs remain experimental. [Manifest](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/package.json#L1-L19), [v2 migration](https://docs.copilotkit.ai/migrate/v2), [components status](https://docs.copilotkit.ai/generative-ui/components). | **[V]** MIT for open-source SDK/runtime; Intelligence and Showcase have separate terms. Pinned commit dated 2026-12-26. [License](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/LICENSE#L1-L21), [OSS vs Intelligence](https://docs.copilotkit.ai/concepts/oss-vs-enterprise). |
| `jamesnavinhill/assistant-ui` at [`f4f2c9…`](https://github.com/jamesnavinhill/assistant-ui/commit/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe) | **[V]** Production-oriented chat components and runtimes, but still pre-1.0: `@assistant-ui/react@0.16.0`, `@assistant-ui/core@0.3.47`, `@assistant-ui/generative-ui@0.0.20`. `unstable_` APIs may change even in patch releases. [React manifest](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/react/package.json#L1-L40), [stability policy](https://www.assistant-ui.com/docs/migrations/stability). | **[V]** MIT; pinned commit dated 2026-12-28 and fork parent is `assistant-ui/assistant-ui`. [License](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/LICENSE#L1-L21). |

---

# 1. AI SDK — verified findings

## 1.1 Architecture, packages, protocols, and providers

- **[V] Package boundaries.** `ai` contains generation, tool loops, UI-message state, stream protocols, and transports; `@ai-sdk/react` supplies optional React hooks; `@ai-sdk/mcp` supplies MCP clients and MCP Apps helpers; `@ai-sdk/rsc` is a separate experimental React Server Components surface. The `ai` package deliberately exports a browser-safe `ai/ui` subpath so client bundles need not include server generation or gateway code. [Package exports](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/package.json#L46-L72), [AI SDK UI overview](https://ai-sdk.dev/docs/ai-sdk-ui/overview), [RSC overview](https://ai-sdk.dev/docs/ai-sdk-rsc/overview).

- **[V] Provider model.** Core abstracts language-model differences behind a provider specification, with first-party providers including OpenAI, Anthropic, Google, Bedrock, Mistral, xAI, and others, plus OpenAI-compatible and custom providers. This is provider neutrality at the model-call layer, not a standard agent-event protocol. [Providers and models](https://ai-sdk.dev/docs/foundations/providers-and-models), [package description](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/package.json#L2-L6).

- **[V] UI transports.** The audited UI supports SSE data streams, plain-text streams, HTTP transport customization, persistent WebSocket transport, in-process `DirectChatTransport`, and workflow-aware transport. `HttpChatTransport` exposes resolvable headers, credentials, body, custom `fetch`, and request-preparation hooks. [Transport source](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui/http-chat-transport.ts#L75-L126), [request execution](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui/http-chat-transport.ts#L158-L229), [transport docs](https://ai-sdk.dev/docs/ai-sdk-ui/transport).

- **[V] Agent boundary.** `ToolLoopAgent` wraps `generateText`/`streamText`, exposing typed tools and generate/stream methods; it is not a separate UI protocol. [Agent interface](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/agent/agent.ts#L178-L219), [loop implementation](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/agent/tool-loop-agent.ts#L214-L236), [agent loop documentation](https://ai-sdk.dev/docs/agents/building-agents).

## 1.2 Tool definition, execution, approval, and HITL

- **[V] Tool contract.** Function tools have an input schema and optional `execute`; omitting `execute` supports forwarding the call to a client or queue. Additional fields include output schema, title, fixed or dynamic description, strict mode, examples, streaming-input callbacks, and model-output conversion. [Tool fields](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/provider-utils/src/types/tool.ts#L28-L49), [schema and approval fields](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/provider-utils/src/types/tool.ts#L85-L136), [description and strict fields](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/provider-utils/src/types/tool.ts#L203-L236), [tool-calling docs](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling).

- **[V] Three UI execution patterns.** AI SDK UI distinguishes automatically executed server tools, client tools handled through `onToolCall` plus `addToolOutput`, and interactive tools whose UI collects a result before another turn. `sendAutomaticallyWhen` controls automatic continuation. [Official UI tool flow](https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage).

- **[V] Server approval is a two-call continuation, not a suspended model invocation.** `toolApproval` supports no approval, automatic approval/denial, and explicit user approval. The first call emits an approval request; the application adds an approval response and calls the model again. Provider-executed tools bypass local AI SDK approval policy. [Approval documentation](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling#tool-execution-approval).

- **[V] Approval integrity.** When a secret is configured, the server verifies an HMAC over approval ID, tool-call ID, tool name, and input digest, then revalidates the input schema and approval policy. Without that secret, client-posted approval history must not be treated as proof that the server requested the call. [Signature construction](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/generate-text/tool-approval-signature.ts#L28-L76), [verification and revalidation](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/generate-text/validate-tool-approvals.ts#L22-L46), [signature checks](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/generate-text/validate-tool-approvals.ts#L89-L121).

## 1.3 UI message and streaming contracts — the key distinction

- **[V] `UIMessage` is a UI-facing persisted/renderable structure, not `ModelMessage`.** It contains `id`, `role`, optional typed metadata, and an ordered `parts` array. Parts include text, reasoning, static and dynamic tool invocations, sources, files, custom provider content, `data-${name}` application data, steering messages, and step boundaries. [Message definition](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui/ui-messages.ts#L43-L94), [data parts](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui/ui-messages.ts#L279-L292).

- **[V] Static tool parts are named `tool-${toolName}`; dynamic tools use `type: "dynamic-tool"` plus `toolName`.** Each invocation correlates by `toolCallId` and carries both input and eventual output in the same part. The state machine is:
  `input-streaming → input-available → approval-requested/responded → output-available | output-error | output-denied`.
  Approval metadata can include an opaque descriptor, reason, automatic marker, signature, and original schema input. [Static tool states](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui/ui-messages.ts#L312-L443), [dynamic tool definition](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui/ui-messages.ts#L445-L478).

- **[V] Persistence edge case.** A dynamic part can carry `dynamic: false` to preserve that it originated as a static tool whose schema became unavailable or incompatible. UI Studio should preserve this rather than “simplifying” every unknown tool into an untyped permanent value. [Dynamic-origin metadata](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui/ui-messages.ts#L451-L460).

- **[V] `UIMessageChunk` is the streaming event union, distinct from the durable message.** It has text/reasoning start–delta–end events, tool-input start/delta/available, approval request/response, output available/error/denied, sources/files, steps, metadata, abort, and custom `data-*` events. [Chunk union](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui-message-stream/ui-message-chunks.ts#L264-L390), [lifecycle chunks](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui-message-stream/ui-message-chunks.ts#L429-L459).

- **[V] Wire framing.** The data protocol uses SSE with `x-vercel-ai-ui-message-stream: v1` and a final `[DONE]`; plain-text streaming cannot carry tools or structured data. [Stream protocol](https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol).

- **[V] Validation.** `validateUIMessages` can validate metadata, custom data parts, and tool inputs/outputs. Structural validation stops at the first invalid element, and the SDK imposes no message-count limit—request size and history limits remain application responsibilities. [Validation source](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui/validate-ui-messages.ts#L322-L360), [official reference](https://ai-sdk.dev/docs/reference/ai-sdk-core/validate-ui-messages).

## 1.4 Generative UI, registry, MCP, skills, and progressive disclosure

- **[V] Normal AI SDK UI has no catalog/composition registry.** Applications render their own components by switching on `message.parts`, tool names, and tool states. That is controlled tool UI, not a model-composable UI schema. [Official rendering example](https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage).

- **[V] RSC is a separate generative-UI model.** `streamUI`, `createStreamableUI`, `useUIState`, and `useAIState` stream server-rendered React state/components. It is explicitly experimental and AI SDK UI is recommended for production. [RSC overview](https://ai-sdk.dev/docs/ai-sdk-rsc/overview).

- **[V] MCP tools and MCP Apps are separate layers.** MCP supports HTTP, SSE, local stdio, custom transport, and experimental WebMCP. MCP Apps adds `ui://` HTML resources, model/app visibility filtering, resource reading, a React iframe renderer, and a JSON-RPC host bridge. [MCP tools](https://ai-sdk.dev/docs/ai-sdk-core/mcp-tools), [MCP Apps](https://ai-sdk.dev/docs/ai-sdk-core/mcp-apps).

- **[V] Explicit progressive tool disclosure exists.** `toolSearch()` searches deferred tools by name/description and exposes matches on the next model step; code mode can preserve the provider-visible tool-definition prefix. It works with MCP tools marked `deferLoading: true`. [Implementation](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/tool-search/tool-search.ts#L20-L90), [official tool-search guide](https://ai-sdk.dev/docs/ai-sdk-core/tool-search).

- **[V] “Skills” has two non-UI meanings.** `uploadSkill` uploads provider-hosted skill bundles, currently documented for Anthropic and OpenAI; Harness skills are reusable instruction bundles discoverable on demand. Neither is a UI component registry. [Skill uploads](https://ai-sdk.dev/docs/ai-sdk-core/skill-uploads), [Harness skills](https://ai-sdk.dev/docs/ai-sdk-harnesses/skills).

## 1.5 Rendering trust, accessibility, limitations, and extraction

- **[V] MCP App HTML is explicitly untrusted.** The recommended design uses a sandboxed iframe, ideally through a separate-origin sandbox proxy, validates every app-initiated call, and keeps app-only tools away from the model. The inner frame defaults to `allow-scripts allow-forms`, without same-origin access; CSP source origins are reduced to validated HTTPS/WSS origins. [Sandbox constants and CSP](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/react/src/mcp-apps/sandbox.ts#L47-L95), [security best practices](https://ai-sdk.dev/docs/ai-sdk-core/mcp-apps#best-practices).

- **[I] Accessibility is application-owned in ordinary AI SDK UI.** The hooks and message contracts do not supply a complete styled chat or an accessibility conformance layer; UI Studio must supply semantic controls, focus management, live-region behavior, keyboard interaction, and markdown/link policies.

- **[I] Best extraction/dependency boundary.**
  - Consume `ai`, `@ai-sdk/react`, and optionally `@ai-sdk/mcp` as upstream dependencies.
  - Write a UI Studio adapter for `UIMessage`, `UIMessageChunk`, tool states, and `data-*`; do not copy the stream reducer or fork provider code.
  - Keep UI Studio’s tool renderer/catalog registry independent and map `tool-*`, `dynamic-tool`, and `data-*` into it.
  - Reuse upstream `toolSearch`, approval signing, and transport lifecycle behavior rather than reimplementing them.
  - Do not base a new production UI Studio core on experimental RSC.

---

# 2. CopilotKit — verified findings

## 2.1 Architecture, protocols, and package boundaries

- **[V] Three-layer architecture.** CopilotKit consists of framework-native frontends, a runtime mounted in the application server, and an AG-UI-compatible agent. The runtime brokers authentication, frontend tools, and the AG-UI event stream. [Architecture](https://docs.copilotkit.ai/concepts/architecture).

- **[V] Current boundaries.** `@copilotkit/core` holds the framework-neutral client/runtime state; `@copilotkit/react-core/v2` now includes hooks and chat; `@copilotkit/runtime/v2` hosts agents and middleware; `@copilotkit/shared/generative-ui` holds framework-free A2UI types; separate packages provide A2UI and MCP Apps rendering. [React dependencies and `/v2` export](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/package.json#L36-L49), [runtime AG-UI dependencies](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/runtime/package.json#L84-L108), [v2 migration](https://docs.copilotkit.ai/migrate/v2).

- **[V] Agent support.** AG-UI is the primary protocol. Officially documented backends include the Built-in Agent, LangChain/LangGraph, Mastra, CrewAI, Pydantic AI, Microsoft Agent Framework, and custom AG-UI implementations. The Built-in Agent can use AI-SDK models. [Architecture](https://docs.copilotkit.ai/concepts/architecture), [integration catalog](https://docs.copilotkit.ai/), [OSS capabilities](https://docs.copilotkit.ai/concepts/oss-vs-enterprise).

- **[V] AG-UI is transport-agnostic and event-oriented.** It covers run/step lifecycle, text and tool streaming, state snapshots/deltas, activities, reasoning, and custom events. CopilotKit pins `@ag-ui/client` and `@ag-ui/core` to `1.0.5`. [Dependency pin](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/core/package.json#L44-L56), [AG-UI events](https://docs.ag-ui.com/concepts/events), [AG-UI architecture](https://docs.ag-ui.com/concepts/architecture).

## 2.2 AG-UI messages versus AI SDK messages

- **[V] AG-UI’s durable history is message-oriented, not AI SDK’s ordered-parts model.** Assistant messages contain optional text plus `toolCalls[]`; each tool call stores a JSON-encoded argument string. Tool results are separate `role: "tool"` messages correlated by `toolCallId`. [AG-UI messages](https://docs.ag-ui.com/concepts/messages).

- **[V] Activity messages are frontend-only.** `role: "activity"` plus `activityType` and structured `content` supports progress and custom UI; activity messages are not forwarded to the model. Reasoning messages are also separate message objects. [AG-UI activity and reasoning messages](https://docs.ag-ui.com/concepts/messages#activity-messages).

- **[V] CopilotKit performs nontrivial correlation/repair.** Its state manager joins tool results to calls and reconciles duplicates/placeholders, while outbound filtering includes logic to avoid orphaned tool results. This demonstrates why an adapter should correlate by IDs rather than assume AI-SDK-style inline outputs. [State manager result handling](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/core/src/core/state-manager.ts#L183-L278), [outbound repair](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/core/src/agent.ts#L296-L381).

## 2.3 Frontend tools, renderers, and HITL

- **[V] `useFrontendTool` registers schema, handler, optional renderer, availability, replay behavior, and optional WebMCP exposure.** The handler executes in the browser and its result returns to the agent. **Arguments are JSON-parsed but not validated against the declared Standard Schema**, so handlers must validate untrusted input. [Registration lifecycle](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/src/v2/hooks/use-frontend-tool.tsx#L19-L52), [official reference](https://docs.copilotkit.ai/reference/hooks/useFrontendTool).

- **[V] Rendering and execution are independent.** `useComponent` wraps a frontend tool whose purpose is to render a component; `useRenderTool` only registers a named or wildcard renderer for existing frontend/backend calls. Renderers can remain registered after tool unmount so historical calls still render. [`useComponent`](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/src/v2/hooks/use-component.tsx#L59-L85), [`useRenderTool`](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/src/v2/hooks/use-render-tool.tsx#L120-L185), [hook selection guide](https://docs.copilotkit.ai/concepts/which-hook).

- **[V] Two distinct HITL flows must not be collapsed:**
  1. `useHumanInTheLoop`: the model calls a frontend tool, a renderer collects input, and `respond` settles that tool result.
  2. `useInterrupt`: agent code pauses, AG-UI finishes with an interrupt outcome, and a subsequent run supplies resume data.
  Built-in Agent interrupts were documented as temporarily unavailable, making the frontend-tool pattern the alternative there. [`useHumanInTheLoop`](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/src/v2/hooks/use-human-in-the-loop.tsx#L13-L32), [interrupt contract](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/src/v2/hooks/use-interrupt.tsx#L83-L106), [HITL guide](https://docs.copilotkit.ai/human-in-the-loop), [AG-UI run outcome](https://docs.ag-ui.com/concepts/events#runfinished).

- **[V] Edge cases.** Tool names must remain distinct: configuration-mode backend tools override forwarded frontend tools; factory mode leaves merging entirely to the factory. `resume-pending` can execute a browser tool again after restoration or in multiple tabs, so it is only suitable for idempotent handlers. [Frontend tool docs](https://docs.copilotkit.ai/frontend-tools), [replay reference](https://docs.copilotkit.ai/reference/hooks/useFrontendTool).

## 2.4 Generative UI variants and registries — precise separation

**[V] CopilotKit documents seven different primitives, not one “generative UI” API.** [Official comparison](https://docs.copilotkit.ai/concepts/generative-ui-overview).

1. **Components as Tools** — app-owned component invoked as a frontend tool with typed arguments.
2. **Tool Call Rendering** — app-owned renderer for an existing tool call, including streaming status/args/results.
3. **State Rendering** — UI subscribed to streamed agent state.
4. **Reasoning** — reasoning events rendered as a first-class message type.
5. **A2UI** — declarative surfaces against a registered catalog:
   - **Dynamic Schema**: a secondary LLM generates schema and data.
   - **Fixed Schema**: the component tree is authored in advance and the agent supplies data.
6. **MCP Apps** — MCP-server-provided HTML in a sandbox.
7. **Open Generative UI** — model-authored HTML/CSS/JS streamed into a sandbox.

The A2UI v0.9 operation flow is `createSurface`, `updateComponents`, and `updateDataModel`; the separate experimental components/surfaces API implements A2UI 1.0 with `render_ui`, activities, app functions, and targets outside chat. [A2UI v0.9 guide](https://docs.copilotkit.ai/generative-ui/a2ui), [A2UI 1.0 types](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/shared/src/generative-ui/types.ts#L1-L13), [operation types](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/shared/src/generative-ui/types.ts#L76-L113), [A2UI 1.0 status](https://docs.copilotkit.ai/generative-ui/components).

- **[V] Catalog composition is allowlisted.** `createCatalog` separates platform-neutral Zod props schemas from platform renderers; the newer `createGenerativeUI` supports component definitions, state, slots, events, bases, and typed bindings. A `GenerativeUISurface` can further restrict which catalog components a target may use. [v0.9 catalog factory](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/a2ui-renderer/src/react-renderer/create-catalog.tsx#L86-L124), [new catalog API](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/src/v2/generative-ui/catalog.ts#L103-L147), [surface restriction](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/src/v2/generative-ui/GenerativeUISurface.tsx#L43-L52).

## 2.5 MCP, WebMCP, skills, and progressive disclosure

- **[V] MCP Apps middleware supports HTTP and SSE, fetches UI resources, emits activities, and automatically registers a renderer.** Stable `serverId` values are required for reliable restoration; changing a URL-derived ID can break old widgets. [MCP Apps guide](https://docs.copilotkit.ai/generative-ui/mcp-apps).

- **[V] WebMCP exposes frontend tools to visiting browser agents.** It is experimental, bypasses chat UI and its confirmation step, does not support HITL tools, and requires validation/authorization in the handler or API. [WebMCP guide](https://docs.copilotkit.ai/webmcp).

- **[V] Coding-agent skills are distributed through the CLI.** Automatic Learning is not offered on current Intelligence plans, although already-published learned skills can still be delivered. [CLI skills](https://docs.copilotkit.ai/cli#skills-commands), [OSS vs Intelligence](https://docs.copilotkit.ai/concepts/oss-vs-enterprise).

- **[U]** I did not find a documented CopilotKit equivalent to AI SDK’s general-purpose model-driven `toolSearch`/deferred-loading protocol in the scoped source and current guides. Dynamic tool registration is verified, but should not be represented as equivalent progressive model-context disclosure.

## 2.6 Trust, accessibility, distribution, limitations, and extraction

- **[V] Open Generative UI is intentionally high trust.** It streams CSS, HTML, helper functions, and expressions into a sandbox and can load CDN scripts. Host-exposed sandbox functions execute in the host page, and **CopilotKit does not validate their arguments**. [Open Generative UI](https://docs.copilotkit.ai/generative-ui/open-generative-ui), [content schema and streaming renderer](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/src/v2/components/OpenGenerativeUIRenderer.tsx#L18-L51).

- **[V] MCP App defaults omit `allow-same-origin`, producing an opaque origin.** The opt-in `allowSameOriginFallback` is explicitly unsafe for third-party widgets because it gives them the app’s origin. The proxy applies CSP and `form-action 'none'`. [Sandbox flags](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/mcp-apps-renderer/src/sandbox.ts#L1-L26), [proxy CSP](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/mcp-apps-renderer/src/sandbox.ts#L107-L150), [official security guidance](https://docs.copilotkit.ai/generative-ui/mcp-apps#sandbox-and-widget-storage).

- **[V] MCP `modelContext` is another high-trust bridge.** If enabled, widget content can enter the Built-in Agent’s prompt without a visible user action; it is disabled by default and discouraged for third-party servers. [MCP model-context warning](https://docs.copilotkit.ai/generative-ui/mcp-apps#let-a-widget-tell-the-model-what-the-user-is-looking-at).

- **[V] Accessibility is not automatic for generated UI.** CopilotKit explicitly rates open-ended UI as hardest to secure and make accessible. Its A2UI accessibility hook only exposes ARIA attributes; custom components must apply them themselves. [Generative UI comparison](https://docs.copilotkit.ai/concepts/generative-ui-overview#how-the-primitives-compare), [accessibility hook contract](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/src/v2/generative-ui/accessibility.ts#L22-L40).

- **[V] Distribution.** New apps can use `npx copilotkit@latest create`; existing apps generally install `@copilotkit/react-core` and `@copilotkit/runtime` and import `/v2`. Open-source chat/tools/gen-UI work without Intelligence, but saved AG-UI Streams, cross-device reconnection, memories, and analytics require separate services or application-owned persistence. [CLI](https://docs.copilotkit.ai/cli), [component installation](https://docs.copilotkit.ai/generative-ui/components), [OSS vs Intelligence](https://docs.copilotkit.ai/concepts/oss-vs-enterprise).

- **[I] Best extraction/dependency boundary.**
  - Reuse AG-UI directly for protocol interoperability rather than extracting CopilotKit’s client state manager.
  - Treat A2UI catalog definitions and conversions as optional adapter inputs, not UI Studio’s mandatory core schema.
  - Depend on `@copilotkit/a2ui-renderer` or CopilotKit frontend packages only when adopting their complete rendering model.
  - Keep CopilotKit Runtime in a separate server/package boundary if using it, and avoid copying hooks tightly coupled to `CopilotKitCore`.
  - Do not make Open Generative UI or MCP `modelContext` part of UI Studio’s default trusted renderer.

---

# 3. assistant-ui — verified findings

## 3.1 Architecture, runtimes, and distribution

- **[V] Three principal layers.** Components render chat, a runtime owns conversation state and backend communication, and optional Assistant Cloud supplies persistence/reporting. Components do not call the model directly. [Architecture](https://www.assistant-ui.com/docs/architecture).

- **[V] Core package split.** `@assistant-ui/core` is framework-neutral state/runtime logic; `@assistant-ui/react` supplies React bindings and primitives; `@assistant-ui/ai-sdk` is the current AI SDK v7 adapter; `@assistant-ui/react-ag-ui` adapts AG-UI; `assistant-stream` provides streaming utilities; `@assistant-ui/generative-ui` adds declarative UI; `safe-content-frame` is standalone iframe isolation. [Core manifest](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/core/package.json#L1-L15), [AI SDK manifest](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/ai-sdk/package.json#L1-L16), [generative UI manifest](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/generative-ui/package.json#L1-L15).

- **[V] Protocol/runtime coverage.** Current first-party integrations include AI SDK, LangGraph, LangChain, Google ADK, A2A, AG-UI, Eve, OpenCode, and Flue, plus guides for Mastra, OpenAI Agents, Pydantic AI, Cloudflare Agents, and others. Custom backends can use `LocalRuntime`, `ExternalStoreRuntime`, DataStream, or AssistantTransport. [Runtime selection guide](https://www.assistant-ui.com/docs/runtimes/pick-a-runtime).

- **[V] AI SDK compatibility.** The current adapter requires `ai@^7.0.101` and `@ai-sdk/react@^4`; the pinned manifest carries `ai@^7.0.101`. [Manifest dependency](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/ai-sdk/package.json#L62-L71), [AI SDK v7 guide](https://www.assistant-ui.com/docs/runtimes/ai-sdk/v7).

- **[V] AG-UI compatibility.** `@assistant-ui/react-ag-ui` accepts an `HttpAgent`, translates text, reasoning, tools, state, activities, and subagent events into assistant-ui messages, and declares `@ag-ui/client@^1.0.5`. [Adapter dependency](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/react-ag-ui/package.json#L41-L52), [AG-UI runtime guide](https://www.assistant-ui.com/docs/runtimes/ag-ui/overview), [event subscriber](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/react-ag-ui/src/runtime/adapter/subscriber.ts#L102-L152).

## 3.2 Canonical runtime message/schema contract

- **[V] `ThreadMessage` is assistant-ui’s normalized runtime state, not AG-UI or AI SDK’s wire format.** Assistant messages have ordered `content` parts and an explicit message status. Parts include text, reasoning, tool calls, sources, files/images, named `data`, and `generative-ui`. [Assistant part union](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/core/src/types/message.ts#L439-L447), [message concepts](https://www.assistant-ui.com/docs/concepts/messages).

- **[V] Tool results are inline in the tool part.** `ToolCallMessagePart` contains `toolCallId`, `toolName`, parsed `args`, raw `argsText`, optional `result`, `isError`, preliminary-result state, UI-only `artifact`, provider metadata, model-facing content, interrupt data, provider-executed marker, approval data, and nested subagent messages. [Tool-call schema](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/core/src/types/message.ts#L337-L430).

- **[V] Status is richer than a boolean loading flag.** Messages and tool calls distinguish `running`, `requires-action`, `complete`, and `incomplete`; required action can be `tool-calls` or `interrupt`. [Status schema](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/core/src/types/message.ts#L449-L520), [status guide](https://www.assistant-ui.com/docs/concepts/messages#status).

- **[V] Named application data differs from AI SDK.** AI SDK uses `type: "data-${name}"`; assistant-ui uses `{ type: "data", name, data }` with optional stable `id`. [Data part](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/core/src/types/message.ts#L110-L116).

## 3.3 Tools, rendering, approval, and HITL

- **[V] Current toolkits colocate schema, executor, and renderer.** A `"use generative"` build plugin splits backend executors from browser renderers/executors. Supported kinds are backend, frontend, human, provider-hosted, external/render-only, stubs, and MCP. [Toolkit compilation contract](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/core/src/react/model-context/define-toolkit.ts#L8-L23), [Defining Tools](https://www.assistant-ui.com/docs/tools/defining-tools).

- **[V] Renderer precedence is explicit:** first registered toolkit renderer, deprecated per-message name mapping, generic MCP App renderer, then fallback. Tool UI receives partial args, lifecycle status, result/error/preliminary state, artifact, `addResult`, interrupt/resume, and approval callbacks. [Tool UI resolution and props](https://www.assistant-ui.com/docs/tools/tool-ui), [rendering reference](https://www.assistant-ui.com/docs/api-reference/tools/rendering).

- **[V] Three different human interactions remain separate:**
  - **Human tool**: user supplies the tool result through `addResult`.
  - **Paused frontend execution**: frontend executor waits for human input.
  - **Approval gate**: server/runtime emits an approval request and the renderer calls `respondToApproval`.
  [Tool approvals](https://www.assistant-ui.com/docs/tools/tool-approvals).

- **[V] Approval schema is substantially richer than AI SDK’s wire response.** It supports allow/deny, reusable options, freeform text, select prompts, multi-question forms, automatic decisions, and cancelled/expired resolutions. AI SDK’s ordinary continuation only sends `approved` and `reason`; richer responses need a custom handler. [Approval fields](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/core/src/types/message.ts#L381-L415), [approval guide](https://www.assistant-ui.com/docs/tools/tool-approvals).

- **[V] Continuation is not automatic.** Frontend and human tools normally need `sendAutomaticallyWhen`; approval continuations use `lastAssistantMessageIsCompleteWithApprovalResponses`, not the tool-result predicate. [AI SDK approval setup](https://www.assistant-ui.com/docs/runtimes/ai-sdk/v7#server-side-tool-approval).

- **[V] AG-UI approval projection has deliberate fallback behavior.** It only projects a tool-approval UI when every open interrupt is a tool-call gate, IDs and tool-call IDs are unique, and every gate binds to a known call. Otherwise the flow remains a generic interrupt. [Projection guards](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/react-ag-ui/src/runtime/adapter/tool-approval.ts#L184-L235), [interrupt outcome handling](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/react-ag-ui/src/runtime/adapter/run-aggregator.ts#L279-L305).

## 3.4 Generative UI contracts and registries — there are multiple layers

1. **[V] Backend-driven message part.** `GenerativeUIMessagePart` contains `{ type: "generative-ui", spec: { root } }`. Nodes are text/numbers/arrays or `{ component, props?, children?, key? }`; the consumer allowlist is the same-realm security boundary and unknown components are rejected. [Message spec](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/core/src/types/message.ts#L118-L165), [official spec reference](https://www.assistant-ui.com/docs/api-reference/generative-ui/spec).

2. **[V] Model-driven `present` tool.** The model emits a flat tree using `_type`, `_key`, and `_action`; the renderer normalizes that into internal elements. Components can opt into partial-prop streaming; by default they wait for complete props. [`present` format and constraints](https://www.assistant-ui.com/docs/tools/generative-ui), [streaming component contract](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/generative-ui/src/types.ts#L98-L154).

3. **[V] Spec mode is a third, richer path.** It adds state, bindings, conditions, and validation feedback and is recommended for new applications. It must not be confused with the simpler `GenerativeUIMessagePart` tree. [Pattern comparison](https://www.assistant-ui.com/docs/tools/generative-ui#which-generative-ui-pattern).

4. **[V] Registry and actions are allowlisted separately.** `GenerativeUILibrary` maps allowed names to schemas and render functions. `ActionRegistry` maps allowed action types to host handlers; unknown actions do not become arbitrary function calls. [Registry boundary](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/generative-ui/src/types.ts#L148-L154), [action registry](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/generative-ui/src/actionRegistry.ts#L18-L74).

5. **[V] Distribution/conversion surfaces.** The generative UI package exports React, React Server, A2UI, Slack, Teams, spec, native, and Vue entry points, making it the strongest extraction candidate for cross-surface UI composition. [Package exports](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/generative-ui/package.json#L15-L66).

## 3.5 MCP, skills, progressive disclosure, and lifecycle edges

- **[V] Server-managed MCP.** `defineMcpToolkit` keeps server configuration on the route; `AISDKToolkit` lists and merges MCP tools through `@ai-sdk/mcp`. HTTP, SSE, and stdio are supported. Prefixing, whole-server disabling, and per-tool denylists are available; name collisions fail tool construction. New tools not on the denylist are exposed by default. [MCP guide](https://www.assistant-ui.com/docs/tools/mcp).

- **[V] User-managed MCP.** `@assistant-ui/react-mcp` runs the client in the browser, supports OAuth PKCE/dynamic registration, bearer tokens, custom servers, tool-list refresh, approval policy, and elicitation. Remote servers must permit CORS; browser storage defaults to local storage unless replaced. [User-managed MCP](https://www.assistant-ui.com/docs/tools/user-managed-mcp).

- **[V] MCP Apps use tool metadata rather than model-generated HTML.** `part.mcp.app.resourceUri` must be `ui://`; named tool renderers take precedence over the generic app renderer. App-only tools need explicit filtering because `AISDKToolkit` does not apply MCP Apps visibility or advertise app capabilities automatically. [MCP Apps guide](https://www.assistant-ui.com/docs/tools/mcp-apps).

- **[V] Documentation skills are extensive but separate from runtime skills.** The project offers task-specific coding-agent skills, Markdown/LLM documentation, and a hosted documentation MCP endpoint. [Agent Skills](https://www.assistant-ui.com/docs/llm).

- **[U]** No documented general equivalent to AI SDK `toolSearch` was established in the scoped assistant-ui sources. Dynamic MCP tool discovery and UI registration are verified, but not the same as deferred model-context loading.

## 3.6 Trust, accessibility, distribution, limitations, and extraction

- **[V] Markdown raw HTML is rendered as text, not executed.** However, normal links and image URLs are passed to `href`/`src`; UI Studio should still apply URL-protocol and remote-content policy. [Inline rendering](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/markdown/src/react/Markdown.tsx#L32-L77), [raw HTML behavior](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/markdown/src/react/Markdown.tsx#L225-L248).

- **[V] `safe-content-frame` isolates each render on a hashed subdomain of a public-suffix domain.** It uses `allow-same-origin allow-scripts` safely only because the frame has a separate origin from the host. A custom `unsafeShimDomain` preserves isolation only if it is itself a public suffix; otherwise frames may share site, cookies, and process with related applications. [Origin warning](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/safe-content-frame/src/index.ts#L10-L24), [origin construction](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/safe-content-frame/src/index.ts#L199-L231), [sandbox flags](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/safe-content-frame/src/index.ts#L363-L369), [official security model](https://www.assistant-ui.com/safe-content-frame).

- **[V] Some accessibility behavior is implemented in primitives.** Composer input handles IME composition and exposes popover ARIA relationships; cancellation can restore composer focus after keyboard or assistive-technology activation. [Composer input](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/react/src/primitives/composer/ComposerInput.tsx#L184-L196), [cancel focus behavior](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/react/src/primitives/composer/ComposerCancel.ts#L23-L46).

- **[I]** These implementation hooks are not proof of WCAG conformance, particularly for model-composed or iframe content. Generated labels, contrast, focus order, keyboard traps, announcements, and error recovery still require application-level testing.

- **[V] Distribution is npm plus source-owned components.** The CLI scaffolds projects and installs styled elements through a shadcn registry into the application’s own source tree. `@assistant-ui/react-ui` is retired; current guidance is primitives plus registry-owned elements. [CLI](https://www.assistant-ui.com/docs/cli), [architecture/component ownership](https://www.assistant-ui.com/docs/architecture), [official distribution index](https://www.assistant-ui.com/llms.txt).

- **[I] Best extraction/dependency boundary.**
  - Reuse `@assistant-ui/react` primitives/runtime rather than forking them.
  - Copy only desired registry elements through the supported shadcn distribution model; keep them isolated for upstream updates.
  - Align UI Studio’s simple backend-driven UI node adapter with `GenerativeUIMessagePart` if useful, but keep `present` and spec mode as optional plugins.
  - Use `safe-content-frame` as an external standalone package.
  - Reuse the AI SDK and AG-UI adapters rather than writing another event reducer unless UI Studio needs semantics those adapters deliberately discard.

---

# 4. Overlap, conflicts, and complementarity

## Verified conflicts

1. **AI SDK major-version boundary.** The audited CopilotKit Runtime declares `ai@^6.0.104`, while the audited AI SDK is `7.1.21` and assistant-ui’s current adapter requires v7. This does not prove incompatibility across process boundaries, but a single forced hoisted `ai` version is unsafe. [CopilotKit dependency](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/runtime/package.json#L84-L108), [assistant-ui dependency](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/ai-sdk/package.json#L62-L71).

2. **Zod instance/version boundary.** CopilotKit’s A2UI 1.0 components guide requires Zod 3 for catalog composition, while assistant-ui React and generative UI use Zod 4. Do not pass catalog schema objects blindly between the two; serialize to JSON Schema or keep separate definitions. [CopilotKit catalog requirement](https://docs.copilotkit.ai/generative-ui/components), [assistant-ui React dependency](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/react/package.json#L69-L83), [assistant-ui generative UI dependency](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/generative-ui/package.json#L81-L108).

3. **AG-UI singleton/class boundary.** CopilotKit and assistant-ui are compatible around `@ag-ui/client@1.0.5`, but CopilotKit explicitly warns that duplicate client versions create separate `HttpAgent` classes. Deduplicate this package. [CopilotKit migration warning](https://docs.copilotkit.ai/migrate/v2#upgrade-ag-ui-client-if-using-it-directly), [assistant-ui range](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/react-ag-ui/package.json#L41-L43).

4. **Approval is not one universal model.** AI SDK uses approval request/response parts and a second generation; CopilotKit distinguishes frontend-tool HITL from run interrupts; assistant-ui has a richer presentation union whose fields are not all representable on AI SDK’s standard continuation. Preserve separate `approval`, `human-input`, and `interrupt` concepts. [AI SDK approval](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling#tool-execution-approval), [CopilotKit HITL](https://docs.copilotkit.ai/human-in-the-loop), [assistant-ui approvals](https://www.assistant-ui.com/docs/tools/tool-approvals).

5. **Three MCP Apps hosts overlap.** AI SDK, CopilotKit, and assistant-ui each provide resource loading, sandboxing, and bridges. Running more than one for the same tool part would duplicate policy and lifecycle behavior. Their defaults are not identical: AI SDK recommends a separate-origin proxy, CopilotKit defaults to an opaque origin, and assistant-ui defaults to SafeContentFrame’s hashed remote origins. [AI SDK MCP Apps](https://ai-sdk.dev/docs/ai-sdk-core/mcp-apps), [CopilotKit MCP Apps](https://docs.copilotkit.ai/generative-ui/mcp-apps), [assistant-ui MCP Apps](https://www.assistant-ui.com/docs/tools/mcp-apps).

## Architectural complementarity — inference

- **AI SDK** is the strongest server/tool-loop and typed UI-stream dependency.
- **AG-UI/CopilotKit** is the strongest heterogeneous-agent interoperability boundary.
- **assistant-ui** is the strongest optional React presentation, renderer-registry, and approval-UI dependency.
- **CopilotKit A2UI** and **assistant-ui generative UI** are alternative declarative catalog systems; UI Studio should choose one canonical representation and provide converters for the other rather than merge their feature sets indiscriminately.
- **CopilotKit Open Generative UI** complements controlled catalogs only as an explicitly high-risk optional surface, not as a replacement for accessible application-owned components.

---

# 5. Unknowns and audit limitations

- **[U]** No runtime conformance, browser accessibility, CSP bypass, XSS, or cross-version interoperability tests were executed; security findings are static-source and documentation findings.
- **[U]** The complete external A2UI specification and every AG-UI provider adapter were outside scope. Select a spec version and run its conformance suite before committing UI Studio’s wire format.
- **[U]** No WCAG conformance claim was found or established for generated UI in any repository.
- **[U]** Current official docs are moving documents. Where they matter for implementation, record the documentation retrieval date and revalidate against the exact npm artifacts selected for UI Studio.
- **[U]** Fork maintenance beyond the pinned commits—branch divergence, release cadence, security-response SLA, and downstream patching policy—was not inferred from commit recency alone.
- **[U]** External dependency licenses and CopilotKit Intelligence/Assistant Cloud terms require separate review; repository MIT/Apache conclusions do not automatically cover hosted services.

---

# 6. Comparison matrix

This matrix summarizes the cited findings above.

| Dimension | AI SDK | CopilotKit | assistant-ui |
|---|---|---|---|
| Primary role | Model/tool/agent SDK plus headless UI state | Full AG-UI frontend/runtime/agent stack | Chat UI, normalized runtime, and protocol adapters |
| Maturity at pin | `ai@7.1.21`; UI production path, RSC experimental | `1.93.2` packages with `/v2` current; v1 deprecated; A2UI 1.0 components experimental | Pre-1.0 packages; unstable APIs may change in patches |
| Main protocol | `UIMessageChunk` over SSE; text, WebSocket, direct/custom transports | AG-UI events over pluggable transports | Runtime-specific; AI SDK, AG-UI, A2A, DataStream, AssistantTransport, etc. |
| Durable assistant representation | One message with ordered `parts` | Assistant message with optional content/tool calls; separate tool/activity/reasoning messages | One `ThreadAssistantMessage` with ordered `content` and status |
| Tool result | Inline in tool part | Separate tool message correlated by `toolCallId` | Inline in tool part |
| Client tool continuation | `onToolCall`, `addToolOutput`, `sendAutomaticallyWhen` | Browser handler returns result; replay behavior configurable | Toolkit executor plus `sendAutomaticallyWhen` |
| Approval/HITL | Server approval continuation; client interactive tools | Tool-based HITL or agent interrupts | Human tools, paused frontend execution, rich approval gates |
| Controlled tool UI | App switches over typed tool/data parts | `useComponent`, `useFrontendTool`, `useRenderTool` | Toolkit `render`, `renderText`, fallback/group elements |
| Declarative UI | No general UI-message catalog; separate experimental RSC | A2UI v0.9 dynamic/fixed; experimental A2UI 1.0 components/surfaces | Message-part tree, `present`, and richer spec mode |
| Open-ended UI | MCP Apps iframe | MCP Apps and model-written HTML/CSS/JS | MCP Apps and SafeContentFrame-based surfaces |
| Registry | Application-owned | Named tool renderers, A2UI catalogs, surface targets | Toolkit renderers, data renderers, generative component and action registries |
| MCP | Server tools, resources/prompts, MCP Apps, experimental WebMCP | MCP Apps middleware and experimental WebMCP | Server MCP, browser-managed MCP, MCP Apps |
| Progressive tool disclosure | Explicit `toolSearch` and deferred loading | No equivalent verified in scoped audit | No equivalent verified in scoped audit |
| Skills | Provider skill uploads; Harness instruction skills | Coding-agent CLI skills; learned-skill delivery has plan limitations | Extensive coding-agent/docs skills and docs MCP |
| Accessibility | Primarily application-owned | Primitive/catalog support exists; generated UI needs audit | Strong primitive hooks, but generated UI still needs audit |
| Best UI Studio role | Server and stream adapter | Optional AG-UI/agent integration and A2UI plugin | Optional React presentation/runtime and generative UI plugin |
| Main adoption risk | Building registry/accessibility yourself | Runtime coupling, experimental variants, AI SDK v6 boundary | Pre-1.0/compiler coupling and multiple similar gen-UI APIs |

---

# 7. Recommended UI Studio dependency boundaries

## 7.1 `ui-studio-core` — own the canonical model

**[I] Keep this package independent of all three forks.**

Own:

- A versioned message/part IR with ordered parts and stable IDs.
- A tool invocation record keyed by `toolCallId`, with separate input, raw input text, output, error, preliminary state, provider metadata, and origin metadata.
- Distinct `approval`, `human-input`, and `interrupt` records.
- A versioned component catalog and action registry.
- Renderer trust levels: `same-realm-allowlisted`, `sandboxed-mcp-app`, and optional `untrusted-generated-html`.
- Validation, request-size limits, URL policy, idempotency keys, and extension metadata for unknown upstream fields.

Do **not** make AG-UI activities, AI SDK `data-*`, or assistant-ui `data` parts automatically model-visible; preserve their upstream visibility semantics.

## 7.2 `@ui-studio/adapter-ai-sdk`

**[I] External dependencies, not extracted source:**

- `ai@7.1.21`
- optional `@ai-sdk/react@4.0.217`
- optional server-side `@ai-sdk/mcp@2.0.122`

Responsibilities:

- Convert `UIMessage` and `UIMessageChunk` losslessly.
- Map static/dynamic tool states and preserve `dynamic: false`.
- Validate inbound history with `validateUIMessages`.
- Use upstream approval signing and make side-effecting tools idempotent.
- Use upstream `toolSearch` for progressive disclosure.
- Do not import private reducer internals or adopt RSC as the production base.

## 7.3 `@ui-studio/adapter-ag-ui`

**[I] Depend directly on one shared `@ag-ui/client@1.0.5`.**

Responsibilities:

- Correlate assistant tool calls with separate tool messages.
- Convert text/tool start–delta–end streams.
- Apply state snapshots and JSON Patch deltas.
- Preserve activity messages as frontend-only.
- Distinguish successful completion, failure, and interrupt outcomes.
- Keep raw events/extension metadata where the canonical IR cannot represent an event.

Use **either** CopilotKit Runtime as an agent/server integration **or** assistant-ui’s AG-UI runtime as a React presentation adapter; neither requires adopting the other’s frontend.

## 7.4 Optional `@ui-studio/react-assistant-ui`

**[I] Suitable when UI Studio wants a production chat surface quickly.**

- Depend on `@assistant-ui/react` and the required runtime adapter.
- Install selected styled elements through the supported shadcn registry and treat those copied files as UI Studio-owned presentation code.
- Reuse tool fallback/grouping, approval cards, composer, thread, and branch primitives selectively.
- Keep pre-1.0 and `unstable_` calls behind wrappers and pin versions.
- Avoid adopting both legacy `@assistant-ui/react-ai-sdk` and current `@assistant-ui/ai-sdk` for the same runtime.

## 7.5 Optional `@ui-studio/generative-ui`

**[I] Choose a canonical controlled catalog before adding multiple schemas.**

Recommended default:

- A UI Studio-owned, versioned JSON tree closest to assistant-ui’s simple `{ component, props, children, key }` model.
- JSON Schema or another neutral serialized schema at package boundaries.
- Separate allowlists for components, actions, URL schemes, and remote asset origins.

Optional plugins:

- `@assistant-ui/generative-ui` for `present`, spec mode, A2UI/Slack/Teams conversion.
- CopilotKit A2UI renderer for A2UI interoperability.
- Converters for CopilotKit `createSurface/updateComponents/updateDataModel` and assistant-ui `_type` trees.

Do not claim that the simple message-part tree supports the full state/binding/condition semantics of assistant-ui spec mode or CopilotKit A2UI 1.0.

## 7.6 Optional `@ui-studio/copilotkit`

**[I] Adopt only for concrete CopilotKit capabilities.**

- Isolate `@copilotkit/runtime` in its own server dependency boundary because of its AI SDK v6 range.
- Keep Zod 3 A2UI catalog definitions separate from assistant-ui Zod 4 schemas.
- Use A2UI dynamic/fixed schema or components/surfaces only after selecting the exact spec version.
- Keep Open Generative UI, MCP `modelContext`, `allowSameOriginFallback`, and `resume-pending` as explicit opt-ins with separate security review.

## 7.7 One `@ui-studio/mcp-apps-host`

**[I] Select one host implementation per deployment.**

Recommended composition:

- AI SDK MCP server helpers for tool/resource access and model/app visibility.
- One renderer: AI SDK `MCPAppRenderer`, CopilotKit’s host, or assistant-ui MCP Apps plus `safe-content-frame`.
- Default-deny tool/resource RPC authorization, per-call validation, CSRF protection, rate limits, stable server IDs, and explicit user approval for sensitive actions.
- Separate-origin iframe deployment with restrictive CSP; no app-only tools exposed to the model.
- No arbitrary MCP `modelContext` prompt injection.

If using `safe-content-frame` with a custom domain, require a suitable public-suffix deployment; otherwise its per-frame isolation guarantee no longer holds.

## 7.8 What not to extract

**[I] Avoid forking or copying:**

- AI SDK stream reducers, provider adapters, approval internals, or agent loop.
- CopilotKitCore state management, runtime middleware, or Open Generative UI as the default renderer.
- assistant-ui core/runtime or AG-UI event aggregation.
- A second independent MCP Apps bridge.
- A merged “universal” Zod schema instance shared across CopilotKit and assistant-ui catalogs.

The clean boundary is therefore: **UI Studio-owned IR and catalog; upstream AI SDK for generation/tools; upstream AG-UI for agent interoperability; optional assistant-ui presentation; optional CopilotKit/A2UI plugins; one security-governed MCP Apps host.**