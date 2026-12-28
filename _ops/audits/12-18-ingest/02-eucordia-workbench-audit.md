# 02 — Eucordia workbench audit (Design Studio / Studio Settings sheet)

Repo: `C:\Users\james\projects\software\eucordia` · HEAD `34b1ea4` (2026-12-17) · audited 2026-12-18.

## 0. What the workbench is in this checkout

The app-level theme workbench is the **Settings sheet** opened from the sidebar avatar menu. It is
built from Eucordia's vendored `packages/ui-shell` (`@navin_hill/ui-studio-shell` 0.1.6) and
`packages/ui-studio` (`@navin_hill/ui-studio` 0.1.6):

- `packages/ui-shell/src/shell/workstation-shell.tsx:103` renders
  `<SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />`, with open state from
  `useTheme((s) => s.customizerOpen)`.
- `packages/ui-shell/src/shell/settings-sheet.tsx:45` renders the sheet: sections **Theme**,
  **Layout**, **Navigation** (+ any app-contributed settings sections from the registry).
- **Theme** → `<ThemeCustomizerPanel />` from `@navin_hill/ui-studio/customizer`
  (`settings-sheet.tsx:114`).
- **Layout** → Eucordia-specific `<ShellLayoutPreferences />` + `<ShellSurfaceSelect />`
  (`settings-sheet.tsx:115-122`, helper at `:141`).
- **Navigation** → `<NavCustomization />` (`settings-sheet.tsx:123`).
- `apps/web/src/routes/_admin.tsx:146` mounts `ThemeStoreProvider` at the admin shell root; the
  sheet lives inside `WorkstationShell`.

### Entry points (live observed)

At this HEAD the avatar menu is (screenshot 02): **Profile · Settings · Preferences · UI Studio ·
Dark Mode · Sign out** (mode label switches to Light Mode in dark mode). It is **not** literally
"Design Studio" anywhere in the checkout:

- **Preferences** and **UI Studio** are two separate menu items that both call
  `setCustomizerOpen(true)` → open the same Settings sheet
  (`packages/ui-shell/src/shell/sidebar-profile.tsx:152-159`).
- **Settings** navigates to `/<slug>/settings-ai-mcp`; **Profile** navigates to `/studio`.
- `packages/ui-shell/src/shell/layout-menu.tsx` also calls `setCustomizerOpen` but `LayoutMenu` is
  defined and never rendered anywhere in Eucordia (grep shows only its definition at line 76).

![Eucordia studio home with shell](screenshots/eucordia/01-eucordia-studio-home.png)
![Avatar menu](screenshots/eucordia/02-eucordia-avatar-menu.png)

> Capture note: the admin shell requires auth + a real wedding row. For screenshots only, the two
> read endpoints (`/api/weddings/by-slug/demo`, `/api/weddings/<id>/home`) were intercepted in
> headless Chrome with a harmless fake workspace; no DB writes. All UI is the real app + real
> vendored packages.

### Secondary surface — wedding `Theme Studio` (not the app workbench)

`apps/web/src/routes/_admin/$slug/theme.tsx` is the per-wedding theme editor. It mounts its own
isolated store: `<ThemeStoreProvider storageKey="eucordia-wedding-theme">` (`:19`) and embeds the
same `<ThemeCustomizerPanel />` (`:88`), plus 3 layout variant buttons (editorial/estate/gallery)
and a **Publish Theme** button that PUTs `/api/weddings/:id/theme`. It is a separate surface by
design (per the standing rule, not to be conflated with the shell's Design Studio) but because it
uses the same ui-studio panel it inherits every missing dial listed below.

![Wedding Theme Studio route](screenshots/eucordia/14-eucordia-wedding-theme-studio.png)

---

## 1. Byte-for-byte comparison with ui-studio

Vendored source: `eucordia/packages/ui-studio/src` vs `ui-studio/packages/ui/src`.
**Every file is byte-identical except three:**

1. `store/theme-provider.tsx` — adds optional `storageKey` prop passed to
   `createThemeStore(storageKey)`; `ThemeMode` exported as type only.
2. `store/theme-store.ts` — `readStorage/writeStorage/createThemeStore` accept `storageKey`;
   `setMode` now persists `localStorage['admin-theme-mode']` and writes the
   `eucordia-theme` cookie (`Path=/; Max-Age=31536000; SameSite=Lax`, plus
   `; Domain=.eucordia.org` on eucordia.org hosts).
3. `theme/shell-surfaces.ts` — `ShellRegion` reduced from 8 regions to **3** (`nav`, `chat`,
   `content`); labels only Navigation rail / Chat panel / Content; defaults **all floating**
   (ui-studio defaults all seamed).

**`packages/ui-studio/src/customizer/theme-customizer.tsx` SHA-256 is identical in both repos:
`2270C29F652A68143F41E7889CAD99D2F7138C905D8376CAEF1D37BCD6B2852B`** (19,634 bytes). Same for
`color-swatch.tsx`, `slider-with-input.tsx`, `shell-surface-select.tsx`, the theme engine
(`presets.ts`, `themes.ts`, `fonts.ts`, `config.ts`, `color-converter.ts`,
`theme-style-generator.ts`, `styles.ts`, `style-profile.ts`, all 8 `style-*.css`).

`packages/ui-shell/src/shell/settings-sheet.tsx` differs from ui-studio's version:
- Layout tab wraps `ShellLayoutPreferences` + a divider (`border-t pt-4`) + `ShellSurfaceSelect`
  in `flex flex-col gap-5` (202 lines vs ui-studio's 116).
- Adds `ShellLayoutPreferences` rows (see §3).
- Imports Eucordia's four layout preference option sets from `../lib/preferences/layout`.

Shell context differences (not the workbench panel itself): Eucordia's `WorkstationShell` is a
custom flat rail + Smart Overlay shell (no top header, no terminal/context/status regions), so the
shell-surface selector has only 3 regions. Eucordia's `sidebar-profile.tsx` is rewritten with
TanStack Router + Preferences/UI Studio entries.

---

## 2. Exact sheet layout

Source: `packages/ui-shell/src/shell/settings-sheet.tsx`, `packages/ui-studio/src/customizer/`.

- **Sheet**: `side="right"`, full viewport height, `bg-popover w-full gap-0 p-0 sm:max-w-2xl`
  (max width **672px**; full width on small screens).
- **Overlay**: explicitly clear — `overlayClassName="bg-transparent
  supports-backdrop-filter:backdrop-blur-none"` (no dim, no blur; the workbench behind stays
  visible and live-previewable). The avatar-menu screenshot shows the sheet over the home page.
- **Header** (`h-10 min-h-0 flex-row items-center gap-2 border-b px-2 py-0 pr-12`):
  - left: grouped text tabs, `role="tablist"`, `aria-label="Settings sections"`:
    **Theme**, **Layout**, **Navigation** (active = `bg-accent text-accent-foreground`, inactive
    `text-muted-foreground`; each `data-test="settings-tab-<key>"`, tabs are scrollable
    horizontally). App-registered settings sections (via `collectAppSettings(manifests)`) append
    after these three.
  - right: close **X** from `SheetContent`; title is `sr-only` "Studio Settings".
- **Body**: `ScrollArea` `min-h-0 min-w-0 flex-1`; inner container `flex min-w-0 flex-col gap-4 p-4`.
  Content is top-aligned; rest of the sheet is empty white when content is short.

### Default state (live capture)

- Sheet opens on **Theme** tab.
- Mode: light (sun icon active); Style: **Custom**; Preset: **Default**.
- Theme sub-tabs: **Colors** (active) / Typography / Other.
- Saved themes area: empty (no saved rows).

![Sheet — Theme/Colors](screenshots/eucordia/03b-eucordia-sheet-theme-colors-top.png)

---

## 3. Controls inventory (live verified)

### 3.1 Theme tab → top row

| Control | Type | Options / range | Observed default |
| --- | --- | --- | --- |
| Mode toggle | 3 icon buttons (Sun/Moon/Monitor), `role="group" aria-label="Color mode"` | Light mode / Dark mode / System mode | Light |
| Style select | Select, `aria-label="Style"` | **Custom** + 8 styles: Vega, Nova, Maia, Lyra, Mira, Luma, Sera, Rhea | Custom |
| Theme preset select | Select, `aria-label="Theme preset"` | **Default** + 22 presets (badge presets sorted first alphabetically, then rest): art-deco, caffeine, claude, clean-slate, corporate, elegant-luxury, ghibli-studio, marshmallow, marvel, material-design, midnight-bloom, modern-minimal, nature, neo-brutalism, pastel-dreams, perplexity, slack, spotify, summer, sunset-horizon, valorant, vs-code | Default |

- Choosing a preset calls `setPreset(name)` + `setStyles(getPresetThemeStyles(name))`.
- Choosing a style applies `getStyleTokenPatch(style)` — radius + font-sans/serif/mono for both
  modes; it does not change colors. Choosing **Custom** sets style `null` (no token reset).
- Option lists observed live in the open dropdowns:
  ![Style select open](screenshots/eucordia/12-eucordia-style-select-open.png)
  ![Preset select open](screenshots/eucordia/13-eucordia-preset-select-open.png)

### 3.2 Theme tab → **Colors** sub-tab

5 groups, 2-column grid (`sm:grid-cols-2`, gap-x-6 gap-y-1) of dense **ColorSwatch** rows. Each row =
28px color swatch (transparent native `<input type="color">` overlay) + muted label + text input
(`w-28`, h-7, font-mono text-xs). **31 color fields** total:

| Group | Fields (labels exact as rendered) |
| --- | --- |
| Brand (5) | Primary, Primary Foreground, Secondary, Secondary Foreground, Destructive |
| Base (6) | Background, Foreground, Card, Card Foreground, Popover, Popover Foreground |
| Other (7) | Muted, Muted Foreground, Accent, Accent Foreground, Border, Input, Ring |
| Sidebar (8) | Sidebar, Sidebar Foreground, Sidebar Primary, Sidebar Primary Fg, Sidebar Accent, Sidebar Accent Fg, Sidebar Border, Sidebar Ring |
| Charts (5) | Chart 1, Chart 2, Chart 3, Chart 4, Chart 5 |

- Color values are normalized to OKLCH on change via `colorFormatter(value, 'oklch')`; edits apply
  only to the **currently resolved mode** (`updateModeStyles`), except font/radius/spacing/letter
  spacing keys which apply to both modes.
- Live defaults shown: Primary `oklch(0.21 0.006 285.885)`, Primary Foreground `oklch(0.985 0 0)`,
  Secondary `oklch(0.967 0.001 286.375)`, Secondary Foreground `oklch(0.21 0.006 285.885)`,
  Destructive `oklch(0.577 0.245 27.325)`, Background/Card/Popover `oklch(1 0 0)`,
  Foreground/Card Foreground/Popover Foreground `oklch(0.141 0.005 285.823)`, Muted/Accent
  `oklch(0.967 0.001 286.375)`, Muted Foreground `oklch(0.552 0.016 285.938)`,
  Border/Input `oklch(0.92 0.004 286.32)`, Ring `oklch(0.705 0.015 286.067)`, Charts 1–5
  `oklch(0.646 0.222 41.116)`, `oklch(0.6 0.118 184.704)`, `oklch(0.398 0.07 227.392)`,
  `oklch(0.828 0.189 84.429)`, `oklch(0.769 0.188 70.08)`.
- Visual note: the text inputs are too narrow to display full `oklch(...)` values; all long values
  are visibly clipped inside the input (e.g. `oklch(0.21 0.0…`). Values are still editable.

All 31 rows fit in one 1100px-tall viewport at 1600px width — no scrolling required in the capture:
![Colors full](screenshots/eucordia/03b-eucordia-sheet-theme-colors-top.png)
![Saved themes footer](screenshots/eucordia/05b-eucordia-sheet-theme-colors-bottom.png)

### 3.3 Theme tab → **Typography** sub-tab

| Control | Type | Range/options | Observed default |
| --- | --- | --- | --- |
| Sans | Font select | System + 14 sans entries (Inter, Roboto, Open Sans, Geist, Poppins, Montserrat, Outfit, Plus Jakarta Sans, DM Sans, Nunito, Source Code Pro, Lato, Gabriela, Delius Swash Caps) | System |
| Serif | Font select | System + 12 entries (Merriweather, Playfair Display, Lora, Geist, Source Serif 4, Libre Baskerville, Space Grotesk, PT Serif, Nunito, Lato, Gabriela, Delius Swash Caps) | System |
| Mono | Font select | System + 7 entries (JetBrains Mono, Fira Code, Source Code Pro, Geist Mono, IBM Plex Mono, Roboto Mono, Space Mono) | System |
| Letter Spacing | SliderWithInput (range + number) | -0.25 … 0.25, step 0.025, unit `em` | 0 em |

- Fonts are applied to **both** modes (`updateBoth`) and show option names in their own typeface.
- On first load style is `null` (Custom), so the selects display **System** even though the default
  theme state contains Geist font stacks. Choosing a Style (e.g. Vega) fills the font tokens and
  the selects show the chosen fonts.
- Only 3 font roles exist here; no Display/Label roles, no size/weight/tracking/leading adjustments,
  no global scale, no preview.

![Typography](screenshots/eucordia/06b-eucordia-sheet-theme-typography.png)

### 3.4 Theme tab → **Other** sub-tab

| Control | Type | Min | Max | Step | Unit | Observed default |
| --- | --- | --- | --- | --- | --- | --- |
| Radius | SliderWithInput | 0 | 2.5 | 0.025 | rem | 0.625 |
| Spacing | SliderWithInput | 0.15 | 0.35 | 0.01 | rem | 0.25 |
| Shadow → Color | ColorSwatch (picker + text) | — | — | — | — | hsl(0 0% 0%) |
| Shadow → Opacity | SliderWithInput | 0 | 1 | 0.01 | — | 0.1 |
| Shadow → Blur | SliderWithInput | 0 | 50 | 0.5 | px | 3 |
| Shadow → Offset Y | SliderWithInput | -50 | 50 | 0.5 | px | 1 |

- 6 numeric sliders in total for the whole Theme tab (all here + Letter Spacing in Typography).
- `shadow-spread` and `shadow-offset-x` exist in `ThemeStyleProps` (`types.ts`) but are **not
  exposed** in the panel.
- Shadow Color/Opacity/Blur/Offset Y and Radius/Spacing read from the current resolved mode but
  write to **both** modes (`updateBoth`); letter-spacing behaves the same way.

![Other](screenshots/eucordia/07b-eucordia-sheet-theme-other.png)

### 3.5 Theme tab → Saved themes footer (below the sub-tabs, always present)

Single row (`border-t pt-3`):
- **Theme name** text input (flex-1, h-8, placeholder "Theme name", aria-label "Theme name").
- **Save theme** icon button (Save icon; ghost, icon-sm). Saves current `styles` under the entered
  name after normalizing (lowercase, spaces → hyphens); rejects empty, reserved name "default",
  and duplicates. Toasts: `Theme "<name>" saved` or `Name already exists`.
- Vertical divider.
- **Copy theme CSS** icon button → opens a modal Dialog:
  - Title **Theme variables**, description "Copy these CSS variables to use your theme elsewhere."
  - Format select (aria-label "Format"): **OKLCH** (default), HSL, RGB, HEX.
  - Scrollable `<pre>` code box (max-h-80) with generated `:root` (light) and `.dark` CSS
    declarations + floating copy icon button (toggles Check icon, toasts "Theme variables copied").
  - Dialog close X.
- **Reset theme to default** icon button (RotateCcw) → `resetToDefault()` (clears preset/style,
  resets styles + shellSurfaces to defaults, keeps savedThemes) + toast "Theme reset to default".
- Saved theme list (only when savedThemes.length > 0): each row = clickable name (applies saved
  styles, sets preset to name, toast `Theme "<name>" applied`) + hover-revealed **X** delete icon
  (aria-label `Delete <name>`).

Flow captured live: typed "Audit Sample" → saved → row appeared; opened Copy CSS dialog:
![Saved theme row](screenshots/eucordia/10b-eucordia-sheet-saved-theme.png)
![Copy theme CSS dialog](screenshots/eucordia/11-eucordia-copy-theme-css-dialog.png)

---

## 4. Layout tab (Eucordia-specific; 14 segmented buttons)

Source: `packages/ui-shell/src/shell/settings-sheet.tsx:115-122` + `ShellLayoutPreferences`
(`:141-196`) + `ShellSurfaceSelect`; option definitions in
`packages/ui-shell/src/lib/preferences/layout.ts`, defaults in `preferences-config.ts`.

**ShellLayoutPreferences** — 4 rows, label left, 2-option segmented control right (h-7 px-2.5 text-xs,
active = secondary + border + medium):

| Row label | Preference key | Options | Default | Persistence |
| --- | --- | --- | --- | --- |
| Navigation | `nav_placement` | Side Rail / Top Rail | Side Rail (`side`) | client cookie + data attr `data-nav-placement` |
| Collapsed Rail | `siderail_collapse` | Icons / Hidden | Icons | client cookie + `data-siderail-collapse` |
| Overlay Surface | `overlay_mode` | Dialogue / Sheet | Dialogue | client cookie + `data-overlay-mode` |
| Sheet Layout | `sheet_push` | Float Over / Shift Content | Float Over (`overlay`) | client cookie + `data-sheet-push` |

Below a `border-t` divider: **ShellSurfaceSelect** — 3 rows, each with Seamed / Floating:
- **Navigation rail** (default **Floating**)
- **Chat panel** (default **Floating**)
- **Content** (default **Floating**)

(These 3 regions and floating defaults come from Eucordia's forked
`packages/ui-studio/src/theme/shell-surfaces.ts`; ui-studio itself ships 8 regions default Seamed.)

![Layout tab](screenshots/eucordia/08b-eucordia-sheet-layout.png)

---

## 5. Navigation tab

Source: `packages/ui-shell/src/shell/nav-customization.tsx` (identical to ui-studio's copy, driven
by `useAppManifests()` + `useNavPreferencesStore`). Eucordia's manifests are defined in
`apps/web/src/routes/_admin.tsx` — **10 items across 4 groups**:

- **Command**: Home
- **Planning**: Guests, Messages, Vendors
- **Keepsakes**: Gifts, Guestbook, Gallery, Kiosk
- **Studios**: 3D Venue, Try-on

Each row: drag handle (`GripVertical`, `aria-label="Reorder <title>"`, dnd-kit sortable), title
text Input (`aria-label="Rename <title>"`), icon Select (`aria-label="Icon for <title>"`, options =
Default + `NAV_ICON_NAMES`, shows current icon + name), show/hide eye button
(`aria-label="Hide/Show <title>"`). Footer: border-t + reset icon button on right. Rows are grouped
by manifest group; hidden rows stay listed dimmed.

![Navigation tab](screenshots/eucordia/09b-eucordia-sheet-navigation.png)

---

## 6. Persistence and live wiring

- Theme state persists to `localStorage['admin-theme']` (styles light/dark, preset, style,
  shellSurfaces, savedThemes). Mode persists to `localStorage['admin-theme-mode']` **and** the
  cross-subdomain cookie `eucordia-theme` (Eucordia patch; ui-studio's original store did not
  persist mode at all).
- `ThemeStoreProvider` applies on change (`packages/ui-studio/src/store/theme-provider.tsx`):
  - `data-theme-mode`, `.dark` class, `color-scheme` on `<html>`
  - per-region `data-surface-nav|chat|content` + `data-shell-floating` (any region floating ⇒
    gutters; styled by `apps/web/src/styles/shell.css`)
  - all color tokens as OKLCH CSS variables, common tokens (fonts/radius/spacing/letter-spacing/
    shadow values), and generated shadow vars.
- `ThemeStoreProvider` at `_admin.tsx:146` wraps the entire admin shell, so changes preview live
  behind the sheet (no dim/blur).
- Eucordia imports all 8 `style-*.css` component-appearance sheets in
  `apps/web/src/styles/app.css:3-10`, but no element is ever given a `.style-*` class; Style
  selection only applies the radius+font token patch (`setStyle` → `getStyleTokenPatch`).
- Layout preferences persist via client cookies (`preferences-store`), applied as data attributes
  by the boot script + provider; nav preferences persist via localStorage
  (`nav-preferences`).
- Wedding editor isolation: `storageKey="eucordia-wedding-theme"` keeps its theme state separate
  from the app's `admin-theme`.

---

## 7. Dial inventory and how it compares to Sherlock (evidence baseline)

| Family | Eucordia Design Studio (live count) | Sherlock workbench |
| --- | --- | --- |
| Numeric sliders | **6** (Letter Spacing, Radius, Spacing, Shadow Opacity, Blur, Offset Y) + paired number inputs | **44** visible sliders (80 numeric parameters per mode incl. per-graph/per-surface/per-role values) |
| Color fields | **32** (31 semantic tokens + shadow color), each picker + raw OKLCH/HSL text | HSL triples for accent (3), 4 graphs × (hue/lightness/chroma/opacity), 4 surfaces × 4, background layer + 9 numeric, divider tone 3 |
| Font selects | 3 (Sans / Serif / Mono) | 4 role selects (UI / Display / Labels / Data Text) with 10/10/6/5 options + 4 adjust sliders per role + 2 global scale sliders + preview |
| Selects | Style (9 incl Custom), Preset (23 incl Default), Format (4 in Copy dialog) | Background variant (4), per-role font, graph/surface/role selector grids |
| Theme library | 22 presets + 8 style profiles + named saved themes (localStorage) | 12 full-theme templates incl. Blueberry/8 surface presets/2 custom slots + fork + factory reset active/all + Save/Revert drafts |
| Layout/shell controls | 4 preference rows (2-option) + 3 shell surface regions (2-option) | 5 geometry sliders + 2 rendering sliders + 7 divider sliders + 4 radius sliders + 3 chrome options |
| Export | Copy CSS dialog (OKLCH/HSL/RGB/HEX) | Token Snapshot JSON + Resolved CSS (active mode) + 11 palette swatches, all with Copy |
| Host | Right sheet, max-w-2xl, no dim/blur, 3 sections + app sections | Dockable left/right workbench panel, persisted placement, width from shell token, sidebar trigger on every page, multi-panel-capable host |

**Missing vs Sherlock:** 38 of Sherlock's 44 sliders are absent (86%); all of the rotary/parametric
families below are absent:
- Accent HSL (3 sliders) — replaced by raw token editing.
- Graph palette (4 graphs × 4 = 16 sliders) + Derive From Accent — only 5 raw chart colors exist.
- Background system (1 variant select + 9 sliders).
- Surface stack (4 layers × 4 = 16 sliders) + stack preview + Match Accent Hue.
- Chrome family (3 options).
- Shell geometry (5), Rendering (2), Dividers (7), Radius tiers (single radius slider instead of 4).
- Typography role profiles (4 roles × 4 adjustment sliders) + Global Size/Weight scales + preview.
- Theme-slot workflow (fork to custom slot, factory reset active/all, draft save/revert dirty state).
- Export JSON Token Snapshot + Palette Swatches (only CSS copy exists).

**Present here but not in Sherlock:** 31 raw semantic token color fields (direct token editing),
shadow color + opacity/blur/offset-Y controls, Spacing slider, 22 color presets + 8 style profiles,
named saved themes list, Copy CSS format switcher, app-contributed settings sections, Navigation
customization tab, 4 layout preference rows, 3-region shell surface select.

---

## 8. Audit observations (evidence only)

1. **Two avatar entries open the same sheet** ("Preferences" and "UI Studio") — no item is named
   "Design Studio" in this checkout; both call `setCustomizerOpen(true)`.
2. **Theme panel is the ui-studio 0.1.6 customizer verbatim** — the "missing more than half the
   dials" is not a local Eucordia regression against an earlier Eucordia implementation; git history
   shows the customizer file was added once in `d4b92e1` (vendoring) and never had more controls.
3. **Token inputs truncate visually** at the 2-column layout width; full token can't be read without
   focusing/copying.
4. **Style selector's `.style-*` CSS is never applied** (only radius+font tokens); all 8 style CSS
   files are imported into the app bundle.
5. **Radius/Spacing/Shadow writes go to both modes** while reading from the current mode; color
   fields write only to the current mode. Consequence: editing in light then switching to dark can
   silently overwrite dark radius/shadow settings with the value typed from the light side.
6. **Mode persistence is an Eucordia-only patch** (localStorage + cookie). Replacing the vendored
   package will lose it unless upstreamed.
7. `LayoutMenu` (with the theme-mode toggle + settings entry) is dead code in Eucordia; the
   rendered shell has no header gear.
8. `Theme Studio` wedding route shares the same panel but has its own storage key
   (`eucordia-wedding-theme`) and publish flow; keep the two surfaces distinct when we act later.

## 9. Screenshot index

| File | What it shows |
| --- | --- |
| `eucordia/01-eucordia-studio-home.png` | Eucordia studio shell + Home with mocked demo workspace |
| `eucordia/02-eucordia-avatar-menu.png` | Avatar menu: Profile, Settings, Preferences, UI Studio, Dark Mode, Sign out |
| `eucordia/03-eucordia-workbench-open-theme-colors-top.png` | Full viewport with Settings sheet open over Home |
| `eucordia/03b-eucordia-sheet-theme-colors-top.png` | Sheet clip: Theme → Colors (top; all 31 rows + footer) |
| `eucordia/04-eucordia-workbench-theme-colors-mid.png`, `04b-…` | Sheet at mid colors (Other group region) |
| `eucordia/05-eucordia-workbench-theme-colors-bottom.png`, `05b-…` | Sheet scrolled to saved-themes footer |
| `eucordia/06-eucordia-workbench-theme-typography.png`, `06b-…` | Typography sub-tab |
| `eucordia/07-eucordia-workbench-theme-other.png`, `07b-…` | Other sub-tab |
| `eucordia/08-eucordia-workbench-layout.png`, `08b-…` | Layout tab (4 prefs + 3 surface regions) |
| `eucordia/09-eucordia-workbench-navigation.png`, `09b-…` | Navigation tab (10 Eucordia manifests) |
| `eucordia/10-eucordia-saved-theme.png`, `10b-…` | Saved theme "Audit Sample" row |
| `eucordia/11-eucordia-copy-theme-css-dialog.png` | Theme variables Copy CSS modal |
| `eucordia/12-eucordia-style-select-open.png` | Style select open (Custom, Vega…Rhea) |
| `eucordia/13-eucordia-preset-select-open.png` | Preset select open (Default + 22 presets) |
| `eucordia/14-eucordia-wedding-theme-studio.png` | Separate per-wedding Theme Studio route |
