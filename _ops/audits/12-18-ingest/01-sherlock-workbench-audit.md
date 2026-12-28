# 01 — Sherlock workbench audit (Theme Workspace)

Repo: `C:\Users\james\projects\software\sherlock` · HEAD `bf51a20` (2026-11-14) · audited 2026-12-18.

Sherlock's workbench is the **Theme Workspace** — a docked app-level utility panel registered by
`src/app/workbench/ThemeWorkbenchRegistration.tsx` and implemented in
`src/components/features/Settings/themeWorkbench/` on top of the unified theme schema in
`src/system/theme/schema.ts` (890 lines).

---

## 1. Entry points and host chrome

### Two entry points

1. **Sidebar → Workbench** trigger on every non-landing route. `AppShell.tsx:32` mounts
   `<ThemeWorkbenchRegistration … />`; `Sidebar` receives `isWorkbenchAvailable / isWorkbenchOpen /
   onToggleWorkbench`. The sidebar button has label **Workbench** and toggles the panel without
   leaving the current page.
   ![Workbench opened from the sidebar on /files](screenshots/sherlock/31-workbench-sidebar-trigger-files.png)
2. **Settings → Theme → Open Workbench** button in the routed Settings Theme tab
   (`themeWorkbench/SettingsThemeTab.tsx`, the card header **Design System / Default / Open Workbench**).
   ![Settings → Theme page](screenshots/sherlock/01b-settings-theme-viewport.png)

### Host panel (shared app workbench host)

Source: `src/app/workbench/AppWorkbenchHost.tsx`, `AppWorkbenchHostProvider.tsx`,
`ThemeWorkbenchRegistration.tsx`.

- Header: eyebrow **WORKBENCH**, title **Theme Workspace**.
- Header actions (icon-only, 30px buttons, right side):
  - **Dock workbench left** (`PanelLeftOpen`) — default.
  - **Dock workbench right** (`PanelRightOpen`).
  - **Close workbench** (`X`).
- Placement is persisted to `localStorage['app_workbench_placement']` (`'left' | 'right'`, default
  `'left'`); reading is guarded. Dock-left at 1600px viewport pushes the main content to the right
  rather than overlaying it; dock-right sits at the far right. At viewports below `xl` it renders as
  an overlay with a full-screen **Close workbench overlay** backdrop.
- Width: `min(var(--osint-shell-utility-width), 28vw)` — default utility width token is **360px**
  (slider range 300–520px in Shell → Geometry), so at 1600px the panel is 360px wide; at 800px CSS
  width it becomes 224px (28vw).
- Panel body is an internal vertical scroll region (`overflow-y-auto overscroll-contain
  custom-scrollbar`).
- The host supports multiple registered panels (tab chips appear when `panels.length > 1`), but in
  this checkout **only Theme Workspace registers** a panel (`useRegisterAppWorkbenchPanel` appears
  only in `ThemeWorkbenchRegistration.tsx` and tests). README/roadmap references to a live Timeline
  workbench panel are stale relative to this HEAD.

| State | Screenshot |
| --- | --- |
| Open, docked left (pushes content) | ![Open left](screenshots/sherlock/02-workbench-open-theme-tab.png) |
| Docked right | ![Dock right](screenshots/sherlock/30-workbench-dock-right.png) |
| Opened over Files via sidebar trigger | ![Sidebar trigger](screenshots/sherlock/31-workbench-sidebar-trigger-files.png) |
| Dark mode | ![Dark mode](screenshots/sherlock/32-workbench-dark-mode-files.png) |

The Theme Workspace panel is always **light/dark mode aware**: Accent, Graphs, Background, Surfaces,
and Dividers are stored independently for `dark` and `light`; the active mode comes from the
app's theme mode (sidebar Dark/Light toggle). The panel itself shows the current mode's values.

---

## 2. Exact workspace layout

The panel content (`SettingsThemeWorkbenchPanel.tsx`) is a single vertical stack, `space-y-3 pb-6`:

1. **Tab bar** — 4 equal columns, `aria-label="Theme workbench sections"`:
   **THEME · TYPE · SHELL · EXPORT**.
2. **Save / Revert** — 2 equal columns; both always visible; write/restore the active theme draft.
3. **Active tab body** — collapsed accordions by default (all sections start closed).
   - Each accordion is a full-width surface-button header with a title and chevron.
   - Section-level actions (**Reset**, **Copy**) are hidden until the section is open
     (`showActionsWhenOpenOnly`); the open header gets an active tint and hosts the action at right.
   - Slider rows use the shared `RangeField`: uppercase label on the left, formatted live value on
     the right, full-width native range track below (`src/components/system/controls/RangeField.tsx`).
   - Selects use `OsintSelect`; previews use bordered card boxes.
   - Tab state and open-section lists are local React state per tab; nothing about tab selection is
     persisted.

Collapsed panel (default state):
![Collapsed Theme tab](screenshots/sherlock/02b-panel-theme-tab-collapsed.png)

---

## 3. Tab 1 — THEME (6 accordions)

### 3.1 Themes
`ThemeWorkbenchThemeTab.tsx:133`.

- **3-column template grid**, 12 full-theme templates. Each tile shows the template's panel-surface
  color as its background with auto-contrast text and an accent outline when active:

  | # | Label | id | Source |
  | --- | --- | --- | --- |
  | 1 | Default | `default` | `DEFAULT_SHERLOCK_THEME_TEMPLATE` |
  | 2 | Blueberry | `blueberry` | `BLUEBERRY_SHERLOCK_THEME` (saved from canon library) |
  | 3 | Classic | `classic` | `THEME_SURFACE_PRESETS[0]` |
  | 4 | Graphite | `graphite` | surface preset |
  | 5 | Cobalt | `cobalt` | surface preset |
  | 6 | Ember | `ember` | surface preset |
  | 7 | Terminal | `terminal` | surface preset |
  | 8 | Archive | `archive` | surface preset |
  | 9 | Midnight | `midnight` | surface preset |
  | 10 | Crimson | `crimson` | surface preset |
  | 11 | Suyra | `custom-1` | editable custom slot |
  | 12 | Arctic | `custom-2` | editable custom slot |

  Selecting a tile switches `activeThemeId` immediately (draft preview); it does not auto-save.
- Actions below the grid (full-width surface buttons, uppercase meta-label):
  - **Fork To Custom Slot** — copies the active draft into the *other* custom slot
    (`custom-1` ↔ `custom-2`; if active is not a custom slot it writes `custom-1`), and switches
    `activeThemeId` to that slot. No confirmation dialog.
  - **Factory Reset Active Theme** — replaces the active theme's saved + draft with its factory
    template, keeping `activeThemeId`.
  - **Factory Reset All Themes** — restores every template saved + draft to factory and resets
    `activeThemeId` to `default`.

![Themes accordion](screenshots/sherlock/04-theme-themes.png)

### 3.2 Chrome Family
`ThemeWorkbenchThemeTab.tsx:194`. Header action **Reset** (restores `savedTheme.controls`).

- 3 stacked full-width option buttons, each with title + description, active state outlined:
  - **Glass** — "Translucent controls that lean on surface depth." (default)
  - **Solid** — "Denser controls with stronger body fill."
  - **Line** — "Minimal chrome that keeps fills restrained."
- Wired into CSS vars `--osint-interaction-bg`, `--osint-interaction-hover-bg`,
  `--osint-interaction-active-bg`, `--osint-card-surface-bg`, `--osint-card-section-bg`,
  `--osint-card-section-subtle-bg` in `src/system/theme/cssVars.ts:50-92`.

![Chrome Family](screenshots/sherlock/05-theme-chrome-family.png)

### 3.3 Accent
`ThemeWorkbenchThemeTab.tsx:235`. Header action **Reset** (restores `savedAccent` for active mode).

- **Accent Preview** card: 56px swatch + live `oklch(...)` string from `buildAccentColor`.
- 3 sliders (per mode):

  | Slider | Min | Max | Step | Display | Observed default (light, Default theme) |
  | --- | --- | --- | --- | --- | --- |
  | Hue | 0 | 360 | 1 | rounded integer | 340 |
  | Lightness | 0.3 | 0.8 | 0.005 | 3 decimals | 0.570 |
  | Chroma | 0 | 0.18 | 0.002 | 3 decimals | 0.090 |

- Wired to `--osint-primary` (and derived semantic tokens/palette via `buildSherlockThemeCssVars`).

![Accent](screenshots/sherlock/06-theme-accent.png)

### 3.4 Graphs
`ThemeWorkbenchThemeTab.tsx:327`. Header action **Reset** (restores all 4 graphs for active mode).

- 2-column grid of 4 **Graph 1–4** selector buttons, each with a swatch of its current color; active
  one outlined.
- **Derive From Accent** button: regenerates the 4 graphs from the active accent using hue offsets
  **+45, +160, +210, +280**, same lightness/chroma as accent, opacity 1
  (`createDefaultSherlockThemeGraphs`, `schema.ts:170`).
- **Selected Graph** preview card (colored with the selected graph, fixed white text).
- 4 sliders:

  | Slider | Min | Max | Step | Display |
  | --- | --- | --- | --- | --- |
  | Hue | 0 | 360 | 1 | rounded integer |
  | Lightness | 0.3 | 0.8 | 0.001 | 3 decimals |
  | Chroma | 0 | 0.18 | 0.001 | 3 decimals |
  | Opacity | 0 | 1 | 0.01 | percentage |

- Wired to `--osint-graph-1..4` + entity palette (`buildEntityPaletteCssVars`).

![Graphs](screenshots/sherlock/07-theme-graphs.png)

### 3.5 Background
`ThemeWorkbenchBackgroundSection.tsx`. Header action **Reset** (restores saved background for active
mode).

- **Background** preview card: swatch + live color string.
- **Background pattern** select (4 variants, `SHERLOCK_THEME_BACKGROUND_VARIANTS`,
  `schema.ts:469`):
  - **Plain** — "No field texture beyond the shell and surfaces."
  - **Dot Grid** — "Carries forward Sherlock's existing field texture." (default)
  - **Cross Grid** — "A cleaner linear grid for layout-heavy surfaces."
  - **Scanlines** — "A restrained CRT line pass over the page background."
- 9 sliders:

  | Slider | Min | Max | Step | Display | Observed default (light) |
  | --- | --- | --- | --- | --- | --- |
  | Background Hue | 0 | 360 | 1 | integer | 85 |
  | Background Lightness | 0 | 1 | 0.001 | 3 decimals | 0.880 |
  | Background Chroma | 0 | 0.12 | 0.001 | 3 decimals | 0.002 |
  | Background Opacity | 0 | 1 | 0.01 | percent | 100% |
  | Grid Ink | 0 | 100 | 1 | integer | 23 |
  | Pattern Opacity | 0 | 1 | 0.01 | percent | 45% |
  | Grid Size | 8 | 40 | 1 | integer (px) | 20 |
  | Background Glow | 0 | 1 | 0.01 | percent | 12% |
  | Scanline Strength | 0 | 1 | 0.01 | percent | 8% |

- Wired into `--osint-main-bg-color`, `--osint-main-bg-image`, `--osint-main-bg-dot-color`,
  `--osint-main-bg-dot-opacity`, `--osint-main-bg-size`, `--osint-main-bg-glow-opacity`
  (`cssVars.ts:40-70, 162-171`).

![Background](screenshots/sherlock/08-theme-background.png)

### 3.6 Surfaces
`ThemeWorkbenchThemeTab.tsx:428`. Header action **Reset** (restores all 4 layers for active mode).

- 2-column grid of 4 layer selectors: **Shell**, **Panel**, **Rail**, **Surface** (each with color
  swatch; default selected layer is **Panel**).
- **Match Accent Hue** button: sets every layer's `hue` to the active accent hue, preserving each
  layer's lightness/chroma/opacity.
- Nested **surface stack preview** (Shell → Rail → Panel → Surface) live-painted from the layer
  colors with auto contrast borders.
- 4 sliders for the selected layer:

  | Slider | Min | Max | Step | Display |
  | --- | --- | --- | --- | --- |
  | Hue | 0 | 360 | 1 | rounded integer |
  | Lightness | mode/layer bounds (below) | max | 0.001 | 3 decimals |
  | Chroma | 0 | 0.08 (dark) / 0.10 (light) | 0.001 | 3 decimals |
  | Opacity | 0 | 1 | 0.01 | percent |

  Lightness bounds (`themeWorkbench/shared.ts:41-72`):
  - Dark: shell 0–0.16, panel 0–0.24, rail 0–0.20, surface 0–0.34.
  - Light: shell 0.88–1, panel 0.90–1, rail 0.88–1, surface 0.84–0.98.

- Wired to `--osint-shell-*`, `--osint-panel-*`, `--osint-rail-*`, `--osint-surface-*`, and
  `--osint-*-darkmode/lightmode` tokens (`cssVars.ts:146-161`).

![Surfaces](screenshots/sherlock/09-theme-surfaces.png)

---

## 4. Tab 2 — TYPE (2 accordions)

### 4.1 Role Profiles
`ThemeWorkbenchTypeTab.tsx:93`. Header action **Reset** (restores saved family + profile for the
active role).

- 2×2 grid of role buttons: **UI Text** (`ui`), **Display** (`display`), **Labels** (`label`),
  **Data Text** (`mono`).
- **Font family select** for the active role; options are filtered by role in
  `schema.ts:520` from the 15 `THEME_FONT_OPTIONS` (`src/utils/themeFonts.ts`):
  - UI Text / Display: 10 sans fonts — Inter, Manrope, Space Grotesk, Plus Jakarta Sans, Public Sans,
    IBM Plex Sans, Sora, Archivo, Instrument Sans, Work Sans.
  - Labels: 6 fonts — Space Grotesk, IBM Plex Sans, JetBrains Mono, IBM Plex Mono, Space Mono,
    Public Sans.
  - Data Text: 5 mono fonts — JetBrains Mono, IBM Plex Mono, Space Mono, Source Code Pro, Azeret Mono.
  - Default families: UI Work Sans, Display Work Sans, Labels IBM Plex Mono, Data Text IBM Plex Mono.
- 4 per-role sliders (apply to the selected role only):

  | Slider | Min | Max | Step | Display | Default (UI role) |
  | --- | --- | --- | --- | --- | --- |
  | Size Adjust | -0.2 | 0.2 | 0.01 | 2 decimals | -0.10 |
  | Weight Adjust | -140 | 140 | 5 | integer | -140 |
  | Tracking Adjust | -0.1 | 0.2 | 0.005 | 3 decimals + `em` | 0.000em |
  | Leading Adjust | -0.2 | 0.2 | 0.01 | 2 decimals | 0.00 |

- Default profile values: UI `{-0.1, -140, 0, 0}`; Display `{0,0,0,0}`; Labels `{0,0,0,0}`;
  Data Text `{-0.1, -100, 0, -0.1}`.

![Role Profiles](screenshots/sherlock/11-type-role-profiles.png)

### 4.2 Global Scale
`ThemeWorkbenchTypeTab.tsx:181`. Header action **Reset** (restores saved `typography.size` and
`typography.weight`).

- **Global Size Scale** slider: min -1, max 1, step 0.05; format label via
  `describeThemeFontSize` (Compact / Standard / Large stops, default -1 = **Compact**).
- **Global Weight Profile** slider: min -1, max 1, step 0.05; format label via
  `describeThemeFontWeight` (Regular / Balanced / Strong stops, default -1 = **Regular**).
- **Typography Preview** card: "Operational Summary" set in display font vars + a paragraph in UI
  font vars showing live `base=…` and `label=…` values.

![Global Scale](screenshots/sherlock/12-type-global-scale.png)

---

## 5. Tab 3 — SHELL (4 accordions)

### 5.1 Geometry
`ThemeWorkbenchShellTab.tsx:71`. Header action **Reset** (restores all 5 values from saved theme).

| Slider | Min | Max | Step | Default | CSS var |
| --- | --- | --- | --- | --- | --- |
| Sidebar Width | 200 | 320 | 4 | 224px | `--osint-shell-sidebar-width` |
| Rail Width | 260 | 420 | 4 | 304px | `--osint-shell-rail-width` |
| Utility Dock Width | 300 | 520 | 4 | 360px | `--osint-shell-utility-width` |
| Toolbar Height | 64 | 104 | 2 | 64px | `--osint-shell-toolbar-height` |
| Content Measure | 920 | 1360 | 20 | 1160px | `--osint-shell-content-width` |

All display as `Npx`.

![Geometry](screenshots/sherlock/14-shell-geometry.png)

### 5.2 Rendering
`ThemeWorkbenchShellTab.tsx:130`. Header action **Reset**.

| Slider | Min | Max | Step | Display | Default | CSS var |
| --- | --- | --- | --- | --- | --- | --- |
| Surface Solidity | 0.4 | 1.4 | 0.05 | percent | 100% | `--osint-shell-surface-opacity` |
| Density | 0.85 | 1.25 | 0.05 | percent | 100% | `--osint-shell-density` |

![Rendering](screenshots/sherlock/15-shell-rendering.png)

### 5.3 Dividers
`ThemeWorkbenchShellTab.tsx:187`. Header action **Reset** (restores tone + width/strength/tint/glow
for the active mode).

- **Divider Color** preview card: label, live `oklch(...)` string, 80×40 swatch, and a 1px line
  painted from `--osint-shell-divider-color`.
- 7 sliders (per mode):

  | Slider | Min | Max | Step | Display | Observed default (light) |
  | --- | --- | --- | --- | --- | --- |
  | Divider Hue | 0 | 360 | 1 | integer | 72 |
  | Divider Lightness | 0.08–0.74 (dark) / 0.32–0.95 (light) | — | 0.001 | 3 decimals | 0.560 |
  | Divider Chroma | 0 | 0.16 | 0.001 | 3 decimals | 0.032 |
  | Divider Width | 0 | 4 | 1 | integer + `px` | 1px |
  | Divider Strength | 0 | 1 | 0.05 | percent | 35% |
  | Accent Tint | 0 | 1 | 0.05 | percent | 0% |
  | Edge Glow | 0 | 1 | 0.05 | percent | 0% |

- Wired to `--osint-shell-divider-width`, `--osint-shell-divider-color`,
  `--osint-shell-divider-shadow-left/right/bottom`, `--osint-shell-border`.

![Dividers](screenshots/sherlock/16-shell-dividers.png)

### 5.4 Radius System
`ThemeWorkbenchShellTab.tsx:307`. Header action **Reset** (restores all 4 radii from saved theme).

- **Shell Radius**, **Panel Radius**, **Control Radius**, **Pill Radius** — all min 0, max 28,
  step 1, display `Npx`. Defaults in `DEFAULT_SHERLOCK_THEME`: shell 0, panel 6, control 6, pill 999.
  - Quirk observed live: the Pill Radius default is **999px**, which exceeds the slider max 28; the
    row prints **999px** while the range input value is clamped at 28 (thumb pinned at far right) until
    moved, after which it can only be set 0–28.
- Wired to `--osint-shell-radius`, `--osint-panel-radius`, `--osint-control-radius`,
  `--osint-pill-radius`.

![Radius System](screenshots/sherlock/17-shell-radius-system.png)

---

## 6. Tab 4 — EXPORT (3 accordions)

`ThemeWorkbenchExportTab.tsx`.

1. **Token Snapshot** (header action **Copy**) — read-only code preview (`max-h-72` scroll) of
   `JSON.stringify(activeTheme, null, 2)`. Copies via `navigator.clipboard.writeText` (failures
   silently ignored).
2. **Resolved Styles** (header action **Copy**) — read-only code preview of
   `buildSherlockThemeCssText(activeTheme, themeMode)` → a full `:root { --osint-…: …; }` block for
   the **active mode** (all accent/graph/surface/background/radius/shell/font/chrome vars).
3. **Palette Swatches** — 2-column grid of **11** swatches (large color block + uppercase label +
   live color string): Accent, Background, Shell, Rail, Panel, Surface, Divider, Graph 1, Graph 2,
   Graph 3, Graph 4 (screenshot shows Graph 4 alone in the last row).

Screenshots:
![Token Snapshot](screenshots/sherlock/19-export-token-snapshot.png)
![Resolved Styles](screenshots/sherlock/20-export-resolved-styles.png)
![Palette Swatches](screenshots/sherlock/21-export-palette-swatches.png)

---

## 7. State model, persistence, and wiring

### Schema (`src/system/theme/schema.ts`)

`SherlockTheme` per mode:
`accent` (HSL), `graphs` (4 × {hue, lightness, chroma, opacity}), `surfaces` (4 layers ×
{hue, lightness, chroma, opacity}), `background` ({hue, lightness, chroma, opacity, variant,
dotColor, dotOpacity, gridSize, glowOpacity, scanlineOpacity}), `typography` ({ui, display, label,
mono, size, weight, profiles: 4 roles × {sizeAdjust, weightAdjust, trackingAdjust, leadingAdjust}}),
`radii` ({shell, panel, control, pill}), `shell`
({sidebarWidth, railWidth, utilityWidth, toolbarHeight, contentWidth, density, surfaceOpacity,
dividerTone[mode], dividerWidth[mode], dividerStrength[mode], dividerTint[mode], dividerGlow[mode]}),
`controls` ({chrome: glass|solid|line}).

### Workspace persistence (`src/system/theme/storage.ts`)

- `SherlockThemeWorkspaceState`: `{ version: 1, activeThemeId, savedThemes, draftThemes }`.
- Keys: `theme_workspace` and `theme_mode` (settings repository, browser-local SQLite).
- Editing any control updates the **draft**; **Save** copies draft→saved; **Revert** copies
  saved→draft; dirty state = JSON snapshot inequality (shown as "Unsaved changes ·" on the routed
  Theme tab header).
- Selecting a template switches `activeThemeId` and keeps each template's own draft, so switching
  away does not discard unsaved edits (drafts are persisted in workspace state).
- Persistence is device-local; docs state theme state is not part of workspace-data backups.
- Applying theme: `useApplyAppShellTheme` (`src/app/useAppShellEffects.ts:44-58`) calls
  `buildSherlockThemeCssVars(activeTheme, themeMode)` and sets every var + `data-theme` +
  `color-scheme` on `<html>`.

### Companion routed Settings → Theme page

`themeWorkbench/SettingsThemeTab.tsx` (539 lines) is the Settings route's Theme tab (screenshot
`01-settings-theme-full.png`). It is a live **design-system reference page**, not the editor:
header card (**Design System / [template label] / [dirty?] Light|Dark mode / Open Workbench**), then
sections **Color Tokens** (Accent swatch, Graph 1–4 swatches, text heading/strong/muted/quiet), **Surface
Stack** (nested Shell/Panel/Rail/Surface preview), **Typography Scale** (Page/Section/Card/Inline/
Panel titles, body tiers, prose, eyebrow/meta labels, menu labels), **Controls** (buttons, surface
buttons, toggle/tabs, links, inputs, sample RangeField, badges/chips), **Surfaces & Cards**,
**Panel Items**, **Accordion** (section + nested), **Radius System**, **Shell Metrics** (read-only
values), **Dividers** (read-only values), **Font Families** (4 samples), **Chrome Family** (active
badge + description).

![Settings Theme full page](screenshots/sherlock/01-settings-theme-full.png)

### Tests present

`src/app/workbench/AppWorkbenchHost.test.tsx` covers default open, left/right placement + persistence,
toggle, and multi-panel switching; `storage.test.ts` covers migration, save/revert, fork/factory reset,
and CSS var export; `backgroundState.test.ts` covers clamping/rounding for background fields.

---

## 8. Audit observations / quirks (evidence only)

1. **Pill radius default 999px vs slider max 28px** (see §5.4) — value displayed 999px while range
   control is clamped.
2. **Fork To Custom Slot overwrites the other custom slot immediately, no confirmation**; can clobber
   a customized Suyra/Arctic slot.
3. **Template tiles show panel-surface swatch only**, so surface presets are distinguishable but
   Blueberry/Default may look similar in light mode; no per-template description shown in tile
   (description exists in schema data but is not rendered).
4. **Theme tab notes**: section action Reset resets to the active template's **saved** state, not
   factory; Factory Reset buttons are only inside the Themes accordion.
5. **Export CSS is active-mode only**; JSON snapshot includes both modes. No download button, copy
   only.
6. Docs drift: README claims Timeline registers a workbench panel; at this HEAD only Theme Workspace
   registers. `AppWorkbenchHost` supports multi-panel chips.
7. Workbench starts **closed** by default (`defaultOpen: false`); the sidebar Workbench button and
   Settings button open it.
8. No failed-network dependencies; the Vite dev console only logged blocked third-party brand favicons
   under COEP (unrelated to workbench).
