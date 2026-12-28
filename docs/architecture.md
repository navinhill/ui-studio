# Architecture

ui-studio is a **framework-agnostic OKLCH theme engine + 4-layer upstream & MIT UI catalog + spatial Visual & Backgrounds Builders + AI-native MCP server** that
together form a complete platform for extracting brand systems, theming, visually composing, and exporting production apps and sites. This document
records the rules that keep the foundation clean, agnostic, and durable.

## Principles

1. **Upstream single source.** UI primitives come from the verbatim MIT copy of
   shadcn/ui and Base UI under `vendor/`. Vendor files are never hand-edited.
   Any adaptation lives outside `vendor/` (aliases, studio-side replacements,
   catalog generation).
2. **One parametric model.** `ThemeParams` (`packages/theme/src/schema.ts`) is the
   only editable theme model. No editor writes semantic CSS variables directly;
   variables are always derived by the resolver.
3. **Single source per concern.** Ranges, fonts, presets, catalog data and font
   imports are each generated or owned in exactly one place (see table below).
4. **Clean room.** The reset is written fresh. The legacy 0.1.6 customizer, its
   theme store and its 8 style sheets are not reused. The published
   `packages/ui` and `packages/shell` stay as they are.
5. **Additive extensibility.** New shell layouts, shell styles, presets, fonts,
   icon sets or catalog groups should be additions to the model, not forks of it.
6. **Honest catalog.** Every upstream doc preview is either mounted or listed with
   the exact blocker. Nothing is dropped silently (enforced by `validate-library`).

## Layers

```text
vendor/{shadcn,evilcharts,base-ui} (verbatim MIT copies)
        │  resolved by Vite aliases (apps/studio/vite.config.ts)
        ▼
packages/theme   ──►  schema.ts → defaults.ts → presets (125) / styles (8) / fonts (261) → resolve.ts → themeCss() + standalone CSS
        ▲             synced with .agents/skills/hue/examples/ via hue-to-preset.mjs --sync
        │
packages/builder ──►  StudioDocument v1, Zod/graph validators, layout/Bento/overlay/flow/history ops, 32 blocks, 8 presets, 5 exporters
packages/ascii   ──►  246 animated ASCII pieces, 200×100 Scene Studio, browser /make/ SVG/image synthesizer, 57 swatch maps, Banner, OKLCH theme-bridge
packages/motion  ──►  motion tokens, 20 recipes (reveals, stagger, text split, marquee, counter, parallax, float, grain, pixel wipe, handwriting, image curtain, hover lift), zero-JS CSS emitter, 15 React components
packages/templates ──►  manifest + replaceable slot content + media store, runtime primitives, pure routing, 17 site templates + 8 harvested components (media on Cloudflare R2 CDN)
        ▲
        ├── packages/mcp  ──►  15 MCP tools (catalog, themes, templates, 34,201 icons across 13 libs, ASCII pieces, live Studio builds, export) + Sentry/PostHog
        └── apps/studio   ──►  4-layer showcase + dedicated ASCII section + Theme Workbench + 3 Builders (Visual, Backgrounds, ASCII Studio) + 174-item /r/ registry
```

### Single sources of truth

| Concern | Owner | Generated / consumed |
| --- | --- | --- |
| Editable theme model | `packages/theme/src/schema.ts` | imported by studio, builder, MCP, and theme engine |
| Defaults + control derivation | `packages/theme/src/defaults.ts` (+ `src/default-overrides.json`) | `createDefaultTheme()` (`navin_hill` Navin Teal + dev source overrides), `deriveControls()`, `deriveGraphs()` |
| Slider bounds, steps, units | `packages/theme/src/control-map.ts` | workbench sliders + `validateThemeRanges()` |
| Presets (125 across 6 groups) | `packages/theme/scripts/build-preset-data.mjs` (`sources/hue-presets.json` + Atelier/TweakCN/DaisyUI + `sources/preset-overrides.json`) → `src/preset-data.json` | `THEME_PRESETS`, `THEME_PRESET_GROUPS`; Hue models sync via `.agents/skills/hue/scripts/hue-to-preset.mjs --sync`; live dev edits write back via `studio-bridge-plugin.mjs` |
| Style profiles (8) | `packages/theme/src/styles.ts` | `THEME_STYLES`, `applyStyle()` |
| Font registry (261 families) | `packages/theme/src/typography.ts` + `self-hosted-fonts.json` | `FONT_OPTIONS` (47 bundled + 457 self-hosted assets); `build-catalog.mjs` generates `apps/studio/src/styles/fonts.css` |
| CSS resolution | `packages/theme/src/resolve.ts` | `resolveTheme()`, `themeCss()`, `applyTheme()`, and standalone `dist/{default-theme,tokens,shell}.css` |
| Accessibility + contrast | `packages/theme/src/accessibility.ts` | `contrastRatio()`, `pickInk()`, `auditMode()`, `fixContrast()`, `autoInkColor()` |
| Color formats + readouts | `packages/theme/src/color.ts` | `parseColor()`, `cssColor()`, `formatTone()`, `toneRgb()`, `toneFormats()` (HEX/RGBA/HSLA/HSV/CMYK) |
| Background engines & color mix | `apps/studio/src/styles/ShaderBackground.tsx` + `workbench/BackgroundColorMix.tsx` | 4 CSS patterns + 6 WebGL shaders (`dithering`, `image-dithering`, `mesh-gradient`, `grain-gradient`, `warp`, `god-rays`) with 1/2/3-color mix, angle, X/Y offset, and scale |
| Workbench editors | `apps/studio/src/workbench/` | `Workbench` (header, 70/30 Themes/Styles row, tabs), `ThemePicker` (grouped, live preview), `ThemeTab`, `TypeTab`, `ShellTab`, `PrefsTab` + `ExportTab`, `ColorPicker`, `BackgroundColorMix`, `controls` |
| Palette font pairing | `packages/theme/src/font-pairing.ts` | `detectFontPairing()` used by `App.updateTheme` when colours change with auto pairing on |
| Visual, Backgrounds & ASCII Builders | `packages/builder/src/`, `packages/ascii/src/`, `apps/studio/src/builder/` (`BuilderWorkspace.tsx`, `BackgroundsBuilder.tsx`, `AsciiBuilder.tsx`) | `StudioDocument` v1 (free 1–24 cols, explicit `colStart`/`rowStart`), `@dnd-kit/core` 2D cell projection, 32 blocks (including `ascii-surface`), 8 presets, 7 shell variants, Bezier flows, share links, 5 exporters, plus layered WebGL Backgrounds Studio and ASCII Studio |
| MCP server & icon/ASCII index | `packages/mcp/src/` | 15 MCP tools, 34,201-icon search across 13 libraries, ASCII search (`search_ascii`), template tools (`list_templates`, `get_template`), live Studio build sync (`store.ts`) |
| Motion library (20 recipes, 15 components) | `packages/motion/src/{catalog,css,react}.ts(x)` | `@navin_hill/ui-studio-motion` pure entry (tokens, recipes, zero-JS CSS emitter) + `./react` (Reveal, Stagger, TextReveal, Marquee, CircularText, Counter, ScrollProgress, Parallax, Float, Grain, PixelWipe); consumed by templates, builder `MOTION_PRESET_RECIPES` and the Studio showcase |
| Site templates (17 + 8 harvested) | `packages/templates/src/` (`schema.ts`, `slots.ts`, `react.tsx`, `templates/<slug>/{manifest,content,routes,index}.ts(x)`) + Cloudflare R2 CDN `https://ui-studio-media.navinhill.com/templates/<slug>/` | `@navin_hill/ui-studio-templates` pure entry + `./react` + per-template subpaths; Studio showcase `showcase/templates/` (shared `TemplateDemoChrome` with a one-click suggested-preset chip); registry `template-<slug>` items auto-discovered by `scripts/build-registry.mjs` |
| Open-Code Registry (174 items) | `scripts/build-registry.mjs` | `apps/studio/public/r/{index,<name>}.json` across 17 categories (including `ascii`, `templates`, `harvested`) |
| Observability | `apps/studio/src/observability/` + `packages/mcp/src/observability.ts` | Cross-linked Sentry + PostHog configured from workspace-root `.env` (`docs/observability.md`) |
| Shell showcase config | `apps/studio/src/showcase/shells/shell-config.tsx` | `SHELL_DEFINITIONS`, `ShellConfigContext`, per-app persistence (`ui-studio-shell-config-v1`) |
| Catalog | `apps/studio/scripts/build-catalog.mjs` | `src/catalog/generated.json`, `src/showcase/generated-modules.ts`, `src/styles/fonts.css` |
| Curated showcase groups | `apps/studio/src/showcase/curated-groups.json` + `src/showcase/{forms,blocks,app-shells,apps,shells,icons}/` | merged after upstream catalog groups in `showcase/modules.ts` |
| Shell layout & chrome options | `ShellSettings` in `schema.ts` + `App.tsx` + `studio.css` (canon matrix: [styling-states.md](./styling-states.md)) | data attributes and CSS vars on `.studio-shell` and `<html>`, zero-shift scrollbars, uniform `1×` gutters, cohesive Builder framing, exported in standalone `shell.css` |
| Vendor import walking | `apps/studio/scripts/vendor-imports.mjs` | used by catalog builder, manifest builder, and `validate-library` |

### The theme flow

1. The workbench edits `ThemeParams` in `App.tsx` state (`updateTheme` also clears
   `library.preset/style` provenance because the theme is now hand-edited).
2. `applyTheme(theme)` writes `themeCss(theme)` into `<style id="ui-studio-theme">`:
   a `:root` block for light and a `.dark` block for dark. Both modes are always
   present; the `dark` class switches between them.
3. Studio tokens bridge into Tailwind/shadcn in `src/styles/index.css`.
4. Shell geometry tokens (sidebar width, toolbar height, content measure, density,
   scrollbar size, radii, typography) are emitted alongside colors. Filled-surface
   ink pairs are chosen by WCAG contrast (`pickInk`) rather than a fixed lightness
   threshold, and the workbench audits every emitted text/fill pair live.
5. Workspace state (named themes, active theme, mode, mode sync, sidebar collapsed)
   persists in `localStorage`. The workbench docks right; the old placement key is no
   longer read.

### Demo runtime

`DemoBlock` mounts a demo only once it is within 640px of the workspace scroller
(IntersectionObserver rooted on `.studio-workspace-main`); until then it is a light
placeholder. Viewport-framed demos such as Sidebar (`data-preview-frame="viewport"`)
are isolated inside a bounded preview frame (`transform: translateZ(0)`, `contain: layout paint`,
scoped `100%` sidebar heights in `studio.css`) so fixed-positioned sidebars never escape
onto the full Studio app page. `showcase/modules.ts` caches resolved components and source text for the
session, source text loads only when **Code** is opened (or the in-block copy button is
clicked), and `App` preloads the current page's demo modules while idle. Every demo
block has an icon-only copy button in the top-right corner of both the preview and code
views. In column grids (All Charts), opening Code locks the block to its preview height
and the code scrolls inside the block. The walker sweeps each route's scroll region
before asserting so every demo still mounts during verification. This keeps the
70-chart "All Charts" page instant on first paint and on revisits.

### Shell layout runtime

Layout choices (`navPlacement`, `siderailCollapse`, `overlayMode`, `sheetLayout`,
per-region `surfaces`) are part of `ThemeParams.shell` and are included in JSON
export. They are applied as `data-*` attributes on both `.studio-shell` and
`<html>`, styled by `apps/studio/src/styles/studio.css`.

They are **not** emitted by `themeCss()` yet; the shell runtime CSS currently lives
only in the studio app. Packaging the shell runtime for generated apps is a
roadmap item (see [roadmap.md](./roadmap.md)).

## Vendor boundary

- `vendor/shadcn`, `vendor/evilcharts`, and `vendor/base-ui` are copied whole and kept verbatim.
  Upstream commits, licenses and copy dates are recorded in `src/catalog/generated.json`
  and each vendor folder's `UPSTREAM.md`.
- `pnpm-workspace.yaml` explicitly lists `vendor/shadcn` and `vendor/evilcharts`
  rather than a `vendor/*` wildcard so only manifest-backed vendor copies participate
  in the workspace; other reference clones placed under `vendor/` (such as
  `vendor/base-ui` or a local `vendor/daisyui` checkout) stay out of `pnpm-lock.yaml`.
- `apps/studio/vite.config.ts` maps upstream import aliases
  (`@/styles/<style>/ui/*`, `@/registry/*`, `@/components/ui/*`, `@/lib/utils`,
  `@vendor-shadcn/*`) onto the copy. All style names resolve to the authored Base UI
  source.
- `apps/studio/src/vendor/` holds studio-side, client-safe replacements for the few
  vendored files the showcase mounts in the browser (for example `input-otp`,
  `sidebar-rsc`, one chart file, `icon-placeholder`). They are applied by alias,
  never by editing vendor.
- `scripts/vendor-imports.mjs` walks imports the same way the aliases resolve, so
  the catalog can tell which demos are mountable inside the app and which are not.
- Blocked demos stay in the catalog metadata with their exact blockers (counted by
  `validate-library` and `walk-showcase`); component pages show only mounted demos so no
  developer-facing "not mounted" copy appears in the UI.

## Extending the foundation

| To add… | Do this |
| --- | --- |
| A component or demo | Copy upstream verbatim, rerun `node scripts/build-catalog.mjs` (the catalog picks up `ui/*.tsx`, documented compositions and `examples/base/*.tsx`). |
| A preset | Extend the conversion pipeline in `packages/theme/scripts/build-preset-data.mjs`, regenerate `preset-data.json`, run theme tests and `validate-library`. |
| A style profile | Add it to `THEME_STYLES` in `packages/theme/src/styles.ts`; it reuses the same schema. |
| A font | Add it to `FONT_OPTIONS` in `packages/theme/src/typography.ts` with local asset files; `build-catalog.mjs` regenerates `fonts.css`; `validate-library` checks every asset. |
| A shell layout option | Add the union + constant in `schema.ts`, default in `defaults.ts`, hydrate in `workbench/storage.ts`, control in `ShellTab.tsx`, data attribute in `App.tsx`, and CSS in `studio.css`. Export it from `packages/theme/src/index.ts`. |
| A curated shell | Build it from the catalog primitives via `src/showcase/shells/parts.tsx` (Badge, Button, Card/ShellCard, Avatar, Progress, Separator, Checkbox, FilterChip, TopBar, SideNav), wrap gated regions in `<ShellSection id="…">`, declare header/nav/sections in `SHELL_DEFINITIONS` (`shell-config.tsx`), register it in `shells/index.tsx` and `curated-groups.json`, rerun `build-catalog.mjs` and walk it. |
| An icon | Add a per-icon import to the matching list in `src/showcase/icons/` (no barrel imports). |
| A docs page | Add a markdown file under `docs/` and link it from `docs/README.md`. |
| A radius consumer | Follow [radius-system.md](./radius-system.md): shell = outer frame/floating regions, panel = panels/cards, control = interactive controls only, pill = fully rounded. |

## Current scope boundaries

- **Local-first persistence:** Workspace themes, builder projects, and shell configs persist locally (`localStorage` + local build files for MCP sync) with shareable URL encoding (`createShareLink`), rather than requiring cloud accounts or hosted databases.
- **One theme model:** No second theme model or legacy customizer revival; W3C DTCG export remains optional future work.
- **Legacy preservation:** `packages/ui` and `packages/shell` (v0.1.6) remain untouched until an intentional `v1.0.0` major consolidation.
