# Session Handoff - Platform 0.2.1 publication, live deployment and end-to-end verification (12-26-26)

- **Date:** December 26, 2026
- **Branch:** `main` (pushed to `origin/main`)
- **Commits this session:**
  - `1bcbe6e` `ci(release): use NPM_TOKEN secret fallback until OIDC trusted publishers are saved`
  - `877afa2` `chore(release): changeset for platform 0.2.1 dist builds and adapter fixes` (43 platform packages, patch)
  - `72a76a6` `chore: version packages` (Changesets bot: 43 platform packages 0.2.0 → 0.2.1 + CHANGELOGs)
  - `d0344a0` `fix(example): speed up browser mode and add brand favicons`
  - `a6d14df` `ci(release): poll npm with --prefer-online before tagging packages`
  - `81cb20c` `docs(platform): record 0.2.1 publication, live deployment verification and release auth status`
  - handoff commit (this file)
- **User intent:** continue until all work is complete and verified end to end — run every command, set up accounts as needed, install/test every use case, fix issues/redundancy/incomplete/fickle systems, publish and deploy, documenting only after verification, using credentials from `C:\Users\james\.auth`.

## What shipped

### 1. Published packages now compile to `dist/` (ESM + `.d.ts`)

- All 43 platform packages gained `tsconfig.build.json` (extends `tsconfig.json`, `noEmit:false, outDir:dist, rootDir:src, declaration:true, rewriteRelativeImportExtensions:true, jsx:react-jsx`, excludes tests), `build` / `prepack` scripts (`tsc -p tsconfig.build.json`), `dist` in `files`, and `publishConfig` overrides for `main`, `types`, `exports` and (CLI) `bin` pointing at `./dist/*`.
- Workspace dev/test/typecheck still resolves `src/` via `exports`; pnpm applies the `publishConfig` overrides when packing/publishing (and runs `prepack`), so tarballs contain compiled ESM + `.d.ts` alongside `src`, README, LICENSE, CHANGELOG.
- Root `pnpm build:platform` → `scripts/build-platform.mjs` builds all 43 (`43 packages built, 0 failed`).
- Why: plain Node 26 refuses native TS stripping inside `node_modules` (`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`), so 0.2.0 source-only tarballs were unusable from plain Node consumers.
- All 43 package READMEs updated to describe workspace `src/` vs published `dist/`; feature README export mappings corrected; `db-neon` test note updated.

### 2. Adapter fixes proven live

- `@navin_hill/db-pglite`: `ensureDataDir` creates the PGlite data directory recursively (Node only; skipped for `memory://` / `idb://`) — `navin migrate` previously failed with `ENOENT: mkdir .data/navin` on a fresh project. Test added (5/5).
- `@navin_hill/storage-s3`: GET/HEAD send `accept-encoding: identity` and `head()` falls back to a ranged GET (`bytes=0-0`, parses `content-range`) when `content-length` is missing — Cloudflare R2 gzips responses when gzip is advertised, which dropped content-length and returned `size === 0`. Test added (7/7); verified live against R2 bucket `keikis-media` (put/head/get/list/signed GET/signed PUT/delete, key traversal rejected, 0 objects left).
- `apps/example/wrangler.toml`: `run_worker_first = ["/api/*", "/oauth/*", "/.well-known/*", "/mcp", "/sitemap.xml", "/robots.txt"]` (SPA fallback previously shadowed OAuth discovery, /mcp, sitemap, robots); `APP_URL = "https://navin-example.navin-hill.workers.dev"`; `deploy` script added.

### 3. Release workflow + publication

- `release.yml` auth: OIDC trusted publishing primary, `NPM_TOKEN` repository secret fallback (set; owner token for `@navin_hill`, identifies as `jamienavinhill`). npm logs `Skipped OIDC: ERR_PNPM_AUTH_TOKEN_EXCHANGE ... 404` per package and publishes with the token.
- Tag step fixed: `--prefer-online` on existence checks, and the tag-step version lookup polls with 10 s backoff (12 attempts) because npm's read path lagged fresh publishes by minutes — the first 0.2.1 Release run published all 43 but skipped 12 tags; the fixed re-run (run `51996935254`) created them all.
- **Published state (verified via registry):** 43/43 `@navin_hill/*` platform packages `latest = 0.2.1`, MIT, `main`/`types`/`exports` (CLI `bin`) pointing into `dist/`; 43 `<name>@0.2.1` tags and 43 GitHub releases (plus 0.2.0's tags/releases and legacy `v0.1.6`). `@navin_hill/ui-studio` / `ui-studio-shell` untouched at 0.1.6 (source-only).
- Fresh registry consumer `npm-consumer3` (plain Node 26, `npm install` of all 43 at 0.2.1): 43/43 dist entry points verified; copied `platform.test.ts` + `index.test.ts` pass 4/4; published CLI passes `navin --help`, `navin init --mode local --runtime node --database pglite --auth better-auth --mail console --storage local`, `navin doctor` (reports missing `BETTER_AUTH_SECRET`; ready when set) and `navin migrate` on a directory with no `.data/` → 2 migrations / 97 statements / 37 tables, rerun no-op, `.data\navin` created.

### 4. Live deployment (Cloudflare Workers + Neon + Resend + R2)

- Worker `navin-example` live at <https://navin-example.navin-hill.workers.dev> (Cloudflare account `c294df364db8742bc02db57c046043ef` = "navin_hill", Workers subdomain `navin-hill`; redeployed this session → Version ID `6ac066d1-c54f-46bf-8c10-3f8184ce0389`).
- Neon project `navin-platform-example` (`rapid-firefly-69775970`, org `org-lively-recipe-39051864`, `aws-us-east-2`, Postgres 18): `navin migrate` applied 2 migrations / 97 statements / 37 tables; `db-pg` and `db-neon` contract suites pass 4/4 each live against it.
- Worker secrets: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `MAIL_FROM="Navin Example <no-reply@mail.navinhill.com>"`, `ALLOW_MANUAL_BILLING=true`.
- Resend: domain `mail.navinhill.com` id `7e2bffc7-d57d-4968-9809-515d2653bc94` now **verified** (DKIM TXT `resend._domainkey.mail`, MX + SPF TXT on `send.mail` created via Cloudflare API in zone `navinhavinhill.com`). `@navin_hill/mail-resend` live send → message id `01a2b3b2-806b-7198-abb1-4c5d340b73dd`, Resend reports `last_event: delivered`; live Worker org invitation rendered React Email and returned 201; `@navin_hill/mail-smtp` sent via `smtp.resend.com:465` → messageId `<749e3dce-83e0-92de-05f8-144079b8f618@mail.navinhill.com>`.
- Live Worker E2E (`worker-live-e2e.mjs`): **19/19 steps** — health, SPA, OAuth discovery, robots, unauthenticated 401, Better Auth sign-up/sign-in, org create + activate, team/role/project/task/share, notifications/preferences/webhooks/outbox, manual Pro billing + usage, agents/grants/approvals/API-key scopes, audit JSON + CSV, content draft → publish + public feed/sitemap, commerce product + public listing, OAuth 2.1 DCR → consent → PKCE token, MCP `initialize`/`tools/list`/`tools/call` with OAuth bearer + scoped API key, admin 403 for non-admin. A promoted `super_admin` (`cloud-verify-my4rzf24@navin-test.example`) exercised `/api/admin/stats` (`{"users":6,"organizations":7,"projects":5,"bannedUsers":0}`), users, organizations, audit and user role PATCH.

### 5. Example app browser-mode performance + favicon fix

- Symptom: Playwright browser-mode (in-tab PGlite over IndexedDB) intermittently timed out waiting 15 s for "Test notification"; probes showed a workspace refresh issued 17 aggregated calls, each re-resolving session + org access (~8 PGlite queries) → ~120 queries / 5 s, and a mutation took 5–11 s.
- Rejected fix: `relaxedDurability: true` for `idb://` sped everything ~4× but PGlite 0.6.4 fires an unhandled `ErrnoError` during init (background `syncToFs` races IDBFS) and drops coalesced flushes when a sync is in flight — reverted.
- Shipped fix (`apps/example/src/browser-backend.ts`): memoize `session()` and per-org `getOrgAccess()` between mutations; clear the cache in `persist()` (every mutation calls it) and `rememberOrg()`. Mutations now ~2.5 s; default durability preserved.
- `apps/example/index.html`: added the navinhill brand favicon / shortcut icon / apple-touch-icon / manifest links (from media.navinhill.com), removing the browser's `/favicon.ico` 404 console error in browser mode.
- Playwright re-runs after all fixes (Edge, headless): authless HTTP 15/15 steps (0 errors, 0 bad responses); Better Auth HTTP 20/20 steps (0 errors, only the expected signed-out `401 GET /api/me`); browser mode 15/15 steps (0 errors, 0 bad responses). Screenshots refreshed in `apps/example/.data/verify-platform-{project,ba,browser}.png`.

### 6. Docs updated after verification

- `docs/platform.md`: header dist note, example live-deploy paragraph + deploy script, Verification section (29 suites / 147 tests, `build:platform`, published 0.2.1 artifacts, three Playwright runs, live Worker/Neon/Resend/SMTP/R2 evidence, not-live-tested list), Publishing section (dist build, NPM_TOKEN vs OIDC, 0.2.1 status), Known limits (browser mode cost, OIDC 2FA, verified vs not verified adapters).
- `docs/publishing.md`: Platform packages release section rewritten (dist build/prepack/publishConfig, tag polling, npm auth OIDC vs NPM_TOKEN, 0.2.1 publication status, bootstrap, local verification commands).
- `docs/roadmap.md`: stale "Not live-verified / first publish bootstrap" bullet replaced with Published / Live-verified / Remaining live verification bullets.
- `docs/README.md`: status bullet updated (43 packages at 0.2.1, live URL); Checks add `pnpm build:platform`.
- (`apps/example/README.md` and package READMEs were updated in `58e4f73`.)

## Blocked / user-only items

- **npm OIDC trusted publishers:** cannot be saved via CLI/token — npm requires an interactive 2FA browser session (`npm trust github ...` → "Granular access tokens that bypass two-factor authentication may not perform this action"). The `NPM_TOKEN` repository secret is active as the fallback. To switch to tokenless OIDC: as npm owner `jamienavinhill`, save trusted publisher for each of the 43 packages (npmjs.com → package → Settings → Trusted Publisher: owner/user `navinhill`, repo `ui-studio`, workflow `release.yml`, environment `npm-publish`, allowed actions `publish` + `dist-tag`; or `npm trust github <name> --file release.yml --repo navinhill/ui-studio --env npm-publish --allow-publish -y` in a 2FA-authenticated browser session), verify a Release run logs `npm auth: OIDC trusted publishing` and publishes, then `gh secret delete NPM_TOKEN --repo navinhill/ui-studio`.
- **Not live-verified (no credentials / interactive consent):** Stripe/Polar live checkout + webhooks, OpenFGA server, external OIDC IdP (Clerk keys in `.env.ref-forge-apps-api.local` are empty), Cloudflare `send_email` binding, Vercel/Netlify deploys. Covered by contract tests with fake transports/servers.
- **Not built:** SSO/SCIM, hybrid static/cloud sync.

## Local state / cleanup notes

- `_ops/references/`, `_ops/research/`, `vendor/daisyui/` remain intentionally untracked.
- Temp secrets/artifacts to remove from `C:\Users\james\AppData\Local\Temp\opencode`: `navin-neon.json`, `navin-deploy-secrets.json`, `npmrc-boot*`, `npm-bootstrap*`, `packs-all/`, `npm-consumer2/`, `npm-consumer3/`, `cli-fresh/`, `verify-local-*/`, `final-local-*/`, `probe-*/`, `docsec/`. Keep verification scripts/logs (`verify-platform.mjs`, `worker-live-e2e.mjs`, `verify-published.mjs`, `test-summary.mjs`, `release-0.2.1*.log`).
- Credentials used from `C:\Users\james\.auth\staging\env\projects\`: `.env.ui-studio` (`NPM_ACCESS_TOKEN`), `.env.keikis` (`CF_ACCOUNT_API_TOKEN`, `CF_ACCOUNT_ID`), `.env.studio-admin.legacy` (`RESEND_API_KEY`), `.env.ref-oss-hummingbird.bak-keyrotate` (`NEON_API_KEY`). No secrets committed.
- Local servers/preview stopped (ports 8787/8788/4341 closed); live DB has test users/orgs from E2E runs (`cloud-verify-*@navin-test.example`, password `Cloud-Verify-Pass-123!`, one promoted `super_admin`).

## Quick verification commands

```sh
pnpm install --frozen-lockfile
pnpm -r typecheck
pnpm build:platform
node C:\Users\james\AppData\Local\Temp\opencode\test-summary.mjs     # 29 packages, 147 tests, 0 failures
pnpm --filter @navin_hill/example build && pnpm --filter @navin_hill/example build:http && pnpm --filter @navin_hill/example worker:dry-run
node C:\Users\james\AppData\Local\Temp\opencode\verify-published.mjs # 43/43 at 0.2.1 with dist entry points
node C:\Users\james\AppData\Local\Temp\opencode\worker-live-e2e.mjs   # 19/19 against the live Worker
```
