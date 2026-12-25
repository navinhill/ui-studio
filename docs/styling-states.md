# Styling States & Canonical System Configuration

> **Canonical Source of Truth** for every interactive, surface, shell, typography, radius, scrollbar, and builder state in `ui-studio`. Every component, block, shell, builder, and exported artifact inherits this exact stance and set of abilities.

## Default System Stance

- **Wide-open, agnostic, zero artificial constraints:** Every customization dial lives in `@navin_hill/ui-studio-theme` (`ThemeParams` v1) and resolves into semantic CSS custom properties (`:root` + `.dark`) and `data-*` attributes on `<html>` / `.studio-shell`.
- **Single token layer for controls:** Quiet interactive controls (`Sidebar` items, tabs, segmented buttons, list rows, popovers, icon buttons) consume `--ui-control-bg`, `--ui-control-hover-bg`, and `--ui-control-active-bg` (never hardcoded `bg-primary` accent fills). Primary CTA buttons consume `--ui-button-bg`, `--ui-button-hover-bg`, `--ui-button-active-bg`, and `--ui-button-foreground`.
- **Zero layout shift scrollbars (default hidden):** `shell.scrollbar.visible` defaults to `false`. Every scroll container keeps a stable gutter (`scrollbar-gutter: stable`; `stable both-edges` on centered rails/scrollers) and constant scrollbar thickness (`--ui-scrollbar-size`), so toggling scrollbars ON/OFF or overflowing content produces **0px** layout shift everywhere.
- **Uniform shell spacing:** Every outer viewport edge and every gap between floating top-level shell regions (`Sidebar`, `Content / Builder`, `Workbench`) equals exactly `1 × var(--ui-shell-gutter)`. Inside Builders, `[Elements | Canvas | Inspector]` form a single cohesive zero-gap instrument whether floating together or seamed.
- **Role-disciplined typography:** Studio app chrome (sidebars, headers, workbench, inspector, toolbars) uses `--font-sans` (UI), `--font-label` (eyebrows/uppercase meta via `.workbench-label`), and `--font-mono` (numeric readouts/data via `.workbench-value` and `.font-mono`, `tabular-nums`, never forced uppercase). `--font-display` (`.font-heading`) is reserved for page-level display headings (`h1`, hero titles, showcase page titles, and authored canvas display content). Base resets (`button/input/select/textarea { font: inherit }`) live inside `@layer base`, and `.workbench-label`/`.workbench-value` inside `@layer components`, so Tailwind `@layer utilities` (`text-xs`, `font-medium`, `font-mono`) always take effect cleanly.
- **System-native Date Pickers & Calendars:** All date selection across Studio and the Open-Code Registry uses the themed Base UI `Calendar` (`src/vendor/calendar.tsx`) and `DatePicker` / `DateRangePicker` (`src/vendor/date-picker.tsx`) primitives with opaque Base UI `Select` month/year dropdowns (zero browser-native `<input type="date">` or OS `<select>` popups), `--ui-control-active-bg` continuous range bands, `--ui-control-hover-bg` + primary-ring today indicators, `tabular-nums`, and synced `color-scheme: light | dark`.

---

## Complete State Matrix

### 1. Interactive Control & Element States

| State | Selector / Attribute | Canonical Token / Behavior | Status | Scope / Notes |
| --- | --- | --- | --- | --- |
| **Default (Quiet)** | Base resting element | `bg: var(--ui-control-bg)`, `color: var(--foreground)`, `border: var(--border)` | **Enabled** | All quiet buttons, selects, segmented tracks, sidebar nav items |
| **Default (Action / Primary)** | Primary CTA buttons | `bg: var(--ui-button-bg)`, `color: var(--ui-button-foreground)` | **Enabled** | Primary submit/confirm/save actions only |
| **Hover (Quiet)** | `:hover`, `[data-highlighted]` | `bg: var(--ui-control-hover-bg)` | **Enabled** | Sidebar, top rail, popovers, selects, menus, icon buttons, workbench controls |
| **Hover (Action)** | `:hover` on primary button | `bg: var(--ui-button-hover-bg)` | **Enabled** | Primary buttons |
| **Active / Selected (Quiet)** | `:active`, `[aria-current="page"]`, `[aria-pressed="true"]`, `[data-active="true"]`, `[data-selected]`, `[data-popup-open]` | `bg: var(--ui-control-active-bg)`, `color: var(--primary)` (or `var(--foreground)`), optional `border-color: var(--primary)` | **Enabled** | Unified across Sidebar, Collapsed Rail, Top Rail, Popovers, Layers, Workbench tabs, OptionGroups |
| **Active / Pressed (Action)** | `:active` on primary button | `bg: var(--ui-button-active-bg)` | **Enabled** | Primary buttons |
| **Focus Visible** | `:focus-visible`, `[data-focus-visible]` | `outline: 2px solid var(--ring); outline-offset: 2px` | **Enabled** | Global keyboard accessibility ring |
| **Disabled** | `:disabled`, `[aria-disabled="true"]`, `[data-disabled]` | `pointer-events: none; opacity: 0.5` | **Enabled** | All buttons, switches, segmented controls, nav items |
| **Expanded / Open** | `[aria-expanded="true"]`, `[data-open="true"]`, `[data-popup-open]` | Reveals accordion/submenu/popover + active highlight where applicable | **Enabled** | Sidebar groups, Workbench sections, Popovers, Selects |
| **Checked / On** | `[aria-checked="true"]`, `[data-checked]`, `[data-on="true"]` | Switch/checkbox track adopts `var(--ui-button-bg)` / `var(--primary)` | **Enabled** | Switches, checkboxes, radio items |
| **Indeterminate** | `[data-indeterminate]` | Base UI Checkbox indeterminate icon/fill | **Enabled (Component-level)** | Supported on Checkbox; no global CSS variable |
| **Invalid / Error** | `[aria-invalid="true"]`, `[data-invalid]` | `border-color: var(--destructive)` / `var(--ui-error)` | **Enabled (Form primitives)** | Form inputs, Field errors; not a separate `controls` palette layer |
| **Dragging / Drop-Over** | `[data-dragging="true"]`, `[data-drop-over="true"]` | Primary highlight ring, translucent drag ghost, directional drop indicator | **Enabled** | Visual Builder DnD, Nav customization DnD, ColorPicker thumbs, EdgeResize |
| **Loading / Busy** | `[aria-busy="true"]`, `[data-state="loading"]` | Skeleton / shimmer / pulse states | **Enabled (Component-level)** | DemoBlock, AI loaders, async buttons; no global `--ui-control-loading` token |
| **Read-Only** | `:read-only`, `[data-readonly]` | Native browser / per-input handling | **Not Globally Tokenized** | Available via CSS `:read-only` when needed; intentionally unstyled globally |
| **Visited** | `:visited` | Inherits link color | **Not Styled (Intentional)** | Keeps app navigation uniform |
| **Text Selection** | `::selection` | `bg: var(--selection)`, `color: var(--selection-foreground)` | **Enabled** | Global selection colors |
| **Reduced Motion** | `@media (prefers-reduced-motion: reduce)` | Collapses animation/transition durations to `0.01ms` | **Enabled** | Global accessibility preference |

---

### 2. Color, Surface & Paint States (`ThemeParams.colors[light | dark]`)

| Domain | Fields | Default Enabled? | Notes |
| --- | --- | --- | --- |
| **Color Modes** | `light`, `dark` (`html.dark`, `data-theme-mode`) | **Enabled** (`light` default, `syncModes: true`) | Both modes always emitted in `:root` and `.dark` |
| **Core Tones** | `ink`, `accent`, `secondary`, `shade`, `inkMuted`, `fills.{muted,hover}` | **Enabled** | Gamut-safe OKLCH source tokens |
| **Status Tones** | `status.{info,success,warning,error}` | **Enabled** | `error` feeds `--destructive` |
| **Chart / Graph Palette** | `graphs[0..4]` (5 `Layer`s with opacity) | **Enabled** | Derivable from accent (`+0°, +45°, +160°, +210°, +280°`) |
| **4-Tier Surfaces** | `surfaces.{shell,rail,panel,surface}` (with opacity × `surfaceOpacity`) | **Enabled** | Never leak into controls |
| **6-State Controls** | `controls.{base,hover,active,button,buttonHover,buttonActive}` | **Enabled** | First-class control layer; derives from accent until hand-edited |
| **Dividers** | `dividers.{tone,width,strength,accentTint,edgeGlow}` | **Enabled** | Seam lines rendered as zero-layout-width overlays |
| **Shadows** | `shadow.{tone,opacity,blur,spread,offsetX,offsetY}` | **Enabled** | Drives `--ui-shadow` and `--shadow-2xs` .. `--shadow-2xl` |
| **Background Engines** | 4 CSS (`plain`, `dot-grid`, `cross-grid`, `scanlines`) + 6 WebGL shaders (`dithering`, `image-dithering`, `mesh-gradient`, `grain-gradient`, `warp`, `god-rays`) + 1/2/3-color mix + transform (`angle`, `offsetX`, `offsetY`, `scale`) | **Enabled** (`plain` default) | Full parity between Workbench and Backgrounds Builder |

---

### 3. Shell Layout, Chrome & Navigation States (`ThemeParams.shell` + `data-*`)

| Setting / Attribute | Values | Default | Status | Notes |
| --- | --- | --- | --- | --- |
| `navPlacement` (`data-nav-placement`) | `side` \| `top` | `side` | **Enabled** | Top Rail disables collapsed side-rail mode |
| `siderailCollapse` (`data-siderail-collapse`) | `icons` \| `hidden` | `icons` | **Enabled** | Both modes expose sleek in-style hover/click navigation popovers |
| `sidebarCollapsed` (`data-sidebar-collapsed`) | `true` \| `false` (localStorage) | `false` | **Enabled** | Runtime UI state; collapsed `n_h` mark stays stationary at expanded coordinates |
| `sidebarTabs` (`data-sidebar-tabs`) | `true` \| `false` | `true` | **Enabled** | Smooth animated section tabs in Sidebar |
| `sidebarSearch` (`data-sidebar-search`) | `true` \| `false` | `false` | **Enabled** | Inline quick search in Sidebar (or trigger in Top Rail) |
| `overlayMode` (`data-overlay-mode`) | `sheet` \| `dialogue` | `sheet` | **Enabled** | Workbench presentation |
| `sheetLayout` (`data-sheet-layout`) | `push` \| `overlay` | `push` | **Enabled** | Docked side-by-side vs floating slide-over |
| `surfaces.{nav,utility,content}` (`data-surface-*`) | `floating` \| `seamed` | all `floating` | **Enabled** | Single `1 × --ui-shell-gutter` between adjacent floating regions |
| `builder.{elementsSurface,canvasSurface,inspectorSurface}` (`data-builder-*-surface`) | `floating` \| `seamed` | all `floating` | **Enabled** | Cohesive zero-gap Builder frame; respects `--ui-radius-shell` |
| `resizing.sidebar` (`data-resize-sidebar`) | `true` \| `false` | `true` | **Enabled** | Drag strip on Sidebar edge |
| `resizing.panel` (`data-resize-panel`) | `true` \| `false` | `true` | **Enabled** | Workbench separator + Builder Elements/Inspector edge strips |
| `resizing.footer` (`data-resize-footer`) | `true` \| `false` | `true` | **Stored / Not Visually Wired** | Schema + attribute exported; Studio footer currently uses fixed height slider rather than drag strip |
| `scrollbar.{visible,size}` (`data-scrollbar`, `--ui-scrollbar-size`) | `visible` \| `hidden`, `4–24px` | `hidden`, `10px` | **Enabled** | Permanent stable gutter; 0px shift on toggle or overflow |
| Scroll-edge fade (`mask-image` + `scroll(self y)`) | Content-only inner scroller mask | Always active on overflow | **Enabled** | Applied exclusively to background-free inner scrollers (`.studio-workspace-main`, `.studio-catalog-nav`, `.studio-catalog-rail`, `.studio-workbench-body`, `.studio-builder-panel-body`, `.studio-scroll-fade`) nested inside their painted surface containers so container backgrounds/borders stay unbroken and outer page backdrops never bleed through top/bottom edges |
| `selectChevrons` (`data-select-chevrons`) | `true` \| `false` | `false` | **Enabled** | Hides dropdown chevrons globally unless enabled |
| `header.{sticky,floating,surface,tone,opacity,blur,border,shadow,radius}` | Chrome options | `sticky: true, floating: false, surface: panel, tone: surface, border: edge` | **Enabled** | Applies to Top Rail & Builder headers; non-builder side-nav pages stay headerless |
| `footer.{visible,sticky,surface,tone,opacity,height,border,shadow,radius}` | Chrome options | `visible: false` | **Enabled (off by default)** | Renders when `footer.visible = true` |

---

### 4. Typography & Radius States

| Domain | Capabilities | Status | Notes |
| --- | --- | --- | --- |
| **4 Font Roles** | `ui`, `display`, `label`, `mono` across 261 bundled + self-hosted families | **Enabled** | All 261 families available to every role |
| **Per-Role Profiles** | `sizeAdjust`, `weightAdjust`, `trackingAdjust`, `leadingAdjust` | **Enabled** | Live CSS vars `--font-{role}-{scale,weight,tracking,leading}` |
| **Global Scale** | `typography.size` (`-1..1`), `typography.weight` (`-1..1`) | **Enabled** | Drives `--font-size-*`, `--ui-type-size-scale`, `--ui-type-weight-offset`, and all composite `text-*` tokens |
| **Auto Font Pairing** | `typography.autoPairing` | **Enabled (`true` default)** | Curated pairing auto-selected on color palette edits |
| **Composite Type Scale** | 13 steps (`large-title` .. `caption-2`) × 4 weights (`regular` .. `bold`) | **Enabled & Parametric** | Wired to `--ui-type-size-scale`, `--ui-type-weight-offset`, and role scales |
| **4-Tier Radius System** | `shell (14px)`, `panel (8px)`, `control (8px)`, `pill (999px)` | **Enabled** | Mapped to Tailwind `--radius-*` + vendor `[data-slot]` bridge |

---

### 5. Accessibility & Persistence States

| Feature | Default | Status | Notes |
| --- | --- | --- | --- |
| `accessibility.autoInk` | `true` | **Enabled** | Flips dark/light ink automatically on surface/background edits |
| WCAG AA Live Audit (11 checks) + `Fix Contrast` | Always active | **Enabled** | Repairs failing pairs monotonically without disturbing passing ones |
| Local Workspace Persistence | `localStorage` (`WORKSPACE_REVISION`) | **Enabled** | Stores user drafts & named themes locally |
| Developer Source Preset Persistence | Dev server only (`/__studio_api/theme-presets/*`) | **Enabled in Dev / Disabled in Prod** | Writes directly to `packages/theme/scripts/sources/preset-overrides.json` + rebuilds `preset-data.json` |

---

### 6. Visual Builder Document States (`StudioDocument` v1)

| State / Capability | Status | Notes |
| --- | --- | --- |
| Multi-screen + Companion Overlays (`Page` & `Flow` views) | **Enabled** | Full interactive preview + cubic Bezier trigger flows |
| `@dnd-kit/core` Pointer Drag & Drop (palette → canvas, cross-section move, directional edges, free 2D grid cell placement) | **Enabled** | Replaces broken HTML5 native drag handlers |
| 12-Column Default Responsive Grid + Custom Columns (1–24) | **Enabled** | Removed restrictive `4 / 6 / 8` toolbar constraint |
| Free 2D Grid Coordinates (`colStart`, `rowStart`, `colSpan`, `rowSpan`) + Dense Auto-Pack Toggle | **Enabled** | Drop into any open grid cell or auto-pack freely |
| Multi-edge & Corner Tile Resizing (right edge, bottom edge, corner) | **Enabled** | Live pixel-accurate snapping to grid tracks; generous row bounds (1–12) |
| Node Responsive Visibility (`node.hidden?: Responsive<boolean>`) | **Schema Ready / Not Yet Exposed in Inspector UI** | Preserved in `StudioDocument` & exporters |
| Node Motion Presets (`node.motion.preset`) | **Schema Ready / Not Yet Wired to Live Preview Animation** | Stored in schema & exported |
