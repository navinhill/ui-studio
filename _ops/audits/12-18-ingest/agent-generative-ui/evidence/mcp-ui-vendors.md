Agent is idle (waiting for messages). agent_id: 4db1e4ec-0551-4912-8dc4-d5734cfa413d, agent_type: research, status: idle, description: Audit MCP UI protocols, elapsed: 662s, total_turns: 1

[Turn 0]
# Pre-implementation UI Studio integration audit

**Audit date:** 2026-12-28  
**Labels:** **[V]** verified from pinned source or current official documentation; **[I]** inference/recommendation; **[U]** unresolved or not established by this audit. No files were edited and no implementation was produced.

## Executive summary

- **[V] MCP-UI and MCP Apps are related but not identical.** MCP-UI is a community SDK/project whose patterns informed MCP Apps. MCP Apps is the official, optional, Stable MCP extension `io.modelcontextprotocol/ui`, standardized through SEP-1865. The official documentation offers both `@mcp-ui/client` and ext-apps `AppBridge` as host-integration options; it does not make MCP-UI itself the standard. [MCP Apps overview](https://modelcontextprotocol.io/extensions/apps/overview), [SEP-1865](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp), [MCP-UI background](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/docs/src/about.md#L3-L22).
- **[V] Stable MCP Apps supports raw HTML resources, not three equivalent rendering modes.** Its standard resource MIME is `text/html;profile=mcp-app`. Top-level `externalUrl` is explicitly deferred; Remote DOM is historical MCP-UI prior art, not an MCP Apps content type. [Stable spec, resource requirements](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L265-L287), [deferred rendering types](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L1562-L1629).
- **[V] The pinned repositories are current upstream `main` heads at audit time.** The exact MCP-UI commit is a July 8, 2026 CJS packaging fix; ext-apps is a December 20, 2026 example-server CSP fix. Both SHAs also exist in their respective upstreams. [MCP-UI commit](https://github.com/jamesnavinhill/mcp-ui/commit/2b10490910943640deeb2d9012ad417d4c0e9025), [ext-apps commit](https://github.com/jamesnavinhill/ext-apps/commit/28501ce9f6db6f3adf170915ebdbb2dac6915da3).
- **[V] There are three version axes to preserve:** current core MCP **2026-07-28**, Stable Apps/UI-channel revision **2026-01-26**, and an Apps **Draft** with additional features. They must not be collapsed into one `protocolVersion`. [Current core versioning](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning), [Apps version constant](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/spec.types.ts#L23-L39), [Stable Apps spec](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L1-L14), [Draft Apps spec](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L1-L13).
- **[V] MCP-UI’s pinned source and documentation materially diverge.** Documentation describes `UIResourceRenderer`, Remote DOM, and injected MCP Apps/OpenAI adapters, but the pinned TypeScript client exports only `AppRenderer`/`AppFrame`, and `CreateUIResourceOptions` has no `adapters` field. [Actual client exports](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/index.ts#L1-L37), [actual server options](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/src/types.ts#L29-L60), [adapter documentation](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/docs/src/guide/mcp-apps.md#L1-L19).
- **[V] Do not delegate UI Studio’s security policy to either SDK.** MCP-UI drops resource CSP/permission metadata during automatic HTML fetching, and ext-apps’ automatic `AppBridge` forwarding does not itself check `_meta.ui.visibility` in the reviewed path. [MCP-UI HTML-only reader](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/utils/app-host-utils.ts#L123-L150), [AppBridge automatic forwarding](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/app-bridge.ts#L2403-L2450), [normative visibility rules](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L395-L402).
- **[I] Recommended direction:** define a UI-Studio-owned, framework-neutral canonical contract with a **Stable MCP Apps profile**, separately negotiated Draft features, and explicit legacy MCP-UI/OpenAI adapters. Use upstream SDKs behind adapters rather than copying their React host stacks or example sandboxes.

---

## 1. Version and specification baseline

| Layer | Verified baseline |
|---|---|
| MCP-UI fork | `jamesnavinhill/mcp-ui@2b10490910943640deeb2d9012ad417d4c0e9025`; `@mcp-ui/client` 7.1.1, `@mcp-ui/server` 6.1.0, Python 1.0.0, Ruby 0.1.0. [Client package](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/package.json#L1-L24), [server package](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/package.json#L1-L18), [Python package](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/python/server/pyproject.toml#L1-L20), [Ruby version](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/ruby/lib/mcp_ui_server/version.rb#L1-L5). |
| ext-apps fork | `jamesnavinhill/ext-apps@28501ce9f6db6f3adf170915ebdbb2dac6915da3`; `@modelcontextprotocol/ext-apps` 2.2.0, Node 20+. [Package and exports](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/package.json#L1-L42). |
| Current core MCP | Live `latest` resolves to **2026-07-28**. It uses per-request protocol metadata and `server/discover`; legacy 2025-11-25-and-earlier implementations use `initialize`. [Current specification](https://modelcontextprotocol.io/specification/2026-07-28), [versioning and compatibility](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning). |
| Current extension governance | MCP Apps is a **Stable official extension**, opt-in on both sides. Stable extension revisions are immutable and keyed to protocol revisions. [Extensions overview](https://modelcontextprotocol.io/extensions/overview#mcp-apps), [extension lifecycle](https://modelcontextprotocol.io/extensions/overview#extension-lifecycle). |
| Stable Apps | **2026-01-26**, SEP-1865 Stable/Final. [Official current spec](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx), [pinned full-SHA spec](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L1-L50). |
| Draft Apps | Adds app-provided tools, view state, downloads, app-requested teardown, sampling, entrypoints, WebMCP interop, and alternative single-iframe rendering. [Official draft](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/draft/apps.mdx). |
| Current Apps implementation docs | [Apps overview](https://modelcontextprotocol.io/extensions/apps/overview), [build guide](https://modelcontextprotocol.io/extensions/apps/build), [SDK API](https://apps.extensions.modelcontextprotocol.io/api/), [implementation patterns](https://apps.extensions.modelcontextprotocol.io/api/documents/Patterns.html). |

**[V] Current core negotiation differs from the Stable Apps examples.** For core 2026-07-28, clients advertise `io.modelcontextprotocol/ui` in `_meta["io.modelcontextprotocol/clientCapabilities"].extensions` on each request and servers advertise through `server/discover`. Legacy clients use `params.capabilities.extensions` during `initialize`, a field not present in those older published schemas and therefore not required for legacy conformance. [Modern extension negotiation](https://modelcontextprotocol.io/extensions/overview#negotiation), [initialization-based versions](https://modelcontextprotocol.io/extensions/overview#initialization-based-versions).

**[I] UI Studio needs a dual-era core adapter.** The iframe’s `ui/initialize` handshake remains an Apps-channel concern and should not be removed merely because modern core MCP no longer has a core initialization handshake.

---

# 2. `mcp-ui` at `2b104909…`

## 2.1 Purpose, status, governance, and maintenance

**[V] Purpose and status.** MCP-UI pioneered interactive UI over MCP and now presents its packages as MCP Apps implementations. Its root README calls them production-ready; the client-specific README still calls the project an “experimental community playground,” so repository messaging is not uniform. [Root positioning](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/README.md#L31-L51), [client README status](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/README.md#L32-L48).

**[V] Governance.** It is a community project led by Ido Salomon with Liad Yosef, not an MCP governing-body specification. [Project/team](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/docs/src/about.md#L3-L23).

**[V] Maintenance evidence.** The pinned commit’s TypeScript lint/test/build checks passed. Python and Ruby test jobs were skipped by path filtering because the commit changed only the TypeScript client. Its `release_ts_client` job failed, and npm still serves 7.1.1 dated May 9, 2026—before the July CJS fix. [CI workflow/path filters](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/.github/workflows/ci.yml#L1-L56), [failed release check](https://github.com/MCP-UI-Org/mcp-ui/actions/runs/28917134299/job/85786478608), [successful JS check](https://github.com/MCP-UI-Org/mcp-ui/actions/runs/28917134299/job/85786407441), [npm latest metadata](https://registry.npmjs.org/@mcp-ui/client/latest).

**[I] Distribution caution:** do not assume the published `@mcp-ui/client@7.1.1` tarball contains the pinned CJS entry-point fix. Installing the exact Git SHA and installing npm 7.1.1 are not equivalent for this audit.

## 2.2 Architecture and SDK pieces

| Piece | Verified implementation |
|---|---|
| TypeScript server | `createUIResource()` constructs an embedded `{ type: "resource", resource: … }`. It supports `rawHtml` and `externalUrl`, with `text` or base64 `blob`. [UIResource shape and construction](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/src/index.ts#L15-L108). |
| TypeScript client | React `AppRenderer` performs discovery/fetching and constructs ext-apps `AppBridge`; lower-level `AppFrame` manages iframe setup, sandbox HTML delivery, initialization, sizing, input, and result. `AppBridge` and `PostMessageTransport` are re-exported dependencies, not independently implemented protocols. [Exports](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/index.ts#L12-L37), [renderer architecture](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppRenderer.tsx#L338-L422). |
| Python server | Pydantic-based resource factory plus legacy UI-action result helpers. External URLs remain URL strings rather than being fetched. [Python core](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/python/server/src/mcp_ui_server/core.py#L75-L145). |
| Ruby server | Hash-producing resource factory supporting only `:raw_html` and `:external_url` in implementation. [Ruby implementation](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/ruby/lib/mcp_ui_server.rb#L1-L100). |
| Host sandbox | Caller supplies a sandbox proxy URL. `AppFrame` passes CSP in a query parameter and again in `sandbox-resource-ready`; a cooperating server is expected to turn the query value into an HTTP CSP header. [Sandbox configuration](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppFrame.tsx#L16-L64). |
| Server registration | MCP-UI relies on ext-apps `registerAppTool`/`registerAppResource` for the standard predeclared tool/resource pattern rather than implementing those helpers itself. [Documented integration](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/README.md#L55-L85). |

## 2.3 UIResource, tool metadata, MIME, and discovery

**[V] Wire form.** The TypeScript resource contains `uri: ui://…`, `mimeType: "text/html;profile=mcp-app"`, and exactly one of `text` or `blob`. Optional resource and embedded-resource properties are supported. [Resource types](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/src/types.ts#L7-L48).

**[V] Two delivery patterns must be distinguished:**

1. **MCP Apps:** a predeclared resource is registered with the MCP server and the tool references it through `_meta.ui.resourceUri`; the host uses `resources/read`.
2. **Legacy MCP-UI:** the embedded `UIResource` is included in the tool result’s `content[]`.

Returning only the embedded resource does not satisfy Stable MCP Apps’ predeclared tool-discovery pattern. [MCP-UI dual-delivery documentation](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/docs/src/guide/mcp-apps.md#L155-L182), [Stable predeclared-resource rationale](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L1584-L1598).

**[V] Discovery implementation.** `getToolUiResourceUri()` paginates `tools/list`, delegates nested/legacy metadata interpretation to ext-apps, and rejects non-`ui://` URIs. `readToolUiResourceHtml()` requires exactly one content item and the exact MCP Apps MIME. [Discovery and reading](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/utils/app-host-utils.ts#L95-L150).

**[V] Client capability constant.** MCP-UI advertises extension `io.modelcontextprotocol/ui` with `mimeTypes: ["text/html;profile=mcp-app"]` through its legacy `ClientCapabilitiesWithExtensions` wrapper. [Capability constants](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/capabilities.ts#L12-L34). A separate adapter is required for current per-request core metadata.

**[V] MCP-UI-specific metadata.** `preferred-frame-size` and `initial-render-data` are prefixed as `mcpui.dev/ui-*`; these are not Stable MCP Apps fields. [Metadata types](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/src/types.ts#L50-L60), [metadata merging](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/src/utils.ts#L183-L204).

## 2.4 Rendering modes: actual versus documentary

| Mode | Assessment |
|---|---|
| Raw HTML | **[V] Supported and standard-aligned.** `rawHtml` uses the MCP Apps MIME and text/blob encoding. |
| External URL, TypeScript | **[V] MCP-UI-specific adapter behavior.** The server fetches the URL, injects `<base>`, and adds the origin to `_meta.csp.baseUriDomains`; the result is HTML rather than a URL-mode resource. [Fetch and metadata behavior](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/src/index.ts#L42-L76). |
| External URL, Python/Ruby | **[V] Cross-language inconsistency.** They store the URL string directly while assigning `text/html;profile=mcp-app`, so the payload is not a valid HTML5 document as Stable Apps requires. [Python behavior](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/python/server/src/mcp_ui_server/core.py#L101-L130), [Ruby behavior](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/ruby/lib/mcp_ui_server.rb#L70-L100). |
| `text/uri-list` | **[V] Documentary legacy only in this revision.** An example uses it with a `UIResourceRenderer` that the pinned client does not export. Stable Apps mentions `text/uri-list` only as a deferred possibility. [Example](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/examples/external-url-demo/src/App.tsx#L1-L45), [Stable deferral](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L1562-L1569). |
| Remote DOM | **[V] Not implemented in the pinned TypeScript/Python/Ruby source reviewed.** It remains in changelogs and stale READMEs. Ruby documentation mentions `application/vnd.mcp-ui.remote-dom; framework=%s`, but the actual Ruby module defines no such constant or content mode. [Ruby documentary constants](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/ruby/README.md#L140-L162), [actual Ruby constants](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/ruby/lib/mcp_ui_server.rb#L7-L29). |
| `text/html+skybridge` | **[V] OpenAI Apps SDK compatibility, not MCP Apps.** [MCP-UI’s own distinction](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/docs/src/guide/apps-sdk.md#L1-L15). |

## 2.5 Lifecycle, tool calls, context, streaming, size, and teardown

**[V] Supported host integration surface:**

- `toolInput`, `toolResult`, `toolInputPartial`, boolean `toolCancelled`, `hostContext`, `hostInfo`, and `hostCapabilities` props.
- Handlers for open-link, chat message, logging, size, errors, `tools/call`, resource list/read/templates, prompts list, and arbitrary fallback JSON-RPC requests.
- Ref methods for tool/resource/prompt list-changed notifications and graceful teardown. [Props and handle](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppRenderer.tsx#L47-L100), [handler wiring](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppRenderer.tsx#L368-L422).

**[V] Lifecycle ordering.** `AppFrame` waits for the Apps initialized signal before complete input and result. Guest size notifications directly set outer-iframe pixel width/height. [Initialization and size](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppFrame.tsx#L192-L227), [input/result](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppFrame.tsx#L272-L288).

**[V] Streaming is input-only.** There is no partial-tool-result prop or token-level output stream. Partial input, cancellation, and host-context effects are gated only on `appBridge`, not explicitly on `iframeReady`, unlike complete input/result. [Effects](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppRenderer.tsx#L541-L560).

**[V] Teardown is explicit, not automatic on unmount.** The ref invokes `teardownResource({})`; effect cleanup closes the bridge but does not first perform the graceful request/response sequence. [Ref and cleanup](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppRenderer.tsx#L330-L334), [bridge cleanup](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppRenderer.tsx#L437-L446).

**[I] UI Studio should impose its own state machine:** proxy ready → HTML delivered → `ui/initialize` → initialized → zero or more partial inputs → exactly one complete input → result or cancellation → optional context/size updates → explicit teardown with timeout → transport close/iframe removal.

## 2.6 Sandbox, CSP, network, trust, and accessibility

### Verified integration gaps

1. **Resource security metadata is dropped.** The automatic reader returns only a string of HTML; `_meta.ui.csp`, permissions, domain, border, and display-mode metadata are not returned. `AppFrame` sends only caller-provided `sandbox.csp`, with no resource permissions. [HTML-only read](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/utils/app-host-utils.ts#L123-L150), [sandbox message](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppFrame.tsx#L250-L270).
2. **`SandboxConfig.permissions` is unused in the reviewed `AppFrame` path.** It is declared as an override, but iframe creation hardcodes `allow-scripts allow-same-origin allow-forms`; no `sandbox.permissions` value is passed. [Declaration](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppFrame.tsx#L45-L64), [hardcoded iframe sandbox](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/utils/app-host-utils.ts#L19-L34).
3. **Capabilities can exceed actual handlers.** Default capabilities advertise `openLinks`, while the default handler throws `MethodNotFound` if no callback is supplied. [Default capabilities and handlers](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppRenderer.tsx#L345-L384).
4. **The included proxy script is legacy, not the current Apps handshake.** It listens for `ui-html-content` and announces `ui-proxy-iframe-ready`, whereas `AppFrame` expects Apps `ui/notifications/sandbox-*`. It also relays with `"*"` and has no current CSP-query handling. [Legacy proxy](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/scripts/proxy/index.html#L31-L102).
5. **External URL SSRF controls are incomplete for an agnostic host.** Validation covers the initial URL’s scheme, localhost, and selected private IPv4 literals, with 30-second/10 MiB limits; redirects are followed without source-level revalidation. [Validation and fetch](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/src/utils.ts#L4-L75), [redirect and size handling](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/src/utils.ts#L89-L145).
6. **Base64 HTML decoding uses raw `atob`.** [Blob decoding](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/utils/app-host-utils.ts#L137-L149). **[I]** Since the server UTF-8-encodes blobs, non-ASCII HTML can be corrupted unless bytes are decoded with `TextDecoder`.

### Accessibility

**[V]** No general WCAG, keyboard/focus, ARIA, reduced-motion, or screen-reader contract was found in the pinned MCP-UI SDK/protocol. `openai/widgetAccessible` in the OpenAI guide concerns whether an app may invoke a tool, not end-user accessibility.

**[I]** Accessibility must be a UI Studio conformance requirement for both app HTML and host chrome; it cannot be inferred from sandboxing or MCP metadata.

## 2.7 Dependencies, extension points, and extraction candidates

**[V] Dependency boundary:** the lockfile resolves client ext-apps **1.2.0**, MCP SDK 1.27.1, and Zod 3.25.67; the server separately resolves ext-apps **0.3.1** and MCP SDK 1.25.1. [Client lock entry](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/pnpm-lock.yaml#L331-L341), [server lock entry](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/pnpm-lock.yaml#L386-L393). Therefore, ext-apps 2.2 Draft features cannot be presumed present in MCP-UI’s actual dependency instance.

**[V] Extension point:** `sendExperimentalRequest()` sends arbitrary JSON-RPC to `onFallbackRequest`, with 30-second default timeout and optional abort signal. Convention is `x/<namespace>/<action>`. [Experimental helper](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/src/index.ts#L116-L211), [host fallback](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/client/src/components/AppRenderer.tsx#L411-L422).

| Candidate | Recommendation |
|---|---|
| Raw-HTML `createUIResource` | **[I] Extractable in principle** under Apache-2.0, though keeping a thin upstream dependency is lower maintenance. Separate standard resource creation from external-URL fetching. |
| `AppRenderer`/`AppFrame` | **[I] Adapter-only for UI Studio.** React- and ext-apps-1.x-specific; requires fixes/wrappers for metadata, lifecycle gating, sandbox permissions, capability truthfulness, and teardown. |
| External-URL fetch/base injection | **[I] Adapter-only behind a strict server allowlist and redirect/DNS policy; never a Stable renderer identifier.** |
| Legacy `mcpui.dev/ui-*` metadata and UI actions | **[I] Keep only in a versioned legacy adapter.** |
| Remote DOM / `text/uri-list` / injected adapters | **[U] No current pinned implementation suitable for extraction. Treat documentary examples as migration requirements, not reusable code.** |
| Sandbox proxy | **[I] Do not extract the included legacy script as the production MCP Apps proxy.** |

**[V] License:** Apache-2.0. [License](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/LICENSE#L1-L6).

---

# 3. `ext-apps` at `28501ce9…`

## 3.1 Purpose, governance, status, and maintenance

**[V] Purpose.** Official MCP Apps SDK for three roles: View authors (`App`), host authors (`AppBridge`), and MCP server authors (`registerAppTool`/`registerAppResource`), with optional React hooks. [Package roles](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/README.md#L157-L176).

**[V] Host status.** There is no supported production host implementation in this repository beyond `examples/basic-host`. [Host disclaimer](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/README.md#L170-L176).

**[V] Governance.** It resides in the official `modelcontextprotocol` organization; MCP Apps is Stable under the extension lifecycle. SEP-1865 is Final and historical; current versioned specs are authoritative. [Current extension governance](https://modelcontextprotocol.io/extensions/overview), [SEP status](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp).

**[U]** No `MAINTAINERS.md` is present in the pinned tree, so this audit does not assert a current named maintainer roster beyond the specification’s listed authors and official MCP governance.

**[V] Maintenance evidence.** The pinned commit’s builds, dependency-isolation checks, Git-install tests, and E2E checks passed. [Commit checks](https://github.com/modelcontextprotocol/ext-apps/commit/28501ce9f6db6f3adf170915ebdbb2dac6915da3/checks).

## 3.2 Package architecture and installation

**[V] Exports:**

- `@modelcontextprotocol/ext-apps`: `App`, transport, types, style helpers.
- `/react`: `useApp`, sizing/theme/host-style/view-state hooks.
- `/app-bridge`: host protocol/router and discovery helpers.
- `/server`: registration and capability helpers.
- `/schema.json`: generated schemas.
- `app-with-deps` and `react-with-deps`: dependency-bundled variants. [Export map](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/package.json#L15-L42).

**[V] Requirements:** Node 20+, split MCP SDK 2.x peers, Zod 4.2; React is optional. [Peer dependencies](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/package.json#L108-L140).

**[V] 1.x ↔ 2.x compatibility:** iframe wire messages are byte-identical except documented error differences; TypeScript APIs, SDK classes, handler context, and Zod requirements are breaking. [Migration guide](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/docs/migrate-to-2.md#L1-L60).

## 3.3 Stable UIResource and tool contracts

### Resource declaration/content

**[V] Stable resource:**

```ts
{
  uri: "ui://…",
  name: string,
  description?: string,
  mimeType: string, // declaration SHOULD be text/html;profile=mcp-app
  _meta?: { ui?: UIResourceMeta }
}
```

`resources/read` returns one or more standard resource content items; for an App content item, MIME **MUST** be `text/html;profile=mcp-app`, content **MUST** be valid HTML5, and either `text` or base64 `blob` **MUST** carry the HTML. [Declaration and content](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L55-L113), [content requirements](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L243-L287).

**[V] Resource `_meta.ui`:**

- `csp.connectDomains`: fetch/XHR/WebSocket origins.
- `csp.resourceDomains`: scripts, styles, images, fonts, media.
- `csp.frameDomains`: nested iframe origins.
- `csp.baseUriDomains`: permitted `<base>` origins.
- `permissions`: `camera`, `microphone`, `geolocation`, `clipboardWrite`.
- `domain`: host-specific stable sandbox origin.
- `prefersBorder`: visual-boundary preference.
- **Draft only:** `availableDisplayModes` and `preferredDisplayMode`. [Typed resource metadata](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/spec.types.ts#L649-L789).

**[V] Draft metadata precedence:** content-level `_meta.ui` replaces listing-level `_meta.ui` as a whole; listing metadata is a fallback, not a deep merge. [Draft metadata location](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L280-L313), [basic-host implementation](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/examples/basic-host/src/implementation.ts#L183-L206).

### Tool linkage and progressive disclosure

**[V] Stable tool metadata:**

```ts
_meta: {
  ui: {
    resourceUri?: "ui://…",
    visibility?: Array<"model" | "app"> // default ["model", "app"]
  },
  "ui/resourceUri"?: string // deprecated compatibility form
}
```

Hosts use `resources/read`, may prefetch/cache, and may omit UI-only resources from `resources/list`. App-only tools must be hidden from the agent; model-only tools must be rejected when called by an app. [Discovery and visibility](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L319-L402).

**[V] Draft entrypoints:** `_meta.ui.entrypoints` supports typed `"global"` and `"thread"` entries. A user action in host UI invokes the tool with `{}`; it is not permission for a View/server to trigger launch itself. [Entrypoints](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L450-L547), [entrypoint security](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L2958-L2964).

**[V] Server helpers normalize both metadata forms.** `registerAppTool` writes nested and legacy flat URI keys; `registerAppResource` defaults the standard MIME; `getUiCapability` reads legacy initialization capabilities. [Normalization](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/server/index.ts#L301-L335), [resource registration](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/server/index.ts#L480-L496), [capability helper](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/server/index.ts#L545-L557).

## 3.4 Exact lifecycle and message schemas

The following uses the pinned SDK types for precise payloads, with Stable/Draft status called out. [Base message types](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/spec.types.ts#L150-L317), [initialization and resource types](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/spec.types.ts#L478-L637).

### Stable lifecycle and data flow

| Direction | JSON-RPC method | Payload/result and behavior |
|---|---|---|
| View → Host | `ui/initialize` request | `{ appInfo: Implementation, appCapabilities, protocolVersion }`. Result: `{ protocolVersion, hostInfo, hostCapabilities, hostContext }`. |
| View → Host | `ui/notifications/initialized` | Optional empty params. Host sends no other request/notification before this signal. |
| Host → View | `ui/notifications/tool-input-partial` | `{ arguments?: Record<string, unknown> }`; zero or more “healed” best-effort partial objects before complete input. Not for critical operations. |
| Host → View | `ui/notifications/tool-input` | Same shape; at most once and before tool result. |
| Host → View | `ui/notifications/tool-result` | `params` is standard `CallToolResult`, including `content`, optional `structuredContent`, `_meta`, and `isError`. |
| Host → View | `ui/notifications/tool-cancelled` | `{ reason?: string }` in SDK types; required when execution is cancelled. |
| Host → View | `ui/notifications/host-context-changed` | Partial `HostContext`; View merges changed fields. |
| View → Host | `ui/notifications/size-changed` | `{ width?: number, height?: number }`; SDK permits independent axis updates. |
| View → Host | `ui/open-link` request | `{ url: string }` → result permits `isError?: boolean`; host may deny. |
| View → Host | `ui/message` request | `{ role: "user", content: ContentBlock[] }` → result permits `isError?: boolean`; can trigger conversational follow-up. |
| View → Host | `ui/request-display-mode` request | `{ mode: "inline" \| "fullscreen" \| "pip" }` → `{ mode }`, the actual resulting mode. |
| View → Host | `ui/update-model-context` request | `{ content?: ContentBlock[], structuredContent?: Record<string, unknown> }`; replaces prior View context, does not itself trigger a follow-up, and normally only the latest update reaches the next turn. |
| Host → View | `ui/resource-teardown` request | SDK params `{}` → empty/extensible result. Host should wait before destroying the View. Stable prose also shows a `reason`, a documentation/type discrepancy to tolerate, not blindly emit. |
| Bidirectional | `ping` | Standard health check. |
| View → Host → Server | `tools/call` | Standard MCP tool request/result. Host mediates consent, visibility, and routing. |
| View → Host → Server | `resources/read` | Standard MCP resource request/result. |
| View → Host | `notifications/message` | Standard logging notification; distinct from chat messages and model context. |

Normative lifecycle and streaming requirements: [Stable lifecycle](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L1272-L1389), [Stable notifications](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L1104-L1230), [context-update semantics](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L1040-L1102).

### Sandbox-proxy messages

| Direction | Method | Payload |
|---|---|---|
| Proxy → Host | `ui/notifications/sandbox-proxy-ready` | `{}` |
| Host → Proxy | `ui/notifications/sandbox-resource-ready` | `{ html: string, sandbox?: string, csp?: McpUiResourceCsp, permissions?: McpUiResourcePermissions }` |

Other JSON-RPC messages are relayed; `ui/notifications/sandbox-*` is reserved for proxy control. [Stable proxy requirements](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L470-L487), [typed payloads](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/spec.types.ts#L232-L259).

### Draft additions

| Method | Draft contract |
|---|---|
| `ui/set-view-state` | `{ state: Record<string, unknown> \| null }` → empty result. Whole-state replacement; `null` clears. State returns only in initialization `hostContext.viewState`, never in context-change notifications, model context, sampling, or server traffic. |
| `ui/download-file` | `{ contents: (EmbeddedResource \| ResourceLink)[] }` → `isError?`. Host should confirm, sanitize filename, and may reject size/policy violations. |
| `ui/notifications/request-teardown` | Empty notification from View. Host may ignore; acceptance still requires normal `ui/resource-teardown`. |
| `sampling/createMessage` | Standard MCP sampling types; requires `hostCapabilities.sampling`, and `.sampling.tools` before tool-enabled sampling. |
| `tools/list`, `tools/call`, `notifications/tools/list_changed` | Bidirectional for app-provided tools when `appCapabilities.tools` is declared. App tools disappear at teardown and must not persist across sessions. |
| `resources/list`, `resources/templates/list`, `prompts/list` and corresponding list-changed notifications | Implemented by the SDK as additional proxied MCP conveniences; do not assume every Stable host supports them. |

[Draft requests](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L1244-L1586), [Draft view-state rules](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L1995-L2033), [Draft app-provided tools](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L2035-L2198), [SDK forwarding surface](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/app-bridge.ts#L2403-L2479).

### Streaming limits

**[V]** Stable streaming is **partial tool-input recovery**, not arbitrary token streaming of tool output. Real-time updates use subsequent tool calls, polling, resources, or application-level chunking. Large binary data can be read as resource blobs or paginated through app-only tools. [Official implementation patterns](https://apps.extensions.modelcontextprotocol.io/api/documents/Patterns.html).

**[V]** Draft app tools are bounded by View lifetime; long-lived work should be delegated to the server so the host can continue after iframe teardown. [Long-running app tools](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L2194-L2198).

## 3.5 Host context, capabilities, sizing, theme, and locale

**[V] `HostContext` fields:**

- `toolInfo: { id?: RequestId, tool: Tool }`
- `theme: "light" | "dark"`
- `styles.variables`: standardized CSS custom properties for colors, typography, borders, radii, ring, and shadows
- `styles.css.fonts`: font CSS supplied by the host
- `displayMode` and `availableDisplayModes`
- `containerDimensions`: each axis independently supports fixed `width`/`height` or flexible `maxWidth`/`maxHeight`
- `locale` as BCP 47 and `timeZone` as IANA
- `userAgent`
- `platform: "web" | "desktop" | "mobile"`
- `deviceCapabilities: { touch?, hover? }`
- `safeAreaInsets: { top, right, bottom, left }`
- **Draft:** `viewState` in initialization only. [Exact HostContext type](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/spec.types.ts#L340-L420).

**[V] Host capabilities:**

- Stable: `experimental`, `openLinks`, `serverTools.listChanged`, `serverResources.listChanged`, `logging`, and `sandbox.{permissions,csp}`.
- Draft/extensions in the pinned SDK: `downloadFile`, `updateModelContext` content modalities, `viewState.{maxBytes,readOnly}`, `message` modalities, and `sampling.tools`.
- App capabilities: `experimental`, `tools.listChanged`; `availableDisplayModes` is Stable but deprecated in Draft in favor of resource metadata. [Capabilities and initialization types](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/spec.types.ts#L494-L637).

**[V] Size behavior:** fixed dimensions are host-controlled; flexible dimensions are View-controlled up to optional limits. `App` auto-resize defaults on and observes `document.body` plus `document.documentElement`, with animation-frame debouncing. [Container rules](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L669-L733), [App auto-resize option](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/app.ts#L145-L177).

**[V] Protocol negotiation implementation:** the SDK’s only supported UI revision is `2026-01-26`; an unknown requested version receives `2026-01-26` rather than a hard failure. [Supported versions and response](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/app-bridge.ts#L403-L408), [initialization response](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/app-bridge.ts#L2003-L2048).

**[I]** UI Studio should record the negotiated revision and gate features explicitly instead of interpreting this fallback as proof that the peer supports every Draft feature.

## 3.6 Rendering architectures and transport

**[V] Stable web architecture** requires an intermediate sandbox proxy on a different origin, `allow-scripts` and `allow-same-origin`, restrictive CSP, and initialized gating. [Stable sandbox requirements](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L470-L487).

**[V] Draft architecture** permits either single or double sandboxed iframes if the host-controlled document is cross-origin and served with the required HTTP CSP. It explicitly forbids relying on the third-party MCP server to serve that security-sensitive host document. [Draft rendering](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L615-L684).

**[V] Transport security:** `PostMessageTransport` validates `event.source` and JSON-RPC schema, ignores unrelated non-JSON-RPC traffic, but sends with target origin `"*"`. [Transport](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/message-transport.ts#L71-L134).

**[V] The example proxy adds origin checks** for expected host and inner origins and performs an isolation self-test. [Example proxy](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/examples/basic-host/src/sandbox.ts#L1-L45), [message validation](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/examples/basic-host/src/sandbox.ts#L69-L137).

**[I]** Source validation and origin validation are complementary. UI Studio should bind both the expected `Window` and explicit origins per View instance; `"*"` should not be its production policy.

## 3.7 CSP, permissions, network, trust, and authorization

**[V] Stable restrictive default includes** `default-src 'none'`, inline same-origin scripts/styles, same-origin/data images and media, `connect-src 'none'`, `frame-src 'none'` unless declared, `object-src 'none'`, and restricted `base-uri`. Hosts may further restrict but must not allow undeclared domains. [Stable CSP requirements](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L272-L288), [security construction](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L1723-L1758).

**[V] The example host is not a production CSP template.** It uses `default-src 'self' 'unsafe-inline'`, permits `unsafe-eval`, allows same-origin network requests, and uses `base-uri 'none'` by default—materially different from the Stable example policy. [Example CSP builder](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/examples/basic-host/serve.ts#L67-L103).

**[V] CSP and CORS are separate.** `_meta.ui.domain` can request a stable origin for CORS/OAuth/API allowlists, but its format is host-specific. [Official CSP/CORS guide](https://apps.extensions.modelcontextprotocol.io/api/documents/Patterns.html#configuring-csp-and-cors), [typed domain semantics](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/spec.types.ts#L743-L774).

**[V] Trust requirements include** auditable JSON-RPC, validation, optional resource review/hash policies, user consent for sensitive actions, protection against unauthorized tools, social-engineering boundaries, and resource limits. [Threat model and mitigations](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/2026-01-26/apps.mdx#L1680-L1763).

**[V] Draft adds specific app-tool controls:** attribution, per-app/per-tool approval, namespace management, timeouts/result/tool-count limits, output validation, and audit trails. [Draft app-tool security](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L2881-L2956).

**[V] Authorization is normal MCP authorization**, with per-server or per-tool HTTP 401/OAuth patterns; UI-initiated protected tool calls can trigger step-up authorization through the host. [Authorization guide](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/docs/authorization.md#L1-L55), [UI escalation](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/docs/authorization.md#L160-L199).

**[V] SDK readiness is permissive by default.** `App.strict` defaults false, so early host-bound methods warn rather than throw; `AppBridge` likewise warns but invokes handlers called before initialized. [Strict option](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/app.ts#L154-L166), [AppBridge early-call behavior](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/app-bridge.ts#L577-L605).

## 3.8 Accessibility

**[V]** Neither Stable nor Draft defines a comprehensive end-user accessibility profile. Draft app-provided tools improve **model introspection** by exposing structured state and operations, but that is not WCAG conformance. [Draft app-tool accessibility note](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L2403-L2447).

**[I]** UI Studio should separately require accessible names, keyboard operation, focus containment/restoration for fullscreen/PiP, visible host attribution and exit controls, reduced-motion behavior, theme contrast, and screen-reader announcements for streaming/errors. Treat app-provided tools as an additional nonvisual interaction path, not a substitute for accessible HTML.

## 3.9 Extension points, compatibility, and edge cases

- **[V] Experimental capabilities:** `experimental` records exist on app and host capabilities; many result objects intentionally permit additional fields. Unknown fields should be preserved where safe, but unknown behavior should not be enabled implicitly. [Capabilities](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/spec.types.ts#L526-L590).
- **[V] WebMCP:** Draft treats app-provided tools and WebMCP as interoperable surfaces, forbids echoing the same tool back onto its source surface, and requires hosts to consume exactly one surface per View. [WebMCP interop](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L2463-L2489).
- **[V] OpenAI migration:** `openai/outputTemplate` maps to `_meta.ui.resourceUri`, `text/html+skybridge` to the Apps MIME, OpenAI CSP snake_case to Apps camelCase, and widget accessibility/visibility to `_meta.ui.visibility`. Several OpenAI features remain unimplemented. [Migration mapping](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/docs/migrate_from_openai_apps.md#L20-L66).
- **[V] View-state privacy:** saved state is opaque, host-selected-instance state; it must not enter model context or server traffic. Shared conversations can expose it to recipients, so hosts should return `null` if that cannot be made clear. [Draft view-state security](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/specification/draft/apps.mdx#L2965-L2973).
- **[V] Theme fonts are code-bearing input:** `applyHostFonts()` injects a `<style>` element once; font URLs still need CSP permission. [Style helper](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/src/styles.ts#L164-L198).
- **[V] No external URL or Remote DOM standard renderer** exists in this repository. `frameDomains` permits nested external iframes; it does not redefine the top-level UIResource as `externalUrl`.

## 3.10 License and extraction candidates

**[V] Licensing is transitional and mixed.** `LICENSE` says new code and specification contributions are Apache-2.0, non-spec documentation is CC-BY-4.0, and contributions not relicensed from MIT remain MIT. `package.json` still declares `"license": "MIT"`, while the README badge says Apache-2.0. [License transition](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/LICENSE#L1-L6), [MIT/CC-BY sections](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/LICENSE#L190-L215), [package declaration](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/package.json#L1-L13).

**[I]** Do not label a wholesale extraction “Apache-only” or “MIT-only” without a file-level license review. Prefer upstream dependencies where practical.

| Candidate | Recommendation |
|---|---|
| Stable resource/tool metadata and message schemas | **[I] Best conceptual extraction source.** Keep Stable and Draft schemas separate and versioned; prefer depending on official generated schemas to copying them. |
| `PostMessageTransport` | **[I] Small, useful reference implementation**, but retain MCP SDK schema dependencies and add explicit origin policy at the host/proxy boundary. |
| `App` and React hooks | **[I] Use as upstream View SDK**, not as UI Studio’s canonical object model. It exposes Stable plus Draft behavior and MCP SDK 2.x types. |
| `AppBridge` | **[I] Use behind a policy-enforcing host adapter.** It is a router/forwarder, not a complete authorization, visibility, consent, CSP, or lifecycle policy. |
| `registerAppTool`/`registerAppResource` | **[I] Good server-side dependency or extraction candidate**, especially nested/legacy metadata normalization. |
| Theme/style helpers | **[I] Extractable/adaptable with CSP review**, particularly host font CSS injection. |
| `examples/basic-host` and `serve.ts` | **[I] Reference only.** Do not extract as production host or CSP policy without substantial hardening. |
| View state, app tools, downloads, sampling, entrypoints, WebMCP | **[I] Separate Draft adapters/modules negotiated by capability; never mandatory canonical baseline.** |

---

# 4. Direct comparison and migration implications

| Axis | MCP-UI pinned revision | ext-apps pinned revision |
|---|---|---|
| Identity | Community SDK and experimentation project that informed the standard | Official MCP Apps specification and SDK |
| Standard status | Not itself a standard; claims to implement MCP Apps | Stable official extension plus a separate Draft |
| Primary abstraction | `UIResource` factory and React host renderer | `App`, `AppBridge`, server helpers, versioned schemas |
| Discovery | Embedded legacy resource and predeclared Apps resource | Predeclared `ui://` resource linked by tool metadata |
| Stable content | Raw HTML; external URL transformed differently by language | Raw HTML only |
| Remote DOM | Documentary/stale references, no pinned implementation | Not supported |
| Client protocol | Delegated to locked ext-apps 1.2.0 | Native ext-apps 2.2.0, UI revision 2026-01-26 |
| Server protocol | Delegated to locked ext-apps 0.3.1 | Native server helpers with dual nested/legacy metadata |
| TypeScript dependencies | MCP SDK 1.x and Zod 3 | Split MCP SDK 2.x and Zod 4.2 |
| Production host | React components, but with integration gaps | No supported host beyond example |
| Policy completeness | Requires substantial host-side policy and metadata work | Requires host-side policy despite broader protocol implementation |
| License | Apache-2.0 | Transitional Apache/MIT/CC-BY mixture |

### Migration conclusions

1. **[V] Pre-SEP MCP-UI → MCP Apps is not just a MIME rename.** It requires moving from embedded resources and custom `type: "tool" | "prompt" | …` messages to predeclared resources and JSON-RPC lifecycle/tool notifications. MCP-UI’s documentation gives a mapping, but its pinned implementation does not contain the documented adapter. [Documented mapping](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/docs/src/guide/mcp-apps.md#L184-L206), [actual options](https://github.com/jamesnavinhill/mcp-ui/blob/2b10490910943640deeb2d9012ad417d4c0e9025/sdks/typescript/server/src/types.ts#L29-L45).
2. **[V] ext-apps 1.x → 2.x preserves wire compatibility, not object compatibility.** A 2.x View can run in a 1.x host, but MCP SDK 1.x `Client`/`McpError` instances cannot be passed to 2.x classes. [Migration details](https://github.com/jamesnavinhill/ext-apps/blob/28501ce9f6db6f3adf170915ebdbb2dac6915da3/docs/migrate-to-2.md#L7-L60).
3. **[V] OpenAI Apps SDK remains a separate adapter target.** Even where ChatGPT supports MCP Apps, `openai/*`, Skybridge MIME, `window.openai`, and OpenAI-specific state/file behavior must not be presented as MCP Apps contracts.
4. **[I] MCP-UI should not be used as the canonical schema authority.** Use the official Stable Apps specification for the baseline, MCP-UI as one host/server adapter, and explicit legacy compatibility fixtures for its older embedded/action protocol.
5. **[I] Do not silently upgrade MCP-UI’s ext-apps 1.2.0 dependency to 2.2.0.** Wire compatibility does not eliminate the split SDK, Zod, error, and handler-context migration work.

---

# 5. Implications for an agnostic canonical UI Studio contract

## 5.1 Use explicit profiles, not a lowest-common-denominator contract

**[I] Recommended profiles:**

- **`mcp-apps/stable/2026-01-26`** — raw HTML, predeclared resources, standard tool linkage, stable lifecycle, context, sizing, display modes, messages, links, and teardown.
- **`mcp-apps/draft/<pin>`** — independently gated `viewState`, `downloadFile`, `appTools`, `sampling`, `requestTeardown`, `entrypoints`, `webMcp`, and resource-level display-mode declarations.
- **`mcp-ui/legacy/<pin>`** — embedded resources, MCP-UI action messages, `mcpui.dev/ui-*`, external URL and historical MIME translations.
- **`openai-apps/<pin>`** — Skybridge, `openai/*`, and `window.openai` mappings, isolated from the open standard.
- **Core transport era:** independent `legacy-initialize` versus `modern-2026-07-28` negotiation.

Unknown extensions should be namespaced and preserved, never silently activated.

## 5.2 Canonical resource model

**[I] Keep these concepts separate:**

1. **Tool descriptor:** name, schemas, annotations, text fallback, visibility.
2. **Resource descriptor:** `ui://` URI, name, description, MIME, requested UI metadata.
3. **Tool ↔ resource binding:** predeclared Stable binding versus embedded legacy projection.
4. **Resource payload:** text or bytes/base64, encoding, size, hash/cache metadata.
5. **Renderer request:** `rawHtml` as the standard baseline; `externalUrl`, `remoteDom`, or declarative UI only as explicitly namespaced UI Studio extensions.
6. **Granted security policy:** separate from server-requested CSP/permissions.
7. **Protocol revision and feature capabilities:** recorded independently for core, UI channel, and optional features.

This avoids treating `UIResource`, tool metadata, renderer selection, and security grants as one inseparable object.

## 5.3 Canonical lifecycle and streaming

**[I] Implement a strict host-side state machine:**

```text
discovered
→ resourceFetching / preloading
→ proxyReady
→ resourceDelivered
→ initializing
→ initialized
→ inputStreaming (0..n)
→ inputComplete (exactly once)
→ result | cancelled
→ interactive updates
→ teardownRequested
→ teardownAcknowledged | teardownTimeout
→ closed
```

Associate every message with server, tool, tool-call, resource, View instance, and protocol revision identities. Reject or queue out-of-order messages; do not rely on SDK warning behavior.

Provide separate channels for:

- partial tool input;
- complete input;
- complete result;
- subsequent refresh results/polling/chunks;
- model-context replacement;
- host-only View state;
- chat messages;
- logs/telemetry.

Do not model partial input as trusted domain state or imply token-level output streaming where none is standardized.

## 5.4 Security must be a host-owned policy layer

**[I] UI Studio should compute grants as:**

```text
effective policy =
  application/server request
  ∩ host-supported capabilities
  ∩ user/organization allowlists
  ∩ per-View consent
  ∩ global resource limits
```

Required controls include:

- cross-origin, host-controlled sandbox documents with HTTP CSP;
- both `event.source` and `event.origin` validation;
- no ambient host cookies, credentials, DOM, or storage access;
- same-server tool routing and `_meta.ui.visibility` enforcement;
- per-call consent and full audit records;
- open-link/download URL schemes, origin allowlists, filename sanitization, and confirmation;
- dimension clamps, request/size/time limits, tool-count limits, and CPU/resource controls;
- graceful teardown plus forced teardown timeout;
- no server-controlled document serving the host’s trusted sandbox shim;
- external-URL fetching only through a dedicated SSRF-resistant adapter with redirect and DNS revalidation.

## 5.5 Progressive disclosure and context economy

**[I] The canonical flow should disclose in stages:**

1. Extension capabilities and supported MIME/revision.
2. Tool descriptors and UI bindings, excluding app-only tools from the model.
3. Resource metadata/security requirements for review.
4. Lazy/preloaded HTML payload, optionally cached by URI plus content hash.
5. Tool input/result, with meaningful text fallback always available.
6. Draft entrypoints/app tools only after their capabilities are known.
7. Large binary/chunked payloads through app-only tools or resources rather than model context.

Keep `content` for model/text fallback, `structuredContent` for UI/machine data, host-only View state separate, and HTML out of model context unless explicitly requested.

## 5.6 Accessibility and trust presentation belong in the canonical host contract

**[I]** Although absent from the wire standards, UI Studio should require:

- semantic accessible HTML from View authors;
- keyboard/focus behavior and reduced-motion support;
- host-owned application/server attribution;
- visible sandbox boundary and external-action confirmation;
- persistent, accessible exit from fullscreen/PiP;
- accessible error, cancellation, loading, and streaming states;
- optional structured app tools as an additional nonvisual operation surface.

These are host conformance requirements, not new MCP fields.

---

# 6. Unknowns and pre-implementation validation gates

- **[U] Host conformance:** No live Claude, ChatGPT, VS Code, Goose, Postman, or other host interoperability tests were performed. Repository support tables are not proof that every Stable/Draft method works in those hosts.
- **[U] MCP-UI dependency internals:** MCP-UI’s locked ext-apps 1.2.0 behavior was identified through its manifest/lockfile but not source-audited as a third pinned repository. Do not substitute ext-apps 2.2 behavior for it.
- **[U] Documentation reliability:** The full build status of stale MCP-UI examples was not independently reproduced. The TypeScript options/source mismatch is verified; “example is broken” is an inference, while normal SDK build checks exclude those examples.
- **[U] Remote DOM:** No current pinned implementation or authoritative current wire schema was found. Historical MIME/framework behavior should be treated as migration archaeology, not specification.
- **[U] Accessibility:** No comprehensive protocol accessibility requirements were found. A UI Studio accessibility profile must be independently defined and tested.
- **[U] Legal extraction:** The ext-apps transitional license requires file/contribution-level review before copying code or documentation.
- **[U] Runtime security:** The audit identified source-level policy gaps but did not perform adversarial browser, DNS-rebinding, redirect, cross-app injection, or resource-exhaustion testing.

**Bottom line [I]:** Standardize UI Studio on an independent canonical model with Stable MCP Apps as its first projection. Reuse official ext-apps schemas/SDK behind strict adapters, treat MCP-UI as a useful but inconsistent legacy/host adapter, and keep renderer extensions, Draft features, security grants, and core protocol-era negotiation explicitly versioned.