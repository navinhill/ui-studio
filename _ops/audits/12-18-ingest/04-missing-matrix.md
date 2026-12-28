# 04 — What is missing: ui-studio first, then Eucordia

Ground truth: [Sherlock workbench](01-sherlock-workbench-audit.md) as the rich canon-level workbench,
[ui-studio](03-ui-studio-workbench-audit.md) as the published package workbench, and
[Eucordia](02-eucordia-workbench-audit.md) as the vendored consumer. All counts are from the live
DOM + source at the HEADs listed in [README.md](README.md).

## 1. Quantified dial gap

| Metric | Sherlock | ui-studio (Theme tab) | Eucordia (Design Studio Theme tab) |
| --- | --- | --- | --- |
| Numeric slider controls visible per session | **44** | **6** | **6** (identical file) |
| Schema-backed numeric parameters (per mode / stored) | **80** | **6** | **6** |
| Color inputs | HSL triples per tone + opacity: Accent 3; 4 Graphs × 4; 4 Surfaces × 4; Background 4 numeric color-ish + variant; Divider 3 tone; (raw semantic tokens derived from these) | **32** raw color fields (31 semantic tokens + shadow color), each picker + text | **32** (same) |
| Font family selects | 4 roles (UI/Display/Labels/Data Text) with 10/10/6/5 options | 3 (Sans/Serif/Mono) with 14/12/7 options + System | 3 (same) |
| Typography adjustment sliders | 4 roles × 4 (size/weight/tracking/leading) + 2 global scale = **18** | 1 (Letter Spacing) | 1 (same) |
| Full-theme templates / library | **12** templates (Default, Blueberry, 8 surface presets, 2 custom slots) + Fork + Factory Reset Active/All | Default + **22** color presets + **8** style profiles + named saved themes | same as ui-studio |
| Layout/shell controls | 5 geometry + 2 rendering + 7 divider + 4 radius + 3 chrome + 4 background variants + 9 background numerics | Layout tab: 8 surface regions × Seamed/Floating only | Layout tab: 4 preference rows (2 options each) + 3 surface regions × Seamed/Floating |
| Export | JSON Token Snapshot + resolved CSS (active mode) + 11 palette swatches | Copy CSS dialog (OKLCH/HSL/RGB/HEX only) | same as ui-studio |
| Workbench host | Docked left/right panel, persisted placement, sidebar trigger on every route, multi-panel host | Right Sheet (672px max), no dim/blur, 3 sections + app sections | Same Sheet + Eucordia Layout additions |

**“Over half the dials missing” is confirmed and quantified:**
- Sherlock exposes **44** sliders in the panel; ui-studio/Eucordia expose **6** → **38 of 44
  (86.4%) absent**.
- Counting stored numeric parameters: Sherlock has **80** per mode; ui-studio/Eucordia have **6** →
  **74 of 80 (92.5%) absent**.
- The gap is qualitative too: ui-studio's 31 raw semantic token fields are a different model
  (direct token replacement) rather than Sherlock's parametric HSL/opacity layer system, so even
  where both edit color, the behavior and derived states (hover/charts/surfaces/dividers) differ.

## 2. Capability matrix

Legend: ✅ present · ⚠️ partial/different model · ❌ absent.

| Capability | Sherlock | ui-studio | Eucordia |
| --- | --- | --- | --- |
| Entry | Sidebar Workbench trigger (every route) + Settings → Theme → Open Workbench | Header gear + LayoutMenu "Theme generator…" → `customizerOpen` | Avatar menu: Preferences + UI Studio (both open same sheet); no "Design Studio" label at HEAD |
| Host shape | Dockable left/right panel, persisted `app_workbench_placement`, width = utility token, overlay <xl | Right modal Sheet, `sm:max-w-2xl` (672px), transparent/no-blur overlay | Same right Sheet + no dim/blur |
| Multi-panel host | ✅ registered panels host (only Theme registers at HEAD) | ❌ | ❌ |
| Light/Dark/System mode | Light/Dark app toggle (per-mode values stored separately) | ✅ 3-mode toggle; ⚠️ mode **not persisted** by package store | ✅ patched to persist localStorage + `eucordia-theme` cookie on `.eucordia.org` |
| Per-mode separate values | ✅ accent/graphs/background/surfaces/dividers per mode | ✅ light/dark token sets; colors edit current mode, shape/shadow writes both | same as ui-studio |
| Accent parametric HSL | ✅ Hue 0–360 / Lightness .3–.8 / Chroma 0–.18 + preview + reset | ❌ (only raw `primary` etc. token fields) | ❌ (same vendored file) |
| Graph palette | ✅ 4 graphs × (hue/lightness/chroma/opacity) + Derive From Accent | ⚠️ only 5 raw `chart-1..5` color fields | ⚠️ same |
| Background treatment | ✅ 4 variants (plain, dot-grid, cross-grid, scanlines) + 9 sliders (hue/lightness/chroma/opacity/grid ink/pattern opacity/grid size/glow/scanlines) | ❌ | ❌ |
| Surface stack | ✅ 4 layers (shell/panel/rail/surface) × 4 + stack preview + Match Accent Hue | ❌ (raw `background`/`card`/`sidebar` tokens only; no layer/opacity/stack) | ❌ |
| Chrome family | ✅ Glass / Solid / Line | ❌ | ❌ |
| Typography role profiles | ✅ 4 roles × (family + size/weight/tracking/leading) | ❌ | ❌ |
| Global type scale | ✅ Global Size Scale (Compact/Standard/Large) + Global Weight Profile (Regular/Balanced/Strong) + preview | ❌ | ❌ |
| Typography basic | 4 role families | ✅ 3 font selects (Sans/Serif/Mono), Letter Spacing slider; shared buggy option lists | ✅ same |
| Shell geometry | ✅ Sidebar/Rail/Utility/Toolbar/Content Measure sliders | ❌ | ❌ |
| Rendering density/solidity | ✅ Surface Solidity + Density sliders | ❌ | ❌ |
| Dividers | ✅ tone HSL + width + strength + accent tint + edge glow + preview | ❌ | ❌ |
| Radius system | ✅ Shell / Panel / Control / Pill (4 sliders, 0–28px) | ⚠️ single `Radius` slider 0–2.5rem | ⚠️ same |
| Shadow controls | ❌ (uses divider/surface depth; no shadow section) | ✅ Color, Opacity, Blur, Offset Y (spread/offset X unexposed) | ✅ same |
| Raw semantic token editing | ❌ (derived from parametric layers) | ✅ 31 tokens + shadow color (ColorSwatch picker + text) | ✅ same |
| Full-theme template library | ✅ 12 full themes incl. 2 custom slots | ⚠️ Default + 22 color presets + 8 style profiles (orthogonal) | ⚠️ same |
| Save/Revert drafts + dirty state | ✅ Save, Revert, dirty indicator on Settings Theme header | ❌ | ❌ |
| Fork to custom slot / Factory resets | ✅ Fork to Custom Slot, Factory Reset Active, Factory Reset All | ❌ (Reset to default exists; keeps saved themes) | ❌ |
| Named saved themes | ❌ (slots instead) | ✅ name + save + apply/delete + toasts | ✅ same |
| Copy CSS export | ✅ Resolved Styles CSS (active mode) + Copy | ✅ Dialog with OKLCH/HSL/RGB/HEX + generated :root/.dark + Copy | ✅ same |
| JSON token snapshot export | ✅ Token Snapshot JSON + Copy | ❌ | ❌ |
| Palette swatches overview | ✅ 11 swatches | ❌ | ❌ |
| Style CSS application | n/a | ⚠️ 8 `style-*.css` shipped/imported but never applied; Style = radius+font token patch | ⚠️ same |
| Layout preferences (nav placement, collapse, overlay mode, sheet push) | ❌ | ❌ | ✅ 4 rows, 2 options each, cookie-persisted |
| Shell surface treatment selector | ❌ (shell chrome control differs) | ✅ 8 regions × Seamed/Floating, all seamed default | ⚠️ 3 regions (nav/chat/content) × Seamed/Floating, all **floating** default |
| Navigation customization (reorder/rename/icon/hide) | ❌ | ✅ NavCustomization (manifest-driven) | ✅ same, 10 Eucordia manifests in 4 groups |
| App-contributed settings sections | ❌ | ✅ via `collectAppSettings(manifests)` | ✅ retained |
| Wedding-editor isolation | n/a | ❌ (single store; Eucordia fork adds storageKey) | ✅ `eucordia-wedding-theme` storage key for `/$slug/theme` route (separate surface) |

## 3. Discussion — what is missing from ui-studio first

Ordered from the evidence; this is a gap list, not a build plan.

1. **Parametric color system.** Nothing in ui-studio exposes accent HSL (hue/lightness/chroma),
   graph HSL+opacity with Derive From Accent, surface-layer HSL+opacity, or divider tone/effects.
   ui-studio instead edits 31 raw semantic tokens per mode; Sherlock derives its whole palette from
   parametric layers. That model gap accounts for most of the 38 missing sliders.
2. **Background system.** No variant select (plain/dot-grid/cross-grid/scanlines) and none of the 9
   background sliders (hue/lightness/chroma/opacity/grid ink/pattern opacity/grid size/glow/
   scanline strength).
3. **Surface stack.** No Shell/Rail/Panel/Surface layer controls, no stack preview, no Match Accent
   Hue. ui-studio's tokens have background/card/sidebar but not a layer stack.
4. **Shell tuning.** Missing Geometry (5 sliders), Rendering (Surface Solidity, Density), Dividers
   (7 sliders + preview), four-tier Radius System (ui has one radius), Chrome Family (Glass/Solid/
   Line). The Layout tab only hosts the 8-region surface select; it has no layout/geometry controls.
5. **Typography model.** Only Sans/Serif/Mono + Letter Spacing. Missing UI/Display/Labels/Data Text
   role families (10/10/6/5 options), 4×4 per-role adjustment sliders, Global Size Scale (Compact/
   Standard/Large), Global Weight Profile (Regular/Balanced/Strong), and the live preview.
6. **Theme workflow.** Missing draft Save/Revert + dirty state, Fork To Custom Slot, Factory Reset
   Active/All, and full-theme templates (12 vs 22 color presets + 8 styles). ui-studio has saved
   named themes and presets/styles, but not the slot/draft workflow.
7. **Export.** Only Copy CSS (4 formats) exists; no JSON Token Snapshot, no palette swatches.
8. **Workflow/host details.** Right Sheet only (no docked workbench host, no placement persistence,
   no sidebar trigger). Mode selection isn't persisted in the package store. Style CSS files are
   shipped/imported but never applied. Shadow Spread/Offset X are in the type but not exposed.
   Font option lists have inconsistencies (Barlow missing stack; IBM Plex Sans not offered; Delius
   Swash Caps missing stack; Source Code Pro in both Sans and Mono). Token inputs clip long OKLCH
   values.

Not missing — ui-studio extras Sherlock does not have (keep in mind when discussing, so we don't
lose them): 31 raw semantic token fields + shadow color, 22 color presets + 8 style profiles,
named saved themes, CSS format switch (OKLCH/HSL/RGB/HEX), 4 shadow controls, Spacing slider,
8-region shell surface select, Navigation customization, app-contributed settings sections.

## 4. Then Eucordia — what is missing there

Eucordia's Theme tab is **byte-for-byte ui-studio 0.1.6** (`theme-customizer.tsx` SHA-256 matches),
so it simply inherits §3 items 1–8 in full. Nothing about the missing dials is Eucordia-specific
code that was deleted; the vendored panel never contained them (git history: single vendoring commit
`d4b92e1`).

Beyond inheriting ui-studio's gaps, Eucordia-specific evidence:

- **Workbench entry/labels drift:** avatar menu currently has both **Preferences** and **UI Studio**
  opening the identical sheet; no menu item or sheet title says "Design Studio". (Per the recorded
  shell expectation, the avatar menu should be Profile → Site Settings → Design Studio → Sign out.)
  `LayoutMenu` is dead code in Eucordia.
- **Layout tab shape:** Eucordia's Layout tab = 4 preference rows (Side Rail/Top Rail, Icons/Hidden,
  Dialogue/Sheet, Float Over/Shift Content) + 3-region ShellSurfaceSelect (Navigation rail/Chat
  panel/Content, default Floating). This is Eucordia-specific and not in ui-studio's Layout tab;
  it must not be lost if the vendored package is replaced.
- **Eucordia-only store patch:** mode persistence (localStorage + `eucordia-theme` cross-subdomain
  cookie) and `storageKey` isolation (used by the separate per-wedding Theme Studio route) live
  only in Eucordia's vendored copy. Replacing ui-studio wholesale loses them unless folded into
  ui-studio.
- **Shell surface model:** Eucordia trimmed ui-studio's 8 regions to 3 (its shell has no header/
  terminal/context/status/context-rail regions) and made all 3 default floating. ui-studio's
  SettingsSheet Layout tab still lists all 8 regions.
- **Wedding Theme Studio is separate:** `/$slug/theme` uses `ThemeStoreProvider
  storageKey="eucordia-wedding-theme"` + the same `ThemeCustomizerPanel`, plus 3 layout variant
  buttons and Publish Theme; it shares the missing dials but is a different surface (do not merge
  with the app's Design Studio). See screenshot `eucordia/14-eucordia-wedding-theme-studio.png`.
- **Other shell observations:** Eucordia imports all 8 `.style-*` CSS sheets but never applies
  them; Style select only swaps radius+fonts (same as ui-studio). Layout preference values persist
  via cookies; nav prefs via localStorage; theme via localStorage `admin-theme`.

## 5. Open decisions surfaced by the evidence (for the directions stage)

1. Which color model should ui-studio own as the source of truth: Sherlock's parametric
   accent/graph/surface/background/divider layer system, ui-studio's raw 31-token system, or both
   (parametric generates/adjusts tokens, raw tokens remain editable)?
2. Do we want all Sherlock families in the ui-studio workbench (background, surfaces, dividers,
   geometry, rendering, chrome, radius tiers, typography roles), and does the right-side Settings
   sheet stay the host shape or become a dockable workbench?
3. Preserve ui-studio's preset/style/saved-theme model while adding Sherlock's slots/fork/factory
   reset/draft dirty state — or reconcile the 12 full-theme templates with the 22 presets + 8
   styles?
4. Upstream Eucordia's mode persistence + storageKey isolation into ui-studio before touching
   vendored copies; keep the 4 Eucordia layout preferences and 3-region shell surface select.
5. Fix entry naming ("Design Studio" vs Preferences/UI Studio) and duplicate menu entries in
   Eucordia.
