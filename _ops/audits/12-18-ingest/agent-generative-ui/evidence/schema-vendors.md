Agent is idle (waiting for messages). agent_id: f5352bb1-4994-4346-9ca5-63446502b376, agent_type: research, status: idle, description: Audit schema UI vendors, elapsed: 677s, total_turns: 1

[Turn 0]
# Pre-implementation audit: A2UI, json-render, and Prefab

## Executive finding

**[FACT]** **A2UI is a normative, versioned protocol specification**, not merely another JSON UI library. At the audited SHA, its current version is **v1.0**, marked stable, with Draft 2020-12 JSON Schemas, normative `MUST`/`MUST NOT` requirements, transport bindings, and a language-agnostic conformance suite. The live official registry still identifies v1.0 as current.

**[FACT]** **json-render is a schema-agnostic TypeScript/Swift framework and renderer ecosystem**, centered on application-defined Zod catalogs. Its standard flat `Spec` is not an independently governed or versioned wire standard; the audited package release is **0.24.0**, and the `Spec` object has no protocol-version member.

**[FACT]** **Prefab is a pre-1.0 Python authoring framework plus a React/MCP Apps runtime**. Its source emits a self-identifying **Prefab wire protocol v0.3** envelope, but its flagship generative path asks an LLM to produce **Python code executed in Pyodide**, a materially different trust model from A2UI’s data-only messages and json-render’s registered-function model.

**[INFERENCE]** The strongest framework-neutral UI Studio extraction candidates are A2UI’s surface/message/catalog semantics, json-render’s patch streaming/state-store/validation machinery, and Prefab’s nested-tree option, CSP-safe expression evaluator, and progressive component discovery. Most concrete renderers, widget implementations, transport bindings, Python/TypeScript DSLs, and sandbox machinery are adapter-only or upstream-retained concerns.

**[FACT]** Two documentation traps matter: json-render’s A2UI page illustrates an **older pre-v1 A2UI wire format**, while Prefab’s live protocol overview still says **0.2 / top-level `version`** even though the audited implementation emits **0.3 / `$prefab.version`**.

No files were edited, and no implementation was made. This was a source and documentation audit, not a test execution or penetration test.

**Labels:** **[FACT]** directly verified in pinned source or official documentation; **[INFERENCE]** architectural interpretation for UI Studio; **[UNKNOWN]** not established by the audited evidence.

## Audited identities

| Repository | Audited revision | Upstream verification | Revision date |
|---|---|---|---|
| `jamesnavinhill/a2ui` | [`929c45ed134fd725ac6448bed7a6d825ec7bb10b`](https://github.com/jamesnavinhill/a2ui/commit/929c45ed134fd725ac6448bed7a6d825ec7bb10b) | Same commit exists at [`a2ui-project/a2ui`](https://github.com/a2ui-project/a2ui/commit/929c45ed134fd725ac6448bed7a6d825ec7bb10b) | 2026-12-28 |
| `jamesnavinhill/json-render` | [`6907fa9944d22878bb3b62eb36b4dc1963d45f0b`](https://github.com/jamesnavinhill/json-render/commit/6907fa9944d22878bb3b62eb36b4dc1963d45f0b) | Same commit exists at [`vercel-labs/json-render`](https://github.com/vercel-labs/json-render/commit/6907fa9944d22878bb3b62eb36b4dc1963d45f0b) | 2026-12-24 |
| `jamesnavinhill/prefab` | [`5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66`](https://github.com/jamesnavinhill/prefab/commit/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66) | Same commit exists at [`PrefectHQ/prefab`](https://github.com/PrefectHQ/prefab/commit/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66) | 2026-12-14 |

## Current official documentation cross-check

Checked 2026-12-28:

- **A2UI:** [version registry](https://a2ui.org/specification/versions.json), [v1.0 protocol](https://a2ui.org/specification/v1.0-a2ui/), [canonical v1.0 schemas](https://a2ui.org/specification/v1.0/schemas/), [v1.0 evolution guide](https://a2ui.org/specification/v1.0-evolution-guide/).
- **json-render:** [Specs](https://json-render.dev/docs/specs), [Streaming](https://json-render.dev/docs/streaming), [Renderers and security](https://json-render.dev/docs/renderers), [Data binding](https://json-render.dev/docs/data-binding), [Skills](https://json-render.dev/docs/skills), [A2UI integration](https://json-render.dev/docs/a2ui).
- **Prefab:** [Core concepts](https://prefab.prefect.io/docs/concepts/core-concepts), [Generative UI and sandbox security](https://prefab.prefect.io/docs/concepts/generative-ui), [Installation/versioning](https://prefab.prefect.io/docs/getting-started/installation), [Protocol overview—currently stale](https://prefab.prefect.io/docs/protocol/overview).

---

# 1. A2UI

## Problem and maturity

**[FACT]** A2UI addresses agent- or server-driven interfaces that must render natively across a trust boundary without giving the agent arbitrary code execution. Its architecture explicitly separates inference format, agent SDK/transport compilation, and renderer core/framework adapter/catalog. [Pinned README, lines 29–37 and 82–102](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/README.md#L29-L37), [lines 82–102](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/README.md#L82-L102).

**[FACT]** At this SHA:

- `specification/versions.json` marks **v1.0 `current`**, v0.9.1/v0.9 `previous`, and v0.8 `deprecated`. [Versions registry, lines 3–22](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/versions.json#L3-L22).
- The protocol document labels itself **Version 1.0 / Status Current**. [Protocol, lines 11–16](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L11-L16).
- The specification uses normative requirements and published schemas, while the conformance suite compares SDK-generated schemas to canonical artifacts and exercises validation, data models, RPC, accessibility, streaming, and five UI adapters. [Conformance README, lines 1–27](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/conformance/README.md#L1-L27).

This is sufficient to classify A2UI as a **normative protocol specification with SDK implementations**, rather than an implementation-only JSON shape.

## Architecture and supported renderers

**[FACT]** The rendering stack is:

1. Model output in a swappable inference format.
2. Agent SDK parses, validates, expands macros, and emits wire-stable A2UI messages.
3. A framework-neutral core maintains surface/component/data state.
4. A native framework adapter and allowed widget catalog render that state.  
   [README architecture, lines 82–102](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/README.md#L82-L102).

**[FACT]** Verified renderer targets at the audited SHA are:

- **Lit**, **Angular**, and **React** TypeScript adapters;
- **Flutter**;
- **SwiftUI**;
- Universal Web Components shared through the web core.  
  [Package inventory, lines 128–159](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/README.md#L128-L159). The conformance adapter suite explicitly names Lit, React, Angular, Flutter, and SwiftUI. [Conformance README, lines 14–16](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/conformance/README.md#L14-L16).

**[UNKNOWN]** The introductory README mentions Jetpack Compose as an example target, but the audited Packages inventory contains no Android/Kotlin renderer package. It should not be counted as a verified supported renderer from this revision alone. [README, lines 49–54 versus package inventory, lines 114–159](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/README.md#L49-L54).

## Exact message, document, and data schemas

**[FACT]** A2UI v1.0 uses JSON Schema Draft 2020-12. Every agent-to-renderer envelope contains `"version": "1.0"` and exactly one of six operations:

- `createSurface`
- `updateComponents`
- `updateDataModel`
- `deleteSurface`
- `callRendererFunction`
- `agentFunctionResponse`  
  [Agent-to-renderer schema, lines 1–14](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/agent_to_renderer.json#L1-L14).

Renderer-to-agent envelopes contain `version` plus one of:

- `action`
- `callAgentFunction`
- `rendererFunctionResponse`
- `error`  
  [Renderer-to-agent schema, lines 168–180](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/renderer_to_agent.json#L168-L180).

**Core structures:**

- `createSurface`: required `surfaceId`; optional default `catalogId`, `sendDataModel`, initial `components`, initial object `dataModel`, and `metadata.extensions`. [Schema, lines 16–63](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/agent_to_renderer.json#L16-L63).
- Components form a **flat adjacency list**, each with required `id` and `component`; component-specific properties sit directly on the object. Reserved envelope fields include `@catalogId`, `@accessibility`, and `@metadata`. [Common types, lines 49–74](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/common_types.json#L49-L74).
- Children are either an array of component IDs or `{componentId, path}` for a data-driven template. [Common types, lines 75–104](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/common_types.json#L75-L104).
- Dynamic values are literals, `{"@path": "..."}`, or `{"@call": "...", "catalogId": "...", "args": {...}}`; `@index` is the reserved template-index function. [Common types, lines 105–156 and 216–288](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/common_types.json#L105-L156).
- Batch forms exist as a raw message array or `{"messages":[...]}`. [List wrapper schemas, lines 1–14](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/agent_to_renderer_list_wrapper.json#L1-L14).
- Outbound synchronization metadata is `{version:"1.0", surfaces:{[surfaceId]: dataModel}}`. [Renderer data-model schema, lines 1–21](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/renderer_data_model.json#L1-L21).

**[FACT]** A catalog is itself a JSON Schema document with required `catalogId`, optional `protocolVersion`, `instructions`, component/function maps, metadata, and shared `$defs`. Function definitions specify argument schemas, `returnType`, `allowedCallers`, and `requiresUserActivation`; component definitions can add `allowedParents` and `allowedChildren`. [Catalog definition, lines 44–83, 122–182, and 237–278](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/catalog_definition.json#L44-L83).

## Streaming, update, and deletion semantics

**[FACT]** A2UI specifies **message streaming**, not token-by-token JSON Patch. The transport must deliver messages in generation order and frame complete JSON envelopes; metadata and an optional return channel are also part of the transport contract. [Protocol, lines 85–98](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L85-L98).

- **Progressive composition:** component definitions can arrive in any order. Rendering starts once `root` exists; earlier definitions are buffered and unresolved references/data should degrade to placeholders or equivalent graceful output. [Protocol, lines 225–232 and 784–792](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L784-L792).
- **Component update:** upsert by component ID within a surface. An update replaces that component definition, including metadata; omitting `@metadata` clears old metadata. [Protocol, lines 1715–1715](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L1715-L1715).
- **Data update:** JSON Pointer upsert/replace; omitted path or `/` replaces the whole model; explicit `null` deletes the value at the path. [Protocol, lines 1036–1056](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L1036-L1056).
- **Surface lifecycle:** creating a duplicate active `surfaceId` is an integrity error. `deleteSurface` removes the surface, components, and data; deleting an unknown/already deleted surface is an idempotent no-op, and the ID can be reused. [Protocol, lines 178–195 and 285–301](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L285-L301).
- **RPC ordering:** preceding synchronous surface mutations take effect before an RPC envelope is dispatched, but asynchronous function execution does not block later envelopes. [Protocol, lines 318–324](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L318-L324).
- **Renderer state return:** user edits update local state immediately but do not independently cause network traffic. If `sendDataModel` is enabled, the entire surface model accompanies the next renderer-to-agent message through transport metadata. [Protocol, lines 992–1015 and 1101–1108](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L1101-L1108).

**[FACT/EDGE]** There is no `deleteComponent` envelope in the six-operation grammar. Removing visible components requires changing graph references/root composition or deleting the surface. **[UNKNOWN]** Garbage-collection policy for unreachable stored component definitions is implementation-specific.

## Catalog, actions, binding, and validation

**[FACT]** The v1 Basic Catalog contains 18 baseline components: Text, Image, Icon, Video, AudioPlayer, Row, Column, List, Card, Tabs, Divider, Modal, Button, CheckBox, TextField, DateTimeInput, ChoicePicker, and Slider. Standard functions include validation, formatting, boolean composition, `@index`, and user-activated `openUrl`. [Protocol, lines 1238–1293](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L1238-L1293).

**[FACT]** Actions have two distinct forms:

- `action.event`: sends a named event, optional `userMessage`, and resolved dynamic `context` to the agent.
- `action.functionCall`: invokes a local or remotely routed function.  
  [Common action schema, lines 318–363](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/common_types.json#L318-L363).

`@checks` conditions return either booleans or structured `{valid, code?, message?, severity?}` results, with defined boolean/result coercions. Schema/structural errors can be returned to the model in a prompt-generate-validate-repair loop. [Protocol, lines 1110–1162 and 1420–1442](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L1110-L1162).

## Agent discovery and progressive disclosure

**[FACT]** Capability negotiation occurs in transport metadata/handshakes, **not as ordinary A2UI messages**:

- Agents advertise `supportedCatalogIds` and `acceptsInlineCatalogs`.
- Renderers advertise preference-ordered `supportedCatalogIds` and optional full `inlineCatalogs`.  
  [Agent capabilities, lines 5–25](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/agent_capabilities.json#L5-L25), [renderer capabilities, lines 5–29](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/renderer_capabilities.json#L5-L29).

**[FACT]** Agent SDKs generate skills/prompts from negotiated catalogs. Direct JSON prompt generation prunes protocol/common-type schemas to active catalogs and selected message types and supports catalog-specific examples. [Direct JSON prompt generator, lines 45–118 and 128–156](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/typescript/agents/a2ui_agent/src/inference-formats/direct-json/prompt-generator.ts#L45-L118). Conformance also covers skill generation, catalog transformation/pruning, and capability resolution. [Conformance README, lines 29–44](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/conformance/README.md#L29-L44).

This is progressive disclosure through **negotiation and prompt/schema pruning**, not Prefab-style interactive component search.

## Security, trust, remote code, and accessibility

**[FACT]**

- A2UI transmits data and named function calls, not arbitrary executable code.
- Catalog `$ref` resolution is restricted; implementations must not fetch external references over the network. [Protocol, lines 589–607](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L589-L607).
- Function declarations control `allowedCallers` and `requiresUserActivation`; unauthorized calls fail closed, and user-activated functions cannot be invoked through passive bindings/checks. [Protocol, lines 304–333](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L304-L333).
- Accessibility is normative: `@accessibility` supports `label`, `description`, `live`, and `hidden`, and renderers must map these to native APIs and infer defaults from visible labels. [Common types, lines 16–39](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/json/common_types.json#L16-L39), [protocol, lines 530–537](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L530-L537).

**[FACT/Caution]** The broader URL host/policy proposal is still **Draft**, and the conformance README says no core harness runs that suite. The verified TypeScript media sanitizer is a narrower scheme check allowing HTTP(S), relative URLs, and `data:`. Do not represent the draft’s host allowlists/SSRF controls as stable v1.0 guarantees. [Draft proposal, lines 1–15](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/proposals/url_security_policy.md#L1-L15), [conformance caveat, line 23](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/conformance/README.md#L23-L23), [media sanitizer, lines 17–49](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/typescript/core/web_core/src/common/sanitize_media_url.ts#L17-L49).

## Installation and distribution

**[FACT]** Distribution includes:

- PyPI: `a2ui-core`, `a2ui-agent-sdk`, `a2ui-a2a`, `a2ui-adk`;
- npm: `@a2ui/web_core`, Lit/Angular/React adapters, agent and MCP packages;
- pub.dev: Dart core/agent/Flutter;
- SwiftPM: core/catalog/SwiftUI products;
- `@a2ui/sandbox` and `@a2ui/catalog-vegachart` are source-only/not yet published.  
  [README package inventory, lines 114–159](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/README.md#L114-L159).

**[FACT]** Package versions are independent of protocol v1.0: for example, the audited `@a2ui/web_core` manifest is **0.19.1**, while Python package versions are VCS-derived. [Web core manifest, lines 1–4](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/typescript/core/web_core/package.json#L1-L4), [Python versioning, lines 40–60](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/python/a2ui_core/pyproject.toml#L40-L60).

## Extension points, failure modes, and edge cases

**[FACT]** Extension points include custom catalogs/functions, mixable per-component catalogs, inference formats, transport bindings, and namespaced `metadata.extensions` at catalog, surface, component, component-definition, and action scopes. Unknown extension keys must be ignored without rejecting the payload. [Protocol, lines 1645–1715](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L1645-L1715).

**[FACT]** Standard errors cover validation, hierarchy, integrity, missing/invalid catalogs, expressions, execution, invalid/unknown functions, recursion limits, data errors, invalid actions, and reserved-key misuse. [Protocol, lines 1576–1598](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L1576-L1598).

Function failure behavior is explicit:

- Dynamic binding failure resolves to `null` and leaves siblings mounted.
- Validation failure produces an invalid check.
- Action pipelines stop, retain earlier side effects, and leave the surface mounted.  
  [Protocol, lines 1627–1641](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/specification/v1_0/docs/a2ui_protocol.md#L1627-L1641).

## UI Studio extraction candidates

**[INFERENCE — canonical-model candidates]**

- Versioned surface envelopes and surface identity/lifecycle.
- Flat component adjacency graph with stable IDs and dynamic child templates.
- Separate component structure and JSON Pointer data model.
- Catalog/capability negotiation, composition constraints, caller/activation policy.
- Standard outbound action/error envelopes and structured validation results.
- Cross-renderer accessibility envelope and metadata-extension namespaces.
- A2UI’s framework-neutral `SurfaceModel` as a reference for UI Studio runtime responsibilities. [SurfaceModel, lines 154–220](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/typescript/core/web_core/src/state/surface-model.ts#L154-L220).

**[INFERENCE — adapter-only/upstream]**

- Concrete React/Lit/Angular/Flutter/SwiftUI widgets.
- Direct JSON, Express, Atom, and other inference syntaxes.
- A2A/AG-UI/MCP transport bindings.
- Basic Catalog’s visual design and renderer-specific styling.
- SDK-specific macro expansion and agent framework integrations.

## License and maintenance

**[FACT]** Apache-2.0. [README, lines 181–186](https://github.com/jamesnavinhill/a2ui/blob/929c45ed134fd725ac6448bed7a6d825ec7bb10b/README.md#L181-L186). The pinned revision is current-day maintenance, and v1.0 is declared stable with an unusually broad conformance artifact set. This supports **specification maturity**, though it does not prove identical behavior for every catalog feature on every renderer.

---

# 2. json-render

## Problem and maturity

**[FACT]** json-render constrains AI-generated UI to application-defined component/action catalogs and renders those specs into many native or file formats. It deliberately does **not** call a model itself; callers use any model SDK and feed output into SpecStream/renderers. [README, lines 10–22](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/README.md#L10-L22).

**[FACT]** The audited core/React package version is **0.24.0**, with active feature/bugfix history and extensive package tests. [Core manifest, lines 1–5](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/package.json#L1-L5), [changelog, lines 3–45](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/CHANGELOG.md#L3-L45).

**[FACT]** It is **not a normative protocol**. The default `Spec` has no `version` field, and the framework explicitly permits arbitrary application-defined schemas. A source comment calls `UIElement` “v2,” but that is not a published protocol-version contract. [Spec definition, lines 209–220](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/types.ts#L209-L220), [official Specs documentation, lines 5–16](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/apps/web/content/docs/specs.mdx#L5-L16).

## Architecture and supported renderers

**[FACT]** The architecture is `defineSchema` → `defineCatalog` → target-specific schema/registry → renderer. Core supplies schema building, Zod/JSON Schema validation, prompt generation, dynamic props, state, and stream utilities. [Core schema contracts, lines 19–120 and 428–518](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/schema.ts#L19-L120).

Verified output targets include:

- UI frameworks: React, Vue 3, Svelte 5, Solid, React Native, SwiftUI;
- application frameworks: Next.js and TanStack Start;
- component sets: shadcn React and shadcn-svelte;
- non-page outputs: React Three Fiber, Remotion, PDF, email, Slack/Teams/Discord/Google Chat cards, Ink, native TUI, SVG/PNG images;
- MCP Apps and framework-specific devtools/state adapters.  
  [README package table, lines 24–60](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/README.md#L24-L60). SwiftPM distributes `JSONRenderCore`, `JSONRenderSwiftUI`, and `JSONRenderCatalog`. [Package.swift, lines 12–43](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/Package.swift#L12-L43).

**[FACT]** “Same spec everywhere” is not literal. Several targets have domain-specific schemas—for example, Remotion uses a timeline with compositions/tracks/clips, while Next/TanStack model full routes and layouts. [Renderer documentation, lines 233–257 and 294–314](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/apps/web/content/docs/renderers.mdx#L294-L314).

## Exact document and data schemas

The standard React-family `Spec` is:

- `root: string`
- `elements: Record<string, UIElement>`
- optional `state: Record<string, unknown>`  
  [Types, lines 209–225](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/types.ts#L209-L225).

Each `UIElement` supports:

- required `type` and `props`;
- optional `children: string[]`;
- optional named `slots: Record<string,string[]>`;
- `visible`, `on`, `repeat`, and `watch`.  
  [Types, lines 56–82](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/types.ts#L56-L82).

The generation schema requires component types/props to resolve against the catalog. Catalog component entries contain Zod `props`, `slots`, `events`, `description`, and `example`; action entries contain `params` and `description`. [React schema, lines 16–65](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/react/src/schema.ts#L16-L65).

Dynamic binding uses `$state`, `$item`, `$index`, `$bindState`, `$bindItem`, `$cond/$then/$else`, `$template`, `$computed`, and custom directives—not A2UI’s `@path`/`@call`. [Official data-binding guide, lines 49–96 and 231–284](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/apps/web/content/docs/data-binding.mdx#L231-L284).

**[FACT]** `catalog.jsonSchema({strict:true})` targets structured-output APIs, but dynamic record/map types become opaque fixed objects in strict mode; the prompt remains necessary to describe them fully. [Schema API, lines 131–149](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/schema.ts#L131-L149).

## Streaming, update, and deletion semantics

**[FACT]** SpecStream is JSONL of RFC 6902 operations: `add`, `remove`, `replace`, `move`, `copy`, and `test`, addressed by JSON Pointer into the `Spec`. [Types, lines 267–282 and 475–545](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/types.ts#L475-L545).

Important implementation details:

- Invalid/empty/non-JSON lines return `null` and are ignored as patches.
- `replace` deliberately sets even when the target is absent—a streaming-tolerance deviation from strict RFC 6902.
- `test` throws on mismatch.
- `remove` deletes the addressed root/element/state subtree.
- `createSpecStreamCompiler` buffers incomplete lines, applies completed patches, and can reset/replay state.  
  [Types, lines 475–565 and 699–823](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/types.ts#L699-L823).

AI SDK `data-spec` parts support three forms: incremental `patch`, complete `flat`, or complete `nested` specs. [Types, lines 1372–1392](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/types.ts#L1372-L1392). Inline mode separates prose and patches; starting a new UI request aborts the previous request, while `clear` resets the spec. [Streaming guide, lines 108–167](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/apps/web/content/docs/streaming.mdx#L108-L167).

**[FACT]** Editing also supports RFC 7396 merge patch (`null` deletes) and unified text diff alongside JSON Patch. [Edit modes, lines 1–17 and 24–67](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/edit-modes.ts#L1-L67).

**[FACT]** There is no A2UI-like multi-surface lifecycle. Deletion is patch-path removal, clearing/replacing the spec, or removing an element from rendered references. Runtime two-way input state is local unless the host supplies an external `StateStore`. [StateStore interface, lines 227–255](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/types.ts#L227-L255).

## Catalog, actions, binding, and validation

**[FACT]** Event bindings map event names to host-registered actions with:

- dynamic `params`;
- optional confirmation;
- ordered `onSuccess`/`onError` steps;
- `preventDefault`.  
  [Actions, lines 42–63 and 121–153](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/actions.ts#L42-L63).

The React schema adds built-ins such as `setState`, `pushState`, `removeState`, `validateForm`, `push`, and `pop`. [React schema, lines 67–99](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/react/src/schema.ts#L67-L99).

Action execution caps a chain at 64 steps by default, runs success/error steps in order, and rethrows an action failure when no `onError` is present. [Actions, lines 262–268 and 390–438](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/actions.ts#L390-L438).

**[FACT]** There are two validation layers:

1. Catalog/Zod validation with `catalog.validate()`.
2. Structural validation for roots, missing children/slots, repeat/visibility errors, misplaced fields, and optional orphan checks.  
   [Catalog validation, lines 488–508](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/schema.ts#L488-L508), [structural validation, lines 191–258](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/spec-validator.ts#L191-L258).

`autoFixSpec` can relocate misplaced fields and optionally perform explicitly **lossy** pruning of dangling child/slot references. [Autofix, lines 500–613](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/spec-validator.ts#L500-L613).

## Agent discovery and progressive disclosure

**[FACT]** Runtime agents receive `catalog.prompt()` and optional `catalog.jsonSchema()` generated from the chosen catalog/schema. [Catalog contract, lines 95–120](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/schema.ts#L95-L120).

**[FACT]** Coding agents can install package-specific skills through `npx skills add vercel-labs/json-render --skill …`; skills cover core, renderers, MCP, devtools, state adapters, and code generation. [Skills guide, lines 1–62](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/apps/web/content/docs/skills.mdx#L1-L62).

**[UNKNOWN]** The reviewed core API does not expose a Prefab-like `search_components(query, detail)` automatic progressive-disclosure service. The established mechanisms are full-catalog prompt/schema generation and manually selected coding skills/catalog subsets; other integrations may add their own discovery.

## Security, trust, remote code, and accessibility

**[FACT]** Specs do not directly execute arbitrary JavaScript. `$computed` resolves only functions supplied in the host context; unknown functions warn and return `undefined`. Actions likewise resolve host handlers. [Computed resolution, lines 318–339](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/props.ts#L318-L339).

**[FACT]** The official security guidance treats every spec value as untrusted. `sanitizeUrl` defaults to HTTP(S), `mailto:`, `tel:`, and relative URLs, rejects `javascript:`, `data:`, `vbscript:`, `file:`, and obfuscated scheme variants, and requires custom components to apply the same check. [Renderer security guide, lines 359–405](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/apps/web/content/docs/renderers.mdx#L359-L405), [implementation, lines 87–127](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/url.ts#L87-L127).

**[FACT]** The renderer does not automatically perform full catalog validation before every render. It resolves props, looks up a registry/fallback component, warns and returns `null` for unknown types, and catches individual element errors in an error boundary. Applications must explicitly decide when to validate untrusted partial/final specs. [Renderer, lines 181–230 and 724–752](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/react/src/renderer.tsx#L724-L752).

**[FACT]** There is no generic cross-renderer accessibility envelope in `UIElement`. Accessibility is delegated to catalog props and concrete components—for example, the shadcn Image schema requires `alt`. [Base element, lines 59–82](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/types.ts#L59-L82), [shadcn Image, lines 194–203](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/shadcn/src/catalog.ts#L194-L203).

## Installation and distribution

**[FACT]** Install npm packages under `@json-render/*`, typically `@json-render/core` plus a renderer. The actual audited React manifest supports **React 18 or 19 and Zod 4**, despite the older installation guide saying React 19 only. [React manifest, lines 1–4 and 70–73](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/react/package.json#L70-L73), [installation guide, lines 5–13](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/apps/web/content/docs/installation.mdx#L5-L13).

SwiftPM can consume the repository root; workspace development uses pnpm/Node, while published packages contain built `dist` outputs. [Package.swift, lines 4–23](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/Package.swift#L4-L23), [root package metadata, lines 26–29 and 53–57](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/package.json#L26-L29).

## Extension points, failure modes, and edge cases

**[FACT]** Extension points include custom document schemas, component/action registries, computed functions/directives, external state stores, fallback renderers, custom validation functions, and custom renderers/exporters. [Custom schema guide, lines 5–10 and 219–260](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/apps/web/content/docs/custom-schema.mdx#L219-L260).

Notable failure behavior:

- Unknown component types use the fallback or disappear with a warning.
- A component exception is isolated by an element error boundary.
- Unknown actions warn.
- Unknown validation functions warn and **return valid**, which is fail-open and significant for a UI Studio policy decision. [Validation, lines 388–400](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/validation.ts#L388-L400).
- State-store writes reject malformed array paths and `__proto__`, with batching/no-op notification behavior. [State store, lines 20–83 and 139–207](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/src/state-store.ts#L20-L83).

## UI Studio extraction candidates

**[INFERENCE — canonical-model candidates]**

- Framework-independent SpecStream compiler and JSON Pointer/Patch infrastructure.
- `StateStore` abstraction and immutable path-update behavior.
- Structural issue model, repair loop, and explicitly lossy-vs-lossless autofix distinction.
- Catalog-to-prompt/JSON Schema generation contracts.
- Nested-to-flat conversion and `data-spec` patch/flat/nested replay model.
- Action confirmation, success/error sequencing, and chain budget concepts.

**[INFERENCE — adapter-only/upstream]**

- React/Vue/Svelte/Solid/SwiftUI providers and renderer implementations.
- shadcn/Tailwind component styling and platform-specific prop schemas.
- Next/TanStack/Remotion/PDF/email/chat/TUI schemas.
- Redux/Zustand/Jotai/XState adapters and AI SDK-specific hooks.
- The current A2UI documentation example; it is not a usable v1.0 adapter as written.

## License and maintenance

**[FACT]** Apache-2.0, with active 0.24.x development. [Core manifest, lines 1–5](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/packages/core/package.json#L1-L5). Its breadth and tests are strong implementation-maturity signals, but there is no A2UI-like normative versioning/conformance guarantee across all target schemas.

---

# 3. Prefab

## Problem and maturity

**[FACT]** Prefab lets Python developers build interactive dashboards, forms, charts, MCP Apps, and similar interfaces without writing JavaScript. The main pipeline is **Python DSL → JSON component tree → bundled React renderer**, with browser-local state and actions. [README, lines 21–25 and 50–58](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/README.md#L50-L58), [VISION, lines 3–29](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/VISION.md#L3-L29).

**[FACT]** It is explicitly pre-1.0 and under very active development. Minor 0.x releases may break public APIs, including the JSON wire schema; exact-version pinning is recommended. [Installation/versioning, lines 29–73](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/docs/getting-started/installation.mdx#L29-L73).

## Architecture and supported renderers

**[FACT]** The only verified general UI renderer is the bundled **React 19 / TypeScript / Tailwind / shadcn/Base UI** application. It runs standalone, baked into HTML, or inside MCP Apps. Heavy widgets are lazy-loaded. [Renderer package, lines 26–74](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/package.json#L26-L74), [registry, lines 1–29 and 136–170](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/components/registry.ts#L1-L29).

The architecture has three content paths:

1. Baked initial JSON in standalone HTML.
2. Server-validated MCP `ontoolresult`.
3. Partial/complete LLM Python code executed by browser Pyodide.  
   [Renderer app, lines 1–12](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/app.tsx#L1-L12).

**[FACT]** Generative UI primarily asks the model to write **Prefab Python**, then executes it server-side in Deno/Pyodide and/or client-side in browser Pyodide. It is not primarily an agent-emits-JSON protocol like A2UI/json-render. [Generative UI guide, lines 8–17](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/docs/concepts/generative-ui.mdx#L8-L17).

## Exact document and data schemas

**[FACT]** The implementation’s current wire version at this SHA is **0.3**, defined by `PROTOCOL_VERSION`. [App source, lines 44–47](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/app.py#L44-L47).

`PrefabApp.to_json()` emits:

- `$prefab: {version: "0.3"}`
- optional `view`
- optional `defs`
- optional `state`
- optional `tools`
- optional `css`, `mode`, `locale`, `stylesheets`, and `keyBindings`.  
  [Serialization, lines 366–468](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/app.py#L366-L468).

The component tree is **nested**, not an adjacency list. A node has a `type` discriminator, component-specific props at the same level, optional `children`, and common `id`, `ariaLabel`, `ariaLabelledBy`, `cssClass`, and `onMount` fields. Python excludes `None` values and serializes `Rx` values into expression strings. [Component base, lines 251–307 and 344–374](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/components/base.py#L251-L307), [container serialization, lines 377–423](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/components/base.py#L377-L423).

`defs` maps template names to component subtrees; `{"$ref":"name","let":{...}}` instantiates them with scoped values. State keys beginning with `$` are rejected. [App validation, lines 273–282](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/app.py#L273-L282), [renderer `$ref` behavior, lines 82–128](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/renderer.tsx#L82-L128).

`tools` contains app-provided tool declarations with `name`, `description`, `inputSchema`, `bind`, browser actions, success/error callbacks, and result projections. Actions are sequential and non-transactional. [AppTool contract, lines 82–128](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/app_tools.py#L82-L128).

**[FACT — documentation conflict]** The official protocol page still documents top-level `"version":"0.2"`, while the source emits `$prefab.version = "0.3"`, and the renderer supports only `"0.3"`. The implementation is the reliable reference at this SHA. [Protocol documentation, lines 8–29](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/docs/protocol/overview.mdx#L8-L29), [supported versions, lines 12–14](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/shared-app-utils.ts#L12-L14).

## Streaming, update, and deletion semantics

**[FACT]** Ordinary Prefab updates are **whole-document replacements**, not JSON Patch:

- A tool result resets locale, state, tools, defs, key bindings, and active intervals.
- If `view` exists, it replaces the tree; if absent, the existing tree remains.
- No document/surface deletion envelope was found.  
  [Tool-result handling, lines 170–225](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/app.tsx#L170-L225).

**[FACT]** Generative streaming repeatedly:

1. Buffers Python code.
2. Removes trailing lines until a compilable prefix is found.
3. Executes that prefix in a fresh namespace.
4. Serializes a fresh complete component tree.
5. Replaces the preview, relying on React reconciliation.
6. Replaces the preview with the final server-validated result when available.  
   [Architecture, lines 46–61 and 79–93](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/dev-docs/generative-ui-architecture.md#L79-L93), [executor, lines 283–369](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/pyodide/executor.ts#L283-L369).

The server-side `Sandbox.run()` itself explicitly does **not** stream; it executes complete code and returns a complete result. [Architecture, lines 33–44](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/dev-docs/generative-ui-architecture.md#L33-L44).

## Component registry, actions, binding, and validation

**[FACT]** Prefab has a fixed Python component library plus parallel TypeScript `SCHEMA_REGISTRY` and React `REGISTRY`. Contract tests check that Python-generated fixtures, Zod schemas, action handlers, and both registries stay synchronized. [Contract tests, lines 1–12 and 45–107](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/contract.test.ts#L1-L107). This is not an A2UI-style runtime-negotiated catalog format.

**[FACT]** The renderer handles 19 action discriminators:

`toolCall`, `invokeAppTool`, `sendMessage`, `updateContext`, `openLink`, `readResource`, `downloadFile`, `requestDisplayMode`, `setState`, `toggleState`, `appendState`, `popState`, `showToast`, `closeOverlay`, `focus`, `openFilePicker`, `fetch`, `setInterval`, and `callHandler`. [Action schema registry, lines 180–252](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/schemas/actions.ts#L180-L252).

Action fields accept one action or an array. `onSuccess`/`onError` recurse; callback depth is capped at 10, the first failure short-circuits the chain, and earlier state changes are not rolled back. [Actions, lines 39–67 and 679–715](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/actions.ts#L679-L715).

**[FACT]** Binding uses `{{ ... }}` expressions and dot paths, not JSON Pointer. The expression language supports arithmetic, comparisons, boolean logic, ternaries, scoped `$item`/`$index`/`$event`/`$result`/`$error`, and pipes. [Core concepts, lines 71–97](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/docs/concepts/core-concepts.mdx#L71-L97), [state implementation, lines 19–48 and 151–191](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/state.ts#L151-L191).

Nodes and resolved actions are validated against Zod schemas at render/execution time. Invalid nodes become inline validation-error UI; unknown types/actions are reported rather than executed. [Validation, lines 17–95](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/validation.ts#L17-L95).

## Agent discovery and progressive disclosure

**[FACT]** Prefab has the most explicit interactive discovery mechanism of the three:

- `search_components()` introspects public Python classes.
- Query terms OR-match names/descriptions.
- Results include import paths, container/stateful tags, docstrings, and signatures.
- Five or fewer matches automatically expand to full detail.
- Detail mode defaults to eight entries; broad searches stay compact.
- `list_guides()` / `get_guide()` expose additional Prefab authoring references.  
  [Generative discovery implementation, lines 68–97 and 157–237](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/generative.py#L157-L237), [guides, lines 240–279](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/generative.py#L240-L279).

The intended agent flow is a small execution-tool prompt plus this searchable component reference. [Generative UI guide, lines 88–103 and 120–129](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/docs/concepts/generative-ui.mdx#L120-L129).

## Security, trust, remote code, and accessibility

**[FACT]** Prefab’s generative path **does execute remote/model-authored Python**. The Deno runner loads dependencies, then revokes filesystem read/write and network permissions before accepting code; dependency integrity is pinned by `deno.lock`. [Runner, lines 11–14 and 139–145](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/sandbox/runner.js#L139-L145).

**[FACT/Caution]**

- Every run gets a fresh variable namespace, but the interpreter and imported modules persist, so this is not per-request Python isolation.
- WASM alone is not a complete host security boundary.
- `Sandbox.run()` has no built-in timeout; callers must supply `asyncio.wait_for()`.
- Browser-side partial-code execution likewise requires the containing MCP/iframe trust boundary.  
  [Generative UI security, lines 40–86](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/docs/concepts/generative-ui.mdx#L40-L86).

**[FACT]** Ordinary expression evaluation is CSP-safe recursive descent with no `eval()` or `new Function()`. [Expression evaluator, lines 1–21](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/expression.ts#L1-L21).

Custom JavaScript handlers are intended as **host-level configuration**, referenced by name rather than carried as raw protocol JavaScript. [Custom handler guide, lines 9–12](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/docs/concepts/custom-handlers.mdx#L9-L12). Trusted standalone HTML can inject host-configured scripts/styles; CSP domains are computed separately. [App HTML/CSP, lines 473–579](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/app.py#L473-L579).

**[FACT]** Accessibility is component/property based: common `ariaLabel` and `ariaLabelledBy` fields are forwarded to semantic controls. There is no A2UI-equivalent normative `live`/`hidden` envelope across the protocol. [Component base, lines 281–295](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/components/base.py#L281-L295), [accessibility helper, lines 1–25](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/accessibility.ts#L1-L25).

## Installation and distribution

**[FACT]**

- `uv add prefab-ui` or `pip install prefab-ui`; Python 3.10+.
- Deno is additionally required for the server-side Pyodide sandbox.
- The renderer defaults to jsDelivr URLs pinned to the installed package version.
- `bundled` mode inlines JS/CSS for air-gapped/self-contained HTML.
- FastMCP supplies MCP App registration/integration.  
  [Python package metadata, lines 1–8 and 60–80](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/pyproject.toml#L1-L8), [renderer loader, lines 1–14 and 79–130](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/src/prefab_ui/renderer/__init__.py#L79-L130).

Package versioning is VCS-derived and independent of wire protocol 0.3. [Pyproject, lines 60–80](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/pyproject.toml#L60-L80).

## Extension points, failure modes, and edge cases

**[FACT]** Extension points include Python component subclasses, themes, reusable `defs`/`$ref` templates, host JavaScript pipes/actions, app-provided tools, external styles/assets, custom tool resolvers, and renderer delivery overrides.

Notable behavior:

- Unknown/circular `$ref` warns and renders `null`.
- Unknown component types produce validation errors; unknown actions fail execution.
- Invalid nested state paths warn and leave state unchanged.
- Unrecognized protocol versions only log a warning; processing continues rather than rejecting the document. [Renderer app, lines 176–220](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/renderer/src/app.tsx#L176-L220).
- Partial Python with no compilable prefix returns an error; successful earlier content can remain while the final authoritative result is pending.
- Renderer cancellation clears/discards workers and old action callbacks are guarded against replacement-application state.

## UI Studio extraction candidates

**[INFERENCE — canonical-model candidates]**

- Self-identifying `$prefab.version` envelope concept.
- Nested component-tree representation as an alternative to flat adjacency lists.
- `defs`/`$ref` templates with scoped `let` bindings and circular-reference protection.
- CSP-safe bounded expression grammar and pipes.
- Sequential, non-transactional action semantics with explicit callback depth/cancellation rules.
- Paired schema/registry manifest and generated contract fixtures.
- `search_components()` progressive-disclosure behavior and compact-vs-detail thresholds.
- Inline, accessible validation-error representation.

**[INFERENCE — adapter-only/upstream]**

- Python context-manager DSL and `Rx` authoring API.
- Deno/Pyodide execution of model-authored Python.
- React/shadcn/Recharts/Mermaid component implementations.
- FastMCP/MCP Apps host bridge and CDN/bundled HTML delivery.
- Host-specific JavaScript handlers, themes, assets, and backend tool resolvers.
- Prefab’s 0.3 wire shape itself should be treated as an adapter format, not silently made the UI Studio canonical standard.

## License and maintenance

**[FACT]** Apache-2.0. [Pyproject, lines 1–9](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/pyproject.toml#L1-L9). The repository is active but explicitly pre-1.0; protocol/documentation drift and warning-only version handling are additional maturity risks relative to A2UI.

---

# Cross-repository overlaps and conflicts

## Genuine overlap

**[FACT]** All three provide:

- JSON-described component trees;
- component/action registries or catalogs;
- client-side reactive state;
- dynamic values and repeated/conditional content;
- declarative action descriptions;
- native rendering rather than requiring model-generated HTML;
- Apache-2.0 licensing.

That similarity is architectural, **not wire compatibility**.

## Material conflicts

1. **Governance and version**
   - A2UI: normative, stable **protocol v1.0**.
   - json-render: framework-defined schemas; package **0.24.0**, no standard spec version.
   - Prefab: implementation-specific **wire 0.3**, pre-1.0 compatibility policy.

2. **Tree identity**
   - A2UI: flat array of `{id, component, ...props}` with ID references.
   - json-render: keyed `elements` map with `{type, props, children}`.
   - Prefab: recursively nested `{type, ...props, children}`.

3. **Data references**
   - A2UI: JSON Pointer `@path`, function `@call`.
   - json-render: JSON Pointer `$state`/`$bindState`, plus `$item`, `$computed`, directives.
   - Prefab: `{{ }}` expressions and dot paths, pipes, special scoped variables.

4. **Streaming authority**
   - A2UI: ordered complete message envelopes progressively mutate surfaces.
   - json-render: RFC 6902 patch lines progressively mutate a spec.
   - Prefab: repeated compilable Python prefixes regenerate whole trees; final tool result is authoritative.

5. **Deletion**
   - A2UI: explicit idempotent `deleteSurface`, and `null` data deletion.
   - json-render: JSON Patch `remove`, merge-patch `null`, or spec clear/replace.
   - Prefab: full-document/tree replacement; no dedicated deletion envelope found.

6. **Action authority**
   - A2UI: renderer-to-agent events plus bidirectional correlated function RPC.
   - json-render: host action handlers with confirmation and success/error chains.
   - Prefab: local/host/MCP/HTTP actions with recursive callbacks and short-circuit chains.

7. **Catalog discovery**
   - A2UI: negotiated, versioned JSON Schema catalogs and inline catalog capability.
   - json-render: application-owned Zod catalogs and prompt/schema generation.
   - Prefab: fixed Python/React registries plus introspective component search.

8. **Remote-code trust**
   - A2UI: no arbitrary code on the wire.
   - json-render: no arbitrary code; only host-registered functions/actions.
   - Prefab generative mode: explicitly executes model-authored Python in Pyodide.

9. **Documentation interoperability**
   - json-render’s A2UI example uses `surfaceUpdate`, `beginRendering`, `dataModelUpdate`, nested component unions, `literalString`, and unprefixed `path`, not current A2UI v1.0’s `createSurface`/`updateComponents`/`updateDataModel` and `@path` model. The page itself labels the example illustrative. [json-render A2UI page, lines 7–20 and 21–63](https://github.com/jamesnavinhill/json-render/blob/6907fa9944d22878bb3b62eb36b4dc1963d45f0b/apps/web/content/docs/a2ui.mdx#L7-L63).
   - Prefab’s VISION says it is **exploring** an A2UI output format, not that one exists at this SHA. [VISION, lines 120–126](https://github.com/jamesnavinhill/prefab/blob/5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66/VISION.md#L120-L126).
   - Shared names such as `Card`, `Text`, `Button`, `Row`, and `Column` do not imply compatible prop schemas or semantics.

# Gaps and uncertainties

- **[UNKNOWN]** No UI Studio canonical model or existing adapter constraints were supplied, so extraction candidates are architectural boundaries, not a field-by-field mapping.
- **[UNKNOWN]** No build, conformance suite, browser test, or adversarial security test was run; implementation claims are source-verified only.
- **[UNKNOWN]** Renderer parity outside A2UI’s explicit adapter conformance coverage was not established, especially across json-render’s domain-specific targets.
- **[UNKNOWN]** A2UI Android/Jetpack support was not verified at the pinned revision.
- **[UNKNOWN]** No independent standards-governance or compatibility commitment was found for json-render’s default `Spec` or Prefab’s 0.3 envelope comparable to A2UI’s versioned specification/conformance program.
- **[UNKNOWN]** Legal attribution/NOTICE obligations beyond identifying the Apache-2.0 licenses were not audited.

# Comparison matrix

| Dimension | A2UI @ `929c45e…` | json-render @ `6907fa9…` | Prefab @ `5f47cbb…` |
|---|---|---|---|
| Primary nature | Normative agent↔renderer UI protocol plus SDKs | Schema-agnostic generative UI framework and renderer ecosystem | Python UI authoring DSL, wire format, React/MCP runtime |
| Normative specification | **Yes**, stable protocol with canonical schemas and conformance | **No equivalent independent spec found** | Implementation-defined protocol; no equivalent independent spec found |
| Current format at SHA | **A2UI v1.0** | Package **0.24.0**; default `Spec` unversioned | **Prefab wire 0.3** |
| Live official version check | v1.0 remains current | Docs remain schema-agnostic; no protocol registry | Live protocol page still incorrectly says 0.2 |
| Agent output | JSON messages; alternative inference formats compiled to them | JSON/YAML/custom specs, usually JSONL patches | Primarily Prefab Python executed to JSON; JSON can also be supplied |
| UI graph | Flat adjacency list, `id`/`component` | Keyed `elements` map, `type`/`props` | Nested recursive `type` tree |
| Scope | Multiple named surfaces | Usually one spec/root per rendering context | One app document/tree |
| Streaming | Ordered complete envelopes; unresolved nodes/data progressively tolerated | RFC 6902 JSONL patches; flat/nested replay; mixed prose | Re-execute compilable Python prefixes; whole-tree previews |
| Component updates | Per-ID upsert/full definition replacement | Add/replace/move/copy/remove patch operations | Whole-tree replacement |
| Data updates | JSON Pointer replace/upsert; `null` deletes | Patches into spec/state; runtime `StateStore` | Tool-result state reset plus local actions |
| Delete semantics | Idempotent `deleteSurface`; no `deleteComponent` envelope | Patch `remove`, merge `null`, spec clear | No dedicated document/surface delete found |
| Binding | `@path`, `@call`, `@index`, template scopes | `$state`, `$bindState`, `$item`, `$computed`, directives | `{{ }}` expression language, dot paths, pipes |
| Catalog model | Versioned JSON Schema catalogs; mixed/inline catalogs | Application-defined Zod catalogs and target schemas | Fixed paired Python/Zod/React registries |
| Agent discovery | Capability negotiation, schema pruning, generated skills | Catalog prompts/JSON Schema, installable coding skills | Interactive component search with automatic detail disclosure |
| Actions | Agent events and bidirectional function RPC with call IDs | Host handlers, confirmation, success/error chains, chain budget | Local/MCP/HTTP/custom actions, recursive callbacks, depth cap |
| Validation | Canonical schemas, graph/composition checks, structured repair errors | Zod catalog plus structural validator/autofix | Pydantic producer plus Zod renderer/action validation |
| Failure behavior | Standard wire errors; binding null, failed checks, stopped action pipeline | Invalid lines ignored; error boundaries; some unknown validators fail open | Inline errors, short-circuit actions, stale preview tolerance |
| Remote code | Not permitted; named authorized functions only | Not permitted; registered functions/actions only | **Model-authored Python executes in Pyodide** |
| URL/network trust | Function/caller controls; broader URL policy still Draft | Explicit spec-untrusted model and robust URL sanitizer | CSP config plus Deno permission revocation; host controls network/assets |
| Accessibility | Normative `label`, `description`, `live`, `hidden` plus inferred semantics | Component/catalog-specific; no generic envelope | `ariaLabel`/`ariaLabelledBy` and concrete control semantics |
| Renderers | Lit, Angular, React, Flutter, SwiftUI, universal web components | Broad web/mobile/document/chat/terminal/3D/SwiftUI targets | Bundled React renderer for browser/MCP Apps |
| Distribution | PyPI, npm, pub.dev, SwiftPM; some source-only packages | npm `@json-render/*`, SwiftPM, coding-agent skills | PyPI `prefab-ui`, version-pinned CDN or bundled HTML, Deno for sandbox |
| Maintenance/maturity | Stable v1.0, extensive conformance | Active 0.24.x, broad tests, no protocol stability guarantee | Active pre-1.0; breaking minor versions and docs drift |
| License | Apache-2.0 | Apache-2.0 | Apache-2.0 |
| Best canonical extraction candidates | Surfaces, envelopes, graph/data split, catalogs, errors, accessibility, capability policy | Patch compiler, state store, validation/autofix, prompt/schema generation, action budgets | Nested tree, templates, expression parser, progressive discovery, contract-test model |
| Primarily adapter/upstream pieces | Native widgets, inference formats, transports, SDK-specific agent integrations | Framework providers/renderers, target-specific schemas, visual catalogs, AI SDK hooks | Python DSL, Pyodide sandbox, React/MCP renderer, themes/assets/tool resolvers |
| Principal integration conflict | Versioned protocol semantics must be preserved | Similar flat graph but incompatible fields and no surface/version governance | Different nested schema and code-execution trust model |