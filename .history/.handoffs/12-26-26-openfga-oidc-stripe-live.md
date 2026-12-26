# Session Handoff - Live OpenFGA fix (0.2.2), OIDC, Stripe and deployed-UI verification (12-26-26)

- **Date:** December 26, 2026
- **Branch:** `main` (pushed to `origin/main`)
- **Commits this continuation:**
  - `8c47d7d` `fix(sharing-openfga): delete only existing tuples on remove (verified live)`
  - `e1d0468` `chore: version packages` (Changesets bot: `@navin_hill/sharing-openfga` 0.2.1 → 0.2.2)
  - docs commit (this round's documentation) + handoff commit (this file)
- **Previous handoff:** `.history/.handoffs/12-26-26-platform-live-publish-deploy.md` (0.2.1 publication, Worker + Neon + Resend + R2, 147 tests).

## What was verified live and fixed

### 1. OpenFGA v1.23.1 — real adapter bug found and fixed

- Downloaded the official `openfga_1.23.1_windows_amd64.tar.gz` release (SHA-256 matches `checksums.txt`), ran `openfga.exe run --datastore-engine memory --http-addr 127.0.0.1:8090 --grpc-addr 127.0.0.1:8091` (no Docker/WSL on this machine; Go/release binary used instead).
- Created real stores + authorization models via the OpenFGA HTTP API (types `user`/`team`/`project` with `viewer = this or editor`, `editor = this or admin`, `admin = this`, plus a second store with `employee`/`group`/`document` for `typeMap`).
- **Bug:** `@navin_hill/sharing-openfga` `remove()` blindly deleted `viewer`, `editor` and `admin` in one `/write`; OpenFGA rejects a Write that deletes a tuple which does not exist (`400 cannot delete a tuple which does not exist`). Mock tests had assumed deletes were tolerated.
- **Fix (8c47d7d):** `remove()` now reads the subject/object tuples (`/read` with `tuple_key: { object, user }`, follows `continuation_token`), deletes only existing writable relations one `/write` per relation, tolerates the specific "cannot delete a tuple which does not exist" error for concurrent removals, and surfaces other errors (new internal `OpenFgaRequestError` carrying status/code). Unit tests 9 → 12; README notes updated; patch changeset added.
- Release workflow (run `51999185093`) published `@navin_hill/sharing-openfga@0.2.2` via `NPM_TOKEN` fallback and created tag + GitHub release `@navin_hill/sharing-openfga@0.2.2`. Registry: `latest = 0.2.2`, MIT, `main ./dist/index.js`, `types ./dist/index.d.ts`.
- Live re-run with the registry-installed `0.2.2` passed: write/check hierarchy (viewer/editor/admin, team subjects) → list maps 4 tuples → remove deletes only existing relation → checks false → idempotent re-remove → typeMap store write/check/list/remove.

### 2. `@navin_hill/auth-oidc` against a real OIDC provider

- Ran `oidc-provider` v9.16.4 locally (`http://127.0.0.1:8095`, RS256 signing keys, discovery + JWKS + token endpoint, `client_credentials` grant with resource indicators so the JWT `aud` matches).
- Published `@navin_hill/auth-oidc@0.2.1` (fresh registry install) verified the provider-issued RS256 access token through the remote JWKS URL, mapped it to user `oidc_navin-live-client` (personal org `org_personal_oidc_navin-live-client`, role owner, 54 permissions, `authMethod: "oidc"`), idempotent second call, and rejected: no token, garbage token, token signed by a foreign RSA key, wrong-audience token.
- Script: `C:\Users\james\AppData\Local\Temp\opencode\oidc-live\oidc-live.mjs`.

### 3. Stripe live mode (account `acct_1RyT55LHeqO273z7`, `STRIPE_EXPECTED_MODE=live`)

- Credentials from `.auth/.../.env.keikis` (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_MONTHLY` = $20/mo recurring).
- Published `@navin_hill/billing-stripe@0.2.1`:
  - `createCheckoutSession` (subscription) → real `cs_live_...`, retrieved via Stripe API: `mode=subscription`, `status=open`, `client_reference_id=organizationId`, metadata `{organizationId, planId}`, `amount_total=2000`, `currency=usd`, `allow_promotion_codes=true`; expired afterwards.
  - `createPortalSession` with a real customer → real `billing.stripe.com` URL.
  - `createStripeCommerceGateway().createCheckoutSession` with a temporary one-time price → real `cs_live_...`: `mode=payment`, `client_reference_id=orderId`, metadata `{orderId, organizationId}`, `amount_total=100`; expired afterwards.
- Real webhook delivery: deployed a temporary Worker sink (`navin-stripe-webhook-sink`, R2 binding `keikis-media`) that bundles the published `@navin_hill/billing-stripe` and runs both `parseWebhook` gateways; created a temporary Stripe webhook endpoint (`customer.created`, `checkout.session.expired`) via API, pushed its one-time signing secret with `wrangler secret bulk`, created a customer and expired both sessions. Stripe delivered 3 real events; all signatures verified by the adapter; `customer.created` → `ignored`; each `checkout.session.expired` → commerce `order.failed` with `providerCheckoutId` (commerce session carried `orderId=order_live_verify_...`; billing session's `client_reference_id` is its org id — inert because `handleCommerceWebhook` only mutates on `order.paid`). A forged signature was rejected (`400 {received:true, verified:false}`).
- Cleanup confirmed: endpoint deleted, sink Worker deleted, temp price/product archived, temp customer deleted, sink results deleted. Script: `...\stripe-live\stripe-live.mjs`; sink template `...\stripe-live-sink\`.

### 4. Deployed Worker UI end-to-end (Playwright, Edge)

- `verify-platform.mjs` with `BASE_URL=https://navin-example.navin-hill.workers.dev`, `MODE=better-auth`: **20/20 steps**, zero unexpected console errors (only the expected signed-out `401 GET /api/me`): load, sign-in screen, sign-up, personal org, create org, invite, team + member, dynamic role, project + task moves, team share, agent + approval, API key, notifications + manual Pro, content + store, audit, reload persistence, sign out, sign in, switch org, projects present. Screenshot: `apps/example/.data/verify-platform-live-ba.png`.
- Live UI earlier smoke-tested signed-out only; this closes that gap. Live Worker `/api/health` still `{"ok":true,"auth":"better-auth","runtime":"cloudflare","production":true}`.

### 5. Test totals / docs

- Unit/integration: **29 suites, 150 tests, 0 failures** (sharing-openfga 12; all others as in the previous handoff).
- Updated `docs/platform.md` (150 tests, live OpenFGA/OIDC/Stripe/Worker-UI evidence, not-live-tested list now Polar, Cloudflare `send_email` binding, Vercel/Netlify), `docs/publishing.md` (0.2.2 publication), `docs/roadmap.md`, `apps/example/README.md`.

## Still open / credential-gated

- **Polar live checkout + webhooks:** no Polar credentials in `.auth` (only `POLAR_*` absent).
- **Cloudflare `send_email` binding (`mail-cloudflare`):** needs Email Routing enabled on a zone + a verified destination address (account/dashboard/email-verification step); unit tests cover the binding contract.
- **Vercel / Netlify deploys:** `VERCEL_ACCESS_TOKEN` in `.auth/.../.env.studio-admin.legacy` is valid (user `studio-jami`, team `studio-jami:team_MAA7dpVr2sDNuNv90AiYlo1d`) — Vercel deployment may be attempted next; no Netlify token found.
- **npm OIDC trusted publishers:** still require an interactive 2FA session on npmjs.com; `NPM_TOKEN` secret remains the fallback. Once saved for all 43 packages, delete `NPM_TOKEN`.
- **Not built:** SSO/SCIM, hybrid static/cloud sync.

## Local state

- OpenFGA server (pid 13364 at time of writing, port 8090/8091) and temp consumers (`openfga-live`, `oidc-live`, `stripe-live`, `stripe-live-sink`, `openfga` ~90 MB) are in `C:\Users\james\AppData\Local\Temp\opencode`; stop the server/remove the big dirs during final cleanup. No secrets are stored in the repo; temp secret files (`stripe-sink-secret-*.json`) are deleted by the script.
- Live Neon DB and the deployed Worker are unchanged by these checks (OpenFGA/OIDC/Stripe ran locally or against temporary Stripe/Cloudflare resources that were removed).

## Quick commands

```sh
pnpm --filter @navin_hill/sharing-openfga test          # 12/12
pnpm --filter @navin_hill/billing-stripe test           # 11/11
node C:\Users\james\AppData\Local\Temp\opencode\test-summary.mjs       # 29 packages, 150 tests, 0 failures
node C:\Users\james\AppData\Local\Temp\opencode\verify-platform.mjs  # BASE_URL=https://navin-example.navin-hill.workers.dev MODE=better-auth
```
