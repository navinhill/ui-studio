# Framer Template Extraction & Porting Roadmap

**Last audited:** 2026-12-28 · **Owning lane:** Framer template extraction (`.agents/skills/framer-import/`, `@navin_hill/ui-studio-templates`, `@navin_hill/ui-studio-motion`, `Templates` hue presets, Studio template showcase).

This document is the authoritative end-to-end roadmap for converting the extracted Framer workspace archive into production-grade `@navin_hill/ui-studio-templates` packages, expanding the parked summary in [roadmap.md](./roadmap.md) and superseding the ad-hoc next steps in [.history/.handoffs/12-27-26-main-framer-templates-and-motion.md](../.history/.handoffs/12-27-26-main-framer-templates-and-motion.md).

---

## 1. Executive Status (Verified 2026-12-28 — Wave 1 Shipped)

Every count below is verified directly against the live Framer workspace (official `framer_framer` MCP `list_projects`), the local archive manifest, the live Cloudflare R2 CDN (`https://ui-studio-media.navinhill.com`), and the current codebase.

| Stage | Verified Count | Details |
| --- | --- | --- |
| **Live Framer workspace** (*Jami's Workspace*) | **58** projects | Verified via Framer MCP `list_projects` (`hasNextCursor: false`). **1** excluded on request: `My Gardens` (`stU4XNI8vALRKTsMQTpd`). |
| **Extracted local archive** (`../framer-templates/`) | **57 / 57** (100% synced) | 300,161 tree nodes (0 raw/serialized mismatches), 404 web pages, 59 design pages, 347 TSX code files, 129 CMS collections / 898 items, 3,356 deduplicated asset binaries (**3.78 GiB** / 3,967,627,282 bytes), 0 warnings, 0 failed downloads. |
| **Cloudflare R2 Media CDN** (`ui-studio-media.navinhill.com`) | **17 / 17** templates live | Bucket `ui-studio` (account `5fda12e0ca49798931b92e6f223d37b6`), custom domain `https://ui-studio-media.navinhill.com`, CORS + Cache Rule #3 + Smart Tiered Cache + `/cdn-cgi/image` AVIF/WebP transforms verified live. Existing 5 templates migrated (`28.34 MB -> 13.32 MB`, `-53%`); local `packages/templates/assets/` & `apps/studio/public/templates/` deleted (`@navin_hill/ui-studio-templates` tarball shrank from `28.8 MB` to `~300 kB`). All 12 Wave 1 templates uploaded with `media-manifest.json` (207 unique R2 files across 246 runtime `MediaRef`s). |
| **Ported & integrated** (`@navin_hill/ui-studio-templates`) | **17 / 57** (+ `First Apps` folded) | **110 React pages** across 17 built-in templates (5 initial + 12 Wave 1), **67/67** package tests, **125** total OKLCH presets (**17** in `Templates`) in `@navin_hill/ui-studio-theme`, **20 recipes / 15 React components** in `@navin_hill/ui-studio-motion`, **8 harvested standalone interactive components** (`@navin_hill/ui-studio-templates/components` incl. `InteractiveBook` folded from `First Apps`), **174** open-code registry items (`17` templates + `8` harvested), Studio Hub (`#/templates/templates-catalog`, `#/templates/harvested-components`), MCP `get_template` CLI/provenance parity, and orthogonal `navin init --template <slug>` / `navin add template:<slug>` across `website`, `store`, and `studio` archetypes. |
| **Remaining in archive** | **39 / 57** | **39 actionable** standalone template candidates across Waves 2–4 (`First Apps` interactive book pattern is now folded into `@navin_hill/ui-studio-templates/components`). |

---

## 2. Shipped Wave 1 & Cohesion Foundation (2026-12-28)

Phase 0, Phase 1, and Wave 1 are complete and verified:

- **Cloudflare R2 Media CDN & Pipeline**: `.agents/skills/framer-import/scripts/media-cdn.mjs` optimizes images/videos and uploads to `https://ui-studio-media.navinhill.com/templates/<slug>/`, writing `media-manifest.json` per template. Zero template media is committed in git or bundled into the npm tarball.
- **In-Repo Studio Verification Harness**: `.agents/skills/framer-import/scripts/{verify-templates-studio.mjs,verify-preset-chip.mjs,.gitignore}` moved in-repo; verified all 12 Wave 1 templates in headless Chrome across 68 unique pages × 2 modes (136 light+dark renders, 0 console/page errors, 0 broken images).
- **Single-Source Catalog & Orthogonal CLI**: `TEMPLATE_CATALOG` (`packages/templates/src/catalog.ts`) + `SITE_TEMPLATES` (`packages/foundation/contracts/src/install-flows.ts`) power `navin init --template <slug>` (automatic archetype inference for `website`, `store`, `studio`), `navin add template:<slug>`, R2-aware `prepare.mjs`, and Studio's `#/apps/installer`.
- **Harvested Components Registry (`@navin_hill/ui-studio-templates/components`)**: 8 standalone interactive components (`InteractiveBook`, `PreviewPlayer`, `MenuDock`, `CaseStack`, `TileField`, `WindowFrame`/`NotFoundTerminal`, `HeroGallery`/`StoreCartDrawer`, `SectionVideo`) + pure `HARVESTED_COMPONENTS_CATALOG`, emitted as 8 `harvested-*.json` open-code registry items and showcased at `#/templates/harvested-components`.
- **Motion Library (`@navin_hill/ui-studio-motion`)**: Extended to **20 recipes / 15 React components** with `handwriting`/`<Handwriting>`, `image-curtain`/`<ImageCurtain>`, and `hover-lift`/`<HoverLift>` (8/8 tests).
- **Provenance & Attribution**: Every template manifest carries `provenance.originalOwner` and `provenance.notice` (learning/dev posture with original owner credit and notice of changes).

### Wave 1 Shipped Templates (12 / 12 — 17 Total Built-In)

| Slug | Pages | MediaRefs / R2 | Archetypes (`default`) | Preset | Harvested / Notable |
| --- | ---: | ---: | --- | --- | --- |
| `wedding` | 3 | 23 / 23 | `website`, `studio` (`website`; `wedding-planner`) | `wedding` | Companion site for `wedding-planner` Domain Studio |
| `fin` | 2 | 9 / 9 | `website` | `fin` | Minimal fintech landing + animated stats |
| `mucho` | 4 | 41 / 17 | `website` | `mucho` | Street-food hospitality + highlight hero |
| `listening-room` | 3 | 13 / 13 | `website` | `listening-room` | Integrates `PreviewPlayer` + `MenuDock` |
| `terminal` | 4 | 14 / 12 | `website` | `terminal` | Integrates `WindowFrame` + `NotFoundTerminal` (4 CMS articles) |
| `forma` | 4 | 1 / 1 | `website` | `forma` | UX/UI portfolio (6 CMS projects) + tokenized diagram |
| `amber` | 6 | 18 / 18 | `website` | `amber` | Videography portfolio (9 CMS projects) |
| `stubwork` | 6 | 25 / 25 | `website` | `stubwork` | Agency portfolio (8 CMS works); integrates `CaseStack` + `TileField` |
| `dentao` | 8 | 26 / 23 | `website` | `dentao` | Dental clinic (4 services, 7 posts); integrates `SectionVideo` |
| `alba` | 9 | 24 / 22 | `website` | `alba` | Architecture editorial (6 projects, 7 essays); uses `ImageCurtain` |
| `sterling` | 9 | 26 / 20 | `website` | `sterling` | Consulting editorial (5 case studies, 5 blog posts) |
| `kalmo` | 10 | 26 / 24 | `store`, `website` (`store`) | `kalmo` | Furniture storefront (12 products, 4 journal, 4 info); integrates `HeroGallery` + `StoreCartDrawer` |

---

## 3. Codebase Reality Audit (Discrepancies & Scaling Gaps)

| # | Area | Current Reality | Gap / Risk | Official Guidance / Reference |
| --- | --- | --- | --- | --- |
| **1** | **Stale roadmap & docs counts** | `docs/roadmap.md` says `5 of ~59` / `remaining ~54` and `Layer 4 Apps: 23 complete apps`; `docs/publishing.md` line 93 lists `theme@0.1.0`, `builder@0.1.1`, `mcp@0.1.1`. | Actual verified count is **5 of 57** archive projects (**52 remaining**, **51 actionable**; live Framer has 58 minus `My Gardens`; `59` design pages per the extraction audit — source `_EXTRACTION-REPORT.md` currently missing from disk, see A1). Studio catalog has **25 apps** (`installer` + `mission-control`). `origin/main` is `theme@0.2.0`, `builder@0.1.3`, `mcp@0.2.0`. | Sync `docs/roadmap.md`, `docs/README.md`, and `docs/publishing.md` once the install/publishing lane commits. |
| **2** | **Media & packaging size cliff** | 5 templates = **28.8 MB** npm tarball (`411` entries, `167` files), duplicated byte-for-byte in `packages/templates/assets/` and `apps/studio/public/templates/` (**56.7 MB** in git). Full archive raw media = **3.78 GiB** across 3,356 files (`.png` 1,095 / 2,387.1 MB max 43.6 MB; `.jpg` 1,539 / 968.3 MB max 48.1 MB; `.mp4` 87 / 257.3 MB max 14.5 MB; `.webp` 274 / 92.9 MB; `.jpeg` 92 / 73.8 MB; `.avif` 2 / 2.4 MB; `.svg` 260 / 0.4 MB; 58 files > 10 MB; 11 projects > 100 MB raw). | Scaling raw + duplicated to 57 templates would hit **~7.5 GiB** in git and break npm publishing + consumer `pnpm install`. | [GitHub Large Files](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) (warn > 50 MiB, block > 100 MiB/file, keep repo < 1 GB ideal / < 5 GB max); [npm publish docs](https://docs.npmjs.com/cli/v12/commands/npm-publish) (avoid multi-hundred-MB monolithic tarballs); [Framer Image Optimization](https://www.framer.com/help/articles/how-are-images-optimized-in-framer/) + [MDN LCP](https://developer.mozilla.org/en-US/blog/fix-image-lcp) + [web.dev Image Component](https://web.dev/image-component) (AVIF/WebP + responsive dimensions); [Vite Static Assets](https://vite.dev/guide/assets) (serve/copy from single source, no duplicate `public/` commit). |
| **3** | **Manual 8-file registration drift** | Adding 1 template currently touches `packages/templates/package.json` (×2 exports), `index.ts`, `templates.tsx`, `templates.test.ts`, `apps/studio/src/showcase/templates/<slug>.tsx`, `modules.ts`, PLUS newly shipped `packages/foundation/contracts/src/install-flows.ts`, `packages/foundation/cli/src/scaffold.ts`, and `prepare.mjs`. | `.agents/skills/framer-import/SKILL.md` and `references/ui-studio-integration.md` do not document `contracts`/`cli` wiring yet; manual sync across 8–10 files will drift at 20–57 templates. | Derive template metadata (`slug`, `component`, `manifest`, `suggestedPreset`, `assetBase`) from one pure catalog in `@navin_hill/ui-studio-templates` consumed by `contracts`, `cli`, Studio, and `build-registry.mjs`. |
| **4** | **Open-Code Registry (`shadcn`) vs MCP gap** | `scripts/build-registry.mjs` emits `template-<slug>.json` as `type: "registry:block"` with `uiStudio.template` metadata and **no `files` array**; `packages/mcp/src/index.ts` recommends `npx shadcn@latest add template-<slug>`. | Running `shadcn add` on a block with no `files` only installs npm packages without scaffolding a starter page or content override file. | [shadcn registry-item.json](https://ui.shadcn.com/docs/registry/registry-item-json) & [JSON Schema](https://ui.shadcn.com/schema/registry-item.json) define `files` (`path`, `content`, `type`, `target`) as the primary payload for `registry:block`. Emit starter open-code wrapper + content override files and surface `navin init --archetype website --template <slug>` in MCP `get_template`. |
| **5** | **Skill toolchain & harness split** | `.agents/skills/framer-import/scripts/node_modules` is not installed (installed only in `../framer-templates-rebuilt/tools/node_modules`). Studio verification scripts (`verify-templates-studio.mjs`, `verify-preset-chip.mjs`, `gen-preset-css.mjs`) live outside the repo in `../framer-templates-rebuilt/tools/.build/`. `build-code.mjs` `CDN_MAP` only maps `lenis` and `matter-js`. | Fresh checkouts cannot run verification scripts from inside the repo; remaining archive TSX files also import `three@0.170.0`/`0.169.0` (`- Orbital`, `Oculo`), `gsap@3.12.5` (`- Orbital`), `framer.com/m/framer/{store,utils}.js` (`Ludovica Moretti`), and `@fontsource` CDN refs (`Mandate`). | Bring Studio template verification harness into the repo, install skill script dependencies, and extend `CDN_MAP` / `framer-shim.mjs` before batch oracle rebuilds. |
| **6** | **Licensing, provenance & public npm hygiene** | `@navin_hill/ui-studio-templates` is published publicly on npm under `MIT` with original archive copy, brand names, photography, and `provenance.archive`. | Third-party Framer Marketplace templates prohibit reselling or redistributing original/modified templates or unlicensed photography. | [Framer Template Best Practices](https://www.framer.com/help/articles/template-best-practices) & Framer Marketplace template licenses: classify every archive project as **Owned/Original** vs **Third-Party Reference** (keep private/internal, or clean-room with original copy + licensed/CC0/generated media before public npm release). |
| **7** | **Runtime, A11y, SEO & motion completeness** | `<Media>` in `packages/templates/src/react.tsx` renders bare `<img>` (no intrinsic `width`/`height`, `loading="lazy"`, `decoding="async"`, `fetchPriority`, or `<picture>` AVIF/WebP). `TemplateManifest` lacks SEO/category/locale fields. | Suboptimal LCP/CLS on media-heavy templates; Studio sidebar will not scale cleanly past ~10 flat template links; recurring archive motion families (`1,979` hover, `519` tap, `TwoStyleReveal ×53`, `Ritaglio ×27`, `PhotoCurtain ×15`, `GlassStory ×19`, `CaseStack ×9`) are not yet recipes in `@navin_hill/ui-studio-motion` (note: `DitherBG ×45` is already covered natively by `@navin_hill/ui-studio-theme` WebGL shaders). | Upgrade `<Media>` per [web.dev Image Component](https://web.dev/image-component), add manifest SEO/category/locale metadata, add category/search filtering in Studio Templates gallery, and add motion recipes only when recurring across waves. |

---

## 4. End-to-End Target Architecture (Industry Standard)

```mermaid
flowchart LR
    A["Framer Archive (57 projects)"] --> B["Oracle & Media Pipeline\n(framer-rebuild + build-code +\nAVIF/WebP + MP4 optimize)"]
    B --> C["Verified Oracle + Triage\n(0 errors, shots, IP & font audit)"]
    C --> D["Template Code & Content\n(manifest + slots + routes +\nsemantic tokens + motion)"]
    C --> E["Hue Design Model\n(Templates OKLCH preset,\nlight + dark WCAG AA)"]
    B --> F["Optimized Asset Store\n(R2 CDN or per-template pkg,\nzero Studio public/ duplication)"]
    D --> G["Single-Source Template Catalog"]
    E --> G
    F --> G
    G --> H["Studio Showcase\n(filterable gallery + preset chip)"]
    G --> I["Open-Code Registry\n(/r/template-slug.json + files)"]
    G --> J["MCP Server\n(list_templates / get_template)"]
    G --> K["Install Flows\n(contracts + navin init CLI/GUI)"]
    H --> L["Per-Wave CI & Playwright Gate\n(unit + AA + visual + scaffold smoke)"]
    I --> L
    J --> L
    K --> L
```

---

## 5. Phased Execution Roadmap

### Phase 0 — Decisions, IP Triage & Lane Sync

1. Lock decisions on Open Questions Q1–Q5 (Section 6).
2. Wait for the active install/publishing lane to commit its uncommitted `docs/*.md` edits and sync local `main` with `origin/main`.
3. Apply the doc reality syncs to `docs/roadmap.md` (`5 of 57` / `52 remaining` / `25 apps`, link to this doc), `docs/README.md`, `docs/publishing.md`, and `.agents/skills/framer-import/references/ui-studio-integration.md`.

### Phase 1 — Foundation Hardening (Prerequisite Before Scaling Past 5)

1. **Media Optimization Pipeline:** Add an automated asset optimizer (`sharp` → WebP/AVIF capped at 1920px wide, `svgo` for SVGs, FFmpeg H.264/WebM + poster frame extraction for MP4s; target ≥ 80–90% reduction from 3.78 GiB raw, enforcing budgets of ≤ 2 MB/image and ≤ 8 MB/video).
2. **Eliminate Git Media Duplication:** Remove the byte-for-byte duplicate copy in `apps/studio/public/templates/` by serving `packages/templates/assets/` directly in Vite dev middleware and copying on `vite build` (or reading from Cloudflare R2 `assetBase`).
3. **Package & Asset Distribution Split:** Implement the chosen distribution model (per-template packages `@navin_hill/template-<slug>` and/or Cloudflare R2 CDN `assetBase` + `navin` asset fetch) so npm tarballs stay small (< 5–10 MB) and the GitHub repo stays well under 1 GB.
4. **Single-Source Template Catalog:** Expose one pure metadata catalog from `@navin_hill/ui-studio-templates` so `packages/foundation/contracts`, `packages/foundation/cli`, `apps/studio/src/showcase/modules.ts`, `scripts/build-registry.mjs`, and `packages/mcp` stay in lockstep with zero manual multi-file drift.
5. **Runtime, Schema & Registry Upgrades:**
   - Upgrade `<Media>` (`width`, `height`, `loading="lazy"` default with eager/priority override for hero media, `decoding="async"`, optional `<picture>` AVIF/WebP).
   - Extend `TemplateManifest` with `category`, `archetypeFit`, `ogImage`, `metaDescription`, and optional `locales`.
   - Update `scripts/build-registry.mjs` to emit shadcn-compliant `files` (starter wrapper page + `content.ts` override) and update MCP `get_template` to surface `navin init --archetype website --template <slug>`.
6. **In-Repo Toolchain & Verification Harness:** Move `verify-templates-studio.mjs`, `verify-preset-chip.mjs`, and `gen-preset-css.mjs` from `../framer-templates-rebuilt/tools/.build/` into the repo; run `npm install` in `.agents/skills/framer-import/scripts/`; extend `build-code.mjs` `CDN_MAP` and `framer-shim.mjs` for `three`, `gsap`, and `framer.com/m/framer/{store,utils}.js`.
7. **Studio Showcase Scaling:** Add category/tag/search filtering to the Studio Templates gallery before Wave 2 so the sidebar does not bloat into 50+ flat links.

### Phase 2 — Automated Batch Oracle & Triage Pass (Safe to Run Immediately in Parallel)

Runs entirely against `../framer-templates/` → `../framer-templates-rebuilt/` with **zero edits in `ui-studio`**, safe to execute while the install/publishing lane finishes:

1. Batch-run `framer-rebuild.mjs`, `build-code.mjs`, `verify-site.mjs`, and `shot.mjs` across all 52 remaining archive projects.
2. Generate a machine-verified triage report recording for each project: oracle pass/fail, external component gaps, custom font substitutions (`Claura`, `Nuance 2.0`, `Terminal`), raw vs optimized media size, archetype/domain-studio fit, and `port` / `harvest-blocks` / `skip` recommendation.

### Phase 3 — Wave-Based End-to-End Porting (All 57 Archive Projects Accounted For)

**Count check:** `5 ported + 11 (Wave 1) + 16 (Wave 2) + 13 (Wave 3) + 11 (Wave 4) + 1 blocked (First Apps) = 57 archived` (`+ 1 excluded My Gardens = 58 live in Framer`).

#### Already Shipped (5)

`padel-club` (12 pg, 15.65 MB) · `morrow` (15 pg, 8.58 MB; `es` translations remain archive-only) · `hive` (6 pg, 0.01 MB) · `morph` (7 pg, 3.91 MB) · `relay` (2 pg, 0.19 MB).

#### Wave 1 — Quick Wins & High-Value Archetype/Studio Fits (11 projects, 1–4 pages, 0–4 TSX)

| Project | Pages | CMS (coll/items) | TSX | Raw Assets | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| `wedding` | 3 | 0 / 0 | 1 | 19.6 MB | Natural companion site template for shipped `wedding-planner` Domain Studio |
| `Fin` | 1 | 0 / 0 | 0 | 1.2 MB | Pure canvas one-pager |
| `Workshop` | 2 | 0 / 0 | 0 | 11.9 MB | Pure canvas |
| `Plinth` | 2 | 0 / 0 | 0 | 0.1 MB | Pure canvas, minimal assets |
| `Akabane` | 2 | 0 / 0 | 0 | 20.9 MB | Pure canvas |
| `Ludovica Moretti` | 2 | 1 / 5 | 1 | 17.9 MB | Needs `framer.com/m/framer/{store,utils}.js` shim or React state port |
| `Auraes` | 3 | 0 / 0 | 1 | 3.2 MB | Light code |
| `Listening Room` | 3 | 3 / 15 | 3 | 4.3 MB | Music / audio editorial |
| `Forma` | 3 | 4 / 15 | 4 | 1.9 MB | UX/UI designer portfolio |
| `Mucho` | 4 | 4 / 44 | 0 | 85.6 MB | Restaurant / hospitality (needs media optimization) |
| `Adrian Cole` | 4 | 1 / 14 | 1 | 76.3 MB | Portfolio (needs media optimization) |

#### Wave 2 — Mid-Size Marketing, Studio & Portfolio Sites (16 projects, 3–7 pages, 0–7 TSX)

| Project | Pages | CMS (coll/items) | TSX | Raw Assets | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| `Terminal` | 3 | 1 / 4 | 6 | 58.2 MB | +11 external MP4s (57 MiB); custom fonts (`Geist`, `Geist Mono`, `Pacifico`) |
| `Nimbus` | 3 | 0 / 0 | 6 | 2.6 MB | Living Sky interactive components |
| `Farveil` | 4 | 1 / 5 | 5 | 57.7 MB | Mid-size marketing |
| `Trendup` | 5 | 1 / 5 | 0 | 116.2 MB | Pure canvas, > 100 MB raw assets + 1 ext asset |
| `Atelier TEMPLATE` | 5 | 1 / 12 | 3 | 62.2 MB | Studio template |
| `Viralect` | 5 | 2 / 2 | 4 | 111.1 MB | > 100 MB raw assets + 1 ext asset |
| `Amber` | 6 | 2 / 12 | 0 | 55.8 MB | Minimal videography + 1 ext asset |
| `Stubwork` | 6 | 3 / 16 | 3 | 13.0 MB | Studio / agency |
| `MAAR Lite` | 6 | 1 / 5 | 3 | 26.4 MB | Film portfolio |
| `RURI` | 6 | 1 / 5 | 5 | 73.3 MB | Editorial / portfolio |
| `Nuance 2.0 UX Portfolio` | 6 | 2 / 8 | 6 | 54.9 MB | Custom font (`PP Editorial New`) — map to open-source serif |
| `Portfolio · Decal` | 7 | 3 / 14 | 0 | 2.1 MB | Pure canvas, lightweight |
| `Perpend` | 7 | 2 / 10 | 4 | 5.1 MB | Studio template |
| `Valerina` | 7 | 3 / 19 | 4 | 107.8 MB | > 100 MB raw assets + 1 ext asset |
| `- Orbital` | 6 | 2 / 12 | 2 | 0.1 MB | Uses `three@0.170.0` (GLTF/Bloom) + `gsap@3.12.5` |
| `Oculo` | 6 | 1 / 4 | 7 | 8.7 MB | Uses `three@0.169.0` |

#### Wave 3 — Rich Multi-CMS, Storefront, Architecture & Editorial Templates (13 projects, 8–12 pages, 0–6 TSX)

| Project | Pages | CMS (coll/items) | TSX | Raw Assets | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| `Halvor` | 8 | 1 / 20 | 4 | 114.9 MB | > 100 MB raw assets |
| `Kaivra` | 8 | 2 / 13 | 6 | 108.7 MB | > 100 MB raw assets |
| `Claura` | 9 | 3 / 12 | 0 | 74.7 MB | Pure canvas; custom fonts (`Better Grade`, `HeliumSerial`) + 1 ext asset |
| `Dentao` | 9 | 3 / 13 | 1 | 202.5 MB | Dental / healthcare vertical; > 200 MB raw assets |
| `So Basic Portfolio` | 9 | 2 / 11 | 6 | 9.2 MB | Multi-page portfolio |
| `Staddle` | 10 | 2 / 8 | 4 | 0.6 MB | Lightweight multi-page |
| `Alba` | 10 | 2 / 13 | 5 | 147.0 MB | Architecture vertical; > 100 MB raw + 1 ext asset |
| `Ostra Architecture` | 10 | 5 / 27 | 6 | 103.9 MB | Architecture vertical; 5 CMS collections; > 100 MB raw |
| `Maelle` | 11 | 2 / 16 | 0 | 476.8 MB | Pure canvas; 2nd heaviest media archive (477 MB) |
| `Taxon` | 11 | 4 / 16 | 1 | 689.9 MB | Heaviest media archive (690 MB) — requires aggressive AVIF/WebP |
| `Sorrel` | 11 | 3 / 25 | 3 | 44.2 MB | Rich editorial CMS |
| `Kalmo` | 11 | 4 / 34 | 4 | 25.5 MB | Furniture Store — natural companion for `store` archetype |
| `Sterling` | 12 | 4 / 19 | 0 | 41.8 MB | Pure canvas multi-CMS |

#### Wave 4 — Flagship / Heavy Code & High-Page-Count Templates (11 projects, 3–27 pages, 1–53 TSX)

| Project | Pages | CMS (coll/items) | TSX | Raw Assets | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| `Elias Voss` | 3 | 3 / 70 | 10 | 8.1 MB | High CMS volume (70 items) + 1 ext asset |
| `BATTITO` | 3 | 1 / 6 | 15 | 34.5 MB | DJ / audio code-heavy (15 TSX) |
| `Focale` | 6 | 1 / 8 | 9 | 12.3 MB | Uses `lenis@1.1.20` |
| `Arden Kell` | 8 | 4 / 23 | 10 | 35.7 MB | Multi-CMS + 10 TSX |
| `Gemel` | 8 | 2 / 11 | 10 | 3.3 MB | Code-heavy, lightweight assets |
| `Overcast` | 8 | 6 / 71 | 10 | 58.2 MB | 6 CMS collections / 71 items + 1 ext asset |
| `Mandate (Main)` | 8 | 2 / 8 | 53 | 0.7 MB | Highest code file count (53 TSX) + `@fontsource` CDN refs |
| `Theluxz` | 11 | 8 / 49 | 15 | 394.8 MB | 8 CMS collections, 15 TSX, ~395 MB raw assets + 1 ext asset |
| `Real Estate` | 13 | 4 / 27 | 19 | 48.2 MB | Real estate vertical, 19 TSX |
| `Volta / Furniture & Lighting` | 19 | 2 / 9 | 1 | 5.5 MB | 19-page storefront — pairs with `store` archetype |
| `Orven` | 27 | 7 / 75 | 33 | 42.9 MB | Largest project (33,776 nodes, 27 pages, 75 CMS items, 33 TSX) |

#### Excluded / Blocked (2)

- **`First Apps` (`8Xd9Lcmdfe6DnAvFgoSc`):** 2 pages, 113 nodes, 0 assets, 29 instances of 23 external Framer library components whose source is not exposed by Framer MCP — skip or rebuild from scratch.
- **`My Gardens` (`stU4XNI8vALRKTsMQTpd`):** Excluded from extraction on request.

### Phase 4 — Per-Wave End-to-End Verification Gate

Targeted to touched systems only (per `AGENTS.md`):

1. **Oracle gate:** `verify-report.json` shows `ccErr: 0`, `pageErrors: 0`, `brokenImgs: 0`, `code live == total`.
2. **Media budget gate:** Optimized AVIF/WebP + compressed MP4s, zero images > 2 MB, zero videos > 8 MB, zero duplicate copies committed in `apps/studio/public/templates/`.
3. **Package contract gate:** `validateTemplate` 0 errors, `pnpm --filter @navin_hill/ui-studio-templates test`, `typecheck`, and `build` pass.
4. **Theme preset gate:** `hue-to-preset.mjs --sync` → `build-preset-data.mjs`; light + dark WCAG AA contrast verified.
5. **Studio browser gate:** `verify-templates-studio.mjs` + `verify-preset-chip.mjs` pass across all page tabs, detail slugs, light/dark modes, desktop + phone viewports, 0 console/image errors.
6. **Ecosystem parity gate:** `pnpm build:registry` emits valid `template-<slug>.json`, MCP `list_templates`/`get_template` return the new template, and `navin init --archetype website --template <slug>` builds cleanly.
7. **Release & docs sync:** Changeset published with green CI; counts refreshed in `docs/roadmap.md` and this file.

---

## 6. Resolved Decisions (Locked 2026-12-28)

1. **IP / Provenance Posture:** Published under `@navin_hill/*` for learning/development with explicit `provenance.originalOwner` + `provenance.notice` metadata on every template manifest and harvested component.
2. **Media & Package Distribution:** Cloudflare R2 Media CDN (`https://ui-studio-media.navinhill.com/templates/<slug>/`) with `/cdn-cgi/image` AVIF/WebP transforms and `media-manifest.json` per template; zero media committed to git or bundled in `@navin_hill/ui-studio-templates`.
3. **Orthogonal CLI & Archetype Fit:** Templates attach across `website`, `store`, and `studio` archetypes via `SITE_TEMPLATES` (`navin init --template <slug>` infers archetype; `navin add template:<slug>` attaches to existing projects).
4. **Harvested Components & `First Apps`:** Reusable interactive widgets from templates (including `InteractiveBook` from `First Apps`) ship as `@navin_hill/ui-studio-templates/components` and `harvested-*.json` registry items.
5. **Wave 2+ Backlog:** The remaining 39 actionable archive projects (e.g., `Workshop`, `Plinth`, `Akabane`, `Ludovica Moretti`, `Auraes`, `Adrian Cole`, `Nimbus`, `Farveil`, `Trendup`, `Atelier TEMPLATE`, `Viralect`, `MAAR Lite`, `RURI`, `Nuance 2.0`, `Decal`, `Perpend`, `Valerina`, `- Orbital`, `Oculo`, `Halvor`, `Kaivra`, `Claura`, `So Basic Portfolio`, `Staddle`, `Ostra Architecture`, `Maelle`, `Taxon`, `Sorrel`, and Wave 4 flagships) proceed incrementally on the same R2 CDN + single-source catalog pipeline.
