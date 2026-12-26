---
"@navin_hill/contracts": minor
"@navin_hill/billing-polar": minor
"@navin_hill/billing-stripe": minor
"@navin_hill/content-files": minor
"@navin_hill/db": minor
"@navin_hill/core": minor
"@navin_hill/auth-better-auth": minor
"@navin_hill/auth-none": minor
"@navin_hill/auth-oidc": minor
"@navin_hill/content": minor
"@navin_hill/content-db": minor
"@navin_hill/db-neon": minor
"@navin_hill/db-none": minor
"@navin_hill/db-pg": minor
"@navin_hill/db-pglite": minor
"@navin_hill/db-memory": minor
"@navin_hill/cli": minor
"@navin_hill/http-hono": minor
"@navin_hill/mail-cloudflare": minor
"@navin_hill/mail-console": minor
"@navin_hill/mail-resend": minor
"@navin_hill/mail-smtp": minor
"@navin_hill/mcp": minor
"@navin_hill/notifications-webhook": minor
"@navin_hill/runtime-cloudflare": minor
"@navin_hill/runtime-node": minor
"@navin_hill/runtime-netlify": minor
"@navin_hill/runtime-vercel": minor
"@navin_hill/sharing-openfga": minor
"@navin_hill/storage-local": minor
"@navin_hill/storage-memory": minor
"@navin_hill/storage-s3": minor
"@navin_hill/testing": minor
"@navin_hill/access": minor
"@navin_hill/admin": minor
"@navin_hill/agents": minor
"@navin_hill/audit": minor
"@navin_hill/auth": minor
"@navin_hill/billing": minor
"@navin_hill/commerce": minor
"@navin_hill/notifications": minor
"@navin_hill/organizations": minor
"@navin_hill/projects": minor
---

Platform packages: complete the reusable platform family (slices 2–6) and make every package publishable.

- **Foundation**: contracts adds the full permission registry (17 resources), Zod schemas, ports and mode presets; db adds the platform schema and idempotent `0002_platform_features` migration; core adds teams, dynamic roles, resource sharing, pure policy engine, notification outbox/webhooks/alerts, billing/entitlements/usage, approval policy, agents/tools/API keys, OAuth 2.1 server, typed content + SEO, commerce, admin and audit filters/CSV; new `@navin_hill/cli` (`navin init` / `doctor` / `migrate`).
- **Features**: new `billing`, `notifications` (+ `./email` React Email templates), `agents`, `audit`, `content`, `commerce`, `admin`; access adds `RolesPanel`; organizations adds teams, settings and dynamic-role screens; projects adds task board, members and sharing panels; auth adds forgot/reset password screens.
- **Adapters**: new `auth-oidc`, `db-none`, `mail-console`, `mail-resend`, `mail-cloudflare`, `mail-smtp`, `notifications-webhook`, `storage-memory`, `storage-local`, `storage-s3`, `billing-stripe`, `billing-polar`, `sharing-openfga`, `content-files`, `content-db`, `mcp`; `http-hono` now exposes the complete REST surface (orgs, settings, members, invites, teams, roles, projects, tasks, sharing, notifications, webhooks, billing, commerce, agents, approvals, API keys, audit, content/SEO, admin, OAuth, MCP) with route guards; `auth-better-auth` adds email verification/reset callbacks, rate limits and plugin passthrough; `auth-none` reloads sessions per request and supports an opt-in demo `platformRole`.
- **Docs & release**: READMEs for every platform package, rewritten `docs/platform.md`, `scripts/release-packages.mjs` + release workflow publishing all publishable packages and tagging per package once bootstrapped on npm.
