# @navin_hill/example

Reference app proving the platform mode matrix with the same UI and domain code.

| Mode | Backend | Auth | DB | Run |
|---|---|---|---|---|
| Browser | PGlite in the browser (IndexedDB `idb://navin-example`, memory fallback) | `none` (synthetic local owner) | PGlite | `pnpm --filter @navin_hill/example dev` → http://127.0.0.1:4340 |
| Local (authless) | Hono on Node | `none` | PGlite file (.data/navin-example) | `pnpm --filter @navin_hill/example build:http` then `pnpm --filter @navin_hill/example server` → http://localhost:8787 |
| Local (Better Auth) | Hono on Node | `better-auth` (email + password, personal org, org plugin, dynamic roles, teams) | PGlite file | `pnpm --filter @navin_hill/example server:better-auth` → http://localhost:8787 |
| Cloud | Cloudflare Worker (Hono) | `better-auth` | Neon HTTP | `wrangler deploy` with `DATABASE_URL`, `BETTER_AUTH_SECRET`, `APP_URL`; run migrations first |

Env for the Node server: `AUTH=none|better-auth` (or `--auth`), `PORT` (8787), `APP_URL`, `BETTER_AUTH_SECRET`, `PGLITE_DATA_DIR`.

## Dev against the Node API

```bash
pnpm --filter @navin_hill/example build:http
pnpm --filter @navin_hill/example server:better-auth
# in another terminal: vite --mode http proxies /api to http://localhost:8787
pnpm --filter @navin_hill/example dev:http
```

## What the app shows

- Sign-in / sign-up (Better Auth mode) or automatic local owner (authless).
- Personal organization on first session; org switcher; create organization.
- Members panel: invite by email (single-use hashed token + link), change roles, remove, revoke invites.
- Projects: tenant-scoped list/create (org above project).
- Session & permissions card: roles + capability checks from the one permission registry.
- `/accept-invite?token=...`: invitation preview + accept.
