# Parametric theme mapping

This is the source contract between the workbench editors, saved/exported theme JSON,
and the emitted CSS. No editor writes semantic shadcn variables directly.
`ThemeParams` (`packages/theme/src/schema.ts`) is the only editable model.

- Numeric bounds, steps, units and display digits live once in
  `packages/theme/src/control-map.ts`. Sliders and `validateThemeRanges()` read the
  same `CONTROL_RANGES`. Defaults, all 113 presets and all 8 style profiles validate
  against them.
- `resolveTheme()` returns `{ root, dark }`; `themeCss()` serializes them as
  `:root { … }` and `.dark { … }` and formats literal colors to OKLCH, HSL, RGB or HEX.
- `applyTheme()` writes that CSS into `<style id="ui-studio-theme">`; both modes are
  always present and the `dark` class switches between them.

## Source-to-output map

| Source | Editor | Derived output and consumer |
| --- | --- | --- |
| `colors.*.accent` | Theme → Accent | `--primary`, `--ring`, sidebar primary, chart + control derivation, button defaults |
| `colors.*.highlight` (optional) | Theme → Highlight | `--highlight`, `--highlight-foreground` (ink chosen for AA), `--ui-highlight`; falls back to `accent` when a preset omits it |
| `colors.*.secondary` | Theme → Secondary | `--secondary`, `--secondary-foreground` |
| `colors.*.status.{info,success,warning,error}` | Theme → Status Colors | `--ui-info/success/warning/error`; error also feeds `--destructive` |
| `colors.*.graphs[0..4]` | Theme → Graphs | `--chart-1..5`; `deriveGraphs()` keeps five values (accent, +45°, +160°, +210°, +280°) |
| `colors.*.background` (tone + `opacity`, `variant`, `patternInk`, `patternOpacity`, `gridSize`, `glowOpacity`, `scanlineOpacity`, `shaderShape`, `shaderType`, `shaderSize`, `shaderSpeed`, `colorMixCount`, `adjacentSource`/`adjacentColor`, `tertiarySource`/`tertiaryColor`, `color3Source`/`color3Color`, `shaderAngle`, `shaderOffsetX`, `shaderOffsetY`, `shaderScale`, `image`, `imageMode`) | Theme → Background | `--background`, `--ui-background`, `--ui-background-image/size/opacity/glow`, `--ui-background-ink`, `--ui-scanline-ink`; WebGL shaders (`apps/studio/src/styles/ShaderBackground.tsx`: `dithering`, `image-dithering`, `mesh-gradient`, `grain-gradient`, `warp`, `god-rays`) read the unified 1/2/3-color mix (`BackgroundColorMix.tsx`) plus angle, X/Y offset, and scale. `image` is a compressed JPEG data URL for image-dithering, `null` otherwise. |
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
| `shell.navPlacement`, `shell.siderailCollapse`, `shell.overlayMode`, `shell.sheetLayout`, `shell.surfaces.{nav,utility,content}`, `shell.resizing.{sidebar,footer,panel}`, `shell.header.*`, `shell.footer.*`, `shell.builder.*`, `shell.selectChevrons`, `shell.sidebarTabs`, `shell.sidebarSearch` (shared) | Shell → Layout / Chrome / Builder | `data-nav-placement`, `data-siderail-collapse`, `data-overlay-mode`, `data-sheet-layout`, `data-workbench-open`, `data-surface-{nav,utility,content}`, `data-shell-floating`, `data-resize-{sidebar,footer,panel}` plus header/footer/builder tokens on `.studio-shell` and `<html>`; styled by `apps/studio/src/styles/studio.css`. Included in JSON export; emitted into standalone `shell.css` for framework-agnostic consumers. |
| `accessibility.autoInk` (shared) | Theme → Accessibility (bottom section) | Not emitted as CSS. When on (default), edits to Background or any Surface recompute `colors.*.ink` dark/light to follow the edited layer (`autoInkColor`); toggling it on settles ink against the current backdrop layers. Off keeps manual ink edits. |
| `typography.autoPairing` | Type → Role Profiles | Not emitted as CSS. When on, a colour edit that leaves typography untouched re-detects the four role fonts via `detectFontPairing(colors)` (accent hue/chroma → one of six curated pairings in `font-pairing.ts`). |
| `library.{preset,style}` | Workbench top row → 70/30 Themes (grouped picker with live hover/wheel preview) / Styles selectors | Provenance only; never emitted as CSS. Cleared by `updateTheme` when a field is hand-edited. Saved Themes list was removed from Prefs; named saves still persist in the workspace. |

An unused Sherlock-only `railWidth` was removed rather than exposed as a dead control.
The legacy `chrome` family is not part of the reset model. Default theme uses the
**Navin Teal** palette (light + dark) with calibrated typography (`vercetti` / `andada-ht` /
`instrument-sans` / `necto-mono`), floating regions, and `radius: { shell: 14, panel: 8, control: 8, pill: 999 }`.
The confirmed radius mapping is implemented: Shell drives floating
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
- Default theme (**Navin Teal**) passes all 11 checks in both modes
  (`inkMuted` 0.62 light / 0.66 dark). The muted check composites ink at `inkMuted`
  opacity, matching the emitted `--muted-foreground` (`color-mix(ink inkMuted, transparent)`).
  `fixContrast()` walks each edited tone monotonically toward the lightness end that
  gives the strongest whole-audit result, so a fill crossing its surface tone and
  shared tones (accent text + its label) settle instead of oscillating.
- `font-pairing.ts` maps accent hue/chroma to six curated pairings from the registry;
  `typography.autoPairing` defaults to true.

## Shell layout defaults

`navPlacement: "side"`, `siderailCollapse: "icons"`, `overlayMode: "sheet"`,
`sheetLayout: "push"`, all three shell regions (`nav`, `utility`, `content`) `"floating"`,
`density: 0.9`, `surfaceOpacity: 0.9`, `scrollbar: { visible: false, size: 10 }`,
`header: { sticky: true, floating: false, surface: "panel", tone: "surface", opacity: 1, blur: 12, border: "edge", shadow: "none", radius: "auto" }`,
`footer: { visible: false, sticky: false, ... }`, and `builder: { elementsSurface: "floating", inspectorSurface: "floating", canvasSurface: "floating", shellVariant: "sidebar", showNav: true, showHeader: true, defaultView: "page" }`.
Top Rail navigation disables the collapsed-rail choice. Overlay surface and sheet layout apply below 1100px;
between 761–1100px a Sheet with Shift Content stays docked; at ≤760px the workbench is
always an overlay.

## Preset and style adapters

`packages/theme/scripts/build-preset-data.mjs` converts the curated sources once into
`src/preset-data.json` (**113 presets** across 6 groups):

- **3 `navin_hill`** signatures + **5 `Templates`** presets (one per built-in site template) + **5 `Brands`** presets — synced from `.agents/skills/hue/examples/*/design-model.yaml` via `hue-to-preset.mjs --sync` (`scripts/sources/hue-presets.json`). Template presets carry an optional `highlight` tone (`--highlight`, `--highlight-foreground`; falls back to accent) for bold brand pop colours, and pin contrast-repaired `controls` so `applyPreset(id)` reproduces the audited theme.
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

`packages/theme/src/typography.ts` + `self-hosted-fonts.json` is the single registry for all four roles: **261
families** (**47 bundled Fontsource assets + 457 self-hosted assets**),
plus `system` / `system-serif` / `system-mono`. `apps/studio/scripts/build-catalog.mjs` generates
`apps/studio/src/styles/fonts.css` from the same registry, and `validate-library.mjs`
verifies every asset and exactly one import per file. Categories are metadata, not
divergent role allow-lists: every role gets the same verified choices.

The registry fixes legacy issues: Barlow's missing stack, Source Code Pro's incorrect
sans categorization, Space Grotesk's incorrect serif categorization, and Delius Swash
Caps appearing as a mono option. UI's old Sans/Serif/Mono duplication maps to
UI/display/data roles. Old global Letter Spacing maps to per-role Tracking Adjust; old
Spacing maps to the single Density / Spacing control.

## Verification

- `packages/theme/src/theme.test.ts` — 26 tests: resolved defaults (Navin Teal palette,
  hidden scrollbars, floating regions, header/footer/builder defaults, autoInk), mode independence, preset/style
  validation (including `navin_hill` and Hue-pulled `Brands` WCAG AA checks), graph derivation, font registry,
  shadow scale, color formats, export roots, accessibility audit + Fix Contrast + automatic font color,
  palette font pairing, 999px pill scale, and background 1/2/3-color mix + shader placement/angle ranges.
- `apps/studio/scripts/validate-library.mjs` — verifies saved-draft migration, all 261
  font families (47 bundled + 457 self-hosted assets), all 113 presets × 8 styles against every
  range, and catalog integrity (67 components, 70 charts, 601 demos: 524 mountable, 77 listed blockers; all 499 documented previews catalogued).
- `apps/studio/scripts/verify-workbench.mjs` — 15 browser checks covering Navin Teal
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
