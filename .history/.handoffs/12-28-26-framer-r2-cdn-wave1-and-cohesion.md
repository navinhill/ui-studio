# 2026-12-28 — Wave 1 Framer Templates, Cloudflare R2 Media CDN & Cohesion

## TL;DR

Shipped and published **Wave 1 Framer Templates & Cohesion**: provisioned Cloudflare R2 Media CDN (`https://ui-studio-media.navinhill.com`), migrated the 5 existing templates (`28.34 MB -> 13.32 MB`, `-53%`) and deleted local binary media (`@navin_hill/ui-studio-templates` tarball shrank from `28.8 MB` to `~300 kB`), ported **12 new Framer templates** (**17 total built-in**), extracted **8 standalone harvested interactive components** (`@navin_hill/ui-studio-templates/components`, including `InteractiveBook` folded from `First Apps`), extended `@navin_hill/ui-studio-motion` to **20 recipes / 15 React components**, synced **125 OKLCH theme presets** (**17** in `Templates`), emitted **174 open-code registry items**, added orthogonal `navin init --template <slug>` / `navin add template:<slug>` across `website`, `store`, and `studio` archetypes, added Studio's Templates Hub (`#/templates/templates-catalog`, `#/templates/harvested-components`), surfaced CLI install commands + provenance in MCP `get_template`, and added vendor-agnostic `HttpTelemetryHooks` + `x-request-id` correlation middleware to `@navin_hill/http-hono` and scaffolded `server/app.ts`.

## Commits on `origin/main` & GitHub Actions CI

| Commit | Summary | Verified CI Runs |
| --- | --- | --- |
| `98472e4` | `feat(templates): Wave 1 Framer templates (17 total), Cloudflare R2 CDN, harvested components & cohesion` | `Changesets` [`52262723260`](https://github.com/navinhill/ui-studio/actions/runs/52262723260) `success` · `Release` [`52262723127`](https://github.com/navinhill/ui-studio/actions/runs/52262723127) `success` · `Push on main` [`52262722873`](https://github.com/navinhill/ui-studio/actions/runs/52262722873) `success` |
| `7997f2e` | `chore: version packages` (Changesets automated bump) | `Release` [`52262811096`](https://github.com/navinhill/ui-studio/actions/runs/52262811096) `success` · `Push on main` [`52262812025`](https://github.com/navinhill/ui-studio/actions/runs/52262812025) `success` |

Published minor versions on npm (`latest`):
- `@navin_hill/ui-studio-theme@0.2.0`
- `@navin_hill/ui-studio-motion@0.2.0`
- `@navin_hill/ui-studio-templates@0.2.0`
- `@navin_hill/ui-studio-mcp@0.2.0`
- `@navin_hill/contracts@0.4.0`
- `@navin_hill/cli@0.4.0`
- `@navin_hill/http-hono@0.3.0`

Legacy `@navin_hill/ui-studio@0.1.6` and `@navin_hill/ui-studio-shell@0.1.6` remain untouched.

## Verified Systems Changed

1. **Cloudflare R2 Media CDN & Media Pipeline**
   - Bucket `ui-studio` (account `5fda12e0ca49798931b92e6f223d37b6`), custom domain `https://ui-studio-media.navinhill.com`, CORS + Cache Rule #3 + Smart Tiered Cache + `/cdn-cgi/image` AVIF/WebP transforms verified live. Non-secret env vars added to `.env.example`.
   - Pipeline & in-repo verification harness: `.agents/skills/framer-import/scripts/{media-cdn.mjs,verify-templates-studio.mjs,verify-preset-chip.mjs,.gitignore}`.
   - Migrated all 5 initial templates (`padel-club`, `morrow`, `hive`, `morph`, `relay`) to R2 CDN (`28.34 MB -> 13.32 MB`, `-53%`) and deleted local `packages/templates/assets/` and `apps/studio/public/templates/` (shrinking the `@navin_hill/ui-studio-templates` npm tarball from `28.8 MB` to `~300 kB`).
   - Uploaded all 12 Wave 1 templates to R2 CDN with per-template `media-manifest.json` (207 unique R2 files across 246 runtime `MediaRef` entries, 200 OK + AVIF transform verified).

2. **12 Wave 1 Framer Site Templates (17 Total Built-In)**
   - Added `wedding` (3 pages), `fin` (2), `mucho` (4), `listening-room` (3), `terminal` (4), `forma` (4), `amber` (6), `stubwork` (6), `dentao` (8), `alba` (9), `sterling` (9), and `kalmo` (10) — **68 new pages** (**110 total pages** across 17 built-in templates).
   - Single-source `TEMPLATE_CATALOG` (`packages/templates/src/catalog.ts`), semantic OKLCH tokens only (0 `#hex`, 0 `rgb()`/`rgba()`, 0 `bg-accent`, 0 `position: fixed`, 0 `framerusercontent.com` URLs), replaceable content slots, and explicit `provenance.originalOwner` + `provenance.notice` on every manifest.

3. **Harvested Components Registry (`@navin_hill/ui-studio-templates/components`)**
   - 8 standalone interactive widgets in `packages/templates/src/harvested/` + pure `HARVESTED_COMPONENTS_CATALOG`: `InteractiveBook` (folded from `First Apps`), `PreviewPlayer`, `MenuDock`, `CaseStack`, `TileField`, `WindowFrame`/`NotFoundTerminal`, `HeroGallery`/`StoreCartDrawer`, `SectionVideo`.
   - Emitted as 8 `harvested-*.json` open-code registry items and showcased at `#/templates/harvested-components`.

4. **Motion Library (`@navin_hill/ui-studio-motion`)**
   - Extended to **20 recipes / 15 React components** with `handwriting`/`<Handwriting>`, `image-curtain`/`<ImageCurtain>`, and `hover-lift`/`<HoverLift>`.

5. **Theme Presets & Open-Code Registry**
   - Synced 12 new Hue `Templates` design models (`.agents/skills/hue/examples/<slug>/design-model.yaml`) → **125 total OKLCH presets** (**17** in `Templates`, 8 style profiles, 261 fonts).
   - `pnpm build:registry` emits **174 open-code registry items** (`17` templates, `8` harvested).

6. **Orthogonal CLI, Contracts, Studio Hub & MCP**
   - `SITE_TEMPLATES` in `@navin_hill/contracts` (`wedding` → `["website", "studio"]` + `domainStudio: "wedding-planner"`; `kalmo` → `["store", "website"]` + `defaultArchetype: "store"`; others `["website"]`).
   - `navin init --template <slug>` automatic archetype inference, `navin add template:<slug>`, R2-aware `prepare.mjs`, Studio GUI Installer (`#/apps/installer`) wired to `templatesForArchetype`.
   - Studio Templates Hub (`#/templates/templates-catalog`, `#/templates/harvested-components`) and MCP `get_template` CLI install commands + provenance + `harvested` category hint.

7. **Vendor-Agnostic HTTP Telemetry (`@navin_hill/http-hono` + `server/app.ts`)**
   - `HttpTelemetryHooks` (`onRequest` / `onError`) + `x-request-id` correlation middleware via `WeakMap<Request, string>` in `packages/adapters/http-hono/src/index.ts`, wired into scaffolded `packages/foundation/cli/templates/server/app.ts` to emit structured JSON spans when `telemetry` is `enabled` or `staged` (`fallback: "mock"`).

## Verification Evidence

- **Milestone builds, typecheck & targeted unit tests (100% PASS):**
  - `pnpm typecheck`: 55/55 workspace projects PASS
  - `pnpm --filter @navin_hill/studio build`: PASS (`11.22s`)
  - `@navin_hill/ui-studio-theme`: 26/26 tests PASS
  - `@navin_hill/ui-studio-motion`: 8/8 tests PASS
  - `@navin_hill/ui-studio-templates`: 67/67 tests PASS
  - `@navin_hill/contracts`: 12/12 tests PASS
  - `@navin_hill/cli`: 9/9 tests PASS
  - `@navin_hill/http-hono`: 5/5 tests PASS
  - `@navin_hill/ui-studio-mcp`: 5/5 tests PASS
  - `@navin_hill/studio test:library`: PASS (125 presets, 8 styles, 261 fonts, 601 demos)
- **Independent Verification (3 passes, 0 defects):**
  - **Pass A (Static & Runtime Audit):** 12/12 PASS (0 hardcoded colors/fixed positioning/Framer CDN URLs, 12/12 provenance + `assetBase` + `nav` parity, 246/246 `MediaRef.src` matched to 207 unique R2 files).
  - **Pass B (Live Headless Chrome Studio Light + Dark):** 12/12 PASS across 68 unique pages × 2 modes = 136 page renders (`verify-templates-studio.mjs`, 0 console/page errors, 0 broken images), plus `#/templates/templates-catalog` and `#/templates/harvested-components` PASS, with 6 screenshot proofs (`wedding`, `mucho`, `listening-room`, `kalmo`, `alba`, `terminal`).
  - **Pass C (Real Local CLI Install E2E):** `navin init demo-mucho --template mucho` (`website`), `navin init demo-kalmo --template kalmo` (`store`), and `navin init demo-wedding --archetype studio --studio wedding-planner --template wedding` (`studio` + `wedding-planner`) all passed `navin doctor` (`ok: true`, `Result: ready`).

## User Intent & Standing Decisions

- **Learning/dev npm posture:** All ported templates and harvested components include explicit `provenance.originalOwner` and `provenance.notice` metadata crediting original authors and noting adaptations.
- **Cloudflare R2 Media CDN (`ui-studio-media.navinhill.com`):** Permanent media host for all templates; never commit binary template media into git or npm tarballs.
- **Orthogonal `--template` CLI design:** Site templates attach across `website`, `store`, and `studio` archetypes via `SITE_TEMPLATES`, inferring archetype automatically when omitted.
- **Scoped testing rule:** Always test only touched systems (per `AGENTS.md`); do not run unrelated repo-wide suites unnecessarily.
- **Untracked workspace directories:** `_ops/references/` and `vendor/daisyui/` are pre-existing local reference dirs and must remain untracked/untouched.
- **Wave 2+ Backlog:** 39 actionable archive projects remain tracked in `docs/framer-templates-roadmap.md` and proceed on the same R2 CDN + single-source catalog pipeline.
