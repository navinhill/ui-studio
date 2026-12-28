# 03 — ui-studio workbench audit (published package 0.1.6)

Repo: `C:\Users\james\projects\software\ui-studio` · HEAD `75079c2` (2026-12-08; tag v0.1.6 at
`87aaef1`) · audited 2026-12-18.

Packages (both version `0.1.6`):
- `@navin_hill/ui-studio` → `packages/ui` — theme engine, theme store, customizer panel, UI
  primitives, shell-surface select.
- `@navin_hill/ui-studio-shell` → `packages/shell` — workstation shell chrome, Settings sheet, AI/IDE
  workbench, dashboards, app registry.

The repo contains **no host app**; the "workbench" is the Settings sheet composition in
`packages/shell/src/shell/settings-sheet.tsx` + `ThemeCustomizerPanel` / `ShellSurfaceSelect` in
`packages/ui/src/customizer/` + `NavCustomization` in `packages/shell/src/shell/`.

> Screenshot method: a temporary Vite harness (since deleted; repo status clean) mounted the real
> `SettingsSheet` from `packages/shell` with real providers (`ThemeStoreProvider`,
> `NavPreferencesProvider`, `AppRegistryProvider` with 6 demo manifests) and the package's own
> `style-*.css` + Tailwind token mapping. The mock page behind the sheet is only a backdrop; the
> sheet, ThemeCustomizerPanel, ShellSurfaceSelect and NavCustomization are unmodified source.

---

## 1. SettingsSheet — exact layout & composition

Source: `packages/shell/src/shell/settings-sheet.tsx` (116 lines).

- **Sheet**: Base UI `Sheet` `side="right"`; content classes `bg-popover w-full gap-0 p-0
  sm:max-w-2xl` → **672px max width**, full height.
- **Overlay**: `overlayClassName="bg-transparent supports-backdrop-filter:backdrop-blur-none"` — no
  dim, no blur, workbench stays visible/watchable live behind the sheet (comment: "the workbench
  stays fully visible so dials preview live as they move").
- **Header** (`h-10`, border-b, px-2 pr-12): `sr-only` title "Studio Settings"; nav
  `aria-label="Settings sections"`, `role="tablist"` with three text tabs:
  **Theme** · **Layout** · **Navigation** (grouped text tabs; active = `bg-accent
  text-accent-foreground`, inactive = muted with hover; each `data-test="settings-tab-<id>"`,
  horizontal overflow scroll). App manifests can append more sections through
  `collectAppSettings(manifests)` (lazy-rendered via `Suspense`; fallback text "This app has not
  exposed a settings surface yet.").
- **Body**: `ScrollArea` (`min-h-0 min-w-0 flex-1`); inner `flex min-w-0 flex-col gap-4 p-4`.
- **Section routing**:
  - `theme` → `<ThemeCustomizerPanel />` (`:102`)
  - `layout` → `<ShellSurfaceSelect />` (`:103`) — **that is the entire Layout tab in ui-studio**
  - `navigation` → `<NavCustomization />` (`:104`)
- **Entry points in the shell**: `customizerOpen` in the theme store; opened by the header gear
  button in `workstation-shell.tsx` (button aria-label "Open Studio settings", toggles
  `setCustomizerOpen`) and the shell `LayoutMenu` ("Theme generator…" entry, plus theme mode toggle
  and siderail collapse). ui-studio's default sidebar avatar menu has Settings/Theme cycle/etc. but
  does not itself open the sheet.
- Unlike Sherlock, this is a **fixed right sheet** — no left/right docking, no placement preference,
  no resizable width, no multi-panel registry, no sidebar trigger from arbitrary routes.

Screenshots (harness):
![ui-studio workbench Theme/Colors](screenshots/ui-studio/01-ui-studio-workbench-theme-colors.png)
![ui-studio sheet clip Theme/Colors](screenshots/ui-studio/01b-ui-studio-sheet-theme-colors.png)

---

## 2. ThemeCustomizerPanel — exact layout & controls

Source: `packages/ui/src/customizer/theme-customizer.tsx` (651 lines, 620 non-blank),
`color-swatch.tsx` (57), `slider-with-input.tsx` (71), plus theme engine files.

Component root: `flex flex-col gap-4`.

### 2.1 Top row (mode + style + preset)

- **ModeToggle** — `role="group" aria-label="Color mode"`, bordered rounded-md container, 3 ghost
  icon-sm buttons with `aria-label` / `aria-pressed`: **Light mode** (Sun), **Dark mode** (Moon),
  **System mode** (Monitor). Active has `bg-accent text-accent-foreground`. Calls `setMode`.
  (Store bug: `setMode` does not persist to `localStorage['admin-theme-mode']`; see §4.)
- Right of the toggle: `grid min-w-0 flex-1 grid-cols-2 gap-2`:
  - **StyleSelect** — Select, `aria-label="Style"`, size sm, w-full. Options: **Custom** (`""`)
    + **Vega, Nova, Maia, Lyra, Mira, Luma, Sera, Rhea** (8 styles from `STYLES` in
    `theme/styles.ts:3`). Trigger shows style title or "Custom". Choosing a style calls
    `setStyle(name)` → applies radius + font-sans/serif/mono token patch for both modes
    (`STYLE_PROFILES` in `theme/style-profile.ts:20`); colors are untouched. Choosing Custom
    sets style `null` without reverting tokens.
  - **PresetSelect** — Select, `aria-label="Theme preset"`. 23 options: **Default** + 22 presets
    (badge-bearing presets sorted alphabetically first, then remaining alphabetical):
    art-deco, caffeine, claude, clean-slate, corporate, elegant-luxury, ghibli-studio, marshmallow,
    marvel, material-design, midnight-bloom, modern-minimal, nature, neo-brutalism, pastel-dreams,
    perplexity, slack, spotify, summer, sunset-horizon, valorant, vs-code. Label shows
    `name (badge)` when a preset has `meta.badge`; default shows "Default". Choosing a preset sets
    `preset` and replaces `styles` with `getPresetThemeStyles(name)`.
- On first load: Style **Custom**, Preset **Default** (default theme state = neutral shadcn light/
  dark tokens).

![Style select open](screenshots/ui-studio/06-ui-studio-style-select-open.png)
![Preset select open](screenshots/ui-studio/07-ui-studio-preset-select-open.png)

### 2.2 Sub-tabs (3-column TabsList)

**Colors** · **Typography** · **Other** (`theme-customizer.tsx:519-523`).

### 2.3 Colors sub-tab

5 groups (2-col grid `gap-x-6 gap-y-1 sm:grid-cols-2`) = **31 ColorSwatch rows**:

| Group | Fields (keys) |
| --- | --- |
| Brand (5) | Primary `primary`, Primary Foreground `primary-foreground`, Secondary `secondary`, Secondary Foreground `secondary-foreground`, Destructive `destructive` |
| Base (6) | Background `background`, Foreground `foreground`, Card `card`, Card Foreground `card-foreground`, Popover `popover`, Popover Foreground `popover-foreground` |
| Other (7) | Muted `muted`, Muted Foreground `muted-foreground`, Accent `accent`, Accent Foreground `accent-foreground`, Border `border`, Input `input`, Ring `ring` |
| Sidebar (8) | Sidebar `sidebar`, Sidebar Foreground `sidebar-foreground`, Sidebar Primary `sidebar-primary`, Sidebar Primary Fg `sidebar-primary-foreground`, Sidebar Accent `sidebar-accent`, Sidebar Accent Fg `sidebar-accent-foreground`, Sidebar Border `sidebar-border`, Sidebar Ring `sidebar-ring` |
| Charts (5) | Chart 1–5 (`chart-1`…`chart-5`) |

Each **ColorSwatch** row (`color-swatch.tsx`): 28px swatch button (relative overflow-hidden, border,
rounded-md, painted with `localValue`) containing an absolute invisible native `<input type="color">`
(normalized to `#rrggbb`; non-hex formats fall back to picker `#000000`), truncated label
(`text-muted-foreground text-xs flex-1`), and text input `h-7 w-28` font-mono text-xs. Edits call
`setColor`:
- If key is a style key (not possible from Colors tab) → `updateBoth`.
- Otherwise `updateModeStyles(mode, { [key]: colorFormatter(value, 'oklch') })` → **writes only
  the resolved current mode** (in `system` mode resolves via `matchMedia`).
- Default values: see `theme/config.ts` — light background `oklch(1 0 0)`, foreground
  `oklch(0.141 0.005 285.823)`, primary `oklch(0.21 0.006 285.885)`, destructive
  `oklch(0.577 0.245 27.325)`, border/input `oklch(0.92 0.004 286.32)`, charts as shadcn defaults;
  dark values in `defaultDarkThemeStyles`.

![Colors (all 31 rows fit)](screenshots/ui-studio/01b-ui-studio-sheet-theme-colors.png)
![Colors bottom + saved footer](screenshots/ui-studio/01d-ui-studio-sheet-theme-colors-bottom.png)

### 2.4 Typography sub-tab

- **Sans**, **Serif**, **Mono** `FontSelect` rows: label w-12 text-xs muted on the left, Select
  trigger `aria-label="<label> font"` w-full; options: **System** plus font names from
  `sansSerifFonts` / `serifFonts` / `monoFonts` (`theme/fonts.ts`); each option label is rendered
  in that font family. Options are applied to **both** modes via `updateBoth({ [fontKey]: value })`.
  - `getAppliedThemeFont` matches the stored CSS stack back to a font key for display.
  - Observed option sets (from `fonts.ts`):
    - **Sans**: System + 14 — Inter, Roboto, Open Sans, Geist, Poppins, Montserrat, Outfit, Plus
      Jakarta Sans, DM Sans, Nunito, Source Code Pro, Lato, Gabriela, Delius Swash Caps. (Note
      `Source Code Pro` is in the sans list but maps to a monospace stack; `IBM Plex Sans` exists
      in `fonts` but is omitted from `sansSerifFontNames`; `Barlow` is listed in names but has no
      `fonts` entry so it is filtered out.)
    - **Serif**: System + 12 — Merriweather, Playfair Display, Lora, Geist, Source Serif 4, Libre
      Baskerville, Space Grotesk, PT Serif, Nunito, Lato, Gabriela, Delius Swash Caps.
    - **Mono**: System + 7 — JetBrains Mono, Fira Code, Source Code Pro, Geist Mono, IBM Plex Mono,
      Roboto Mono, Space Mono. (`Delius Swash Caps` is in the mono names list but missing from
      `fonts`, so filtered.)
- **Letter Spacing** `SliderWithInput`: label left; right: number input (h-6 w-18) + unit `em`;
  range below. min **-0.25**, max **0.25**, step **0.025**, default **0em** from
  `defaultThemeState`; writes both modes (`updateBoth({ 'letter-spacing': `${v}em` })`).
- No display/label roles, no per-role size/weight/tracking/leading adjustments, no global size/
  weight scale, no typography preview.

![Typography](screenshots/ui-studio/02b-ui-studio-sheet-theme-typography.png)

### 2.5 Other sub-tab

| Control | Component | Min | Max | Step | Unit | Default | Write scope |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Radius | SliderWithInput | 0 | 2.5 | 0.025 | rem | 0.625 | both modes |
| Spacing | SliderWithInput | 0.15 | 0.35 | 0.01 | rem | 0.25 | both modes |
| Shadow → Color | ColorSwatch | — | — | — | — | hsl(0 0% 0%) | both modes |
| Shadow → Opacity | SliderWithInput | 0 | 1 | 0.01 | (none) | 0.1 | both modes |
| Shadow → Blur | SliderWithInput | 0 | 50 | 0.5 | px | 3 | both modes |
| Shadow → Offset Y | SliderWithInput | -50 | 50 | 0.5 | px | 1 | both modes |

- Values are read from the current resolved mode's styles but written to both modes.
- `ThemeStyleProps` (`theme/types.ts`) also defines `shadow-spread` and `shadow-offset-x`; neither
  is exposed in the UI. `ThemeStyleProps` has no background-pattern, surface-layer, divider,
  geometry, density, chrome, or graph-palette fields at all.
- `SliderWithInput` is a custom range+number control (Base UI `Slider` + Input + Label) with unit
  suffix; each instance syncs local state via `useEffect`.

![Other](screenshots/ui-studio/03b-ui-studio-sheet-theme-other.png)

### 2.6 Saved themes footer (`SavedThemes`, `theme-customizer.tsx:403`)

Rendered below every sub-tab, `border-t pt-3`:
- **Theme name** Input (h-8 flex-1, placeholder "Theme name", aria-label "Theme name").
- **Save theme** icon button (ghost icon-sm, LibrarySave icon): rejects blank; normalizes name
  (trim, lowercase, whitespace→hyphen); rejects `default` and duplicates; on success appends
  `{ name, styles }` to `savedThemes` and toasts `Theme "<name>" saved`; duplicate toasts
  **"Name already exists"**. (The toast is the only error feedback; no inline error state.)
- Divider (`bg-border h-5 w-px`).
- **Copy theme CSS** icon button → Dialog:
  - Title **Theme variables**, description **"Copy these CSS variables to use your theme elsewhere."**
  - Format Select (aria-label "Format", size sm, w-fit): **OKLCH** (default), **HSL**, **RGB**,
    **HEX**.
  - Scrollable bordered `<pre>` (bg-muted/40, max-h-80, p-4, font-mono text-xs) with generated CSS
    (`:root {…}` for light + `.dark {…}` for dark via `generateThemeCode` in
    `theme/theme-style-generator.ts`) and a floating copy icon button (Check icon + toast "Theme
    variables copied" + resets after 1500ms).
- **Reset theme to default** icon button (RotateCcw): calls store `resetToDefault()` (preset null,
  style null, styles defaultThemeState, shellSurfaces default; **keeps savedThemes**) + toast "Theme
  reset to default".
- Saved list (when non-empty): rows with clickable name (calls `applySavedTheme(name)` +
  `setStyles(t.styles)`, toast `Theme "<name>" applied`) and an X delete button revealed on hover
  (aria-label `Delete <name>`; removes entry, clears preset if it matched).

Flow captured: saved "Audit Sample" row appears; Copy CSS modal:
![Saved theme](screenshots/ui-studio/08b-ui-studio-sheet-saved-theme.png)
![Copy CSS dialog](screenshots/ui-studio/09-ui-studio-copy-theme-css-dialog.png)

---

## 3. Layout tab — ShellSurfaceSelect (entire tab)

Source: `packages/ui/src/customizer/shell-surface-select.tsx` (53 lines) +
`packages/ui/src/theme/shell-surfaces.ts` (71 lines, 63 non-blank).

- Layout tab in ui-studio's `SettingsSheet` is **only** `<ShellSurfaceSelect />` (no shell layout
  preference rows, unlike Eucordia).
- 8 rows (label left, 2-option button group right, h-7 px-2 text-xs, active = secondary + border +
  font-medium, `aria-pressed`, `aria-label="<Region>: <Option>"`):
  1. **Navigation rail** (`nav`)
  2. **Header** (`header`)
  3. **Chat panel** (`chat`)
  4. **Content** (`content`)
  5. **Context panel** (`context`)
  6. **Terminal** (`terminal`)
  7. **Status bar** (`status`)
  8. **Context rail** (`rail`)
- Options per row: **Seamed** (`seamed`) / **Floating** (`floating`); **all default to Seamed**
  (`DEFAULT_SHELL_SURFACES`, `shell-surfaces.ts:51`).
- Store: `shellSurfaces` persisted inside `localStorage['admin-theme']` via `setShellSurface`;
  provider writes `data-surface-<region>` on `<html>` plus `data-shell-floating="true"` when any
  region floats (`hasFloatingSurface` / `shellSurfaceAttribute`, `shell-surfaces.ts:62-71`).
- Comment in `shell-surface-select.tsx` says "reused by both the theme generator and the settings
  sheet (no forks)" — in this HEAD it is only imported by `SettingsSheet`; the theme generator does
  not contain it.

![Layout tab](screenshots/ui-studio/04b-ui-studio-sheet-layout.png)

---

## 4. Navigation tab — NavCustomization

Source: `packages/shell/src/shell/nav-customization.tsx` (same component Eucordia uses). Rows built
from `useAppManifests()`; state in `nav-preferences-store` (localStorage persistence, versioned).
Each row: drag handle (dnd-kit sortable), title text Input, icon Select (Default + `NAV_ICON_NAMES`),
show/hide eye button; grouped by manifest group; dimmed hidden rows; footer reset icon. In the
harness (6 demo manifests) it renders Command/Planning/Studios groups with Home, Guests, Vendors,
Messages, Gallery, AI & MCP:
![Navigation tab](screenshots/ui-studio/05b-ui-studio-sheet-navigation.png)

---

## 5. Theme engine shipped in ui-studio 0.1.6

- **Presets** (`packages/ui/src/theme/presets.ts`, 74KB): `presets` record has **22 presets**:
  marshmallow, art-deco, vs-code, spotify, summer, material-design, marvel, valorant, ghibli-studio,
  modern-minimal, nature, elegant-luxury, neo-brutalism, pastel-dreams, clean-slate, midnight-bloom,
  sunset-horizon, claude, caffeine, corporate, slack, perplexity. Each preset is light/dark
  `Partial<ThemeStyleProps>` token sets (+ optional `meta.badge`). **Default** is not in the record;
  it is `defaultThemeState`.
- **Styles** (`theme/styles.ts`, `theme/style-profile.ts`): 8 styles (vega, nova, maia, lyra, mira,
  luma, sera, rhea) with title/description; `STYLE_PROFILES` maps each to `{radius, font-sans,
  font-serif, font-mono}`. The 8 `style-*.css` files (~76–77KB each) define `.style-* .cn-*`
  component-appearance sheets but **no code applies a `.style-*` class**, so in practice Style only
  changes radius + font tokens.
- **Theme values** (`theme/types.ts`): 31 color tokens + `font-sans/serif/mono`, `radius`,
  `shadow-color/opacity/blur/spread/offset-x/offset-y`, `letter-spacing`, `spacing` (index
  signature tolerates extra keys). `COMMON_STYLES` (`theme/config.ts`) lists non-color vars
  applied as-is; remaining keys converted to OKLCH.
- **Theme generator/export** (`theme/theme-style-generator.ts`): `generateThemeCode(styles, format)`
  emits `:root` light + `.dark` dark declarations for all token keys plus shadow var block and
  optional tracking vars (`--tracking-tighter/tight/normal/wide/wider/widest` derived from
  `--tracking-normal` when letter-spacing is not `0em`). Supports 4 color formats via
  `colorFormatter` (chroma-js; `hsl | rgb | oklch | hex`, default oklch).
- **Shadows** (`theme/shadows.ts`): `getShadowMap` composes 9 shadow scales (2xs, xs, sm, base,
  md, lg, xl, 2xl) from the single shadow color/opacity/blur/spread/offset-x/offset-y set.
- **Shell surfaces** (`theme/shell-surfaces.ts`): 8 regions (see §3), two treatments per region,
  default all seamed; provider writes attributes; shell CSS is shipped by consumers (e.g. Eucordia
  `shell.css`).
- **Theme store** (`store/theme-store.ts`, 268 lines, 243 non-blank):
  - Persisted `admin-theme`: `{ preset, style, styles, shellSurfaces, savedThemes }`.
  - Mode key constant `admin-theme-mode` is **read** in `readMode()` but `setMode` only sets
    in-memory state and nothing writes the key — **mode is not persisted by the package**.
  - `savedThemes` entries are `{ name, styles }`; `saveTheme` returns boolean; no limit on count.
  - `resetToDefault` retains `savedThemes`.
  - `hasStateChanged` compares `styles` JSON to default.
- **Theme provider** (`store/theme-provider.tsx`): applies `data-theme-mode`, `.dark`, colorScheme,
  surface attributes, common vars, color vars as OKLCH, and shadow vars on the document root; listens
  to `prefers-color-scheme` only for applying `system` mode (no persisted mode).
- **Settings sheet** as a shell surface is composed by the host; ui-studio shell's
  `WorkstationShell` owns the header gear + `LayoutMenu` + `SettingsSheet`; the shell also has
  `ThemeSync` (iframe attribute mirroring) and `ThemeBootScript` (preference attrs from cookies/
  localStorage; dark class from data-theme-mode only).

---

## 6. Findings specific to ui-studio (beyond missing controls)

1. **No persistence for light/dark/system mode**: `setMode` doesn't write `admin-theme-mode`;
   reloading resets to `readMode()` default (`light` unless something else wrote the key). Eucordia
   patched this in its vendored copy.
2. **Style CSS sheets are dead weight at runtime**: imported by Eucordia's app.css but no `.style-*`
   class is applied anywhere; Style only changes radius + fonts via token patch.
3. **Color fields are mode-scoped; typography/spacing/radius/shadow are both-modes**. `setColor`
   uses `updateModeStyles(mode, …)`; Slider/Swatch handlers for shadow and shape use
   `updateBoth`. A value read in light mode is written to both light and dark, overwriting dark.
4. **Long OKLCH values truncate** in the `w-28` token inputs; no title/tooltip or copy affordance.
5. **Shadow Spread and Offset X** exist in the type/config but are not exposed.
6. **Font list inconsistencies**: Barlow listed without stack (filtered out); IBM Plex Sans has a
   stack but not offered as Sans; Delius Swash Caps listed as mono without stack (filtered out);
   Source Code Pro offered in both Sans and Mono lists.
7. **Comment drift**: `ShellSurfaceSelect` claims reuse in the theme generator (not true at HEAD).
8. **No shell geometry/density/divider/background/surface-layer/chrome/radius-tier controls** exist
   anywhere in the ui-studio schema or store — this is a model gap, not just hidden UI.
9. **No app-level workbench host**: SettingsSheet is a right-side modal Sheet only; no left/right
   dock, no placement persistence, no multi-panel host, no global sidebar trigger (ui-studio shell
   puts the trigger in header gear + LayoutMenu).
10. **Per-role typography model absent**: only 3 font tokens (sans/serif/mono) + letter-spacing;
    no UI/Display/Label/Mono role assignments, size/weight/tracking/leading profiles, or global
    scale.

## 7. Screenshot index

| File | What it shows |
| --- | --- |
| `ui-studio/01-ui-studio-workbench-theme-colors.png` | Full harness viewport, Theme/Colors |
| `ui-studio/01b-ui-studio-sheet-theme-colors.png` | Sheet clip, Theme/Colors (all 31 fields + footer) |
| `ui-studio/01c-…`, `01d-…` | Theme/Colors scrolled to bottom |
| `ui-studio/02-ui-studio-workbench-theme-typography.png`, `02b-…` | Typography sub-tab |
| `ui-studio/03-ui-studio-workbench-theme-other.png`, `03b-…` | Other sub-tab |
| `ui-studio/04-ui-studio-workbench-layout.png`, `04b-…` | Layout tab = ShellSurfaceSelect (8 regions) |
| `ui-studio/05-ui-studio-workbench-navigation.png`, `05b-…` | Navigation tab (harness demo manifests) |
| `ui-studio/06-ui-studio-style-select-open.png` | Style options dropdown |
| `ui-studio/07-ui-studio-preset-select-open.png` | Preset options dropdown (23 entries) |
| `ui-studio/08-ui-studio-saved-theme.png`, `08b-…` | Saved theme row |
| `ui-studio/09-ui-studio-copy-theme-css-dialog.png` | Copy CSS dialog (over sheet + mock backdrop) |
| `ui-studio/10-ui-studio-workbench-dark-mode.png`, `10b-…` | Sheet in dark mode |
