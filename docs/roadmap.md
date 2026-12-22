# Roadmap

## Direction

ui-studio is meant to become a visual app studio: set up your app or website
through the designer and components — seeing, viewing and editing every option
right there, with code backing it — then follow a clean flow to publish it for
yourself. Design and implementation of that builder are **not** starting yet; this
is recorded so the foundation stays pointed at it.

## Current phase: foundation

Keep the base steady, clean-room, agnostic, adaptable and durable.

Already in place:

- **One parametric theme model** with 100 curated presets, 8 style profiles, 43
  wedding-oriented font families, full color/typography/geometry/shadow/radius
  controls, sync-modes editing and four CSS export formats.
- **Accessibility built in**: WCAG AA contrast audit at the bottom of Theme with one-click
  Fix Contrast, contrast-aware filled-surface ink, **Automatic font color** switch (on by
  default; flips ink dark/light when Background/Surface colors change), AA-passing
  default light/dark themes, focus-visible rings and reduced-motion support.
- **Palette-driven font pairing**: auto-detect the curated pairing from the accent
  hue/chroma and switch fonts when colors change (toggleable; presets and styles keep
  their own curated fonts).
- **Scrollbars as a system option**: hidden by default; shell scroll regions always
  reserve a native stable gutter (no layout shift, never released). The Rendering toggle
  only shows/unpaints the bar, and the size slider drives bar thickness + gutter. The
  main column stretches across the gutter and other scroll regions pad symmetrically, so
  header dividers reach the edge, floating gutters stay even and icon-rail icons stay
  centered.
- **Background system**: CSS patterns + four WebGL shader variants including
  image → dither upload.
- **Shell model**: side/top navigation, icon-rail flyout / hidden collapse (hidden
  keeps brand + toggle fixed on the left), sheet and dialogue overlays, float-over /
  shift-content, Top Rail as the header with group popover menus and no secondary bar,
  no header row in side navigation (actions float on the page), per-region
  seamed/floating surfaces using Shell radius with outer gutters only, and drag-resize
  switches for Sidebar / Footer / Panels; all carried in `ThemeParams.shell`
  and mirrored as data attributes.
- **Catalog**: 67 component pages (incl. Data Table, Date Picker, Typography), 70
  charts, a Blocks section (0 entries yet, below Charts), 15 wedding apps (renamed from
  Shells), 4 icon pages; 509 mounted demos; 92 blockers catalogued; integrity enforced
  by validation. Sidebar groups start collapsed. Demo blocks lazy-mount near the
  viewport and cache modules/source, so the 70-chart All Charts page stays snappy.
- **Shells on real components**: the 15 wedding shells are built from catalog Badge,
  Button, Card, Avatar, Progress, Separator, Checkbox, Input, Table and Resizable
  primitives and expose per-shell configuration dials (header, navigation, surface,
  density, section toggles) as groundwork for dogfooding shells in the designer.
- **Workbench**: resizable docked panel with a zero-width drag separator (no gap),
  ghost header icons that move into the panel header when open, 70/30 Themes (grouped
  muted headings, plain titles, live hover/wheel preview) and Styles selectors without
  chevrons, Theme / Type / Shell / Prefs tabs (Prefs holds name/save/revert/sync and
  export blocks; Saved Themes list removed), default Rosewood Manor palette with
  Rosewood kept as its own preset, in-style OKLCH color pickers (2D field, hue/opacity
  bars, swatch, format-label up/down chevrons cycling HEX/RGBA/HSLA/HSV/CMYK, ghost copy
  icon), Accessibility last with Automatic font color, no section chevrons or helper
  copy, muted reset row under open section headers, per-section resets, browser-verified.
- **Radius system implemented**: `docs/radius-system.md` records the confirmed mapping:
  Shell = floating app regions + preview frame + overlays; Panel = sections, cards,
  popovers, menus, dialogs, tiles (clickable cards included); Control = interactive
  controls only; Pill = 999px full-round sentinel (industry standard). Vendor bridge =
  Tailwind radius token remap + semantic `[data-slot]` override sheet, `vendor/` untouched.

## Guardrails for the next phase

- Build the builder **on** this foundation; do not fork a second theme model or
  hard-code one app's design.
- Keep upstream single-source: vendor stays verbatim; app-specific behavior lives
  in studio code or generated artifacts.
- Signature elegance stays the default personality, still being dialed in — make
  defaults data (presets/defaults), not baked-in CSS hacks.
- Every option the builder exposes should resolve to an existing `ThemeParams`,
  catalog entry or shell setting; if something new is needed, add it to the model
  first so the visual editor and the code export stay in lockstep.

## Candidate next steps (not started)

In rough dependency order, to be picked deliberately:

0. ~~Radius system reset~~ — implemented (2026-12-19).
1. **Ship the contract**: make the theme package consumable outside the studio
   (published or copied output), decide what a "generated app" receives:
   `themeCss()` output + font imports + the shell runtime.
2. **Shell runtime packaging**: layout choices currently live in the studio's
   `App.tsx` / `studio.css`. A generated app needs the same rules; likely emit
   layout data attributes/CSS or a small shell runtime alongside the tokens.
3. **Catalog breadth**: surface upstream blocks (dashboard, login/signup, sidebar
   layouts) as a group; consider rendering MDX docs prose; icon search/name copy
   and larger/opt-in icon sets.
4. **Composition model**: pages/screens assembled from shells + components, stored
   in one project document, still driven by `ThemeParams`.
5. **Preview + code + export**: view the composed app with its theme, inspect the
   backing code, export a project.
6. **Publish flow**: a clean way to publish for yourself; needs decisions on target
   (static site, app scaffold, repo), hosting and accounts — deliberately open.

## Explicitly out of scope for now

- No commits, pushes or publishes of the reset work until asked.
- No production deploy, hosting, billing or team features.
- No second design system, legacy customizer revival or W3C DTCG export.
