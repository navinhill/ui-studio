# @navin_hill/example

Reference app proving the platform mode matrix with the same UI and domain code. One tabbed UI (`src/App.tsx`) talks to either an in-browser backend or the HTTP API; the Node server and Cloudflare Worker compose the same `createHttpApp` with different adapters.

| Mode | Backend | Auth | DB | Run |
|---|---|---|---|---|
| Browser | PGlite in the browser (IndexedDB `idb://navin-example`, memory fallback) | `none` (local owner promoted to `super_admin` so Admin is explorable) | PGlite | `pnpm --filter @navin_hill/example dev` → http://127.0.0.1:4340 (or `build` + `vite preview`) |
| Local (authless) | Hono on Node | `none` (`platformRole` via `DEMO_PLATFORM_ADMIN=true`) | PGlite file (`.data/navin-example`) | `build:http` then `server` → http://localhost:8787 |
| Local (Better Auth) | Hono on Node | `better-auth` (email + password, personal org, org plugin, dynamic roles, teams) | PGlite file | `server:better-auth` → http://localhost:8787 |
| Cloud | Cloudflare Worker (Hono + `/mcp`) | `better-auth` (or `AUTH_MODE=none`) | Neon HTTP | `wrangler deploy` after `build:http` + migrations |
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

## Verified

Playwright (Edge) runs cover the full tabbed flow in three modes — local authless HTTP, local Better Auth HTTP, and browser mode via `vite preview` — each ending with reload persistence and screenshots in `.data/` (`verify-platform-project.png`, `verify-platform-ba.png`, `verify-platform-browser.png`). See `docs/platform.md` for the full verification record.

Cloud deploy needs credentials not present in the dev environment (`DATABASE_URL`, Cloudflare); the Worker bundle is verified with `worker:dry-run`.
