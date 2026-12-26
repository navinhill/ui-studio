# Platform packages (auth, orgs, teams, RBAC, sharing, projects, billing, agents/MCP, content, commerce, admin)

The reusable backend/system layer for apps built with ui-studio: MakerKit-style feature packages backed by completely agnostic adapters. The word "systems" is not used in any package name.

- **Feature packages** — `@navin_hill/<feature>`: pure `.` entry + optional `./react` entry built on `@navin_hill/ui-studio` primitives and semantic tokens only (no styling forks). Domain logic lives in `@navin_hill/core`; feature packages re-export focused APIs and provide screens.
- **Adapter packages** — `@navin_hill/<port>-<provider>`: one port each, implementing a contract from `@navin_hill/contracts`. Adapters never import feature packages.
- **Config** — `navinhill.config.ts` (`defineConfig` from `@navin_hill/contracts`) consumed by `@navin_hill/cli` (`navin init`, `navin doctor`, `navin migrate`).
- All packages are publishable (`publishConfig.access = "public"`, MIT) and release together through Changesets + the OIDC release workflow. They ship TypeScript source (`exports` resolve to `./src/*.ts`), the same convention as `@navin_hill/ui-studio`. See [Publishing](#publishing) for the first-publish bootstrap.

## Package map

### Foundation (5)

| Package | What it is |
|---|---|
| `@navin_hill/contracts` | One permission registry (17 resources, `resource:action` keys), built-in role definitions, `ALL_PERMISSIONS`, `intersectPermissions`, `normalizePermissions`, `permissionsForScopes`; Zod schemas for every feature input; `Session` / `AuthAdapter` / `RuntimeAdapter` and all service ports (mail, storage, billing, commerce, sharing, content, webhooks, agents, policies, alerts); `MODE_PRESETS`, `defineConfig`, `validateConfig`. |
| `@navin_hill/db` | One Drizzle schema + embedded idempotent SQL migrations (`0001_initial`, `0002_platform_features`): Better Auth tables (user, session, account, verification, organization, member, invitation, team, teamMember, organizationRole), projects, project_members, resource_shares, tasks, audit_events, subscriptions, entitlements, usage_records, processed_webhooks, notifications, notification_preferences, outbox, webhook_endpoints, agents, agent_grants, api_keys, approvals, tool_calls, content_entries, products, prices, orders, order_items, oauth_clients/codes/access_tokens/refresh_tokens. Every tenant row carries `organization_id`. |
| `@navin_hill/core` | Pure domain core: permissions/roles, organizations/members/invitations, teams, resource sharing, policy engine, projects/members/tasks, notifications/outbox/webhooks/alerts, billing/entitlements/usage/webhooks, approval policy, agents/tools/API keys/approvals, OAuth 2.1 server, content service + SEO builders, commerce, admin, audit, tokens (PKCE/timing-safe), local owner, DomainError. |
| `@navin_hill/cli` | `navin` binary: `init` (presets + overrides, `--force`, `--dry-run`), `doctor` (env/adapter checks), `migrate` (pglite / pg / neon-http / memory / none), JSON output, loads `navinhill.config.ts` via jiti. |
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

Dependency direction: `contracts` → `db` → `core` → `features` (`./react` also depends on `@navin_hill/ui-studio` + tokens); adapters implement contracts; composition roots (the example's `server/node.ts`, `server/worker.ts`, `browser-backend.ts`) wire adapters into `createHttpApp` / the backend interface.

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
```

Environment flags: `AUTH` / `--auth none|better-auth` (local server, default `none`), `PORT`, `APP_URL`, `PGLITE_DATA_DIR`, `BETTER_AUTH_SECRET`, `DEMO_PLATFORM_ADMIN=true` (promote the local authless owner to `super_admin` so the Admin tab is explorable), `MAIL_FROM`, `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`, `POLAR_ACCESS_TOKEN` + `POLAR_WEBHOOK_SECRET`; Worker env adds `DATABASE_URL`, `AUTH_MODE`, `RESEND_API_KEY`, `ALLOW_MANUAL_BILLING`. Local server composition uses console mail, email templates, webhook sender, `content-db`, MCP, API keys and optional Stripe; the Worker uses Neon HTTP, Resend (or console fallback), Stripe or Polar, content-db and MCP.

Cloud deploy needs `wrangler.toml` assets built (`build:http`), a Neon `DATABASE_URL` and `wrangler deploy`. Run migrations with `navin migrate` (`database: "neon-http"`) or `migrate(db)` before first use. Live Neon/Cloudflare deploy was not run in this environment (no credentials); the Worker bundle is verified by `wrangler deploy --dry-run` (assets from `dist-http`, ~4.9 MB / ~925 KB gzip).

## CLI (`@navin_hill/cli`)

```sh
navin init [dir] [--mode browser|local|cloud|static|hybrid] [--runtime cloudflare|vercel|netlify|node]
           [--database neon-http|pg|pglite|memory|none] [--auth better-auth|none|oidc]
           [--mail resend|cloudflare|smtp|console] [--storage s3|local|memory] [--force] [--dry-run]
navin doctor [--config navinhill.config.ts] [--json]
navin migrate [--config navinhill.config.ts] [--data-dir ./.data/navin] [--json]
```

`init` writes `navinhill.config.ts` from a mode preset plus overrides; `doctor` validates the config and reports required environment variables / optional peer adapters; `migrate` applies embedded migrations to PGlite (file or `memory://`), Postgres (`pg`), Neon HTTP or no-op (`none`).

## Verification (2026-12-26)

- **Unit / integration tests** (29 suites, 145 tests, all green): contracts 5, core 8, http-hono 4 (route guard coverage + full-stack flows incl. Better Auth stack), auth-oidc 12, billing-stripe 11, billing-polar 11, sharing-openfga 9, mcp 9, notifications-webhook 8, content-files 7, content-db 6, mail-resend 6, mail-smtp 6, storage-s3 6, storage-local 5, db-pglite 4, db-memory 4, db-none 3, db-pg 1, db-neon 1, runtime-node / -cloudflare / -vercel / -netlify 1 each, mail-cloudflare 3, mail-console 2, storage-memory 3, cli 4, notifications email templates 3.
- **Typecheck**: `pnpm -r typecheck` green across the whole workspace.
- **Builds**: `build` (browser) and `build:http` succeed; `wrangler deploy --dry-run` succeeds for the Worker.
- **Browser (Playwright, Edge)**: full tabbed flow verified in three real runs, each ending with a reload-persistence check and zero console errors:
  1. local authless HTTP (PGlite file) + `DEMO_PLATFORM_ADMIN=true` — create org (header switches to the new org), invite, create team + add member, create dynamic role, create project + task moves, team share, create agent + grant + tool call → approval → approve & run → executed, API key create + revoke, test notification, manual Pro switch, publish content entry, add store product, audit trail shows `agent.approval_approved` + `commerce.product_created`, Admin tab, projects + reload persistence. Screenshot: `apps/example/.data/verify-platform-project.png`.
  2. local Better Auth HTTP — sign up, personal org, create org, same feature flow, audit, reload, sign out, sign in, switch to the agency org, projects persist. Screenshot: `apps/example/.data/verify-platform-ba.png`.
  3. browser mode (in-tab PGlite + IndexedDB via `vite preview`, `build`) — same flow with Admin tab and reload persistence. Screenshot: `apps/example/.data/verify-platform-browser.png`.
- **Not live-tested here** (no credentials): Neon/Cloudflare deploy, Stripe/Polar live checkout/webhooks, Resend/SMTP/Cloudflare email delivery, S3/R2 storage, OpenFGA server, OIDC provider. Those adapters are exercised against contract tests with fake transports/servers.

## Publishing

- All 43 platform packages plus the preserved `@navin_hill/ui-studio` / `@navin_hill/ui-studio-shell` are listed by `scripts/release-packages.mjs` in dependency order.
- The changeset `.changeset/platform-packages-slices-2-6.md` versions the platform family (`changeset version` on `main` bumps each package's version and changelog, then dispatches `release.yml`).
- `release.yml` publishes every publishable package whose current version is not yet on npm via `pnpm --filter <name> publish --access public --no-git-checks` (pnpm rewrites `workspace:*` deps to the current versions in the tarball; README, LICENSE and `src` are included), then tags `<name>@<version>` and creates a GitHub release from the package's CHANGELOG first section. The legacy fixed-version `v<version>` tag/release for ui + shell is unchanged.
- **First-publish bootstrap (required once per new package name)**: npm only allows configuring an OIDC trusted publisher for a package that already exists. The workflow detects packages that are not yet on npm (`npm view <name>` fails) and skips them with a notice instead of failing CI. To bootstrap each new package after the version bump: sign in as an npm owner of the `@navin_hill` scope, run `pnpm --filter <name> publish --access public --no-git-checks` from the repo, then on npmjs.com add the trusted publisher (org/user `navinhill`, repo `ui-studio`, workflow `release.yml`, environment `npm-publish`, allowed actions publish + dist-tag). Subsequent versions publish automatically via OIDC. The bootstrap publish needs no OIDC; the tarball is identical to what the workflow builds.

## Known limits and follow-ups

- SSO/SCIM, hybrid static/cloud sync and real OIDC/OpenFGA servers are not built/verified here; `auth-oidc` and `sharing-openfga` cover the core flows with injectable keys/transports.
- Live Neon/Cloudflare deploy and live billing/mail/storage providers need credentials; tests use fake transports.
- `packages/ui` Tabs default layout variants do not match Base UI's `data-orientation` attributes in the demo, so `apps/example` applies explicit tab trigger/list classes; the Admin and feature panels do not depend on Tabs.
- `packages/ui` and `packages/shell` remain untouched at `0.1.6` for `studio-admin`; the v1.0.0 consolidation path is documented in [publishing.md](./publishing.md).
