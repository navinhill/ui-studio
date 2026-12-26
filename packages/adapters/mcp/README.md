# @navin_hill/mcp

Stateless MCP server factory: JSON-RPC 2.0 `tools/list` and `tools/call` over the shared tool registry with scoped bearer auth and approval-aware execution.

## Overview

`createMcpServer(options)` returns a Fetch-style handler implementing MCP over Streamable HTTP JSON-RPC 2.0 (POST only). Each request resolves a bearer credential (API keys and OAuth access tokens by default, via core's `authenticateBearerCredential` bound to `resourceUrl`), lists only the tools allowed by the session's permissions, token scopes and `agentTool` flag, and runs calls through core's `executeToolCall` (effective permissions and agent grants, approval policy, audit). It does not implement an `@navin_hill/contracts` port; it is the HTTP surface over the core tool registry. Choose it to expose platform tools to MCP clients, typically mounted at `/mcp` by `@navin_hill/http-hono`, which also serves the OAuth 2.1 endpoints. Works on Workers and Node (no Node-specific APIs, no per-connection state).

## Install

```sh
pnpm add @navin_hill/mcp
```

Depends on `zod`, `@navin_hill/contracts`, `@navin_hill/core` and `@navin_hill/db`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createDefaultToolRegistry } from "@navin_hill/core";
import { createHttpApp } from "@navin_hill/http-hono";
import { createMcpServer } from "@navin_hill/mcp";

const mcp = createMcpServer({
  db,
  registry: createDefaultToolRegistry(),
  resourceUrl: "https://app.example.com/mcp", // canonical public URL; binds the OAuth audience
  approvalPolicy: { mode: "allowlist", allowlist: ["projects.create"] },
  // headless: true (default): approval-gated calls are resolved by the policy
});
const app = createHttpApp({
  db, auth, runtime, appUrl: "https://app.example.com",
  mcp, // mounts /mcp and exposes OAuth metadata/endpoints
});
```

## Options (`McpServerOptions`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `db` | `SystemsDb` | required | Bearer resolution, effective permissions and tool execution. |
| `registry` | `ToolRegistry` | required | Shared tool registry; only `agentTool: true` entries are exposed. |
| `resourceUrl` | `string` | required | Canonical public URL of the MCP endpoint (trailing slashes stripped); used for OAuth audience binding and metadata URL derivation. |
| `serverInfo`, `instructions` | `{ name?: string; version?: string }`, `string` | `{ name: "navin-mcp", version: "0.1.0" }` | `serverInfo` returned by `initialize`; `instructions` is included in that result when provided. |
| `authenticate` | `(request: Request) => Promise<McpAuthContext \| null>` | core `authenticateBearerCredential` | Custom bearer resolution; return `null` for 401. |
| `approvalPolicy`, `headless` | `ApprovalPolicy`, `boolean` | core default (deny), `true` | Policy passed to `executeToolCall` for gated tools; headless callers resolve approvals by that policy, while `headless: false` pauses and returns an approval request. |

## API

| Export | Description |
| --- | --- |
| `createMcpServer(options): McpServer` | `McpServer` exposes `resourceUrl` (normalized), `protectedResourceMetadataUrl`, `handleRequest(request)` and `handleRpc(message, auth)`. |
| `MCP_PROTOCOL_VERSION`, `JSON_RPC_ERROR_CODES` | `"2025-06-18"` (echoed when the client requests no version); error codes `parseError: -32700`, `invalidRequest: -32600`, `methodNotFound: -32601`, `invalidParams: -32602`, `internalError: -32603`. |
| Types | `McpServerOptions`, `McpAuthContext`, `McpToolDefinition`, `McpToolAnnotations`, `McpCallToolResult`, `McpTextContent`, `JsonRpcId`, `JsonRpcRequest`, `JsonRpcResponse`, `JsonRpcSuccessResponse`, `JsonRpcErrorResponse`, `JsonRpcErrorObject`. |

## Notes

- Transport: POST only; other methods get 405 with `Allow: POST`. A missing or invalid bearer returns 401 `{ error: "unauthorized", error_description: "A valid bearer token is required" }` with `WWW-Authenticate: Bearer resource_metadata="<protectedResourceMetadataUrl>"`, where that URL is `<resourceUrl origin>/.well-known/oauth-protected-resource`.
- Methods: `initialize`, `notifications/initialized`, `ping`, `tools/list`, `tools/call`; unknown methods return `-32601`. Notifications (no `id`) never get a response, and a payload that yields no responses returns `202` with an empty body. Batches (arrays) are supported; an empty batch returns `-32600`.
- Default authentication calls `authenticateBearerCredential(db, token, { resource: resourceUrl })`, which accepts API keys and OAuth access tokens; OAuth tokens minted for a different resource are rejected with 401, and a throwing `authenticate` is treated as unauthenticated.
- `tools/list` filters `registry.list({ agentToolOnly: true })` by `hasPermission(session.permissions, tool.permission)` and `scopeAllowsTool(auth.scopes, tool)`. Input schemas come from Zod via `z.toJSONSchema` (falling back to `{ type: "object" }`); annotations set `title` to the description, `readOnlyHint` for `risk: "read"` and `destructiveHint` for `risk: "destructive"`.
- `tools/call` requires an active organization (`session.orgId`), recomputes effective permissions (`computeEffectivePermissions` with scopes and agent id) and executes with `headless` and `approvalPolicy`. Unknown or non-agent tools return `-32602` ("Unknown tool"); a session without an active organization returns `-32603`. Results: executed calls return `content: [{ type: "text", text }]` (string output verbatim, otherwise JSON), `structuredContent` (objects as-is; scalars and arrays wrapped as `{ result }`) and `isError: false`; other receipts (denied, `approval_required`, failed) return `isError: true` with the full receipt JSON as text and in `structuredContent`.
- Approval behaviour: `headless: true` (default) evaluates approval-gated tools against `approvalPolicy` (default deny); `headless: false` returns an `approval_required` receipt with a pending approval, decidable through `@navin_hill/http-hono`'s `POST /api/orgs/:orgId/approvals/:approvalId/decide`. Agent attribution prefers `session.agent?.id`, then `auth.agent?.id`; unexpected exceptions become `-32603 "Internal error"` without details.

## Related packages

- `@navin_hill/http-hono`
- `@navin_hill/auth-oidc`
- `@navin_hill/auth-better-auth`
- `@navin_hill/auth-none`
