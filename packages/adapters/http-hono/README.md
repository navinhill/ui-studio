# @navin_hill/http-hono

Hono HTTP surface for the platform: session/org-guarded REST routes, RFC 9457 problem responses (`application/problem+json`), and OAuth 2.1 + MCP mounting.

## Overview

`createHttpApp(options)` returns a Hono app that wires the `@navin_hill/core` domain (organizations, members/invitations, teams, roles, projects/tasks/shares, notifications/outbox, billing, agents/approvals, API keys, audit, content/SEO, commerce, platform admin) to an `AuthAdapter` and `RuntimeAdapter` from `@navin_hill/contracts` plus a `SystemsDb` from `@navin_hill/db`. The app is a standard Fetch handler that runs unchanged on Cloudflare Workers, Vercel, Netlify and Node. Choose it as the backend for a platform app or API; swap auth, database and runtime adapters underneath.

## Install

```sh
pnpm add @navin_hill/http-hono
```

Depends on `hono` (`^5.0.6`), `zod`, `@navin_hill/contracts`, `@navin_hill/core` and `@navin_hill/db`; also install one auth, runtime and database adapter. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createNoneAuth } from "@navin_hill/auth-none";
import { createMemoryDb } from "@navin_hill/db-memory";
import { createHttpApp } from "@navin_hill/http-hono";
import { createNodeRuntime } from "@navin_hill/runtime-node";
const { db } = await createMemoryDb();
export default createHttpApp({
  db,
  auth: createNoneAuth({ db }),
  runtime: createNodeRuntime({ trustProxy: false }),
  appUrl: "http://localhost:8787", // optional: origin for OAuth metadata and links
});
```

## Options (`HttpAppOptions`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `db`, `auth`, `runtime` | `SystemsDb`, `AuthAdapter`, `RuntimeAdapter` | required | Platform database; session/org resolution (`auth.handler` is forwarded at `/api/auth/*` when present); runtime reported by `/api/health`. |
| `mail`, `mailFrom`, `mailAppName`, `renderEmail`, `webhookSender` | outbox deps | - | Invitation and notification outbox delivery. |
| `billing`, `billingPlans`, `allowManualBilling`, `commerce` | `BillingGateway`, `readonly PlanDefinition[]`, `boolean`, `CommerceGateway` | `DEFAULT_PLANS`, `false` | Billing and commerce gateways; `allowManualBilling` enables `POST /api/orgs/:orgId/billing/subscription` for demos/tests. |
| `content`, `contentCollections`, `siteUrl` | `ContentAdapter`, `CollectionDefinition[]`, `string` | - | Content routes, RSS feed, sitemap and `robots.txt`. |
| `mcp` | `McpHttpEndpoint` | - | Mounted via `app.all("/mcp", ...)`. |
| `appUrl` | `string` | request origin | Origin used for OAuth metadata and links. |
| `approvalPolicy`, `toolRegistry` | `ApprovalPolicy`, `ToolRegistry` | core default, `createDefaultToolRegistry()` | Approvals for tool calls and the registry behind `/api/tools`, tool calls and approvals. |

## API

`createHttpApp(options: HttpAppOptions): HttpApp` returns a Hono app extended with `guardedRoutes: GuardedRoute[]` (`{ method, path, guard }`). Also exported: interfaces `HttpAppOptions`, `GuardedRoute`, `McpHttpEndpoint`; type re-exports `AuthAdapter`, `RuntimeAdapter`, `Session`; value re-exports `normalizeRequestedScopes`, `buildJsonLd`.

## Route groups

| Route group | Contents |
| --- | --- |
| `/api/health`, `/api/auth/*` | Health `{ ok, auth, runtime, production }` (public); `auth.handler` forwarded for all methods when present. |
| `/api/me`, `/api/orgs`, `/api/orgs/:orgId/*`, `/api/invites/*` | Session, org CRUD, activate/leave, members, invitations, teams, roles, projects, tasks, shares, notifications, preferences, webhooks, outbox, billing, agents, grants, approvals, tool calls, API keys, audit, org content; invitation preview and acceptance. |
| `/api/tools`, `/api/orgs/:orgId/tools/call`, `/api/admin/*` | Agent tool catalogue and execution; platform-admin stats, users, organizations, audit. |
| `/api/content/*`, `/api/commerce/*`, `/api/webhooks/*`, `/sitemap.xml`, `/robots.txt` | Public content, RSS feed (`/api/content/:collection/feed.xml`), sitemap, robots; public product list and checkout; billing and commerce webhooks. |
| `/.well-known/*`, `/oauth/*`, `/mcp` | OAuth 2.1 metadata, register/authorize/token/revoke, mounted MCP endpoint. |

## Notes

- Errors: `app.onError` turns a `DomainError` into an RFC 9457 problem response (`content-type: application/problem+json`) `{ type: "https://navin.hill/problems/<code>", title, status, detail, code }` with the error's status. Unhandled errors return 500 `{ type: "about:blank", title: "Internal Server Error", status: 500, detail: "Unexpected server error" }`; unknown routes return 404 with `type: "https://navin.hill/problems/not_found"` and `code: "not_found"`.
- Guards: every `/api/orgs/:orgId...` route is registered through `register()` and listed in `app.guardedRoutes`. Labels are `@member` (membership only), `@project:viewer|editor|admin|owner` (`assertProjectAccess`: org role, project membership or shares) or a permission key such as `organization:update`, `project:create`, `billing:manage`, `agent:approve`. Guards run before body parsing and validation. `POST /api/orgs/:orgId/activate` is listed as `@member`, requires `organization:read`, then calls `auth.activateOrganization(request, orgId)` (a no-op for adapters without persistent org state, such as `auth-none`).
- `POST /api/orgs/:orgId/tools/call`: `headless` defaults to `!interactiveDefault`, where interactive means session `authMethod` is `better-auth`, `none` or `oidc`; API-key, OAuth and agent sessions are headless by default. Optional integrations fail closed: billing checkout/portal return 400 and billing webhooks return 404 without `billing`, `POST .../billing/subscription` returns 404 unless `allowManualBilling` is true, `/api/webhooks/commerce` returns 404 without `commerce`, content routes return 400 `bad_request` without `content`, and `siteUrl` gates `robots.txt`, the sitemap and the feed.
- Invitations enqueue and dispatch outbox email (`limit: 5`) only when both `mail` and `renderEmail` are provided; delivery errors are logged and do not fail the request. Responses include `acceptPath: "/accept-invite?token=..."`.
- OAuth 2.1: `GET /.well-known/oauth-protected-resource` (and the `/mcp` suffix), `GET /.well-known/oauth-authorization-server`, `POST /oauth/register`, `GET|POST /oauth/authorize` (session required), `POST /oauth/token` (`authorization_code`, `refresh_token`), `POST /oauth/revoke`; the resource URL is `${baseUrl}/mcp`, where `baseUrl` is `appUrl` or the request origin. Tests cover authless, Better Auth cookie and full platform stacks (teams, roles, projects, billing, agents, content, commerce, admin, OAuth), including a check that every org route carries a guard.

## Related packages

- `@navin_hill/runtime-node`
- `@navin_hill/runtime-cloudflare`
- `@navin_hill/auth-better-auth`
