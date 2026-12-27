# Session Handoff — Navin Teal Default, `@navin_hill/ascii` Suite, Public Engine Releases & Install Flows Blueprint

- **Date:** 2026-12-27
- **Repos & Commits:**
  - `jamesnavinhill/ascii` (`main`): `b403a77` — merged 32 upstream `bas3line/ascii` commits (7 new pieces + CJK full-width & terminal cleanup fixes) without trampling James's 33 fork commits (`src/studio/*`, 21 landmark scenes, halftone refactors, 57 swatch label maps, `/make/` synthesizer).
  - `navinhill/ui-studio` (`main`):
    - **Stage 1 (`7155c17`):** `feat: set Navin Teal default, add @navin_hill/ascii suite, and enable public engine releases`
    - **Stage 2 (`a7e0047`):** `fix(ascii,studio): fix flat-grid Scene Studio mount, refine ASCII Studio layout, add Playwright proof, and bump @navin_hill/ascii@0.1.1`
    - **Stage 3 (`dc7d718`):** `docs: add canonical install-flows blueprint and update architecture/publishing/catalog docs`
    - **Stage 4:** this session handoff commit

---

## 1. User Intent & Locked-In Decisions

1. **Canonical Default Theme (`Navin Teal`):**
   - Reset `packages/theme/src/default-overrides.json` to `{}`.
   - Made `navin_hill` **`Navin Teal`** (`navin-teal`) the actual default selected theme across `packages/theme` and `apps/studio`.
   - Removed the `"Default"` label/option from the Workbench Theme Picker (`Custom` only at top, followed immediately by `navin_hill`: `Navin Teal`, `Navin Rose`, `Navin Amber`).
2. **Public npm Releases (4 New Packages + 43 Platform Packages + 2 Preserved Legacy Packages = 49 Publishable Packages):**
   - Published `@navin_hill/ui-studio-theme@0.1.0`, `@navin_hill/ui-studio-builder@0.1.0`, `@navin_hill/ascii@0.1.1`, and `@navin_hill/ui-studio-mcp@0.1.0` publicly on npm via GitHub Actions `release.yml` (compiled `dist/` ESM + `.d.ts` + standalone CSS/binaries).
   - Preserved `@navin_hill/ui-studio` and `@navin_hill/ui-studio-shell` untouched at `0.1.6` for `studio-admin`.
   - Updated `packages/mcp/src/store.ts` so `npx @navin_hill/ui-studio-mcp` runs standalone outside the monorepo (resolving `@iconify-json/*` via `createRequire`, bundling `dist/registry-index.json`, and defaulting build storage to `process.cwd()/.studio-builds`).
3. **Full `@navin_hill/ascii` Integration Into `ui-studio` (Zero Old Astro Styling):**
   - Created `packages/ascii` (`@navin_hill/ascii@0.1.1`): 246 registered animated pieces, modular 200×100 layered Scene Studio (`@navin_hill/ascii/studio`), browser-native SVG/image synthesizer (`@navin_hill/ascii/make`, zero `opentype.js`/`sharp` native deps), 57 named palette swatch maps (`@navin_hill/ascii/swatches`), Banner composer, authoring kit, animated SVG & terminal output, and `ui-studio` OKLCH `theme-bridge` (`native` | `theme-ink` | `theme-palette`).
   - Added **ASCII Studio** (`#/builders/ascii`, `apps/studio/src/builder/AsciiBuilder.tsx`) as the 3rd Builder alongside `Visual Builder` and `Backgrounds`, following all Studio UI Chrome Rules.
   - Added `ascii-surface` (`ASCII Art & Telemetry`) widget block to `@navin_hill/ui-studio-builder` (32 blocks total) and rendered it live in Visual Builder (`apps/studio/src/builder/BlockRenderer.tsx`).
   - Added dedicated **`ASCII`** sidebar section (`#/ascii/ascii-*`, 5 subgroups: `Scenes & Landmarks`, `Components & Widgets`, `Charts & Telemetry`, `Logos, Brands & Distros`, `3D, Physics, Nature & FX`) never mixed with standard Components/Charts/Icons.
   - Added `ascii-react`, `ascii-banner`, and `ascii-scene-studio` to the open-code registry (`apps/studio/public/r/`, 148 items across 15 categories) and `search_ascii` to `@navin_hill/ui-studio-mcp` (13 MCP tools total).
4. **Canonical Install Flows, Staged Packages, Domain Studios & Mission Control Blueprint (`docs/install-flows.md`):**
   - Locked in the approved architecture: 6 `New-Project` archetypes (`apps`, `website`, `store`, `tool`, `ui-studio`, `studio`), 3-state capability lifecycle (`absent | staged | enabled` with `fallback: "mock" | "hidden"`), Pattern A (`extends` + per-client `profiles/*`) vs Pattern B (`scope: "shared"` multi-tenant control plane), 16 capability package ports mapped to `@navin_hill/*`, composable `AppManifest`/`AppContext` horizontal apps, curated Domain Studios (Wedding Planner Studio / Eucordia worked example) with `authoring: "bundled" | "dev-only" | "stripped"` toggle, 3-tier progressive non-disclosure UX (CLI ↔ GUI), and **Mission Control** (`#/apps/mission-control`) operational command center.

---

## 2. Live Verification Record

- **Unit & Library Tests:**
  - `@navin_hill/ui-studio-theme`: **25/25 PASS**
  - `@navin_hill/ascii`: **17/17 PASS**
  - `@navin_hill/ui-studio-builder`: **7/7 PASS**
  - `@navin_hill/ui-studio-mcp`: **4/4 PASS**
  - All 43 platform packages (`foundation/*`, `adapters/*`, `features/*`): **PASS (0 failures)**
  - `@navin_hill/studio test:library`: **PASS** (108 presets, 8 styles, 261 fonts, 67 components, 70 charts, 601 demos)
- **Typecheck & Builds:**
  - `pnpm typecheck`: **53/53 workspace projects PASS (0 errors)**
  - `pnpm --filter @navin_hill/studio build`: **PASS (`9.89s`)**
  - `pnpm build:registry`: **148 items across 15 categories** (`"ascii": 3`)
- **Standalone npm Tarball Smoke-Test:**
  - Packed and installed all 4 new packages with plain `npm` outside the monorepo; verified ESM imports (`preset: 'navin-teal'`, `blocks: 32`, `asciiPieces: 246`, `icons: 24`, `asciiHits: 1`).
- **Live Browser Playwright Proof (`apps/studio/scripts/verify-ascii.mjs`, `pnpm --filter @navin_hill/studio test:ascii`):**
  - **4/4 PASS** with zero console, page, request, or HTTP errors + visually inspected screenshots:
    - Navin Teal default + ThemePicker (`Custom` + `navin_hill` first, zero `"Default"` label)
    - `#/builders/ascii` (200×100 `Ocean Sunset` halftone rendering after fixing flat-grid row wrapping in `packages/ascii/src/mount.ts`, `n_h` Image synthesizer, `NAVIN` Banner composer, Code view)
    - All 5 `#/ascii/ascii-*` catalog pages + `Native / Ink / Theme` recolor + Base UI dialog inspector
    - `#/builders/studio` Visual Builder `ASCII Art & Telemetry` (`tokyo-rain`) live Bento tile insertion
- **GitHub Actions CI & npm Registry:**
  - Release runs `52096811577` (`0.1.0` for all 4 packages) and `52098860298` (`@navin_hill/ascii@0.1.1`) succeeded green.
  - Published live on npm: `@navin_hill/ui-studio-theme@0.1.0`, `@navin_hill/ui-studio-builder@0.1.0`, `@navin_hill/ascii@0.1.1`, `@navin_hill/ui-studio-mcp@0.1.0` (with `@navin_hill/ui-studio@0.1.6` & `@navin_hill/ui-studio-shell@0.1.6` preserved).

---

## 3. Recommended Next Session Starting Point

1. Begin implementing [`docs/install-flows.md`](../../docs/install-flows.md) in `@navin_hill/contracts` + `@navin_hill/cli` (`navin init` 3-tier interactive flow, `navin add <pkg> --staged`, `navin enable <pkg>`, `profiles/*` inheritance) and surface the matching Studio GUI Installer + `#/apps/mission-control` prototype.
2. Note: Untracked local reference folders `_ops/references/`, `vendor/daisyui/`, and `.agents/skills/framer-import/` were preserved untouched.
