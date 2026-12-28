Agent is idle (waiting for messages). agent_id: a962881c-4f98-434c-b470-bed87f67355a, agent_type: research, status: idle, description: Audit specialized UI vendors, elapsed: 642s, total_turns: 1

[Turn 0]
# UI Studio pre-implementation integration audit

**Scope.** Source was inspected at the three requested full SHAs, supplemented by current official upstream documentation retrieved **2026-12-28**. No files were edited, no applications were executed, and no model-generated output was tested end to end.

**Labels.** Unlabeled statements are verified facts from the cited source or documentation. **[Inference]** marks architectural judgments or risks derived from source. **[Unknown]** marks behavior requiring runtime, compatibility, security, or accessibility validation.

## Executive conclusion

1. **mdocUI is the only candidate suitable for direct Phase 1 adoption as an upstream library.** It has explicit parser, registry, renderer, action, and streaming-adapter APIs, published packages, and substantial tests. It is still **0.10.0 Beta**, so UI Studio should isolate it behind its own component and action contracts.
2. **Excalidraw Studio is a feature-rich reference application plus a potentially reusable diagram MCP App—not a general generative-UI protocol.** Include it later as an optional, isolated diagram service. Do not import its unauthenticated checkpoint REST API or its competing workspace-synchronization paths.
3. **Shadify is a three-service example application, not a component-install system or reusable UI wire protocol.** Its trusted-catalog pattern is useful; its runtime, agent monkey patch, in-memory checkpointer, and exporter should remain reference-only. Use official shadcn registry/CLI/MCP facilities rather than treating Shadify’s `.mcp.json` as a runtime capability.
4. **Do not merge the three stacks wholesale.** mdocUI Markdoc-like text, Shadify/Hashbrown JSON trees, and Excalidraw’s JSON-string element arrays are incompatible formats. CopilotKit and AG-UI versions also differ materially.

### Revision and maintenance position

| Repository | Pinned revision verified | Upstream position at audit |
|---|---|---|
| `jamesnavinhill/excalidraw-studio` | [`710ea8818ccab07cd5a84832caebe2fe06b60f7b`](https://github.com/jamesnavinhill/excalidraw-studio/commit/710ea8818ccab07cd5a84832caebe2fe06b60f7b), 2026-12-09 | Same SHA was upstream `CopilotKit/excalidraw-studio` `master` HEAD. |
| `jamesnavinhill/mdocui` | [`c7ce0f732c4f774c4ae75844b77e8e85b3c8a768`](https://github.com/jamesnavinhill/mdocui/commit/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768), 2026-12-26 | Present upstream. One later upstream commit, [`0d3a9faba96118b7eb0ce074eff6b5f871f77d26`](https://github.com/mdocui/mdocui/commit/0d3a9faba96118b7eb0ce074eff6b5f871f77d26), changed only `README.md` and `SKILL.md`; pinned code remains current at audit time. |
| `jamesnavinhill/shadify` | [`07ffbae682e6834d055bdd1260938f8541c10118`](https://github.com/jamesnavinhill/shadify/commit/07ffbae682e6834d055bdd1260938f8541c10118), 2026-12-09 | Same SHA was upstream `CopilotKit/shadify` `main` HEAD. |

---

# 1. Excalidraw Studio

## 1.1 Problem, maturity, architecture, and runtime

**[Inference] Classification:** a **feature-rich example/prototype application with a separately runnable MCP App server**, not a production multi-tenant product and not a general-purpose UI protocol.

- The root package is private, version `0.1.0`; the MCP server is separately named `@mcp-demos/excalidraw-server`, version `0.3.2`. [Root manifest:L2-L20](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/package.json#L2-L20), [server manifest:L2-L19](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/package.json#L2-L19)
- The browser is **Next.js 16/React 19**, using CopilotKit `^1.92.0` and Excalidraw `^0.18.0`. [package.json:L12-L20](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/package.json#L12-L20)
- The Next route creates a `BuiltInAgent` and attaches `MCPAppsMiddleware` to an HTTP MCP server, defaulting to `http://localhost:3001/mcp`. [route.ts:L11-L27](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/app/api/copilotkit/route.ts#L11-L27)
- The server provides Streamable HTTP and stdio transports, with Express REST endpoints alongside MCP. [main.ts:L7-L18](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/main.ts#L7-L18), [main.ts:L139-L160](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/main.ts#L139-L160), [main.ts:L188-L203](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/main.ts#L188-L203)
- Rendering combines Excalidraw SVG export, `morphdom`, and a React MCP iframe widget. The server declares `@modelcontextprotocol/ext-apps`, MCP SDK `1.25.2`, Excalidraw, Express, morphdom, Zod, and Upstash Redis dependencies. [server/package.json:L32-L44](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/package.json#L32-L44), [mcp-app.tsx:L523-L610](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/mcp-app.tsx#L523-L610)
- Persistence options are local files, process memory, or Redis. File/memory stores cap at 100 checkpoints; Redis uses a 30-day TTL. Serialized checkpoints are limited to 5 MB. [checkpoint-store.ts:L5-L24](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/checkpoint-store.ts#L5-L24), [checkpoint-store.ts:L60-L83](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/checkpoint-store.ts#L60-L83), [checkpoint-store.ts:L226-L291](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/checkpoint-store.ts#L226-L291)

## 1.2 Agent/tool interfaces and actual wire schemas

These are **application-specific MCP contracts**, not a standardized diagram interchange protocol.

| Interface | Input | Output and behavior |
|---|---|---|
| `read_me` | `{}` | Plain-text Excalidraw cheat sheet. It is deliberately a normal MCP tool rather than an App tool. [server.ts:L410-L427](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L410-L427) |
| `create_view` | `{ elements: string }`, where the string contains a JSON array | Parses and saves a checkpoint, returning text plus `structuredContent: { checkpointId }`. Input is limited to 5 MB. [server.ts:L432-L462](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L432-L462), [server.ts:L464-L519](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L464-L519) |
| `draw_element` | `{ elements: string, sessionId?: string, label?: string }`; one object or an array | Accumulates by `draw-${sessionId}`, deduplicates element IDs, saves both session and public checkpoints, and returns `{ sessionId, checkpointId, elementCount, label, elements: string }`. [server.ts:L526-L590](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L526-L590) |
| `export_to_excalidraw` | App-only `{ json: string }` | Compresses and AES-GCM-encrypts the document, uploads it to `json.excalidraw.com`, and returns an Excalidraw URL containing the decryption key. [server.ts:L598-L684](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L598-L684) |
| `save_checkpoint` | App-only `{ id: string, data: string }` | Parses and overwrites checkpoint data. [server.ts:L687-L710](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L687-L710) |
| `read_checkpoint` | App-only `{ id: string }` | Returns serialized checkpoint JSON as text. [server.ts:L712-L731](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L712-L731) |
| `update_session_workspace` | Frontend tool `{ newCheckpointId: string }` | Copies the new checkpoint into the active workspace and hard-deletes the temporary checkpoint. This is **not** an MCP-server tool. [page.tsx:L253-L300](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/app/page.tsx#L253-L300) |

The JSON arrays also understand pseudo-elements such as `restoreCheckpoint`, `delete`, and `cameraUpdate`. Those conventions belong to this server and its widget; they should not be represented as native Excalidraw elements or a general UI Studio schema. [server.ts:L464-L504](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L464-L504)

The shared UI resource is `ui://excalidraw/mcp-app.html`, with `esm.sh` resource/connect CSP entries and clipboard-write permission. [server.ts:L733-L765](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L733-L765)

## 1.3 Canvas, streaming, actions, and synchronization

**Capabilities**

- Inline SVG diagram preview with element-by-element reveal.
- Fullscreen Excalidraw editing.
- Persistent named workspaces and blank-canvas creation.
- AI editing against an active workspace.
- PNG/JPEG/SVG/clipboard export through injected chat toolbar code.
- Explicit, confirmed upload to Excalidraw’s hosted service.

The widget handles `ontoolinputpartial`, `ontoolinput`, and `ontoolresult`. `draw_element` calls accumulate client-side and schedule reveals at 400 ms per element plus 600 ms between sections; `create_view` renders its final input directly. [mcp-app.tsx:L1175-L1200](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/mcp-app.tsx#L1175-L1200), [mcp-app.tsx:L1201-L1292](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/mcp-app.tsx#L1201-L1292)

Manual editor changes are debounced for two seconds, written best-effort to `localStorage`, saved through `save_checkpoint`, and summarized through `updateModelContext`. [edit-context.ts:L92-L123](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/edit-context.ts#L92-L123) The standalone workspace separately autosaves after five seconds. [workspace/page.tsx:L223-L246](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/app/workspace/%5Bid%5D/page.tsx#L223-L246)

**[Inference] Synchronization race:** two independent mechanisms perform effectively the same temporary-checkpoint → active-workspace replacement and deletion:

1. the model-invoked frontend `update_session_workspace` tool; and
2. the widget’s `excalidraw-diagram-ready` `postMessage`, handled by the page.

There is no transaction or single-flight guard across those paths. Concurrent execution could produce redundant writes or attempts to copy an already-deleted temporary checkpoint. [page.tsx:L253-L300](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/app/page.tsx#L253-L300), [page.tsx:L483-L523](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/app/page.tsx#L483-L523), [mcp-app.tsx:L1329-L1346](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/mcp-app.tsx#L1329-L1346)

**Current-host compatibility risk:** current CopilotKit documentation says `ui/update-model-context` is disabled unless `mcpApps.modelContext` is enabled, and warns to enable it only for trusted MCP servers. The pinned layout supplies only `runtimeUrl` and `showDevConsole`; it does not explicitly enable that capability. [layout.tsx:L25-L29](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/app/layout.tsx#L25-L29) **[Unknown]** whether the pinned CopilotKit `1.92` behavior matches current documentation. Checkpoint saving is independent, but manual-edit context delivery must be verified. See [CopilotKit MCP Apps — model context and trust](https://docs.copilotkit.ai/generative-ui/mcp-apps#let-a-widget-tell-the-model-what-the-user-is-looking-at).

Current CopilotKit documentation also says default opaque-origin widgets cannot use their own `localStorage`; the pinned code catches storage failures. Thus `localStorage` should be treated as an optional cache, not the authoritative persistence mechanism. [CopilotKit MCP Apps — sandbox and storage](https://docs.copilotkit.ai/generative-ui/mcp-apps#sandbox-and-widget-storage)

## 1.4 Discovery and progressive disclosure

- `read_me` is an explicit progressive-disclosure step: the model requests the element reference before drawing.
- Five code-defined prompt styles—architecture, sequence, wireframe, freehand, and storyboard—are exposed through settings. [skills/index.ts:L14-L22](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/skills/index.ts#L14-L22)
- Only the selected style prompt is published as agent context. [page.tsx:L459-L476](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/app/page.tsx#L459-L476)

There is evidence of **schema/documentation drift**:

- The cheat sheet tells the model to pass a second `checkpointId` property to `create_view`, but the registered Zod input contains only `elements`. [server.ts:L286-L300](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L286-L300), [server.ts:L439-L443](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L439-L443)
- Tool-result text tells the model to call the application-specific `update_session_workspace` and mentions `read_widget_context`; the former exists only in the Next app, and no `read_widget_context` tool is registered in this server. [server.ts:L508-L519](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L508-L519)
- The bundle manifest lists only `read_me` and `create_view`, omitting `draw_element` and the app-only tools. [manifest.json:L26-L35](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/manifest.json#L26-L35)

These make the server less portable than its MCP packaging suggests.

## 1.5 Security, trust, and accessibility

**Positive controls**

- Checkpoint IDs are restricted to alphanumeric, hyphen, and underscore characters with a 64-character maximum, and file paths are checked against the checkpoint directory. [checkpoint-store.ts:L11-L24](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/checkpoint-store.ts#L11-L24), [checkpoint-store.ts:L69-L90](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/checkpoint-store.ts#L69-L90)
- Tool input and stored checkpoint sizes are capped.
- Hosted Excalidraw export has an explicit confirmation telling the user that the diagram will be uploaded. [mcp-app.tsx:L240-L295](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/mcp-app.tsx#L240-L295)
- Official MCP Apps provide sandboxed iframe isolation and host-controlled JSON-RPC capabilities. [MCP Apps overview](https://modelcontextprotocol.io/extensions/apps/overview), [MCP Apps build guide](https://modelcontextprotocol.io/extensions/apps/build), [CSP/CORS guidance](https://apps.extensions.modelcontextprotocol.io/api/documents/csp-and-cors.html)

**Material blockers**

- The HTTP service enables unrestricted `cors()` and exposes unauthenticated list/read/create/update/rename/delete checkpoint endpoints. `/checkpoints` enumerates visible checkpoints, so random checkpoint IDs are not an authorization boundary. [main.ts:L26-L47](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/main.ts#L26-L47), [main.ts:L51-L138](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/main.ts#L51-L138)
- Next.js API routes proxy those operations without adding authentication or tenant checks. [checkpoint route:L5-L56](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/app/api/checkpoint/%5Bid%5D/route.ts#L5-L56)
- The parent-page `message` listener checks only `e.data.type` and a checkpoint ID—not `origin` or `source`—and can open workspaces or perform replacement/deletion requests. [page.tsx:L483-L523](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/src/app/page.tsx#L483-L523)
- The custom parent/widget bridge uses `postMessage(..., "*")`. This is outside the safety guarantees of the official host-managed MCP bridge. [mcp-app.tsx:L1320-L1344](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/mcp-app.tsx#L1320-L1344)
- `create_view` validates that `elements` is a string, but after `JSON.parse` assumes array operations without validating every element. Malformed-but-valid JSON can therefore violate handler assumptions. [server.ts:L439-L465](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/server.ts#L439-L465)

**Accessibility [Inference/Unknown]:** Excalidraw supplies the underlying editor, but the custom share/export overlays and injected toolbar are not accompanied by an accessibility test suite or demonstrated focus management/dialog semantics. The share overlay, for example, is composed of generic `div` elements and buttons. [mcp-app.tsx:L274-L295](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/src/mcp-app.tsx#L274-L295) A separate keyboard, screen-reader, focus-trap, zoom, and reduced-motion audit is required.

## 1.6 Distribution, extraction, license, and limitations

**Install/distribution**

- Root and server dependencies are installed separately; development starts Next.js and the MCP server together. The server uses a Bun watch command and has platform-specific optional Bun packages. [package.json:L5-L10](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/package.json#L5-L10), [server/package.json:L20-L30](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/package.json#L20-L30), [server/package.json:L58-L70](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/server/package.json#L58-L70)
- It can run as a separate HTTP service, stdio MCP server, or Vercel handler with Redis/memory persistence.
- An LLM provider key is required; Redis requires additional environment variables.

**Precise UI Studio disposition**

| Candidate | Decision |
|---|---|
| MCP tool registrations, iframe widget, Excalibraw rendering pipeline | **Conditional extraction/consume as an isolated service.** Keep it optional and diagram-specific. Remove application-specific result instructions and reconcile the manifest/schema drift. |
| `CheckpointStore` interface | **Extraction candidate only as an interface.** Replace implementations with authenticated, tenant-scoped, atomic UI Studio persistence. |
| File/memory/Redis implementations | **Reference-only.** They lack tenant isolation and production concurrency semantics; Redis listing also uses `KEYS`. |
| Diagram style prompts and `read_me` pattern | **Reference/adapt.** Useful progressive disclosure, but the cheat sheet must be regenerated from the actual tool schema. |
| `update_session_workspace`, checkpoint REST proxies, `postMessage` workspace synchronization | **Do not extract.** Replace with one authoritative UI Studio document/action flow. |
| `McpWidgetZoom` and imperative toolbar injection | **Do not extract.** Prefer official MCP display modes and a typed host bridge. |
| Full workspace page/autosave | **Reference-only.** It demonstrates normalization and editing but is not packaged as a reusable component and has weak save/error handling. |
| Excalidraw, MCP SDK/ext-apps, CopilotKit, morphdom, Upstash | **Remain upstream dependencies.** Do not vendor them through this fork. |

**License:** MIT. [LICENSE:L1-L21](https://github.com/jamesnavinhill/excalidraw-studio/blob/710ea8818ccab07cd5a84832caebe2fe06b60f7b/LICENSE#L1-L21)

**Maintenance:** pinned commit is upstream `master` HEAD at audit time, but there were no GitHub check runs reported for that SHA and no repository test suite was found in the pinned tree. **[Unknown]** real host compatibility, production reliability, and upgrade effort.

---

# 2. mdocUI

## 2.1 Problem, maturity, and package architecture

**Classification:** a **Beta generative-UI library/monorepo**, not a demo protocol invented around an application.

- The project explicitly warns that APIs may change between minor versions before 1.0. [README.md:L22-L35](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/README.md#L22-L35)
- At the pinned revision all packages are `0.10.0`.
- Packages:
  - `@mdocui/core`: tokenizer, streaming parser, AST, Zod registry, prompt generation, prose parsing.
  - `@mdocui/react`: React renderer, hook, 24 default components.
  - `@mdocui/web-components`: framework-independent `<mdoc-ui>` element.
  - `@mdocui/ag-ui`: AG-UI text-event adapter.
  - `@mdocui/ai-sdk`: AI SDK `useChat` message adapter.
  - `@mdocui/langchain`: JavaScript LangChain/LangGraph text-stream adapter.
  - `@mdocui/cli`: init, prompt generation, and local AST preview. [README.md:L99-L112](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/README.md#L99-L112)
- Published `0.10.0` packages were verified in npm. React/ReactDOM peers are `>=19`; AG-UI requires `@ag-ui/core ^1.0.0`; the AI SDK adapter requires `ai ^7` and React 19. [react/package.json:L31-L37](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/package.json#L31-L37), [ag-ui/package.json:L31-L38](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/ag-ui/package.json#L31-L38), [ai-sdk/package.json:L31-L38](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/ai-sdk/package.json#L31-L38)
- The development workspace declares Node `>=22.13`; CI uses Node 24. This should not automatically be interpreted as a browser-runtime requirement for `@mdocui/core`. [package.json:L20-L28](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/package.json#L20-L28), [ci.yml:L17-L26](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/.github/workflows/ci.yml#L17-L26)

## 2.2 Wire/document schema and parser

The model writes ordinary prose mixed with custom Markdoc-like tags:

```text
{% chart type="bar" labels=["Jan","Feb"] values=[120,150] /%}
{% card title="Summary" %}Markdown and nested tags{% /card %}
```

This is **not** the Markdoc parser/runtime and is not full CommonMark or GFM. The default prose renderer is deliberately a lightweight subset with a `renderProse` escape hatch. [react/prose.tsx:L1-L12](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/src/prose.tsx#L1-L12), [react/prose.tsx:L47-L64](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/src/prose.tsx#L47-L64)

The AST is small and extraction-friendly:

- `ProseNode`: `{ type: "prose", content: string }`
- `ComponentNode`: `{ type: "component", name, props, children, selfClosing, open? }`
- `ParseMeta`: errors, node count, completion, pending tag, open tags, buffer length. [types.ts:L17-L40](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/types.ts#L17-L40), [types.ts:L57-L80](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/types.ts#L57-L80)

`StreamingParser` supports `write`, `flush`, `getNodes`, immutable `getSnapshot`, `getMeta`, and `reset`. Snapshots include open containers and their partial children. `flush` force-closes remaining body tags and records errors. [parser.ts:L6-L31](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/parser.ts#L6-L31), [parser.ts:L61-L157](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/parser.ts#L61-L157)

The tokenizer tracks prose/tag/string states and holds trailing `{` or `%` when a delimiter is split across chunks. [tokenizer.ts:L22-L117](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/tokenizer.ts#L22-L117)

## 2.3 Component catalog, extension points, and discovery

The registry connects three concerns:

1. component names and Zod prop schemas;
2. parser allowlists and void-tag behavior;
3. generated model prompts.

`defineComponent`, `createRegistry`, and React’s `component()` support custom typed definitions and same-name overrides of built-ins. [registry.ts:L5-L40](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/registry.ts#L5-L40), [create-registry.ts:L5-L15](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/create-registry.ts#L5-L15), [react/component.ts:L10-L29](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/src/component.ts#L10-L29)

The 24 built-ins cover:

- **Layout:** stack, grid, card, divider, accordion, tabs, tab.
- **Interactive:** button, button-group, input, textarea, select, checkbox, toggle, form.
- **Data:** chart, table, stat, progress.
- **Content:** callout, badge, image, code-block, link. [definitions.ts:L322-L380](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/definitions.ts#L322-L380)

`generatePrompt` supports `minimal`, `default`, and `detailed` verbosity, groups, additional rules, examples, and preambles. [types.ts:L43-L55](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/types.ts#L43-L55), [prompt.ts:L4-L100](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/prompt.ts#L4-L100)

**Limitations**

- This is **build-time progressive disclosure**, not runtime component discovery. Groups organize prompts but do not dynamically fetch or install components.
- There is no canvas, durable document model, CRDT, undo system, code exporter, or registry installer.
- The built-in visuals are intentionally basic. For example, the chart renderer uses DOM elements and treats `bar` and `line` through the same bar-column path; UI Studio will likely override chart and code-block implementations. [components/data.ts:L36-L109](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/components/data.ts#L36-L109)
- `{% ... %}` collides with Jinja/Liquid-style template text. The parser contains special code-fence handling, and tests cover unknown template tags, but known component tags inside fences are intentionally still rendered. It is not an unambiguous universal Markdown extension. [parser.ts:L167-L180](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/parser.ts#L167-L180), [parser.test.ts:L474-L508](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/tests/parser.test.ts#L474-L508)

## 2.4 Streaming, actions, and state synchronization

### Streaming

`useRenderer` exposes:

- `push(chunk)`
- `done()`
- `replaceContent(content, { streaming })`
- `reset()`
- `nodes`, `meta`, and `isStreaming`

`push` batches React updates with `requestAnimationFrame`; `replaceContent` appends growing prefixes and reparses divergent or shortened content. [use-renderer.ts:L24-L32](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/src/use-renderer.ts#L24-L32), [use-renderer.ts:L91-L170](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/src/use-renderer.ts#L91-L170)

Open components can render progressively or wait for completion. Forms default to complete-only placeholders; cards can render their children as they arrive. [registry.ts:L59-L65](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/registry.ts#L59-L65), [definitions.ts:L193-L203](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/definitions.ts#L193-L203)

The web-component renderer updates only the streaming tail and has tests for preserving typed input, selection, and settled DOM. [element.ts:L32-L48](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/web-components/src/element.ts#L32-L48), [element.ts:L139-L177](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/web-components/src/element.ts#L139-L177), [element.test.ts:L83-L180](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/web-components/tests/element.test.ts#L83-L180)

### Action schema

The complete action union is:

- `{ type: "send", text }`
- `{ type: "button_click", action, label, params? }`
- `{ type: "form_submit", action, formName, formState }`
- `{ type: "select_change", action, name, value: string | boolean }`
- `{ type: "link_click", action, label, href? }`  
  [types.ts:L34-L40](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/types.ts#L34-L40)

Buttons and forms are locally one-shot, controls are disabled while streaming, and submitted forms become inert. [interactive.tsx:L10-L47](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/src/components/interactive.tsx#L10-L47), [interactive.tsx:L325-L395](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/src/components/interactive.tsx#L325-L395)

**State boundary:** mdocUI owns parser/render/component-local state, not agent or durable application state. UI Studio must route actions, authorize mutations, and update its own document/agent store.

### Adapters

- `connectAgUi` and `agUiSubscriber` route only assistant text events into one renderer sink per message. They handle `TEXT_MESSAGE_START`, `CONTENT`, `END`, `CHUNK`, `RUN_FINISHED`, and `RUN_ERROR`. They do **not** adapt tool calls, state snapshots, activity messages, or shared state. [ag-ui/src/index.ts:L49-L85](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/ag-ui/src/index.ts#L49-L85), [ag-ui/src/index.ts:L88-L174](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/ag-ui/src/index.ts#L88-L174) This aligns with the event shapes in the [official AG-UI 1.0 text-message specification](https://docs.ag-ui.com/spec/1.0/events/text-messages), but the adapter is intentionally a tolerant text router, not a complete protocol implementation.
- `MdocMessage` joins AI SDK text parts, ignores non-text parts, and maps `send` to `sendMessage`; all other actions remain host responsibilities. [mdoc-message.tsx:L21-L60](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/ai-sdk/src/mdoc-message.tsx#L21-L60)
- `pipeToRenderer` accepts JavaScript LangChain/LangGraph streams, filters for AI text, skips tool/reasoning/media content, and joins separate model calls with a blank line. It is not an adapter for Shadify’s Python FastAPI endpoint by itself. [langchain/src/index.ts:L54-L105](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/langchain/src/index.ts#L54-L105)

## 2.5 Security, trust, and accessibility

**Positive controls**

- Model text does not become executable component code; only registered renderers execute.
- Prose links use a limited scheme allowlist and `_blank` links receive `noopener noreferrer`. [core/prose.ts:L35-L55](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/prose.ts#L35-L55), [react/prose.tsx:L35-L43](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/src/prose.tsx#L35-L43)
- Attribute parsing rejects `__proto__`, `constructor`, and `prototype`, and starts with a null-prototype object. [attributes.ts:L1-L32](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/attributes.ts#L1-L32)
- React rendering uses elements/text rather than injecting model-provided HTML.
- Accessibility tests cover unique input IDs, label association, keyboard tabs, screen-reader chart summaries, table header scope, streaming-disabled controls, and inert submitted forms. [components.test.tsx:L515-L636](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/tests/components.test.tsx#L515-L636), [layout.tsx:L28-L113](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/react/src/components/layout.tsx#L28-L113)

**Trust limitations**

- Registry `coerce` mode defaults to `true`. Invalid props are reported but raw props are still passed to the component; custom renderers must validate before sensitive behavior. Strict rejection is available with `coerce: false`. [registry.ts:L14-L31](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/registry.ts#L14-L31), [registry.ts:L77-L103](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/registry.ts#L77-L103)
- Action names and extra button params can originate with the model. They are not proof of user authorization or an instruction to invoke an arbitrary backend operation.
- `safeSrc` blocks `javascript:`, `data:`, and `vbscript:` images, but other remote URLs can still create privacy/network egress concerns. [components/content.ts:L8-L12](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/components/content.ts#L8-L12), [components/content.ts:L76-L84](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/core/src/components/content.ts#L76-L84)
- A custom `renderProse` or custom component can reintroduce XSS or unsafe behavior; library guarantees do not extend to arbitrary host overrides.
- **[Unknown]** no WCAG conformance audit was found; component-level accessibility tests are valuable but not a whole-application certification.

**Maintenance-policy discrepancy:** `SECURITY.md` marks only `0.6.x` as supported even though the pinned packages are `0.10.0`. Do not infer a support commitment for 0.10 from that document. [SECURITY.md:L1-L10](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/SECURITY.md#L1-L10)

## 2.6 CLI, extraction, license, and maintenance

The CLI can:

- detect Next.js, Vite, Remix, or an unknown project;
- write missing definitions, renderers, message component, config, and environment templates;
- add a Next.js streaming route;
- generate a system prompt from a local config;
- serve a loopback-only AST preview.

Existing files are skipped rather than overwritten. [init.ts:L346-L434](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/cli/src/commands/init.ts#L346-L434), [generate.ts:L6-L19](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/cli/src/commands/generate.ts#L6-L19)

The config is dynamically imported local TypeScript/JavaScript and therefore must be treated as trusted project code, not model-provided configuration. [config.ts:L41-L55](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/packages/cli/src/config.ts#L41-L55)

**Precise UI Studio disposition**

| Candidate | Decision |
|---|---|
| `@mdocui/core` | **Include as an upstream dependency.** Use AST/parser/registry/prompt APIs; do not copy the parser into UI Studio. |
| `@mdocui/react` | **Include if UI Studio is React 19+.** Override built-ins with UI Studio/shadcn components and own `onAction`, `onError`, and prose policy. |
| `@mdocui/web-components` | **Alternative renderer**, not something to run alongside React for the same message. Useful if React 19 is unavailable. |
| `@mdocui/ag-ui` | **Conditional include** only after AG-UI 1.x alignment. Otherwise feed text deltas directly to `useRenderer`. |
| `@mdocui/ai-sdk` | **Conditional include** only for AI SDK 7 `useChat`. |
| `@mdocui/langchain` | **Conditional include** for JavaScript LangChain/LangGraph streams, not automatically for Shadify’s Python service. |
| `@mdocui/cli` | **Development-time optional.** Use `generate` and preview selectively; review scaffolded provider routes rather than adopting them verbatim. |
| Built-in default visuals | **Reference/fallback implementations.** Replace important data visualization and code rendering with UI Studio-owned components. |

Current official project summary and installation links are available at [mdocUI `llms.txt`](https://mdocui.github.io/llms.txt) and [mdocUI documentation](https://mdocui.github.io/).

**License:** MIT. [LICENSE:L1-L21](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/LICENSE#L1-L21)

**Maintenance:** explicit `0.10.0` changelog, active releases, and CI for lint, build, typecheck, and test. [CHANGELOG.md:L10-L26](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/CHANGELOG.md#L10-L26), [ci.yml:L19-L26](https://github.com/jamesnavinhill/mdocui/blob/c7ce0f732c4f774c4ae75844b77e8e85b3c8a768/.github/workflows/ci.yml#L19-L26) The pinned revision’s upstream check runs were successful. **[Unknown]** long-term API stability; the project expressly remains Beta.

---

# 3. Shadify

## 3.1 Problem, maturity, architecture, and runtime

**[Inference] Classification:** a **three-service prototype/example application** demonstrating structured generative UI and code export—not a reusable library, document protocol, or production component installer.

The runtime path is:

```text
React/Vite UI → Hono/CopilotKit runtime → FastAPI/LangGraph agent
```

[README.md:L15-L31](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/README.md#L15-L31)

- The root and UI packages are private, version `0.1.0`.
- UI pins CopilotKit `1.54.0`, Hashbrown `0.5.0-beta.4`, and `@ag-ui/core ^0.0.47`. [apps/ui/package.json:L1-L20](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/package.json#L1-L20)
- The Python agent pins LangGraph `1.0.10`, LangGraph Prebuilt `1.0.8`, and `ag-ui-langgraph==0.0.48`; comments explicitly tie these pins to private/internal compatibility. [pyproject.toml:L1-L21](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/pyproject.toml#L1-L21)
- The Hono runtime creates a `LangGraphHttpAgent` and proxies CopilotKit requests to it. [runtime/server.ts:L7-L35](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/runtime/server.ts#L7-L35)
- The LangChain agent has only Tavily search/extract/crawl tools and a bounded in-memory checkpointer. [agent/main.py:L30-L46](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/main.py#L30-L46), [search.py:L5-L28](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/src/search.py#L5-L28)

## 3.2 Agent/schema interface and streaming data path

1. `useChatKit()` builds a static Hashbrown UI kit containing Markdown plus 15 exposed component types: card, calendar, row, column, chart, five menubar-related types, code block, input, button, select, and label. [chat-kit.tsx:L103-L185](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/components/chat/chat-kit.tsx#L103-L185)
2. The browser serializes the **entire** kit schema with `s.toJsonSchema(chatKit.schema)` and sends it as `output_schema` agent context. [App.tsx:L22-L29](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/App.tsx#L22-L29)
3. Agent middleware reads that schema and applies `ProviderStrategy(schema=schema, strict=True)`. [middleware.py:L8-L44](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/src/middleware.py#L8-L44)
4. Assistant message content is passed as accumulated JSON text to `useJsonParser(message.content, kit.schema)`, then resolved through `kit.render(value)`. [custom-message-renderer.tsx:L20-L54](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/components/custom-message-renderer.tsx#L20-L54)
5. The exporter expects a top-level `ui` array whose nodes are one-key objects such as `{ card: { props, children } }`, with props read from `value` or `partialValue`. That is the application’s expected Hashbrown-beta representation, not a version-neutral UI Studio protocol. [custom-message-renderer.tsx:L29-L40](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/components/custom-message-renderer.tsx#L29-L40), [tree-to-jsx.ts:L27-L55](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/lib/tree-to-jsx.ts#L27-L55)

Current Hashbrown documentation confirms the useful trust boundary: the model selects from an application-owned catalog and supplies data; application code owns components and event handlers. [Hashbrown component model](https://hashbrown.dev/docs/react/concept/components), [Hashbrown UI kits](https://hashbrown.dev/docs/react/recipes/ui-kits)

## 3.3 Generative UI, actions, document state, and conversion

**Implemented**

- Streamed partial preview of trusted React components.
- Recharts-based bar/line/area charts, calendar, menu, code block, basic form controls, cards, and layout.
- Copyable TSX export with local import statements.
- Three initial prompt suggestions. [suggestions.ts:L4-L21](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/lib/suggestions.ts#L4-L21)

**Not implemented**

- No reusable agent-action envelope or frontend mutation tool for generated buttons, menus, inputs, or selects.
- `SimpleSelect`, for example, has no action callback or form-state integration. [simple-select.tsx:L9-L26](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/components/ui/simple-select.tsx#L9-L26)
- No durable UI document, collaborative canvas, versioned document model, or project persistence.
- No export of event-handler behavior; the generated button schema has visual props and text children, not an action binding.
- No component installation during an agent run.
- No ZIP/project generation, dependency resolution, or target-project compatibility validation.

The exporter’s `COMPONENT_MAP` covers only the same 15 exposed component types; Markdown nodes are discarded. [tree-to-jsx.ts:L1-L17](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/lib/tree-to-jsx.ts#L1-L17), [tree-to-jsx.ts:L27-L36](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/lib/tree-to-jsx.ts#L27-L36) The export panel copies text to the clipboard; it does not install anything. [export-panel.tsx:L14-L23](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/components/export-panel.tsx#L14-L23)

### What the shadcn MCP file actually means

The repository’s `.mcp.json` starts `npx shadcn@latest mcp`, which is a **development-client configuration**. The running LangGraph agent receives only Tavily tools, and `components.json` has an empty custom registry map. [.mcp.json:L1-L11](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/.mcp.json#L1-L11), [agent/main.py:L30-L36](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/main.py#L30-L36), [components.json:L15-L23](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/components.json#L15-L23)

Therefore:

- **Fact:** the preview composes already-vendored components.
- **Fact:** export maps a tree to imports such as `@/components/ui/card`.
- **[Inference]** any claim that Shadify itself dynamically discovers or installs registry components at runtime would inflate the demo into a capability it does not implement.

The official shadcn MCP server, by contrast, explicitly supports browsing/searching registries and installing items into a project. Use that upstream facility directly if UI Studio needs it: [shadcn MCP documentation](https://ui.shadcn.com/docs/mcp).

## 3.4 Streaming and state limitations

The two Python tests run the real FastAPI app with a model stub and verify:

- streamed `TEXT_MESSAGE_START`, multiple `TEXT_MESSAGE_CONTENT` chunks, `TEXT_MESSAGE_END`, and terminal `RUN_FINISHED`;
- editing an earlier message triggers the regenerate/fork path. [test_agui_stream.py:L46-L105](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/tests/test_agui_stream.py#L46-L105)

They do **not** test actual generated UI JSON, incremental component correctness, export correctness, actions, or browser accessibility.

The export button is gated on `parserState.isComplete`. [custom-message-renderer.tsx:L43-L54](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/components/custom-message-renderer.tsx#L43-L54) Current Hashbrown documentation explicitly distinguishes:

1. source/run lifecycle;
2. parser completion; and
3. validation of the original complete document.

A closed JSON root or retained preview value does not prove successful completion. [Hashbrown streaming JSON parser](https://hashbrown.dev/docs/react/recipes/json-parser#keep-three-completion-checks-separate) **[Inference]** Shadify’s export gating is insufficient for a production code compiler without independent final-document validation.

`BoundedMemorySaver` keeps at most 200 threads, relies on `MemorySaver.storage` internals, and is explicitly not thread-safe. [bounded_memory_saver.py:L1-L24](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/src/bounded_memory_saver.py#L1-L24), [bounded_memory_saver.py:L30-L55](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/src/bounded_memory_saver.py#L30-L55) Render configuration scales the agent from one to three instances. [render.yaml:L57-L70](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/render.yaml#L57-L70) **[Inference]** process-local memory is not a coherent conversation store across autoscaling or restarts.

The agent also monkey-patches `LangGraphAgent.prepare_stream` to work around a regenerate bug. [patches.py:L1-L27](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/src/patches.py#L1-L27) This is a dependency-specific workaround, not a reusable integration layer.

## 3.5 Discovery, security, trust, and accessibility

**Discovery**

- The full component schema is sent as context rather than progressively disclosed.
- Three static suggestions are available before the first message.
- The shadcn MCP configuration can aid a coding agent during development, but there is no runtime component-discovery pipeline.

**Security/trust**

- The trusted-component catalog avoids evaluating model-authored React code in the preview.
- The Hono runtime enables unrestricted `cors()` and shows no authentication or tenant authorization. [runtime/server.ts:L23-L35](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/runtime/server.ts#L23-L35)
- The FastAPI agent endpoint likewise has no application-level access control in the pinned source. [agent/main.py:L48-L58](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/main.py#L48-L58)
- Tavily search/extract/crawl results are untrusted external content. There is no domain allowlist, prompt-injection isolation, or human approval around those tools in application code. [search.py:L13-L28](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/src/search.py#L13-L28)
- The agent accepts `output_schema` from runtime/CopilotKit context and makes it the strict provider response schema. A public deployment must not assume every caller supplies the intended UI kit schema. [middleware.py:L8-L44](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/agent/src/middleware.py#L8-L44)

**Exporter correctness/security**

`formatPropValue` interpolates strings into quoted JSX without escaping quotes, backslashes, or newlines; text children are also inserted directly. Only the first key of each node object is considered. [tree-to-jsx.ts:L19-L24](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/lib/tree-to-jsx.ts#L19-L24), [tree-to-jsx.ts:L27-L73](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/src/lib/tree-to-jsx.ts#L27-L73) The output is displayed/copied rather than executed, so this is not itself preview-code execution. **[Inference]** it can produce malformed or misleading TSX and must not be presented as validated “clean React code.”

**Accessibility [Inference/Unknown]:** shadcn/Radix/Base UI primitives provide useful accessibility foundations, but the generated schema does not guarantee coherent labels, form names, error messaging, action semantics, or page-level keyboard flow. No browser accessibility tests were found. The README’s broad claim that every generated page is accessible is therefore not established by the source.

## 3.6 Distribution, extraction, license, and maintenance

**Install/deployment**

- Local development requires pnpm, Node, Python 3.12/uv, OpenAI, and Tavily configuration, and starts three processes.
- Render supplies a static UI plus Node runtime and Python agent services, with explicit build/start commands and autoscaling. [render.yaml:L1-L80](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/render.yaml#L1-L80)
- The stack has a large UI dependency surface, including Hashbrown beta packages, CopilotKit, Recharts, Radix/Base UI, and many vendored shadcn components. [apps/ui/package.json:L9-L45](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/apps/ui/package.json#L9-L45)

**Precise UI Studio disposition**

| Candidate | Decision |
|---|---|
| `useChatKit`/`exposeComponent` catalog | **Reference/adapt only** if UI Studio selects Hashbrown. It is app-specific and version-pinned. If mdocUI is selected, translate desired concepts into UI Studio-owned mdocUI definitions instead of running both engines. |
| Existing shadcn primitives | **Use official shadcn CLI/registry sources**, selecting only required components. Do not import the whole `apps/ui` tree. |
| `tree-to-jsx.ts` | **Reference-only in current form.** A future exporter needs a formal AST, final-document validation, escaping/code generation, dependency planning, action preservation, and tests. |
| Structured-output middleware | **Reference-only.** Useful pattern, but coupled to LangChain provider internals and caller-supplied schema. |
| `BoundedMemorySaver` | **Do not extract.** Use a supported persistent LangGraph checkpointer appropriate to the deployment. |
| `patches.py` | **Do not extract.** Track/fix the corresponding upstream issue instead. |
| Runtime `resilience.ts` | **Do not extract.** Global stream-error suppression and memory-triggered process shutdown are application-hosting policy, not UI Studio domain logic. |
| CopilotKit, Hashbrown, LangGraph, Tavily, shadcn | **Upstream dependencies**, each requiring an explicit version decision. |

**License:** MIT. [LICENSE:L1-L21](https://github.com/jamesnavinhill/shadify/blob/07ffbae682e6834d055bdd1260938f8541c10118/LICENSE#L1-L21)

**Maintenance:** pinned commit is upstream `main` HEAD at audit time. There were no GitHub check runs reported for the pinned SHA. The two agent regression tests are useful but narrow, and the code is coupled to beta/internal dependency behavior. **[Unknown]** migration cost to current Hashbrown/CopilotKit APIs; current Hashbrown documentation describes newer behavior than the pinned `0.5.0-beta.4` packages.

---

# 4. Overlap, conflict, and complementarity

## 4.1 Generative UI engines: direct overlap

**mdocUI and Shadify both solve declarative generative UI, but differently:**

| Concern | mdocUI | Shadify |
|---|---|---|
| Model output | Markdown plus `{% %}` tags | Structured JSON conforming to Hashbrown schema |
| Validation | Zod registry; raw fallback by default | Provider-strict schema plus streaming parser preview |
| Rendering | React or web components | Hashbrown React |
| Actions | Typed host callback union | No comparable generated-action protocol |
| Export | None | App-specific TSX text formatter |
| Discovery | Registry-generated prompt, configurable verbosity | Entire schema sent as context |
| Package maturity | Published Beta library | Private demo app |

**[Inference] Recommendation:** select **one primary message-rendering engine**. Running both would duplicate prompts, parsers, preview semantics, component names, action policy, and accessibility responsibilities.

## 4.2 Diagram canvas: complementary, not overlapping

Excalidraw Studio addresses a different problem: generation and editing of Excalidraw scenes, including checkpointed diagram workspaces. It can complement mdocUI as an optional tool surface, but it should not become UI Studio’s general component-rendering format.

A clean integration would use a UI Studio action such as “open diagram workspace” to invoke the isolated diagram service, with an explicit document ID and authorized state transition—not the fork’s wildcard `postMessage` bridge.

## 4.3 shadcn conversion/install: complementary upstream dependency

Shadify’s useful contribution is evidence that a constrained catalog can compose shadcn components into previews. mdocUI explicitly supports overriding its built-ins with application components. Therefore UI Studio can combine:

- **mdocUI:** model-facing schema, parser, streaming, and action envelope;
- **UI Studio-owned shadcn components:** actual rendering;
- **official shadcn CLI/MCP:** development-time discovery and source installation.

That combination does not require Shadify’s runtime or exporter.

## 4.4 Protocol/version conflicts

- Shadify uses `@ag-ui/core ^0.0.47`; `@mdocui/ag-ui` requires `^1.0.0`.
- Shadify pins CopilotKit `1.54.0`; Excalidraw Studio uses `^1.92.0`.
- Shadify pins Hashbrown `0.5.0-beta.4`; current Hashbrown documentation is newer.
- Excalidraw Studio uses MCP App partial-input callbacks and app-private tools; mdocUI’s AG-UI adapter consumes assistant text only.
- Excalidraw’s checkpoint JSON, Shadify’s conversation checkpoints, and mdocUI’s ephemeral AST are not interchangeable state formats.

**[Inference]** UI Studio needs its own canonical document/action model and versioned adapter boundaries. None of the three should become that canonical model unchanged.

## 4.5 Security and accessibility ownership

All three leave critical host responsibilities to UI Studio:

- authentication and tenant-scoped document access;
- tool/action allowlists and authorization;
- prompt-injection and untrusted-web-content boundaries;
- network/CSP/CORS policy;
- model-context write trust;
- final validation before export or mutation;
- page-level keyboard, focus, screen-reader, and reduced-motion testing.

MCP iframe isolation, Zod schemas, Hashbrown catalogs, and shadcn primitives are useful controls, but none supplies a complete application trust boundary.

---

# 5. Comparison matrix

| Dimension | Excalidraw Studio | mdocUI | Shadify |
|---|---|---|---|
| **Maturity** | Feature-rich private example app plus versioned demo MCP server | Published `0.10.0` Beta library monorepo with CI/tests | Private three-service example/prototype |
| **Primary problem** | Generate, animate, edit, save, and export Excalidraw diagrams | Stream mixed Markdown/prose and trusted generative UI | Preview generated shadcn UI and copy TSX |
| **Runtime** | Next.js + separate Node/Bun MCP service; HTTP/stdio/Vercel | Framework-agnostic core; React, web-component, and stream adapters | Vite UI + Hono runtime + FastAPI/LangGraph agent |
| **Wire format** | JSON encoded inside string tool arguments; custom pseudo-elements | `{% %}` tags plus Markdown → typed AST | Hashbrown structured JSON tree in assistant text |
| **Agent interfaces** | MCP tools plus one frontend workspace tool | Parser/registry APIs; AG-UI, AI SDK, JS LangChain adapters | CopilotKit context schema → LangChain strict provider output |
| **Streaming** | Partial tool input, per-element reveal, SVG morphing | Chunk-safe parser, RAF batching, progressive/open components | AG-UI text stream + Hashbrown partial JSON preview |
| **Actions/state** | App-private checkpoint tools and workspace replacement; duplicate sync paths | Typed local `ActionEvent`; host owns all mutations | Mostly local component interaction; no general generated-action bus |
| **Canvas/document** | Actual diagram canvas and checkpointed workspaces | No durable document/canvas | No durable generated UI document |
| **Component conversion/install** | Excalidraw export/share, not component installation | No code exporter/installer; replaceable renderers | TSX copy formatter; shadcn MCP is development config, not runtime installer |
| **Discovery** | On-demand `read_me`, five style prompts; some schema drift | Registry-generated prompt, groups, verbosity, typed custom components | Full schema sent; three initial suggestions |
| **Security posture** | Useful size/path controls, but unauthenticated REST/CORS and unsafe custom message bridge | Trusted renderer catalog, URL/prototype-pollution controls; raw-prop fallback and host-action trust remain | Trusted preview catalog, but open services, untrusted web tools, weak final export validation |
| **Accessibility evidence** | Excalidraw foundation; custom overlays/toolbars need audit | Specific component accessibility tests; no whole-app WCAG claim | Upstream primitives only; no generated-page accessibility proof |
| **Distribution/dependencies** | Two-process install, provider key, optional Redis; heavy Excalidraw/MCP stack | Published npm packages; React 19 and adapter-specific peers | Three runtimes, OpenAI/Tavily, Python/uv, beta Hashbrown and pinned agent internals |
| **Best extraction** | Isolated optional MCP diagram service; checkpoint interface concept | `@mdocui/core` + selected renderer as upstream dependencies | Catalog concepts and selected official shadcn components |
| **Reference-only** | REST proxies, wildcard bridge, zoom toolbar, workspace sync | Default visuals where richer components are needed; generated provider routes without review | Agent/runtime, memory saver, monkey patch, resilience policy, current exporter |
| **License/maintenance** | MIT; upstream HEAD at pin; no pinned CI checks/tests found | MIT; active Beta, changelog and CI; security support table stale | MIT; upstream HEAD at pin; narrow tests and no pinned CI checks |
| **Recommended inclusion** | **Phase 2, optional and isolated** | **Phase 1, behind UI Studio contracts** | **Phase 3/reference-only; official shadcn sources may enter Phase 1** |

# 6. Inclusion-phase recommendation

## Phase 0 — Integration contract and threat-model gate

Before implementation, define UI Studio’s own:

1. canonical document/AST and versioning model;
2. action envelope, permission checks, and mutation workflow;
3. streaming completion and error semantics;
4. renderer/component registry;
5. persistence and tenant-isolation model;
6. CSP/network/export policy;
7. supported React, CopilotKit, AG-UI, and LangGraph versions.

**[Unknown]** UI Studio’s current React/agent versions and deployment model were not provided. React 19 compatibility and AG-UI 1.x alignment are explicit go/no-go checks.

## Phase 1 — Adopt mdocUI narrowly

Include:

- `@mdocui/core@0.10.0`;
- `@mdocui/react@0.10.0` if React 19 is available, otherwise evaluate the web-component build;
- UI Studio-owned component definitions and renderers, using selected official shadcn components where useful;
- UI Studio-owned `onAction`, `onError`, persistence, and prose-rendering policy;
- contract tests for chunk boundaries, malformed tags, invalid props, cancellation, action authorization, and keyboard behavior.

Defer `@mdocui/ag-ui` until AG-UI 1.x is confirmed. Do not import Shadify or Excalidraw application code at this stage.

## Phase 2 — Add Excalidraw as an optional diagram capability

Include only if diagramming is a product requirement:

- run the MCP App as an isolated, version-pinned service or extract its server/widget boundary;
- use the current [CopilotKit runtime-level MCP Apps configuration](https://docs.copilotkit.ai/generative-ui/mcp-apps) and official MCP sandbox model;
- replace checkpoint REST and both synchronization paths with one authenticated, tenant-scoped, atomic UI Studio document flow;
- validate every element and reconcile tool descriptions, manifest, and schemas;
- enable model-context writes only for the audited first-party server;
- validate wildcard-message removal, CSP, export consent, fullscreen behavior, keyboard/focus behavior, and host-version compatibility.

## Phase 3 — Reconsider Shadify-inspired export, not the Shadify application

Keep Shadify itself reference-only. A later export feature should be built against UI Studio’s canonical AST with:

- independent final-document validation;
- proper AST-to-code generation and escaping;
- preserved action bindings;
- dependency/import planning;
- official shadcn registry/CLI integration where installation is desired;
- golden tests covering every component, nested children, strings, malformed nodes, partial streams, and target-project compilation.

**Final recommendation:** **mdocUI in Phase 1; Excalidraw Studio as a hardened optional Phase 2 service; Shadify as Phase 3 reference material only. Do not adopt any fork wholesale.**