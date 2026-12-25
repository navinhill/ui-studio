# Session Handoff — Builder Chrome Unification, Working Backdrops, Horizontal Color Picker & Control Polish (12-24-26)

- **Date:** December 24, 2026
- **Branch:** `main`
- **Commits:**
  1. [`2a89ec30ca3c9609a531d3dc635602ed7f01475c`](https://github.com/navinhill/ui-studio/commit/2a89ec30ca3c9609a531d3dc635602ed7f01475c) (`2a89ec3`) — `feat(studio,builder): unified builder header with canvas-only centering, 50/50 panel tabs, hover sidebar collapse, centered rail logo, working tile/grid backdrops, and UI copy cleanup`
  2. [`1028d624b3a0350b5545ed3777e0c36c2e5513ae`](https://github.com/navinhill/ui-studio/commit/1028d624b3a0350b5545ed3777e0c36c2e5513ae) (`1028d62`) — `fix(studio): lay out Horizontal Color Picker with vertical hue and opacity rails beside pad and full-width bottom readout`
  3. [`c70b3becdfd832410f31351b9b80bf41271ab952`](https://github.com/navinhill/ui-studio/commit/c70b3becdfd832410f31351b9b80bf41271ab952) (`c70b3be`) — `fix(studio): tighten export labels, left-align workbench swatches first, and unify project/workspace selector styling`

### CI Verification (All Green)
- **`2a89ec3`:**
  - `Changesets`: **success** — https://github.com/navinhill/ui-studio/actions/runs/51728972525
  - `Release`: **success** — https://github.com/navinhill/ui-studio/actions/runs/51728972397
  - `CodeQL / Push on main`: **success** — https://github.com/navinhill/ui-studio/actions/runs/51728971276
- **`1028d62`:**
  - `Changesets`: **success** — https://github.com/navinhill/ui-studio/actions/runs/51730405004
  - `Release`: **success** — https://github.com/navinhill/ui-studio/actions/runs/51730405016
  - `CodeQL / Push on main`: **success** — https://github.com/navinhill/ui-studio/actions/runs/51730404064
- **`c70b3be`:**
  - `Changesets`: **success** — https://github.com/navinhill/ui-studio/actions/runs/51731692911
  - `Release`: **success** — https://github.com/navinhill/ui-studio/actions/runs/51731692868
  - `CodeQL / Push on main`: **success** — https://github.com/navinhill/ui-studio/actions/runs/51731692306

---

## User Intent & Standing Standards Captured
1. **Builder Unified Header & Panel Architecture:**
   - Move the left-panel toggle and project/template selector (`Folder` icon, never `Palette`) to left-align in the unified header over the main canvas; they remain in place when the left panel closes.
   - Move the `Elements | Layers` (and `Templates | Layers`) nav tabs into the left-panel header as an equal 50/50 split (`1fr` each — never compressing the active tab smaller than the inactive tab).
   - Remove the separate `"INSPECTOR"` label and vertically walled-off Inspector header: one unified Builder header spans above both Main Canvas and Inspector. Opening the Inspector opens it directly below the unified header and shifts the main canvas horizontally (independent of the Workbench sheet overlay/push toggle), while the right icon cluster stays unified along the top-right edge.
   - **Canvas-Only Centering:** ONLY the Screen Size group (`Desktop | Tablet | Mobile`) centers mathematically over the Main Canvas; flanking toolbar groups (`Clean`, `Page/Play` or `Apply/Pause`) anchor off the Screen Size group's outer edges rather than pulling the center point.
2. **Sidebar Rail Logo & Hover Collapse:**
   - The `n_h` mark and collapsed expand icon must stay dead-centered in the `58px` rail (`centerX = 36px` with `7px` gutter) with `0px` horizontal shift between expanded and collapsed states at every density setting, matching every rail icon below.
   - In the expanded sidebar, hide the collapse toggle (`PanelLeftClose`) at rest; reveal it on sidebar hover and fade it away after ~1.8s unless the pointer remains in the sidebar header.
3. **Working Tile, Chart & Bento-Grid Backdrops:**
   - Tile and grid backdrop presets (`Radial Glow`, `Aurora Mesh`, `Dot Matrix`, `Graph Grid`, `Diagonal Grain`, `Tinted Surface`, `Primary Wash`) must visibly render behind charts, KPIs, cards, and Bento grids in both light and dark modes instead of being hidden behind opaque `bg-card` surfaces.
4. **Zero Dev Copy & Decorative Slop:**
   - Never ship explanatory inspector blurbs (`Canvas & Project`), read-only badge slop (`Active Layers`), redundant page eyebrows, or dev-copy subtext anywhere in the UI.
5. **Horizontal Color Picker Geometry:**
   - Horizontal Color Picker (`BoardColorPickerHorizontalDemo`) places **vertical** Hue and **vertical** Opacity drag rails side-by-side right next to the 2D color pad (matching its height), with the color swatch + readout/swatches spanning cleanly along the full bottom underneath all three.
6. **UI Consistency & Export Clarity:**
   - Tighten Visual Builder export menu labels to crisp two-word titles: `Export Code`, `Copy Link`, `Copy JSON`, `Copy MD` (single-line, frosted dropdown); BackgroundsBuilder to `Export Code`, `Copy CSS`, `Copy JSON`, `Apply`.
   - In Workbench color swatch rows (`Status Colors`, `Graphs`, `Surfaces`, `Controls`), place the circular color swatch FIRST and uniformly left-align every button (`align="start"`).
   - Project, template, and workspace selector buttons must carry resting in-system control styling (`border`, `--ui-control-bg`, `--ui-radius-control`), not hover-only one-offs.

---

## Root Causes & Durable Changes

### 1. Unified Builder Chrome, 50/50 Tabs, Hover Collapse, Centered Logo, Backdrops & Copy Cleanup (`2a89ec3`, 15 files)
- **`apps/studio/src/builder/BuilderWorkspace.tsx` & `apps/studio/src/builder/BackgroundsBuilder.tsx`:**
  - Unified header spanning Main Canvas + Inspector via `--builder-inspector-offset`, centering only the Screen Size group at `calc((100% - var(--builder-inspector-offset)) / 2)` with flanking controls anchored to its left/right edges.
  - Moved `[toggle] [Folder project/template selector]` to the left of the unified header; moved 50/50 `Elements | Layers` and `Templates | Layers` tabs into the left panel header.
  - Inspector mounts directly under the unified header with zero `"INSPECTOR"` label/divider wall and always shifts the canvas container width when open.
  - Removed `Active Layers` read-only badge card in BackgroundsBuilder.
- **`apps/studio/src/builder/backdrops.tsx`, `ScreenRenderer.tsx`, `NodeInspector.tsx`, `apps/studio/src/styles/studio.css`:**
  - Root cause of invisible backdrops: `<BackdropLayer />` painted at `z-0` beneath `<BlockRenderer />`, whose inner `<Card className="bg-card">` painted an opaque background covering it completely; `BentoGridNode` also omitted `<BackdropLayer />` and `<BackdropPicker />`.
  - Fix: Applied `data-has-backdrop="true"` + base `var(--card)` on `[data-builder-tile-inner]`, set inner `[data-slot="card"]` and block wrappers to `background-color: transparent !important` when a backdrop is active, and wired `<BackdropLayer />` + `<BackdropPicker />` directly onto `BentoGridNode`.
  - Stripped `Canvas & Project` prose, `blockDef.description`, Trigger prose, and verbose ghost slot copy.
- **`apps/studio/src/components/StudioSidebar.tsx` & `apps/studio/src/styles/studio.css`:**
  - Replaced backwards `StudioSmoothTabs` width math (`78px` active vs `flex: 1` inactive) with an equal-width CSS grid (`repeat(count, minmax(0, 1fr))`) and sliding pill thumb.
  - Replaced density-scaled `size-9` on the logo button with fixed `h-[2.25rem] w-[2.25rem]` matching `.studio-rail-link` so `n_h` stays stationary at `centerX = 36px` (`0px` drift at every density).
  - Added hover-reveal + ~1.8s auto-fade (pinned while hovering `[data-sidebar-header-top]`) for the expanded sidebar collapse button.
- **`apps/studio/src/App.tsx`, `workbench/PrefsTab.tsx`, `showcase/{ComponentPage,ShellPage,LandingPage}.tsx`, `showcase/icons/IconPage.tsx`:**
  - Removed remaining dev-copy blurbs, eyebrows, and decorative read-only badges across Studio pages.
- **`AGENTS.MD` & `docs/configuration.md`:**
  - Recorded the unified Builder header, 50/50 tabs, hover-fade sidebar collapse, stationary logo math, and zero-slop UI rules post-verification.

### 2. Horizontal Color Picker Vertical-Rails Layout (`1028d62`, 1 file)
- **`apps/studio/src/showcase/boardui/core-inputs.tsx`:**
  - Rebuilt `orientation === "horizontal"` in `BoardColorPicker` so Hue and Opacity render as vertical drag rails (`168px` height, vertical pointer Y drag + ArrowUp/ArrowDown support) stacked side-by-side to the right of the 2D saturation/brightness pad, with the swatch + readout/swatches spanning cleanly across the full width underneath.

### 3. Export Labels, Workbench Swatch Alignment & Selector Control Parity (`c70b3be`, 6 files)
- **`apps/studio/src/builder/BuilderWorkspace.tsx` & `apps/studio/src/builder/BackgroundsBuilder.tsx`:**
  - Export menu labels updated to `Export Code`, `Copy Link`, `Copy JSON`, `Copy MD` (Visual Builder) and `Export Code`, `Copy CSS`, `Copy JSON`, `Apply` (Backgrounds Builder) with `whitespace-nowrap` and frosted `backdrop-blur-xl`.
  - Project & template selector triggers styled with resting in-system control tokens (`border border-[var(--ui-divider)] bg-[var(--ui-control-bg)] rounded-[var(--ui-radius-control)]`, hover `--ui-control-hover-bg`, open `--ui-control-active-bg`).
- **`apps/studio/src/workbench/controls.tsx` & `apps/studio/src/workbench/ThemeTab.tsx`:**
  - Root cause of centered swatch rows: `WorkbenchButton` always concatenated `justify-center` in its base class string, overriding `justify-between` in Tailwind v4 stylesheet order.
  - Fix: Added explicit `align?: "center" | "start" | "between"` prop to `WorkbenchButton` and updated `Status Colors`, `Graphs`, `Surfaces`, and `Controls` buttons to `align="start"` with the `size-4 rounded-full` color swatch rendered first.
- **`apps/studio/src/components/StudioSidebar.tsx` & `apps/studio/src/styles/studio.css`:**
  - Styled expanded workspace selector button with matching resting control border/background/radius tokens; tuned `.studio-catalog-toolbar` `padding-inline: 10px` to absorb the 1px border so the `n_h` logo stays locked at `centerX = 36px` (`0px` shift expanded ↔ collapsed).

---

## Verification Evidence
- **Unit, Catalog, Typecheck & Build:**
  - Theme (`25/25`), Builder (`7/7`), and MCP (`3/3`) unit tests passed.
  - `pnpm --filter @navin_hill/studio test:library` passed (108 presets, 8 styles, 261 fonts, 67 components, 70 charts, 601 demos).
  - `pnpm typecheck` (`8/8` workspace packages) and `pnpm --filter @navin_hill/studio build` passed after every commit.
- **Live Playwright Traces & Visual Screenshot Proof (`http://127.0.0.1:4330/`, 0 page/console/HTTP errors):**
  - **Builder Chrome, Sidebar & Backdrops:** Verified expanded sidebar hover-reveal + 1.8s fade + header sticky; exact logo centering (`expandedLogo.cx: 36 === collapsedAlign.logoCx: 36 === railIconsCx: [36, 36, 36, 36]`); 50/50 tabs (`122px === 122px`); `Folder` selector icon; canvas-only Screen Size centering (`vpCenterX: 870 === mainCenterX: 870` Inspector open, `1010 === 1010` Inspector closed); Inspector flush under unified header (`inspTop: 71 === hdrBottom: 71`, `0` `"INSPECTOR"` headers); visible `radial-glow`, `dots`, and `aurora-mesh` backdrops through transparent `[data-slot="card"]` in light & dark modes.
  - **Horizontal Color Picker:** Verified `237×168` pad beside `13×168` vertical Hue rail and `13×168` vertical Opacity rail, full-width bottom readout, and live vertical pointer drag updating opacity to `50%` in both light and dark modes.
  - **Round 3 Polish:** Verified identical resting `bg` (`oklch(0.939 0.003 150)`), `8px` radius, `1px` border across Sidebar & Builder selectors while preserving `expandedCx: 36 === collapsedCx.logo: 36 === collapsedCx.icon: 36`; single-line `33px` export items (`["Export Code", "Copy Link", "Copy JSON", "Copy MD"]`); and swatch-first left-aligned Workbench rows (`swatchLeft: 1209 / 1350`, `labelLeft: 1232 / 1374`).
