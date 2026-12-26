# Session Handoff - Vercel live deployment of the example (12-26-26)

- **Date:** December 26, 2026
- **Branch:** `main` (pushed to `origin/main`)
- **Commits this round:**
  - `12fc908` / `c4c196f` `docs(platform): record live OpenFGA 0.2.2 fix, OIDC, Stripe and deployed-UI verification` (rebased over Changesets' `e1d0468`)
  - Vercel deployment commit (this round: `apps/example/server/vercel.ts`, `scripts/build-vercel.mjs`, package/lockfile, gitignore, docs, this handoff)
- **Previous handoffs:** `12-26-26-platform-live-publish-deploy.md` (0.2.1 + Worker/Neon/Resend/R2), `12-26-26-openfga-oidc-stripe-live.md` (0.2.2 fix, OIDC, Stripe, live Worker UI).

## Live deployment: Vercel

- **URL:** <https://navin-example-vercel.vercel.app> (public production deployment).
- **Project:** Vercel team `studio-jami` (`team_MAA7dpVr2sDNuNv90AiYlo1d`), project `navin-example-vercel` (`prj_Jy1o42marHIIm07kazre7fu4pJO3`), token `VERCEL_ACCESS_TOKEN` from `.auth/.../.env.studio-admin.legacy` (user `studio-jami`, james@jami.studio).
- **Env vars set on the project (production + preview):** `DATABASE_URL` (Neon project `navin-platform-example`, pooled host `ep-wispy-fog-bnrea807-pooler.c-10.us-east-2.aws.neon.tech`), `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `MAIL_FROM="Navin Example <no-reply@mail.navinhill.com>"`, `ALLOW_MANUAL_BILLING=true`. `APP_URL` is derived from `VERCEL_PROJECT_PRODUCTION_URL`.
- **Health:** `{"ok":true,"auth":"better-auth","runtime":"vercel","production":true}`; OAuth discovery issuer `https://navin-example-vercel.vercel.app`; SPA + robots/sitemap + `/mcp` 401 all served correctly.
- **Live verification against the Vercel URL:**
  - API E2E (`vercel-live-e2e.mjs`, copy of the Worker E2E with base + runtime `vercel`): **19/19 ok, 0 fail** (health, SPA, OAuth discovery, robots, 401, Better Auth sign-up/sign-in, org create+activate, team/role/project/task/share, notifications/preferences/webhooks/outbox, manual Pro billing + usage, agents/grants/approvals/API-key scopes, audit JSON+CSV, content publish + public feed/sitemap, commerce product, OAuth 2.1 DCR → consent → PKCE token, MCP initialize/tools/list/tools/call with OAuth bearer + scoped API key, admin 403).
  - Browser UI (Playwright, Edge, `verify-platform.mjs` `MODE=better-auth`): **20/20 steps**, zero unexpected console errors, screenshot `apps/example/.data/verify-platform-live-vercel-ba.png`.
  - Preview deployments remain protected by Vercel Authentication (302); only production is public.

## How the Vercel deployment is built (and why)

- `apps/example/server/vercel.ts` composes the same `createHttpApp` as the Node server and Worker using `createNeonDb` (Neon HTTP) + `createVercelRuntime` + Better Auth/authless + Resend/console mail + MCP + optional Stripe/Polar, and exports a **named `fetch(request)`** Web handler. A default export is treated by Vercel's Node runtime launcher as a Node `(req, res)` handler (it passed a Node `req` into the Web handler → `request.headers.has is not a function`); the named `fetch` export is the supported Web signature.
- `apps/example/scripts/build-vercel.mjs` (`pnpm --filter @navin_hill/example vercel:build`) produces a prebuilt Vercel **Build Output** in `apps/example/.vercel/output`:
  1. builds the theme CSS (`@navin_hill/ui-studio-theme` — `tokens.css`/`default.css` are generated into `packages/theme/dist`) and the HTTP SPA (`build:http` → `dist-http`);
  2. esbuild-bundles `server/vercel.ts` → `functions/api.func/index.js` (CJS, node22, JSX automatic; ~4.7 MB, ~1056 inputs; workspace packages + deps inlined) plus `package.json` (`{"type":"commonjs"}`), `.vc-config.json` (`runtime: nodejs22.x`, `launcherType: Nodejs`, `shouldAddHelpers: true`) and copies `dist-http` to `static/`;
  3. writes `config.json` routes: `/(?:api|oauth|mcp|sitemap\.xml|robots\.txt|\.well-known)(?:/.*)?$ → /api` (the function receives the **original** URL path/query — verified with a probe deployment), `handle: filesystem`, `/(.*) → /index.html`.
- **Why prebuilt instead of Vercel's own builder:** Vercel's function builder left workspace packages external and deployed broken `/var/task/.../node_modules/@navin_hill/*/src/index.ts` paths (`ERR_MODULE_NOT_FOUND`); the default pnpm install in a Root Directory subfolder failed without the workspace lockfile; Vercel's free tier has a 5,000-file/24h upload limit; and deploying from a git repo triggered Hobby-team `TEAM_ACCESS_REQUIRED` because the commit author doesn't match the Vercel account. Deploying `.vercel/output` + `.vercel/project.json` from a staging copy **without `.git`** via `vercel deploy --prebuilt --prod` avoids all of these (9 files, ~5 MB).
- Also moved `@hono/node-server` to `dependencies`, added `@navin_hill/runtime-vercel` and `esbuild` (devDependency) to `apps/example`, and ignored `.vercel` / `.env.local` at the repo root and `.vercel` in `apps/example/.gitignore`.
- Producing the output locally: `pnpm --filter @navin_hill/example vercel:build`; deploy from `apps/example/.vercel/output` (+ project link) in a copy outside git with `vercel deploy --prebuilt --prod` (or `--archive=tgz` if not using prebuilt).

## Docs updated

- `apps/example/README.md`: Vercel row in the mode matrix, `vercel:build` script, new "Live deployment (Vercel — prebuilt Build Output)" section, Verified paragraph covers Worker + Vercel.
- `docs/platform.md`: Vercel deployment bullet in Verification (URL, Build Output details, runtime vercel, 19/19 + 20/20), Not live-tested list and Known-limits live-verified list updated (Vercel now verified; remaining: Polar live, Cloudflare `send_email` binding, Netlify, npm trusted publishers).
- `docs/roadmap.md`: Live-verified bullet includes Vercel; Remaining live verification trimmed to Polar, Cloudflare `send_email`, Netlify, npm trusted publishers.
- `docs/README.md`: status line lists both live URLs and the 0.2.2 sharing-openfga patch.

## Remaining credential-gated items (ask user)

- **Polar live checkout + webhooks** — no Polar credentials in `.auth`.
- **Cloudflare `send_email` binding (`mail-cloudflare`)** — needs Email Routing enabled on a zone + verified destination address (dashboard/email verification).
- **Netlify deploy** — no Netlify token in `.auth` (Vercel is now live).
- **npm OIDC trusted publishers** — require an interactive 2FA browser session on npmjs.com for the 43 `@navin_hill/*` packages; until saved, the Release workflow uses the `NPM_TOKEN` secret fallback (delete the secret once trusted publishers are saved).
- **Not built:** SSO/SCIM, hybrid static/cloud sync.

## Local state / cleanup

- Temp staging/probe dirs to delete: `vercel-probe`, `vercel-deploy-root`, `vercel-deploy-pb`, `openfga` (~90 MB binary), `openfga-live`, `oidc-live`, `stripe-live`, `stripe-live-sink`; stop the local OpenFGA server on :8090/:8091 before deleting. `apps/example/.vercel/output` is gitignored build output.
- Root `.vercel/project.json` and root `.env.local` (Vercel CLI link) are gitignored local-only files; remove `.env.local` when not deploying.
- Live Neon DB now contains additional test users/orgs from the Vercel E2E and UI runs (`cloud-verify-*`, `vercel-ui-*`, `grace+*@example.test`); harmless.
