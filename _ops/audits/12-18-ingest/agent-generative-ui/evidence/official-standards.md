Agent is idle (waiting for messages). agent_id: a63e502f-c45c-4fa9-ba73-d1ce838beebc, agent_type: research, status: idle, description: Research official UI standards, elapsed: 312s, total_turns: 1

[Turn 0]
# UI Studio generative-UI integration: current official guidance

**Research cutoff: 2026-12-28.** All “current” statements below were checked against live official specifications or official project documentation on that date. No blog posts are used as evidence.

## Executive conclusion

UI Studio should use a **closed, versioned, protocol-neutral canonical model** with explicit adapters for MCP, MCP Apps, AG-UI, A2UI, and Agent Skills. It should not make any one of those protocols its internal schema.

The current landscape is substantially newer than commonly cited 2025 material:

- **MCP 2026-07-28** is the current core revision. It is stateless, uses per-request version/capability metadata, and removes the old core `initialize` session handshake.
- **MCP Apps 2026-01-26** is a **Stable, optional MCP extension** for sandboxed HTML interfaces.
- **AG-UI 1.0** is the current agent↔application event-stream specification; **1.1 is only a draft with no SDK implementation**.
- **A2UI 1.0** is the current declarative UI protocol, last updated **2026-12-15**.
- **Agent Skills** is an open format with three-tier progressive disclosure, but its official specification page does **not** declare a format version or publication date. **Skills over MCP is Beta**, despite its SEP being Final.
- The official **MCP Registry remains preview** and is not a security-curation service.

For safety, prefer **declarative rendering through trusted component catalogs**. Treat arbitrary HTML, tool calls, skill instructions, model-generated arguments, and UI-initiated actions as separate untrusted-input paths requiring validation, isolation, and approval.

---

## 1. Status and authority of the relevant specifications

| Item | Current version/status at cutoff | Classification and important limits |
|---|---|---|
| **Model Context Protocol** | **2026-07-28**; [`/specification/latest`](https://modelcontextprotocol.io/specification/latest) redirects there | Dated, normative open-protocol specification using BCP 14 language. Not a W3C/IETF standard. |
| **MCP Apps** | **Stable 2026-01-26**; [SEP-1865 is Final, Extensions Track](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp) | **Optional stable extension**, not part of core MCP. Requires explicit negotiation. |
| **Skills over MCP** | **Beta**; [SEP-2640 is Final](https://modelcontextprotocol.io/extensions/skills/overview) | Official extension but still fast-moving. A Final SEP does **not** make the extension Stable. SDK/host support remains incomplete. |
| **MCP-UI** | Current project documentation says it **implements MCP Apps** | Community SDK and incubator, not a competing current standard. Its historical `externalUrl` and remote-DOM approaches are not part of the stable MCP Apps HTML-only baseline. [Official status statement](https://mcpui.dev/about). |
| **AG-UI** | **1.0 current**; [1.1 draft](https://docs.ag-ui.com/spec/draft) explicitly says no SDK implements it | Normative project protocol specification, not an SDO standard. Defines agent/application events, not a UI component tree or authorization system. |
| **A2UI** | **1.0 Current**, created **2026-06-08**, last updated **2026-12-15** | Current project protocol specification for streaming declarative UI. Not a W3C/IETF standard. [Status and revision header](https://a2ui.org/specification/v1.0-a2ui/). |
| **A2UI MCP extension** | A2UI **1.0**, identifier `org.a2ui/ui` | A2UI-project/vendor extension binding, distinct from official MCP Apps `io.modelcontextprotocol/ui`. [Official comparison](https://a2ui.org/specification/v1.0-mcp-extension-specification/#relationship-to-adjacent-specifications). |
| **Agent Skills** | Official living specification; **no version/date stated** | Self-described open format/standard. Do not invent a “1.0” version. [Specification](https://agentskills.io/specification). |
| **JSON Schema** | **2020-12**, meta-schema [`https://json-schema.org/draft/2020-12/schema`](https://json-schema.org/draft/2020-12/schema) | Official JSON Schema dialect and the MCP default. Its core/validation documents are also IETF **Informational Internet-Drafts**, published **2022-06-16** and expired **2022-12-18**—not RFCs. [Core status](https://json-schema.org/draft/2020-12/json-schema-core#name-status-of-this-memo). |
| **JSON-RPC** | **2.0**, updated **2013-01-04** | Established transport-agnostic protocol specification, not an IETF standard. [Official specification](https://www.jsonrpc.org/specification). |
| **WCAG** | **WCAG 2.2**, W3C Recommendation **2024-12-12** | Formal W3C standard. [Current Recommendation](https://www.w3.org/TR/WCAG22/). |
| **WAI-ARIA** | **1.2**, W3C Recommendation **2023-06-06** | Formal W3C standard. [Current Recommendation](https://www.w3.org/TR/wai-aria-1.2/). |
| **WAI-ARIA APG** | Living guidance, no normative version/conformance model | **Informative**, explicitly “Not a Normative Standard.” APG examples are not production-ready or a design system. [APG introduction](https://www.w3.org/WAI/ARIA/apg/about/introduction/#apg-is-not-a-normative-standard). |
| **HTML iframe and postMessage** | WHATWG HTML **Living Standard** | Normative living web standard rather than a fixed dated release. [Sandbox](https://html.spec.whatwg.org/multipage/iframe-embed-object.html#attr-iframe-sandbox), [postMessage security](https://html.spec.whatwg.org/multipage/web-messaging.html#security-postmsg). |
| **CSP Level 3 / Permissions Policy** | Both marked **W3C Working Draft** in current official metadata | Normative drafts, not W3C Recommendations; treat exact behavior as browser- and revision-sensitive. [CSP3](https://www.w3.org/TR/CSP3/), [Permissions Policy](https://www.w3.org/TR/permissions-policy/). |
| **npm guidance** | Current product documentation, including **npm CLI v12** install guidance | Vendor-specific registry/client conventions, not a protocol standard. |
| **MCP Registry** | **Preview**; current publishing examples use `server.schema.json` **2025-12-11** | Preview metadata repository and OpenAPI convention. Breaking changes/data resets remain possible. [Official status](https://modelcontextprotocol.io/registry/about), [schema example](https://modelcontextprotocol.io/registry/quickstart#step-4-create-serverjson). |

---

## 2. Material protocol findings

### 2.1 MCP 2026-07-28

The current [MCP specification](https://modelcontextprotocol.io/specification/2026-07-28) describes:

> “Stateless, self-contained requests” and “Per-request capability negotiation.”

Important changes from 2025-11-25 are enumerated in the [official changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog):

- Core `initialize` / `notifications/initialized` handshake removed.
- Protocol sessions and `Mcp-Session-Id` removed.
- Every request carries protocol version and client capabilities in `_meta`.
- `server/discover` advertises supported versions, capabilities, and identity.
- `subscriptions/listen` handles opted-in long-lived change notifications.
- Tasks moved from core into an extension.
- Results now have `resultType`; older results without it are treated as `"complete"`.
- HTTP+SSE is Deprecated; Streamable HTTP is the current HTTP binding.
- Roots, Sampling, and Logging are also Deprecated, though still present during their deprecation windows.

The [versioning specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) calls 2026-07-28-and-later implementations **Modern**, earlier handshake-based versions **Legacy**, and implementations supporting both **Dual-era**.

**Design impact:** do not put the legacy MCP session lifecycle into UI Studio’s canonical model. If backward compatibility is required, isolate it in a dual-era adapter.

### 2.2 Tool annotations are hints, not trust signals

The current [`ToolAnnotations`](https://modelcontextprotocol.io/specification/2026-07-28/schema#toolannotations) defaults are:

| Annotation | Default | Meaning |
|---|---:|---|
| `readOnlyHint` | `false` | Whether the tool does not modify its environment |
| `destructiveHint` | `true` | Whether a non-read-only tool may perform destructive updates |
| `idempotentHint` | `false` | Whether repeating identical arguments has no additional effect |
| `openWorldHint` | `true` | Whether the tool may interact with open external entities |

MCP explicitly requires clients to treat annotations as **untrusted unless obtained from a trusted server** ([Tools § Tool data types](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#data-types)). They are useful for presentation and retry policy, not authorization.

### 2.3 `outputSchema` and `structuredContent`

Under the current [Tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#structured-content):

- `structuredContent` can be **any JSON value**, not just an object.
- If `outputSchema` exists, the server **MUST** return conforming structured results.
- Clients **SHOULD** validate those results.
- Structured results **SHOULD** also have serialized JSON in a text content block for backward compatibility.
- `structuredContent` is server-produced tool data, unrelated to schema-constrained LLM generation.

MCP defaults schemas without `$schema` to **JSON Schema 2020-12**, requires support for that dialect, and permits explicitly declared additional dialects. Its [JSON Schema usage rules](https://modelcontextprotocol.io/specification/2026-07-28/basic/index#json-schema-usage) also require:

- No automatic network dereferencing of `$ref`.
- Any opt-in network resolution to be disabled by default and guarded with allowlists, address restrictions, timeouts, size limits, and logging.
- Unresolved external references should be rejected rather than treated as permissive.
- Bounds against expensive schema composition/validation.

### 2.4 MCP Apps and capability negotiation

The stable [MCP Apps 2026-01-26 specification](https://raw.githubusercontent.com/modelcontextprotocol/ext-apps/main/specification/2026-01-26/apps.mdx) defines:

- Extension identifier: **`io.modelcontextprotocol/ui`**
- Predeclared **`ui://`** resources
- HTML MIME type: **`text/html;profile=mcp-app`**
- Tool linkage through **`_meta.ui.resourceUri`**
- JSON-RPC 2.0 over `postMessage`
- Sandboxed rendering, auditable UI↔host messages, CSP and Permissions Policy metadata
- Meaningful text content even when UI is available

With current MCP, clients advertise extension support in each request’s `clientCapabilities.extensions`; servers advertise it through `server/discover`. Legacy revisions used the core `initialize` handshake. See [Extensions § Negotiation](https://modelcontextprotocol.io/extensions/overview#negotiation).

The separate **`ui/initialize` handshake between an App view and its host remains part of MCP Apps**. It must not be confused with the removed core-MCP `initialize` handshake.

MCP Apps supports an app↔host capability exchange covering server tools/resources, opening links, display modes, sandbox permissions, and approved CSP domains. Tool visibility can distinguish `"model"` and `"app"`, but that is an exposure/routing mechanism—not proof that a call is safe.

### 2.5 MCP authorization and security

Current [MCP authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) is optional, but HTTP implementations that support it should follow the profile:

- MCP server acts as an OAuth resource server.
- Protected Resource Metadata **RFC 9728** is required for authorization-server discovery.
- Resource Indicators **RFC 8707** are required in authorization and token requests.
- Access tokens must be audience-validated for the MCP server and sent in the Authorization header, never URI query strings.
- Token passthrough is prohibited.
- STDIO should use environment credentials instead of this HTTP flow.
- Dynamic Client Registration is Deprecated in favor of Client ID Metadata Documents, though retained for compatibility.

**Fast-moving dependencies:** the profile references **OAuth 2.1 draft-ietf-oauth-v2-1-13** and **OAuth Client ID Metadata Documents draft-00**. These are drafts, not finalized OAuth standards.

The [security best-practices guide](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) additionally covers per-client consent for proxies, exact redirect matching, state validation, token-passthrough risks, SSRF during metadata discovery, HTTPS, redirect validation, private/link-local address blocking, and DNS-rebinding concerns.

### 2.6 AG-UI 1.0

[AG-UI 1.0](https://docs.ag-ui.com/spec/1.0) defines:

> “One request in, one ordered stream of typed events out.”

It covers messages, tool calls, reasoning, state, activity, progress, lifecycle, subagents, and custom/raw material. Its scope explicitly says it **does not specify how a UI should render anything**.

Transport rules in [AG-UI § Transports](https://docs.ag-ui.com/spec/1.0/basic/transports):

- HTTP + SSE is required for implementations that speak HTTP.
- HTTP + Protobuf is optional.
- Custom transports are allowed if they preserve ordered, complete delivery, run-input delivery, termination distinguishable from truncation, and rejected-input errors.
- Authentication and authorization belong to the binding/application, not AG-UI itself.

Versioning is in-band through `RunAgentInput.protocolVersion` and `RUN_STARTED.protocolVersion`. The [processing model](https://docs.ag-ui.com/spec/1.0/basic/processing) states:

> “Unrecognised material is not an error. A malformed known value is.”

Unknown events/properties/union members survive to the enforcement stage, then are dropped or stripped with warnings before application code. Deliberately open objects remain open. Known malformed values are fatal and must not be silently repaired.

For tool calls, [AG-UI § Tool Calls](https://docs.ag-ui.com/spec/1.0/events/tool-calls) requires waiting until `TOOL_CALL_END` before acting on streamed arguments. Closing establishes completeness, **not validity**.

AG-UI tool results have text or multimodal content parts, not a general structured-JSON part. Therefore, do not assume a native AG-UI “generative UI JSON” event; A2UI or an explicitly specified passthrough/custom binding is a separate concern.

### 2.7 A2UI 1.0

[A2UI 1.0](https://a2ui.org/specification/v1.0-a2ui/) is a streaming, transport-independent UI protocol with:

- Declarative surfaces and component trees
- A separate reactive data model
- Versioned catalogs of components and functions
- Agent→renderer messages for surface creation/update/deletion, data updates, and function interaction
- Renderer→agent actions, errors, and function messages
- `version: "1.0"` on wire envelopes
- Media type **`application/a2ui+json`**

Its [transport contract](https://a2ui.org/specification/v1.0-a2ui/#transport-decoupling) requires reliable ordered delivery, message framing, and metadata support; bidirectional communication is optional but needed for interactive return messages.

A2UI is not inherently HTML. It can render through native host components. The catalog constrains what an agent may generate, and functions are named catalog functions rather than arbitrary transmitted code. Nevertheless, its function calls remain security-sensitive: `allowedCallers` and `requiresUserActivation` are enforced at runtime.

The [A2UI MCP binding](https://a2ui.org/specification/v1.0-mcp-extension-specification/) uses `org.a2ui/ui`, `a2ui://`, and `application/a2ui+json`. It may coexist with MCP Apps. If a tool advertises both, a dual-capable host must render **at most one** representation. UI Studio should define its own deterministic preference rather than inherit another project’s preference blindly.

### 2.8 Agent Skills and progressive disclosure

The [Agent Skills specification](https://agentskills.io/specification) requires a directory containing `SKILL.md`, YAML frontmatter, and Markdown instructions. Required metadata includes:

- `name`: maximum 64 characters
- `description`: maximum 1024 characters, covering what the skill does and when to use it

`allowed-tools` is explicitly **Experimental** and support varies.

Progressive disclosure has three stages:

1. **Discovery:** name and description loaded at startup.
2. **Activation:** full `SKILL.md` loaded when selected.
3. **Execution:** references, assets, and scripts loaded only as needed.

The body is recommended to remain below 5,000 tokens and the file below 500 lines. The [client implementation guide](https://agentskills.io/client-implementation/adding-skills-support#the-core-principle-progressive-disclosure) describes the same tiers. Its `.agents/skills/` locations are a widely adopted **convention**, not mandated by the format specification.

[Skills over MCP](https://modelcontextprotocol.io/extensions/skills/overview) adds manifest digests, origin-sensitive identity, and stronger trust rules:

- Skill identity is originating server identity plus URI, not display name.
- Supporting files must not be fetched ahead of need.
- Manifest-backed files require byte-size and SHA-256 verification.
- Approval binds to the complete URI/digest manifest; changes require renewed approval.
- Reading `SKILL.md` does not itself activate the skill.
- Skill content is untrusted; execution and permission grants require explicit per-skill approval.

---

# 3. Normative design constraints for UI Studio

The following **MUST/SHOULD statements are recommended UI Studio project requirements**, derived from the sources above. They are not all verbatim requirements of any single upstream protocol.

## A. Canonical schema and versioning

1. **UI Studio MUST maintain its own canonical semantic envelope**, independent of MCP, AG-UI, A2UI, transport, framework, and rendering technology. It should represent surfaces, components, data, actions, capabilities, origins, approvals, and provenance without copying every vendor-specific field.

2. **Every canonical schema and payload MUST have an explicit schema identity and protocol version.** Use JSON Schema 2020-12 with stable `$id` and `$schema` identifiers. Do not infer a version from SDK package versions.

3. **Version numbers MUST be semantic at the wire-contract level:**
   - **Major:** breaking changes—removed/renamed fields, changed types or semantics, newly required fields.
   - **Minor:** backward-compatible additions—new optional fields, new extension points, or safely ignorable component variants.
   - **Patch:** clarification or non-semantic corrections only.

4. **The canonical core MUST be closed; extensibility MUST occur in designated, namespaced extension containers.** Follow A2UI 1.0’s strict-core plus `metadata.extensions` model rather than allowing arbitrary properties everywhere. Unknown extension keys should be ignored without error; reserved prefixes must not be appropriated.

5. **Adapters MUST preserve the canonical meaning, not merely translate field names.** A downgrade must not invent values, change outcomes, reorder events, or silently discard meaningful content. Lossy conversion requires a diagnostic naming what was lost and why, following [AG-UI versioning](https://docs.ag-ui.com/spec/1.0/basic/versioning#downgrading).

6. **A text representation MUST remain available** for hosts without the selected UI extension and for accessible fallback. MCP Apps explicitly expects meaningful text content; MCP structured output also recommends a text serialization.

## B. Unknown fields and forward compatibility

1. **Unknown extensions and malformed known values MUST be handled differently.**
   - Unknown namespaced extension: ignore safely, optionally warn, never execute.
   - Unknown event/component type: do not render or execute it; preserve the run where safe and expose an accessible fallback plus diagnostic.
   - Malformed known field: reject the affected message or run according to contract; never coerce it into a different type or silently repair it.

2. **Unsupported major versions MUST be rejected before rendering or execution.** A newer minor within a supported major may be processed using known fields only when the contract guarantees additive compatibility.

3. **Unknown material MUST NOT cross into application execution as though it were understood.** If retained for logging or middleware, it must remain marked unrecognised and excluded from tool calls, function evaluation, navigation, and rendering.

4. **Schema references MUST resolve from a trusted local/catalog bundle by default.** Network `$ref` retrieval must be off by default, consistent with MCP. Apply depth, subschema-count, expression, payload-size, and validation-time limits.

5. **Do not confuse unknown JSON Schema keywords with unknown payload fields.** JSON Schema 2020-12 says unknown **schema keywords** should be treated as annotations ([Core §4.3.1](https://json-schema.org/draft/2020-12/json-schema-core#section-4.3.1)); that rule does not authorize arbitrary unknown UI fields or executable behavior.

## C. Secure rendering of untrusted UI

1. **The default generative-UI lane SHOULD be declarative and catalog-constrained.** Agents select among host-approved components and functions; they do not supply arbitrary JavaScript, CSS, HTML, URLs, or shell fragments. A2UI’s catalog model is the clearest current official example.

2. **Raw HTML MUST be a separate, explicitly enabled trust lane.** For MCP Apps-compatible HTML:
   - Use the specified sandboxed iframe model.
   - For web hosts, retain the host→sandbox-proxy→view separation and distinct host/sandbox origins.
   - Render only negotiated MIME types and expected `ui://` resources.
   - Validate and log all UI↔host JSON-RPC messages.
   - Permit only the tools/resources exposed to that App and server connection.

3. **CSP MUST be default-deny and host-enforced.**
   - Block undeclared network/resource/frame origins.
   - Use `object-src 'none'`.
   - Default nested frames to none and tightly constrain base URIs.
   - Treat resource-declared domains as requests, not entitlements; intersect them with host and enterprise policy.
   - Do not treat CSP as a substitute for sanitization and validation. [CSP3 §1](https://www.w3.org/TR/CSP3/#intro) explicitly calls CSP defense-in-depth.

4. **Permissions Policy MUST be least-privilege.** Camera, microphone, geolocation, clipboard, fullscreen, popups, navigation, and similar capabilities require explicit host policy and, where consequential, user approval. A server’s `_meta.ui.permissions` declaration is only a request.

5. **`postMessage` receivers MUST validate:**
   - Exact expected `origin`
   - Expected `source`/frame and negotiated lifecycle state
   - Message schema, method, request/notification shape, and correlation ID
   - Payload size, rate, and current permission state

   Do not use wildcard `targetOrigin` for confidential information. WHATWG specifically instructs authors to check origin and data format and warns about wildcard disclosure and message-driven denial of service ([HTML §9.3.2.1](https://html.spec.whatwg.org/multipage/web-messaging.html#authors)).

6. **Secrets and host credentials MUST NOT enter untrusted UI.** The host mediates approved operations; the UI does not receive bearer tokens, ambient cookies, unrestricted filesystem access, or a general cross-server RPC channel.

7. **Rendered text and Markdown MUST remain data.** Sanitize generated markup, do not render streamed model text as executable markup, and validate URLs/schemes. Sandboxing does not prevent phishing, misleading UI, excessive CPU/memory use, or malicious content inside the allowed UI boundary.

## D. User approval and tool execution

1. **Model output, tool arguments, tool results, skill instructions, and UI actions MUST be treated as untrusted.** Validate them at every trust boundary.

2. **No tool call may execute from partial streamed arguments.** Wait for the protocol-defined completion point, parse the complete arguments, validate against the advertised schema, and then apply approval policy. This directly follows AG-UI’s `TOOL_CALL_END` rule.

3. **Approval MUST be bound to the exact operation**, including:
   - User and host context
   - Originating server identity
   - Tool/function identity and version or descriptor digest
   - Complete normalized arguments
   - Data recipients and external origins
   - Requested scopes and side-effect class

   Changed arguments, manifests, tool definitions, or destinations require renewed approval.

4. **Annotations MUST NOT suppress approval.** `readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`, A2UI `allowedCallers`, and Agent Skills `allowed-tools` are declarations, not independent proof of safety or user consent.

5. **UI-initiated actions MUST pass through the same policy engine as model-initiated calls.** App visibility, a button click, or `requiresUserActivation` does not itself authorize side effects. Clearly show when an action was user-approved; never label an unapproved operation as approved.

6. **Retries MUST be effect-aware.** A lost response does not prove the tool did not run. Automatic retry should require trusted idempotency semantics or a server-supported reconciliation mechanism; otherwise surface uncertainty rather than repeat possible side effects.

7. **HTTP authorization MUST follow the negotiated MCP profile.** Use audience-bound tokens, least-privilege scopes, Protected Resource Metadata, Resource Indicators, and token-passthrough prohibitions. Keep legacy/draft authentication behavior behind a versioned adapter.

8. **Approval and execution MUST be auditable**, including who approved, exact payload, origin, policy decision, result/truncation status, and any retries or downgrades.

## E. Progressive disclosure across tools, MCP, and skills

1. **Discovery SHOULD expose only the metadata needed for selection:** origin, identity, name, description, capability declarations, trust/provenance state, and relevant schema summaries.

2. **Detailed instructions SHOULD load only after selection and required approval.** A skill’s full body must not be injected merely because it was listed or read as a resource.

3. **References, scripts, assets, and large catalogs SHOULD load on demand.** Skills-over-MCP manifests must be verified before use; changed files revoke prior approval.

4. **Do not conflate prefetching with activation.**
   - MCP Apps permits UI template prefetch for performance/review.
   - Skills over MCP explicitly forbids retrieving skill files ahead of need.
   - Prefetching a resource never authorizes execution or model-context injection.

5. **Caches MUST preserve origin and content identity.** Key tools and skills by server identity plus URI/name and descriptor/manifest digest, not display name alone. Honor MCP cache metadata without treating it as integrity evidence.

6. **`allowed-tools` MUST NOT be treated as portable approval semantics** because Agent Skills marks it experimental. UI Studio must map it into its own explicit approval policy or ignore it.

## F. Transport independence and degradation

1. **Canonical semantics MUST NOT depend on HTTP, SSE, stdio, WebSockets, postMessage, or an in-process call.** Bindings may differ; ordering, validation, approval, and failure meaning must not.

2. **Every streaming binding MUST define:**
   - Ordered, complete delivery
   - Message framing
   - Run/surface/tool correlation IDs
   - Clean termination versus truncation
   - Cancellation
   - Authentication context
   - Version/capability metadata

3. **Truncation MUST NOT be reported as success.** Do not synthesize a completed run, final tool result, or successful surface update when a terminal message was not received. AG-UI makes this explicit in [Transports § Truncation](https://docs.ag-ui.com/spec/1.0/basic/transports#truncation).

4. **MCP’s modern stateless model MUST be preserved.** Cross-call state belongs in explicit authorized handles, not implicit process/session identity. Legacy MCP initialization belongs only in a compatibility binding.

5. **Capability absence MUST produce a defined fallback or explicit error**, never accidental execution. Current MCP requires fallback to core behavior or rejection when an extension is unavailable ([Versioning § Extension Negotiation](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning#extension-negotiation)).

6. **Render at most one representation of a result.** Deterministically select among canonical/native, A2UI, MCP Apps HTML, and text based on negotiated capabilities and policy; do not render parallel A2UI and HTML representations of the same result.

## G. Accessibility of generated interfaces

1. **The target MUST be WCAG 2.2 Level AA**, not merely ARIA attribute presence. Relevant criteria include:
   - [1.1.1 Non-text Content](https://www.w3.org/TR/WCAG22/#non-text-content)
   - [1.3.1 Info and Relationships](https://www.w3.org/TR/WCAG22/#info-and-relationships)
   - [1.4.3 Contrast](https://www.w3.org/TR/WCAG22/#contrast-minimum), [1.4.10 Reflow](https://www.w3.org/TR/WCAG22/#reflow), and [1.4.11 Non-text Contrast](https://www.w3.org/TR/WCAG22/#non-text-contrast)
   - [2.1.1 Keyboard](https://www.w3.org/TR/WCAG22/#keyboard)
   - [2.4.3 Focus Order](https://www.w3.org/TR/WCAG22/#focus-order), [2.4.7 Focus Visible](https://www.w3.org/TR/WCAG22/#focus-visible), and [2.4.11 Focus Not Obscured](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum)
   - [2.5.7 Dragging Movements](https://www.w3.org/TR/WCAG22/#dragging-movements) and [2.5.8 Target Size Minimum](https://www.w3.org/TR/WCAG22/#target-size-minimum)
   - [3.2.2 On Input](https://www.w3.org/TR/WCAG22/#on-input)
   - [3.3.1–3.3.4 input assistance and error prevention](https://www.w3.org/TR/WCAG22/#input-assistance)
   - [4.1.2 Name, Role, Value](https://www.w3.org/TR/WCAG22/#name-role-value) and [4.1.3 Status Messages](https://www.w3.org/TR/WCAG22/#status-messages)

2. **Native semantic controls MUST be preferred.** ARIA roles do not supply keyboard behavior. APG’s [“A role is a promise”](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/#principle-1-a-role-is-a-promise) means generated buttons, dialogs, tabs, menus, grids, and composites must implement the expected interaction and focus model.

3. **Dynamic generation MUST preserve a logical DOM and focus order.** Streaming insertion, deletion, validation, and surface replacement must not lose focus, obscure it, unexpectedly change context, or cause uncontrolled live-region announcements.

4. **Generated forms MUST include programmatic labels/instructions, accessible error identification, and confirmation appropriate to consequential actions.** Color, position, iconography, or drag gestures must not be the only way to understand or operate a control.

5. **A2UI accessibility attributes are necessary but insufficient.** Its `@accessibility` mapping and inferred semantics help, but every custom catalog and renderer still needs WCAG evaluation.

6. **Accessibility MUST be tested with humans and assistive technology.** APG explicitly says browser/assistive-technology interoperability testing is essential; generated-schema validation alone cannot demonstrate WCAG conformance.

## H. CLI, in-app, and agent installation parity / supply chain

1. **All installation frontends MUST resolve the same canonical artifact and policy inputs:** exact version, digest, origin, manifest, configuration schema, capabilities, requested permissions, provenance, and approval requirements.

2. **Parity MUST include security decisions, not just package contents.** The CLI must not silently auto-approve scripts, tools, external domains, or skill activation that the in-app UI would present for review—and vice versa.

3. **Publishing SHOULD use npm trusted publishing/OIDC rather than long-lived tokens where supported.** npm’s [trusted publishing guidance](https://docs.npmjs.com/trusted-publishers/) says trusted publishing automatically creates provenance for eligible GitHub Actions and GitLab CI/CD public-repository/public-package publishes; CircleCI trusted publishing currently does not generate provenance.

4. **Provenance MUST be interpreted correctly.** npm states that provenance links a package to source/build instructions and publish attestation but **“does not guarantee the package has no malicious code”** ([Provenance limitations](https://docs.npmjs.com/generating-provenance-statements/#provenance-limitations)). Use it as evidence for review, not a safety certificate.

5. **Installs MUST be reproducible and verified.**
   - Commit and review `package-lock.json`.
   - Use `npm ci` for clean, frozen installs; it errors when package and lock disagree and does not rewrite either ([npm v12 `npm ci`](https://docs.npmjs.com/cli/v12/commands/npm-ci/)).
   - Verify registry signatures and available attestations with `npm audit signatures` after installation ([official verification guidance](https://docs.npmjs.com/viewing-package-provenance/#verifying-provenance-attestations)).
   - Record missing provenance as a policy decision, not as proof of malice or safety.

6. **Install-time scripts MUST be reviewed and explicitly allowed.** npm v12 supports `allow-scripts` and `strict-allow-scripts`; unreviewed script execution should fail in high-trust installation paths. `--ignore-scripts` remains available, but explicitly invoked package commands still require separate review.

7. **MCP Registry presence MUST NOT imply safety.**
   - It hosts metadata, not package artifacts.
   - It authenticates namespaces, not all remote URLs; the quickstart explicitly says registry authentication does not verify control of a remote-only server URL.
   - Security scanning is delegated to package registries and downstream aggregators.
   - Host applications are expected primarily to consume downstream registries/aggregators, not the official registry directly.
   - Preview status means version and reset tolerance must be explicit.

8. **Remote and local authentication may differ without violating parity.** HTTP can use the MCP OAuth profile; STDIO uses environment credentials. The user-visible permissions, scopes, approval meaning, and audit record should nevertheless be equivalent.

---

## 4. Explicit uncertainty and fast-moving flags

- **Do not target MCP’s unversioned `/specification/draft` accidentally.** The dated current core at the cutoff is **2026-07-28**.
- **MCP Apps’ stable 2026-01-26 document contains legacy core-`initialize` examples.** Use current 2026-07-28 extension negotiation for core MCP, while retaining the distinct App-view `ui/initialize`.
- **Skills over MCP is Beta.** Its manifest, security, and directory-reading behavior may change before stabilization.
- **AG-UI 1.1 is a working draft and explicitly has no SDK implementation.** Current production claims should refer to 1.0.
- **A2UI 1.0 was last updated 2026-12-15**, very close to this research cutoff. Binding and SDK support should be rechecked before freezing interoperability claims.
- **Agent Skills has no official format version/date on its specification page.** Version it by content digest inside UI Studio rather than assigning an unsupported “1.0.”
- **CSP Level 3 and Permissions Policy remain Working Drafts.** Browser behavior and support must be tested rather than inferred solely from draft text.
- **OAuth 2.1 and Client ID Metadata Documents are referenced as drafts by current MCP.** Do not describe them as finalized standards.
- **MCP Registry is preview**, and its current `server.json` schema example is dated 2025-12-11.
- **Extension host support is not guaranteed by specification stability.** The official [extension support matrix](https://modelcontextprotocol.io/extensions/client-matrix) is community-maintained and contains partial/blank entries; perform capability negotiation and interoperability tests.

---

## 5. Decision checklist for discussion

- [ ] **MCP baseline:** current-only 2026-07-28, or dual-era support including 2025-11-25?
- [ ] **Rendering policy:** declarative A2UI/native first, MCP Apps HTML first, or both—and which deterministic precedence?
- [ ] **Extension policy:** Stable-only by default, or explicitly allow Beta Skills over MCP and vendor `org.a2ui/ui`?
- [ ] **Canonical compatibility:** exact major/minor rules, extension namespace, unknown-component fallback, and loss-warning policy?
- [ ] **Approval policy:** which operations always require per-call consent, and what narrowly scoped persisted approvals are acceptable?
- [ ] **Web security policy:** allowed origins, CSP ceilings, Permissions Policy defaults, external navigation, and resource limits?
- [ ] **AG-UI scope:** HTTP+SSE only, optional Protobuf, and which custom bindings are actually required?
- [ ] **Accessibility acceptance:** WCAG 2.2 AA checklist plus which keyboard, screen-reader, browser, zoom, and reflow test matrix?
- [ ] **Supply-chain policy:** when provenance is required versus warned, script allowlisting, signature verification, and acceptable registry/aggregator sources?
- [ ] **Install parity acceptance:** what identical manifest, digest, permissions, approval, and audit evidence must CLI, in-app, and agent installs produce?