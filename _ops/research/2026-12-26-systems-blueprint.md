# Systems platform blueprint — `@navin_hill/*` (decisions locked 2026-12-26)

Follow-up to `2026-12-25-systems-stack-auth-tenancy-rbac-projects.md`.

> **Naming (2026-12-26):** the word "systems" is dropped everywhere — no `systems-*` package prefix, no `systems.config.ts`. Feature packages are `@navin_hill/<feature>` (e.g. `@navin_hill/auth`, `@navin_hill/organizations`, `@navin_hill/billing`); adapter packages are `@navin_hill/<port>-<provider>` (e.g. `@navin_hill/db-neon`, `@navin_hill/runtime-cloudflare`, `@navin_hill/mail-resend`); config file is `navinhill.config.ts`; CLI is `@navin_hill/cli` (`navin init` / `navin migrate`). Each feature package has a pure `.` entry and an optional `./react` entry for its ui-studio screens. All candidate names were 404 on npm on 2026-12-26 (free). This is the build blueprint for the systems half of ui-studio: MakerKit-style feature packages, completely agnostic adapters, Better Auth, org above project, multi-tenant, runs in-browser / local / cloud, with and without auth.

## 0. Locked decisions (from James, 2026-12-26)

1. **Org above project, multi-tenant, for sure.** Tenant = Organization. Personal org (auto-created per user) and team orgs. Teams are optional sub-groups inside an org. Projects/resources (weddings, apps, sites, APIs, MCP servers, stores) live under an org.
2. **Grouped logically like MakerKit, as packages — but with agnostic adapters.** Feature packages own domain + contracts; adapter packages implement ports; UI package consumes contracts only. Published reusable packages under `@navin_hill`, configurable at install.
3. **MakerKit lifetime licence held** (internal use + building apps for others, not reselling a kit). studio-admin (MakerKit-derived) is now a legitimate *source to port* — auth screens, team-accounts flows, billing gateway, policies, mailers, email templates. Still rewrite against the agnostic ports; do not carry Supabase/Next coupling or MakerKit branding.
4. **Better Auth is the auth core.** With `auth: none` and an OIDC/external verifier as alternative adapters.
5. **Modes:** in-browser, local, cloud DB — each with and without auth.
6. **Scope:** blog, portfolio, marketing, store, webapps, APIs, MCP. Deployment adapters for CF, Vercel, Netlify (top 2-3 initially) + Node base.
7. **Agent permissions:** one permission model shared by humans, API keys and agents; port studio-admin's tool descriptors, headless approval policy and policy engine; use open standards (MCP OAuth 2.1, Better Auth api-key/MCP; Agent Auth experimental optional).
8. **Notifications, mailers, alerts** are first-class feature packages with swappable adapters.
9. **Best open source industry standards; 2-3 adapters per port initially.**

Non-negotiables carried from ui-studio rules: design system is ui-studio tokens/Base UI verbatim; no hardcoded one-off styling; `packages/theme` and `packages/builder` stay pure/framework-agnostic; no DTCG; packages published via existing Changesets/OIDC pipeline.

---

## 1. Package layout (inside the ui-studio monorepo)

Add `packages/foundation/*, packages/features/*, packages/adapters/*` (pnpm workspace globs `packages/foundation/*, packages/features/*, packages/adapters/*`, `packages/adapters/*`, `packages/features/*`). Same repo = same release pipeline, same `@navin_hill` scope, same docs. Everything below is new; no existing package is renamed.

```text
packages/
  foundation/
    contracts/             @navin_hill/contracts        pure types + Zod + port interfaces + permission registry types
    core/                  @navin_hill/core             capability engine, org/project domain services, invite/ownership rules, entitlements, audit events, agent policy engine
    db/                    @navin_hill/db               ONE Drizzle schema + migrations + DB port
    testing/               @navin_hill/testing          in-memory bundle, fixtures, adapter contract suite
    cli/                   @navin_hill/cli              navin init / navin migrate / install-time configurator (bin: navin)
  features/
    auth/                  @navin_hill/auth             session contract + service; ./react = auth screens
    organizations/         @navin_hill/organizations    orgs, members, invitations, teams, ownership transfer; ./react
    access/                @navin_hill/access           permission registry, role presets, dynamic roles, sharing tuples, can(), policy engine; ./react
    projects/              @navin_hill/projects         projects, members/sharing, tasks; ./react
    billing/               @navin_hill/billing          plans, entitlements, seats, paywalls; ./react
    notifications/         @navin_hill/notifications    in-app notifications, prefs, outbox, alerts; ./react
    agents/                @navin_hill/agents           agent principals, grants, tool registry, approval policy; ./react
    audit/                 @navin_hill/audit            append-only audit log; ./react
    content/               @navin_hill/content          blog/portfolio/marketing collections + SEO
    commerce/              @navin_hill/commerce         catalog, checkout, orders (store)
    admin/                 @navin_hill/admin            super-admin / impersonation; ./react
  adapters/
    runtime-node/          @navin_hill/runtime-node
    runtime-cloudflare/    @navin_hill/runtime-cloudflare
    runtime-vercel/        @navin_hill/runtime-vercel
    runtime-netlify/       @navin_hill/runtime-netlify
    db-neon/               @navin_hill/db-neon          Neon HTTP driver (Cloudflare Workers)
    db-pg/                 @navin_hill/db-pg            node-postgres (Vercel/Netlify/Node/self-host/Supabase)
    db-pglite/             @navin_hill/db-pglite        local filesystem + in-browser IndexedDB
    db-memory/             @navin_hill/db-memory
    db-none/               @navin_hill/db-none          static mode
    auth-better-auth/      @navin_hill/auth-better-auth
    auth-none/             @navin_hill/auth-none
    auth-oidc/             @navin_hill/auth-oidc        (phase 2)
    mail-resend/           @navin_hill/mail-resend
    mail-cloudflare/       @navin_hill/mail-cloudflare
    mail-smtp/             @navin_hill/mail-smtp
    mail-console/          @navin_hill/mail-console
    storage-s3/            @navin_hill/storage-s3       R2 via endpoint / AWS / MinIO
    storage-local/         @navin_hill/storage-local    fs + IndexedDB/OPFS
    storage-memory/        @navin_hill/storage-memory
    http-hono/             @navin_hill/http-hono
    mcp/                   @navin_hill/mcp              MCP server factory
    billing-stripe/        @navin_hill/billing-stripe
    billing-polar/         @navin_hill/billing-polar    (phase 2)
    sharing-openfga/       @navin_hill/sharing-openfga  (phase 2)
    content-files/         @navin_hill/content-files
    content-db/            @navin_hill/content-db
    notifications-webhook/ @navin_hill/notifications-webhook
```

Dependency rule (enforced): `features/*` → `contracts` + `core` + `db` only; never import an adapter. `adapters/*` → `contracts` (+ `db` schema). `ui` → `contracts` + ui-studio packages only. Hosts compose everything in one composition root (eucordia `runtime.ts` pattern).

---

## 2. Domain model (org above everything)

```text
User (Better Auth user)
  └─ Organization (tenant; personal org auto-created, or team org)   ← tenant boundary; every row carries org_id
       ├─ Team (optional sub-group; Better Auth teams)
       ├─ Membership (user × org, role(s); dynamic custom roles)
       ├─ Invitation (email, role(s), team?, expiry, single-use, hashed token)
       ├─ Project / Resource (wedding, app, site, API, MCP server, store)  ← project_members / shares
       │    └─ Task / Item / Content / Product (feature-owned tables, org_id + project_id)
       ├─ Subscription / Entitlements / Usage
       ├─ ApiKey / ServiceToken / AgentGrant
       ├─ Notification / NotificationPreference
       └─ AuditEvent (append-only)
```

Rules:
- **Org id is the tenant column.** Every business table has `org_id` (FK). No table has two tenants; child rows reach org through parent with composite FKs (Yrka pattern).
- **Personal org** id is separate from user id; created on signup (Better Auth organization plugin create-on-signup or hook). Personal org behaves like any org; team orgs are orgs with slug.
- **Wedding in eucordia = Project under an org** in the new model (org = planner/agency/couple account). Keep eucordia's wedding tables untouched until an explicit migration; the new schema is greenfield.
- **Roles:** Better Auth `ac` defines built-in role→permission map; `dynamicAccessControl` adds DB-backed custom org roles (`organizationRole` table) + `hasPermission`. Permission keys are `resource:action` strings (e.g. `projects:create`, `members:invite`, `billing:manage`, `agents:run_tools`) from ONE registry in `@navin_hill/access`; UI `can()`, API guards, agent tool descriptors, and MCP scopes all read that registry. No second hard-coded map (the eucordia `ROLE_CAPABILITIES` mistake).
- **Sharing:** default = org/team/project membership. For per-resource sharing with non-members, start with `resource_shares` (resource, subject user/org/team, level viewer/editor/admin) + `accessFilter/resolveAccess/assertAccess` (Jami Studio MIT helpers are the reference). OpenFGA adapter only when relationship queries/cross-service authz demand it.
- **Owner protection invariants** (eucordia + Yrka lessons): cannot remove/demote last owner; transfer ownership explicit; cannot remove self; invites email-bound, hashed, expiring, single-use; every membership mutation audited.

---

## 3. Auth layer (Better Auth, one session contract)

- **One contract:** `SessionResolver.getSession(request) → Session | null` with `{ userId, email, orgId, orgRole, roles, permissions, authMethod, agent? }`. Every consumer (Hono guards, server components, MCP, UI) reads only this. `auth: none` returns a synthetic owner session (single-org local/static) or `null` (public site). External OIDC adapter later maps claims into the same shape. This is studio-admin's `docs/identity.md` canon + Jami's `getSession` BYOA, fixed once.
- **Better Auth config (factory per request on Workers; singleton on Node):**
  - core: email/password, email verification, password reset, session mgmt; rate limiter; trusted origins; secure cookies keyed off runtime adapter.
  - plugins (feature-flagged at install): `organization({ ac, dynamicAccessControl: { enabled: true }, teams: { enabled: true }, organizationHooks })`, `admin()`, `apiKey()`, `passkey()`, `twoFactor()`, `magicLink()`, `emailOTP()`, `multiSession()`, `genericOAuth`/socials (Google/GitHub/…), `jwt()`, `bearer()`, `oauthProvider()` + `mcp()` (when app exposes OAuth/MCP), `sso()` + `scim()` (enterprise; SCIM requires interactive-transaction DB driver — not Neon HTTP, not D1), payment plugin (`stripe()` initial).
  - hooks → audit log + notifications (member joined, role changed, invitation sent, org deleted).
  - DB: Drizzle adapter over the runtime DB adapter; Better Auth tables + plugin tables live in the same schema/migrations as everything else.
- **Authless mode (`auth: none`):** no user tables required at runtime? Keep schema present but unused; synthetic owner with `*` in personal org; public/static mode = read-only visitor. Store/local-browser mode = per-browser identity key in localStorage, optional passcode gate.
- **Agent auth:** agents are principals, not users. Use Better Auth `api-key` (org-scoped, hashed, TTL, scopes) for service agents + MCP plugin/OAuth 2.1 for remote MCP clients (PKCE, audience-bound tokens, rotating hashed refresh tokens — Jami's implementation is MIT reference). Better Auth `agentAuth` plugin is **experimental ("heavy development")** — expose as optional adapter only, don't depend on it.

---

## 4. Agent permissions (tie-in with studio-admin + standards)

One tool registry, three surfaces (in-app chat, MCP, A2A/headless), one permission check.

**Tool descriptor** (port of studio-admin `packages/features/chat/src/tools.server.ts` + Jami action metadata):
```ts
{
  name: 'projects.create',
  description: '...',
  inputSchema: zodSchema,
  permission: 'projects:create',        // key from systems-access registry
  risk: 'read' | 'write' | 'destructive',
  requiresApproval: boolean,            // human-in-loop gate
  scopes: ['projects:write'],           // MCP OAuth scope mapping
  agentTool: boolean,                   // hide sensitive tools from models if false
}
```
**Agent principal + grant:** `agent` (name, org_id, owner, runtime, status) + `agent_grant` (agent × capability/permission × constraints, expiry, granted_by) + `agent_token` (hashed). Effective permission = human/org permission ∩ agent grant ∩ token scope. No borrowing a user's identity implicitly; if an agent acts on behalf of a user, both must allow.

**Approval policy** (port studio-admin `approval.server.ts` verbatim semantics): `deny` (default) | `allowlist` (exact single commands, no chaining/redirects) | `allow`; deny-list always applies (property of tool, not approver). Interactive surfaces pause for human approval (plan → approve → execute → receipt); headless surfaces (MCP, A2A, scheduled) resolve via policy; **every decision goes to the audit sink**. Tool registry is the single definition (eucordia rule 12; studio-admin tools.server + Jami actions).

**Feature policies** (port studio-admin `packages/policies`: declarative `definePolicy`, stages, `allow/deny`, registry, ALL/ANY evaluator, `requiresManualReview`) for gates like subscription-required, seat limits, plan capability. Keep policy engine pure; rules live in feature packages.

**Standards:** MCP authorization spec (OAuth 2.1 + PKCE, protected-resource metadata, resource indicators, no token passthrough); A2A signed JWT with fail-closed local rule (Jami `auth-policy.ts`: unsigned self-dispatch only on explicit loopback/dev, never by NODE_ENV alone); OpenTelemetry spans + audit for every tool call. Authorization engine for complex ABAC later: Cedar/Cerbos adapter behind `access` port — not initial.

---

## 5. Modes & runtime matrix (with and without auth)

| Mode | DB adapter | Storage | Auth | Mail | Use |
|---|---|---|---|---|---|
| `browser` | PGlite persisted to IndexedDB (or in-memory) | IndexedDB/OPFS | `none` (local profile) or remote Better Auth | console / none | in-browser apps, demos, offline tools, ui-studio showcase |
| `local` | PGlite filesystem or Postgres (`db-pg`) | filesystem / S3 | `none` (single owner) or Better Auth | console / SMTP | dev tools, desktop/CLI, local-first apps, self-host |
| `cloud` | Neon HTTP (CF Workers) or node-postgres (Vercel/Netlify/Node) | R2/S3 | Better Auth | Resend / CF Email / SMTP | webapps, APIs, MCP, multi-tenant SaaS |
| `static` | `db-none` (content files) | — | `none` (public) or embedded form endpoint | form/mail endpoint | blog, portfolio, marketing |
| `hybrid` (phase 2) | PGlite local + cloud Postgres sync | local + S3 | Better Auth + offline session | both | local-first collaborative apps |

A mode is just a preset over ports. `navinhill.config.ts` picks it; CLI installs/validates only that combination. Every feature declares which modes it supports (e.g. billing/agents = cloud only; content = static+cloud; projects = all).

**Deployment/runtime ports:** `env/secrets`, `request` (client IP trust: CF `cf-connecting-ip` only; Vercel/Netlify headers via adapter), `cron`, `queue` (CF Queues / Vercel Cron / Netlify Scheduled / in-process), `kv/cache`, `storage`, `db`, `mail`, `crypto`. Provider detection via runtime adapter (not `NODE_ENV` guessing — Jami's `isA2AProductionRuntime` is the reference for why). Initial runtimes: **Cloudflare Workers, Vercel, Netlify**, with plain **Node** as the shared base and local target. HTTP = Hono (official adapters for all; eucordia-proven on Workers). Framework mounts: TanStack Start, Next.js, or standalone Node — these packages never import a framework.

---

## 6. Feature notes (initial adapter choices)

- **DB (3 + test):** `db-neon-http` (CF Workers), `db-pg` (Vercel/Netlify/Node; also covers Supabase Postgres, self-host), `db-pglite` (local + browser), `db-memory` (tests), `db-none` (static). One Drizzle schema, migrations generated once, run by CLI/host. Single-statement atomicity rule (eucordia rule 8) still applies on Neon HTTP — no interactive transactions in core paths.
- **Mail (3):** Resend, Cloudflare Email, SMTP/Nodemailer (+ console). Templates = React Email (MIT, 20k★, active) with a shared token-driven layout; seed templates from eucordia (magic link, member invite) + studio-admin email-templates (invite, OTP, account delete). Port: `send({ from, to, subject, html, text, replyTo, tags, attachments }) → { messageId }`; adapter returns provider id; failures classified (permanent/transient).
- **Storage (2-3):** S3-compatible (R2 via endpoint/AWS/MinIO; eucordia `sigv4.ts`/`R2StorageAdapter` reusable), local (fs + IndexedDB/OPFS), memory. Deny-by-default media policy pattern (eucordia `MediaService.resolveForRead`).
- **Notifications:** `notifications` table (user × org, category, title, body, actionUrl, read/dismissed), `notification_preferences`, transactional **outbox** table + dispatcher (cron/queue) so email/webhook delivery survives crashes. Channels: in-app, email (mail port), webhook (Slack/Discord/generic), later push. Reuse studio-admin notifications service/hooks + eucordia `NotificationService.notifyAdmins` semantics. Novu (40.5k★, active) optional later — its GitHub licence is NOASSERTION; verify before adopting.
- **Alerts:** operational alerts = Sentry (already in ui-studio + eucordia) + alert events through notifications/webhooks; health endpoint + audit for security events (failed logins, role changes, approval denials).
- **Billing:** plans/entitlements/subscriptions; Stripe adapter first (checkout, portal, webhooks, seats), Polar second (MoR). Keep eucordia's immutable entitlement ledger idea; plan→permission/limit map; feature policy `subscription-required` from studio-admin. Better Auth Stripe plugin can own customer/subscription rows; app entitlements stay in our schema. Lago only if metered billing is needed.
- **Content:** typed collections (Zod) with `content-files` (MDX/JSON, static/local) and `content-db` (Postgres, cloud) adapters; SEO helpers (sitemap, robots, RSS, JSON-LD, OG metadata); no auth required. Covers blog, portfolio, marketing.
- **Commerce (store):** catalog (products, prices, variants), cart/checkout session port, orders + webhooks; Stripe first, Polar second; entitlements hook for digital goods.
- **Projects:** projects/resources with `project_members` + sharing; tasks (status, assignee, labels) minimal; ui-studio Kanban/Data Table views. Multica stays internal-only reference (licence).
- **Admin:** super-admin, impersonation, org/user lookup, ban/unban, audit view — Better Auth `admin` plugin + studio-admin admin screens as reference.

---

## 7. UI layer (feature `./react` entries)

- Built on ui-studio primitives + Base UI + semantic tokens only (no Radix, no hardcoded styling). Consumes contracts via `AppContext` extension: `{ session, org, orgs, can(), teams, projects, billing, notifications, apiKeys }` — add `AppCapability` values (`auth`, `org`, `projects`, `billing`, `notifications`, `agents`) and keep mock adapters so Studio runs with zero backend.
- Screens (registry items, each standalone + app-level): sign-in/up, magic link/OTP, verify email, reset password, MFA, passkey, accept invitation, org switcher, create org, org general settings, members table, invitations, roles/permissions editor, teams, transfer ownership, leave/delete org, projects list/settings/sharing, billing plans/portal/usage, notifications center/preferences, API keys/service tokens, agent grants + approvals (plan → approve → execute → receipt), audit log, admin.
- Flows/UX reference: Better Auth UI (MIT, Radix — do not copy DOM), studio-admin auth + team-accounts + billing gateway + admin (licence held), eucordia TeamPanel (behaviour only). Styling strictly ui-studio tokens.
- Email templates: React Email components styled with token values inlined at send time (email clients ignore CSS vars).

---

## 8. Install-time configuration (`navinhill.config.ts` + `@navin_hill/cli`)

```ts
import { defineConfig } from '@navin_hill/contracts'

export default defineConfig({
  mode: 'cloud',                       // browser | local | cloud | static | hybrid
  runtime: 'cloudflare',               // cloudflare | vercel | netlify | node
  database: 'neon-http',               // neon-http | pg | pglite | memory | none
  auth: {
    adapter: 'better-auth',            // better-auth | none | oidc
    methods: { password: true, magicLink: true, passkey: true, twoFactor: true, otp: true },
    social: ['google', 'github'],
    plugins: { admin: true, apiKeys: true, sso: false, scim: false, mcp: true },
  },
  tenancy: { orgAboveProjects: true, personalOrg: true, teams: true, dynamicRoles: true },
  sharing: 'tables',                   // tables | openfga | none
  features: {
    projects: true, billing: 'stripe', notifications: true, agents: true,
    audit: true, content: 'files', commerce: false, admin: true,
  },
  mail: 'resend',                      // resend | cloudflare | smtp | console
  storage: 's3',                       // s3 | local | memory
  ui: { primitives: '@navin_hill/ui-studio', theme: 'ui-studio' },
})
```

`@navin_hill/cli` (or `pnpm dlx @navin_hill/cli`) prompts/reads config, installs only the selected adapter packages (adapters are optional peer deps), writes `navinhill.config.ts`, runs `navin migrate`, seeds built-in roles/permissions + personal-org defaults, and prints the host wiring snippet (Hono app + session resolver + composition root). Switching an adapter = change one config line + install that package; feature code untouched.

---

## 9. Build order (vertical slices)

1. **Slice 0 — workspace + contracts:** `packages/{contracts,core,db,testing}`; permission registry; org/project/member/invite schemas; migration runner; adapter contract test suite.
2. **Slice 1 — prove the mode matrix:** auth (`better-auth` + `none`), db (`neon-http`, `pglite`, `memory`), http-hono, runtime (`cloudflare`, `node`); minimal UI (sign-in, org switcher, members/invites, roles); one demo app runs browser (PGlite, authless), local (PGlite, authless or Better Auth), cloud (Neon + Better Auth, CF Workers). Then Vercel + Netlify runtime/pg adapters.
3. **Slice 2 — access + projects + sharing:** dynamic roles, project membership, resource shares, guards on every route (route-coverage test like eucordia), audit log.
4. **Slice 3 — mail + notifications + alerts + billing (Stripe):** React Email templates, outbox dispatcher, notification center UI, plans/entitlements/policies, billing portal UI.
5. **Slice 4 — agents + MCP:** tool registry, approvals, agent grants, API keys, MCP server factory + OAuth, chat surface wiring; port studio-admin approval policy + policy engine.
6. **Slice 5 — content + commerce + static mode:** MDX/DB collections, SEO, store catalog/checkout/orders.
7. **Slice 6 — admin, SSO/SCIM (transaction-capable DB only), OIDC adapter, OpenFGA adapter (if needed), hybrid sync.**

Each slice ships with: contract tests across adapters, one runnable reference app (in-repo), typecheck/build/tests green, docs updated, changesets.

---

## 10. Open items / risks (explicit)

- **Repo placement:** assumed inside ui-studio monorepo under `packages/foundation/*, packages/features/*, packages/adapters/*` (same release pipeline). If a separate `navinhill/systems` repo is preferred, layout is identical.
- **Better Auth org plugin Teams** are newer than orgs; verify team-scoped roles/invitations against our contract tests before relying on them for authz (fallback: org roles + team_id claim + our own team membership checks).
- **Neon HTTP driver has no interactive transactions** → Better Auth SCIM plugin not usable there; route SCIM to `db-pg` runtimes or skip.
- **Better Auth Agent Auth is experimental** (docs warning, protocol under heavy development) → optional adapter only.
- **MakerKit licence:** use for internal + client apps per James's lifetime licence; do not redistribute studio-admin code as a starter kit; strip MakerKit naming/branding when porting.
- **Multica** stays out of published packages (non-OSI licence).
- **Hybrid local↔cloud sync** is the only genuinely novel piece; no industry-standard drop-in (ElectricSQL/Zero are candidates to evaluate then, not now). Defer to phase 2.

## 11. Implementation status (2026-12-26, final)

Slices 0–6 are implemented in the ui-studio monorepo: 43 publishable packages under `packages/foundation/*` (contracts, db, core, cli, testing), `packages/features/*` (access, auth, organizations, projects, billing, notifications, agents, audit, content, commerce, admin) and `packages/adapters/*` (27 adapters: auth-better-auth / auth-none / auth-oidc, db-pglite / db-memory / db-pg / db-neon / db-none, http-hono, runtime-node / -cloudflare / -vercel / -netlify, mail-console / -resend / -cloudflare / -smtp, notifications-webhook, billing-stripe / billing-polar, sharing-openfga, content-files / content-db, storage-memory / -local / -s3, mcp), plus the demo at `apps/example` and full docs at `docs/platform.md` with a README per package. One permission registry feeds humans, API keys (`nvk_*`), agents, OAuth (`nvo_at_*` / `nvo_rt_*` / `nvo_code_*`) and MCP scopes; approval policy `deny | allowlist | allow` with deny-list precedence; OAuth 2.1 + MCP endpoint; org-above-project tenancy with teams, dynamic roles and `resource_shares`; billing/entitlements/usage; notification outbox + email templates + signed webhooks + alerts; content/SEO; commerce; admin + audit CSV; CLI (`navin init|doctor|migrate`) and `navinhill.config.ts` mode presets.

Verified: every platform test suite green (contracts, core, http-hono guards + full-stack flows, all adapter suites, CLI, email templates), `pnpm -r typecheck` green across the workspace, example `build` + `build:http` succeed, `wrangler deploy --dry-run` succeeds, and three Playwright runs (local authless HTTP with `DEMO_PLATFORM_ADMIN=true`, local Better Auth HTTP, browser PGlite IndexedDB via `vite preview`) cover the full tabbed feature flow, Admin, and reload persistence with screenshots. Not live-tested (no credentials): Neon/Cloudflare deploy, live Stripe/Polar/Resend/SMTP/S3/OpenFGA/OIDC providers. Not built: SSO/SCIM and hybrid sync (preset exists). First npm publish of each new package name needs a one-time owner-token bootstrap before OIDC trusted publishing applies; the release workflow skips unbootstrapped packages with a notice and tags/publishes automatically once bootstrapped.
