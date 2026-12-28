

### 1. Honest Assessment: Is the Current Audit Approaching This Cleanly?

The forensic research in [audit-report.md](file:///c:/Users/james/projects/software/ui-studio/_ops/audits/12-18-ingest/agent-generative-ui/audit-report.md) (mirrored at [docs/generative-ui-integration-audit.md](file:///c:/Users/james/projects/software/ui-studio/docs/generative-ui-integration-audit.md) and summarized in [handoff.md](file:///c:/Users/james/projects/software/ui-studio/_ops/audits/12-18-ingest/agent-generative-ui/handoff.md)) is strong **as raw vendor evidence** — catching real traps like A2UI `1.0` vs `0.9`, OpenUI’s non-standard A2UI wrapper, `ai@7` vs CopilotKit’s `ai@6` / Zod 3 vs Zod 4 conflicts, `mcp-ui` doc drift, Prefab’s Pyodide code-execution trust gap, and prototype shortcuts in `shadify` and `excalidraw-studio`.

**However, its proposed architecture (§6–§14) drifts from our proven ingestion model** in [05-reset-plan.md](file:///c:/Users/james/projects/software/ui-studio/_ops/audits/12-18-ingest/05-reset-plan.md) and [2026-12-26-systems-blueprint.md](file:///c:/Users/james/projects/software/ui-studio/_ops/research/2026-12-26-systems-blueprint.md) in three ways:

1. **Too protocol/gateway-centric, under-focused on our cohesive 4-layer UI product:** It frames the task around preserving 9 native vendor payloads inside a meta-envelope (`ArtifactEnvelope`) and leaning on upstream UI packages (`assistant-ui`, `CopilotKit`, `@mdocui/react`, `mcp-ui`) rather than **harvesting the best interaction primitives into ONE Base UI + OKLCH `ui-studio` catalog** (Components → Blocks → Shells/Pages → Apps + `public/r/` registry + Builder blocks) and discarding redundant widget libraries.
2. **Couples three independent concerns into one 20-decision gate:** It entangles **(a)** generative & standard agentic UI components, **(b)** pure client-side schema/stream-to-UI rendering, and **(c)** server-side permissions, cryptographic approval digests, install runners, and persistence conflicts.
3. **Blurs present-day platform governance with the future Agent Runtime layer:** Our platform family ([packages/foundation/contracts](file:///c:/Users/james/projects/software/ui-studio/packages/foundation/contracts/src/ports.ts), [packages/foundation/core](file:///c:/Users/james/projects/software/ui-studio/packages/foundation/core/src/agents.ts), [packages/features/agents](file:///c:/Users/james/projects/software/ui-studio/packages/features/agents/src/index.ts), [packages/adapters/mcp](file:///c:/Users/james/projects/software/ui-studio/packages/adapters/mcp/src/index.ts)) **already solves** principal permissions, grants, `ToolRegistry`, `ApprovalPolicy`, OAuth 2.1, audit receipts, and `absent | staged | enabled` install planning — while intentionally **stopping short** of LLM execution loops, threads/runs/checkpoints, and multi-agent orchestration (where your prior `jami-studio` / `@agent-native/core` and `studio-admin` work will enter as its own system/adapter layer later).

---

### 2. Can We Separate Generative Components from Permissions & Systems?

**Yes — 100%, completely and cleanly.** In fact, `ui-studio` already enforces this exact separation in two places:

- **Platform `./react` surfaces** ([packages/features/agents/src/react.tsx](file:///c:/Users/james/projects/software/ui-studio/packages/features/agents/src/react.tsx), [packages/features/access/src/react.tsx](file:///c:/Users/james/projects/software/ui-studio/packages/features/access/src/react.tsx)): `ApprovalsPanel`, `AgentsPanel`, `ToolRunnerPanel`, and `PermissionGate` have **zero** imports of Drizzle, Better Auth, OpenFGA, Hono, or MCP. They take plain DTOs, boolean flags (`canApprove`, `canRun`), and pure async callbacks (`onDecide`, `onCall`).
- **Host capability contract** ([packages/shell/src/context.ts](file:///c:/Users/james/projects/software/ui-studio/packages/shell/src/context.ts)) & **staged fallbacks** ([packages/foundation/contracts/src/install-flows.ts](file:///c:/Users/james/projects/software/ui-studio/packages/foundation/contracts/src/install-flows.ts)): Apps mount identically against zero-backend Studio mocks, browser `pglite` + `auth-none`, or cloud Neon + Better Auth + OpenFGA.

Applied to **Generative UI** (and standard agentic UI):
- **Every UI component and generative renderer is pure data-in / intent-out:**
  - **In:** `(catalog, surfaceSpec | proseAst | sandboxHtml, dataModel, streamStatus)`
  - **Out:** `onAction({ actionId, params, surfaceId })`, `onStateChange(path, value)`, `onDiagnostic(diag)`
- **Zero permission, policy, token, or persistence logic lives in UI components or the generative renderer.**
  - Even **Approval Cards**, **Origin Trust Banners**, and **Scope Prompts** are pure stateless UI components (`<ToolApprovalCard request={...} canDecide={true} onApprove={...} onDeny={...} />`).
  - When a user clicks an action inside a generated card/form or an MCP App iframe requests `tools/call`, the UI only emits an intent. In Studio/Builder/static mode, a local mock or `StateStore` reducer handles it; in a connected app, a thin host **Action Bridge** forwards it to `@navin_hill/core`’s existing `executeToolCall()` (`member ∩ token scope ∩ agent_grants` → `ApprovalPolicy` → `audit_events`), returning either a result or `status: "approval_required"` (which mounts `<ToolApprovalCard />`).

---

### 3. The Clean 4-Plane Boundary (Build Now in Unison vs. Plug In Later)

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ PLANE 1 — ONE Cohesive UI System (Base UI + ThemeParams OKLCH + Registry)    │
│ Layer 1 Components -> Layer 2 Blocks -> Layer 3 Pages/Shells -> Layer 4 Apps │
│ Covers BOTH Standard Agentic & Generative Agentic workflows. Zero auth/DB.   │
└──────────────────────┬───────────────────────────────────┬───────────────────┘
                       │ pure props & UiCatalog            │ pure conversation/
                       ▼                                   │ action callbacks
┌─────────────────────────────────────────────┐            │
│ PLANE 2 — Pure Headless Generative Engine   │            │
│ Republishable TS core + ./react bindings:   │            │
│ • Canonical UiCatalog (Zod 4 -> JSON Schema │            │
│   + progressive summary/detail prompts)     │            │
│ • Streaming surface/patch compiler + state  │            │
│ • Markdown + inline tag streaming parser    │            │
│ • Sandboxed iframe primitive + OKLCH bridge │            │
│ • Bidirectional StudioDocument projection   │            │
└──────────────────────┬──────────────────────┘            │
                       │ pure wire translators             ▼
┌──────────────────────┴───────────────────────────────────────────────────────┐
│ PLANE 3 — Existing Platform Systems & Wire Adapters (packages/foundation..adapters) │
│ • Governance (BUILT): @navin_hill/{contracts,core,access,agents,audit}       │
│   (permissions, grants, ToolRegistry, ApprovalPolicy, OAuth 2.1, InstallPlan)│
│ • Thin Wire Adapters (BUILD/EXTEND NOW): A2UI 1.0 (+0.9 compat), Stable MCP  │
│   Apps 2026-01-26 host policy on @navin_hill/mcp, optional OpenUI/mdoc parser│
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       │
       ═══════════ EXPLICIT SEAM (AgentStreamPort + ToolExecutionPort) ═══════════
                                       │
┌──────────────────────────────────────┴───────────────────────────────────────┐
│ PLANE 4 — Future Agent Runtime & Orchestration Layer (DEFERRED / PRIOR WORK) │
│ • Today: Mock/Fixture replay adapter (Studio) + optional thin client stream  │
│   translators (AI SDK 7 UIMessageChunk / AG-UI 1.0 client events)            │
│ • Later (jami-studio / studio-admin / new adapters): ModelPort, multi-turn   │
│   loops, durable threads/runs/checkpoints, suspend/resume, A2A, skill engine │
└──────────────────────────────────────────────────────────────────────────────┘
```

#### Plane 1: One Cohesive UI Library (Build Now — Consolidate Existing + Harvested UX)
We already have strong pieces scattered across [ai-chat-primitives.tsx](file:///c:/Users/james/projects/software/ui-studio/apps/studio/src/primitives/ai/ai-chat-primitives.tsx), [apps/studio/src/showcase/ai/](file:///c:/Users/james/projects/software/ui-studio/apps/studio/src/showcase/ai/), [boardui/ai-suite.tsx](file:///c:/Users/james/projects/software/ui-studio/apps/studio/src/showcase/boardui/ai-suite.tsx) (`AgentThinking`), 20 legacy primitives in [packages/shell/src/ai-elements/](file:///c:/Users/james/projects/software/ui-studio/packages/shell/src/ai-elements/) (kept frozen at `0.1.6` for `studio-admin`, harvested cleanly forward), and 94 unmounted upstream AI demos in `vendor/shadcn/examples/base/`. We unify them with the best UX patterns from `assistant-ui`, `CopilotKit`, `json-render`, `mdocui`, and `OpenIntelligentUI` into **one design-token-native suite**:

| Layer | Standard Agentic Workflows | Generative Agentic Workflows |
| --- | --- | --- |
| **1. Components & Primitives** | Thread/message parts, branch switcher, `AgentThinking` (`wave\|spin\|stars\|infinity`), `ReasoningTrace` / Chain-of-Thought, `ToolCallCard` (partial-arg stream → output/error), `ToolApprovalCard` / `HumanInputForm` / `Questionnaire`, `PlanChecklist` & `TaskQueue`, `PromptComposer` (slash/`@`/attachments/voice/steer), `Citations`, `ContextMeter`, `CheckpointPill`, `SubagentStatusList` | `GenerativeSurface` (catalog-bound tree/adjacency renderer with streaming skeletons + per-node error boundary), `StreamingProseSurface` (prose + inline allowlisted `ui-studio` components), `ArtifactCard` & `ArtifactInspector` (Preview / Code / State / Diagnostics tabs), `SandboxedAppFrame` (`ui://` isolated iframe + OKLCH CSS token bridge + resize/teardown + origin badge), `NodeWorkflowCanvas` & `NetworkGraph` |
| **2. Composed Blocks** | `AgentCopilotSidebarBlock`, `ApprovalQueueBlock` (inline & batch HITL), `AgentRunTraceBlock` (multi-step plan + subagent fan-out), `McpToolExplorerBlock`, `PromptPlaygroundBlock` | `GenerativeArtifactSplitBlock` (chat + live interactive surface/version snapshots), `InlineGenerativeStreamBlock` (mixed narrative + live charts/forms/tables), `SurfaceToBuilderBridgeBlock` (live generated UI → promote to Visual Builder `StudioDocument`) |
| **3. Shells & Pages** | Workstation shells with dockable Copilot rail + main workspace + trace/terminal drawer; Agent Principals/Grants, Approval Policy, MCP Connections & Audit pages (unifying `@navin_hill/agents/react`) | Split Canvas/Artifact Shell (conversational focus ↔ 50/50 live surface ↔ fullscreen canvas); Catalog & Capability Inspector pages |
| **4. Complete Apps** | **Agent Workspace App** (threads, branches, tool traces, HITL approvals); **Mission Control App** (capabilities, approvals, receipts, MCP health); **Workflow Graph Studio App** | **Generative UI Studio App** (prompt → live catalog-validated `ui-studio` surfaces/charts/forms + promote to `StudioDocument` & 5 exporters); **MCP Apps Workbench App** (mount/test sandboxed `ui://` resources with theme sync); **Interactive Brief / Report App** (streaming prose + live data blocks) |

#### Plane 2: Pure Headless Generative-UI Engine (Build Now — Republishable `@navin_hill/*` Package)
Instead of shipping 5 competing runtime libraries, we build/extract **one lightweight, framework-clean package** (pure `.` core + `./react` bindings to Plane 1, keeping `packages/theme` and `packages/builder` pure):
- **Canonical `UiCatalog` (Zod 4 → JSON Schema 2020-12):** Registers allowed `ui-studio` components, prop schemas, slots, action names, and **progressive disclosure helpers** (`listCatalogSummary()` → `getCatalogSchemas(ids)` → `renderCatalogPrompt({ verbosity })`, harvesting the best of `json-render`, `Prefab`, and `mdocui`).
- **Unified Declarative Surface Store & Stream Compiler:** Handles flat adjacency lists + `@path` data models (A2UI 1.0 native shape) **and** streaming JSONL RFC 6902 patches + reactive JSON-Pointer `StateStore` (`json-render` pattern), with `sanitizeUrl`, prototype-key rejection, fail-closed prop validation, and 64-step action-chain budgets.
- **`StudioDocument` Promotion Bridge:** Pure `surfaceToStudioDocument()` projection into [packages/builder/src/schema.ts](file:///c:/Users/james/projects/software/ui-studio/packages/builder/src/schema.ts) so any transient generative surface can become a durable editable Visual Builder screen with our existing 5 deterministic exporters (TSX, Static HTML, CLI/Registry, `AppManifest`, JSON).

#### Plane 3: Systems Governance & Protocol Adapters (Flow Into Existing `foundation → features → adapters`)
- **Reuse existing governance untouched in spirit:** Keep permissions, grants, `ApprovalPolicy`, OAuth 2.1, and audit strictly in `@navin_hill/{contracts,core,access,agents,audit}`. Only make small additive contract refinements: optional `outputSchema` and `ui.visibility` (`["model", "app"]`) on `ToolDescriptor`, exact argument-digest binding on approvals, and deterministic `InstallPlan` digests/receipts extending [install-flows.ts](file:///c:/Users/james/projects/software/ui-studio/packages/foundation/contracts/src/install-flows.ts) + compact summary/detail pagination in [packages/mcp](file:///c:/Users/james/projects/software/ui-studio/packages/mcp/src/index.ts).
- **Put external wire formats behind thin optional adapters (`packages/adapters/*`):**
  - **A2UI 1.0 adapter** (primary open standard declarative wire format; optional isolated `0.9` compat reader).
  - **Single Stable MCP Apps (`2026-01-26`) bridge** layered onto `@navin_hill/mcp` + `@navin_hill/ui-studio-theme` host CSS variables — **one** host policy owner (enforcing CSP, origin, same-server routing, and `visibility`), never 4 competing hosts.
  - **Optional text/DSL parsers** (`@mdocui/core` parser mapped onto our `UiCatalog` without `@mdocui/react` widgets; optional `@openuidev/lang-core` behind an adapter with install telemetry off).

#### Plane 4: The Future Agent Runtime Seam (Contract Now, Full Engine Later)
- **What we define now:** One clean client/host port (`AgentStreamPort`, evolving `AppContext.chat`’s `ChatTransport`) speaking normalized UI stream parts (`text`, `reasoning`, `tool-call`, `approval-request`, `declarative-surface`, `mcp-app-resource`, `plan`, `citation`, `checkpoint`) + `send()`, `decideApproval()`, `dispatchAction()`, `stop()`.
- **How it runs today:** Backed by **(1)** a zero-backend **Mock/Scenario Adapter** for Studio, Builder, and `staged` installs, plus **(2)** optional thin client wire translators for **Vercel AI SDK 7 (`UIMessageChunk`)** or **AG-UI 1.0 (`@ag-ui/client`)** if connecting to external agents right away (isolating AI SDK 7 from CopilotKit’s AI SDK 6 / Zod 3 server stack).
- **How your prior agent work plugs in later:** When we bring in the full agent system (leaning on `jami-studio` / `@agent-native/core`, `hummingbird`, `studio-admin`, `ModelPort` providers, durable threads/runs/checkpoints, suspend/resume loops, A2A), it simply implements `AgentStreamPort` on the output side and calls `@navin_hill/core`’s `ToolRegistry` / `ApprovalPolicy` on the execution side — **zero rework in Planes 1, 2, or 3.**

---

### 4. Consolidated 14-Vendor Disposition Under This Boundary

| Category | Vendors | How We Ingest / Adapt / Cut |
| --- | --- | --- |
| **Harvest patterns into our Plane 2 Headless Engine & Plane 1 UI** | `json-render`, `assistant-ui`, `CopilotKit`, `Prefab`, `OpenIntelligentUI` | Harvest **concepts & pure mechanics** (JSON-Pointer `StateStore` + patch streaming + URL sanitization + action budgets; separate `approval` vs `human-input` vs `interrupt` UI states; `search_components` summary→detail disclosure; split-artifact snapshot UX) directly into clean-room `ui-studio` components & headless engine. **Do not** adopt their competing widget kits or pre-1.0 internal state stores as core owners. |
| **Adopt as thin wire/protocol standards & isolated adapters (Plane 3 / Plane 4)** | `a2ui`, `ext-apps`, `mdocui` (`@mdocui/core` only), `ai` (AI SDK 7 stream), `openui` (optional DSL) | Use **A2UI 1.0** schemas/conformance for declarative interop; **Stable MCP Apps `2026-01-26`** (`ext-apps` types) behind our single sandboxed frame + host policy; `@mdocui/core` AST parser mapped to `ui-studio` components; optional thin client adapters for **AI SDK 7** `UIMessageChunk` and **AG-UI 1.0** (`@ag-ui/client`). |
| **Reference-only / Cut (`/untard`)** | `shadify`, `mcp-ui`, `AGenUI`, `excalidraw-studio`, raw code-exec lanes | **Cut `shadify`** (our 174-item registry + 5 Builder exporters already supersede it). **Skip `mcp-ui` as authority** (doc/code drift, drops CSP `_meta`; keep at most a tiny legacy `UIResource` reader if needed). **Skip `AGenUI` C++** (A2UI 0.9 fixture reference only). **Skip raw model-authored HTML/JS/Pyodide** (`OpenGenUI`, Prefab Pyodide) by default. **Skip `excalidraw-studio`’s unauthenticated server** (if diagramming is desired beyond `@xyflow/react` + D3, wrap `@excalidraw/excalidraw` cleanly as a `ui-studio` primitive/app on our own `AppContext.data` port). |

---

Analyzed package.json:L1-153
Analyzed package.json:L1-61

### 1. What `pure "." core + "./react" bindings` Means Practically

It is the exact dual-entry packaging pattern already used in [@navin_hill/ui-studio-templates](file:///c:/Users/james/projects/software/ui-studio/packages/templates/package.json#L16-L19), [@navin_hill/ui-studio-motion](file:///c:/Users/james/projects/software/ui-studio/packages/motion/package.json#L19-L22), and every `packages/features/*` package like [@navin_hill/agents](file:///c:/Users/james/projects/software/ui-studio/packages/features/agents/src/index.ts): **one npm package (`@navin_hill/ui-studio-generative`), split into two import paths so server/CLI/MCP code never pulls in React or browser DOM.**

Practically, here is what each import path does:

1. **`import { ... } from "@navin_hill/ui-studio-generative"` (`"."` — Pure TypeScript + Zod, zero React/DOM)**
   - **Runs anywhere:** Cloudflare Workers, Node/Hono APIs, `@navin_hill/cli` (`navin`), `@navin_hill/ui-studio-mcp` (stdio MCP server), tests, or browser workers.
   - **Holds the headless brains:**
     - **Catalog definition & progressive disclosure:** Define which components an agent is allowed to use (e.g., `Card`, `Metric`, `ProDataTable`, `BarChart`, `ApprovalForm`), export compact summaries (`listCatalog`), fetch full Zod/JSON Schemas on demand (`getCatalogSchema`), and generate the LLM system prompt (`renderCatalogPrompt`).
     - **Streaming parsers & state store:** Parse incoming streamed JSON patches, A2UI messages, or Markdown `{% tag /%}` chunks; validate props; sanitize URLs; manage form/filter state.
     - **Builder bridge:** `surfaceToStudioDocument()` — converts a generated UI tree into a durable `StudioDocument` so it opens directly in our Visual Builder and exports through our 5 exporters.

2. **`import { ... } from "@navin_hill/ui-studio-generative/react"` (`"./react"` — React 19 + `ui-studio` UI bindings)**
   - **Runs in React apps (`apps/studio`, scaffolded `navin` apps, client projects):**
   - **Holds the actual visual components & default catalog map:** `<GenerativeSurface />`, `<StreamingProseSurface />`, `<SandboxedAppFrame />`, `<ArtifactInspector />`, hooks (`useGenerativeSurface`), and the default registry mapping catalog names straight to our Base UI + OKLCH `ui-studio` components, charts, tables, and forms.

**Why this pays rent immediately:** Your backend, CLI, or MCP server can validate what an agent generated, build compact prompts, or convert a generated layout into a `StudioDocument` **without crashing on `window`/`React` imports**, while any React app imports `/react` and renders it immediately in your theme.

---

### 2. Breakdown of Every Protocol / Adapter Element (Practical, Technical & Account Requirements)

**Headline on external accounts/services:** **Every single item below requires ZERO external accounts, ZERO vendor cloud sign-ups, and ZERO API keys.** They are all open specifications or permissive (MIT / Apache-2.0) local protocols/formats. In Studio, Builder, and local/staged apps, everything runs **100% offline** against deterministic mock streams; an LLM API key (or local Ollama) is only ever used when an end-application actually calls a live model.

#### A. The 3 Generative UI Formats Proposed **IN**

| Element | Practically: What problem does it solve? | Technically: How it works & where it slots in | External accounts / deps required |
| --- | --- | --- | --- |
| **1. A2UI 1.0** (`a2ui`, Apache-2.0 spec) | **Structured native dashboards, cards, tables & forms.** When an agent wants to return an interactive UI screen/widget (KPI grid, filterable table, booking form) instead of chat text — rendered 100% natively with **our** `ui-studio` components and OKLCH tokens. | Open JSON protocol (`"version": "1.0"`). Agent sends JSON envelopes (`createSurface`, `updateComponents`, `updateDataModel`, `deleteSurface`) with a flat component list (`id`, `component`, props) + JSON-Pointer data bindings (`{"@path": "/rows"}`). User clicks emit typed `action` JSON back. **Slots into:** pure TS translator inside `@navin_hill/ui-studio-generative` (no heavy SDK needed — just clean Zod/JSON Schema types + conformance fixtures). | **Zero accounts. Zero npm vendor runtime required** (pure JSON spec we validate directly with Zod 4). |
| **2. Prose + Inline Tags** (`@mdocui/core` pattern, MIT) | **Chat replies with embedded live widgets.** 80% of real agent answers are normal Markdown paragraphs with 1–2 live charts, callouts, or mini-forms inline (`Here is Q4 revenue: {% chart ... /%}`). Pure JSON specs are clunky for long prose; plain Markdown can't mount interactive components safely. | Streaming tokenizer/parser that splits incoming text token-by-token into Markdown `ProseNode`s and validated `ComponentNode`s (`{% metric label="MRR" value="$42k" /%}`), blocking raw HTML/`javascript:`/prototype keys. **We skip `@mdocui/react`'s basic widgets completely** and render tags directly with `ui-studio` components & charts. **Slots into:** `@navin_hill/ui-studio-generative` (either wrapping `@mdocui/core` or a ~250-line clean-room parser so we have zero `0.10.0` Beta churn). | **Zero accounts.** Runs 100% locally on any text stream. |
| **3. Stable MCP Apps (`ui://`)** (`ext-apps` rev `2026-01-26`, official MCP UI spec) | **Sandboxed third-party / custom mini-apps over MCP.** When an MCP tool brings *its own* custom HTML/JS interactive view (e.g., a 3D viewer, map, Stripe widget, SQL visual debugger) that isn't made of standard `Card`/`Table` blocks — the same standard Claude, Cursor, and VS Code use for MCP tool UIs. | MCP tool declares `_meta.ui.resourceUri = "ui://..."` (`text/html;profile=mcp-app`). Our `<SandboxedAppFrame />` mounts that HTML in a locked `<iframe sandbox="allow-scripts allow-forms">`, injects our live OKLCH CSS variables (from `@navin_hill/ui-studio-theme`) so it matches the host theme, and routes `postMessage` JSON-RPC (`ui/initialize`, resize, `tools/call`) through our existing `@navin_hill/core` permission & approval gate. **Slots into:** frame primitive in `@navin_hill/ui-studio-generative/react` + resource/visibility support on [packages/adapters/mcp](file:///c:/Users/james/projects/software/ui-studio/packages/adapters/mcp/src/index.ts) and [packages/mcp](file:///c:/Users/james/projects/software/ui-studio/packages/mcp/src/index.ts). | **Zero accounts.** Default opaque-origin iframe sandbox needs zero extra domains or cloud infra. |

#### B. The 2 Optional Stream Translators (Plane 4 Seam)

Neither of these is a UI library — they are just the two standard **transport event pipes** apps use when talking to a live backend agent:

| Element | Practically: What is it? | Technically: Where it slots in | External accounts / deps required |
| --- | --- | --- | --- |
| **4. Vercel AI SDK 7 Stream Translator** (`ai@7`, Apache-2.0) | The standard SSE stream format (`UIMessageChunk`: text deltas, reasoning steps, tool-call partial args, approval requests, custom `data-*` parts) used by TypeScript backends calling OpenAI / Anthropic / Gemini / Workers AI / Ollama. | **Optional thin adapter package** (e.g. `@navin_hill/agent-stream-ai-sdk`) outside the UI core. Translates `ai@7` stream chunks into our `AgentStreamPort` props so all `ui-studio` chat, trace, approval, and generative components work plug-and-play with AI SDK backends. | **Zero Vercel account.** `ai` is a local Apache-2.0 npm package that runs on Cloudflare, Node, or local. |
| **5. AG-UI 1.0 Stream Translator** (`@ag-ui/client`, MIT) | Open SSE/HTTP event protocol (`TEXT_MESSAGE_CONTENT`, `TOOL_CALL_START`, `STATE_DELTA`, `RUN_FINISHED`) used mainly when the backend agent is written in **Python** (LangGraph, CrewAI, PydanticAI, FastAPI) or Mastra. | **Optional thin adapter package** (e.g. `@navin_hill/agent-stream-ag-ui`) using only lightweight `@ag-ui/client` — **without** installing CopilotKit's heavy server runtime or hosted Copilot Cloud. | **Zero CopilotKit account.** Pure open-source event client. *(Can also be deferred until you connect a Python/AG-UI agent.)* |

*(And alongside those two, `@navin_hill/ui-studio-generative` ships a built-in **zero-dependency Mock / Scenario Stream Adapter** so every Studio showcase, Builder preview, test, and `staged` app works offline out of the box.)*

#### C. The 3 Items Proposed **OUT** For Now (Why Skipping Them Is Clean `/untard`)

1. **`OpenUI Lang` (`thesysdev/openui`):** A custom pseudo-code text DSL (`root = Card([BarChart(...)])`). Since **A2UI 1.0** covers structured JSON UI and **Prose-Tags** cover Markdown + inline widgets, a *third* custom syntax adds prompt/maintenance surface area (and an upstream `postinstall` telemetry script) without unlocking new UI capabilities. Can always be added later as a single parser adapter if needed.
2. **`A2UI 0.9`:** Just the deprecated pre-1.0 draft of A2UI with incompatible message names (`surfaceUpdate`/`beginRendering`). Only ever needed for legacy 0.9 mobile/demo compatibility.
3. **Raw Code-Execution Sandboxes (`OpenGenUI` LLM-written HTML/JS, `Prefab` LLM-written Python in browser Pyodide):** Instead of composing your `ui-studio` components, the model invents raw HTML/CSS/JS or downloads a ~10 MB WASM Python runtime (`Pyodide`) in the browser. Skipping this keeps every generated UI fast, accessible (WCAG AA), strictly themed to `ThemeParams` OKLCH tokens, and free of arbitrary generated-code XSS risks.

---

### Locked So Far & Ready Check

- **Package name:** `@navin_hill/ui-studio-generative` (`.` pure headless TS engine + `./react` `ui-studio` bindings) — **locked**.
- **Canvas scope:** Stick with and extend our existing open-source `@xyflow/react` + D3 primitives (plus harvested patterns from the audited repos), keeping any Excalidraw whiteboard wrapper as a later cleanup add-on — **locked**.

