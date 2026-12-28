# Configuration coverage

Every option exposed in the workbench, mapped to the field it edits and what that
field drives. If a field exists in `ThemeParams`, it has an editor here; nothing
is hidden or hand-edited in CSS.

- Model: `packages/theme/src/schema.ts` (`ThemeParams`, version 1)
- Ranges/steps/units: `packages/theme/src/control-map.ts`
- Resolver: `packages/theme/src/resolve.ts`
- Editors: `apps/studio/src/workbench/{Workbench,ThemeTab,TypeTab,ShellTab,PrefsTab,ExportTab,ThemePicker,ColorPicker,BackgroundColorMix}.tsx`, `controls.tsx`; edge resize strips live in `apps/studio/src/components/EdgeResize.tsx`
- Default theme: **Navin Teal** palette (light + dark) with calibrated typography (`vercetti` / `andada-ht` / `instrument-sans` / `necto-mono`), floating regions, hidden scrollbars, 90% density & surface solidity, and `radius: { shell: 14, panel: 8, control: 8, pill: 999 }`.
- Catalog sidebar tabs: **Build** (Builder, Blocks, Templates, Shells, Apps), **UI** (Components, Motion, Backgrounds, Forms & Hooks, Icons, ASCII), and **Data** (Data Tables, Charts, AI).

## Workbench chrome

| Control | Effect |
| --- | --- |
| Action icons (side navigation, workbench closed) | Ghost icon buttons, no border/background: Theme (moon/sun) then workbench (`Palette` icon), floating naturally over the page at the top-right (there is no header row above the content). |
| Action icons (top navigation, workbench closed) | The same two ghost icons at the right end of the top rail (which is the header in top navigation). |
| Action icons (workbench header when open) | The same two ghost icons, same order, move into the panel header at its right edge; the page/top-rail actions disappear while the panel is open. The `Palette` icon toggles the panel closed. No X or dock-left/right buttons. |
| Themes / Styles selectors | A 70/30 split row at the top of the panel, below the header and above the nav tabs. Themes = Custom / curated preset groups (`THEME_PRESET_GROUPS`); Styles = Custom / 8 profiles. Both triggers carry a single chevron; option rows stay plain titles. |
| Themes picker | Grouped muted headings derived from `THEME_PRESET_GROUPS` (`navin_hill`, `Templates`, `Brands`, `Atelier`, `TweakCN`, `DaisyUI`) appear once; option labels are just the theme titles. Hovering an option or wheel-scrolling the list previews themes live; click commits, Escape/outside restores the pre-open theme. |
| Tabs: Theme / Type / Shell / Prefs | Switches editor groups. Sections expand/collapse without chevrons. Sections and content scroll inside the panel. |
| Drag handle between workspace and workbench | Native resizable panel, 260–720px, zero layout width so the resize strip adds no gap of its own (regions share a hairline when seamed or one shell gutter when floating). Controlled by Shell → Layout → Resizing → Panels. Hit area extends around the boundary. |
| Light / dark toggle | Switches the active mode; both modes always live in the emitted CSS. |
| Section Reset | A small muted text action in a compact row under an open section header. Restores that section from the saved draft (not from an unsaved preset). Sections that hold both modes restore each mode from its saved copy. |

## Prefs tab

All workspace-level actions live here, not on every panel:

| Control | Effect |
| --- | --- |
| Status line | `Unsaved changes / Saved · mode · A11y passed/total` — the live WCAG AA audit summary for the active mode. |
| Theme Name + Save | Saves the live theme as a named theme (creates or updates by name). |
| Revert | Restores the saved draft theme. |
| Sync light & dark (on by default) | Mirrors every color/paint edit into both modes (each mode keeps its own shading rules for controls). Off = edit only the active mode. |
| Save to Source (Dev) | Dev-only section (`import.meta.env.DEV` + Vite bridge endpoint `PUT`/`DELETE /__studio_api/theme-presets/:id`). Persists live light & dark tweaks directly into `packages/theme/scripts/sources/preset-overrides.json` (or `packages/theme/src/default-overrides.json` for `default`) and regenerates `packages/theme/src/preset-data.json` so every user and production build inherits your tuned presets. Includes one-click revert to upstream source. |
| Token Snapshot / Resolved Styles / Palette Swatches | Export sections (see [Export sections](#export-sections-in-prefs)). The Saved Themes section was removed from Prefs. |

## Color picker

Every color option in the workbench and Builders (Accent, Secondary, Status, Graphs, Background, Surfaces, Controls, Ink, Shade, Divider, Shadow, shader slots) uses the unified vertical OKLCH picker with opacity and readout (`ColorPicker.tsx`, `data-color-picker-variant="vertical-opacity-readout"`), matching the **Opacity & Readout** variant exposed in both **Vertical** and **Horizontal** stacks on `#/components/color-picker`:

- **Vertical Stack**: 2D lightness/chroma pad at the current hue → full-width horizontal hue bar (0–360°) → full-width horizontal opacity bar (0–100%) over a checkerboard.
- **Slim Readout Row**: circular preview swatch + slimmer (`h-9`) bordered readout with up/down format-cycling chevrons (HEX / RGBA / HSLA / HSV / CMYK), editable HEX / formatted value, inline `%` alpha badge, and a borderless ghost copy icon.
- **Keyboard**: the 2D pad is a slider (arrows adjust chroma/lightness, Shift = 5× step, Home/End = corners); hue and opacity rails are sliders (arrows, PageUp/PageDown, Home/End).
- Format readouts come from `toneFormats()` in `packages/theme/src/color.ts` (gamut-mapped sRGB). For plain `Tone` sources without intrinsic alpha (e.g., Accent, Secondary, Status), the opacity rail supports live preview alpha (and binds directly to external opacity where present, such as `colors.*.shadow.opacity`).

## Theme tab

| Section | Controls | Source field(s) | Drives |
| --- | --- | --- | --- |
| Accent | ColorPicker | `colors.*.accent` | `--primary`, `--ring`, sidebar primary, chart + control derivation, button defaults. |
| Secondary | ColorPicker | `colors.*.secondary` | `--secondary`, `--secondary-foreground`. |
| Status Colors | Info / Success / Warning / Error selector (with swatches) + ColorPicker | `colors.*.status.{info,success,warning,error}` | `--ui-info/success/warning/error`; error also feeds `--destructive`. |
| Graphs | Graph 1–5 selector (with swatches), Derive From Accent + ColorPicker (with opacity) | `colors.*.graphs[0..4]` | `--chart-1..5`. Derivation keeps 5 colors (accent, +45°, +160°, +210°, +280°). |
| Background | ColorPicker (with opacity); Background Pattern (10 variants: 4 CSS + 6 WebGL shaders); unified 1/2/3-color mix (`BackgroundColorMixControls` binding Color 1–3 to Accent / Secondary / Chart 3 / Custom OKLCH); image upload / replace / remove (Image Dither); shader shape/type/size/speed/angle/offsetX/offsetY/scale; CSS pattern sliders | `colors.*.background`: `hue/lightness/chroma/opacity`, `variant`, `colorMixCount`, `adjacentSource`/`adjacentColor`, `tertiarySource`/`tertiaryColor`, `color3Source`/`color3Color`, `shaderShape`, `shaderType`, `shaderSize`, `shaderSpeed`, `shaderAngle`, `shaderOffsetX`, `shaderOffsetY`, `shaderScale`, `image`, `imageMode`, `patternInk`, `patternOpacity`, `gridSize`, `glowOpacity`, `scanlineOpacity` | `--background`, `--ui-background`, `--ui-background-image/size/opacity/glow`, pattern ink vars, and the WebGL shader layer (`ShaderBackground.tsx`). |
| Surfaces | Shell / Rail / Panel / Surface selector (with swatches), Match Accent Hue, nested live stack preview + ColorPicker (with opacity) | `colors.*.surfaces.{shell,rail,panel,surface}` | `--ui-shell/rail/panel/surface`, `--card`, `--popover`, `--surface`, `--sidebar`; multiplied by `shell.surfaceOpacity`. |
| Controls | Quiet/Hover/Active and Button/Hover/Pressed swatches; Base / Hover / Active / Button / Button Hover / Button Active selector + ColorPicker (with opacity); Derive From Accent | `colors.*.controls.{base,hover,active,button,buttonHover,buttonActive}` | `--ui-control-bg/hover/active`, `--ui-button-bg/hover/active/foreground`. Independent from surfaces. |

The old Themes section (Color Preset + Style + Saved Themes) is removed; presets and
styles live in the 70/30 top row, and the Saved Themes list was removed from Prefs
(named saves still persist in the workspace).

### Background variants (10 engines)

| Variant group | Options |
| --- | --- |
| CSS patterns (4) | `plain`, `dot-grid`, `cross-grid`, `scanlines` — controlled by Grid Ink, Pattern Opacity, Grid Size, Background Glow, Scanline Strength, plus background tone. |
| WebGL shaders (6, lazy via `@paper-design/shaders-react`) | `dithering` (Dither Shader — 7 shapes: sphere, dots, wave, ripple, swirl, warp, simplex; 4 dither types: 4×4, 8×8, 2×2, random), `image-dithering` (Image Dither — upload/replace/remove image, 4 dither types, Duotone Theme or Original Colors), `mesh-gradient` (Mesh Gradient), `grain-gradient` (Grain Gradient — 7 shapes), `warp` (Silk Warp), `god-rays` (Soft Rays). All shaders support **unified 1/2/3-color mix** (`BackgroundColorMixControls` choosing Accent / Secondary / Chart 3 / Custom OKLCH per slot), Shader Size, Shader Speed, Shader Opacity (`patternOpacity`), Rotation Angle (`0–360°`), X/Y Offset (`-1..1`), and Scale (`0.4..2.4`). |

Shader layer opacity = `background.opacity × (0.45 + 0.45 × patternOpacity)`; original-color
photos get a 50% active-mode background overlay so foreground text stays legible. For multi-layer compositions (gradients, patterns, aurora, volumetric beams, vignettes, and Studio templates), use the dedicated **Backgrounds Builder** (`#/builders/backgrounds`) with one-click theme sync.

## Type tab

| Section | Controls | Source field(s) | Drives |
| --- | --- | --- | --- |
| Role Profiles | UI Text / Display / Labels / Data Text selector; Family select (all 261 verified families available to every role); Size / Weight / Tracking / Leading Adjust; **Auto font pairing** switch | `typography.{ui,display,label,mono}`, `typography.profiles.<role>.{sizeAdjust,weightAdjust,trackingAdjust,leadingAdjust}`, `typography.autoPairing` | Font family variables (`--font-sans`, `--font-display`, `--font-heading`, `--font-serif`, label, mono) and per-role scale/weight/tracking/leading. With Auto font pairing on (default), any colour edit that leaves typography untouched calls `detectFontPairing(colors)` and switches the four role fonts to the curated pairing for the palette's accent hue/chroma. Presets and styles always bring their own curated fonts. |
| Global Scale | Global Size Scale, Global Weight Profile, Typography Preview | `typography.size`, `typography.weight` | `--text-*`, `--ui-type-size-scale`, `--ui-type-weight-offset`, and all 13 composite typography tiers in `apps/studio/src/styles/typography.css`. Studio chrome, Workbench headers, and Builder Inspector stay on UI sans/label roles; Builder preview stages isolate app typography via `[data-builder-stage]`. |
| Text & Fills | ColorPicker for Ink and for Shade; Muted Fill, Hover Fill, Muted Text Strength | `colors.*.ink`, `colors.*.shade`, `colors.*.fills.{muted,hover}`, `colors.*.inkMuted` | `--foreground`, `--ui-ink`, `--ui-shade`, `--ui-fill-muted/hover`, `--ui-ink-muted`, `--muted-foreground`, selection. |
| Accessibility | **Automatic font color** switch (on by default) + compact audit summary row (pass/fail icon, `12 / 12 pass` or `N need attention`, `WCAG AA · light/dark mode`, and a single-line `Fix Contrast` button) + 12-check list (status dot, label, ratio, AA / AAA / Fail badge) across text on background / panel / rail, muted text, accent text, labels on accent / highlight / secondary / button / hover / pressed / destructive. Secondary audit text uses foreground opacity, not muted ink, so it stays readable even when Muted Text Strength is 0. | `accessibility.autoInk`; the audit reads the colours the resolver emits via `auditMode(theme, mode)` | `accessibility.autoInk`: when on, editing Background or a Surface color flips `colors.*.ink` dark/light automatically to follow the edited backdrop (`autoInkColor` in `accessibility.ts`); turning it on settles ink immediately; off keeps manual ink edits. Muted text uses ink at `inkMuted` opacity (matching `--muted-foreground`). Fix Contrast calls `fixContrast()`: it minimally nudges only the failing sources (muted strength, fill lightness) along a monotonic path that satisfies shared tones together; with Sync on it repairs both modes. |

Fonts: **261 families** from the single registry in `packages/theme/src/typography.ts` +
`packages/theme/src/self-hosted-fonts.json` (**47 locally bundled Fontsource assets +
457 self-hosted assets**). System fonts (`system`, `system-serif`, `system-mono`) are always available.

## Shell tab

| Section | Controls | Source field(s) | Drives |
| --- | --- | --- | --- |
| Layout | **Navigation**: Side Rail / Top Rail; **Collapsed rail**: Icons / Hidden; **Overlay surface**: Dialogue / Sheet; **Sheet layout**: Float Over / Shift Content; **Sidebar** switches: Nav tabs / Sidebar search; **Surface Treatment** per region: Sidebar / Workbench / Content → Seamed / Floating; **Resizing** switches: Sidebar / Footer / Panels | `shell.navPlacement`, `shell.siderailCollapse`, `shell.overlayMode`, `shell.sheetLayout`, `shell.sidebarTabs`, `shell.sidebarSearch`, `shell.surfaces.{nav,utility,content}`, `shell.resizing.{sidebar,footer,panel}` | Data attributes on `.studio-shell` and `<html>`: `data-nav-placement`, `data-siderail-collapse`, `data-sidebar-tabs`, `data-sidebar-search`, `data-overlay-mode`, `data-sheet-layout`, `data-workbench-open`, `data-surface-nav/utility/content`, `data-shell-floating`. Styled by `studio.css`. **There is no separate header region or sticky-header option.** Side navigation has no traditional header row: the floating content card starts at the outer gutter with the page title at the top and the two ghost action icons floating over its top-right; hiding the sidebar removes only the catalog and leaves a left overlay cluster (Browse-navigation brand trigger + `Open sidebar` toggle) aligned to the toolbar row. **Top Rail is the header**: brand + group triggers + right actions; each group opens a popover listing its items (subgroups expand in place), with no secondary nav bar/sub-rail. Resizing: Sidebar shows an edge strip that drags `sidebarWidth` (160–420px); Panels shows/hides the workbench separator (the highlight bar is inset to the floating workbench card when it floats); Footer is stored/exported in the same model (the studio shell has no footer region yet, so no footer strip renders). |
| Geometry | Sidebar Width, Utility Dock Width, Toolbar Height, Content Measure | `shell.sidebarWidth`, `shell.utilityWidth`, `shell.toolbarHeight`, `shell.contentWidth` | `--ui-shell-sidebar-width` (catalog width), `--ui-shell-utility-width` (workbench width; live-resizes the open panel), `--ui-shell-toolbar-height` (catalog toolbar + workbench header), `--ui-shell-content-width` (content measure). |
| Rendering | Surface Solidity, Density / Spacing, **Scrollbars** (Show scrollbars switch, Scrollbar Size slider 4–24px) | `shell.surfaceOpacity`, `shell.density`, `shell.scrollbar.visible`, `shell.scrollbar.size` | `--ui-surface-opacity` (scales all four surface layers), `--ui-density` and `--spacing: calc(0.25rem * var(--ui-density))`, `--ui-scrollbar-size`, and `data-scrollbar="visible|hidden"` on `.studio-shell` and `<html>`. **Scrollbars default hidden.** Scroll regions reserve their native gutters permanently (`scrollbar-gutter: stable both-edges` on the main page scroller and centered rails; `stable` inside panels such as the workbench body), so showing/hiding scrollbars, crossing the overflow threshold, or resizing the thumb causes zero layout shift. Show scrollbars only paints/unpaints the thumb (transparent when hidden, scrolling still works); Scrollbar Size changes the painted scrollbar thickness while the reserved layout gutters stay fixed. |
| Dividers | ColorPicker (Divider), Divider Width, Divider Strength, Accent Tint, Edge Glow, live divider preview | `colors.*.dividers.{tone,width,strength,accentTint,edgeGlow}` | `--border`, `--input`, `--ui-divider`, `--ui-divider-width`, `--ui-divider-glow-left/right/bottom`. Panel seams (sidebar right edge, workbench left edge, and floating card rings) are drawn as overlay pseudo-elements rather than layout borders, so changing Divider Width never shrinks a panel's inner box, shifts the workbench/content insets, or knocks the icon rail off-center. |
| Shadows | Preview, ColorPicker (Shadow), Shadow Opacity, Shadow Blur, Shadow Spread, Shadow Offset X, Shadow Offset Y | `colors.*.shadow.{tone,opacity,blur,spread,offsetX,offsetY}` | `--ui-shadow` and the full Tailwind scale `--shadow-2xs` … `--shadow-2xl`. |
| Radius System | Shell Radius, Panel Radius, Control Radius (0–48px); Pill Radius (0–999px, default 999px) | `radius.{shell,panel,control,pill}` | `--ui-radius-shell/panel/control/pill`, shadcn `--radius`, Tailwind utilities remapped by role. **Shell** = floating app regions + preview frame + overlays; **Panel** = sections, cards, popovers, menus, dialogs, tiles (clickable cards included); **Control** = interactive controls only; **Pill** = full-round sentinel (999px, industry standard; see [radius-system.md](./radius-system.md)). Vendor bridge = token remap + semantic `[data-slot]` overrides; `vendor/` untouched. |

### Shell layout combinations

| Choice | Options | Behaviour |
| --- | --- | --- |
| Navigation | `side`, `top` | Side = catalog column on the left; there is no header row above the page — content starts at the top and the action icons float over the page top-right. Top = horizontal top rail acting as the header, with brand, group popover menus, and the right-side theme/workbench actions (which still move into the workbench header when it opens); no secondary header bar or sub-rail. Top Rail disables Collapsed rail. |
| Collapsed rail (side only) | `icons`, `hidden` | Triggered by the sidebar collapse button (hover the expanded sidebar header to reveal the collapse toggle). Icons = 58px icon rail with icons centered horizontally; hovering or clicking a group icon opens a sleek frosted in-style Base UI popover menu (`[data-rail-popover]`) with subnav items and active control highlighting. Hidden = the catalog disappears while the content card's top-left overlay shows the `n_h` browse trigger (`[data-hidden-nav-trigger]`) plus the `Open sidebar` toggle; hovering or clicking `n_h` (`[data-hidden-nav-trigger]`) opens a sleek two-column frosted popover (`[data-hidden-nav-popover]`) for instant navigation without expanding the full sidebar. Sidebar active items across expanded, rail, and popover menus use canonical `--ui-control-active-bg` + `text-primary` control tokens. Collapse state persists separately (`ui-studio-sidebar-collapsed`). |
| Overlay surface | `dialogue`, `sheet` | Narrow-viewport workbench presentation (≤1100px): Dialogue = centered rounded modal with scrim; Sheet = pinned to the docked edge. |
| Sheet layout | `overlay`, `push` | With Sheet below 1100px: Float Over overlays with scrim; Shift Content keeps the workbench docked beside content between 761–1100px. At ≤760px the workbench is always an overlay regardless of this setting. |
| Surface Treatment per region | `seamed`, `floating` | Seamed regions share hairlines. Floating regions lift into viewport-framed rounded cards (`--ui-radius-shell`) with **uniform `1× --ui-shell-gutter` spacing** on every outer and between-panel edge (no doubled inner margins). Every floating region (`.studio-catalog`, `.studio-content-surface`, `.studio-workbench`) owns its own unbroken surface background, border, and rounded shell corners while its inner transparent scroller (`.studio-catalog-nav`, `.studio-workspace-main`, `.studio-workbench-body`) handles overflow and scroll-edge fades — so scrolling text/content fades smoothly into the parent surface without masking container backgrounds or bleeding outer patterns/shaders through top or bottom edges. Inside the Visual & Backgrounds Builders, `Elements` / `Templates`, `Canvas`, and `Inspector` form **one cohesive zero-gap workspace**: when all three float they float together inside one rounded frame with hairline internal seams; when a panel is switched to `Seamed`, it seams directly onto the Builder with `0px` gap while preserving `--ui-radius-shell` on its outer corners. The left panel header holds equal-width 50/50 nav tabs (`Elements | Layers` or `Templates | Layers`), while a single unified Builder header spans above both Main Canvas and Inspector (no separate `"INSPECTOR"` header; opening the Inspector shifts the canvas directly below the header). The left-panel toggle + `Folder`-badged project/template selector stay anchored on the left of the unified header whether the left panel is open or closed; the Screen Size group stays mathematically centered over the Main Canvas ONLY (`calc((100% - var(--builder-inspector-offset)) / 2)`), with flanking mode/overlay controls anchored off its edges. |
| Resizing | Sidebar / Footer / Panels | Each switch controls whether that region's drag-resize strip is present; the Sidebar strip sits on its seam and updates `sidebarWidth` live; Panels toggles the workbench separator. No Header option/drag bar. |

Layout defaults: side rail, icons collapse, sheet overlay, shift-content (`push`), all three
resizing switches on, Sidebar/Workbench/Content **floating**, density `0.9`, surface solidity `0.9`,
scrollbars hidden, sticky header chrome, hidden footer chrome, and floating Builder layout panes (`shell.header`, `shell.footer`, `shell.builder`, `selectChevrons`, `sidebarTabs`, `sidebarSearch`). Layout fields are saved with the theme, exported in JSON, and shipped in standalone `shell.css`.

## Export sections (in Prefs)

| Section | Output |
| --- | --- |
| Token Snapshot | Pretty-printed `ThemeParams` JSON in a code block with an icon-only ghost copy button inside the block's top-right corner (no section-level Copy row). |
| Resolved Styles | Full `themeCss(theme, format)` stylesheet (light `:root` + dark `.dark`), format switch: OKLCH / HSL / RGB / HEX; same in-block ghost copy button. |
| Palette Swatches | Accent, Secondary, Ink, Background, Shell, Rail, Panel, Surface, Divider, Shadow, Graph 1–5 in the chosen format. Responsive auto-fill grid (`repeat(auto-fill, minmax(108px, 1fr))`): 2–3–4–5 equal columns as the workbench width allows, keeping each swatch card short instead of stretching two long cards. Each compact card has a header-end aligned icon-only copy button, a full-card-width color chip, and its value below. |

## Icon page controls (outside the workbench)

The **Icons** catalog pages (Phosphor, Tabler, Iconoir, Planning Kit) carry their
own live controls: color swatches (Accent, Ink, Muted Ink, Chart 1–5) plus **Size**
(S 20 / M 28 / L 40) and **Weight** (Phosphor) or **Stroke** (Tabler, Iconoir). Size and
Weight/Stroke are current-value popover selectors: the trigger shows the selected value with a single chevron, and opens a centered listbox directly below the trigger. See
[catalog.md](./catalog.md#icons) for counts and limits.

## Accessibility built in

- **Contrast-aware ink**: `resolve.ts` picks the dark or light ink for filled surfaces by comparing WCAG contrast (`pickInk` in `packages/theme/src/accessibility.ts`) instead of a fixed lightness threshold, so accent, secondary, destructive and button labels always take the more legible ink.
- **Default AA**: Default uses the **Navin Teal** palette and passes all 12 contrast checks in both modes; `inkMuted` is 0.62 (light) / 0.66 (dark), and the muted check composites ink at that opacity (matching `--muted-foreground`).
- **Live audit + Fix Contrast**: the Accessibility section at the bottom of Type (and the Prefs status line) recomputes on every edit. Presets that fail AA can be repaired with one click; the fixer walks only failing tones toward the light/dark end that satisfies the whole audit together and never touches passing pairs.
- **Motion + focus**: focus-visible rings use `--ring` on interactive controls and studio CSS honours `prefers-reduced-motion` (animations/transitions collapse for users who ask for less motion).

## Auto font pairing

`detectFontPairing(colors)` in `packages/theme/src/font-pairing.ts` maps the accent's hue family and chroma to one of six curated pairings from the 261-family registry:

| Accent hue (chroma ≥ 0.035) | Pairing | UI · Display · Label · Mono |
| --- | --- | --- |
| 330°–45° (rose / blush / terracotta) | Romantic blush | Jost · Cormorant Garamond · Jost · Geist Mono |
| 45°–95° (gold / champagne / amber) | Warm champagne | Plus Jakarta Sans · Playfair Display · Plus Jakarta Sans · DM Mono |
| 95°–175° (sage / emerald / teal) | Garden sage | DM Sans · Fraunces · DM Sans · JetBrains Mono |
| 175°–255° (ocean / sky / blue) | Coastal blue | Instrument Sans · Instrument Serif · Instrument Sans · Geist Mono |
| 255°–330° (violet / plum / lavender) | Evening plum | Figtree · Bodoni Moda · Figtree · Geist Mono |
| chroma < 0.035 | Classic neutral | Manrope · Newsreader · Manrope · Geist Mono |

When Auto font pairing is on (default), `App.updateTheme` compares the previous and next theme: if colours changed and typography did not, it switches the four role fonts to the detected pairing. Editing a font role yourself counts as a typography edit and is left alone; preset and style selection apply their own curated fonts.

## Shell showcase configuration

Every curated app page (`#/apps/<name>`) renders an **App configuration** panel above the preview. The options declared per shell in `SHELL_DEFINITIONS` (`apps/studio/src/showcase/shells/shell-config.tsx`) are:

| Dial | Options | Effect |
| --- | --- | --- |
| Header (shells with a top bar) | Full / Minimal / Hidden | Full renders title + actions; Minimal keeps title/subtitle only; Hidden removes the bar. |
| Navigation (shells with a rail) | Full / Compact / Hidden | Full rail, 56px icon rail, or no rail. Defaults match the shell's native style. |
| Surface | Flat / Elevated | Elevated adds the theme shadow to cards and shell cards inside the preview. |
| Density | Comfortable / Compact | Compact scales Tailwind's spacing inside the preview (`--spacing` override), leaving the studio's own density untouched. |
| Sections | One toggle per shell section | Renders each declared section through `<ShellSection id="…">`; toggling removes/restores that region. |

The panel's reset icon button (`Reset configuration`) restores the shell's defaults. Config is persisted per shell in `localStorage["ui-studio-shell-config-v1"]`. Shells are composed from catalog components (Button, Card, Badge, Avatar, Progress, Separator, Checkbox, Input, Table, Resizable, per-icon Phosphor glyphs) via `src/showcase/shells/parts.tsx`; the Moodboard's typography label reads the auto-detected theme font names instead of hard-coded families.

## Persistence keys

| Key | Contents |
| --- | --- |
| `ui-studio-theme-workspace-v1` | `{ revision, activeId, themes: [{ id, name, theme }] }`. Revision 2 migrates older drafts once: scrollbars hidden, pill 999px, new accessibility/resizing/sticky defaults. |
| `ui-studio-mode-sync` | `on` (default) / `off`. |
| `ui-studio-mode` | `light` / `dark`. |
| `ui-studio-sidebar-collapsed` | `on` / `off` (UI state, not part of the theme). |
| `ui-studio-shell-config-v1` | Per-shell showcase configuration: header, navigation, surface, density, section toggles. |

## Coverage statement

- Every `ThemeParams` field key is editable through the controls above (including
  `accessibility.autoInk` and `shell.resizing.*`). Only `version`
  (constant) and `library` (provenance) have no direct editor, by design.
- Every numeric slider reads its bounds from `CONTROL_RANGES`, and every preset,
  style and default is validated against those ranges.
