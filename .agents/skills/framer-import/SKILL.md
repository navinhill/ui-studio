---
name: framer-import
description: Convert a Framer archive project into a ui-studio site template — rebuild the project as a static oracle, bundle its code components, audit its motion vocabulary, then port its pages into @navin_hill/ui-studio-templates with replaceable content slots, semantic theme tokens, and motion recipes from @navin_hill/ui-studio-motion. Use when importing a Framer project/template (or an already-rebuilt Framer site) into ui-studio, or when adding motion recipes harvested from Framer archives.
---

# Framer Import → ui-studio Template

Turn a Framer project into proper ui-studio code: a **template** (React sections on semantic tokens + curated motion) whose **copy, media and navigation are replaceable slots**, plus an **inspector/oracle site** used for pixel reference and verification.

The pipeline is mechanical until the last stage. Do not skip the oracle — it is the ground truth for section structure, copy, media and motion.

```
Framer archive dir ──► framer-rebuild.mjs ──► static oracle site (per-page HTML/CSS + inspect.js)
                         build-code.mjs   ──► code-bundle.js (original TSX hydrated, offline-safe)
                         verify-site.mjs  ──► verify-report.json (0 code errors / 0 page errors / 0 broken images)
                         shot.mjs         ──► screenshots (desktop + phone reference)
                         motion-audit.mjs ──► motion vocabulary actually used (recipes to reference)
                                              │
                    port pages (this skill)   ▼
packages/templates/src/templates/<slug>/  manifest.ts · content.ts · routes.ts · chrome.tsx · <page>.tsx · index.tsx · media-manifest.json
packages/templates/src/harvested/         reusable interactive widgets extracted to @navin_hill/ui-studio-templates/components
Cloudflare R2 CDN (media-cdn.mjs)         https://ui-studio-media.navinhill.com/templates/<slug>/* (zero media in git/npm)
.agents/skills/hue/examples/<preset>/     design-model.yaml → hue preset (suggestedPreset on the manifest)
                                       ──►  register (catalog, exports, contracts, showcase; registry auto-discovers) → verify in Studio
```

## Prerequisites

- **Node ≥ 20**, **Chrome** (`C:\Program Files\Google\Chrome\Application\chrome.exe`, or Edge fallback) for screenshots/verification.
- Install the script toolchain once per checkout:
  `cd .agents/skills/framer-import/scripts && npm install`
  (esbuild, react@18.3.1, react-dom@18.3.1, framer-motion@11, lenis, matter-js, puppeteer-core).
- **Archive root** with one folder per project: `tree.serialized.json`, `components.json`, `code/`, `code-index.json`, `meta.json`, `context.json`, plus a shared `_assets/` pool. If you only have a live Framer project or a URL, extract the archive first (tree + code + assets) — this skill starts from the archive folder.
- ui-studio workspace installed (`pnpm install` at repo root; new workspace packages need `pnpm install --offline` once to link).

Use the `scripts/` dir as `$S` and the chosen output dir as `$O` below.

## Stage 1 — Static oracle

```bash
node "$S/framer-rebuild.mjs" "<archive>/<Project> [id]" "<out>/<slug>" "<archive>/_assets"
```

- Emits `site/` (one HTML per `WebPageNode` + one per CMS collection item), `styles.css`, `fonts.css`, `inspect.js`, `rebuild-report.json`.
- Good result: `"errors": 0`, `unresolvedRefs: 0`, `unresolvedTokens: []`, `unknownTransforms: []`, `iconsMissing: []`. Warnings about instance slots or external components are expected — record them.
- Open `site/index.html` in Chrome; **Alt+click** any element to read its Framer node type/id/name (`inspect.js`).

## Stage 2 — Hydrate code components

```bash
node "$S/build-code.mjs" "<archive>/<Project> [id]" "<out>/<slug>"
node "$S/framer-rebuild.mjs" "<archive>/<Project> [id]" "<out>/<slug>" "<archive>/_assets"   # re-run so the script tag is added
```

- Copies every TSX file verbatim to `<out>/<slug>/source/code/` and bundles them with esbuild into `site/code-bundle.js` (classic IIFE, works from `file://`), mounting each `[data-code-component]` placeholder with its `data-code-props`.
- Handles: incomplete `code-index.json` exports (scans TSX source), asset references nested in code props, CDN imports from `https://esm.sh/lenis@…` / `matter-js@…` mapped to local packages. Update `CDN_MAP` in `build-code.mjs` for other CDN packages.
- `framer-shim.mjs` supplies `addPropertyControls`, `ControlType`, `RenderTarget`, `Link`, `useIsStaticRenderer`, `motion`.

## Stage 3 — Verify and screenshot

```bash
node "$S/verify-site.mjs" "<out>/<slug>" 1300
node "$S/shot.mjs" "<out>/<slug>/site/index.html" "<out>/<slug>/shots/home-top.png" 1440 900 view 3000 0
node "$S/shot.mjs" "..." "<out>/<slug>/shots/home-full.png" 1440 900 full 3000 0
node "$S/shot.mjs" "..." "<out>/<slug>/shots/home-phone.png" 390 844 view 2500 0
```

Acceptance: every page crawled, **code live == code total**, `ccErr == 0`, `pageErrors == 0`, `brokenImgs == 0`. Screenshots are the visual reference for the template.

## Stage 4 — Motion audit

```bash
node "$S/motion-audit.mjs" "<archive>" --out "<out>/motion-audit.json" --md "<out>/MOTION-AUDIT.md"
```

Read the project's cluster of appear signatures, text effects, tickers and code components, then choose **existing recipe ids** from `@navin_hill/ui-studio-motion` (see `references/motion-catalogue.md`): `reveal-up`, `reveal-fade`, `reveal-scale`, `reveal-left/right`, `reveal-blur`, `reveal-rise` (onMount), `stagger`, `text-split`, `marquee`, `circular-text`, `counter`, `scroll-progress`, `scroll-parallax`, `float`, `grain`, `pixel-wipe`, `handwriting`, `image-curtain`, `hover-lift`. Only add a new recipe to `packages/motion` when the audit shows a repeating pattern with no equivalent.

## Stage 5 — Port pages into a ui-studio template

Work page by page, section by section. `references/template-spec.md` has the full schema and primitives; `references/ui-studio-integration.md` has every file to touch.

1. **Inventory the page** from the oracle (section names, copy, links, images, forms):
   - Section list: walk the visible breakpoint root in the built HTML (`[data-framer-name]` top-level frames under `Desktop > Main`) or read `rebuild-report.json` + screenshots.
   - Copy: `section.innerText`; structure it into a few slots per section (titleTop/titleAccent/body/cta `{label, href}`/items…).
   - Media: list `background-image` and `<img>` assets per section (map hash filenames to friendly names in `assets/<slug>/`).
   - CMS collections: read `CollectionNode` children in `tree.serialized.json` (`$control__<varId>` per item); bake rendered values (e.g. formatted dates as shown in the oracle) into content slots.
   - Nav + footer: from the layout template instance / footer component.
2. **Create the template folder** `packages/templates/src/templates/<slug>/`:
   - `manifest.ts` — `TemplateManifest` (slug, name, tags, `assetBase: `${TEMPLATE_CDN_BASE}/<slug>`` — i.e. `https://ui-studio-media.navinhill.com/templates/<slug>`, pages with `kind: page|collection|item` and route patterns (`/coach/:slug`), nav, `motion` recipe ids, `suggestedPreset`, `compatibleArchetypes`, `defaultArchetype`, `provenance` with `originalOwner` and `notice`).
   - `content.ts` — typed slot shapes + `CONTENT: TemplateContent` (flat `slots` map keyed `"<page>.<section>.<name>"`, plus `common.*`, `footer.*`; media as `{ media: "image" | "video", src, alt }`).
   - `chrome.tsx` — nav, footer, button, FAQ accordion, CTA band, shared cards.
   - `<page>.tsx` — section components per page, then a `<Slug>HomePage`-style composition.
   - `routes.ts` — pure (no React) routing: `<SLUG>_PAGE_ROUTES`, `<SLUG>_PAGE_TITLES`, `resolve<Slug>Route(href, content)`, `<slug>DefaultSlug(page, content)` — static routes, `/section/:slug` detail routes, `#anchors` stripped, unknown → `not-found`.
   - `index.tsx` — `<Slug>Template { page, slug?, content, assetBase, onNavigate }` wrapping `<TemplateProvider>`, chrome, and a page switch; detail pages select their item by `slug` (default first item, unknown → not-found page); internal state switches pages when `onNavigate` is omitted, otherwise the host owns navigation.
   - `media-manifest.json` — generated by `media-cdn.mjs` listing every uploaded R2 key and its dimensions/size.
3. **Write sections with the rules below.** Extract any reusable interactive widget (decks, players, docks, cart drawers, video sections, window frames) into `packages/templates/src/harvested/` and register it in `HARVESTED_COMPONENTS_CATALOG` (`@navin_hill/ui-studio-templates/components`).
4. **Optimize & upload media to Cloudflare R2 CDN** via `node "$S/media-cdn.mjs" upload <slug> <staged-media-dir>` (and verify with `node "$S/media-cdn.mjs" verify <slug>`). This optimizes images/videos, uploads to `https://ui-studio-media.navinhill.com/templates/<slug>/` (with `/cdn-cgi/image` AVIF/WebP transforms), and writes `packages/templates/src/templates/<slug>/media-manifest.json`. Never commit binary media into `packages/templates/assets/` or `apps/studio/public/templates/`.
5. **Theme preset** (identity, optional but expected): add `.agents/skills/hue/examples/<preset-id>/design-model.yaml` using the template's palette (`accent` = primary brand, `highlight` = second pop colour, `secondary` = tinted surface, light + dark), run `node --experimental-strip-types .agents/skills/hue/scripts/hue-to-preset.mjs --sync` then `node --experimental-strip-types packages/theme/scripts/build-preset-data.mjs`, and set `suggestedPreset: "<preset-id>"` on the manifest.
6. **Register** (see `references/ui-studio-integration.md`): `packages/templates/src/catalog.ts` (`TEMPLATE_CATALOG`), package exports, `packages/templates/src/templates.tsx`, root `index.ts`, `packages/foundation/contracts/src/install-flows.ts` (`SITE_TEMPLATES`), showcase page `apps/studio/src/showcase/templates/<slug>.tsx`, and `showcase/modules.ts`. The registry items (`template-<slug>.json` and `harvested-*.json`) are generated automatically by `scripts/build-registry.mjs`.
7. **Verify**:
   - `pnpm --filter @navin_hill/ui-studio-motion test && pnpm --filter @navin_hill/ui-studio-templates test`
   - `pnpm --filter @navin_hill/ui-studio-templates typecheck && pnpm --filter @navin_hill/ui-studio-motion typecheck`
   - `pnpm --filter @navin_hill/studio typecheck`
   - `pnpm build:registry` (expects `motion-library` + `template-<slug>` + `harvested-*` items)
   - Run Studio (`pnpm --filter @navin_hill/studio dev` → `http://127.0.0.1:4330/#/templates/<slug>`) and run the in-repo headless Chrome harness: `node "$S/verify-templates-studio.mjs" <slug> <preset>` (both light and `DARK=1`) plus `node "$S/verify-preset-chip.mjs"`.

## Rules (do not break)

- **Tokens only.** Colour, radius, font and border utilities come from semantic tokens: `bg-background`, `bg-card`, `bg-primary text-primary-foreground` (brand), `bg-highlight text-highlight-foreground` (bold brand pop colour, e.g. lime on blue — `highlight` falls back to the primary brand colour when a preset has none), `bg-secondary text-secondary-foreground` (tinted surface), `text-muted-foreground`, `border-border`, `bg-foreground text-background` (inverse band), `rounded-sm` (control), `rounded-[var(--ui-radius-panel)]`, `rounded-full`, `font-heading`, `font-sans`, `font-mono`. Never use `bg-accent` for a bold brand colour (the theme's `--accent` is the subtle hover tint; Framer colours named Pink/Accent/Cream are *not* Tailwind `accent` — map them to `highlight`); never hex/rgb values, never Framer's raw palette.
- **Palette mapping.** `primary` = the brand's main action colour, `highlight` = the second pop colour (lime frame, pink footer, indigo accent), `secondary` = a mode-aware tinted surface (pale lime in light, dark panel in dark — always pair with `text-secondary-foreground`), `chart-1..5` = the preset's accent palette (in template presets these stay pastel in both modes, so pair `bg-chart-*` with `text-highlight-foreground`, which resolves to dark ink in both modes), `muted` = neutral light grey. Verify the rendered palette with the template's `suggestedPreset` applied — click the preset chip in the template showcase toolbar (it applies the preset through the global Studio theme, the same path as the Theme Workbench) or call `applyPreset(id)` — in **both light and dark** before accepting a port.
- **No raw copy or media in section markup.** Strings come from slots (`<Slot id="…"/>` or `slotString/slotList/slotObject`); images/videos through `<Media id="…"/>` or `media={…}`; links through `<TemplateLink href={…}>`.
- **Motion only through `@navin_hill/ui-studio-motion/react`.** No hand-written keyframes in templates. Reveal in-view content with `Reveal` / `Stagger` / `StaggerItem` / `TextReveal`; tickers with `Marquee`; rings with `CircularText`; numbers with `Counter`. Every recipe already honours `prefers-reduced-motion`.
- **Navigation is data.** `content.nav` (mirrors manifest `nav`) drives the nav drawer and footer; `TemplateLink` handles external links, `mailto:`/`tel:`/`#` and optional host routing.
- **One concern per file.** `manifest.ts` (identity), `content.ts` (replaceable content), `chrome.tsx` (frame), `<page>.tsx` (sections), `index.tsx` (provider + routing).
- **Do not copy Framer HTML/CSS.** The oracle is a reference; the template is hand-written React. 3 breakpoint frames become responsive Tailwind (`sm:` / `lg:`), absolute-pixel layouts become stacks/grids where possible.
- **Embed-safe chrome.** Templates render inside Studio's `.studio-workspace-main` scroller. Use `sticky top-0` (or in-flow) headers — never `position: fixed` for template chrome, which escapes the demo card and covers Studio's title/toolbar. When the host supplies `onNavigate`, the host owns scroll restoration; only scroll the page on in-template (uncontrolled) navigation.
- **Forms** render real labelled inputs with the original field names/types; `onSubmit` is prevented (static template).
- **Static only.** No network fetches at runtime except replaceable media and external links; no Framer runtime code.

## Acceptance checklist

- [ ] Oracle verified: `verify-report.json` totals show `ccErr 0`, `pageErrors 0`, `brokenImgs 0`, `live == cc`.
- [ ] Manifest validates (`templateManifestSchema`), declares `provenance.originalOwner` + `provenance.notice`, `assetBase === `${TEMPLATE_CDN_BASE}/<slug>``, and `content.nav` equals `manifest.nav`.
- [ ] Every `MediaRef.src` resolves to an uploaded R2 object recorded in `packages/templates/src/templates/<slug>/media-manifest.json` (`media-cdn.mjs verify <slug>` passes with 200 OK + AVIF transform; test enforces manifest coverage).
- [ ] `validateTemplate(manifest, content, { hasAsset })` returns no errors.
- [ ] No hex colours, no hardcoded copy/media in section JSX, no local keyframes.
- [ ] Studio page `#/templates/<slug>` renders every page tab with a clean console, light and dark themes, desktop and narrow widths.
- [ ] Registry includes `template-<slug>` and `motion-library`; `README.md` for the package lists the new template.

## Worked examples

| Template | Source | Notable patterns |
|---|---|---|
| `padel-club` | 26 routes → 12 pages | CMS coach + event detail pages, legal docs with empty fallback, circular-text badge, marquee tickers |
| `morrow` | 36 routes → 15 pages | five CMS collections (services, cases, posts, roles), pricing switch, insights filters, application + contact forms |
| `hive` | 6 routes → 6 pages | pinned scroll story, interactive briefs slider, tabbed legal documents by anchor, contact form |
| `morph` | 10 routes → 7 pages | sticky project cycler, pixel wipe page transition, grain overlay, parallax glass shapes, sticker pile |
| `relay` | 2 routes → 2 pages | one-page anchors, keyboard-operable Board/List/Timeline workspace preview, accessible FAQ, pastel `secondary`/`chart-*`/`highlight` palette |

Each example lives in `examples/<slug>/` (`rebuild-report.json`, `verify-report.json`, `motion-audit.json`, `motion-audit.md`).

## Gotchas

Read `references/framer-tree-format.md` before debugging converter output; `references/motion-catalogue.md` for recipe mapping; `references/template-spec.md` for the slot model; `references/ui-studio-integration.md` for every registration point.