# Platform packages (auth, orgs, access, projects, adapters)

The reusable backend/system layer for apps built with ui-studio. MakerKit-style feature packages with completely agnostic adapters. The word "systems" is not used in any package name.

- Feature packages: `@navin_hill/<feature>` — pure `.` entry + optional `./react` entry (ui-studio tokens + Base UI primitives, no styling forks).
- Adapter packages: `@navin_hill/<port>-<provider>` — one port each, never import a feature.
- All packages are `private: true` + `publishConfig.access = "public"` in the ui-studio monorepo, released through the existing Changesets pipeline.

## Package map (Slice 0 + 1, shipped 2026-12-26)

| Layer | Package | What it is |
|---|---|---|
| Foundation | `@navin_hill/contracts` | Permission registry (`resource:action`), Zod input schemas, Session/AuthAdapter/RuntimeAdapter ports, `defineConfig` (`navinhill.config.ts` types). |
| Foundation | `@navin_hill/db` | One Drizzle schema + embedded idempotent SQL migrations. Better Auth tables (user, session, account, verification, organization, member, invitation, team, teamMember, organizationRole) + `projects`, `project_members`, `resource_shares`, `audit_events`. Every tenant row carries `organization_id`. |
| Foundation | `@navin_hill/core` | Domain core: permissions (built-in roles + dynamic roles from `organization_roles`), orgs (personal org per user, org above projects), members, hashed single-use email-bound invitations, projects, sessions (`loadSessionForUser`, `getOrgAccess`), local owner, audit log, DomainError. |
| Foundation | `@navin_hill/testing` | Database adapter contract suite (`runDbContractTests`) — randomized ids so it is safe on a scratch DB. |
| Feature | `@navin_hill/access` | Re-exports the permission registry + `can`; `./react`: `RoleBadge`, `RoleSelect`, `PermissionGate`. |
| Feature | `@navin_hill/auth` | Session helpers; `./react`: `SignInForm`, `SignUpForm`, `UserBadge`. |
| Feature | `@navin_hill/organizations` | Org/member/invitation services; `./react`: `OrgSwitcher`, `CreateOrganizationForm`, `MembersPanel`, `AcceptInvitationCard`. |
| Feature | `@navin_hill/projects` | Project service; `./react`: `ProjectList`, `CreateProjectForm`. |
| Adapter | `@navin_hill/auth-better-auth` | Better Auth 1.7.32 factory: Drizzle adapter, `organization` plugin with `ac` built from the registry, built-in roles (owner/admin/member), `dynamicAccessControl`, `teams`; wraps it as the platform AuthAdapter (`getSession`, handler, `activateOrganization`). |
| Adapter | `@navin_hill/auth-none` | Authless adapter: synthetic local owner + personal org; active org via `x-active-org-id` header. |
| Adapter | `@navin_hill/db-pglite` | PGlite: `memory://`, filesystem path (local/Node), `idb://` (browser IndexedDB); `sync()` flushes writes for browser persistence. |
| Adapter | `@navin_hill/db-memory` | PGlite `memory://` for tests/browser fallback. |
| Adapter | `@navin_hill/db-neon` | Neon serverless HTTP driver (Cloudflare Workers). |
| Adapter | `@navin_hill/db-pg` | node-postgres (Vercel/Netlify/Node/self-host/Supabase Postgres). |
| Adapter | `@navin_hill/http-hono` | Hono REST API: `/api/health`, `/api/auth/*`, `/api/me`, orgs, members, invitations, invites accept, projects, audit; guards per org route; RFC 9457 problem JSON. |
| Adapter | `@navin_hill/runtime-node` / `-cloudflare` / `-vercel` / `-netlify` | Runtime port: production detection, client IP trust (CF: `cf-connecting-ip` only; Netlify: `x-nf-client-connection-ip`; Vercel: `x-real-ip`/`x-forwarded-for`; Node: optional proxy trust), secure request detection. |
| App | `apps/example` (`@navin_hill/example`) | Reference app proving browser, local authless, local Better Auth and cloud Worker entry with the same UI. |

Dependency direction: `contracts` → `db` → `core` → `features`; adapters implement contracts; `ui` entries depend on `@navin_hill/ui-studio` primitives + tokens only.

## Tenancy + RBAC

- **Organization is the tenant.** Every user gets a personal org (`org_personal_<userId>`) on first session; team orgs are created via `POST /api/orgs` (slug unique). Teams are Better Auth `team`/`teamMember` tables; invitations may carry `teamId`.
- **Projects live under the org** (`projects.organization_id`, unique slug per org, creator added to `project_members` as owner).
- **One permission registry** (`contracts/src/permissions.ts`): resources `organization, member, invitation, team, ac, project, billing, notification, apiKey, agent, audit`. Built-in roles: `owner` = all, `admin` = all except `organization:delete`, `member` = read-only set. Dynamic roles created through Better Auth (`organizationRole` table) are expanded by core `loadCustomRoles`.
- **Guards**: HTTP routes check membership + `hasPermission` for the route's org (not just the active org); last owner cannot be demoted/removed; only owners change ownership; invites are hashed, email-bound, expiring, single-use (accepting again as the same member is idempotent); every mutation writes `audit_events`.
- **Session contract**: one `AuthAdapter.getSession(request) → Session | null` with `user, orgId, org, roles, permissions, authMethod`. Better Auth mode persists active org in `session.activeOrganizationId`; authless mode reads `x-active-org-id` (the demo remembers it in localStorage).

## HTTP API (http-hono)

`GET /api/health` · `ALL /api/auth/*` (Better Auth handler) · `GET /api/me` · `GET/POST /api/orgs` · `POST /api/orgs/:orgId/activate` · `GET /api/orgs/:orgId/members` · `GET/POST /api/orgs/:orgId/invitations` · `DELETE /api/orgs/:orgId/invitations/:id` · `PATCH/DELETE /api/orgs/:orgId/members/:id` · `GET /api/invites/:token` · `POST /api/invites/accept` · `GET/POST /api/orgs/:orgId/projects` · `GET /api/orgs/:orgId/audit`.

Errors are RFC 9457 problem JSON (`type, title, status, detail, code`). Domain errors map 1:1; unknown errors return 500 without leaking details.

## Example app (`apps/example`)

```sh
pnpm --filter @navin_hill/example dev              # browser: PGlite in browser (idb://) + authless → http://127.0.0.1:4340
pnpm --filter @navin_hill/example build:http       # UI wired to HTTP API (dist-http)
pnpm --filter @navin_hill/example server           # local authless: Hono + PGlite file → http://localhost:8787
pnpm --filter @navin_hill/example server:better-auth  # local Better Auth: sign-up/sign-in + org plugin
pnpm --filter @navin_hill/example dev:http         # Vite dev with /api proxy to 8787
pnpm --filter @navin_hill/example worker:dry-run   # Cloudflare Workers dry-run bundle (Neon + Better Auth)
```

Cloud: `server/worker.ts` + `wrangler.toml` (assets `dist-http`, `run_worker_first = ["/api/*"]`). Needs `DATABASE_URL` (Neon), `BETTER_AUTH_SECRET`, `APP_URL`; run `migrate(db)` once against the database before first use (no CLI yet — see next slices). Not live-tested against a real Neon database in this pass (no credentials); the Worker bundle was verified with `wrangler deploy --dry-run`.

## Verified (2026-12-26)

- Unit/integration tests: contracts permissions 4/4; db contract suite on PGlite 4/4 and memory 4/4; http-hono authless + Better Auth 2/2; runtime adapters 4/4.
- Typecheck: all foundation, feature, adapter packages + `apps/example`.
- Browser (Playwright, Edge): browser mode (in-browser PGlite, create org/project, reload persists via IndexedDB); local authless HTTP (create org/project, reload persists); local Better Auth HTTP (sign up → personal org → create org → create project → invite link → sign out → sign in).
- Cloud: `wrangler deploy --dry-run` bundle built (3.2 MB / 565 KB gzip) with Neon + Better Auth + Hono; live Neon/Cloudflare deploy not run (no credentials).

## Not in this slice (next)

Slice 2: dynamic role management UI/API (Better Auth `/organization/create-role` pass-through), teams service + UI, resource sharing (`resource_shares` tables exist, helpers not yet), route-guard coverage test. Then Slice 3: mail adapters + React Email templates, notifications/outbox/alerts, Stripe billing. Slice 4: agent tool registry, approvals, agent grants, MCP OAuth + MCP server factory. Slice 5: content + commerce + static mode. Slice 6: admin, SSO/SCIM, OIDC adapter, OpenFGA adapter, hybrid sync. `@navin_hill/cli` (`navin init`/`navin migrate`) and `navinhill.config.ts` loader are not built yet; `defineConfig` types exist.
