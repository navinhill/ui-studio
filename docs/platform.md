# Platform packages (auth, orgs, teams, RBAC, sharing, projects, billing, agents/MCP, content, commerce, admin)

The reusable backend/system layer for apps built with ui-studio: MakerKit-style feature packages backed by completely agnostic adapters. The word "systems" is not used in any package name.

- **Feature packages** — `@navin_hill/<feature>`: pure `.` entry + optional `./react` entry built on `@navin_hill/ui-studio` primitives and semantic tokens only (no styling forks). Domain logic lives in `@navin_hill/core`; feature packages re-export focused APIs and provide screens.
- **Adapter packages** — `@navin_hill/<port>-<provider>`: one port each, implementing a contract from `@navin_hill/contracts`. Adapters never import feature packages.
- **Config** - `navinhill.config.ts` (`defineConfig` from `@navin_hill/contracts`) consumed by `@navin_hill/cli` (`navin init`, `navin add|enable|stage|remove`, `navin profile add|list`, `navin scaffold`, `navin doctor`, `navin migrate`). See [install-flows.md](./install-flows.md).
- All packages are publishable (`publishConfig.access = "public"`, MIT) and release together through Changesets + the release workflow. Platform packages compile to `dist/` (ESM + `.d.ts`) on `prepack`, and `publishConfig` swaps `main`, `types`, `exports` and `bin` to `./dist/*` in the published tarball, so they run on plain Node and bundlers; workspace development, tests and typecheck keep resolving `src/*.ts`. See [Publishing](#publishing) for release auth and status.

## Package map

### Foundation (5)

| Package | What it is |
|---|---|
| `@navin_hill/contracts` | One permission registry (17 resources, `resource:action` keys), built-in role definitions, `ALL_PERMISSIONS`, `intersectPermissions`, `normalizePermissions`, `permissionsForScopes`; Zod schemas for every feature input; `Session` / `AuthAdapter` / `RuntimeAdapter` and all service ports (mail, storage, billing, commerce, sharing, content, webhooks, agents, policies, alerts); `MODE_PRESETS`, `defineConfig`, `validateConfig`; install-flow registries (`ARCHETYPES`, `CAPABILITY_PORTS`, `HORIZONTAL_APPS`, `DOMAIN_STUDIOS`, `APP_CATALOG`, `WEBSITE_TEMPLATES`), resolvers/mutations (`resolveCapabilities`, `setCapability`, `mergeConfigs`, `applyArchetypeDefaults`, `planPackages`, `installFlowIssues`) and deterministic config/env renderers. |
| `@navin_hill/db` | One Drizzle schema + embedded idempotent SQL migrations (`0001_initial`, `0002_platform_features`): Better Auth tables (user, session, account, verification, organization, member, invitation, team, teamMember, organizationRole), projects, project_members, resource_shares, tasks, audit_events, subscriptions, entitlements, usage_records, processed_webhooks, notifications, notification_preferences, outbox, webhook_endpoints, agents, agent_grants, api_keys, approvals, tool_calls, content_entries, products, prices, orders, order_items, oauth_clients/codes/access_tokens/refresh_tokens. Every tenant row carries `organization_id`. |
| `@navin_hill/core` | Pure domain core: permissions/roles, organizations/members/invitations, teams, resource sharing, policy engine, projects/members/tasks, notifications/outbox/webhooks/alerts, billing/entitlements/usage/webhooks, approval policy, agents/tools/API keys/approvals, OAuth 2.1 server, content service + SEO builders, commerce, admin, audit, tokens (PKCE/timing-safe), local owner, DomainError. |
| `@navin_hill/cli` | `navin` binary: `init` (6 archetypes, flavors, domain studios, apps, templates, capability specs, Pattern A profiles, 3-tier interactive wizard), `add|enable|stage|remove` (3-state lifecycle, alias/wrapper resolution, `--force` for enabled/dependent removal), `profile add|list`, `scaffold`, capability-aware `doctor`, profile-aware `migrate` (pglite / pg / neon-http / memory / none), JSON output, loads `navinhill.config.ts` via jiti; ships runnable project templates in `templates/`. |
| `@navin_hill/testing` | Database adapter contract suite (`runDbContractTests`) with randomized ids and fixtures, safe on a scratch database. |

### Features (11)

| Package | Entries | What it adds |
|---|---|---|
| `@navin_hill/access` | `.`, `./react` | Permission registry re-exports, `can`, `hasPermission`; `RoleBadge`, `RoleSelect`, `PermissionGate`, `RolesPanel` (dynamic roles). |
| `@navin_hill/auth` | `.`, `./react` | Session helpers; `SignInForm`, `SignUpForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `UserBadge`. |
| `@navin_hill/organizations` | `.`, `./react` | Org/member/invitation/team/role services; `OrgSwitcher`, `CreateOrganizationForm`, `OrganizationSettingsCard`, `MembersPanel`, `TeamsPanel`, `AcceptInvitationCard`. |
| `@navin_hill/projects` | `.`, `./react` | Projects, project members, shares and tasks; `ProjectList`, `CreateProjectForm`, `TaskBoard`, `ProjectMembersPanel`, `ProjectSharingPanel`. |
| `@navin_hill/billing` | `.`, `./react` | Plans, entitlements, usage, seat limits, checkout/portal/manual switch; `BillingPlansPanel`. |
| `@navin_hill/notifications` | `.`, `./react`, `./email` | Inbox, preferences, transactional outbox (retries/dead-letter), webhook endpoints, alerts; `./react` notification panels; `./email` React Email templates + `renderEmailTemplate`. |
| `@navin_hill/agents` | `.`, `./react` | Agents, grants, API keys, tool registry, approvals, tool calls; `AgentsPanel`, `ApiKeysPanel`, `ApprovalsPanel`, `ToolRunnerPanel`. |
| `@navin_hill/audit` | `.`, `./react` | Filterable audit trail + CSV export; `AuditLogPanel`. |
| `@navin_hill/content` | `.` (pure) | `defineCollection`, typed collections, entry service, sitemap/robots/RSS/JSON-LD/meta helpers. |
| `@navin_hill/commerce` | `.`, `./react` | Products, prices, orders, storefront checkout, fulfillment; `StorefrontPanel`, `CommerceAdminPanel`. |
| `@navin_hill/admin` | `.`, `./react` | Platform stats, users, organizations, bans, platform roles; `AdminPanel`. |

### Adapters (27)

| Port | Packages |
|---|---|
| **Auth** | `auth-better-auth` (Better Auth 1.7 + organization/teams/dynamic access control), `auth-none` (authless synthetic owner), `auth-oidc` (OIDC/JWT verifier: JWKS or static key, claim mapping, org claims). API-key auth is `createApiKeyAuthAdapter` in core, composed with `composeAuthAdapters`. |
| **Database** | `db-pglite` (filesystem, `memory://`, `idb://` browser IndexedDB), `db-memory`, `db-pg` (node-postgres), `db-neon` (Neon HTTP driver, Workers), `db-none` (static-mode read-only/absent marker). |
| **HTTP** | `http-hono` (Hono REST API + guards + RFC 9457 errors + OAuth/MCP mount; runs on Node, Workers, Vercel, Netlify). |
| **Runtime** | `runtime-node`, `runtime-cloudflare`, `runtime-vercel`, `runtime-netlify`. |
| **Mail** | `mail-console`, `mail-resend`, `mail-cloudflare`, `mail-smtp` (Nodemailer). |
| **Webhooks / alerts** | `notifications-webhook` (generic HMAC-signed, Slack, Discord). |
| **Billing / commerce** | `billing-stripe` (Checkout, Portal, signed webhooks, commerce), `billing-polar` (merchant of record, Standard Webhooks, commerce). |
| **Sharing** | `sharing-openfga` (ReBAC behind `SharingAdapter`; tables-based sharing lives in core). |
| **Content** | `content-files` (MDX/JSON filesystem, static/local), `content-db` (Drizzle `content_entries`, cloud). |
| **Storage** | `storage-memory`, `storage-local` (Node filesystem + `./browser` IndexedDB), `storage-s3` (S3/R2/MinIO, SigV4 via aws4fetch). |
| **MCP** | `mcp` (JSON-RPC `tools/list` / `tools/call` over the shared tool registry, OAuth bearer auth, approval-aware). |

### App

`apps/example` (`@navin_hill/example`, private) is the reference app proving browser, local authless, local Better Auth and cloud Worker modes with the same tabbed UI: General, Members, Access, Projects, Agents, Notifications, Content & store, Audit, Admin.

Dependency direction: `contracts` → `db` → `core` → `features` (`./react` also depends on `@navin_hill/ui-studio` + tokens); adapters implement contracts; composition roots (the example's `server/app.ts` `createExampleApp` shared by Node, Workers, Pages, Vercel and Netlify entries, plus `browser-backend.ts`) wire adapters into `createHttpApp` / the backend interface.

## Tenancy, identity and RBAC

- **Organization is the tenant; org sits above project.** Every user gets a personal org (`org_personal_<userId>`) on first session; team orgs are created with a unique slug. Teams (optional) live in Better Auth's `team` / `teamMember` tables; invitations may target a team.
- **Projects** live under the org (`projects.organization_id`, unique slug per org, creator added to `project_members` as owner). Project access = org role + explicit project role (`viewer` / `editor` / `owner`) + resource share level (`viewer` / `editor` / `admin`).
- **One permission registry** (`contracts/src/permissions.ts`) with 17 resources: `organization, member, invitation, team, ac, project, task, billing, notification, webhook, apiKey, agent, audit, content, commerce, storage, admin`. Built-in roles: `owner` = all, `admin` = all except `organization:delete`, `member` = read-mostly set. Dynamic roles are rows in `organization_roles` (created through the role service or Better Auth's dynamic access control) and expand through `loadCustomRoles` / `resolveRolePermissions`.
- **The same registry feeds every actor**: human sessions, API keys, agent grants, OAuth tokens and MCP scopes.
  - API keys: `nvk_*` plaintext shown once, SHA-256 hash stored in `api_keys`; scopes map through `permissionsForScopes`.
  - Agents: explicit grant rows (`agent_grants`) intersected with the owner's permissions (`computeEffectivePermissions` / `intersectPermissions`).
  - OAuth: access tokens `nvo_at_*`, rotating refresh tokens `nvo_rt_*`, authorization codes `nvo_code_*`; scopes → permissions via `permissionsForScopes`.
- **Sharing** is stored in `resource_shares` (subject type `user` | `team`, level, resource type/id); `createTablesSharingAdapter` implements `SharingAdapter`; `sharing-openfga` swaps in relationship-based authorization behind the same port.
- **Policies**: pure functional engine (`definePolicy`, `createPolicyEngine`, `allowDecision`, `denyDecision`) used for billing entitlements (`entitlementPolicy`, `usageLimitPolicy`) and approval checks; deny always wins.
- **Approval policy** (`approval-policy.ts`): `deny` | `allowlist` | `allow`, plus a deny-list that always wins; `isExactSingleCommand` and `validateAllowlist` keep allowlists exact. Tools flagged `requiresApproval` create an approval request instead of executing; `decideApproval` executes approved calls.
- **Guards & invariants**: HTTP routes check membership + permission for the route's org; last owner cannot be demoted/removed; only owners change ownership; invites are hashed, email-bound, expiring and single-use (re-accepting as the same member is idempotent); mutations write `audit_events`. `app.guardedRoutes` exposes registered routes so the platform test verifies every guarded route's permission is covered.

## Modes, auth and config

`NavinMode = "browser" | "local" | "cloud" | "static" | "hybrid"`. `MODE_PRESETS` supplies full defaults per mode (`runtime`, `database`, `auth`, `tenancy`, `sharing`, `features`, `mail`, `storage`); `defineConfig` merges overrides and `validateConfig` rejects inconsistent combinations (e.g. `auth: none` with `mode: cloud`, browser mode with a server database). DB adapter alias `neon-http` is canonical (legacy `neon` still accepted).

| Mode | Database | Auth | Notes |
|---|---|---|---|
| `browser` | `pglite` (`idb://`) | `none` | Everything runs in the tab; example promotes the local owner to `super_admin` so Admin is explorable. |
| `local` | `pglite` (file) | `better-auth` (or `none`) | Node server with email/password, org plugin, console mail. |
| `cloud` | `neon-http` / `pg` | `better-auth` / `oidc` | Workers/Vercel/Netlify/Node; Resend/SMTP/CF mail, S3/R2 storage, Stripe/Polar billing. |
| `static` | `none` | `none` | Read-only content/marketing sites via `content-files`. |
| `hybrid` | server DB + static content | `better-auth` / `oidc` | Preset for apps that combine a static marketing surface with an authenticated app. |

**Auth adapters**

- `auth-better-auth`: Drizzle adapter + `organization` plugin (ac built from the registry, built-in roles, dynamic access control, teams), email verification/reset callbacks, rate limit and plugin passthrough; exposes `getSession`, handler and `activateOrganization` (Better Auth `setActiveOrganization`).
- `auth-none`: authless single local owner; active org via `x-active-org-id`; reloads the session every request so role/ban changes apply immediately; optional `user.platformRole` for demos.
- `auth-oidc`: verifies bearer tokens (JWKS or static key via `jose`), maps claims to the same `Session`; org claims supported.
- API keys: `createApiKeyAuthAdapter` + `composeAuthAdapters(primary, ...fallbacks)` checks `Authorization: Bearer nvk_…` / `x-api-key` before the primary adapter.

**Session contract**: `AuthAdapter.getSession(request) → Session | null` with `user`, `orgId`, `org`, `roles`, `permissions`, `authMethod` (`better-auth` | `none` | `oidc` | `api-key`), plus `platformRole` and optional `apiKeyId` / `impersonatedBy`.

## Feature capabilities

- **Billing** — `DEFAULT_PLANS` (`free`, `pro` $29/mo or $290/yr, `enterprise`), entitlement values with typed parse/stringify, `startCheckout`, `openBillingPortal`, `applySubscriptionSnapshot`, `recordUsage` / `getUsageSummary`, `checkSeatLimit`, `handleBillingWebhook` with idempotency via `processed_webhooks`. Manual plan switching is available when the server sets `allowManualBilling` (used by the example demo).
- **Notifications** — in-app notifications, per-user preferences, transactional outbox with retries and dead-lettering, dispatch over mail and webhook endpoints, `notify`, `notifyOrgAdmins`, `raiseAlert`. `@navin_hill/notifications/email` renders 8 React Email templates (`invitation`, `verify_email`, `password_reset`, `magic_link`, `otp`, `welcome`, `notification`, `alert`) through `renderEmailTemplate`; token-driven theme values are inlined for email clients.
- **Agents & MCP** — `defineTool` / `createToolRegistry` / `createDefaultToolRegistry` (default tools: `projects.list`, `projects.create`, `projects.update`, `tasks.list`, `tasks.create`, `audit.list`); grants + effective-permission intersection; `executeToolCall` enforces permission, agent scope and approval policy; approvals and tool-call receipts are auditable. OAuth 2.1 authorization server: dynamic client registration (`POST /oauth/register`), consent (`GET/POST /oauth/authorize`, PKCE S256), `POST /oauth/token` (code + rotating refresh), `POST /oauth/revoke`, discovery documents (`/.well-known/oauth-authorization-server`, `/.well-known/oauth-protected-resource[/mcp]`). `@navin_hill/mcp` serves JSON-RPC at `/mcp` (`tools/list`, `tools/call`) using the same registry, bearer auth and approval policy.
- **Content & SEO** — typed collections (`defineCollection`) with Zod schemas, `createContentService` over `ContentAdapter`, scope convention: public content reads `global`, org CMS reads `org:<orgId>`; `content-files` (MDX/JSON on disk) and `content-db` (`content_entries`). SEO builders: `buildSitemap`, `buildRobots`, `buildRss`, `buildJsonLd`, `renderMetaTags`; the HTTP adapter mounts `/sitemap.xml`, `/robots.txt`, `/api/content/:collection`, `/api/content/:collection/:slug`, `/api/content/:collection/feed.xml`.
- **Commerce** — products + prices, storefront listing, checkout sessions (`createCommerceCheckout`), orders and items, paid fulfillment (`markOrderPaid`, `handleCommerceWebhook`); Stripe and Polar gateways implement both billing and commerce ports.
- **Admin & audit** — platform roles `user` | `admin` | `super_admin`; `getPlatformStats`, `listPlatformUsers`, `updatePlatformUser` (platform role, ban/unban with reason), `listPlatformOrganizations`, `listUserOrganizations`; bans are enforced in session loading. Admin routes require a platform admin; destructive user management requires `super_admin`. Audit log supports filters and `exportAuditEventsCsv` (`GET /api/orgs/:orgId/audit?format=csv`).

## HTTP API (`@navin_hill/http-hono`)

`createHttpApp({ db, auth, runtime, mail?, mailFrom?, mailAppName?, renderEmail?, webhookSender?, billing?, commerce?, allowManualBilling?, content?, contentCollections?, siteUrl?, mcp?, toolRegistry?, approvalPolicy?, appUrl? })` returns a Hono app. Errors are RFC 9457 problem responses with `content-type: application/problem+json` (`type, title, status, detail, code`); domain errors map 1:1; unknown errors return 500 without leaking details. Sensitive routes are registered with a permission guard (or `@member` / `@project:viewer|editor|admin|owner`); `app.guardedRoutes` lists them for coverage tests.

| Area | Routes |
|---|---|
| Health / auth | `GET /api/health`, `ALL /api/auth/*` (when the auth adapter has a handler) |
| Session & orgs | `GET /api/me`, `GET/POST /api/orgs`, `POST /api/orgs/:orgId/activate`, `PATCH/DELETE /api/orgs/:orgId`, `POST /api/orgs/:orgId/leave` |
| Members & invites | `GET /api/orgs/:orgId/members`, `PATCH/DELETE /api/orgs/:orgId/members/:memberId`, `GET/POST /api/orgs/:orgId/invitations`, `DELETE /api/orgs/:orgId/invitations/:invitationId`, `GET /api/invites/:token`, `POST /api/invites/accept` |
| Teams | `GET/POST /api/orgs/:orgId/teams`, `GET/PATCH/DELETE /api/orgs/:orgId/teams/:teamId`, `GET/POST /api/orgs/:orgId/teams/:teamId/members`, `DELETE /api/orgs/:orgId/teams/:teamId/members/:userId` |
| Dynamic roles | `GET/POST /api/orgs/:orgId/roles`, `PATCH/DELETE /api/orgs/:orgId/roles/:roleName` |
| Projects, tasks, sharing | `GET/POST /api/orgs/:orgId/projects`, `GET/PATCH/DELETE /api/orgs/:orgId/projects/:projectId`, `GET/POST /api/orgs/:orgId/projects/:projectId/members`, `DELETE …/members/:userId`, `GET/POST /api/orgs/:orgId/projects/:projectId/shares`, `DELETE …/shares/:shareId`, `GET/POST /api/orgs/:orgId/projects/:projectId/tasks`, `PATCH/DELETE …/tasks/:taskId` |
| Notifications | `GET/POST /api/orgs/:orgId/notifications`, `PATCH …/notifications/:notificationId`, `GET/PUT /api/orgs/:orgId/notification-preferences`, `GET/POST /api/orgs/:orgId/webhooks`, `DELETE …/webhooks/:webhookId`, `GET /api/orgs/:orgId/outbox`, `POST /api/orgs/:orgId/outbox/dispatch` |
| Billing | `GET /api/orgs/:orgId/billing`, `POST …/billing/checkout`, `POST …/billing/portal`, `POST …/billing/subscription`, `POST …/billing/usage`, `POST /api/webhooks/billing[/:provider]` |
| Agents & tools | `GET/POST /api/orgs/:orgId/agents`, `GET/PATCH/DELETE …/agents/:agentId`, `GET/POST …/agents/:agentId/grants`, `DELETE …/grants/:permission`, `GET /api/tools`, `POST /api/orgs/:orgId/tools/call`, `GET /api/orgs/:orgId/approvals`, `GET …/approvals/:approvalId`, `POST …/approvals/:approvalId/decide`, `GET /api/orgs/:orgId/tool-calls` |
| API keys & audit | `GET/POST /api/orgs/:orgId/api-keys`, `DELETE …/api-keys/:apiKeyId`, `GET /api/orgs/:orgId/audit` (JSON or `?format=csv`) |
| Content & SEO | `GET/POST /api/orgs/:orgId/content`, `PUT/DELETE /api/orgs/:orgId/content/:collection/:slug`, `GET /api/content/:collection`, `GET /api/content/:collection/:slug`, `GET /api/content/:collection/feed.xml`, `GET /sitemap.xml`, `GET /robots.txt` |
| Commerce | `GET /api/commerce/products`, `POST /api/commerce/checkout`, `POST /api/webhooks/commerce`, `GET/POST /api/orgs/:orgId/commerce/products`, `PATCH/DELETE …/products/:productId`, `GET /api/orgs/:orgId/commerce/orders` |
| Admin | `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:userId`, `GET /api/admin/organizations`, `GET /api/admin/audit` |
| OAuth & MCP | `POST /oauth/register`, `GET/POST /oauth/authorize`, `POST /oauth/token`, `POST /oauth/revoke`, `GET /.well-known/oauth-authorization-server`, `GET /.well-known/oauth-protected-resource[/mcp]`, `ALL /mcp` |

## Example app (`apps/example`)

```sh
pnpm --filter @navin_hill/example dev                  # browser: PGlite idb:// + authless → http://127.0.0.1:4340
pnpm --filter @navin_hill/example build                # static browser build → dist/
pnpm --filter @navin_hill/example build:http           # UI wired to the HTTP API → dist-http/
pnpm --filter @navin_hill/example server               # local authless: Hono + PGlite file → http://localhost:8787
pnpm --filter @navin_hill/example server:better-auth   # local Better Auth: sign-up/sign-in + org plugin
pnpm --filter @navin_hill/example dev:http             # Vite dev with /api proxy to 8787
pnpm --filter @navin_hill/example worker:dry-run       # Cloudflare Workers dry-run bundle (Neon + Better Auth + MCP)
pnpm --filter @navin_hill/example deploy               # wrangler deploy (Worker + dist-http assets; needs CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID)
pnpm --filter @navin_hill/example pages:build          # Cloudflare Pages dist-pages/ (SPA + _worker.js + _routes.json)
pnpm --filter @navin_hill/example deploy:pages         # wrangler pages deploy dist-pages (project navin-example-pages)
pnpm --filter @navin_hill/example netlify:build        # Netlify dist-netlify/ (publish/ SPA + functions/api.mjs)
pnpm --filter @navin_hill/example vercel:build         # Vercel Build Output (.vercel/output)
```

Environment flags: `AUTH` / `--auth none|better-auth` (local server, default `none`), `PORT`, `APP_URL`, `PGLITE_DATA_DIR`, `BETTER_AUTH_SECRET`, `DEMO_PLATFORM_ADMIN=true` (promote the local authless owner to `super_admin` so the Admin tab is explorable), `MAIL_FROM`, `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`, `POLAR_ACCESS_TOKEN` + `POLAR_WEBHOOK_SECRET`; Cloud env adds `DATABASE_URL`, `AUTH_MODE`, `RESEND_API_KEY`, `SEND_EMAIL` (Cloudflare `send_email` binding, takes precedence over Resend), `ALLOW_MANUAL_BILLING`. Every server/edge target uses the same `server/app.ts` composition root: mail is the Cloudflare binding → Resend → console, and the entry only chooses the runtime, database handle (Neon HTTP or PGlite) and env source.

Cloud deployments are live from the same `server/app.ts` source and Neon project `navin-platform-example`: Cloudflare Workers <https://navin-example.navin-hill.workers.dev>, Cloudflare Pages <https://navin-example-pages.pages.dev>, Vercel <https://navin-example-vercel.vercel.app> and Netlify <https://navin-example-netlify.netlify.app>. Cloudflare account `navin_hill`, Resend domain `mail.navinhill.com`. Run migrations with `navin migrate` (`database: "neon-http"`) or `migrate(db)`. The Worker config's `run_worker_first` routes `/api/*`, `/oauth/*`, `/.well-known/*`, `/mcp`, `/sitemap.xml` and `/robots.txt` to the Worker before the SPA fallback; Pages uses the same routes via `_routes.json`, Netlify via Functions v2 `config.path`, and Vercel via `config.json` routes. See `apps/example/README.md` for per-target build/deploy commands and env vars.

## CLI (`@navin_hill/cli`)

```sh
navin init [dir] [--archetype apps|website|store|tool|ui-studio|studio] [--flavor <id>]
           [--studio <domain-studio>] [--apps a,b,c] [--template <slug>] [--theme <preset>]
           [--authoring bundled|dev-only|stripped] [--mode browser|local|cloud|static|hybrid]
           [--runtime cloudflare|vercel|netlify|node] [--database ...] [--auth ...] [--mail ...] [--storage ...]
           [--capability <port=state[:adapter[:fallback]][@scope]>]... [--scope <port>=shared|per-profile]...
           [--profile <name>] [--config-only] [--interactive] [--force] [--dry-run] [--json]
navin add|enable|stage|remove <capability|package> [--state ...] [--adapter <id>] [--fallback mock|hidden]
           [--scope shared|per-profile] [--force] [--config <file> | --profile <name>] [--dry-run] [--json]
navin profile add <name> [--theme <preset>] [--apps a,b] [--authoring <mode>] [--capability ...] [--force] [--json]
navin profile list [--json]
navin scaffold [--config <file> | --profile <name>] [--json]
navin doctor [--config navinhill.config.ts | --profile <name>] [--json]
navin migrate [--config navinhill.config.ts | --profile <name>] [--data-dir ./.data/navin] [--json]
```

`init` writes `navinhill.config.ts` + `src/generated.ts` from an archetype/mode preset plus overrides and scaffolds a runnable project; `doctor` validates the config (including the 16-port capability lifecycle, staged fallbacks, adapter/mode conflicts, capability dependencies and env requirements per profile) and reports optional peer adapters; `migrate` applies embedded migrations to PGlite (file or `memory://`), Postgres (`pg`), Neon HTTP or no-op (`none`) using the resolved database `activeAdapter`.

### Install flows, scaffolds & Studio GUI (2026-12-28)

- **Archetypes & scaffolds** - `apps`, `store`, `ui-studio` and `studio` scaffold a slop-free React "Project Console" (landing = default app or Capabilities, Runtime, Theme Studio + selected apps; zero dev copy, icon-only actions, theme-surface drawers/code blocks) on a deterministic port (4400-4459); `local`/`hybrid` modes add a dynamic-adapter Hono server (`server/app.ts`, `server/node.ts`) serving the built UI plus `/api/project/health` and `/api/project/status`; `browser`/`static` build client-only bundles. `website` scaffolds a real `@navin_hill/ui-studio-templates` site (Tailwind v4 bridge + asset copy script); `tool` scaffolds a headless Hono API/MCP/CLI project.
- **Capability lifecycle** - 16 ports (`auth`, `db`, `storage`, `organizations`, `access`, `telemetry`, `mail`, `notifications`, `billing`, `commerce`, `content`, `agents`, `audit`, `admin`, `runtime`, `offline`) with `absent | staged | enabled` state, `per-profile | shared` scope, adapter + staged fallback (`mock | hidden`); legacy `NavinConfig` fields stay in sync and missing `capabilities` resolve from them. Pattern A profiles use `navin profile add` (`profiles/<name>.ts` extending `../navinhill.config.ts`).
- **Studio GUI** - `#/apps/installer` (3-tier installer + deterministic config/env/package/preflight inspector) and `#/apps/mission-control` (capability matrix + live `navin doctor`, profiles/deployments, signals/outbox, OAuth/API keys/MCP policy). Both consume `@navin_hill/contracts` registries/renderers so the GUI and CLI emit identical `navinhill.config.ts` and `.env.example`.
- **Verification** - local pre-publish smoke across all 6 archetypes, 5 modes, Pattern A profiles, browser/server runtimes and CLI lifecycle mutations; published self-install verification in [install-flows.md](./install-flows.md#9-implementation-status-2026-12-28).

## Verification (2026-12-26)

- **Unit / integration tests** (29 suites, 150 tests, all green): contracts 5, core 8, http-hono 4 (route guard coverage + full-stack flows incl. Better Auth stack), auth-oidc 12, billing-stripe 11, billing-polar 11, sharing-openfga 12, mcp 9, notifications-webhook 8, storage-s3 7, content-files 7, content-db 6, mail-resend 6, mail-smtp 6, db-pglite 5, storage-local 5, db-memory 4, cli 4, db-none 3, storage-memory 3, mail-cloudflare 3, notifications email templates 3, mail-console 2, db-pg 1, db-neon 1, runtime-node / -cloudflare / -vercel / -netlify 1 each.
- **Typecheck**: `pnpm -r typecheck` green across the whole workspace.
- **Builds**: `pnpm build:platform` compiles all 43 platform packages to `dist/` (`43 packages built, 0 failed`); `build` (browser) and `build:http` succeed; `wrangler deploy --dry-run` succeeds for the Worker.
- **Published artifacts (npm, 0.2.1)**: all 43 `@navin_hill/*` platform packages are `latest` at `0.2.1`, MIT, with `main`/`types`/`exports` (and the CLI `bin`) pointing into `dist/`. A fresh `npm install` of all 43 packages from the registry on plain Node 26 verified all 43 with `dist` entry points; copied platform + http-hono tests passed 4/4; the published CLI passed `navin --help`, `navin init`, `navin doctor` (reports missing `BETTER_AUTH_SECRET`, ready when set) and `navin migrate` on a directory without `.data/` (2 migrations, 97 statements, 37 tables; rerun is a no-op).
- **Browser (Playwright, Edge)**: full tabbed flow verified in three real runs after the final fixes, each ending with a reload-persistence check and zero console errors:
  1. local authless HTTP (PGlite file) + `DEMO_PLATFORM_ADMIN=true` — create org (header switches to the new org), invite, create team + add member, create dynamic role, create project + task moves, team share, create agent + grant + tool call → approval → approve & run → executed, API key create + revoke, test notification, manual Pro switch, publish content entry, add store product, audit trail shows `agent.approval_approved` + `commerce.product_created`, Admin tab, projects + reload persistence. Screenshot: `apps/example/.data/verify-platform-project.png`.
  2. local Better Auth HTTP — sign up, personal org, create org, same feature flow, audit, reload, sign out, sign in, switch to the agency org, projects persist. Screenshot: `apps/example/.data/verify-platform-ba.png`.
  3. browser mode (in-tab PGlite + IndexedDB via `build` + `vite preview`) — same flow with Admin tab and reload persistence. Screenshot: `apps/example/.data/verify-platform-browser.png`.
- **Live deployment** (<https://navin-example.navin-hill.workers.dev>, Cloudflare Workers + Neon + Resend + R2):
  - Neon: `navin migrate` applied 2 migrations / 97 statements / 37 tables to project `navin-platform-example`; the `db-pg` and `db-neon` contract suites pass 4/4 each against the live Neon database.
  - Worker E2E: 19/19 steps — health, SPA, OAuth discovery, robots, unauthenticated 401, Better Auth sign-up/sign-in, org create + activate, team/role/project/task/share, notifications/preferences/webhooks/outbox, manual Pro billing + usage, agents + grants + approvals + API-key scopes, audit JSON + CSV, content draft → publish with public feed/sitemap, commerce product, OAuth 2.1 DCR → consent → PKCE token, MCP `initialize`/`tools/list`/`tools/call` with OAuth bearer and scoped API key, admin 403 for non-admins. A promoted `super_admin` exercised `/api/admin/stats`, users, organizations, audit and user role updates.
  - Mail: Resend domain `mail.navinhill.com` is verified (DKIM/SPF records added in Cloudflare DNS); `@navin_hill/mail-resend` live send returned a message id that Resend reports `delivered`; a Worker invite rendered React Email and sent through Resend; `@navin_hill/mail-smtp` sent through `smtp.resend.com:465`.
  - Storage: `@navin_hill/storage-s3` live against Cloudflare R2 — put/head/get/list/signed GET/signed PUT/delete and key-traversal rejection; the bucket was left clean.
  - Worker UI (Playwright, Edge against the deployed URL): 20/20 steps — sign-up, personal org, create org, invite, team + member, dynamic role, project + task moves, team share, agent + approval + executed tool call, API key create/revoke, test notification, manual Pro switch, content publish, store product, audit trail, reload persistence, sign out, sign in, org switch, projects still present; zero unexpected console errors.
  - OpenFGA (local server v1.23.1, memory store): `@navin_hill/sharing-openfga` write/check/list/remove verified against a real server (identity and `typeMap` stores, admin → editor → viewer hierarchy). Live testing found that OpenFGA rejects a Write that deletes a non-existent tuple, so `remove()` was fixed to read the subject/object tuples and delete only the relations that exist (0.2.2, 12 unit tests) and re-verified live from the published 0.2.2 tarball.
  - OIDC (real `oidc-provider` v9 server, RS256): `@navin_hill/auth-oidc` read discovery + remote JWKS, verified a provider-issued client-credentials access token, mapped it to `oidc_<sub>` (personal org, owner, 54 permissions, `authMethod: "oidc"`), and rejected missing, malformed, foreign-signed and wrong-audience tokens.
  - Stripe live mode: `@navin_hill/billing-stripe` created real subscription and one-time Checkout Sessions (verified through the Stripe API, then expired) and a Billing Portal session; a temporary webhook endpoint delivered real `customer.created` and `checkout.session.expired` events to a temporary Worker sink whose `parseWebhook` verified the Stripe signatures and normalized `checkout.session.expired` to `order.failed` with the order id, while a forged signature was rejected. The endpoint, sink Worker, temporary product/price, customer and sessions were cleaned up afterwards.
- **Shared example composition** (`apps/example/server/app.ts`, 2026-12-27): `createExampleApp` is the single composition root for Node, Workers, Pages, Vercel and Netlify; each entry only selects the runtime, database handle and env source. Build scripts share `scripts/lib/example-build.mjs` (theme + `build:http` static build, static copy, esbuild server bundler).
- **Vercel deployment** (<https://navin-example-vercel.vercel.app>, Vercel team `studio-jami`): prebuilt Build Output from `pnpm --filter @navin_hill/example vercel:build` — esbuild-bundled `server/vercel.ts` (shared `createExampleApp` + `createNeonDb` + `createVercelRuntime`; Web-standard named `fetch` handler), static `dist-http`, and routes for `/api/*`, `/oauth/*`, `/.well-known/*`, `/mcp`, `/sitemap.xml`, `/robots.txt` with SPA fallback. Live API E2E 19/19 and Playwright UI 20/20 against the Vercel URL; `/api/health` reports `runtime: "vercel"`, `production: true`.
- **Cloudflare Pages deployment** (<https://navin-example-pages.pages.dev>, Cloudflare account `navin_hill`, project `navin-example-pages`, classic Pages created explicitly with `--force` because Wrangler 4.177 delegates agent-created Pages projects to Workers): `pnpm --filter @navin_hill/example pages:build` writes `dist-pages` with the static SPA, the `wrangler deploy --dry-run` workerd/`nodejs_compat` bundle of `server/worker.ts` as `_worker.js`, and `_routes.json` limiting Worker invocation to app routes (static assets served directly by Pages). In advanced mode the Worker delegates non-app paths to `env.ASSETS`. Production env vars include `ENVIRONMENT=production`; `APP_URL` falls back to the request origin. Live API E2E 19/19 and Playwright UI 20/20; `/api/health` reports `runtime: "cloudflare"`, `production: true`; OAuth issuer is `https://navin-example-pages.pages.dev`.
- **Netlify deployment** (<https://navin-example-netlify.netlify.app>, Netlify team `jamesnavinhill`, site `navin-example-netlify`): `pnpm --filter @navin_hill/example netlify:build` writes `dist-netlify/publish` (static SPA + `_redirects`) and `dist-netlify/functions/api.mjs` (esbuild ESM bundle of `server/netlify.ts`, shared `createExampleApp` + `createNeonDb` + `createNetlifyRuntime`, Web-standard default handler with `config.path` for app routes); deployed with `npx netlify@latest deploy --prod --no-build --dir ... --functions ...` from `apps/example` (running from the monorepo root makes the CLI list every workspace package and abort). Netlify Functions only receive user-defined env vars at runtime, so the site sets `APP_URL` and `NODE_ENV=production` alongside the database/mail variables. Live API E2E 19/19 and Playwright UI 20/20; `/api/health` reports `runtime: "netlify"`, `production: true`.
- **Cloudflare `send_email` / `mail-cloudflare` live check** (eucordia.org zone, Cloudflare account `navin_hill`): a temporary Worker with an unrestricted `[[send_email]] name = "SEND_EMAIL"` binding ran the published `@navin_hill/mail-cloudflare@0.2.1` from a fresh npm consumer. `send()` returned `{ messageId, provider: "cloudflare" }` for real sends from `no-reply@mail.eucordia.org` to the verified destinations `eucordia@navinhill.com` and `keikis@navinhill.com` (also with `cc` + `replyTo` + headers); a real binding rejection (`E_SENDER_DOMAIN_NOT_AVAILABLE` for an unowned sender domain, `E_VALIDATION_ERROR` for a malformed recipient) and adapter validation (empty subject) were normalized to permanent `MailDeliveryError` with `provider: "cloudflare"`. The temp Worker was deleted afterwards.
- **Cloudflare Workers + Vercel + Pages + Netlify re-verification after refactor**: all four targets report 19/19 API E2E and 20/20 browser steps against the live URLs with screenshots `verify-platform-live-{worker,pages,vercel,netlify}-ba.png` and zero unexpected console errors.
- **Not live-tested**: Polar live checkout + webhooks (Polar declined the media-gen account at signup; adapter remains covered by 11 contract tests and the CLI/config surface) and npm OIDC trusted publishers (interactive 2FA on npmjs.com — the Release workflow uses the `NPM_TOKEN` fallback until saved).

## Publishing

- `scripts/release-packages.mjs` lists 45 publishable packages in dependency order: the 43 platform packages under `packages/foundation/*`, `packages/adapters/*`, `packages/features/*`, plus the preserved `@navin_hill/ui-studio` / `@navin_hill/ui-studio-shell` (0.1.6, source-only).
- Platform packages build to `dist/` on `prepack` (`tsc -p tsconfig.build.json`) and `publishConfig` swaps `main`, `types`, `exports` and the CLI `bin` to `./dist/*` in the tarball, so published packages run on plain Node and bundlers while the workspace keeps resolving `src/`. `pnpm build:platform` builds all 43 locally.
- A changeset lists every changed package. When it lands on `main`, the Changesets workflow runs `pnpm changeset version`, commits version bumps + per-package `CHANGELOG.md`, and dispatches `release.yml`.
- `release.yml` runs `pnpm -r typecheck`, then iterates the package list: versions already on npm are skipped (`npm view --prefer-online`); new versions publish via `pnpm --filter <name> publish --access public --no-git-checks` (pnpm rewrites `workspace:*` deps and runs `prepack`), with already-published conflicts tolerated. Tagging creates `<name>@<version>` + a GitHub release from the `CHANGELOG.md` first section, polling npm with `--prefer-online` and a 10 s backoff (up to 2 minutes) because npm's read path can lag a fresh publish by several minutes. The legacy fixed-version `v<version>` tag/release for ui + shell is unchanged.
- **npm auth**: OIDC trusted publishing (`id-token: write`, environment `npm-publish`) is the primary path, but npm only lets an interactive 2FA browser session save a trusted publisher for a package (`npm trust github` is refused for granular tokens). Until trusted publishers are saved on npmjs.com (owner `navinhill`, repository `ui-studio`, workflow `release.yml`, environment `npm-publish`, allowed actions `publish` + `dist-tag`), `release.yml` authenticates with the `NPM_TOKEN` repository secret (owner token); pnpm logs `Skipped OIDC: ... 404` once per package and then publishes with the token. Once every package has a trusted publisher, delete the `NPM_TOKEN` secret and the OIDC path takes over.
- **Status**: the 43 platform packages were bootstrapped at `0.2.0` with the owner token, then `0.2.1` (dist builds + `db-pglite` / `storage-s3` fixes) was published by the Release workflow through the `NPM_TOKEN` fallback, with 43 per-package tags and GitHub releases. `@navin_hill/ui-studio` / `@navin_hill/ui-studio-shell` remain at `0.1.6`.
- **First-publish bootstrap (one-time per new package name)**: npm cannot configure a trusted publisher before the package exists, so the workflow skips unknown names with a notice. Publish the new package once with an npm owner token, then save its trusted publisher as above. `pnpm pack` / `pnpm --filter <name> publish --dry-run` works locally without auth to inspect the tarball.

## Known limits and follow-ups

- SSO/SCIM and hybrid static/cloud sync are not built; `auth-oidc` (JWT verification against a real `oidc-provider` JWKS) and `sharing-openfga` (real OpenFGA v1.23.1 server) are live-verified, while SSO flows and tenant-namespaced OpenFGA models remain host responsibilities.
- Live-verified adapters: Neon (`db-pg`, `db-neon`), Cloudflare Workers, Cloudflare Pages (advanced-mode `_worker.js`), Vercel and Netlify hosting (`runtime-cloudflare`, `runtime-vercel`, `runtime-netlify`), Better Auth, Resend, SMTP via Resend, Cloudflare `send_email` (`mail-cloudflare` via eucordia.org), Cloudflare R2 storage, React Email templates, OAuth 2.1 + MCP, OpenFGA, OIDC/JWKS (real `oidc-provider`), Stripe live-mode Checkout/Portal/real webhook delivery. Not live-tested: Polar live checkout + webhooks (Polar declined the media-gen account), npm OIDC trusted publishers (interactive 2FA on npmjs.com — `NPM_TOKEN` fallback in use).
- npm OIDC trusted publishers still require an interactive 2FA session; until they are saved, releases use the `NPM_TOKEN` secret fallback.
- Browser mode (in-tab PGlite over IndexedDB) is a single-tab demo backend: the first load of a fresh database runs initdb + migrations (~15 s in headless Edge), reloads reuse IndexedDB (~3 s), and workspace refreshes run 17 aggregated queries with memoized session/org-access resolution (about 2.5 s per mutation). Production browser apps should use the HTTP backend.
- `packages/ui` Tabs default layout variants do not match Base UI's `data-orientation` attributes in the demo, so `apps/example` applies explicit tab trigger/list classes; the Admin and feature panels do not depend on Tabs.
- `packages/ui` and `packages/shell` remain untouched at `0.1.6` for `studio-admin`; the v1.0.0 consolidation path is documented in [publishing.md](./publishing.md).
