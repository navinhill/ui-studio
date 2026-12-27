# @navin_hill/example

Reference app proving the platform mode matrix with the same UI, domain and server composition code. One tabbed UI (`src/App.tsx`) talks to either an in-browser backend or the HTTP API; every server/edge target (Node, Cloudflare Workers, Cloudflare Pages, Vercel, Netlify) uses the same `createExampleApp` composition root (`server/app.ts`) with different runtime, database and mail adapters.

| Mode | Backend | Auth | DB | Run |
|---|---|---|---|---|
| Browser | PGlite in the browser (IndexedDB `idb://navin-example`, memory fallback) | `none` (local owner promoted to `super_admin` so Admin is explorable) | PGlite | `pnpm --filter @navin_hill/example dev` → http://127.0.0.1:4340 (or `build` + `vite preview`) |
| Local (authless) | Hono on Node | `none` (`platformRole` via `DEMO_PLATFORM_ADMIN=true`) | PGlite file (`.data/navin-example`) | `build:http` then `server` → http://localhost:8787 |
| Local (Better Auth) | Hono on Node | `better-auth` (email + password, personal org, org plugin, dynamic roles, teams) | PGlite file | `server:better-auth` → http://localhost:8787 |
| Cloudflare Workers | Worker (Hono + `/mcp` + static assets), live at https://navin-example.navin-hill.workers.dev | `better-auth` (or `AUTH_MODE=none`) | Neon HTTP (project `navin-platform-example`) | `pnpm --filter @navin_hill/example deploy` after `build:http` + `navin migrate` |
| Cloudflare Pages | Pages project (`_worker.js` advanced mode + `_routes.json`), live at https://navin-example-pages.pages.dev | `better-auth` (or `AUTH_MODE=none`) | Neon HTTP (project `navin-platform-example`) | `pnpm --filter @navin_hill/example pages:build` then `pnpm --filter @navin_hill/example deploy:pages` |
| Netlify | Netlify Functions v2 (`api.mjs`) + static publish dir, live at https://navin-example-netlify.netlify.app | `better-auth` (or `AUTH_MODE=none`) | Neon HTTP (project `navin-platform-example`) | `pnpm --filter @navin_hill/example netlify:build` then `netlify deploy --prod --no-build --dir dist-netlify/publish --functions dist-netlify/functions` from `apps/example` |
| Vercel | Vercel Function `api` (prebuilt Build Output) + static `dist-http`, live at https://navin-example-vercel.vercel.app | `better-auth` (or `AUTH_MODE=none`) | Neon HTTP (project `navin-platform-example`) | `pnpm --filter @navin_hill/example vercel:build` then `vercel deploy --prebuilt --prod` |
| Static assets (Workers) | `[assets]` from `dist-http` | — | — | served by the Worker; API routes win via `run_worker_first` |

## Scripts

```sh
pnpm --filter @navin_hill/example dev                  # Vite browser mode (mode=browser)
pnpm --filter @navin_hill/example build                # static browser build → dist/
pnpm --filter @navin_hill/example build:http           # UI wired to the HTTP API → dist-http/
pnpm --filter @navin_hill/example server               # local authless Node server (:8787)
pnpm --filter @navin_hill/example server:better-auth   # local Better Auth Node server (:8787)
pnpm --filter @navin_hill/example dev:http             # Vite dev with /api proxy to :8787
pnpm --filter @navin_hill/example worker:dry-run       # wrangler deploy --dry-run bundle check
pnpm --filter @navin_hill/example pages:build         # Cloudflare Pages dist-pages/: SPA + _worker.js + _routes.json
pnpm --filter @navin_hill/example netlify:build       # Netlify dist-netlify/: publish/ SPA + functions/api.mjs
pnpm --filter @navin_hill/example vercel:build        # Vercel Build Output (.vercel/output): static SPA + esbuild-bundled api.func
pnpm --filter @navin_hill/example deploy              # deploy the Worker + dist-http assets (needs CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID)
pnpm --filter @navin_hill/example deploy:pages        # wrangler pages deploy dist-pages (project navin-example-pages; needs CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID)
pnpm --filter @navin_hill/example typecheck
```

## Environment

Node server: `AUTH=none|better-auth` (or `--auth`), `PORT` (8787), `APP_URL`, `BETTER_AUTH_SECRET`, `PGLITE_DATA_DIR`, `MAIL_FROM`, `DEMO_PLATFORM_ADMIN=true` (promote the authless local owner to `super_admin`), `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` (optional; otherwise manual billing switch is enabled).

Worker (`wrangler.toml` / `Env`), Pages and Netlify: `DATABASE_URL` (Neon), `BETTER_AUTH_SECRET`, `APP_URL` (Workers/Vercel/Netlify derive it from platform vars or the request origin), `AUTH_MODE` (`better-auth` default, `none` for demos; Node defaults to `none`), `RESEND_API_KEY`, `SEND_EMAIL` (optional Cloudflare `send_email` binding on Workers/Pages — takes precedence over Resend), `MAIL_FROM`, `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`, `POLAR_ACCESS_TOKEN` + `POLAR_WEBHOOK_SECRET`, `ALLOW_MANUAL_BILLING=true`. Mail selection: Cloudflare `send_email` binding → Resend → console fallback.

## Composition

- `server/app.ts`: the single composition root (`createExampleApp`) — Better Auth (or authless) + API keys, mail selection (Cloudflare `send_email` binding → Resend → console), React Email rendering, webhook sender, `content-db`, MCP server, Stripe or Polar billing + commerce, manual billing — wired into `createHttpApp`. Also exports `exampleEnvFromProcess` (URL/auth normalization for Node-style runtimes) and `isExampleAppRoute`.
- `server/worker.ts`: Cloudflare entry shared by Workers (`[assets]` + `run_worker_first`) and Pages advanced mode (`_worker.js`): Neon HTTP + Cloudflare runtime; delegates non-app paths to `env.ASSETS` when Pages forwards all requests.
- `server/node.ts`: PGlite + Node runtime, console mail override, manual billing, static `dist-http` serving.
- `server/vercel.ts`: Neon HTTP + Vercel runtime, Web-standard named `fetch` export.
- `server/netlify.ts`: Neon HTTP + Netlify runtime, Functions v2 default export + `config.path` app routes.
- `scripts/lib/example-build.mjs`: shared theme + `build:http` static build, static copy and esbuild server bundler used by the Vercel, Netlify and Pages build scripts.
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

## Live deployment (Vercel — prebuilt Build Output)

Live at <https://navin-example-vercel.vercel.app> (Vercel team `studio-jami`, project `navin-example-vercel`, Neon project `navin-platform-example` over Neon HTTP, Resend mail).

```sh
pnpm --filter @navin_hill/example vercel:build   # theme + dist-http + esbuild bundle -> .vercel/output
vercel deploy --prebuilt --prod                  # from the project directory (or a copy without .git on Hobby teams)
```

`server/vercel.ts` composes the same `createHttpApp` as the Node server and Worker using `createNeonDb` + `createVercelRuntime` and exports a Web-standard named `fetch(request)` handler (the signature Vercel's Node runtime expects — a default export is treated as a Node `(req, res)` handler). `scripts/build-vercel.mjs` runs the theme + HTTP builds, bundles the function with esbuild into `.vercel/output/functions/api.func/index.js` (workspace packages are TypeScript source resolved through `exports`, which Vercel's own function builder leaves external), and writes `.vercel/output/config.json`: `/api/*`, `/oauth/*`, `/.well-known/*`, `/mcp`, `/sitemap.xml` and `/robots.txt` route to the function, static files from `dist-http` are served directly, and other paths fall back to `index.html`. Required Vercel env vars: `DATABASE_URL` (Neon pooled), `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `MAIL_FROM`, `ALLOW_MANUAL_BILLING=true`; `APP_URL` defaults to `https://$VERCEL_PROJECT_PRODUCTION_URL`.

Live verification against the Vercel URL: 19/19 API E2E steps (`live-e2e.mjs`, `EXPECT_RUNTIME=vercel`) and 20/20 browser steps (Playwright, `verify-platform.mjs` with `MODE=better-auth`), zero unexpected console errors; `/api/health` reports `{"ok":true,"auth":"better-auth","runtime":"vercel","production":true}`. Preview deployments are protected by Vercel Authentication; production is public.

## Live deployment (Cloudflare Pages — `_worker.js` advanced mode)

Live at <https://navin-example-pages.pages.dev> (Cloudflare account `navin_hill`, Pages project `navin-example-pages`, production branch `main`, compatibility flag `nodejs_compat` + date `2026-12-01`, Neon project `navin-platform-example`, Resend mail).

```sh
pnpm --filter @navin_hill/example pages:build   # theme + dist-http + wrangler Worker bundle -> dist-pages/_worker.js, SPA, _routes.json
pnpm --filter @navin_hill/example deploy:pages  # wrangler pages deploy dist-pages --project-name navin-example-pages --branch main --no-bundle
```

`scripts/build-pages.mjs` builds the static SPA, runs `wrangler deploy --dry-run` for the workerd/`nodejs_compat` bundle of `server/worker.ts`, and writes `dist-pages`: static files, `_worker.js` and `_routes.json` (only `/api/*`, `/oauth/*`, `/.well-known/*`, `/mcp`, `/mcp/*`, `/sitemap.xml` and `/robots.txt` invoke the Worker; static assets are served by Pages directly). In advanced mode Pages forwards every request to `_worker.js`, and the shared Worker entry delegates non-app paths to `env.ASSETS`. Pages env vars (production + preview): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `MAIL_FROM`, `ALLOW_MANUAL_BILLING=true`, plus `ENVIRONMENT=production` for production; `APP_URL` falls back to the request origin.

Wrangler 4.177 delegates brand-new Pages projects created by AI agents to Workers static assets; this Pages project was created explicitly with `wrangler pages project create navin-example-pages --production-branch main --compatibility-flags nodejs_compat --compatibility-date 2026-12-01 --force` (one-time; later deploys target the existing Pages project directly). The same `server/worker.ts` remains the source for the Workers target.

Live verification against the Pages URL: 19/19 API E2E steps (`live-e2e.mjs`, `EXPECT_RUNTIME=cloudflare`) and 20/20 browser steps (Playwright, `MODE=better-auth`), zero unexpected console errors; `/api/health` reports `{"ok":true,"auth":"better-auth","runtime":"cloudflare","production":true}`; OAuth metadata uses `https://navin-example-pages.pages.dev`.

## Live deployment (Netlify — Functions v2)

Live at <https://navin-example-netlify.netlify.app> (Netlify team `jamesnavinhill`, site `navin-example-netlify`, Neon project `navin-platform-example`, Resend mail).

```sh
pnpm --filter @navin_hill/example netlify:build   # theme + dist-http -> dist-netlify/publish + esbuild -> dist-netlify/functions/api.mjs
cd apps/example
npx netlify@latest deploy --prod --no-build --dir dist-netlify/publish --functions dist-netlify/functions --site <site-id>
```

`server/netlify.ts` uses the same `createExampleApp` with `createNeonDb` + `createNetlifyRuntime` and exports a Web-standard default handler; `config.path` routes `/api`, `/api/*`, `/oauth`, `/oauth/*`, `/.well-known`, `/.well-known/*`, `/mcp`, `/mcp/*`, `/sitemap.xml` and `/robots.txt` to the function, while Netlify serves `dist-netlify/publish` (with `_redirects`: `/* /index.html 200` for the SPA). Netlify Functions only receive user-defined env vars at runtime (`CONTEXT`/`NODE_ENV`/`URL` are build-time only), so the site sets `DATABASE_URL`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `MAIL_FROM`, `ALLOW_MANUAL_BILLING=true`, `APP_URL=https://navin-example-netlify.netlify.app` and `NODE_ENV=production`; without an explicit `APP_URL` the handler falls back to the request origin. Run `netlify deploy` from `apps/example` (or outside the repo) — from the monorepo root the CLI detects every workspace package and refuses to pick a project. The CLI is `npx netlify@latest` (v27.33.0); its install-time `glob@13.0.7` deprecation warning comes from its bundled `@vercel/nft` dependency, not from this workspace (our lockfile only has `glob@14.0.9`).

Live verification against the Netlify URL: 19/19 API E2E steps (`live-e2e.mjs`, `EXPECT_RUNTIME=netlify`) and 20/20 browser steps (Playwright, `MODE=better-auth`), zero unexpected console errors; `/api/health` reports `{"ok":true,"auth":"better-auth","runtime":"netlify","production":true}`.

## Verified

Playwright (Edge) runs cover the full tabbed flow in three modes — local authless HTTP, local Better Auth HTTP, and browser mode via `vite preview` — each ending with reload persistence and screenshots in `.data/` (`verify-platform-project.png`, `verify-platform-ba.png`, `verify-platform-browser.png`). See `docs/platform.md` for the full verification record.

All four cloud targets — Worker (<https://navin-example.navin-hill.workers.dev>), Cloudflare Pages (<https://navin-example-pages.pages.dev>), Vercel (<https://navin-example-vercel.vercel.app>) and Netlify (<https://navin-example-netlify.netlify.app>) — were verified live end to end after the shared-composition refactor: 19/19 API E2E steps and 20/20 browser steps each (Playwright, Edge), zero unexpected console errors, screenshots in `.data/verify-platform-live-{worker,pages,vercel,netlify}-ba.png`. `@navin_hill/mail-cloudflare` was live-verified separately against the eucordia.org zone (see `docs/platform.md`). The browser flow covered: sign-up, personal org, create org, invite, team + member, dynamic role, project + tasks, team share, agent approval + executed tool call, API key create/revoke, test notification, manual Pro switch, content publish, store product, audit trail, reload persistence, sign out, sign in, org switch, projects still present — with zero unexpected console errors. Local modes were re-verified with Playwright after the final `db-pglite` / `storage-s3` fixes.
