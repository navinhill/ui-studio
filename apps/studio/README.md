# Studio integration app

The catalog showcase and the parametric theme workbench. Local-only, not published.

## Run

From the repository root:

```sh
pnpm dev
# or: pnpm --filter @navin_hill/studio dev
# or double-click Start Studio.cmd in the repository root on Windows
```

Open http://127.0.0.1:4330. `node scripts/build-catalog.mjs` runs automatically before
`dev`, `build` and `typecheck` and regenerates the catalog, lazy module map and fonts.

## Navigation

The shell is themeable and has its own layout options (Workbench → Shell → Layout):

- **Groups** (collapsed by default in the sidebar): Components (67), Charts (70 + All
  Charts), Blocks (0 entries, section below Charts), Apps (15; renamed from Shells), Icons (4).
- **Routes**: `#/<group>/<name>`, for example `#/components/button`, `#/apps/moodboard`, `#/icons/phosphor`.
- **Header**: borderless ghost icon buttons on the right — light/dark toggle first, then the
  workbench (Sliders) icon. While the workbench is open those two icons move into the
  workbench header in the same order (the sliders icon closes it) and the page/rail
  hides them. In side navigation there is no header row: the icons float over the page
  top-right; in Top Rail they sit at the right end of the top rail. Sidebar collapse lives in the catalog toolbar. When collapse is set to
  Hidden, the sidebar and its icons disappear while a left header brand rail keeps the
  brand and Open-sidebar toggle at the exact same left-side position.
- **Layout modes** (Shell → Layout): Side Rail / Top Rail; collapsed rail Icons / Hidden;
  Overlay surface Dialogue / Sheet; Sheet layout Float Over / Shift Content; Seamed /
  Floating per region (Sidebar, Workbench, Content); and Resizing switches for Sidebar,
  Footer and Panels. The sidebar seam is a drag handle when enabled; the workbench
  separator is shown only when Panels is on, and its highlight bar is inset to the
  floating workbench card when it floats. There is no header drag bar or Header region.
  **Top Rail** is the header: brand + group popover menus + actions, with no secondary
  header bar; each group opens a popover list of its items.
- **Header**: side navigation has no traditional header row — the page scroller starts at
  the top, content shifts up naturally, and the two ghost action icons float over the
  page top-right. Top Rail is the header when navigation moves there.
- **Scrollbars**: hidden by default. Shell scroll regions reserve a stable native gutter;
  showing/hiding only repaints the thumb. The page scroller's content column stretches
  across the gutter so content stays centered, floating gutters stay even and nothing shifts.

Component pages show mounted non-RTL demos as **Preview / Code** blocks. Every block
has an icon-only copy button in the top-right corner of both the preview and code views;
in column grids (All Charts) opening Code keeps the block height and scrolls the code
inside. Blocked demos stay in catalog metadata only (not developer-facing copy on the
page). Data Table, Date Picker and Typography are documented compositions over the
primitives and are catalogued like any other component. Demos mount lazily as they
approach the viewport (640px ahead), cache modules and source text, and load code only
on demand, so long pages such as All Charts stay responsive; `walk` sweeps the scroll
region to verify every demo.
Icon pages (Phosphor, Tabler, Iconoir, Planning Kit) have live color swatches plus
current-value Size and Weight/Stroke popover selectors (no chevron; the listbox opens
centered directly below the trigger). See `docs/catalog.md` for exact counts and known gaps.

## App showcase

The 15 wedding-planning apps (catalog group **Apps**) are built from catalog primitives
(Button, Badge, Card/ShellCard, Avatar, Progress, Separator, Checkbox, Input, Table,
Resizable, Phosphor glyphs) via `src/showcase/shells/parts.tsx` and follow the active
theme and mode. Each app page has an **App configuration** panel: Header
(Full/Minimal/Hidden where supported), Navigation (Full/Compact/Hidden where a rail
exists), Surface (Flat/Elevated), Density (Comfortable/Compact) and per-section
toggles declared in `src/showcase/shells/shell-config.tsx`. Config persists per
app in `localStorage["ui-studio-shell-config-v1"]`; Reset restores defaults.

## Theme workbench

Open the workbench with the Sliders icon in the header. It docks right (fixed) and
drag-resizes (260–720px) when Layout → Resizing → Panels is on, with a zero-width
separator so there is no gap against the main content. Below the header sits a 70/30
row: **Themes** (grouped Custom/Default + Atelier/TweakCN/DaisyUI; muted group headings
once, plain titles, live hover/wheel preview, click commits, Escape restores) and
**Styles** (8 styles / Custom). Neither selector shows chevrons. Then the nav tabs and
sections (no chevrons; open sections show a small muted Reset row under the header; no
helper copy):

- **Theme** — Accent, Secondary, Status Colors, Graphs 1–5, Background (CSS patterns + 4
  WebGL shaders incl. image → dither upload), Surfaces, Controls, Text & Fills, and
  **Accessibility at the bottom**. Every color option uses the in-style OKLCH
  **ColorPicker**: 2D lightness/chroma pad, vertical hue and opacity bars, swatch and one
  readout whose type column has up/down chevrons above/below the format label to cycle
  HEX / RGBA / HSLA / HSV / CMYK, with editable HEX and a ghost copy icon for the shown
  format. Accessibility has an **Automatic font color** switch (on by default) that flips
  ink dark/light when Background or a Surface color changes, plus the live WCAG AA audit
  and Fix Contrast.
- **Type** — Role Profiles (UI Text, Display, Labels, Data Text; 43 locally bundled
  families; size/weight/tracking/leading adjust; **Auto font pairing** toggle),
  Global Scale with live preview.
- **Shell** — Layout (navigation, collapse, overlays, Surface Treatment,
  Resizing: Sidebar / Footer / Panels), Geometry, Rendering (Surface Solidity,
  Density / Spacing, Scrollbars: Show scrollbars switch default off + size slider),
  Dividers, Shadows, Radius System (Shell / Panel / Control 0–48px; Pill 0–999px default
  999px with the full semantic mapping and vendor bridge).
- **Prefs** — status line, Theme Name, Save, Revert, Sync light & dark, and export sections:
  Token Snapshot JSON and Resolved Styles CSS (OKLCH / HSL / RGB / HEX) in code blocks
  with in-block ghost copy icons, and Palette Swatches in a compact auto-fill grid
  (2–3–4–5 equal columns as width allows, full-width color chip per card, copy icon at
  each swatch header end). Saved Themes is removed.

The Default theme carries Rosewood Manor's colors (light + dark); Rosewood Manor stays
its own preset. The Prefs status line reads `Saved/Unsaved · mode · A11y passed/total`.
Accessibility is built in: filled-surface ink is chosen by WCAG contrast, default themes
pass all 11 checks in both modes, Fix Contrast repairs failing sources along a stable
path, and CSS honours `prefers-reduced-motion`. With **Auto font pairing** on (default),
a colour edit re-detects the curated pairing for the palette's accent hue/chroma and
switches the four role fonts; presets and styles always bring their own fonts, and
turning the switch off keeps manual fonts.

Light/dark sync is on by default. Save stores named themes in local storage; Revert and
section resets restore the saved draft. Every option and its source field is listed in
`docs/configuration.md`; the confirmed radius mapping/bridge is in
`docs/radius-system.md`; the engine contract is `packages/theme/MAPPING.md`.

Engine summary: 100 presets (35 Atelier, 38 TweakCN, 27 DaisyUI), 8 style profiles,
43 font families (47 verified local assets), shadcn semantic colors, five chart colors,
independent control layer, surface stack, dividers, full shadow scale, semantic radii,
geometry, density, hidden-by-default scrollbar visibility/size, typography roles/scales +
auto pairing, automatic font ink + accessibility audit/fixer, resizing
switches and shell layout settings.

## Catalog pipeline

- `scripts/build-catalog.mjs` walks `vendor/shadcn`: 64 Base UI primitives + 3 documented
  compositions = 67 components, 70 chart examples + All Charts, 601 unique demos
  (509 mountable incl. RTL, 92 listed blockers), lazy imports for mountable non-RTL demos.
- `src/showcase/modules.ts` caches loaded demo components and source text per session;
  `DemoBlock` mounts near the viewport and fetches source only when Code is opened.
- `scripts/vendor-imports.mjs` resolves the same aliases as `vite.config.ts` to decide
  mountability, so blockers are reported rather than silently dropped.
- Curated groups live in `src/showcase/curated-groups.json`, `src/showcase/shells/` and
  `src/showcase/icons/`. Upstream blocks and other bases are in `vendor/` but not yet
  catalogued (see `docs/catalog.md`).

## Verify

Dev server on http://127.0.0.1:4330 for browser checks:

```sh
pnpm --filter @navin_hill/studio test:e2e     # validate-library + 15 workbench checks
pnpm --filter @navin_hill/studio walk         # full showcase walk
# or targeted: $env:WALK_FILTER='data-table,moodboard'; pnpm --filter @navin_hill/studio walk
```

Unit and static checks:

```sh
pnpm --filter @navin_hill/ui-studio-theme test
pnpm --filter @navin_hill/studio test:library
pnpm --filter @navin_hill/studio typecheck
pnpm --filter @navin_hill/studio build
```

For a production walk, run `pnpm --filter @navin_hill/studio preview -- --port 4331 --host 127.0.0.1`
and set `STUDIO_URL=http://127.0.0.1:4331` before `walk`.

Current expectations:

- `validate-library`: `PASS 100 presets, 8 styles, 43 font families, 47 verified font assets`
  and `PASS catalog: 67 components, 70 charts, 601 demos (509 mountable, 92 listed blockers);
  all 499 documented previews catalogued`.
- `verify-workbench.mjs`: 15/15 pass (Rosewood default + ghost copy icons + collapsed
  sidebar groups, 70/30 grouped theme picker with live hover/wheel preview, color-picker
  chevron readout, controls/surfaces, shell geometry + edge resizes, hidden-by-default
  scrollbars with no shift/seam gap, radius bridge + 999px pill, Prefs without Saved
  Themes + in-block export copy icons + responsive compact swatch cards, reload persistence,
  Layout resizing/sticky/floating outer gutters with flush header seams and Shell radius, icon-rail centering, hidden-sidebar
  fixed toggle, Accessibility at bottom + Automatic font color + audit + font pairing,
  Apps rename + configurator, icon popover selectors, grid code height lock, zero
  console/page/request/HTTP errors).
- `walk-showcase.mjs`: 157/157 routes, 598 expected demos, 0 failures, 0 console/network
  errors. It warms every route, then checks one `main h1` matching the item title, document
  title, one ready + visible preview per expected demo, no error demos, zero errors.

Artifacts (gitignored):

- `apps/studio/artifacts/workbench/`
- `apps/studio/artifacts/showcase-walk/report.json` and `screenshots/`
- `apps/studio/artifacts/shader-verify/`, `layout-verify/`, `shell-rework/`

This reset work remains local-only and unpublished.
