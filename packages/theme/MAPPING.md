# Parametric theme mapping

This is the source contract between the workbench editors, saved/exported theme JSON,
and the emitted CSS. No editor writes semantic shadcn variables directly.
`ThemeParams` (`packages/theme/src/schema.ts`) is the only editable model.

- Numeric bounds, steps, units and display digits live once in
  `packages/theme/src/control-map.ts`. Sliders and `validateThemeRanges()` read the
  same `CONTROL_RANGES`. Defaults, all 100 presets and all 8 style profiles validate
  against them.
- `resolveTheme()` returns `{ root, dark }`; `themeCss()` serializes them as
  `:root { … }` and `.dark { … }` and formats literal colors to OKLCH, HSL, RGB or HEX.
- `applyTheme()` writes that CSS into `<style id="ui-studio-theme">`; both modes are
  always present and the `dark` class switches between them.

## Source-to-output map

| Source | Editor | Derived output and consumer |
| --- | --- | --- |
| `colors.*.accent` | Theme → Accent | `--primary`, `--ring`, sidebar primary, chart + control derivation, button defaults |
| `colors.*.secondary` | Theme → Secondary | `--secondary`, `--secondary-foreground` |
| `colors.*.status.{info,success,warning,error}` | Theme → Status Colors | `--ui-info/success/warning/error`; error also feeds `--destructive` |
| `colors.*.graphs[0..4]` | Theme → Graphs | `--chart-1..5`; `deriveGraphs()` keeps five values (accent, +45°, +160°, +210°, +280°) |
| `colors.*.background` (tone + `opacity`, `variant`, `patternInk`, `patternOpacity`, `gridSize`, `glowOpacity`, `scanlineOpacity`, `shaderShape`, `shaderType`, `shaderSize`, `shaderSpeed`, `image`, `imageMode`) | Theme → Background | `--background`, `--ui-background`, `--ui-background-image/size/opacity/glow`, `--ui-background-ink`, `--ui-scanline-ink`; WebGL shaders (`apps/studio/src/styles/ShaderBackground.tsx`) read background/accent/secondary plus shader fields. `image` is a compressed JPEG data URL for image-dithering, `null` otherwise. |
| `colors.*.surfaces.{shell,rail,panel,surface}` | Theme → Surfaces | `--ui-shell/rail/panel/surface`; `--card`, `--popover`, `--surface`, `--sidebar` aliases; scaled by `shell.surfaceOpacity` |
| `colors.*.controls.{base,hover,active,button,buttonHover,buttonActive}` | Theme → Controls | `--ui-control-bg/hover/active`, `--ui-button-bg/hover/active/foreground`; independent from surfaces; `deriveControls()` defaults buttons to accent with shaded hover/pressed |
| `colors.*.ink`, `shade`, `fills.{muted,hover}`, `inkMuted` | Theme → Text & Fills | `--foreground`, `--ui-ink`, `--ui-shade`, `--ui-fill-muted/hover`, `--ui-ink-muted`, `--muted-foreground`, `--selection` |
| `colors.*.dividers` (`tone`, `width`, `strength`, `accentTint`, `edgeGlow`) | Shell → Dividers | `--border`, `--input`, `--ui-divider`, `--ui-divider-width`, `--ui-divider-glow-left/right/bottom`, sidebar borders |
| `colors.*.shadow` (`tone`, `opacity`, `blur`, `spread`, `offsetX`, `offsetY`) | Shell → Shadows | `--ui-shadow`, `--shadow-color`, `--shadow-2xs` … `--shadow-2xl` |
| `radius.{shell,panel,control,pill}` | Shell → Radius System | `--ui-radius-shell/panel/control/pill`, shadcn `--radius`, Tailwind utilities remapped by role (vendor bridge) and `rounded-full` via `--radius-full`. Shell/Panel/Control 0–48px; Pill 0–999px default 999px (full-round sentinel). Full mapping/bridge in `docs/radius-system.md`. |
| `typography.{ui,display,label,mono}` | Type → Role Profiles | `--font-sans`, `--font-display`, `--font-heading`, `--font-serif`, label and mono family variables |
| `typography.profiles.<role>.{sizeAdjust,weightAdjust,trackingAdjust,leadingAdjust}` | Type → Role Profiles | Per-role `--font-<role>-scale/weight/tracking/leading` |
| `typography.size`, `typography.weight` | Type → Global Scale | `--text-*` (+ line-height) and font-weight scale |
| `shell.sidebarWidth` (shared) | Shell → Geometry | `--ui-shell-sidebar-width` → catalog width |
| `shell.utilityWidth` (shared) | Shell → Geometry | `--ui-shell-utility-width` → workbench dock width (also live-resizes the open panel; drag handle can override afterwards) |
| `shell.toolbarHeight` (shared) | Shell → Geometry | `--ui-shell-toolbar-height` → catalog toolbar height and workbench header height |
| `shell.contentWidth` (shared) | Shell → Geometry | `--ui-shell-content-width` → showcase content measure |
| `shell.density` (shared) | Shell → Rendering | `--ui-density`; `--spacing: calc(0.25rem * var(--ui-density))`; 100% = 0.25rem |
| `shell.surfaceOpacity` (shared) | Shell → Rendering | `--ui-surface-opacity`; multiplies every surface layer's opacity |
| `shell.scrollbar.{visible,size}` (shared) | Shell → Rendering | Hidden by default. `--ui-scrollbar-size` and `data-scrollbar="visible|hidden"` on `.studio-shell` and `<html>`. `studio.css` sizes scrollbars natively from the token, keeps `scrollbar-gutter: stable` on shell scroll regions at all times, and hidden paints the thumb transparent only (same box/gutter, scrolling still works) so content never shifts. The main column stretches across the reserved lane (header/scrollers pad by the lane; workbench/flyout/rail compensate) so dividers reach the edge, floating gutters stay even and icon-rail icons stay centered. No JS gutter nudge. |
| `shell.navPlacement`, `shell.siderailCollapse`, `shell.overlayMode`, `shell.sheetLayout`, `shell.surfaces.{nav,utility,content}`, `shell.resizing.{sidebar,footer,panel}` (shared) | Shell → Layout | `data-nav-placement`, `data-siderail-collapse`, `data-overlay-mode`, `data-sheet-layout`, `data-workbench-open`, `data-surface-{nav,utility,content}`, `data-shell-floating`, `data-resize-{sidebar,footer,panel}` on `.studio-shell` and `<html>`; styled by `apps/studio/src/styles/studio.css`. No header region or sticky option: side navigation has no header row (content starts at y=0, actions float over the page); Top Rail is the header with group popover menus, actions, and no secondary bar. Resizing switches show/hide the sidebar/panel drag strips; a floating workbench insets the resize highlight to the card height. Included in JSON export; not emitted by `themeCss()` yet. |
| `accessibility.autoInk` (shared) | Theme → Accessibility (bottom section) | Not emitted as CSS. When on (default), edits to Background or any Surface recompute `colors.*.ink` dark/light to follow the edited layer (`autoInkColor`); toggling it on settles ink against the current backdrop layers. Off keeps manual ink edits. |
| `typography.autoPairing` | Type → Role Profiles | Not emitted as CSS. When on, a colour edit that leaves typography untouched re-detects the four role fonts via `detectFontPairing(colors)` (accent hue/chroma → one of six curated pairings in `font-pairing.ts`). |
| `library.{preset,style}` | Workbench top row → 70/30 Themes (grouped picker with live hover/wheel preview) / Styles selectors | Provenance only; never emitted as CSS. Cleared by `updateTheme` when a field is hand-edited. Saved Themes list was removed from Prefs; named saves still persist in the workspace. |

An unused Sherlock-only `railWidth` was removed rather than exposed as a dead control.
The legacy `chrome` family is not part of the reset model. Default theme colors equal
Rosewood Manor's palette while the Rosewood Manor preset remains its own selection with
its own fonts/radii. The confirmed radius mapping is implemented: Shell drives floating
app regions, preview frames and overlays; Panel drives sections/cards/popovers; Control
drives interactive controls only; Pill is a 999px full-round sentinel.

Color readouts for the workbench `ColorPicker` come from `toneFormats()` in
`color.ts`: gamut-mapped sRGB → HEX, RGBA, HSLA, HSV and CMYK; `toneRgb()` paints the
2D lightness/chroma field; `parseColor()` converts the HEX field back to OKLCH.

## Accessibility and font pairing

- `packages/theme/src/accessibility.ts` computes WCAG relative luminance and contrast
  ratios, picks the higher-contrast ink for filled surfaces (`pickInk`, used by
  `inkOn` in the resolver), audits 11 emitted text/fill pairs per mode
  (`auditMode`), and repairs failing sources minimally (`fixContrast`).
- Default themes (Rosewood Manor colors) pass all 11 checks in both modes
  (`inkMuted` 0.62 light / 0.66 dark). The muted check composites ink at `inkMuted`
  opacity, matching the emitted `--muted-foreground` (`color-mix(ink inkMuted, transparent)`).
  `fixContrast()` walks each edited tone monotonically toward the lightness end that
  gives the strongest whole-audit result, so a fill crossing its surface tone and
  shared tones (accent text + its label) settle instead of oscillating.
- `font-pairing.ts` maps accent hue/chroma to six curated pairings from the registry;
  `typography.autoPairing` defaults to true.

## Shell layout defaults

`navPlacement: "side"`, `siderailCollapse: "icons"`, `overlayMode: "sheet"`,
`sheetLayout: "overlay"`, all four regions `"seamed"`, and `scrollbar: { visible: true, size: 10 }`.
Top Rail navigation disables the collapsed-rail choice. Overlay surface and sheet layout apply below 1100px;
between 761–1100px a Sheet with Shift Content stays docked; at ≤760px the workbench is
always an overlay.

## Preset and style adapters

`packages/theme/scripts/build-preset-data.mjs` converts the curated sources once into
`src/preset-data.json` (100 presets):

- **35 Atelier** signatures — written inline in the script for wedding and event planning (palette, fonts, radii, backgrounds).
- **38 TweakCN** themes — from `scripts/sources/tweakcn-themes.json`.
- **27 DaisyUI** themes — from `scripts/sources/daisyui-themes.json`.

Runtime `applyPreset(id)` merges only parametric source patches into
`createDefaultTheme()`; it never edits emitted CSS variables. Controls follow the merged
accent unless a preset pins control values.

| Legacy/source token | Parametric destination |
| --- | --- |
| `background` | background + shell surface layer |
| `card` / `popover` / `sidebar` | panel / surface / rail layers |
| `primary` / `secondary` / `foreground` | accent / secondary / ink |
| `destructive` | status.error |
| `chart-1..5` | five graph layers |
| `border` | divider tone |
| `font-sans` / `font-serif` / `font-mono` | UI / display (serif + heading aliases) / data text |
| `radius` | shell + panel + control radii |
| shadows | shadow source |

Preset colors stay intact where the source model has a corresponding field. Derived
muted/hover/ring/control states remain parametric; the adapter does not claim
pixel-identical legacy output.

The **8 style profiles** (`Vega`, `Nova`, `Maia`, `Lyra`, `Mira`, `Luma`, `Sera`,
`Rhea`) reuse the same schema: their radius and font mappings update UI, display,
label and data text without introducing a second styling engine.

## Fonts

`packages/theme/src/typography.ts` is the only registry for all four roles: **43
families** (16 sans, 17 serif, 5 mono, 5 script) with **47 locally bundled assets**,
plus `system` / `system-mono`. `apps/studio/scripts/build-catalog.mjs` generates
`apps/studio/src/styles/fonts.css` from the same registry, and `validate-library.mjs`
verifies every asset and exactly one import per file. Categories are metadata, not
divergent role allow-lists: every role gets the same verified choices.

The registry fixes legacy issues: Barlow's missing stack, Source Code Pro's incorrect
sans categorization, Space Grotesk's incorrect serif categorization, and Delius Swash
Caps appearing as a mono option. UI's old Sans/Serif/Mono duplication maps to
UI/display/data roles. Old global Letter Spacing maps to per-role Tracking Adjust; old
Spacing maps to the single Density / Spacing control.

## Verification

- `packages/theme/src/theme.test.ts` — 23 tests: resolved defaults (Rosewood palette,
  hidden scrollbars, sticky/resizing/autoInk defaults), mode independence, preset/style
  validation, graph derivation, font registry, shadow scale, color formats, export roots,
  accessibility audit + Fix Contrast + automatic font color, palette font pairing and
  the 999px pill scale.
- `apps/studio/scripts/validate-library.mjs` — verifies saved-draft migration, all 43
  font families / 47 assets / generated imports, all 100 presets × 8 styles against every
  range, and catalog integrity (every documented upstream preview listed, summary counts
  consistent, mounted demos generated).
- `apps/studio/scripts/verify-workbench.mjs` — 15 browser checks covering Rosewood
  default + ghost copy icons + collapsed sidebar groups, 70/30 grouped theme picker with
  live hover/wheel preview, color-picker chevron readout, controls/surfaces, shell
  geometry + edge resizes, hidden-by-default scrollbars with no shift/seam gap, radius
  bridge + 999px pill, Prefs without Saved Themes + in-block export copy icons +
  responsive compact swatch cards, reload persistence, Layout resizing/sticky/floating
  outer gutters with flush header/workbench seams and Shell radius, icon-rail centering, hidden-sidebar fixed toggle, Accessibility at bottom
  + Automatic font color + audit/font pairing, Apps rename + configurator, icon popover
  selectors, grid code height lock, and zero errors.
- `apps/studio/scripts/walk-showcase.mjs` — full walk: 157 routes, 598 expected demos,
  one matching `main h1`, ready visible previews, zero console/page/network errors.
