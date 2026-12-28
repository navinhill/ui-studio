# Agent & Generative UI Roadmap — Full Plan

**Status:** AUTHORITATIVE · **Last verified:** 2026-12-28
**Plan sources (read-only):** `_ops/user-notes/agent-gen.md` · `_ops/roadmaps/Untitled.txt` · `_ops/audits/12-18-ingest/agent-generative-ui/audit-report.md` (vendor evidence only)
**Gate rule:** no item is DONE until **Verified → Published → Documented** all pass.

---

## 0. Reading guide

| Term | Meaning |
| --- | --- |
| **A items** | The 3 generative-UI formats proposed **IN** (§3). |
| **B items** | The 2 optional stream translators at the Plane 4 seam (§4). |
| **C items** | The 3 items **OUT** for now (§5). |
| **Verified** | Targeted tests + typecheck + build for the touched system pass; live/browser proof where UI changed. |
| **Published** | Changeset merged, Release workflow green, version live on npm. |
| **Documented** | Owning `docs/*.md`, `AGENTS.MD`, and this roadmap updated in the same change. |
| **End-state rule** | Already-working code is not re-integrated. Each item ships complete. |

**Versions source of truth:** `packages/*/package.json`. Verified 2026-12-28: theme@0.2.0 · builder@0.1.3 · motion@0.2.0 · templates@0.2.0 · ascii@0.1.1 · mcp@0.2.0 · contracts@0.4.0 · cli@0.4.0 · ui-studio@0.1.6 · ui-studio-shell@0.1.6.

---

## 1. Honest assessment — the audit is evidence, not architecture

The 14-vendor audit is strong **as raw vendor evidence**: A2UI `1.0` vs `0.9`, OpenUI's non-standard A2UI wrapper, `ai@7` vs CopilotKit's `ai@6` / Zod 3 vs Zod 4, `mcp-ui` doc drift, Prefab's Pyodide trust gap, `shadify` and `excalidraw-studio` prototype shortcuts.

Its proposed architecture (§6–§14) drifts from our ingestion model in three ways and is **not adopted as architecture**:

1. **Too protocol/gateway-centric.** It preserves 9 vendor payloads in a meta-envelope (`ArtifactEnvelope`) and leans on upstream UI kits (`assistant-ui`, `CopilotKit`, `@mdocui/react`, `mcp-ui`). We instead harvest the best primitives into **ONE Base UI + OKLCH catalog** (Components → Blocks → Shells/Pages → Apps + `public/r/` registry + Builder blocks) and discard redundant widget libraries.
2. **Couples three independent concerns into one 20-decision gate:** (a) generative + standard agentic UI components, (b) pure client-side schema/stream→UI rendering, (c) server-side permissions, approval digests, install runners, persistence. We separate them (§2, §6).
3. **Blurs present governance with the future Agent Runtime.** Our platform family (`contracts`, `core`, `access`, `agents`, `audit`, `mcp` adapter) **already solves** principal permissions, grants, `ToolRegistry`, `ApprovalPolicy`, OAuth 2.1, audit receipts, and `absent | staged | enabled` install planning. It intentionally stops short of LLM loops, threads/runs/checkpoints, and multi-agent orchestration.

---

## 2. Separation principle (locked)

**Every UI component and generative renderer is pure data-in / intent-out.**

- **In:** `(catalog, surfaceSpec | proseAst | sandboxHtml, dataModel, streamStatus)`
- **Out:** `onAction({ actionId, params, surfaceId })`, `onStateChange(path, value)`, `onDiagnostic(diag)`
- **Zero** permission, policy, token, or persistence logic in UI or the renderer.
- `ToolApprovalCard`, origin-trust banners, scope prompts are **pure stateless components**: `<ToolApprovalCard request={...} canDecide onApprove onDeny />`.
- A click inside a generated card/form, or an MCP App iframe `tools/call`, emits an **intent only**.
  - Studio / Builder / static → local mock or `StateStore` reducer.
  - Connected app → thin host **Action Bridge** → `@navin_hill/core` `executeToolCall()` (`member ∩ token scope ∩ agent_grants` → `ApprovalPolicy` → `audit_events`) → result **or** `status: "approval_required"` → mounts `<ToolApprovalCard />`.

**Already true today:** `ApprovalsPanel`, `AgentsPanel`, `ToolRunnerPanel`, `PermissionGate` (`packages/features/{agents,access}/src/react.tsx`) import zero Drizzle / Better Auth / OpenFGA / Hono / MCP. Apps mount identically against Studio mocks, `pglite` + `auth-none`, or Neon + Better Auth + OpenFGA (`packages/shell/src/context.ts`, `packages/foundation/contracts/src/install-flows.ts`).

---

## 3. A ITEMS — the 3 generative-UI formats IN

| ID | Format | Problem solved | How it slots in | Accounts / deps |
| --- | --- | --- | --- | --- |
| **A1** | **A2UI 1.0** (`a2ui`, Apache-2.0 spec) | Agent returns a structured native dashboard / card / table / form instead of chat text — rendered with **our** components + OKLCH tokens. | Pure TS translator in `@navin_hill/ui-studio-generative`: envelopes `createSurface` / `updateComponents` / `updateDataModel` / `deleteSurface`; flat component list (`id`, `component`, props); JSON-Pointer `{"@path": "/rows"}` bindings; typed `action` JSON out. Zod 4 validation + conformance fixtures. | **Zero accounts. Zero vendor runtime** (pure JSON spec). |
| **A2** | **Prose + Inline Tags** (`@mdocui/core` pattern, MIT) | Chat replies with embedded live widgets: Markdown + `{% metric label="MRR" value="$42k" /%}`. Pure JSON is clunky for prose; plain Markdown cannot mount components safely. | Streaming tokenizer → Markdown `ProseNode` | validated `ComponentNode`. Blocks raw HTML, `javascript:`, prototype keys. **Skip `@mdocui/react` widgets**; render tags with our components + charts. Either wrap `@mdocui/core` or a ~250-line clean-room parser (avoids `0.10.0` beta churn). | **Zero accounts.** 100% local on any text stream. |
| **A3** | **Stable MCP Apps (`ui://`)** (`ext-apps` rev `2026-01-26`, official MCP UI spec) | Sandboxed third-party mini-apps over MCP (3D viewer, map, Stripe widget, SQL debugger) — the standard Claude, Cursor, VS Code use. | `<SandboxedAppFrame />`: `<iframe sandbox="allow-scripts allow-forms">`; injects live OKLCH CSS vars from `@navin_hill/ui-studio-theme`; routes `postMessage` JSON-RPC (`ui/initialize`, resize, `tools/call`) through the Action Bridge. **ONE host policy owner** (CSP, origin, same-server routing, `visibility`) — never 4 competing hosts. Resource/visibility support on `packages/adapters/mcp` + `packages/mcp`. | **Zero accounts.** Opaque-origin sandbox, no extra domains. |

**Per-item gates:**

| ID | Verified | Published | Documented | Depends |
| --- | --- | --- | --- | --- |
| A1 | Conformance fixtures (valid + malformed envelopes); sanitizer, prototype-key rejection, fail-closed props. | Inside P2 package minor. | `docs/generative-ui.md` §A2UI. | P2 engine. |
| A2 | Tokenizer tests: partial chunks, unclosed tag, injection attempts. | Inside P2 package. | `docs/generative-ui.md` §Prose. | P2 engine, P1 renderer. |
| A3 | JSON-RPC round-trip fixtures; CSP + origin policy; theme-var bridge. | P1 component + P3 adapter. | `docs/generative-ui.md` §MCP Apps; `docs/platform.md`. | P1, P3, A7 governance. |

---

## 4. B ITEMS — the 2 optional stream translators (Plane 4 seam)

Neither is a UI library. They are the two standard transport event pipes apps use with a live backend agent.

| ID | Translator | What it is | Where it slots | Accounts |
| --- | --- | --- | --- | --- |
| **B1** | **Vercel AI SDK 7** (`ai@7`, Apache-2.0) | Standard SSE `UIMessageChunk` (text deltas, reasoning, tool-call partial args, approval requests, `data-*` parts) for TS backends → OpenAI / Anthropic / Gemini / Workers AI / Ollama. | Optional thin adapter (e.g. `@navin_hill/agent-stream-ai-sdk`) **outside the UI core**; translates chunks → `AgentStreamPort`. Isolated from CopilotKit's `ai@6` / Zod 3 server stack. | **Zero Vercel account.** |
| **B2** | **AG-UI 1.0** (`@ag-ui/client`, MIT) | Open SSE/HTTP event protocol (`TEXT_MESSAGE_CONTENT`, `TOOL_CALL_START`, `STATE_DELTA`, `RUN_FINISHED`) for Python agents (LangGraph, CrewAI, PydanticAI, FastAPI) / Mastra. | Optional thin adapter (e.g. `@navin_hill/agent-stream-ag-ui`) using only `@ag-ui/client` — **no** CopilotKit server runtime or Copilot Cloud. May be deferred until a Python/AG-UI agent is connected. | **Zero CopilotKit account.** |

**Also ships:** built-in **zero-dependency Mock / Scenario Stream Adapter** so every Studio showcase, Builder preview, test, and `staged` app runs offline.

**Per-item gates:**

| ID | Verified | Published | Documented | Depends |
| --- | --- | --- | --- | --- |
| B1 | Chunk → port-part mapping fixtures; approval + partial tool-call cases. | Optional adapter package. | `docs/generative-ui.md` §Translators. | P4 seam. |
| B2 | Event → port-part mapping fixtures. | Optional adapter package. | `docs/generative-ui.md` §Translators. | P4 seam. |

---

## 5. C ITEMS — OUT for now (`/untard`)

| ID | Item | Why out | Re-entry |
| --- | --- | --- | --- |
| **C1** | `OpenUI Lang` (`thesysdev/openui`) | A third custom DSL adds prompt/maintenance surface + upstream `postinstall` telemetry. A2UI 1.0 covers structured UI; prose-tags cover inline widgets. | Single parser adapter if ever needed. |
| **C2** | `A2UI 0.9` | Deprecated pre-1.0 draft (`surfaceUpdate` / `beginRendering`). Only for legacy 0.9 mobile/demo compat. | Optional isolated compat reader inside A1. |
| **C3** | Raw code-exec sandboxes (OpenGenUI HTML/JS, Prefab Pyodide Python) | Model-authored code = XSS surface + ~10 MB WASM; breaks WCAG AA + token theming. | Never by default; separate high-trust lane only. |

**Also cut:** `shadify` (174-item registry + 5 exporters supersede it), `mcp-ui` as authority (doc/code drift, drops CSP `_meta`), `AGenUI` C++, `excalidraw-studio` unauthenticated server.

---

## 6. The 4-plane boundary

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
│ Republishable TS core + ./react bindings    │            │
└──────────────────────┬──────────────────────┘            │
                       │ pure wire translators             ▼
┌──────────────────────┴───────────────────────────────────────────────────────┐
│ PLANE 3 — Existing Platform Systems & Wire Adapters (packages/foundation..adapters) │
│ • Governance (BUILT): contracts, core, access, agents, audit                 │
│ • Thin Wire Adapters (BUILD/EXTEND NOW): A2UI 1.0 (+0.9 compat), Stable MCP  │
│   Apps 2026-01-26 host policy on @navin_hill/mcp, optional parsers           │
└──────────────────────────────────────────────┬───────────────────────────────┘
                                              │
      ═══════════ EXPLICIT SEAM (AgentStreamPort + ToolExecutionPort) ═══════════
                                              │
┌─────────────────────────────────────────────┴───────────────────────────────┐
│ PLANE 4 — Future Agent Runtime & Orchestration Layer (DEFERRED / PRIOR WORK) │
│ • Today: Mock/Scenario replay (Studio) + optional thin translators          │
│ • Later: ModelPort, multi-turn loops, durable threads/runs/checkpoints,     │
│   suspend/resume, A2A, skill engine (jami-studio / studio-admin)             │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Plane 1 — one cohesive UI library (build now: consolidate existing + harvested UX)

Existing pieces to unify (do not fork): `apps/studio/src/primitives/ai/ai-chat-primitives.tsx`, `apps/studio/src/showcase/ai/`, `apps/studio/src/showcase/boardui/ai-suite.tsx` (`AgentThinking`), 20 legacy primitives in `packages/shell/src/ai-elements/` (frozen at 0.1.6 for `studio-admin`; harvest cleanly forward), 84 unmounted non-RTL example files in `vendor/shadcn/examples/base/` (measured 2026-12-28: 538 files, 454 mounted; the session note cited 94 AI demos at an earlier audit).

| Layer | Standard Agentic | Generative Agentic |
| --- | --- | --- |
| **1. Components** | Thread/message parts, branch switcher, `AgentThinking` (`wave|spin|stars|infinity`), `ReasoningTrace`, `ToolCallCard` (partial-arg → output/error), `ToolApprovalCard` / `HumanInputForm` / `Questionnaire`, `PlanChecklist` & `TaskQueue`, `PromptComposer` (slash/`@`/attachments/voice/steer), `Citations`, `ContextMeter`, `CheckpointPill`, `SubagentStatusList` | `GenerativeSurface` (catalog-bound tree/adjacency renderer, streaming skeletons, per-node error boundary), `StreamingProseSurface`, `ArtifactCard` & `ArtifactInspector` (Preview / Code / State / Diagnostics), `SandboxedAppFrame` (`ui://` iframe + OKLCH bridge + resize/teardown + origin badge), `NodeWorkflowCanvas` & `NetworkGraph` |
| **2. Blocks** | `AgentCopilotSidebarBlock`, `ApprovalQueueBlock` (inline + batch HITL), `AgentRunTraceBlock`, `McpToolExplorerBlock`, `PromptPlaygroundBlock` | `GenerativeArtifactSplitBlock`, `InlineGenerativeStreamBlock`, `SurfaceToBuilderBridgeBlock` (→ Visual Builder `StudioDocument`) |
| **3. Shells & pages** | Workstation shell with dockable Copilot rail + trace/terminal drawer; Agent Principals/Grants, Approval Policy, MCP Connections, Audit pages (unify `@navin_hill/agents/react`) | Split Canvas/Artifact Shell (conversational ↔ 50/50 live surface ↔ fullscreen); Catalog & Capability Inspector pages |
| **4. Apps** | **Agent Workspace** (threads, branches, traces, HITL), **Mission Control** (capabilities, approvals, receipts, MCP health), **Workflow Graph Studio** | **Generative UI Studio** (prompt → validated surfaces → `StudioDocument` + 5 exporters), **MCP Apps Workbench** (sandboxed `ui://` + theme sync), **Interactive Brief / Report** (streaming prose + live data blocks) |

### Plane 2 — pure headless generative engine (build now)

One lightweight framework-clean package; `packages/theme` and `packages/builder` stay pure.

- **Canonical `UiCatalog` (Zod 4 → JSON Schema 2020-12):** allowed components, prop schemas, slots, action names; progressive disclosure `listCatalogSummary()` → `getCatalogSchemas(ids)` → `renderCatalogPrompt({ verbosity })`.
- **Unified declarative surface store + stream compiler:** A2UI 1.0 flat lists + `@path` data models **and** streaming JSONL RFC 6902 patches + reactive JSON-Pointer `StateStore`; `sanitizeUrl`, prototype-key rejection, fail-closed props, 64-step action-chain budget.
- **`StudioDocument` promotion bridge:** pure `surfaceToStudioDocument()` → `packages/builder/src/schema.ts` → 5 deterministic exporters (TSX, static HTML, CLI/Registry, `AppManifest`, JSON).

### Plane 3 — governance (built) + wire adapters (build now)

- **Governance untouched in spirit.** Only additive contract refinements: optional `outputSchema` + `ui.visibility` (`["model","app"]`) on `ToolDescriptor`; exact argument-digest binding on approvals; deterministic `InstallPlan` digests/receipts (`install-flows.ts`); summary/detail pagination in `packages/mcp`.
- **Wire adapters** (A1, A3, optional `@mdocui/core` / `@openuidev/lang-core` behind adapters, telemetry off).

### Plane 4 — agent runtime seam (contract now, engine later)

- **Define now:** `AgentStreamPort` (evolves `AppContext.chat`'s `ChatTransport`) — normalized parts `text`, `reasoning`, `tool-call`, `approval-request`, `declarative-surface`, `mcp-app-resource`, `plan`, `citation`, `checkpoint`; methods `send()`, `decideApproval()`, `dispatchAction()`, `stop()`.
- **Runs today:** Mock/Scenario adapter + optional B1/B2 translators.
- **Plugs in later with zero rework in Planes 1–3:** jami-studio / `@agent-native/core`, hummingbird, studio-admin, ModelPort, durable runs, A2A → implements `AgentStreamPort`; calls `ToolRegistry` / `ApprovalPolicy`.

---

## 7. Package structure (locked)

**`@navin_hill/ui-studio-generative`** — same dual-entry pattern as `ui-studio-templates`, `ui-studio-motion`, and 10 of the 11 `packages/features/*` packages (all except `@navin_hill/content`, which is `.` only).

| Entry | Contents | Runs in |
| --- | --- | --- |
| `.` (pure TS + Zod 4, zero React/DOM) | `UiCatalog` + progressive disclosure; streaming parsers + `StateStore`; `surfaceToStudioDocument()`; Mock/Scenario adapter; `AgentStreamPort` types. | Workers, Node/Hono, `navin` CLI, MCP stdio server, tests, workers. |
| `./react` (React 19 + ui-studio bindings) | `<GenerativeSurface />`, `<StreamingProseSurface />`, `<SandboxedAppFrame />`, `<ArtifactInspector />`, `useGenerativeSurface`, default catalog → component map. | `apps/studio`, scaffolded `navin` apps, client apps. |

---

## 8. 14-vendor disposition

| Category | Vendors | Ingest / adapt / cut |
| --- | --- | --- |
| **Harvest patterns** → Plane 2 + Plane 1 | `json-render`, `assistant-ui`, `CopilotKit`, `Prefab`, `OpenIntelligentUI` | Harvest concepts + pure mechanics (JSON-Pointer `StateStore`, patch streaming, URL sanitization, action budgets; approval vs human-input vs interrupt states; summary→detail disclosure; split-artifact UX). **Do not** adopt widget kits or pre-1.0 state stores as owners. |
| **Adopt as thin standards / isolated adapters** (Plane 3/4) | `a2ui`, `ext-apps`, `mdocui` (`@mdocui/core` only), `ai` (AI SDK 7), `openui` (optional DSL) | A2UI 1.0 schemas/conformance; Stable MCP Apps `2026-01-26` behind our single sandbox + host policy; `@mdocui/core` AST → our components; thin AI SDK 7 + AG-UI 1.0 client translators. |
| **Reference-only / cut** | `shadify`, `mcp-ui`, `AGenUI`, `excalidraw-studio`, raw code-exec | See §5. |

---

## 9. Reference material (user notes — read-only, never edited)

| Note | Use |
| --- | --- |
| `# Agent Thinking.txt` | `AgentThinking` 4-variant reference (wave / spin / stars / infinity) + shimmer label + elapsed timer; reduced-motion fallback. |
| `# Color Picker.txt`, `# Color.txt` | React Aria color picker (HSB, keyboard, hex field, swatches, alpha); semantic token layering (foreground / text / background / border / graphs / state). |
| `# MCP.txt` | MCP server tool surface reference (`get_started`, `list_components`, `get_component`, `install_components`, `init_*`, `install_rules`, `install_skill`, theme, license). |
| `# Notification Center.txt` | Inbox with filter tabs, grouped timeline, unread, avatars, inline actions, empty state. |
| `# RTL.txt` | `DirectionProvider`, logical styles, locale→direction. |
| `# Text Area.txt`, `# Typography.txt` | React Aria textarea (auto-grow, counter); 13-style composite type scale mapped to tokens. |
| `application-shell1.tsx`, `changelog1.tsx`, `data-table1.tsx` | shadcn blocks: application shell, changelog, data table (TanStack). |
| `Align our workbench background with.txt` | **Studio workstream:** align Workbench background with added backgrounds; map a proper background editor space (Tools → Builder → Bento Builder; Theme Workbench → Colors / Backgrounds / Motions; Branding). |
| `Untitled.txt` (user-notes) | Reference repos + sites: `vercel-ai-sdk-shadcn-chat`, `shadcn-nextjs-admin`, `shadcn-mcp-server`, `shadcn-studio`, `dithercn`; shadcn.io backgrounds / icons / tools / easings; colors-picker. |

---

## 10. Execution order + swarm lanes

```text
P2 engine ──► P1 renderer ──► P4 seam ──► B1 / B2
    │              │
    ├── A1 ────────┤
    ├── A2 ────────┤
    └── A3 (needs P3 adapter + governance)
P3 contract refinements: parallel, after A7
Studio background editor space: independent
Framer Waves 2–4: independent (see framer-templates-roadmap.md)
```

| Lane | Items | Owns (no overlap) |
| --- | --- | --- |
| 1 Engine | P2, A1, A2 parser | `packages/generative/` (new) |
| 2 UI | P1 components/blocks/shells/apps, A3 frame, `./react` | `apps/studio/src/primitives/ai/`, `showcase/ai/`, `packages/generative/src/react/` |
| 3 Wire | A3 adapter, B1, B2 | `packages/adapters/*` (new), `packages/adapters/mcp/`, `packages/mcp/` |
| 4 Contracts | P3 refinements | `packages/foundation/contracts/`, `core/` |
| 5 Studio | background editor space | `apps/studio/src/workbench/`, `builder/` |
| 6 Templates | Framer Waves 2–4 | `packages/templates/`, `.agents/skills/framer-import/` |
| 7 Docs | `docs/generative-ui.md`, AGENTS.MD, this file | `docs/`, `_ops/roadmaps/` |

**Done =** Verified → Published → Documented for every item touched.

---

## 11. Locked decisions + open questions

**Locked (user):**
1. Package name `@navin_hill/ui-studio-generative` (`.` + `./react`).
2. Canvas: extend `@xyflow/react` + D3; Excalidraw wrapper is a later add-on.
3. Separation principle (§2) and 4-plane boundary (§6).

**Open (not assumed):**
1. Initial adapter set = A1 + A2 + A3 with thin B1/B2, leaving C1–C3 out — confirm.
2. Whether `@mdocui/core` is wrapped or a clean-room parser is written.

---

## 12. Explicitly out of scope

- Raw model-authored HTML/JS/Pyodide execution.
- `OpenUI Lang`, `A2UI 0.9` as authority, `mcp-ui`, `shadify`, `AGenUI`, `excalidraw-studio` server.
- A fifteenth universal UI wire format or a meta-envelope preserving 9 vendor payloads.
- Hosted multi-tenant cloud accounts or team lock-in to use Studio.
- Second design system or legacy 0.1.6 customizer revival.
- Full Plane 4 agent runtime — contract only.

---

## 14. Verification record (measured against the code, 2026-12-28)

Every number below was measured directly in this repository, not copied from another document.

| Claim | How it was measured | Result |
| --- | --- | --- |
| Separation principle holds | Import scan of `packages/features/{agents,access}/src/react.tsx` | **0** imports of Drizzle / Better Auth / OpenFGA / Hono / MCP. Panels present: `AgentsPanel`, `ApprovalsPanel`, `ToolRunnerPanel`, `PermissionGate`. |
| `AppCapability` / `ChatTransport` | `packages/shell/src/{manifest,context}.ts` | `'data' \| 'storage' \| 'chat'`; `ChatTransport` present. |
| Governance exists | `packages/foundation/contracts/src/{ports,install-flows}.ts`, `core/src/agents.ts` | `ToolDescriptor`, `ApprovalPolicy`, `executeToolCall`, `absent \| staged \| enabled` all present. |
| Presets | `packages/theme/src/preset-data.json` | **125** across **6** badge groups (`navin_hill` 3, `Templates` 17, `Brands` 5, `Atelier` 35, `TweakCN` 38, `DaisyUI` 27). |
| Style profiles | `packages/theme/src/styles.ts` | **8** |
| Motion | `packages/motion/src/{catalog,react}.ts(x)` | **20** recipes, **15** React components |
| Templates / harvested | `packages/templates/src/templates/*/manifest.ts`, `apps/studio/public/r/harvested-*.json` | **17** templates, **8** harvested components, **8** registry items |
| Open-code registry | `apps/studio/public/r/*.json` + `index.json` | **174** items across **17** categories |
| Publishable packages | `node scripts/release-packages.mjs` | **51** |
| Builder exporters | `packages/builder/src/export.ts` | **5**: `exportScreenTsx`, `exportStaticHtml`, `exportCliInstall`, `exportAppManifest`, `exportDocumentJson` |
| Apps | `apps/studio/src/showcase/curated-groups.json` → `apps` | **25**, including `Project Installer` and `Mission Control` |
| Legacy AI primitives | `packages/shell/src/ai-elements/*` | **20** files |
| Dual-entry packages | `exports` in each `package.json` | `ui-studio-templates`, `ui-studio-motion`, and **10 of 11** feature packages have `.` + `./react`. **`@navin_hill/content` is `.` only.** |
| Unmounted upstream examples | `vendor/shadcn/examples/base/*.tsx` vs `showcase/generated-modules.ts` | **538** non-RTL files, **454** mounted, **84** not mounted. |

**Not independently measured (pre-existing doc figures, unchanged by this roadmap):** font counts (261 families / 47 bundled / 457 self-hosted assets), per-package test counts, deploy and live-verification claims, and the Framer archive counts in `framer-templates-roadmap.md`.
---

## 13. Change log

| Date | Change |
| --- | --- |
| 2026-12-28 | Created from the full generative-UI session plan (`agent-gen.md`, `Untitled.txt`) + audit evidence. Maps A/B/C items, 4-plane boundary, package structure, vendor disposition, references, execution. |