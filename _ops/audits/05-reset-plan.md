# 05 — ui-studio reset: plan and progress

Status: steps 1 and 2 started on 2026-12-18; both open decisions are settled (see the end). Evidence: audits 01–04, plus the checks below.

## Checks done for this proposal (2026-12-18)

- **Eucordia "wipe"**: `packages/ui-studio/src/customizer/theme-customizer.tsx` was added once (`d4b92e1`, 12-14 22:04, 651 lines) and never changed again. No reset, checkout or stash in the reflog.
  Wave 9A (`610afb8`, 12-17 17:44) changed the entry points, not the panel: avatar menu item "Design Studio" renamed to "UI Studio" plus a new duplicate "Preferences" item (both open the same sheet); "Theme Studio" removed from the sidebar nav; `LayoutMenu` has no mount anywhere (definition only).
  The one real trim is older: shell surface regions 8 → 3 in `99763c4` (12-14 22:35).
- **Origin of ui-studio's theme engine**: it is a copy of shadcn's own theming registry. `packages/ui/src/theme/themes.ts` and shadcn `apps/v4/registry/themes.ts` both have 1086 lines and the same 24 theme names (neutral … yellow); they differ only in quote style. The 8 `style-*.css` sheets are shadcn's style token sheets.
- **shadcn upstream** (`oss/shadcn-ui`, MIT, `b19754f`, 2026-12-17): `apps/v4/registry` has authored bases `base` (Base UI, 64 components) and `radix`, generated `aria` and `ui-sdk` bases, 70 chart components, blocks, examples; 8 style sheets (luma, lyra, maia, mira, nova, rhea, sera, vega). A style is applied by adding `style-<name>` to `<body>`.
- **Base UI upstream** (`oss/base-ui`, MIT, `b1e93fb`, 2026-12-17): 45 headless component parts; no color tokens of its own. shadcn's default primitive since July 2026.
- **Color model in the ecosystem**: shadcn themes are raw CSS variables (`--background`, `--primary`, …, `--chart-5`, `--sidebar-*`) in OKLCH, one set for `:root` and one for `.dark`. Sherlock's "HSL" sliders are hue / lightness / chroma, which are OKLCH axes (`buildAccentColor` emits `oklch(L C H / A)`).

## Decision 1 — one color model

| | Raw tokens (ui-studio today, = shadcn's format) | Parametric (Sherlock) |
| --- | --- | --- |
| Stored | about 32 named colors per mode, each a literal value | source numbers per mode: accent, 4 chart colors, background, 4 surface layers, dividers |
| Edited | each color by hand | the source numbers; the rest is computed |
| Components receive | CSS variables | CSS variables (computed) |
| Change accent hue | re-do about 30 fields | one slider, everything follows |
| Import an ecosystem theme | exact | converted: close, not pixel-exact |
| Set one color to an arbitrary value | yes | no, only through source numbers |

Recommendation: parametric as the only editing model, with the resolver emitting shadcn's variable names so every copied library is themed without changes.

## Proposal — shape

```
ui-studio/
  apps/studio/        new app: showcase + workbench + integration surface
  packages/ui/        existing, untouched until cutover
  packages/shell/     existing, untouched until cutover
  vendor/shadcn/      verbatim copy, MIT license file + upstream commit recorded
  vendor/base-ui/     verbatim copy
```

Theme contract (what every library reads): CSS variables with shadcn's names in OKLCH for `:root` and `.dark`, plus our own extension variables for the Sherlock layers (surfaces, dividers, background pattern, type roles, shell geometry).

Component catalog: one entry per component (id, source library, upstream path, status, demos, options). The showcase renders from the catalog, so coverage is countable and nothing is left out.

Showcase page: title, description, Preview (default) / Code, then controls for every option.

Workbench v1: Sherlock's format — dockable left or right panel, placement remembered, tabs, sections that open on demand, mode toggle, Save by name, Revert. No fork, no factory reset.

## Sequence

1. New app on shadcn's Vite stack (React 19, Vite 8, TypeScript 6, Tailwind 4), catalog, showcase shell.
2. shadcn copied whole; every component mounted; record which variables each one reads.
3. Theme engine + workbench v1; dogfood on the shadcn set.
4. Base UI copied whole (headless parts + docs examples).
5. The ~1400-component set, once identified.
6. Our rules applied: the copied components become ours; every option parameterized; tables, charts, graphs.
7. Cutover: new packages replace `packages/ui` and `packages/shell` (old files removed, kept in git history), then Eucordia re-vendors with its four local patches upstreamed first.

## Standing rules respected

- Local work only for now; nothing committed, pushed or published until James says so.
- Eucordia's Design Studio sheet and the per-wedding theme editor are not touched.
- No W3C DTCG token format.

## Decisions (2026-12-18)

1. **Color model: parametric**, as Sherlock does it. One editing model; the resolver outputs shadcn's variable names.
2. **Third library: daisyUI**, James's fork (https://github.com/jamesnavinhill/daisyui, local clone C:\Users\james\projects\software\daisyui, daisyUI 5.8.3, MIT). James: "closest to what I've found in my style", "we like this style as our jumping off default". ReUI is not needed.

## Progress

Step 1, new app: `apps/studio` on shadcn's Vite stack (React 19, Vite 8, Tailwind 4). Run with `pnpm --filter @navin_hill/studio dev` and open http://127.0.0.1:4330.

Step 2, shadcn copied whole into `vendor/shadcn`: 1,693 registry files, 1,777 example files, 203 documentation files, license and upstream commit recorded in `vendor/shadcn/UPSTREAM.md`.

Catalog (`node scripts/build-catalog.mjs` in the app): 64 components, 70 chart components, 576 demos. 487 non-RTL demos mount as copied. The other 89 are listed with the imports that block them. The generated runtime import map includes only mounted demos, so production does not compile docs-only or RTL-only paths.

Step 3, theme engine + workbench: complete locally. `packages/theme` resolves colors, backgrounds, dividers, typography, chrome, shell geometry, density, radii and surface solidity to shadcn and ui-studio CSS variables. The workbench follows Sherlock's Theme / Type / Shell / Export structure with progressive sections, named saves, Revert, mode editing, export, and remembered left/right docking. Font assets are bundled locally.

Cleanup follow-up: the workbench now retains all 22 ui-studio presets and eight style profiles inside the parametric model; merges 40 font families with 93 generated local asset imports; adds secondary/status/text/fill sources and complete shadow controls; supports OKLCH/HSL/RGB/HEX export; and centralizes slider ranges. Graph derivation keeps all five charts, unused rail geometry was removed, density/spacing is unified, mono roles are consumed, and Pill Radius drives `rounded-full`. The source/output contract is in `packages/theme/MAPPING.md`.

Verification (2026-12-18): 13/13 resolver tests pass; 13/13 workbench browser checks pass; all 40 families and 93 local source files validate; app and repository typecheck pass; production build passes. The production walk warmed and verified all 134 pages and all 487 mounted demos with correct page/document titles and no console, page, request or HTTP errors. Spinner passes 7/7, Dropdown Menu 12/12, and all 70 chart pages pass. The report and 134 screenshots are in `apps/studio/artifacts/showcase-walk`; workbench screenshots/report are in `apps/studio/artifacts/workbench`. Nothing is committed, pushed or published.
