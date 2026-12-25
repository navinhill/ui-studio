# Session Handoff — Scroll-Fade Surface Isolation Fix (12-24-26)

- **Date:** December 24, 2026
- **Branch:** `main`
- **Commit:** [`df50b483979462b28c902501dbfc80b2181fa015`](https://github.com/navinhill/ui-studio/commit/df50b483979462b28c902501dbfc80b2181fa015) (`df50b48`) — `fix(studio): isolate scroll-fade mask to inner scroller so container surfaces never bleed backdrop through edges`
- **CI Verification on `df50b48` (All Green):**
  - `Changesets`: **success** — https://github.com/navinhill/ui-studio/actions/runs/51724491701
  - `Release` (`pnpm install --frozen-lockfile` + `pnpm -r typecheck` + publish check): **success** — https://github.com/navinhill/ui-studio/actions/runs/51724491662
  - `CodeQL / Push on main` (`Analyze (actions)` + `Analyze (javascript-typescript)`): **success** — https://github.com/navinhill/ui-studio/actions/runs/51724490961

---

## User Intent Captured
- The user spotted a visual defect on dark pages with patterned backgrounds (`cross-grid` / `dot-grid`): the top and bottom scroll-fade bands were fading the container's own surface background to transparent, causing the outer page background pattern (`+ + +`) to bleed sharply through the top and bottom edges of floating pages.
- Standing rule: **scroll fades must never fade a container's own background, surface, or border** — only scrolling inner content should fade cleanly into the container's unbroken surface.

---

## Root Cause & Durable Fix (`df50b48`, 4 files)
- **Root Cause:** Unlike Sidebar (`.studio-catalog > .studio-catalog-nav`), Workbench (`.studio-workbench > .studio-workbench-body`), Builder panels (`.studio-builder-panel > .studio-builder-panel-body`), and Popovers (`Popover.Popup > .studio-scroll-fade`), the main content column had its DOM inverted: `.studio-workspace-main` (the scroller carrying `mask-image`) wrapped `.studio-content-surface` (the floating shell card painting `background: var(--ui-panel)`, `border::before`, `border-radius`, and `box-shadow`). As a result, `mask-image` masked out `.studio-content-surface`'s background and border at the top `24px` and bottom `52px` of the viewport.
- **Changes:**
  - `apps/studio/src/App.tsx`: Hoisted `.studio-content-surface` outside `.studio-workspace-main` and placed `.studio-main-overlay` as a sibling inside `.studio-content-surface` (above `.studio-workspace-main`, unmasked and non-scrolling).
  - `apps/studio/src/styles/studio.css`:
    - Made `.studio-content-surface` a viewport-framed `flex: 1; min-height: 0; overflow: hidden` container matching `.studio-catalog` and `.studio-workbench`.
    - Kept `.studio-workspace-main` strictly `background: transparent` inside `.studio-content-surface` so `mask-image` fades only scrolling inner content into the unbroken parent surface.
    - Added `overflow: hidden` on floating `.studio-catalog` and `.studio-workbench`, removed obsolete `.studio-main-overlay` floating offset overrides and dead `.studio-catalog-flyout` scroll-fade selector.
  - `docs/styling-states.md` & `docs/configuration.md`: Documented the content-only inner-scroller scroll-fade contract post-verification.

---

## Verification Evidence
- **Live Playwright & Visual Proof (`http://127.0.0.1:4330/`):**
  - Dark mode + Cross Grid reproduction (`LandingPage` mid-scroll) with full-page and close-up top/bottom edge screenshots confirmed `.studio-content-surface` stays 100% unmasked (`maskImage: "none"`, `surfaceTop: 7px === catalogTop`, `surfaceBottom: 913px === catalogBottom`, `14px` rounded corners pinned at all 4 corners), `.studio-workspace-main` and every masked scroll container report `backgroundColor: rgba(0, 0, 0, 0)`, and zero backdrop bleed occurs at top or bottom edges.
  - Full 12-check regression suite (`verify-all-fixes.mjs`) re-passed with **0 errors**.
- **Workspace Checks:** `pnpm --filter @navin_hill/studio test:library`, `pnpm typecheck` (`8/8` packages), and `pnpm --filter @navin_hill/studio build` (`7.43s`) all passed.
