# Workbench audit — Sherlock, Eucordia, ui-studio

Audit date: 2026-12-18. **No product code was changed.** The three workbenches were audited from
source, live DOM, and real browser screenshots.

## Repos audited (HEAD)

| Repo | Path | HEAD | Notes |
| --- | --- | --- | --- |
| Sherlock | `C:\Users\james\projects\software\sherlock` | `bf51a20` (2026-11-14) | Cloned fresh for this audit |
| Eucordia | `C:\Users\james\projects\software\eucordia` | `34b1ea4` (2026-12-17) | Vendors ui-studio/ui-shell v0.1.6 under `packages/` |
| ui-studio | `C:\Users\james\projects\software\ui-studio` | `75079c2` (2026-12-08) | Packages 0.1.6; no runnable host app in repo |

## Deliverables

1. [01-sherlock-workbench-audit.md](01-sherlock-workbench-audit.md) — Sherlock's Theme Workspace workbench (the reference / canon-level workbench), every tab, section, control, range, default, action, persistence path, and wiring.
2. [02-eucordia-workbench-audit.md](02-eucordia-workbench-audit.md) — Eucordia's Design Studio / Settings sheet workbench, exact layout and dials, byte-for-byte comparison with ui-studio, plus the separate wedding `Theme Studio` route.
3. [03-ui-studio-workbench-audit.md](03-ui-studio-workbench-audit.md) — ui-studio's published workbench (`ThemeCustomizerPanel`, `ShellSurfaceSelect`, `SettingsSheet`, theme engine), exact layout, dials, engine data, and behavior findings.
4. [04-missing-matrix.md](04-missing-matrix.md) — Side-by-side matrix and quantified gap analysis: what is missing from ui-studio first, then Eucordia.
5. [workbench-audit.html](workbench-audit.html) — standalone browser gallery with all screenshots and the short version of each audit.

## Raw evidence

- `evidence/sherlock-workbench-live-inventory.json` — live DOM/dial inventory of every Sherlock workbench tab & accordion (captured from `http://127.0.0.1:4310`).
- `evidence/eucordia-workbench-live-inventory.json` — live DOM/dial inventory of the Eucordia sheet (Theme/Colors, Typography, Other, Layout, Navigation, Style/Preset option lists, saved theme flow, Copy CSS dialog).
- `evidence/ui-studio-workbench-live-inventory.json` — same inventory for the ui-studio package components.
- `screenshots/sherlock/`, `screenshots/eucordia/`, `screenshots/ui-studio/` — PNG captures at 1600px CSS width (2x DPR).

## Capture method (so the evidence is reproducible)

- **Sherlock**: `npm install`; `vite --port 4310 --host 127.0.0.1`; headless Chrome (Puppeteer, 1600×1200 @2x). Dismissed the BYOK modal with the real **Browse Without Key** button, opened `/settings`, clicked **Theme**, then **Open Workbench**. Accordions were expanded one at a time and each section was captured; each tab's collapsed state was also captured.
- **Eucordia**: local `pnpm --filter @eucordia/web dev` (Vite on :5173). The admin shell requires auth and a real wedding row, so the browser intercepted only the two read endpoints for a demo slug (`/api/weddings/by-slug/demo` and `/api/weddings/<id>/home`) with a harmless fake workspace. Everything rendered (shell, avatar menu, Settings sheet, UI Studio/Preferences entry, Layout, Navigation, ThemeCustomizerPanel, saved-theme flow, Copy CSS dialog) is the real Eucordia app and real vendored packages. **No database rows were created or modified.**
- **ui-studio**: the repo has only `packages/ui` and `packages/shell` and no host app. Screenshots were rendered by a temporary Vite harness (since deleted; repo git status clean) that mounted the real `SettingsSheet` from `packages/shell` and the real `ThemeCustomizerPanel` / `ShellSurfaceSelect` / providers from `packages/ui`, using the same Tailwind + `style-*.css` token setup Eucordia uses. The surrounding mock page is only a backdrop; the sheet and all its contents are the unmodified ui-studio package code.

## One-line verdict

- **Sherlock** has the full canon-level theme workbench: 4 tabs (Theme / Type / Shell / Export), 12 full-theme templates, 44 slider controls across the panel (80 numeric parameters per mode + typography families/variants + chrome + theme actions), live dockable workbench host (left/right, persisted), draft/save/revert/fork/factory-reset, JSON + resolved CSS export, and palette swatches.
- **ui-studio** publishes a much narrower token-customizer sheet: 3 modes, 8 style profiles, Default + 22 color presets, 31 color-token swatches (+ shadow color), 6 numeric sliders, 3 font selects, saved themes, and a Copy CSS dialog. Missing entirely: parametric HSL accent/graph/background/surface controls, background patterns, dividers, shell geometry, rendering density, radius tiers, chrome family, typography role profiles/global scale, and the theme-slot/factory-reset workflow.
- **Eucordia's workbench is ui-studio 0.1.6 verbatim**: `theme-customizer.tsx` is byte-identical (SHA-256 `2270C29F…B2852B`); only 3 of ui-studio's `src` files differ (`theme-provider.tsx`, `theme-store.ts`, `shell-surfaces.ts`). It inherits every ui-studio gap, which is why it appears to be missing over half the dials versus Sherlock (6 sliders vs 44; 38/44 = 86% of Sherlock's sliders absent). Eucordia adds a 4-row Layout preferences block + 3-region surface select, and a Navigation tab.
