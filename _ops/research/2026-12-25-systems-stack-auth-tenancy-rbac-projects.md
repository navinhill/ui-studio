# Systems stack research — auth adapters, tenants, orgs/teams, RBAC, projects (and the rest)

Date: 2026-12-25 (Friday). Scope: what the local repos already contain for the "systems" half of building apps on ui-studio, what is available from open source / commercial vendors as of today, and what fits as a drop-in without hand-rolling.
Method: read the local repos at their current `main`/`HEAD` (commits below); live-checked vendor docs, npm, and GitHub metadata on 2026-12-25. Nothing here is from memory alone; every external claim has a link. No assumptions.

Local repos inspected:
- `C:\Users\james\projects\software\ui-studio` — `d0ca33b` (2026-12-25), github.com/navinhill/ui-studio
- `C:\Users\james\projects\software\eucordia` — `31cd577` (2026-12-20), github.com/jamesnavinhill/eucordia
- `C:\Users\james\projects\software\sherlock` — `bf51a20` (2026-11-14), github.com/jamesnavinhill/sherlock
- `C:\Users\james\projects\software\kit\` (no root repo; five subrepos):
  - `hummingbird` — `187e6eb` (2026-11-21), github.com/jamesnavinhill/hummingbird
  - `jami` — `d644f03` (2026-12-08) — docs/plans/evals only, no app code
  - `jami-studio` — `b347cb5ac` (2026-12-08), github.com/jamesnavinhill/jami-studio
  - `studio-admin` — `0eda4e8a` (2026-12-08), github.com/jamesnavinhill/studio-admin
  - `yrka` — `94c3668` (2026-12-08), github.com/jamesnavinhill/yrka

---

## 1. Bottom line

1. **ui-studio has no systems backend and never had one.** It is design system + catalog + builder + MCP. Its builder "projects" are local IndexedDB rows; its auth screens are static showcase forms; its roadmap explicitly puts hosted multi-tenant accounts, billing and team features out of scope. The one systems-shaped thing is the shell's capability contract (`AppContext`) — and it only carries `account: { id, isPersonal }`, `data`, `storage`, `chat` (`packages/shell/src/context.ts`; `packages/shell/src/manifest.ts`: `AppCapability = 'data' | 'storage' | 'chat'`). There is no `auth`, `members`, `permissions`, `billing`, or `projects` capability yet.
2. **The systems logic already exists in your other repos, four times, in four incompatible stacks:**
   - **Eucordia** — Better Auth (email/password, Google, magic link) + Drizzle/Neon + Hono on Cloudflare Workers. Tenant = wedding. Custom role enum (bride/groom/planner/…), hard-coded capability map, custom invites, chat groups, scoped MCP tokens, entitlement ledger + Stripe webhook. This is the best *auth-adapter reference* for the stack you actually run.
   - **studio-admin** — Supabase/MakerKit-derived Next.js app with the broadest *UI + flows*: auth screens (password, magic link, OTP, passkey, OAuth, MFA, identity linking), personal vs team accounts, membership, invitations, transfer ownership, leave/delete, per-seat billing service, billing gateway UI. But: Supabase-only, role model is effectively owner/member (audit in `docs/data-model.md`: `admin` is never seeded, only 6 policies consult `has_permission`), 6 duplicated identity readers (`docs/identity.md`), no root LICENSE file, MakerKit lineage. The `engine/multica` vendored project/task engine is source-available under a non-OSI "Multica License" (no third-party hosted/embedded use without a commercial licence; branding must remain).
   - **Yrka** — Supabase Auth + Postgres RLS, a real custom RBAC schema (`admin_roles`, `admin_role_permissions`, `organization_member_roles`, `admin_access_reviews`), ~100 permission keys + generated permission matrix, org = tenant, invites/pending-access/choose-organization, Stripe billing, audit package. Domain-specific (workforce roles) — a strong *data-model reference*, not reusable code.
   - **Jami Studio / Hummingbird** — `@agent-native/core` 0.99.17 (MIT, published as `@jami-studio/core`). Better Auth by default plus **BYOA `getSession`** callback, its **own** org module (organizations/org_members/org_invitations, roles owner/admin/member, session.orgId, switching), per-resource sharing via `ownableColumns()` + shares tables + `accessFilter`/`resolveAccess`/`assertAccess` (viewer/editor/admin), org-scoped service tokens, remote MCP OAuth 2.1 PKCE, cookie realms/cross-app SSO, Stripe billing routes. MIT and harvestable. Note it deliberately does **not** register Better Auth's organization plugin.
   - **sherlock** — browser-only (wa-sqlite/IndexedDB), BYOK provider keys in localStorage. No login, tenants, RBAC or projects. Not relevant.
3. **Open source as of Dec 2026 has a clear default for TypeScript + Workers/Neon apps: Better Auth 1.7.32 (MIT)** with its official plugins — `organization` (orgs, members, invitations, teams, dynamic runtime roles/permissions, hooks), `admin`, `api-key`, `sso`, `scim`, OAuth/OIDC provider + MCP, and payment plugins (Stripe, Polar, Autumn, Creem, Dodo, Commet). It is already the auth core in Eucordia and Jami Studio, so adopting it does not add a vendor. **Better Auth UI 3.2.27 (MIT)** covers exactly the missing auth/account/organization/members/invitations/teams/roles screens — but it is built on **Radix UI + Tailwind/shadcn**, not Base UI, so it is a *reference/port source or separate-stack option*, not a drop-in for ui-studio's Base UI tokens.
4. **There is no single open-source drop-in for "auth + tenants + teams + RBAC + projects + billing + UI".** The honest minimum is three layers:
   - identity/tenancy/org RBAC: Better Auth (or an external IdP if you need enterprise SSO/LDAP/SCIM at scale);
   - per-resource sharing/authorization beyond org roles: OpenFGA (CNCF Incubating since 2026-01-07, Apache-2.0) or SpiceDB (Apache-2.0) — only when you actually need relationship tuples; otherwise stay inside Better Auth org roles;
   - projects/tasks: not a component you install into a design system; either a small tenant-scoped schema + ui-studio views (Kanban block, Data Table, dialogs), or integrate a standalone product (Plane AGPL-3.0, Huly EPL-2.0, OpenProject GPL-3.0, Kaneo MIT, etc.) via API/links/iframe.
5. **Suggested verdict:** adopt Better Auth as the single auth/org/RBAC core for ui-studio's systems packages, extend ui-studio's `AppContext` seam with `session`, `org`, `permissions`, `projects`, `billing`, ship ui-studio-native systems screens + a reference adapter (harvest Eucordia's guard/membership/token/entitlement patterns, Jami Studio's `getSession` + sharing helpers under MIT), and do **not** copy MakerKit-derived or Multica code into anything you distribute without sorting licences.

---

## 2. What each repo actually has (file-level evidence)

### 2.1 ui-studio — UI only, systems seam exists as types only

| Capability | State | Evidence |
|---|---|---|
| Auth UI | Static showcase block only: `LoginSplitView`, `SignUpCardView` (no submit logic beyond a local "submitted" state) | `apps/studio/src/showcase/blocks/auth-blocks.tsx`; catalog id `showcase/blocks#auth-screens` (`src/showcase/modules.ts:387`) |
| Auth / session / adapter | None. `AppCapability = 'data' \| 'storage' \| 'chat'` | `packages/shell/src/manifest.ts`; `packages/shell/src/context.ts` |
| Tenant / account | `AppAccount { id, isPersonal }` only — a host-supplied tenant; no resolution, membership or roles in ui-studio | `packages/shell/src/context.ts` |
| Orgs / teams / members / invites / roles / billing | None wired. Only static samples: settings nav fixtures ("Workspace / Members / Billing / Security"), a "billing" settings tab in a forms demo, a "Billing" section in the application-suite demo | `showcase/app-shells/structural-shells.tsx:481`, `showcase/boardui/application-suite.tsx`, `showcase/examples/forms-tabs-accordions.tsx` |
| Projects | Builder multi-project store is **local-first** (IndexedDB/localStorage/memory, Web Locks, single-tab locking), no tenant, no sharing | `apps/studio/src/builder/projects.ts` |
| API keys / MCP OAuth | MCP server exposes tools; no auth, keys or OAuth in ui-studio itself | `packages/mcp`; `docs/roadmap.md` |
| Admin / superadmin / audit | None | — |
| Building blocks that are useful | Data Table (TanStack v9), Kanban block, forms (RHF + Zod + Base UI Field), dialogs/sheets/tabs/sidebar/topbar, settings sheet, app registry/manifest | `apps/studio/src/showcase/`, `packages/ui`, `packages/shell` |
| Stated scope | Roadmap "Explicitly Out of Scope for Now": "No hosted multi-tenant cloud accounts, billing, or team lock-in required to use the studio." | `docs/roadmap.md` |

License: MIT (`ui-studio/LICENSE`).
Note: `_ops/references/` and `vendor/daisyui/` are untracked in the working tree (not ours). This doc is written under `_ops/research/` and left uncommitted, consistent with those references.

### 2.2 eucordia — production-grade single-tenant-family system, wedding-specific vocabulary

| Capability | State | Evidence |
|---|---|---|
| Auth | `better-auth` ^1.7.0 + `@better-auth/drizzle-adapter`, per-request factory (Workers-safe). Methods: email/password (min 10), Google OAuth if configured, magic link. Plugins: `[magicLink]` only | `packages/auth/src/index.ts`, `packages/auth/package.json` |
| Auth routes | Better Auth owns `/api/auth/*`; rate limited | `apps/web/src/server/features/auth.ts`, `app.ts` |
| Tenant | `weddings` table is the workspace/tenant (slug unique); no org above it | `packages/db/src/schema/workspaces.ts` |
| Membership | `wedding_members` (unique wedding+user), primary `role` enum + `roles[]` + `permissions_override_json {grant,deny}` | `schema/workspaces.ts`, `schema/enums.ts` |
| Role vocabulary | enum `owner, bride, groom, planner, bridesmaid, groomsman, vendor, guest` | `schema/enums.ts` |
| Capability map | Hard-coded `ROLE_CAPABILITIES` in the auth package; `owner/bride/groom/planner = ["*"]`; `hasCapability()` resolves deny→grant→roles | `packages/auth/src/index.ts` |
| Privacy / module access | Per-workspace privacy policy (hide wardrobe/registry/isolate chats) and `semantics.moduleAccess` matrix (hidden/read/limited/full per bucket party/guest/vendor) | `contracts/src/workspaces.ts`, `server/http/guards.ts` (`requireModuleAccess`) |
| Invites | Custom: SHA-256 hashed tokens (`euc_member_`), email must match signed-in user, expiry days, revoke, single-use claim via conditional UPDATE, roles w/o owner | `domain/src/workspaces/members.ts`, `server/features/members.ts`, `routes/accept-invite.tsx` |
| Ownership rules | owner cannot be granted/changed/removed; workspace must keep an admin (bride/groom/planner); cannot remove self | `domain/src/workspaces/members.ts` |
| Groups | `groups` + `group_members` (tier or custom, users and guests) — used for chat audiences, not auth | `domain/src/workspaces/groups.ts` |
| Guards | `requireSession`, `requireCapability(cap)`, `requireMembership`, `requireModuleAccess`; route-guard coverage test asserts every `/api/weddings` or `/api/ws` route is guarded | `server/http/guards.ts`, `tests/server/route-guards.test.ts` |
| API tokens | `api_tokens`: hashed MCP bearer tokens, scoped to canonical tool scopes, TTL (default 90d), lastUsedAt | `domain/src/tokens/service.ts`, `schema/workspaces.ts` |
| Entitlements / billing | Plan tiers (free/atelier/planner_pro/keepsake_*) with floors (tryon/splat/generation credits, storage quota, hardcover flag), immutable ledger, Stripe event handler; **API only, no billing UI found** | `domain/src/entitlements/{service,stripe}.ts`, `features/entitlements.ts` |
| Member UI | `TeamPanel` (367 lines): list members, invite, edit roles, revoke invites, groups. Mounted only inside the "AI & MCP" settings page | `apps/web/src/components/TeamPanel.tsx`, `routes/_admin/$slug/settings-ai-mcp.tsx` |
| Missing | Org above wedding (agency/planner owning many weddings), custom roles, teams hierarchy, resource-level sharing, MFA/passkeys/OTP, SSO/SCIM, admin/impersonation, audit log, general (non-wedding) vocabulary | — |

Be aware: the hard-coded `ROLE_CAPABILITIES` and wedding role enum are not reusable as a generic RBAC model; only the patterns (guard + membership + override + hashed tokens + ledger) are.

### 2.3 kit/studio-admin — broadest UI/flows, Supabase/MakerKit-derived, licence caution

| Capability | State | Evidence |
|---|---|---|
| Auth | Supabase Auth through `@navin_hill/studio-supabase`. Config toggles: password, magic link, OTP, passkey, OAuth providers (google default, 20+ listed), terms checkbox, identity linking; MFA (aal) checked in multiple places | `apps/web/config/auth.config.ts`, `packages/supabase/src/hooks/*`, `packages/features/auth` |
| Auth UI | Full component set: sign-in/sign-up methods, password forms, passkey sign-in, OTP, magic link, OAuth buttons, password reset, multi-factor challenge, update password | `packages/features/auth/src/components/*` |
| Tenant model | `accounts` (personal account id = user id, `is_personal_account`; team accounts with slug) + `accounts_memberships` + `roles` (hierarchy) + `role_permissions`; schema SQL 00–20 | `apps/web/supabase/schemas/{03-accounts,04-roles,05-memberships,06-roles-permissions}.sql`, `docs/data-model.md` |
| Reality check | Seeded roles are only `owner` and `member`; `admin` never inserted; 5 permission strings, only 6 policies call `has_permission`; most policies prove membership only. Live defects listed (MFA misses 5 tables; chat over-read) | `docs/data-model.md` §1, §5 |
| Team accounts | Create team, members table, invitation flows (multi-email, max 5, role per invite, signed invitation, renew/delete/update), role update, remove, leave, delete, transfer ownership, per-seat billing service, invitation policies | `packages/features/team-accounts/src/{server,components,schema,shared}` |
| Identity seam | `docs/identity.md` canon: `getSession()` should be the only credential reader; today 6 readers/4 mechanisms duplicate it (status at 2026-12-06) | `docs/identity.md` |
| Billing | Stripe, Lemon Squeezy, Paddle code paths in `packages/billing/*` (README wanted LS/Paddle removed; code still present); billing gateway UI (pricing table, plan picker, current subscription card, portal, embedded checkout); `billing.config.ts` | `packages/billing/{stripe,lemon-squeezy,gateway,core}`, `apps/web/config/billing.config.ts` |
| Project management | `engine/multica` vendored: workspaces, `member` (owner/admin/member), `workspace_invitation`, `project`, `issue`, labels, dependencies, agents, task queues, GitHub PR links; decision to adopt it wholesale (2026-12-04) | `engine/multica/README.md`, `server/migrations/001_init.up.sql`, `034_projects.up.sql`, `planning/decisions/2026-12-04-multica-adoption-plan.md` |
| Multica licence | **Not OSI open source**: Apache-2.0 + additional conditions ("Multica License"); no hosted service to third parties or embedding in commercially distributed products without a commercial licence; internal single-org use OK; no removing Multica branding; `server/ee` and `packages/ee` commercial | `engine/multica/LICENSE` Part I |
| Licence | No root `LICENSE` file; MakerKit starter-kit lineage (`@makerkit/data-loader-*` deps, README "codebase take-over"); verify the MakerKit licence before copying any of it into distributable code | repo root, `package.json` |
| Backend status | Planning notes: no production backend wired (2026-12-06); runs locally on PGlite; identity seam migration pending | `planning/README.md` |

### 2.4 kit/yrka — real custom RBAC over Supabase RLS (domain-specific)

| Capability | State | Evidence |
|---|---|---|
| Identity | Supabase Auth → `profiles` → org membership; org is the tenant boundary; records carry `organization_id` | `docs/engineering/data-platform/data-and-auth.md` |
| RBAC tables | `admin_roles`, `admin_role_permissions`, `organization_member_roles`, `admin_access_reviews`, plus RLS helper functions | same doc; `docs/security/controls/permission-matrix.md` |
| Permissions | `packages/auth/src/rbac.ts`: 6 role keys (owner, admin, manager, supervisor, payroll_manager, hr_manager), ~100 permission keys in groups, generated matrix across 6 roles; owner = all via runtime contract | `packages/auth/src/rbac.ts`, `scripts/database/generate-permission-matrix.mjs` |
| Owner protection | explicit product contract: no bypassing route actions/helpers to create/remove/downgrade owner | `docs/engineering/data-platform/data-and-auth.md` |
| Invites / onboarding | `/invite/[token]`, `/auth/choose-organization`, `/auth/pending-access`, onboarding readiness | `apps/web/app/invite/[token]/`, `apps/web/app/auth/choose-organization/page.tsx` |
| Billing / audit | Stripe billing + tests; `packages/audit` (ops logging, redaction) | `apps/web/lib/stripe*`, `packages/audit` |
| Licence | No root LICENSE file found; private. Reference only | — |

### 2.5 kit/jami-studio + kit/hummingbird — MIT agent-native framework with orgs, sharing, auth surface

`@agent-native/core` 0.99.17 (MIT; in hummingbird aliased from `@jami-studio/core@0.99.17`).

| Capability | State | Evidence |
|---|---|---|
| Auth default | Better Auth (email/password + Google/GitHub social); routes under `/_agent-native/auth/ba/*` plus compat endpoints; JWT/bearer for API/A2A | `packages/core/docs/content/authentication.mdx` |
| BYOA | `createAuthPlugin({ getSession })` lets Clerk/Auth0/Firebase/etc. plug in; `AUTH_MODE=local` is CLI-only; `AUTH_DISABLED` shared-user for dev only | `docs/auth.md`, `authentication.mdx` |
| Organizations | Own tables: `organizations` (name, createdBy, allowedDomain, a2aSecret), `org_members` (email, role), `org_invitations` (email, status, role); roles `owner/admin/member` with rank helpers; `session.orgId` active org; **Better Auth's organization plugin deliberately not registered** | `packages/core/src/org/{schema,permissions,plugin,handlers}.ts`, `authentication.mdx` ("Organizations") |
| Resource sharing | `ownableColumns()` + `createSharesTable`; `accessFilter`, `resolveAccess`, `assertAccess(type,id,'viewer'\|'editor'\|'admin')`; run inside `runWithRequestContext({ userEmail, orgId })` | `.agents/skills/security/SKILL.md`, `packages/core/src/sharing` |
| Credentials | per-user / per-org secrets in SQL (`u:<email>:credential:KEY`, `o:<orgId>:credential:KEY`), `resolveCredential` | security skill |
| MCP / agent auth | Remote MCP OAuth 2.1 + PKCE with dynamic client registration, audience-bound access tokens, hashed rotating refresh tokens, service tokens, A2A auth policy | `authentication.mdx`; `packages/core/src/mcp/oauth-*`, `a2a/*` |
| Multi-app / SSO | Cookie realms per standalone app vs workspace; cross-app SSO; hosted apps isolated by default | `authentication.mdx` ("Cookie Realms") |
| Teams (app-level example) | scheduling app: `teams` + `team_members` (owner/admin/member, invite token, accepted), actions create/invite/accept/update/remove member, team shares table | `kit/hummingbird/packages/scheduling/src/schema/teams.ts`, `src/actions/*team*` |
| Billing | Stripe billing handler routes (analytics app) — thin, not a billing platform | `apps/analytics/server/routes/api/stripe/billing.get.ts` |
| Caveat | Org model is simple 3-role, not dynamic RBAC; teams are app-specific, not in core org module | — |

### 2.6 sherlock — not a systems repo

Browser-only app: React 19 + Vite, Drizzle ORM over `wa-sqlite` + IndexedDB, provider keys in localStorage/env (`src/services/providers/keys.ts`), no login/tenancy/RBAC. Only pattern worth noting: local-first single-user workspace with export/import.

---

## 3. External landscape (live-checked 2026-12-25)

### 3.1 Auth / identity / tenancy platforms

| Product | Model | Licence | Orgs / teams / RBAC built in? | UI ships? | Fit notes |
|---|---|---|---|---|---|
| **Better Auth 1.7.32** | In-app TypeScript auth framework (runs in your Hono/TanStack/Workers app); 50+ official plugins | MIT (npm modified 2026-12-23; docs "Latest Version 1.7.32") | **Yes**: `organization` plugin = orgs, members, invitations (role, expiry, resend, teamId), **teams** tables, **dynamic access control** (runtime `organizationRole` table + `ac` + `hasPermission`), hooks; `admin` plugin; `api-key`; SSO (OIDC+SAML), SCIM; OAuth 2.1/OIDC provider + MCP plugin; payment plugins (Stripe, Polar, Autumn, Creem, Dodo, Commet) | No (bring your own; see Better Auth UI) | **Primary recommendation.** Already in Eucordia + Jami Studio. Caveats: SCIM needs a DB adapter with interactive transactions (Neon HTTP driver has none); org plugin Teams are newer/less battle-tested than orgs; managed Neon Auth lags (see below). |
| **Better Auth UI 3.2.27** | React component library on Better Auth (shadcn CLI; also HeroUI/Zaidan/EffectCN variants) | MIT (npm 3.2.27; repo better-auth-ui/better-auth-ui 1,743★, pushed 2026-12-22) | Screens for auth, account settings, security (passkeys/2FA/email verify), **organizations** (org switcher, /organization/settings + /organization/people, members, invitations, roles, teams, accept-invitation), admin, API key, etc. | Yes | Best OSS UI reference/option. **Peer deps are @radix-ui/** + Tailwind** — not Base UI. For ui-studio: use as flow/UX reference; to adopt directly you'd accept a Radix sub-tree or use its non-shadcn variants. |
| **Keycloak 26.8.4** | Self-hosted IAM (OIDC/SAML/LDAP; Quarkus) | Apache-2.0 | Organizations in core since 26.0; org groups (hierarchical) in 26.6 (Apr 8 2026); FGAP for orgs + org-scoped admin roles in 26.7 (announced May 7 2026); realm roles, groups, fine-grained authz | Admin console + login theme (Keycloakify) | Most mature OSS IdP; heaviest ops (JVM + DB). Pick when enterprise SSO/LDAP/self-hosting customers are the requirement; app keeps its own tenant/RBAC rows keyed by `sub`. |
| **Zitadel v4.23 docs (Dec 2026)** | Self-hosted / cloud IAM built multi-tenant first: organizations = tenants, projects = apps + roles + grants, user grants across orgs | **AGPL-3.0-only** since v3 (2025; previously Apache-2.0) | Yes — organizations, projects, roles, grants; good B2B SaaS fit | Console + hosted login | Best turnkey multi-tenant IAM, but AGPL for self-hosted modifications and a separate service; app-side project/task RBAC still yours. |
| **Ory (Kratos / Hydra / Keto)** | Headless Go services: identity, OAuth2/OIDC, Zanzibar permissions | Apache-2.0 | Orgs not first-class in Kratos (identities + schemas); Keto handles relations; Ory Network = commercial | No (Ory Elements separate) | Good for API-first/enterprise; more assembly than Better Auth. Keto is the same Zanzibar class as OpenFGA. |
| **Authentik** | Self-hosted IdP/proxy ("authentication glue") | MIT core; `authentik/enterprise/` separately licensed; website CC BY-SA-4.0 | Users, groups, roles, RBAC, flows, SSO/OIDC/SAML/LDAP; some enterprise features | Yes (admin + flows) | Friendly alternative to Keycloak for small/mid self-hosting. |
| **Logto** | OIDC/OAuth 2.1 identity infra for SaaS/AI | MPL-2.0 | Multi-tenancy, organizations, RBAC, SSO | Yes | Clean OSS-IdP alternative; MPL file-level copyleft. |
| **SuperTokens** | Auth service + SDKs, self-host or Cloud | Apache-2.0 outside `ee/` | RBAC recipes; multi-tenancy recipes; user management dashboard | Yes (prebuilt UI) | Mature, but org/team model is recipe-level, not first-class plugin. |
| **Supabase Auth** | Postgres platform; GoTrue auth + RLS | Apache-2.0 (platform) | No first-class orgs/teams/RBAC — you add tables + RLS helper functions yourself (as studio-admin and Yrka do) | Auth UI = your code (or paid kit UI) | Already used by studio-admin/Yrka. Fine if Supabase is the host; it is not a tenancy/RBAC product. |
| **Appwrite** | Self-hosted/hosted backend (auth, databases, storage, functions, messaging, realtime) | BSD-3-Clause | Built-in auth + teams/memberships | Console; auth UI via SDK | Batteries-included alternative if you want a backend platform, not a fit for Neon+Drizzle apps. |
| **Hexclave (ex-Stack Auth)** | User infrastructure (you choose FE/BE/DB), hosted + OSS | per-package: client MIT, server **AGPL-3.0** (github.com/stack-auth/stack-auth now redirects to hexclave/hexclave) | Teams, permissions, OAuth, etc. | Prebuilt components | Renamed in 2026; mixed licence — verify before self-hosting. |
| **Neon Auth (Managed Better Auth)** | Neon-managed Better Auth in `neon_auth` schema, same region, branches with data; built on Better Auth **1.7.12** (FAQ Nov 21 2026) | Managed service (Neon) | Organization plugin **beta**: created by default; roles only owner/admin/member; **Teams NOT enabled**; limit 10 memberships/user, 100 members/org; partial plugin support (Admin, Email OTP, JWT, Magic Link, Phone Number, OAuth Provider beta, OpenAPI); custom plugins/hooks → self-host | Neon JS UI components | Relevant to Eucordia: stay self-hosted on Workers for plugins/teams/dynamic RBAC; Neon Auth is a lighter option only for simple owner/admin/member orgs. |
| **Clerk** (commercial) | Hosted user management | Closed | Orgs, roles/permissions, B2B, billing, prebuilt UI | Yes | Industry default for fastest polished B2B UI; pricing page 2026-12-25: Hobby free up to 50k MRU/3 seats, Pro from $20/mo annual; SSO/Sync add-ons extra. |
| **WorkOS** (commercial) | AuthKit + enterprise features | Closed | AuthKit, Enterprise SSO, Directory Sync (SCIM), RBAC, MFA, Admin Portal, Audit Logs, MCP Auth, Radar | Yes (hosted widgets) | The commercial answer for enterprise SSO/SCIM/audit; no need if Better Auth SSO/SCIM suffice. |

Sources: better-auth.com/docs/plugins (+ /organization, /admin, /sso, /scim); better-auth-ui.com (+ /docs/shadcn/plugins/organization); keycloak.org/downloads; keycloak.org/2026/04/keycloak-2660-released; keycloak.org/2026/05/org-fgap; zitadel.com docs + LICENSING.md; neon.com/docs/auth/guides/plugins/organization + neon.com/faqs/managed-better-auth-vs-self-hosting-better-auth; clerk.com/pricing; workos.com/pricing; GitHub repo metadata via api.github.com.

### 3.2 Authorization engines (beyond org role maps)

| Engine | Model | Licence / status | When to pick |
|---|---|---|---|
| **Better Auth access control + dynamicAccessControl** | Role→permission map, org-scoped roles created at runtime stored in `organizationRole` table; `hasPermission` | MIT, part of org plugin | **Default** for org/team RBAC. Not relationship tuples; no per-object sharing. |
| **OpenFGA** | Zanzibar-style ReBAC tuples + DSL | Apache-2.0; **CNCF Incubating accepted 2026-01-07** (openfga.dev/blog/incubation-announcement); 6.3k★, very active | Pick when users share individual projects/docs with individual people/teams ("owner/editor/viewer on resource:project:x"), or when authz must be shared across services. |
| **SpiceDB** | Zanzibar-style ReBAC | Apache-2.0, 7.3k★, active; Authzed commercial | Same class as OpenFGA; mature, single binary. Choose one of OpenFGA/SpiceDB, not both. |
| **Cerbos** | Policy-as-code PDP (YAML policies + attributes/roles), sidecar/central | Apache-2.0 open-core (Cerbos Hub commercial), 4.7k★ | ABAC/policy rules (region, plan tier, time, attributes) evaluated outside the DB; good fit for per-request policy on APIs. |
| **Cedar** | Policy language + evaluator (AWS) | Apache-2.0; CNCF Sandbox since 2025-10-08; 2.0k★ | Policy-as-code embedded via Rust/WASM + Cedar Agent/OPAL; strong for ABAC with forbid/unless semantics. |
| **Apache Casbin (Incubating)** | ACL/RBAC/ABAC model library (Go/Node/…) | Apache-2.0; entered Apache Incubator 2026-02-07; 20.6k★ | Lightweight embedded lib for classic RBAC/domain RBAC; no service, no Zanzibar tuples. |
| **Ory Keto** | Zanzibar | Apache-2.0, 5.4k★ | If already on Ory. |
| **OPA / Rego** | General policy engine | Apache-2.0, CNCF graduated | Kubernetes/edge policy; heavier for app RBAC. |
| **Permify** | Zanzibar | AGPL-3.0; now "part of FusionAuth" | Skip for new work. |
| **Oso (open source)** | Legacy Polar lib | Apache-2.0, **archived** ("legacy OSS library"); Oso is now a commercial product | Skip. |

Verdict: do not add a second authorization service for org roles. Add OpenFGA or SpiceDB **only** if/when you need per-project/per-document sharing relationships; keep project/resource ACLs in one obvious model.

### 3.3 Project / work management products you could integrate (not "drop-in UI")

| Product | Licence | Scale signal (2026-12-25) | Form | Integration reality |
|---|---|---|---|---|
| **Plane (Community)** | **AGPL-3.0** (plane.so/open-source; github makeplane/plane) | 64.7k★, pushed 2026-12-24 | Self-hosted app + API (projects, work items, cycles, modules, views, docs, intake) | Separate service/UI; AGPL network-use copyleft if you modify it; embed via iframe/API/links or use as external PM. |
| **Huly** | **EPL-2.0** (hcengineering/platform) | 28.4k★, last push 2026-11-09 | All-in-one PM (projects, issues, chat, docs) | Separate service; EPL weak copyleft; heavy. |
| **OpenProject** | **GPL-3.0** (opf/openproject) | 18.6k★, pushed 2026-12-25 | Classic PM (Gantt, work packages, time) | Separate service; GPL; enterprise-y. |
| **Leantime** | AGPL-3.0 | 12.3k★ | Goals-focused PM | Separate service. |
| **Kaneo** | **MIT** (usekaneo/kaneo) | 10.2k★, pushed 2026-12-24 | Boards, Gantt, GitHub integration; self-host or cloud | The only permissively licensed active PM app in this list; still a standalone product. |
| **Vikunja** | AGPL-3.0 | 6.5k★ | Todo/task manager | Separate service. |
| **Focalboard (community fork)** | Repo page says MIT; GitHub API reports NOASSERTION | 26.6k★, last push 2026-05-18 | Trello/Notion-style boards | Community-maintained, slow; verify licence before use. |
| **Multica** (already vendored in studio-admin `engine/multica`) | **"Multica License"** = Apache-2.0 + conditions; no third-party hosted/embedded commercial use without a licence; branding stays; ee dirs commercial | Workspace/member(owner/admin/member)/project/issue/agents tables | Engine (Go) + app | Fine for single-org internal use (studio-admin's stated decision); **not** distributable inside products/apps you sell without a commercial licence. |

Implication: "project management" as a *feature of your apps* (tenant-scoped projects, members, roles, tasks, views in your own shell/tokens) is a schema + ui-studio screens problem, not a product you can drop in. Installing Plane/Huly/Kaneo gives you their UI/stack, not ui-studio components.

### 3.4 Billing / entitlements (adjacent "etc.")

- **Stripe** is already the billing integration in Eucordia (entitlement ledger + webhook), Yrka (tests/routes), studio-admin (billing gateway) — keep it.
- **Better Auth payment plugins**: Stripe (subscriptions), Polar, Autumn, Creem, Dodo, Commet (plugins page). If org plans are simple, let Better Auth's Stripe plugin own customer/subscription records and keep an app entitlement table.
- **Open source billing backends**: **Lago** (AGPL-3.0, 11.0k★, metering/pricing/invoicing), **Polar** (Apache-2.0, 10.6k★, merchant-of-record billing). Only needed for usage-based metering/invoicing beyond Stripe subscriptions.

### 3.5 Audit logs / SSO / SCIM

- **SSO/SCIM**: Better Auth `sso` (OIDC + SAML, per-org connections, DNS domain verification) and `scim` (SCIM 2.0 users/groups; **needs interactive-transaction DB support** — Neon HTTP driver cannot; D1 cannot). Self-service SSO onboarding link is in Better Auth Infrastructure (commercial); enterprise features by contact.
- **Audit log**: no OSS "drop-in"; use Better Auth `organizationHooks` (before/after create/update/delete org, member, team, invitation, role) → append-only `audit_log` table; Yrka `packages/audit` (redaction + ops logging) is a reference; WorkOS Audit Logs if you need managed streaming/export.

---

## 4. Gap matrix → suggested owner/standard

| System item needed for apps | Closest thing you own today | Open-source standard to adopt | Notes |
|---|---|---|---|
| Auth methods, sessions, password reset, verification | Eucordia (email/pw, Google, magic link); studio-admin (all methods, Supabase) | Better Auth core + plugins (2FA, passkey, email OTP, magic link, multi-session, generic OAuth, have-i-been-pwned, captcha) | One auth core for every app. Keep per-request factory pattern (Eucordia) on Workers. |
| Auth "adapter" seam | ui-studio `AppContext` lacks it; studio-admin `getSession()` canon (not yet unified); Jami `getSession` BYOA | Better Auth as reference adapter; keep a single `getSession()`/identity contract at the host; never duplicate credential readers | Extend `AppCapability` union + `AppContext` with `session`, `org`, `can()`, etc. |
| Tenants / organizations | Eucordia wedding = tenant; studio-admin `accounts` personal/team; Yrka org; Jami org tables | **Better Auth `organization` plugin** (org, member, invitation, session.activeOrganizationId) | Don't invent another org table; if a wedding is a workspace, model `organization = agency/account` and `project = wedding` (or keep wedding = org if no multi-wedding customer). |
| Teams / sub-groups | Eucordia chat groups (not auth); Hummingbird scheduling teams; Jami org (flat) | **Better Auth `teams: { enabled: true }`** (team + teamMember + invitations with teamId) | Groups-as-audience vs teams-as-RBAC are different things; don't conflate. |
| Membership roles / custom RBAC | Eucordia hard-coded map; Yrka DB roles (domain); studio-admin hierarchy roles (2 used) | **Better Auth `ac` + dynamicAccessControl** (runtime roles in DB, `hasPermission`), static `createAccessControl` for built-ins | Single source of role→permission; no duplicate hard-coded maps in UI + server. |
| Invitations, ownership transfer, leave/delete | Eucordia custom (hashed, email-bound, expiry); studio-admin flows complete | Better Auth org plugin invitations + hooks; studio-admin as UI/flow reference | Keep email-match, single-use, expiry, owner-protection invariants. |
| Per-project / per-resource sharing | Jami `shares` + `assertAccess` (MIT); no equivalent in Eucordia | Jami helpers for simple app-local sharing; **OpenFGA or SpiceDB** when you need cross-service / queryable relationships | Decide only when a project must be shared with non-org members or per-item roles. |
| Projects / tasks | ui-studio local builder projects; studio-admin Multica engine (licence-restricted); ui-studio Kanban block + Data Table | Own tenant-scoped `projects`, `project_members`, `tasks` + ui-studio views; or integrate Plane/Kaneo/Huly as an external service | Keep projects = tenant-scoped resource with membership roles (viewer/editor/admin) behind the same authz check. |
| Billing / plans / entitlements | Eucordia ledger + Stripe events (no UI); studio-admin billing gateway UI + per-seat service | Stripe + Better Auth Stripe plugin (or Eucordia ledger pattern) + ui-studio billing screens; Lago/Polar only for metered billing | Plans map to permissions/limits; entitlement checks server-side, UI only reflects them. |
| API keys / service tokens | Eucordia hashed scoped MCP tokens; Jami service tokens + remote MCP OAuth | Better Auth `api-key` plugin (org-scoped keys, rotation) + Jami MCP OAuth patterns (MIT) | Hashing, TTL, scopes, last-used, revoke. |
| Enterprise SSO / SCIM | None | Better Auth `sso`/`scim` (self-hosted) or Keycloak/Authentik/Zitadel as IdP with OIDC | SCIM needs a transaction-capable DB driver. |
| Admin / superadmin / impersonation | Yrka super-admin schema; studio-admin super-admin; none in Eucordia | Better Auth `admin` plugin (ban, impersonate, roles, sessions) | Keep admin separate from tenant owner. |
| Audit log | Yrka `packages/audit`; Jami audit skill; none in Eucordia | Better Auth organizationHooks → append-only audit table; OTel logs | No OSS drop-in; small table + hooks is enough. |
| Project management service (if you want full PM) | studio-admin Multica engine (internal-only licence) | Plane (AGPL), Huly (EPL), OpenProject (GPL), Kaneo (MIT) | Choose by licence + ops budget, not by features. |
| Systems UI screens | static auth block + shell settings in ui-studio; real implementations in studio-admin/Eucordia (tokens not ui-studio) | Build as ui-studio registry items on Base UI + tokens; Better Auth UI (MIT, Radix) as flow/UX reference | List: auth screens, verify/reset, MFA/passkey, accept-invite, org switcher/create/settings, members/invites/roles, teams, project list/settings/sharing, billing portal/plans/usage, API keys, webhooks, audit log, admin. |

---

## 5. Recommended drop-in shape for ui-studio

1. **Do not put auth/RBAC logic in `packages/theme` or `packages/builder`** (they are framework-agnostic pure TS, and must stay so). Add a systems layer only as:
   - a small adapter-agnostic contracts package (types: Session, Org, Member, Role, Permission, Team, Invitation, Project, Entitlement, ApiKey; capability check signature `can(permission, resource?)`), and
   - UI registry items / apps (manifest-driven) that consume those contracts through the shell's `AppContext`, and
   - reference adapters (Better Auth + Drizzle/Neon/Hono; Supabase; in-memory demo) kept outside the UI packages.
2. **Extend the existing systems seam rather than inventing a new one.** Today `AppContext = { account: { id, isPersonal }, data, storage, chat }` and `AppCapability = 'data' | 'storage' | 'chat'`. The missing capabilities are `auth/session`, `org` (active org, members, roles, permissions), `teams`, `projects`, `billing/entitlements`, `apiKeys`, `audit`. Add one capability at a time with a mock adapter so the Studio showcase still runs with zero backend.
3. **Reference adapter stack (recommended):** Better Auth 1.7.x on your existing composition root (Eucordia's `createAuth` per-request + Drizzle adapter is the working proof on Workers + Neon), with plugins `organization({ ac, dynamicAccessControl: { enabled: true }, teams: { enabled: true } })`, `admin()`, `apiKey()`, and optionally `sso()`/`scim()`. Session contract = one `getSession()` (Jami's BYOA callback is the model for swapping in Clerk/Auth0/Supabase later without touching UI).
4. **Borrow, do not rewrite, what is MIT:** Jami Studio's `getSession` plugin shape, org schema/rank helpers, sharing helpers (`ownableColumns`, `accessFilter`, `resolveAccess`, `assertAccess`), runWithRequestContext, org-scoped credential lookup, MCP OAuth/refresh-token code. Eucordia's guard structure and hashed-token/ledger patterns are yours already.
5. **Do not lift MakerKit-derived studio-admin code or Multica engine into anything distributed** until licences are cleared; use them as reference/UX and internal tooling only.
6. **UI strategy:** ui-studio is Base UI + its own tokens. Better Auth UI's shadcn variant depends on Radix primitives; porting each screen to Base UI is real work but the flows/states are already specified there (sign-in, 2FA, passkey, sessions, org switcher, people/invitations, teams, roles, API keys). Eucordia's `TeamPanel` and studio-admin's team-account dialogs can serve as second references for behaviour, not style.

---

## 6. Decisions I'd put to you (with a default)

1. **Systems stack for ui-studio:** Better Auth + Drizzle/Postgres (compatible with Eucordia/Neon/Workers) **[recommended]** vs Supabase-first (matches studio-admin/Yrka, but Better Auth's org/teams/dynamic RBAC would be hand-built on RLS again) vs external IdP (Keycloak/Authentik/Zitadel) for enterprise SSO alongside an app-side org table. Default: Better Auth; add external IdP only for customers that demand SAML/LDAP.
2. **Is a "tenant" the wedding/workspace or is there an org above it (agency/planner owning many)?** Eucordia today has no org above weddings. Decide before naming tables; Better Auth org = account/agency, project = wedding would be the B2B shape; if every customer is one wedding, wedding = org works.
3. **Resource-level sharing now or later?** Org roles first; only add OpenFGA/SpiceDB if projects must be shared outside the org or with per-item roles. **[recommended: defer]**
4. **Projects:** lightweight built-in `projects/tasks` + ui-studio views **[recommended for a design-system showcase]** vs integrate Plane/Kaneo as an external PM. Avoid embedding Multica commercially without a licence.
5. **Where the systems layer lives:** ui-studio ships contracts + UI + mock adapter; real backends live in each app host (Eucordia today, future apps later). **[recommended — keeps ui-studio framework-agnostic]**

---

## 7. Sources (accessed 2026-12-25)

- Better Auth — plugins index, organization, admin, SSO, SCIM, docs intro: https://better-auth.com/docs/plugins , /docs/plugins/organization , /docs/plugins/admin , /docs/plugins/sso , /docs/plugins/scim , /docs ; npm `better-auth@1.7.32` (modified 2026-12-23); GitHub better-auth/better-auth (MIT, 31.2k★, pushed 2026-12-23).
- Better Auth UI — https://better-auth-ui.com/ , https://better-auth-ui.com/docs/shadcn/plugins/organization ; npm `better-auth-ui@3.2.27` (MIT; peer deps @radix-ui/*); GitHub better-auth-ui/better-auth-ui (MIT, 1,743★, pushed 2026-12-22).
- Neon Managed Better Auth — https://neon.com/faqs/managed-better-auth-vs-self-hosting-better-auth (updated 2026-11-21); https://neon.com/docs/auth/guides/plugins/organization (updated 2026-12-07).
- Keycloak — https://www.keycloak.org/downloads (26.8.4); https://www.keycloak.org/2026/04/keycloak-2660-released (2026-04-08); https://www.keycloak.org/2026/04/org-groups ; https://keycloak.org/2026/05/org-fgap (2026-05-07).
- Zitadel — https://github.com/zitadel/zitadel (AGPL-3.0, 15.9k★); https://github.com/zitadel/zitadel/blob/main/LICENSING.md ; https://help.zitadel.com/zitadel-licensing-faqs ; https://zitadel.com/docs/guides/manage/console/organizations-overview .
- Ory — https://github.com/ory/kratos , https://github.com/ory/keto (Apache-2.0).
- Authentik — https://github.com/goauthentik/authentik (MIT core + enterprise dir; LICENSE file).
- Logto — https://github.com/logto-io/logto (MPL-2.0).
- SuperTokens — https://github.com/supertokens/supertokens-core (Apache-2.0 outside `ee/`), https://supertokens.com/pricing .
- Appwrite — https://github.com/appwrite/appwrite (BSD-3-Clause).
- Supabase — https://github.com/supabase/supabase (Apache-2.0).
- Hexclave — https://github.com/hexclave/hexclave (formerly stack-auth/stack-auth; per-package client MIT / server AGPLv3 per LICENSE).
- Clerk — https://clerk.com/pricing ; WorkOS — https://workos.com/pricing .
- OpenFGA — https://openfga.dev/blog/incubation-announcement (CNCF Incubation, 2026-01-07); https://github.com/openfga/openfga (Apache-2.0).
- SpiceDB — https://github.com/authzed/spicedb (Apache-2.0). Cerbos — https://github.com/cerbos/cerbos (Apache-2.0). Casbin — https://github.com/apache/casbin (Apache-2.0; Apache Incubator entry 2026-02-07 per incubator.apache.org/projects/casbin.html). Cedar — https://github.com/cedar-policy/cedar (Apache-2.0; CNCF Sandbox 2025-10-08, https://cncf.io/projects/cedar). Oso — https://github.com/osohq/oso (archived legacy). Permify — https://github.com/Permify/permify (AGPL-3.0, part of FusionAuth).
- Plane — https://plane.so/open-source , https://github.com/makeplane/plane (AGPL-3.0). Huly — https://github.com/hcengineering/platform (EPL-2.0). OpenProject — https://github.com/opf/openproject (GPL-3.0). Vikunja — https://github.com/go-vikunja/vikunja (AGPL-3.0). Leantime — https://github.com/Leantime/leantime (AGPL-3.0). Kaneo — https://github.com/usekaneo/kaneo (MIT). Focalboard community fork — https://github.com/mattermost-community/focalboard (last push 2026-05-18; licence to verify). Multica — local `kit/studio-admin/engine/multica/LICENSE` (Multica License) and https://github.com/multica-ai/multica .
- Lago — https://github.com/getlago/lago (AGPL-3.0). Polar — https://github.com/polarsource/polar (Apache-2.0).
- GitHub API repo metadata queried 2026-12-25 for stars/licence/last push/archived status.