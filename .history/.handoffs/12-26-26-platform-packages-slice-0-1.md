# Session Handoff - Platform packages Slice 0 + 1 (auth, organizations, access, projects, agnostic adapters) (12-26-26)

- **Date:** December 26, 2026
- **Branch:** `main`
- **Commit:** `feat(platform): add auth, organizations, access, projects packages with agnostic adapters (slice 0+1)`

## What shipped

Blueprint: `_ops/research/2026-12-26-systems-blueprint.md` (untracked research note, local). Docs: `docs/platform.md` (+ `docs/README.md` index).

### Packages (new workspace globs in `pnpm-workspace.yaml`: `packages/foundation/*`, `packages/features/*`, `packages/adapters/*`)

- **Foundation**
  - `@navin_hill/contracts` — one permission registry (`resource:action`, 11 resources), built-in roles (owner/admin/member), Zod input schemas, `Session`/`AuthAdapter`/`RuntimeAdapter` ports, `defineConfig` (`navinhill.config.ts` types).
  - `@navin_hill/db` — one Drizzle schema + embedded idempotent SQL migrations: Better Auth tables (user, session with activeOrganizationId/activeTeamId, account, verification, organization, member, invitation + tokenHash/teamId, team, teamMember, organizationRole) + `projects`, `project_members`, `resource_shares`, `audit_events`. Every tenant row has `organization_id`.
  - `@navin_hill/core` — permissions (built-in + dynamic `organization_roles` expansion), orgs (personal org per user, org above projects), members (last-owner protection, owner-only ownership changes), hashed single-use email-bound invitations (idempotent re-accept for existing member), projects, sessions (`loadSessionForUser`, `getOrgAccess`), local owner bootstrap, audit log, `DomainError`.
  - `@navin_hill/testing` — DB adapter contract suite (`runDbContractTests`, randomized ids).
- **Features** (`.` pure + `./react` using `@navin_hill/ui-studio` Base UI primitives + tokens only)
  - `@navin_hill/access` — registry re-exports + `RoleBadge`, `RoleSelect`, `PermissionGate`.
  - `@navin_hill/auth` — session helpers + `SignInForm`, `SignUpForm`, `UserBadge`.
  - `@navin_hill/organizations` — org/member/invite services + `OrgSwitcher`, `CreateOrganizationForm`, `MembersPanel`, `AcceptInvitationCard`.
  - `@navin_hill/projects` — project service + `ProjectList`, `CreateProjectForm`.
- **Adapters**
  - `@navin_hill/auth-better-auth` — Better Auth 1.7.32 + Drizzle adapter; organization plugin with `ac` from the registry, built-in roles, `dynamicAccessControl`, `teams`; AuthAdapter wrapper (`getSession`, handler, `activateOrganization` via `setActiveOrganization`).
  - `@navin_hill/auth-none` — synthetic local owner + personal org; active org via `x-active-org-id`.
  - `@navin_hill/db-pglite` — memory://, filesystem, idb://; `sync()` flushes to IndexedDB/fs. `@navin_hill/db-memory`, `@navin_hill/db-neon` (Neon HTTP), `@navin_hill/db-pg` (node-postgres).
  - `@navin_hill/http-hono` — Hono 5 REST API (health, auth handler, me, orgs, activate, members, invitations, invites accept, projects, audit), per-org permission guards, RFC 9457 problem JSON.
  - `@navin_hill/runtime-node`, `-cloudflare`, `-vercel`, `-netlify` — production detection, client IP trust, secure request detection.
- **Demo app** `apps/example` (`@navin_hill/example`) — same UI + domain code across:
  - browser: PGlite in browser (`idb://navin-example`, persisted, memory fallback) + authless;
  - local authless: Hono on Node + PGlite file (`AUTH=none`);
  - local Better Auth: Hono on Node + PGlite file + Better Auth (`--auth better-auth`);
  - cloud: `server/worker.ts` + `wrangler.toml` (Neon HTTP + Better Auth, assets `dist-http`, `run_worker_first = ["/api/*"]`).

## Verification (all run 2026-12-26)

- `pnpm -r typecheck` — green across all 29 workspace projects (including existing studio).
- Tests (node:test): contracts 4/4; DB contract suite on PGlite 4/4 and memory 4/4; http-hono authless + Better Auth 2/2; runtime-node/cloudflare/vercel/netlify 1/1 each.
- Builds: `build:http` (dist-http) and `build` (browser dist, PGlite code-split) succeed.
- Playwright (Edge, headless) against live processes:
  - browser mode (preview :4340): auto local session → create org → create project → reload persists (IndexedDB).
  - local authless HTTP (:8788): auto local session → create org → create project → reload persists.
  - local Better Auth HTTP (:8787): sign-in screen → sign up → personal org → create org (activate) → create project → invite link + pending invite → sign out → sign in again.
- Cloudflare: `pnpm --filter @navin_hill/example worker:dry-run` (wrangler 4.177.0 `deploy --dry-run`) bundles the Worker (3.24 MB / 565 KB gzip) with Neon + Better Auth + Hono; assets read from dist-http.
- `pnpm install --frozen-lockfile --ignore-scripts` passes.

## Caveats / not done

- Live Neon + Cloudflare deploy not run (no credentials / DATABASE_URL for a new database). Cloud path is verified only by bundle + shared code path with Better Auth tests. Migrations must be run once against the Neon DB (`migrate(db)`; no CLI yet).
- `@navin_hill/cli` (`navin init`/`navin migrate`), dynamic-role management UI/API, teams service/UI, resource sharing helpers, mail/notifications/billing, agents/MCP, content/commerce, admin/SSO/SCIM/OIDC/OpenFGA/hybrid are next slices.
- `_ops/research/` (blueprint + research docs) left untracked; pre-existing untracked `_ops/references/` and `vendor/daisyui/` untouched.
- `pnpm-workspace.yaml` gained `hono@5.0.6` in `minimumReleaseAgeExclude` (pnpm auto-added on install).


## Post-push CI (commit eedccec)

- Initial push `b12d711` failed at CI `pnpm install --frozen-lockfile` with `ERR_PNPM_IGNORED_BUILDS: esbuild@0.28.2, workerd@1.20261217.1` (introduced by the `wrangler` devDependency via pnpm 11's strict ignored-builds check).
- Fix commit `eedccec` — `fix(ci): allow esbuild and workerd build scripts for wrangler devDependency` adds `esbuild: true` and `workerd: true` under `allowBuilds` in `pnpm-workspace.yaml`; `pnpm install --frozen-lockfile` verified locally.
- CI on `eedccec` (all green):
  - Release completed success eedccec: https://github.com/navinhill/ui-studio/actions/runs/51918294679
  - Changesets completed success eedccec: https://github.com/navinhill/ui-studio/actions/runs/51918294664
  - Push on main completed success eedccec: https://github.com/navinhill/ui-studio/actions/runs/51918294197
