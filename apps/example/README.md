# @navin_hill/example

Reference app proving the platform mode matrix with the same UI and domain code. One tabbed UI (`src/App.tsx`) talks to either an in-browser backend or the HTTP API; the Node server and Cloudflare Worker compose the same `createHttpApp` with different adapters.

| Mode | Backend | Auth | DB | Run |
|---|---|---|---|---|
| Browser | PGlite in the browser (IndexedDB `idb://navin-example`, memory fallback) | `none` (local owner promoted to `super_admin` so Admin is explorable) | PGlite | `pnpm --filter @navin_hill/example dev` → http://127.0.0.1:4340 (or `build` + `vite preview`) |
| Local (authless) | Hono on Node | `none` (`platformRole` via `DEMO_PLATFORM_ADMIN=true`) | PGlite file (`.data/navin-example`) | `build:http` then `server` → http://localhost:8787 |
| Local (Better Auth) | Hono on Node | `better-auth` (email + password, personal org, org plugin, dynamic roles, teams) | PGlite file | `server:better-auth` → http://localhost:8787 |
| Cloud | Cloudflare Worker (Hono + `/mcp`), live at https://navin-example.navin-hill.workers.dev | `better-auth` (or `AUTH_MODE=none`) | Neon HTTP (project `navin-platform-example`) | `pnpm --filter @navin_hill/example deploy` after `build:http` + `navin migrate` |
| Static assets | `[assets]` from `dist-http` | — | — | served by the Worker; API routes win via `run_worker_first` |

## Scripts

```sh
pnpm --filter @navin_hill/example dev                  # Vite browser mode (mode=browser)
pnpm --filter @navin_hill/example build                # static browser build → dist/
pnpm --filter @navin_hill/example build:http           # UI wired to the HTTP API → dist-http/
pnpm --filter @navin_hill/example server               # local authless Node server (:8787)
pnpm --filter @navin_hill/example server:better-auth   # local Better Auth Node server (:8787)
pnpm --filter @navin_hill/example dev:http             # Vite dev with /api proxy to :8787
pnpm --filter @navin_hill/example worker:dry-run       # wrangler deploy --dry-run bundle check
pnpm --filter @navin_hill/example deploy           # deploy the Worker + dist-http assets (needs CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID)
pnpm --filter @navin_hill/example typecheck
```

## Environment

Node server: `AUTH=none|better-auth` (or `--auth`), `PORT` (8787), `APP_URL`, `BETTER_AUTH_SECRET`, `PGLITE_DATA_DIR`, `MAIL_FROM`, `DEMO_PLATFORM_ADMIN=true` (promote the authless local owner to `super_admin`), `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` (optional; otherwise manual billing switch is enabled).

Worker (`wrangler.toml` / `Env`): `DATABASE_URL` (Neon), `BETTER_AUTH_SECRET`, `APP_URL`, `AUTH_MODE` (`better-auth` default, `none` for demos), `RESEND_API_KEY` (falls back to console mail), `MAIL_FROM`, `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`, `POLAR_ACCESS_TOKEN` + `POLAR_WEBHOOK_SECRET`, `ALLOW_MANUAL_BILLING=true`.

## Composition

- `server/node.ts`: PGlite + Node runtime + Node auth (none / Better Auth) + API-key adapter, console mail, React Email rendering, webhook sender, `content-db`, MCP server, optional Stripe billing + commerce, manual billing, static `dist-http` serving.
- `server/worker.ts`: Neon HTTP + Cloudflare runtime + Better Auth (or authless) + API keys, Resend or console mail, React Email rendering, webhook sender, `content-db`, MCP server, Stripe or Polar billing + commerce, static assets via `[assets]`.
- `src/browser-backend.ts`: PGlite (`idb://`) + authless in the tab, browser content adapter, all domain modules in-process.
- `src/http-backend.ts`: typed client over the Hono API (session cookie, `x-active-org-id` header remembered in localStorage).
- `src/content-model.ts`: shared `blog` collection definition used by both servers.

## What the app shows

Tabs: **General** (org overview, create org, switcher, permission-gated action chips), **Members** (invites, roles, dynamic roles), **Access** (built-in + custom roles, permission matrix, `RolesPanel`), **Projects** (projects, task board, members, sharing), **Agents** (agents, grants, tool runner with approve & run, approvals, API keys), **Notifications** (inbox, send test, preferences, webhook endpoints, outbox, billing plans + manual switch), **Content & store** (blog entries, sitemap/feed links, products, orders), **Audit** (filters + CSV export), **Admin** (platform stats, users, organizations — shown to platform admins only).

`/accept-invite?token=...` renders the invitation preview + accept card.

## Live deployment (Cloudflare Workers + Neon + Resend)

Deployed 2026-12-26 at <https://navin-example.navin-hill.workers.dev> (Cloudflare account `navin_hill`, Workers subdomain `navin-hill`, Neon project `navin-platform-example` in `aws-us-east-2`, Resend domain `mail.navinhill.com` with sending from `no-reply@mail.navinhill.com`).

```sh
# 1. build the HTTP-wired UI and deploy the bundle + static assets
pnpm --filter @navin_hill/example build:http
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... pnpm --filter @navin_hill/example deploy
# 2. upload Worker secrets (wrangler secret bulk expects a JSON object of name -> value)
#    DATABASE_URL (Neon pooled connection string), BETTER_AUTH_SECRET (32+ chars),
#    RESEND_API_KEY, MAIL_FROM, ALLOW_MANUAL_BILLING=true
pnpm --filter @navin_hill/example exec wrangler secret bulk ./secrets.json --config wrangler.toml
```

`wrangler.toml` routes every non-asset endpoint to the Worker first:
`run_worker_first = ["/api/*", "/oauth/*", "/.well-known/*", "/mcp", "/sitemap.xml", "/robots.txt"]`. Without those patterns the SPA `not_found_handling` fallback would answer OAuth discovery, MCP, sitemap and robots requests with `index.html`.

Live verification against the deployed Worker: 19/19 end-to-end steps passed (Better Auth sign-up/sign-in, org create + activate, team/role/project/task/share, notifications/preferences/webhooks/outbox, manual billing + usage, agents + approvals + API-key scopes, audit JSON/CSV, content draft -> publish + public feed/sitemap, commerce product, OAuth 2.1 PKCE + MCP `initialize`/`tools/list`/`tools/call`, admin gating); a promoted `super_admin` then exercised `/api/admin/stats`, users, organizations, audit and user role PATCH; invitation mail rendered and sent through Resend.

## Verified

Playwright (Edge) runs cover the full tabbed flow in three modes — local authless HTTP, local Better Auth HTTP, and browser mode via `vite preview` — each ending with reload persistence and screenshots in `.data/` (`verify-platform-project.png`, `verify-platform-ba.png`, `verify-platform-browser.png`). See `docs/platform.md` for the full verification record.

The deployed Worker was verified live end to end (see Live deployment above), and its UI was driven in a real browser (Playwright, Edge) through 20/20 steps: sign-up, personal org, create org, invite, team + member, dynamic role, project + tasks, team share, agent approval + executed tool call, API key create/revoke, test notification, manual Pro switch, content publish, store product, audit trail, reload persistence, sign out, sign in, org switch, projects still present — with zero unexpected console errors. Local modes were re-verified with Playwright after the final `db-pglite` / `storage-s3` fixes.
