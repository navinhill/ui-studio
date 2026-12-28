# @navin_hill/organizations

## 0.2.4

### Patch Changes

- Updated dependencies
- Updated dependencies
- Updated dependencies
  - @navin_hill/contracts@0.5.0
  - @navin_hill/core@0.3.0
  - @navin_hill/db@0.2.2
  - @navin_hill/access@0.2.4

## 0.2.3

### Patch Changes

- Updated dependencies [98472e4]
  - @navin_hill/contracts@0.4.0
  - @navin_hill/access@0.2.3
  - @navin_hill/core@0.2.3

## 0.2.2

### Patch Changes

- Updated dependencies [1b5cf20]
  - @navin_hill/contracts@0.3.0
  - @navin_hill/access@0.2.2
  - @navin_hill/core@0.2.2

## 0.2.1

### Patch Changes

- 877afa2: Ship compiled ESM + `.d.ts` under `dist/` in every platform tarball so published packages run on plain Node (and bundlers) without native TypeScript stripping; workspace development still resolves `src/`. Also fixes `@navin_hill/db-pglite` creating the PGlite data directory before opening a fresh file database, and `@navin_hill/storage-s3` reading object size from Cloudflare R2 (identity encoding + ranged GET fallback when content-length is missing).
- Updated dependencies [877afa2]
  - @navin_hill/contracts@0.2.1
  - @navin_hill/db@0.2.1
  - @navin_hill/core@0.2.1
  - @navin_hill/access@0.2.1

## 0.2.0

### Minor Changes

- 169b57e: Platform packages: complete the reusable platform family (slices 2–6) and make every package publishable.
  
  - **Foundation**: contracts adds the full permission registry (17 resources), Zod schemas, ports and mode presets; db adds the platform schema and idempotent `0002_platform_features` migration; core adds teams, dynamic roles, resource sharing, pure policy engine, notification outbox/webhooks/alerts, billing/entitlements/usage, approval policy, agents/tools/API keys, OAuth 2.1 server, typed content + SEO, commerce, admin and audit filters/CSV; new `@navin_hill/cli` (`navin init` / `doctor` / `migrate`).
  - **Features**: new `billing`, `notifications` (+ `./email` React Email templates), `agents`, `audit`, `content`, `commerce`, `admin`; access adds `RolesPanel`; organizations adds teams, settings and dynamic-role screens; projects adds task board, members and sharing panels; auth adds forgot/reset password screens.
  - **Adapters**: new `auth-oidc`, `db-none`, `mail-console`, `mail-resend`, `mail-cloudflare`, `mail-smtp`, `notifications-webhook`, `storage-memory`, `storage-local`, `storage-s3`, `billing-stripe`, `billing-polar`, `sharing-openfga`, `content-files`, `content-db`, `mcp`; `http-hono` now exposes the complete REST surface (orgs, settings, members, invites, teams, roles, projects, tasks, sharing, notifications, webhooks, billing, commerce, agents, approvals, API keys, audit, content/SEO, admin, OAuth, MCP) with route guards; `auth-better-auth` adds email verification/reset callbacks, rate limits and plugin passthrough; `auth-none` reloads sessions per request and supports an opt-in demo `platformRole`.
  - **Docs & release**: READMEs for every platform package, rewritten `docs/platform.md`, `scripts/release-packages.mjs` + release workflow publishing all publishable packages and tagging per package once bootstrapped on npm.

### Patch Changes

- Updated dependencies [169b57e]
  - @navin_hill/contracts@0.2.0
  - @navin_hill/db@0.2.0
  - @navin_hill/core@0.2.0
  - @navin_hill/access@0.2.0
