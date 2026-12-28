# Agents and Generative UI — Full Audit and Integration Report

> **Status:** pre-decision audit; **not an implementation plan or approval to extract code**
>
> **Audit date:** 2026-12-28
>
> **UI Studio revision:** [`76df962ed0fa1b0283815c9abe4dc37ab349d2f8`](https://github.com/navinhill/ui-studio/commit/76df962ed0fa1b0283815c9abe4dc37ab349d2f8)
>
> **Decision gate:** [User Discussion](#14-user-discussion-gate)

## Reading conventions

- **Verified** means checked against a pinned repository revision or a current primary specification.
- **Proposed** means an architectural recommendation for discussion, not an approved contract.
- **Unknown** means the audit did not establish the claim; it is not filled in with an assumption.
- Repository examples and demo applications are not described as protocols or production libraries unless their source supports that classification.

## Executive conclusion

UI Studio should **not** create a fifteenth universal UI wire format, import fourteen vendor stacks, or flatten every payload into `StudioDocument`.

The evidence supports a small UI-Studio-owned semantic envelope with **explicit payload profiles and loss-aware adapters**:

1. **Agent run/event profiles:** AG-UI 1.0 and AI SDK `UIMessage`/`UIMessageChunk` remain distinct contracts.
2. **Declarative surface profile:** A2UI 1.0 is the strongest current standards-based candidate for catalog-constrained native rendering. A2UI 0.9 needs a separate compatibility profile for AGenUI and older CopilotKit flows.
3. **Embedded application profile:** Stable MCP Apps (`2026-01-26`) covers predeclared, sandboxed HTML resources. MCP-UI is an SDK/compatibility option, not the schema authority.
4. **Authoring document profile:** `StudioDocument` remains UI Studio's durable visual-authoring model; Excalidraw checkpoints remain diagram-specific documents.
5. **Generated-code trust profile:** Open Generative UI, remote components, and Prefab's model-authored Python are optional high-trust lanes—not declarative UI and not defaults.
6. **Install-plan profile:** one deterministic, reviewable plan drives CLI, in-app, and agent installs. Preview, package installation, capability activation, and tool execution require separate state transitions and approvals.

**Proposed default:** declarative, host-allowlisted components first; sandboxed MCP Apps when explicitly negotiated; text/structured fallback everywhere else; generated code disabled unless separately approved. Use upstream libraries behind adapters rather than copying their runtimes.

The existing UI Studio capabilities that make this practical are already present: pure contracts and Zod, a shared tool registry with permissions/approvals/audit, `StudioDocument`, deterministic install planners, a three-state capability lifecycle, CLI/GUI parity work, two MCP surfaces, registry artifacts, and progressive in-app installer tiers. The main work is to connect them without erasing protocol, trust, or persistence boundaries.

---

## 1. Scope and verification method

### 1.1 Audited inputs

All fourteen supplied forks were cloned into session-local evidence storage and verified at these exact revisions. No product dependency was installed and no vendor source was copied into UI Studio.

| Repository | Audited revision | Upstream position at audit | License evidence |
| --- | --- | --- | --- |
| `openui` | [`b9ed7d22afcdb964241ae584d20343eef964e049`](https://github.com/jamesnavinhill/openui/commit/b9ed7d22afcdb964241ae584d20343eef964e049) | Identical to `thesysdev/openui` | MIT |
| `a2ui` | [`929c45ed134fd725ac6448bed7a6d825ec7bb10b`](https://github.com/jamesnavinhill/a2ui/commit/929c45ed134fd725ac6448bed7a6d825ec7bb10b) | Identical to `a2ui-project/a2ui` | Apache-2.0 |
| `OpenIntelligentUI` | [`6f93d01581ac97d46ef1ac8ebc078e36c50bd4cf`](https://github.com/jamesnavinhill/OpenIntelligentUI/commit/6f93d01581ac97d46ef1ac8ebc078e36c50bd4cf) | Identical to `CopilotKit/OpenIntelligentUI` | MIT |
| `ai` | [`7309a128ddb74a5a4506331ce6a1b88b55e369c4`](https://github.com/jamesnavinhill/ai/commit/7309a128ddb74a5a4506331ce6a1b88b55e369c4) | Identical to `vercel/ai` | [Apache-2.0 in source](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/LICENSE#L1-L13), despite imprecise API metadata |
| `json-render` | [`6907fa9944d22878bb3b62eb36b4dc1963d45f0b`](https://github.com/jamesnavinhill/json-render/commit/6907fa9944d22878bb3b62eb36b4dc1963d45f0b) | Identical to `vercel-labs/json-render` | Apache-2.0 |
| `CopilotKit` | [`922acb9a4d4d6708f43b92ede3b5a38c340d8671`](https://github.com/jamesnavinhill/CopilotKit/commit/922acb9a4d4d6708f43b92ede3b5a38c340d8671) | Identical to `CopilotKit/CopilotKit` | MIT for scoped OSS source; hosted/other terms are separate |
| `assistant-ui` | [`f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe`](https://github.com/jamesnavinhill/assistant-ui/commit/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe) | Identical to `assistant-ui/assistant-ui` | MIT |
| `mcp-ui` | [`2b10490910943640deeb2d9012ad417d4c0e9025`](https://github.com/jamesnavinhill/mcp-ui/commit/2b10490910943640deeb2d9012ad417d4c0e9025) | Identical to `MCP-UI-Org/mcp-ui` | Apache-2.0 |
| `excalidraw-studio` | [`710ea8818ccab07cd5a84832caebe2fe06b60f7b`](https://github.com/jamesnavinhill/excalidraw-studio/commit/710ea8818ccab07cd5a84832caebe2fe06b60f7b) | Identical to `CopilotKit/excalidraw-studio` | MIT |
| `ext-apps` | [`28501ce9f6db6f3adf170915ebdbb2dac6915da3`](https://github.com/jamesnavinhill/ext-apps/commit/28501ce9f6db6f3adf170915ebdbb2dac6915da3) | Identical to `modelcontextprotocol/ext-apps` | [MIT→Apache-2.0 transition; docs also include CC-BY-4.0](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/LICENSE#L1-L10) |
| `AGenUI` | [`66333730bdd934694caa99bc3c42fa0796438bf7`](https://github.com/jamesnavinhill/AGenUI/commit/66333730bdd934694caa99bc3c42fa0796438bf7) | Identical to `AGenUI/AGenUI` | Apache-2.0 plus [NOTICE-covered LGPLv2.1/MIT/Apache dependencies](https://github.com/jamesnavinhill/AGenUI/blob/66333730bdd934694caa99bc3c42fa0796438bf7/NOTICE#L1-L65) |
| `prefab` | [`5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66`](https://github.com/jamesnavinhill/prefab/commit/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66) | Identical to `PrefectHQ/prefab` | Apache-2.0 |
| `mdocui` | [`c7ce0f732c4f774c4ae75844b77e8e85b3c8a768`](https://github.com/jamesnavinhill/mdocui/commit/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768) | One commit behind; the later commit changes only `README.md` and `SKILL.md` | MIT |
| `shadify` | [`07ffbae682e6834d055bdd1260938f8541c10118`](https://github.com/jamesnavinhill/shadify/commit/07ffbae682e6834d055bdd1260938f8541c10118) | Identical to `CopilotKit/shadify` | MIT |

The later `mdocui` upstream commit is [`0d3a9faba96118b7eb0ce074eff6b5f871f77d26`](https://github.com/mdocui/mdocui/commit/0d3a9faba96118b7eb0ce074eff6b5f871f77d26); it adds live-demo documentation links, not code changes.

### 1.2 Independent checks

- Six scoped research agents were launched. Five completed standards and eleven vendor audits. The broad three-repository agent was cancelled without output; `openui`, `OpenIntelligentUI`, and `AGenUI` were then audited directly from pinned local source.
- **464 unique subagent GitHub permalinks** were mechanically checked against the pinned local files and line ranges. Two additional citations had ranges one or two lines beyond EOF; their claims were manually verified in the same files and are corrected here.
- Current protocol claims were independently checked against official MCP, MCP Apps, AG-UI, A2UI, Agent Skills, JSON Schema, and W3C sources.
- UI Studio findings were read from the actual monorepo at the revision above, not inferred from its README.

### 1.3 Limits

This was a source/specification audit, not a runtime certification. No vendor build matrix, live model call, browser sandbox escape test, cross-host interoperability run, screen-reader study, or legal review was performed. Host-support matrices and “production ready” statements are not treated as proof. Before implementation, selected npm artifacts and exact host versions need conformance, security, accessibility, and build verification.

---

## 2. Current standards baseline

| Area | Verified current baseline | Integration consequence |
| --- | --- | --- |
| Core MCP | [`2026-07-28`](https://modelcontextprotocol.io/specification/2026-07-28): stateless requests, per-request version/capability metadata, `server/discover` | Do not put legacy session initialization in the canonical model. Use a dual-era adapter if backward compatibility is approved. |
| MCP compatibility | [Modern, Legacy, and Dual-era terminology](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning); unsupported versions return supported versions | Negotiate explicitly; never echo an arbitrary requested version. |
| MCP tools | [`inputSchema`, optional `outputSchema`, structured results, deterministic ordering, pagination/caching](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) | Add output contracts and stable discovery. Tool annotations are untrusted hints, not authorization. |
| MCP Apps | Stable optional extension [`io.modelcontextprotocol/ui`](https://modelcontextprotocol.io/extensions/overview), revision [`2026-01-26`](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L36-L55) | Keep core MCP, Apps-channel, and Draft versions separate. Raw HTML is the stable content type; external URL and Remote DOM are not equivalent stable modes. |
| MCP Apps tool visibility | [`_meta.ui.resourceUri` and `visibility: ["model", "app"]`](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L319-L404) | App-only tools support non-disclosure, but visibility is routing—not proof of safety. Enforce it in the host. |
| MCP authorization | [Current authorization profile](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization): resource-server role, RFC 9728 discovery, RFC 8707 resource indicators, audience validation, and token-passthrough prohibition; Dynamic Client Registration is Deprecated in favor of Client ID Metadata Documents | Keep legacy/draft authentication behavior behind a versioned adapter. HTTP and STDIO can use different credentials without changing approval meaning. |
| AG-UI | [`1.0`](https://docs.ag-ui.com/spec/1.0); 1.1 is a draft with no SDK implementation | AG-UI carries ordered agent events; it explicitly does not define UI rendering or authorization. |
| A2UI | [`1.0 Current`](https://a2ui.org/specification/v1.0-a2ui/), last updated 2026-12-15; [version registry](https://a2ui.org/specification/versions.json) | Strongest declarative surface candidate. A2UI 0.9 is not wire-compatible and needs its own adapter. |
| Agent Skills | [Living specification](https://agentskills.io/specification), with metadata → instructions → resources progressive disclosure; no declared format version | Use content digests rather than inventing “Agent Skills 1.0.” `allowed-tools` is experimental. |
| Skills over MCP | [Beta extension](https://modelcontextprotocol.io/extensions/skills/overview), despite a Final SEP | Opt in only after capability negotiation. Preserve origin + URI + complete manifest digests; do not prefetch supporting files. |
| Schema/transport | [JSON Schema 2020-12](https://json-schema.org/draft/2020-12/schema), [JSON-RPC 2.0](https://www.jsonrpc.org/specification) | Use explicit schema IDs/versions and local `$ref` bundles by default. JSON-RPC is transport-independent, not a UI schema. |
| Accessibility | [WCAG 2.2, W3C Recommendation](https://www.w3.org/TR/WCAG22/); [WAI-ARIA APG is informative](https://www.w3.org/WAI/ARIA/apg/about/introduction/) | Target WCAG 2.2 AA with behavior tests; ARIA fields alone do not prove accessibility. |
| Web isolation | [WHATWG iframe sandbox](https://html.spec.whatwg.org/multipage/iframe-embed-object.html#attr-iframe-sandbox) and [`postMessage` security](https://html.spec.whatwg.org/multipage/web-messaging.html#security-postmsg); CSP3 and Permissions Policy remain W3C Working Drafts | Validate origin, source, schema, lifecycle, size, and permission state. Treat CSP as defense-in-depth, not sanitization. |
| Registry/publishing | [MCP Registry is Preview](https://modelcontextprotocol.io/registry/about); [npm provenance limitations](https://docs.npmjs.com/generating-provenance-statements/#provenance-limitations) | Registry presence and provenance are evidence, not safety guarantees. Pin, review, verify, and audit installations. |

**Important distinction:** modern core MCP removed the core `initialize` handshake, but the MCP Apps View still has its own `ui/initialize` lifecycle. These are separate channels and must not be “simplified” into one.

---

## 3. Vendor audit

### 3.1 OpenUI — streaming language and runtime family

**Verified.** OpenUI 1.0 specifies a compact, line-oriented language, named statements, forward references, streaming-tolerant parsing, reactive state, expressions, forms, queries/mutations, custom functions/actions, and changed-statement patches merged after stream completion. Its `LibrarySpec` uses JSON Schema and deterministic prompts; stored message markers preserve content/context/end state and missing `end` indicates truncation. [Overview](https://github.com/jamesnavinhill/openui/blob/b9ed7d22afcdb964241ae584d20343eef964e049/spec/overview.md#L1-L78), [LibrarySpec and prompt rules](https://github.com/jamesnavinhill/openui/blob/b9ed7d22afcdb964241ae584d20343eef964e049/spec/prompt.md#L18-L32), [message protocol](https://github.com/jamesnavinhill/openui/blob/b9ed7d22afcdb964241ae584d20343eef964e049/spec/prompt.md#L351-L426).

The framework-neutral evaluator uses registered functions rather than JavaScript `eval`; custom functions are required to be pure and host actions are emitted to the host. The library includes React/Vue/Svelte/Angular/Swift/Compose/channel runtimes and an MCP-client-shaped tool provider. Accessibility remains renderer/catalog-owned. URL scheme and remote-content policy are not supplied by the core `@OpenUrl` string schema, so UI Studio must enforce them.

`@openuidev/a2ui` is explicitly an **experimental custom profile**: it carries OpenUI Lang statements as component-array strings and shows `version: "v1.0"`. Stock A2UI 1.0 schemas expect object component definitions and `version: "1.0"`. It must not be advertised as drop-in A2UI interoperability without a dedicated profile/conformance suite. [Custom profile](https://github.com/jamesnavinhill/openui/blob/b9ed7d22afcdb964241ae584d20343eef964e049/packages/a2ui/README.md#L1-L38), [stock A2UI schema](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/agent_to_renderer.json#L1-L24).

**Proposed disposition:** consume `@openuidev/lang-core` selectively as an optional language adapter and reuse its 1.0 conformance fixtures. Do not replace A2UI's canonical object messages with this custom profile. Review install-time behavior: `@openuidev/lang-core` has a `postinstall` script that sends disclosed pseudonymous telemetry unless disabled. [Package script](https://github.com/jamesnavinhill/openui/blob/b9ed7d22afcdb964241ae584d20343eef964e049/packages/lang-core/package.json#L1-L29), [telemetry entry](https://github.com/jamesnavinhill/openui/blob/b9ed7d22afcdb964241ae584d20343eef964e049/packages/lang-core/src/postinstall.ts#L1-L5), [disclosure and opt-out](https://github.com/jamesnavinhill/openui/blob/b9ed7d22afcdb964241ae584d20343eef964e049/packages/lang-core/src/telemetry/install.ts#L1-L20).

### 3.2 A2UI — normative declarative surface protocol

**Verified.** A2UI 1.0 is stable and transport-independent, with Draft 2020-12 schemas and conformance material. Agent→renderer messages are `createSurface`, `updateComponents`, `updateDataModel`, `deleteSurface`, `callRendererFunction`, and `agentFunctionResponse`; renderer→agent messages cover actions, agent calls, function responses, and errors. It separates component structure from a reactive data model, supports mixed/versioned catalogs, `@path`/`@call`, accessibility metadata, and caller/user-activation constraints. [Protocol](https://a2ui.org/specification/v1.0-a2ui/), [message schema](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/agent_to_renderer.json#L1-L24), [renderer events](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/renderer_to_agent.json#L1-L30), [catalog functions](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/catalog_definition.json#L1-L50).

`deleteSurface` is idempotent, data `null` deletes at a path, ordered delivery is required, and function calls are named catalog calls—not arbitrary transmitted code. The A2UI MCP binding (`org.a2ui/ui`, `a2ui://`, `application/a2ui+json`) is separate from official MCP Apps. A dual-capable host should deterministically render at most one representation.

**Proposed disposition:** make A2UI 1.0 the preferred declarative interoperability profile and reuse official schemas/conformance fixtures. Preserve native payloads; do not force OpenUI, json-render, Prefab, or mdocUI through a lossy “A2UI-looking” conversion. Add a distinct 0.9 reader where required.

### 3.3 OpenIntelligentUI — reference application, not a general protocol

**Verified.** This is a Next.js/CopilotKit frontend plus a Python Deep Agent/FastAPI service and optional standalone MCP server. A visualization router selects text, A2UI tables, or Open Generative UI. Custom output streams ordered CSS/HTML/JavaScript channels into Websandbox iframes; follow-ups create new agent turns and snapshots rather than patching a shared document. The default process-memory checkpoint store is not durable shared storage. [Architecture](https://github.com/jamesnavinhill/OpenIntelligentUI/blob/6f93d01581ac97d46ef1ac8ebc078e36c50bd4cf/docs/architecture.md#L1-L68), [router](https://github.com/jamesnavinhill/OpenIntelligentUI/blob/6f93d01581ac97d46ef1ac8ebc078e36c50bd4cf/apps/agent/src/visualization_router.py#L1-L70).

Positive controls include Zod-validated host functions, bounded/busy-aware prompt submission, HTTPS-only link opening with optional origin allowlists, and `noopener,noreferrer`. These patterns do not make arbitrary model-authored code a safe default. [Sandbox functions](https://github.com/jamesnavinhill/OpenIntelligentUI/blob/6f93d01581ac97d46ef1ac8ebc078e36c50bd4cf/apps/app/src/lib/sandbox/sandbox-functions.ts#L1-L109), [prompt bridge](https://github.com/jamesnavinhill/OpenIntelligentUI/blob/6f93d01581ac97d46ef1ac8ebc078e36c50bd4cf/apps/app/src/lib/sandbox/prompt-bridge.tsx#L1-L80).

The standalone MCP server exposes custom `skills://` plain-text resources, prompts, and `assemble_document` returning raw HTML text. These are **not** the Beta Skills-over-MCP contract: there is no standard `skill://` identity, frontmatter, manifest digest, or approval model, and the HTML tool is not itself an MCP Apps `ui://` resource. [MCP server](https://github.com/jamesnavinhill/OpenIntelligentUI/blob/6f93d01581ac97d46ef1ac8ebc078e36c50bd4cf/apps/mcp/src/server.ts#L1-L109), [skill loader](https://github.com/jamesnavinhill/OpenIntelligentUI/blob/6f93d01581ac97d46ef1ac8ebc078e36c50bd4cf/apps/mcp/src/skills.ts#L1-L22).

**Proposed disposition:** reference for renderer routing, validated sandbox callbacks, BYOK handling, and snapshot UX. Do not adopt its provider-specific router, raw-code default, process-memory persistence, or custom skills protocol. Any generated-code integration belongs in a separately approved trust lane.

### 3.4 AI SDK — model/tool loop and typed UI message streaming

**Verified.** The audited `ai@7.1.21` provides provider-neutral agent/tool infrastructure and a headless UI layer. `UIMessage` has stable message IDs, roles, metadata, and ordered parts: text, reasoning, tools, files, sources, custom content, data, steering, and steps. Tool states distinguish partial input, available input, approval request/response, output, error, and denial; this is not a general component-tree catalog. [Message contract](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui/ui-messages.ts#L46-L92), [tool states](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/src/ui/ui-messages.ts#L445-L520), [package version](https://github.com/jamesnavinhill/ai/blob/7309a128ddb74a5a4506331ce6a1b88b55e369c4/packages/ai/package.json#L1-L17).

AI SDK supports structured tool definitions, approval continuations, MCP, and explicit `toolSearch`/deferred tool loading. RSC remains experimental and is not a recommended base for this integration.

**Proposed disposition:** optional AI SDK 7 server/stream adapter using upstream validation and approval behavior. Preserve data-part visibility and tool-call IDs. Do not cast AI SDK parts directly into AG-UI events or `StudioDocument`. Keep this dependency isolated from CopilotKit Runtime's audited AI SDK 6 range.

### 3.5 json-render — schema-driven specs, patches, and action machinery

**Verified.** json-render's default `Spec` is an application/framework contract, not a versioned independent standard: `{ root, elements, state? }`, where elements contain `type`, `props`, child/slot keys, visibility, actions, repeat, and watchers. It supports JSON Pointer state, RFC 6902 patches, Zod-generated catalogs/prompts, structural diagnostics, confirmation/success/error action chains, and a shared chain-step budget. [Spec and patches](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/types.ts#L42-L88), [Spec/root/state](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/types.ts#L198-L257), [actions](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/actions.ts#L35-L73), [validation](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/spec-validator.ts#L1-L65).

Its A2UI documentation illustrates an older pre-1.0 shape (`surfaceUpdate`, `beginRendering`, `dataModelUpdate`) and must not be used as the current A2UI contract. [Documentation example](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/apps/web/content/docs/a2ui.mdx#L7-L63).

**Proposed disposition:** strong reference/upstream dependency for patch compilation, state-store abstraction, prompt/schema generation, validation/autofix diagnostics, and action budgets. Record package/schema digests because the default `Spec` lacks a protocol-version member. Keep its action and patch semantics distinct from A2UI.

### 3.6 CopilotKit — AG-UI application stack with several generative UI lanes

**Verified.** CopilotKit provides frontend/runtime/agent integration around AG-UI and multiple distinct primitives: components as tools, tool-call rendering, state rendering, reasoning, A2UI, MCP Apps, and Open Generative UI. These must not be merged into one “generative UI” API. [Official primitive comparison](https://docs.copilotkit.ai/concepts/generative-ui-overview), [catalog implementation](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/react-core/src/v2/generative-ui/catalog.ts#L103-L147).

The audited Runtime uses `@ag-ui/*@1.0.5` and `ai@^6.0.104`; current assistant-ui's AI SDK adapter requires AI SDK 7. CopilotKit's A2UI catalog guidance uses Zod 3 while assistant-ui uses Zod 4. These are dependency boundaries, not reasons to force one hoisted version. [Runtime dependencies](https://github.com/jamesnavinhill/CopilotKit/blob/922acb9a4d4d6708f43b92ede3b5a38c340d8671/packages/runtime/package.json#L84-L108), [assistant-ui adapter](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/ai-sdk/package.json#L62-L71).

Open Generative UI streams model-authored HTML/CSS/JS; MCP `modelContext`, same-origin fallback, and WebMCP are separate high-trust opt-ins. MCP Apps and A2UI accessibility still depend on host components and policy.

**Proposed disposition:** use AG-UI directly as the interoperability adapter; adopt CopilotKit packages only for concrete runtime/rendering requirements. Isolate its server dependency graph. Do not copy CopilotKitCore, run multiple MCP Apps hosts, or enable generated code/model-context bridges by default.

### 3.7 assistant-ui — chat runtimes, presentation, and multiple UI registry layers

**Verified.** assistant-ui supplies production-oriented chat primitives and runtime adapters, but remains pre-1.0 with unstable API surfaces. Its internal `ThreadMessage` contract is not a universal wire standard. Generative UI includes at least three layers: a backend-driven `{ component, props, children, key }` message part, a model-driven `present` tree, and richer spec mode with state/bindings/conditions. Component and action allowlists are separate. [Message tree](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/core/src/types/message.ts#L118-L165), [registry/actions](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/generative-ui/src/actionRegistry.ts#L18-L74).

It supports AI SDK, AG-UI, MCP, and MCP Apps. App-only visibility still requires explicit toolkit filtering. `safe-content-frame` uses hashed separate origins; a custom shim domain must preserve that isolation rather than merely sharing the `allow-same-origin allow-scripts` flags. [Frame model](https://github.com/jamesnavinhill/assistant-ui/blob/f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe/packages/safe-content-frame/src/index.ts#L10-L24).

**Proposed disposition:** optional React presentation/runtime adapter and registry-installed elements, not the canonical protocol owner. Wrap pre-1.0 APIs. Reuse its approval UI concepts without conflating approvals, human input, and interrupts. Select it—or another MCP Apps host—once per deployment, not all of them.

### 3.8 MCP-UI — community SDK and legacy/host compatibility

**Verified.** MCP-UI pioneered UI-over-MCP patterns and now implements MCP Apps, but it is not the standard itself. Stable MCP Apps supports `text/html;profile=mcp-app`; historical external URL and Remote DOM modes must not be presented as equivalent stable content types. [Current project position](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/docs/src/about.md#L3-L22), [stable resource requirements](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L265-L287).

Pinned source and documentation diverge: the TypeScript client exports `AppRenderer`/`AppFrame`, while some documentation still describes older renderers/adapters. Its HTML-only resource reader returns the HTML string and not resource `_meta`, so CSP/permission metadata must be loaded and enforced separately in that path. [Exports](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/index.ts#L1-L37), [HTML reader](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/utils/app-host-utils.ts#L123-L150).

**Proposed disposition:** optional host/server or legacy compatibility dependency behind the official Stable Apps schema. Do not use MCP-UI documentation as the canonical schema or silently upgrade its locked ext-apps generation. Preserve and enforce resource metadata in UI Studio's own host policy.

### 3.9 Excalidraw Studio — optional diagram MCP App and checkpoints

**Verified.** This is a feature-rich reference app, not a generic UI protocol. It uses MCP Apps `create_view`/`draw_element`, JSON-string element arrays, partial tool input, SVG reveal/morphing, app-only checkpoint tools, and local/file or Redis checkpoints. `read_me` is a useful on-demand disclosure step; app-only tools demonstrate model non-disclosure. [Server registrations](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L411-L548), [app-only tools](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L598-L742).

There are material portability/security blockers: unauthenticated checkpoint REST endpoints with unrestricted CORS, a custom parent/widget `postMessage(..., "*")` path without origin/source checks, tool/manifest/schema drift, and shallow element validation. [HTTP routes](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/main.ts#L26-L47), [parent message handling](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/app/page.tsx#L483-L523), [tool schema](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L430-L465).

**Proposed disposition:** later optional isolated diagram capability only if product-required. Reuse its rendering ideas and `read_me` pattern, but replace REST/custom synchronization with one authenticated, tenant-scoped, atomic document/action flow. Regenerate prompts from the actual schema and validate every element.

### 3.10 ext-apps — official Stable MCP Apps specification and SDK

**Verified.** ext-apps owns the Stable MCP Apps specification and official SDK. It separates predeclared resources, tool↔resource bindings, raw HTML payloads, requested CSP/permissions, host capabilities, theming, sizing, display modes, and teardown. [Stable resource model](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L55-L220), [host theming variables](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L791-L891).

The automatic `AppBridge` forwarding path passes View `tools/call` requests to the connected client; the reviewed path does not itself enforce `_meta.ui.visibility`. UI Studio must enforce same-server routing, visibility, schemas, and approval policy rather than delegating them to SDK defaults. [Forwarding path](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/app-bridge.ts#L2403-L2450), [normative visibility](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L395-L402).

**Proposed disposition:** normative Stable Apps source and preferred SDK/schema dependency behind a strict host adapter. Stable and Draft features need independent negotiation. Its license transition requires file/contribution-level review before copying source or docs; using packages does not eliminate NOTICE/attribution obligations.

### 3.11 AGenUI — native mobile A2UI 0.9 SDK

**Verified.** AGenUI is not AG-UI. It is a shared C++ engine plus iOS/Android/HarmonyOS native renderers implementing **A2UI v0.9**, with native surfaces, streaming extraction, themes, custom components, and host-registered function calls. [Architecture/components](https://github.com/jamesnavinhill/AGenUI/blob/66333730bdd934694caa99bc3c42fa0796438bf7/README.md#L31-L105), [v0.9 message structs](https://github.com/jamesnavinhill/AGenUI/blob/66333730bdd934694caa99bc3c42fa0796438bf7/core/include/agenui_dispatcher_types.h#L15-L45).

Its freestanding catalog has no `protocolVersion`, which under the current A2UI catalog schema defaults to 0.9. A2UI 1.0 removes the old theme model and changes envelopes/bindings, so no silent upgrade is valid. The stream extractor has a 10 MiB buffer and drops overflow with a log; a canonical host must surface that as truncation/error, never success. [Catalog](https://github.com/jamesnavinhill/AGenUI/blob/66333730bdd934694caa99bc3c42fa0796438bf7/agenui_catalog.json#L1-L15), [stream buffer](https://github.com/jamesnavinhill/AGenUI/blob/66333730bdd934694caa99bc3c42fa0796438bf7/core/src/stream/agenui_protocol_stream_extractor.cpp#L1-L24).

The Agent Skill is a strong progressive-disclosure example: task-specific reference tables say exactly what to load, with validation and diff-based iteration. [Skill workflow](https://github.com/jamesnavinhill/AGenUI/blob/66333730bdd934694caa99bc3c42fa0796438bf7/skills/a2ui-generation/SKILL.md#L1-L65). `Web`, `RichText`, network images, local resources, and file URLs enlarge the trust surface beyond plain native components.

**Proposed disposition:** native compatibility/conformance target only. Do not port the C++ engine into UI Studio. Reuse its 0.9 catalog/fixtures and progressive-skill structure, preserve native SDK packaging, and review its NOTICE/LGPL obligations before any extraction.

### 3.12 Prefab — Python authoring, MCP Apps, and a distinct code-execution trust model

**Verified.** Prefab compiles Python component trees into a self-identifying `$prefab.version = 0.3` JSON envelope and React/MCP Apps rendering. It offers component introspection with automatic detailed disclosure for small result sets. [README](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/README.md#L1-L65), [component search](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/generative.py#L130-L192).

Its flagship generative path asks an LLM to write **Python executed in Pyodide**, optionally server-side through Deno or in the browser. This is materially different from data-only A2UI/json-render messages. [Execution API](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/generative.py#L1-L32), [sandbox architecture](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/dev-docs/generative-ui.md#L53-L83). The live protocol overview still describes 0.2 while the implementation emits 0.3, so source and packaged schema must be pinned together.

**Proposed disposition:** optional Python producer/MCP Apps integration and useful progressive-discovery reference. Reuse its nested-tree and contract-test ideas; do not enable model-authored Python by default or treat its sandbox as equivalent to declarative validation.

### 3.13 mdocUI — streaming Markdown plus allowlisted components

**Verified.** mdocUI mixes Markdown prose with `{% %}` tags, producing a typed AST with component validation, open-tag/stream metadata, registry-generated prompts with verbosity controls, and typed actions. Packages cover core, React, web components, AI SDK, AG-UI, LangChain, and CLI. [Types](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/types.ts#L1-L74), [implementation skill](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/SKILL.md#L1-L75).

Useful controls include URL scheme restrictions, prototype-key rejection, and component accessibility tests. However, registry `coerce` defaults to true, so invalid props can still reach a component with a report; strict rejection is available and should be the UI Studio boundary for security-sensitive behavior. [Registry](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/registry.ts#L14-L31), [attributes](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/attributes.ts#L1-L32).

**Proposed disposition:** optional Markdown-centric upstream adapter, using UI Studio-owned renderers and strict validation. It is a complementary presentation profile, not a reason to run a second primary component protocol. The pinned packages are `0.10.0` Beta; the security support table is stale and must not be read as a support commitment.

### 3.14 Shadify — constrained shadcn preview demo, reference-only

**Verified.** Shadify is a three-service Vite/Hono/FastAPI example using CopilotKit, LangGraph, Hashbrown structured JSON, and a trusted shadcn component catalog. It demonstrates schema-driven preview and TSX text export; it is not a reusable install system or protocol. [Architecture](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/README.md#L1-L55), [renderer](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/components/custom-message-renderer.tsx#L1-L58).

The full schema is sent as context rather than progressively disclosed. Runtime services do not establish authentication/tenant authorization. The exporter interpolates unescaped strings and only the first key of each node, so its output is displayed/copied text—not validated production code. [Exporter](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/lib/tree-to-jsx.ts#L19-L73).

**Proposed disposition:** reference-only. UI Studio already has stronger registry and exporter ownership. Reuse the catalog concept if useful; use official shadcn registry/CLI sources and UI Studio's validated AST/exporters instead of importing Shadify's runtime, memory saver, monkey patches, or exporter.

---

## 4. Cross-vendor reuse and conflict map

### 4.1 Shared integrations, not fourteen independent stacks

| Shared UI Studio adapter | Vendors that can use it | Boundary that must remain explicit |
| --- | --- | --- |
| AG-UI 1.0 event adapter | CopilotKit, OpenIntelligentUI, Shadify, Excalidraw, assistant-ui, mdocUI | Event/run semantics are not a component tree. Shadify's older AG-UI dependency needs a legacy boundary. |
| AI SDK UI message adapter | AI SDK, assistant-ui, mdocUI, OpenUI integrations | AI SDK 7 and CopilotKit Runtime's AI SDK 6 must remain separate dependency zones. |
| A2UI 1.0 surface adapter | A2UI, CopilotKit, OpenIntelligentUI, assistant-ui conversions | Native object messages and catalogs; do not accept pre-1.0 examples as current. |
| A2UI 0.9 compatibility adapter | AGenUI, older CopilotKit/json-render examples | Old envelopes/theme/bindings require loss reporting and no silent version relabeling. |
| OpenUI Lang profile | OpenUI and its framework/channel renderers | Token-efficient text DSL; custom A2UI-Lang profile is experimental, not stock A2UI. |
| MCP Apps Stable host/server bridge | ext-apps, mcp-ui, Prefab, Excalidraw, CopilotKit, assistant-ui, AI SDK | One host per deployment; official schema; host-owned visibility/CSP/approval. |
| Markdown/prose component profile | mdocUI; optionally assistant-ui Markdown | Sanitized prose and allowlisted tags; not another primary document protocol. |
| Durable document projection | `StudioDocument`, Excalidraw checkpoints | Revision, tenant, conflict, and persistence semantics are outside conversational protocols. |
| Generated-code isolation | OpenIntelligentUI, CopilotKit OpenGenUI, assistant-ui remote components, Prefab | Optional high-trust execution with separate review; never conflate with declarative safety. |
| Registry/install planner | UI Studio registry, Shadify concepts, assistant-ui registry elements, shadcn | Official artifact sources and deterministic plans, not agent-authored shell strings. |

### 4.2 Dependency conflicts to preserve

- **AI SDK:** CopilotKit Runtime declares AI SDK 6; the audited AI SDK and assistant-ui adapter use 7. Isolate server/runtime dependency graphs.
- **Zod:** CopilotKit A2UI guidance uses Zod 3; UI Studio and assistant-ui use Zod 4. Exchange JSON Schema rather than sharing schema instances blindly.
- **AG-UI client:** use one shared compatible client where packages share a process; duplicate class identities can break `instanceof`-style behavior.
- **MCP SDK:** mcp-ui and ext-apps have different SDK generations. Wire compatibility does not guarantee object/handler compatibility.
- **MCP Apps hosts:** AI SDK, CopilotKit, assistant-ui, mcp-ui, and ext-apps examples overlap. Select one host policy/lifecycle owner per deployment.
- **Schemas with similar names:** `Card`, `Text`, `Button`, `Row`, and `Column` do not imply prop or behavioral compatibility.

---

## 5. UI Studio current-state audit and gaps

| Existing surface | Verified current behavior | Integration gap to resolve after discussion |
| --- | --- | --- |
| `StudioDocument` | Versioned normalized authoring graph with screens, overlays, nodes, data sources, actions, theme, and app metadata. [Schema](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/packages/builder/src/schema.ts#L271-L285) | It is not a conversational event stream, generic UI resource, revisioned collaboration envelope, or lossless container for every vendor payload. Add projection/envelope rather than overloading it. |
| Builder actions/data | Supports navigation, overlay, local state, resource mutation, links, and custom handlers. [Actions](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/packages/builder/src/schema.ts#L231-L252) | Map only semantics supported by the target; unknown/custom actions require diagnostics and host approval, not silent execution. |
| Platform tool registry | One Zod input descriptor feeds in-app and MCP calls with permission, risk, approval, scopes, and model visibility. [ToolDescriptor](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/packages/foundation/contracts/src/ports.ts#L384-L396) | Add output schema, origin/descriptor digest, app visibility, idempotency/open-world metadata, and exact normalized-argument approval while preserving server enforcement. |
| Core agents/approvals | Registry and execution enforce effective permissions, agent grants, scoped constraints, approval policy, and audit receipts. [Registry](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/packages/foundation/core/src/agents.ts#L38-L94) | This is the correct policy seam for model-, app-, user-, and CLI-originated actions; do not create a parallel UI-only authorization path. |
| Platform MCP adapter | Custom JSON-RPC server hard-codes fallback `2025-06-18`, supports legacy `initialize`, `tools/list`, and `tools/call`, and wraps scalar structured output. [Version](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/packages/adapters/mcp/src/index.ts#L20-L20), [initialize](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/packages/adapters/mcp/src/index.ts#L333-L350) | Modern MCP needs `server/discover`, per-request metadata, supported-version errors, `resultType`, current structured-output rules, extension negotiation, and legacy isolation. Output schemas/pagination/caching are absent. Review the OAuth resource/audience and client-registration profile at the same time; current MCP deprecates DCR in favor of Client ID Metadata Documents. |
| Studio MCP server | Fifteen high-level SDK tools expose catalog/theme/template/icon/ASCII/build/export operations. Results are serialized text JSON. [Result helper](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/packages/mcp/src/index.ts#L62-L65) | Add compact paginated descriptors, structured results/output schemas, resource links, and on-demand detail. Large catalog/font/template payloads should not be default context. |
| Template install output | `get_template` returns registry payload plus npm/shadcn/navin commands. [Install output](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/packages/mcp/src/index.ts#L559-L568) | Commands should be renderings of one canonical plan, not independently constructed agent instructions or automatic execution. |
| CLI and contracts | `navin init/add/enable/stage/remove`, profiles, doctor, migration, deterministic config/env/package planners, and the 16-port `absent/staged/enabled` lifecycle are shared. [Install flows](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/packages/foundation/contracts/src/install-flows.ts#L18-L95) | Reuse this pure planner for all three frontends; add artifact/version/digest/provenance/script/rollback/receipt data. |
| GUI Installer | Uses the same registries/planners, preflight, and config/env renderers, then copies the selected payload. [Planner use](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/apps/studio/src/showcase/apps/installer-app.tsx#L201-L216), [copy](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/apps/studio/src/showcase/apps/installer-app.tsx#L328-L333) | A browser GUI does not currently execute local installs. Parity requires an explicit local/remote runner or export-only mode, not a pretend Apply button. |
| Mission Control | Demonstrates capability changes plus static deployments, outbox, traces, OAuth clients, and tool lists. [Static data](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/apps/studio/src/showcase/apps/mission-control-app.tsx#L117-L164) | Wire real receipts, UI origins, protocol versions, approvals, artifact digests, and runner health; retain demo data only in demos. |
| Open-code registry | Emits shadcn-compatible item payloads with `uiStudio` metadata. [Generator](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/scripts/build-registry.mjs#L1-L58) | Add separate descriptor/digest/provenance/install manifests without forking the shadcn item schema. |
| Legacy `AppManifest` | Supports an iframe mount with `src` and optional sandbox tokens. [Manifest](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/packages/shell/src/manifest.ts#L14-L25) | This is not a complete MCP Apps host. Do not alter preserved legacy `packages/ui`/`shell` for the initial integration; place the new host composition outside them. |
| AI chat primitives | Render messages, reasoning summaries, artifact code, and composer state. [Primitives](https://github.com/navinhill/ui-studio/blob/76df962ed0fa1b0283815c9abe4dc37ab349d2f8/apps/studio/src/primitives/ai/ai-chat-primitives.tsx#L20-L45) | Keep protocol adapters outside presentational primitives; add surface/resource/action renderers and accessible streaming/focus behavior. |
| Theme engine | One `ThemeParams` source emits semantic tokens and standalone CSS. | Add a pure MCP Apps host-style variable mapping, not a second theme model. A2UI 1.0 also expects host-native branding. |
| Skills | Project/product skills already use on-demand instructions and references. | Add compact discovery/install/generative skills with digest/version provenance; do not create a monolithic all-vendor skill. |
| Release/publishing | Changesets and ordered package publication exist. | Any new neutral contract/adapter package needs dependency ordering, tarballs, provenance, license/NOTICE, and consumer tests. |

**Architectural constraint:** `packages/theme` and `packages/builder` must stay framework-agnostic and free of React/DOM/Next/MCP SDK dependencies. Pure contracts/services belong below thin MCP, CLI, HTTP, AG-UI, and React adapters, matching the repository's service-builder rule.

---

## 6. Proposed integration architecture

### 6.1 Layers

```text
Agent/model runtimes
  AI SDK | AG-UI/CopilotKit | skill-only | custom agent
       │  thin, versioned adapters
       ▼
Canonical run + artifact + action + install contracts
       │                         │
       │                         ├─ exact action request → existing permissions/approvals/audit
       │                         └─ install plan → pure planner → runner/preflight/receipt
       ▼
Payload profiles (native payload preserved)
  AG-UI events | AI SDK messages | A2UI 1.0/0.9 | OpenUI Lang
  json-render | mdocUI | MCP Apps Stable | MCP-UI legacy | Prefab
       │
       ├─ declarative projection → Studio Builder/native catalog
       ├─ sandboxed resource host → one MCP Apps host
       ├─ durable document adapter → StudioDocument / diagram documents
       └─ text/structured fallback → every host
```

The canonical layer owns identity, correlation, provenance, trust, diagnostics, approvals, and install planning. It does **not** claim ownership of every vendor's component prop schema or streaming algorithm.

### 6.2 Trust lanes

| Lane | Allowed input | Default policy |
| --- | --- | --- |
| Native allowlisted | A2UI/OpenUI/json-render/mdocUI/assistant-ui declarations resolved against host-owned catalogs | Preferred. Validate known values; unknown components/actions do not execute. |
| Sandboxed HTML | Predeclared MCP Apps HTML and approved legacy resources | Explicit negotiation, separate origin, default-deny CSP, mediated RPC, text fallback. |
| Generated code | OpenGenUI HTML/CSS/JS, remote components, Prefab Python | Disabled by default. Separate product/security decision, isolation, resource limits, and approval. |
| Durable authoring | `StudioDocument`, Excalidraw/document payloads | Authenticated tenant/document access, revision checks, atomic writes, conflict diagnostics. |
| Generated source export | TSX/HTML/manifests produced for installation | Treat as untrusted source until validated/reviewed. Export is not execution. |

### 6.3 Deterministic representation selection

**Proposed rule:** select one representation based on what the producer offers, negotiated client capabilities, and host policy:

1. A requested durable `StudioDocument` projection goes to Builder.
2. Otherwise prefer a supported declarative/native profile with a known catalog/version.
3. Otherwise use a negotiated, approved MCP Apps resource.
4. Otherwise render structured/text fallback.
5. Never render A2UI and HTML copies of the same result side by side, and never silently relabel a custom profile as standard A2UI.

AG-UI is a transport/event choice, not a competing representation in this precedence rule.

---

## 7. Proposed canonical data scheme

This is a **discussion model**, not final TypeScript or JSON Schema. Names and package ownership are decision items.

### 7.1 Artifact envelope

```ts
interface ArtifactEnvelope {
  schemaId: string                 // stable canonical schema $id
  schemaVersion: string            // canonical wire semver, not an SDK version
  id: string
  revision: number
  kind: "event" | "surface" | "resource" | "document" | "install-plan"
  format: { id: string; version: string; mediaType?: string }
  origin: OriginRef
  payload: unknown                 // native payload preserved
  projection?: SurfaceProjection   // optional loss-assessed common projection
  textFallback: ContentPart[]
  diagnostics: Diagnostic[]
  extensions: Record<NamespacedKey, unknown>
}
```

`OriginRef` carries originating server identity, canonical URI, package/repository revision, content/descriptor digest, license/provenance, and trust state. It never contains bearer tokens, ambient cookies, or provider keys.

`SurfaceProjection` is optional and limited to declarative surfaces: stable surface/root/node IDs, component/catalog references, props, children/slots, data references, actions, accessibility metadata, and theme references. If projection would be materially lossy, keep the native renderer or fallback and emit a diagnostic instead of pretending a complete conversion.

### 7.2 Version and extension rules

1. Validate against the **exact negotiated schema version** whenever execution is involved.
2. Core fields are closed per version; extensions live only in namespaced extension containers.
3. Unsupported major versions are rejected before rendering/execution.
4. A newer minor payload may receive a read-only relaxed projection only with `unknown_field`/loss diagnostics. Side-effecting calls require a supported exact contract.
5. Unknown extensions are preserved but never activated. Unknown component/action types receive fallback + diagnostics.
6. Malformed known values are rejected, not silently coerced into another meaning.
7. Keep core protocol, UI extension, catalog, document, package, and content versions on separate axes.
8. Preserve the native payload and report every dropped/downgraded semantic. No “successful” lossy conversion without a diagnostic.

### 7.3 Action and approval request

```ts
interface ActionRequest {
  schemaId: string
  schemaVersion: string
  actionId: string
  source: "model" | "app" | "user" | "cli"
  origin: OriginRef
  operation: { id: string; version?: string; descriptorDigest: string }
  arguments: unknown               // complete, normalized, schema-validated input
  correlation: {
    runId?: string
    messageId?: string
    surfaceId?: string
    resourceUri?: string
    toolCallId?: string
  }
  risk: "read" | "write" | "destructive"
  idempotencyKey?: string
  approval?: { operationDigest: string; decisionId: string }
  extensions: Record<NamespacedKey, unknown>
}
```

Approval binds the origin, operation descriptor, exact normalized arguments, destinations/recipients, scopes, and side-effect class. Changed arguments, manifests, or destinations require new approval. Model annotations, a button click, `visibility: ["app"]`, or `requiresUserActivation` do not independently authorize execution.

Partial streamed arguments never execute. A lost response does not prove non-execution; retries require trusted idempotency/reconciliation or an uncertainty result.

### 7.4 Stream/patch metadata

Every streaming profile needs correlation and outcome metadata even when its native format lacks it:

- run/surface/document ID, sequence, and base revision where applicable;
- ordered message framing and duplicate/out-of-order detection;
- partial vs complete input, final result, refresh, and host-only state channels;
- explicit `completed | cancelled | failed | truncated` outcome;
- patch operation semantics native to the profile (A2UI updates, RFC 6902, statement merge, tree replacement);
- payload/depth/time budgets and resumable checkpoint references where supported.

No transport may report truncation as success. No patch may overwrite a newer human edit without a stale-revision diagnostic or explicit conflict policy.

### 7.5 Diagnostic taxonomy

At minimum: `unsupported_protocol_version`, `unsupported_extension`, `unknown_field`, `unknown_component`, `unknown_action`, `malformed_known_value`, `missing_reference`, `stale_revision`, `duplicate_event`, `out_of_order_event`, `truncated_stream`, `payload_too_large`, `validation_budget_exceeded`, `unapproved_action`, `origin_mismatch`, `visibility_denied`, `csp_denied`, `lossy_projection`, `fallback_rendered`, `digest_mismatch`, `provenance_missing`, `license_review_required`, `install_conflict`, and `verification_failed`.

Diagnostics carry severity, code, path, origin, message, dropped/downgraded semantics, and fallback disposition. Secrets are redacted before diagnostics or audit storage.

### 7.6 Install plan

```ts
interface InstallPlan {
  schemaId: string
  schemaVersion: string
  planId: string
  planDigest: string
  origin: OriginRef
  artifacts: ArtifactRequirement[]  // exact versions/digests/licenses
  desiredState: "staged" | "enabled"
  packageSteps: PackageStep[]
  fileAndRegistrySteps: FileStep[]
  configPatches: ConfigPatch[]
  envRequirements: EnvRequirement[]
  capabilityRequests: CapabilityRequest[]
  scriptRequirements: ScriptRequirement[]
  conflictsAndIssues: PreflightIssue[]
  rollback: RollbackPlan
  verification: VerificationPlan
  requiredApprovals: ApprovalRequirement[]
  extensions: Record<NamespacedKey, unknown>
}
```

The digest covers every normalized field that affects execution. Commands shown to a human are projections of this plan, not its source of truth. The plan distinguishes:

- **preview** (no filesystem/package changes);
- **install** (dependencies/files/config written, normally `staged`);
- **enable** (runtime adapter activated after env/policy checks);
- **execute** (tool/action invoked through the policy engine).

---

## 8. Intelligent progressive non-disclosure flow

### 8.1 Proposed agent flow

1. **Origin and era discovery:** identify server origin, supported core versions, extensions, MIME types, catalogs, and trust/provenance. Modern MCP uses `server/discover` and per-request metadata; legacy behavior stays in its adapter.
2. **Compact capability discovery:** return deterministic, paginated descriptors—origin, ID, kind, summary, tags, risk, required scopes, available formats, digest, and schema/detail links. Do not inject all component props or skill bodies.
3. **Selected detail:** fetch only chosen tool schemas, component groups/catalog subsets, or install requirements. Expose a small stable set of discovery tools rather than hundreds of registry entries as tools.
4. **Skill activation:** load a selected `SKILL.md` through the host's skill-loading path after required approval; fetch references/scripts/assets only when needed. Reading a resource is not activation.
5. **Generation/preview:** run through the selected transport/profile; validate and project the artifact, retaining text fallback and native payload.
6. **Interaction:** convert UI actions into exact `ActionRequest`s and run the same permission/approval/audit path as model calls.
7. **Install intent:** resolve the same artifact into a canonical plan and present its Tier 1 intent, Tier 2 providers/permissions, and Tier 3 deterministic files/env/preflight.
8. **Apply/verify:** apply only the approved plan digest, write a receipt, run doctor/build/runtime checks, and expose status in Mission Control.

### 8.2 Protocol mappings

| Mechanism | Progressive disclosure behavior |
| --- | --- |
| MCP modern/legacy | Negotiate first. Keep `tools/list` deterministic and paginated with compact router tools; use `outputSchema`, structured results, and resource links. App-only tools are not returned to the model. |
| MCP Apps | Tool descriptor → UI binding/security metadata → optional template prefetch → tool input/result. HTML is not injected into model context. Prefetch is not approval. |
| Agent Skills | Frontmatter discovery → selected instructions → on-demand references/assets. No supporting-file prefetch; manifest digest changes revoke approval. |
| AI SDK | Use `toolSearch`/deferred loading where selected. Keep custom data parts and UI artifacts from becoming model-visible accidentally. |
| A2UI | Advertise supported catalog IDs/versions and prune schemas where the binding supports it. Do not mix 0.9 and 1.0 semantics. |
| Existing vendor patterns | Prefab `search_components` demonstrates summary→detail; Excalidraw `read_me` demonstrates on-demand format instructions; OpenUI/mdocUI prompt verbosity supports compact projections. |
| CLI/GUI | Tier 1 intent/cards → Tier 2 provider/capability drawers → Tier 3 config/env/package/preflight inspector. Agent output uses the same three levels structurally. |

**Context-economy rule:** catalog size belongs in resources and detail calls, not in every tool description or initial prompt. `list_catalog` returning all builder defaults and up to 80 registry items, `list_themes` returning all fonts, and `get_template` returning full registry payloads are current UI Studio candidates for summary/detail separation.

---

## 9. Unified CLI, in-app, and agent install flow

### 9.1 One service, three thin frontends

| Stage | CLI | In-app Studio | Agent-driven |
| --- | --- | --- | --- |
| Discover | Existing archetype/capability/template registries | Same contracts registries/cards | Structured descriptor search/list |
| Plan | `dry-run`/JSON projection of canonical plan | Same plan shown in three tiers | Structured plan + optional review UI + text |
| Approve | Explicit non-interactive flags or interactive confirmation; never TTY-only policy | Review providers, origins, scripts, files, env, and plan digest | Exact operation/plan approval; no inferred consent from prompt text |
| Apply | Local runner writes through injected filesystem/package/config ports | Export-only unless a local/remote runner is attached; then same runner API | Same runner through an approval-aware tool, never generated shell execution |
| Verify | Doctor/typecheck/build/runtime as selected | Same checks and logs | Same structured receipt and failure recovery |
| Operate | Receipt and `absent/staged/enabled` state | Installer history + Mission Control | Auditable receipt, links, and next permitted action |

### 9.2 Required execution behavior

- Package versions, registry artifacts, file targets, config edits, env requirements, requested grants, lifecycle state, and scripts are pinned in the plan.
- Package-manager execution is adapter-owned and honors the project's package manager, lockfile, minimum-release-age/script policy, and no-TTY mode.
- Dependency confusion, ambiguous aliases, existing-file conflicts, uncommitted changes, profile inheritance, unsupported runtime/mode, missing secrets, and partial failures are preflight issues.
- Repeating the same plan is idempotent or returns the existing receipt. A changed plan receives a new digest and approval.
- Installation defaults to `staged`; `enabled` requires separate validation/activation. Disable/remove honors existing dependency and `--force` rules.
- Rollback does not claim to undo external side effects it cannot prove reversible.
- Provenance/signatures/attestations are reviewed evidence, not a malicious-code guarantee. Registry listing is not curation.
- Every frontend emits the same normalized plan and receipt. Differences in transport/auth do not change approval meaning.

---

## 10. Full UI Studio integration surface map

| Owning path/surface | Proposed role after approval | Required guardrail |
| --- | --- | --- |
| `packages/foundation/contracts` or a new neutral contract package | Versioned artifact/action/install schemas, diagnostics, origins, profile registry | No React, DOM, MCP SDK, provider, or transport dependency. Package placement is a user decision. |
| `packages/foundation/core/src/agents.ts` | Execute exact action requests through one registry/policy/audit seam | Server enforcement remains authoritative; approvals bind descriptor + arguments + origin. |
| `packages/foundation/core` install/config services | Pure canonical planning, preflight, normalized receipts | Filesystem/package manager/network injected; no transport code. |
| `packages/adapters/mcp` | Dual-era MCP, structured/output contracts, resources, Apps/extension negotiation | Do not break existing OAuth/scopes/approvals; modern and legacy behavior isolated. |
| `packages/mcp` | Thin Studio discovery/build/install/resource adapter | Compact results, output schemas, no duplicated domain logic or arbitrary apply. |
| `packages/adapters/http-hono` | Optional AG-UI/install/resource/runner HTTP bindings and security headers | Same auth, tenant, validation, CSP, rate limits, and receipts across Node/Workers/Vercel/Netlify. |
| `packages/builder` | Bidirectional declarative projection and revision/conflict-aware document updates | Preserve `StudioDocument`; raw vendor payload stays in envelope. No protocol SDK imports. |
| `packages/theme` | Pure MCP Apps host-style/CSS mapping and theme references | Keep one `ThemeParams` model and WCAG token resolution. |
| `packages/templates` | Artifact descriptors and install requirements for templates | Content/media/provenance/digest metadata; no second install planner. |
| `packages/shell` and `packages/ui` | Legacy behavior reference only initially | Preserve published 0.1.6 consumers; compose new host outside legacy packages. |
| `apps/studio/src/primitives/ai` | Present text, surfaces, resources, action/approval states | Protocol-agnostic props; no hidden model-context writes or raw chain-of-thought. |
| `apps/studio/src/builder` | Native preview, human editing, revision conflicts, export | Agent updates cannot overwrite newer user edits silently. |
| `apps/studio/src/showcase/apps/installer-app.tsx` | Review/apply canonical plans through optional runner | Honest export-only mode without runner; identical plan digest and preflight. |
| `apps/studio/src/showcase/apps/mission-control-app.tsx` | Live origins, runs, approvals, installs, receipts, runner health, capability promotion | Replace static operational data only with real adapter data in production surfaces. |
| `apps/example` | Reference composition for AG-UI/MCP Apps/install flows across deployment modes | Same server composition root; no provider lock-in or divergent policy. |
| `scripts/build-registry.mjs` + `public/r` | Emit shadcn-compatible items plus separate canonical descriptors/digests/install manifests | Do not fork shadcn's schema or put secrets/large assets in model context. |
| `.agents/skills` | Small router/generative/install skills and on-demand references | Validate Agent Skills format; digest content; no automatic script/tool grants. |
| `scripts/release-packages.mjs` and Changesets | Publish new contracts/adapters in dependency order | Consumer tarball tests, provenance, license/NOTICE, and exact peer ranges. |
| Docs/observability | Document profiles, failures, receipts, and trust states | Redact secrets; do not log raw sensitive UI arguments/results. |
| `vendor/` | No wholesale additions | Only approved, pinned, license-reviewed extraction; prefer upstream packages and upstream fixes. |

---

## 11. Edge-case and acceptance matrix

| Case | Required behavior before implementation is accepted |
| --- | --- |
| Unknown/unsupported core or profile version | Return supported versions; reject execution. Do not echo or relabel versions. |
| Client lacks requested extension | Fall back to core/text or explicit error; never activate unnegotiated behavior. |
| Both A2UI and MCP Apps offered | Apply one deterministic representation selection; never duplicate the UI. |
| A2UI 0.9 vs 1.0 | Use version-specific parser/projection and loss diagnostics; preserve old theme/envelopes only in 0.9. |
| OpenUI Lang-in-A2UI custom profile | Recognize as a separate experimental format; do not validate it as stock A2UI. |
| Unknown namespaced extension | Preserve, warn optionally, never execute. |
| Unknown component/action | Accessible fallback + diagnostic; no dynamic import or arbitrary handler invocation. |
| Malformed known field/prop | Reject affected message/action; do not silently repair or pass raw values to sensitive renderers. |
| Duplicate/out-of-order event | Idempotently dedupe where contract permits; otherwise queue/reject with correlation diagnostic. |
| Partial JSON/tool arguments | Preview only where safe; never execute until protocol completion + full validation. |
| Stream disconnect/overflow | Mark truncated; retain last valid preview with explicit state; never emit success/final install. |
| Delete unknown surface | Honor native semantics (A2UI no-op) without applying them to other profiles by assumption. |
| Patch targets missing node/old revision | Diagnostic and conflict path; no implicit recreation or overwrite. |
| Human edits during agent stream | Require base-revision check, merge/conflict policy, and preserve user intent/focus. |
| Retry after lost tool response | Reconcile or require trusted idempotency; do not repeat possible side effects blindly. |
| Huge catalog/schema/document | Paginate, load details on demand, enforce bytes/depth/subschema/action/time limits. |
| External JSON `$ref` | Resolve trusted local bundle by default; network resolution is separately allowlisted and bounded. |
| Cross-server name collision | Identity is origin + URI/name + digest, not display name; apply deterministic prefixing. |
| App calls app-only or cross-server tool | Enforce same-server and visibility rules at host and policy layers. |
| UI requests extra CSP domain/permission | Intersect request with host/org/user policy; denial has an accessible fallback. |
| `postMessage` spoof/confused frame | Validate exact origin, source, lifecycle, schema, correlation, size/rate, and current grants. |
| Secret in props/tool output/log | Prevent where possible, redact diagnostics/audit, never forward to untrusted UI/model. |
| Misleading sandbox UI/phishing | Show host-owned origin/trust boundary and confirm external navigation/uploads. |
| Package already installed/changed locally | Deterministic conflict result; no silent overwrite or downgrade. |
| Ambiguous provider/package alias | Reject with valid choices, matching existing CLI behavior. |
| Install script/postinstall requested | Show and require explicit policy/approval; review telemetry/network behavior separately. |
| Partial install/build failure | Preserve receipt and rollback/ recovery truthfully; do not mark enabled or healthy. |
| Same plan submitted twice | Return existing receipt or safely idempotent result; same digest required for same approval. |
| Keyboard/focus during streaming | Stable DOM/focus order, no unexpected context change, controlled status announcements. |
| Canvas/drag-only interaction | Keyboard alternative, accessible name/instructions, text alternative/export, reduced motion. |
| Screen reader/200% zoom/reflow | WCAG 2.2 AA behavior tests; schema validation alone is insufficient. |

---

## 12. Security, accessibility, and provenance gates

### 12.1 Host-owned security policy

```text
effective grant =
  server/artifact request
  ∩ negotiated client capabilities
  ∩ host/org allowlists
  ∩ exact user approval
  ∩ global resource limits
```

Required controls include separate-origin sandboxing, default-deny CSP, restricted Permissions Policy, origin/source/schema-checked messages, same-server tool routing, visibility enforcement, audience-bound auth, action approvals, rate/size/time limits, accessible teardown, and audit receipts. SDK defaults are not the policy.

### 12.2 Accessibility acceptance

Target WCAG 2.2 AA for generated interfaces: semantic controls, labels/instructions, contrast, keyboard operation, logical/focus-stable streaming, visible/unobscured focus, target size, drag alternatives, input errors/confirmation, reflow, reduced motion, and controlled status messages. Iframe boundaries, fullscreen exit, loading/error states, and canvas text alternatives are included. Run automated checks **and** keyboard/screen-reader/browser/zoom verification; no vendor's ARIA support is treated as a conformance claim.

### 12.3 Extraction/provenance acceptance

For every selected artifact, record exact upstream/revision, package version/digest, files, license/NOTICE, modifications, transitive license concerns, install scripts/network behavior, and conformance evidence. Prefer dependencies and upstream fixes. Specifically:

- review ext-apps per-contribution licensing before copying code/docs;
- preserve AGenUI NOTICE and avoid importing LGPL-covered native code without a separate decision;
- review OpenUI install telemetry policy;
- treat CopilotKit hosted/Intelligence and other hosted-service terms separately from OSS repository licenses;
- do not copy vendor demo media/assets by implication from the code license.

---

## 13. Vendor disposition for the post-discussion extraction plan

This table is an input to the later extraction plan, **not an approved extraction sequence**.

| Vendor | Proposed disposition | Main condition/caveat |
| --- | --- | --- |
| `a2ui` | **Initial normative declarative profile** using official schemas/conformance | Pin 1.0; isolate 0.9 and vendor MCP binding from MCP Apps. |
| `ext-apps` | **Initial Stable MCP Apps schema/SDK candidate** | One host owner; visibility/policy enforcement and license review. |
| `ai` | **Optional AI SDK 7 runtime adapter** | Separate from CopilotKit AI SDK 6; no general UI catalog assumption. |
| `CopilotKit` | **Optional AG-UI/A2UI/runtime integration packages** | Dependency isolation; experimental/high-trust features opt-in only. |
| `assistant-ui` | **Optional presentation/runtime adapter** | Pre-1.0 wrappers, Zod boundary, one MCP Apps host. |
| `mcp-ui` | **Optional host/server or legacy adapter** | Official Apps schema wins; source/docs mismatch and metadata enforcement. |
| `openui` | **Optional upstream OpenUI Lang profile + conformance fixtures** | Custom A2UI profile is separate; postinstall telemetry policy. |
| `json-render` | **Optional patch/state/validation adapter or reference** | Unversioned default Spec; older A2UI docs; preserve action semantics. |
| `mdocui` | **Optional Markdown-centric profile** | Beta; strict validation at trust boundary; not a second primary protocol. |
| `prefab` | **Optional Python producer/MCP Apps integration** | Model-authored Python is a separate high-trust execution lane; docs/version drift. |
| `AGenUI` | **Native A2UI 0.9 compatibility target** | No C++ extraction; NOTICE/LGPL review and truncation surfacing. |
| `OpenIntelligentUI` | **Reference application and selected sandbox patterns** | No provider-coupled router/raw-code default/custom skills protocol. |
| `excalidraw-studio` | **Later optional isolated diagram capability** | Requires auth/tenant/revision/schema/bridge hardening first. |
| `shadify` | **Reference-only** | Use UI Studio builders/exporters and official shadcn sources instead. |

---

## 14. User Discussion gate

No implementation, dependency changes, or vendor extraction should begin until these decisions are explicit.

### 14.1 Architecture and ownership

1. **Canonical boundary:** approve the independent envelope + native payload profiles, or choose a different owner. Should the neutral contract live in `@navin_hill/contracts` or a new clean-room package?
2. **Builder relationship:** approve `StudioDocument` as a durable projection rather than the universal wire model.
3. **Package/runtime policy:** confirm that vendor frameworks remain optional adapters and no vendor monorepo is vendored wholesale.

### 14.2 Protocol and renderer choices

4. **MCP compatibility:** current-only `2026-07-28`, or recommended dual-era support covering modern plus legacy `2025-11-25`/`2025-06-18` clients?
5. **Declarative baseline:** approve A2UI 1.0 as the preferred profile and define required A2UI 0.9 compatibility.
6. **Representation precedence:** approve native declarative → approved MCP Apps → text/structured fallback, or select another deterministic order.
7. **MCP Apps host:** choose the single implementation per deployment after a conformance bake-off; do not run AI SDK, CopilotKit, assistant-ui, mcp-ui, and ext-apps hosts together.
8. **Optional profiles:** decide which of OpenUI Lang, json-render, mdocUI, and Prefab are actual product requirements versus deferred adapters.
9. **Generated code:** decide whether OpenGenUI/remote components/Prefab Python are in scope at all; recommended default is disabled.
10. **Beta surfaces:** decide whether Skills over MCP and other Beta/Draft features are allowed as explicit opt-ins or excluded from the initial baseline.

### 14.3 Security, persistence, and product scope

11. **Approval policy:** define per-call versus persisted approval scopes, external navigation/upload consent, and UI-originated action rules.
12. **Sandbox policy:** define allowed origins, CSP ceilings, permissions, network egress, downloads, resource limits, and generated-code policy.
13. **Persistence/conflicts:** choose artifact/document stores, revision/conflict behavior, tenant scoping, and retention for runs, UI resources, and checkpoints.
14. **Diagram capability:** confirm whether Excalidraw is a product requirement worth its isolated hardening work.
15. **Accessibility acceptance:** approve the WCAG 2.2 AA test matrix and required assistive-technology coverage.

### 14.4 Install and supply chain

16. **Runner topology:** decide how a browser GUI invokes the same local/remote runner used by CLI and agents, and when export-only is acceptable.
17. **Install policy:** define provenance requirements, lockfile/frozen-install behavior, postinstall/script allowlists, package registry sources, rollback, and failure recovery.
18. **Plan/approval identity:** approve normalized plan digests and identical receipts as the parity contract across CLI, in-app, and agent flows.

### 14.5 Extraction decisions

19. Confirm the disposition table in §13 and identify any vendor that should change from dependency/reference to actual code extraction.
20. For every approved extraction, require a follow-on plan with exact source files, destination owner, license/NOTICE, modifications, conformance fixtures, surface wiring, verification, and upstream contribution strategy.

**STOP — User Discussion required. The next artifact after these decisions is the vendor-specific extraction plan; no implementation is authorized by this report.**
