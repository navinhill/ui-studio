# Studio App (`@navin_hill/studio`)

The 4-layer UI showcase, live OKLCH Theme Workbench, Unified Spatial Visual Builder, Backgrounds Builder, and 144-item Open-Code Registry generator. Local workspace app, not published to npm.

## Run

From the repository root:

```sh
pnpm dev
# or: pnpm --filter @navin_hill/studio dev
# or double-click Start Studio.cmd on Windows
```

Open `http://127.0.0.1:4330`. `node scripts/build-catalog.mjs` runs automatically before
`dev`, `build`, and `typecheck` and regenerates the catalog, lazy module map, and `fonts.css`.

## Navigation & Showcase

The Studio shell is fully themeable and exposes its own layout options (Workbench → Shell → Layout):

- **Groups**:
  - **Components (Layer 1)** — 67 Base UI components/compositions (incl. Data Table, Date Picker, Typography) + 9 MIT Studio Primitives (`Pro Data Table`, `Media & Uploader`, `Code Editor`, `File Tree`, `Terminal Surface`, `AI Chat Primitives`, `Node Workflow Canvas`, `Network Graph`, `Rich Text Editor`)
  - **Charts** — All Charts overview + 70 shadcn Recharts examples + EvilCharts (9 Recharts + 9 ECharts) + TanStack Charts (5 D3-grammar charts)
  - **Forms & Hooks** — 5 production React Hook Form + Zod v4 pages and 5 reusable hooks
  - **Blocks (Layer 2)** — 9 composed product, data, AI, canvas, Kanban, auth, and marketing blocks
  - **Shells (Layer 3)** — 7 pure content-agnostic structural shells (`Sidebar`, `Inset Floating`, `Dual-Rail`, `Top Navigation`, `Hybrid`, `Workstation Split`, `Minimal Focus`)
  - **Apps (Layer 4)** — 23 complete apps (8 generic SaaS/IDE/Mail/Messages/Kanban/Invoice/CRM/Finance/Graph apps + 15 wedding-planning apps with per-app configurators)
  - **Builder** — **Visual Builder** (`#/builders/studio`, unified spatial canvas for multi-screen apps, 12-col Bento grids, docked chrome, overlays, triggers, Bezier flows, live MCP previews, and 5 export targets) and **Backgrounds** (`#/builders/backgrounds`, layered WebGL shader/gradient/pattern/atmospheric studio with one-click theme sync)
  - **Icons** — 4 curated galleries (Phosphor, Tabler, Iconoir, Planning Kit) with live color swatches and popover Size / Weight / Stroke selectors
- **Routes**: `#/<group>/<name>`, e.g. `#/components/button`, `#/charts/evilcharts-echarts`, `#/blocks/ai-chat-workspace`, `#/shells/workstation-split-shell`, `#/apps/ide-workbench-app`, `#/builders/studio`, `#/builders/backgrounds`, `#/icons/phosphor`.
- **Demo loading**: `DemoBlock` mounts demos lazily within 640px of the workspace scroller, caches modules and source text for the session, and fetches `?raw` source only when **Code** opens or Copy is pressed. Every block carries an icon-only ghost copy button in both Preview and Code views.

## App Showcase Configurator

Every app page under **Apps** (`#/apps/<name>`) follows the active theme, mode, and auto-detected fonts, and renders a live **App configuration** panel driven by `SHELL_DEFINITIONS` (`src/showcase/shells/shell-config.tsx`): Header (Full / Minimal / Hidden), Navigation (Full / Compact / Hidden), Surface (Flat / Elevated), Density (Comfortable / Compact), and per-section toggles persisted per app in `localStorage["ui-studio-shell-config-v1"]`.

## Theme Workbench

Open the workbench with the Palette icon. It docks right and drag-resizes (260–720px) with a zero-width edge separator. Below the header sits a 70/30 row: **Themes** (grouped across `navin_hill`, `Templates`, `Brands`, `Atelier`, `TweakCN`, `DaisyUI` with live hover/wheel preview) and **Styles** (8 profiles / Custom), followed by four tabs:

- **Theme** — Accent, Secondary, Status Colors, Graphs 1–5, Background (4 CSS patterns + 6 WebGL shaders — Dither, Image Dither, Mesh Gradient, Grain Gradient, Silk Warp, Soft Rays — with unified 1/2/3-color mix, angle, X/Y offset, and scale), Surfaces, and Controls. Every color option uses the in-style OKLCH `ColorPicker` (2D lightness/chroma pad, vertical hue/opacity bars, swatch, chevron format cycler for HEX/RGBA/HSLA/HSV/CMYK, and ghost copy icon).
- **Type** — Role Profiles (UI Text, Display, Labels, Data Text across all **261 font families**; per-role size/weight/tracking/leading adjust; **Auto font pairing** toggle), Global Scale with live preview, **Text & Fills** (Ink, Shade, Muted/Hover Fill, Muted Text Strength), and **Accessibility** at the bottom (**Automatic font color** switch + live WCAG AA audit + one-click `Fix Contrast`).
- **Shell** — Layout (Navigation Side Rail / Top Rail, Collapsed rail Icons / Hidden, Overlay surface Dialogue / Sheet, Sheet layout Float Over / Shift Content, Sidebar Nav tabs / Sidebar search, Surface Treatment Seamed / Floating per region, Resizing Sidebar / Footer / Panels), Header & Footer, Builder, Navigation, Geometry, Rendering (Surface Solidity, Density / Spacing, hidden-by-default Scrollbars with stable zero-shift gutters), Dividers, Shadows, and 4-tier Radius System (Shell / Panel / Control 0–48px; Pill 0–999px default 999px).
- **Prefs** — Status line (`Saved/Unsaved · mode · A11y passed/total`), Theme Name + Save, Revert, Sync light & dark, Token Snapshot JSON, Resolved Styles CSS (OKLCH / HSL / RGB / HEX), and responsive Palette Swatches.

Default theme: **Navin Teal** palette with calibrated typography (`vercetti`, `andada-ht`, `instrument-sans`, `necto-mono`), floating regions, hidden scrollbars with zero-shift stable gutters, and WCAG AA pass across all contrast checks in both modes.

## Engine Summary

**113 presets** (3 `navin_hill`, 5 `Templates`, 5 `Brands`, 35 `Atelier`, 38 `TweakCN`, 27 `DaisyUI`), **8 style profiles**, **261 font families** (47 bundled + 457 self-hosted assets), **10 background engines** (4 CSS + 6 WebGL shaders with 1/2/3-color mix), semantic OKLCH colors, 5 chart tones, independent controls & surfaces, dividers, full shadow scale, 4-tier semantic radii, geometry, density, scrollbars, auto font pairing, automatic font ink + WCAG AA audit/fixer, and shell/builder chrome settings.

## Catalog & Registry Pipeline

- `scripts/build-catalog.mjs` walks `vendor/shadcn`: 64 Base UI primitives + 3 documented compositions = 67 components, 70 chart examples + All Charts, 601 unique demos (524 mountable, 77 listed blockers), lazy imports, and generated `src/styles/fonts.css`.
- `pnpm build:registry` (from root) compiles `@navin_hill/ui-studio-theme` and writes **154 framework-agnostic JSON payloads** across 16 categories under `apps/studio/public/r/` (templates are auto-discovered from `packages/templates/src/templates/*` as `template-<slug>`).
- Curated groups live in `src/showcase/curated-groups.json`, `src/showcase/{forms,blocks,app-shells,apps,shells,icons,templates,ascii}/`, and `src/builder/`.

## Verify

Static & unit checks:

```sh
pnpm --filter @navin_hill/ui-studio-theme test     # 26/26 unit tests
pnpm --filter @navin_hill/ui-studio-motion test    # 7/7 unit tests
pnpm --filter @navin_hill/ui-studio-templates test # 29/29 unit tests
pnpm --filter @navin_hill/ui-studio-builder test   # 8/8 unit tests
pnpm --filter @navin_hill/ui-studio-mcp test       # 5/5 unit tests
pnpm --filter @navin_hill/studio test:library      # 113 presets, 8 styles, 261 fonts, catalog integrity
pnpm typecheck
pnpm --filter @navin_hill/studio build
```

Browser checks (with `pnpm dev` running on `http://127.0.0.1:4330`):

```sh
pnpm --filter @navin_hill/studio test:e2e         # validate-library + 15 workbench checks
pnpm --filter @navin_hill/studio walk             # full showcase walk
# Targeted walk: $env:WALK_FILTER='data-table,moodboard'; pnpm --filter @navin_hill/studio walk
```

For a production walk, run `pnpm --filter @navin_hill/studio preview -- --port 4331 --host 127.0.0.1` and set `STUDIO_URL=http://127.0.0.1:4331` before `walk`.

Artifacts (gitignored): `apps/studio/artifacts/{workbench,showcase-walk,shader-verify,layout-verify,shell-rework}/`.
