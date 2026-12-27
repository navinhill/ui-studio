# @navin_hill/ui-studio-templates

Template model and built-in page templates for ui-studio. A template separates **structure + motion** (React sections on semantic theme tokens + `@navin_hill/ui-studio-motion`), **content** (navigation + flat slot map: copy, media, lists) and **identity** (the active `@navin_hill/ui-studio-theme` preset).

- **Pure entry** `@navin_hill/ui-studio-templates` — schema, slot accessors, validation, built-in manifests + content (no React).
- **React entry** `@navin_hill/ui-studio-templates/react` — `TemplateProvider`, `useTemplate`, `TemplateLink`, `Slot`, `Media`.
- **Templates** — `@navin_hill/ui-studio-templates/<slug>` (e.g. `padel-club`), registry `TEMPLATE_COMPONENTS` in `src/templates.tsx`.

## Built-in templates

| Slug | Pages | Motion recipes | Source |
|---|---|---|---|
| `padel-club` | 12: Home · Courts · Coaching · Coaches (CMS list, 6) · Coach detail (CMS item) · Memberships · Events (CMS list, 8) · Event detail (CMS item) · About · Visit · Legal (docs + empty fallback) · 404 | reveal-rise, reveal-up, reveal-fade, reveal-scale, reveal-left, reveal-blur, stagger, text-split, marquee, circular-text, counter, scroll-progress | Framer archive `Padel Club (copy)` (26 routes) |
| `morrow` | 15: Home · About · Services (CMS list, 6) · Service detail (CMS item) · Work (CMS list, 6) · Case study (CMS item) · Pricing · Insights (CMS list, 9) · Article (CMS item) · Careers (CMS list, 4) · Open role (CMS item) · Contact · Privacy policy · Terms · 404 | scroll-progress, reveal-rise, reveal-up, reveal-fade, reveal-scale, reveal-left, stagger, text-split, marquee, counter, scroll-parallax | Framer archive `Morrow - Consultant Website Template (copy)` (36 routes) |
| `hive` | 6: Home · About · Pricing · Contact · Legal (tabbed Terms / Privacy / Cookies) · 404 | reveal-rise, reveal-up, reveal-fade, reveal-scale, stagger, text-split, counter, scroll-progress | Framer archive `Hive (copy)` (6 routes) |
| `morph` | 7: Home · Work (CMS list, 4) · Work detail (CMS item, 7 chapters) · About · Guide · Contact · 404 | reveal-rise, reveal-up, reveal-fade, reveal-scale, reveal-blur, stagger, text-split, marquee, counter, scroll-parallax, float, grain, pixel-wipe, scroll-progress | Framer archive `Morph (copy)` (10 routes) |
| `relay` | 2: Home (one-page with anchors) · 404 | scroll-progress, reveal-rise, reveal-up, reveal-left, stagger, text-split, counter | Framer archive `Relay - SaaS Landing Page (copy)` (2 routes) |

All five come from `.agents/skills/framer-import/examples/<slug>/` (audit, rebuild and verify reports) and `.agents/skills/hue/examples/<preset-id>/design-model.yaml`.

```tsx
import { PadelClubTemplate, PADEL_CLUB_CONTENT, PADEL_CLUB_MANIFEST } from "@navin_hill/ui-studio-templates/padel-club"

<PadelClubTemplate page="home" />                                  // default content + media store
<PadelClubTemplate page="coach-detail" slug="elena-brooks" />      // CMS detail pages take a slug (defaults to the first item)
<PadelClubTemplate page="events" content={myContent} assetBase="/my/media" />   // replace copy, media, nav
```

## Routing

Each template ships a pure `routes.ts` so hosts can drive routing without React:

| Template | Route table | Resolver | Detail default | Helpers |
|---|---|---|---|---|
| `padel-club` | `PADEL_CLUB_PAGE_ROUTES` | `resolvePadelClubRoute(href, content)` | `padelClubDefaultSlug(page, content)` | legal docs `privacy`, `terms` |
| `morrow` | `MORROW_PAGE_ROUTES` | `resolveMorrowRoute(href, content)` | `morrowDefaultSlug(page, content)` | `MORROW_PAGE_IDS`, `MORROW_PAGE_TITLES` |
| `hive` | `HIVE_PAGE_ROUTES` | `resolveHiveRoute(href, content)` | — (static pages) | `HIVE_LEGAL_DOCS`, `hiveLegalDocFromAnchor(anchor)` |
| `morph` | `MORPH_PAGE_ROUTES` | `resolveMorphRoute(href, content)` | `morphDefaultSlug(page, content)` | `morphWorkBySlug(slug, content)` |
| `relay` | `RELAY_PAGE_ROUTES` | `resolveRelayRoute(href, content)` | — (one page) | `RELAY_ANCHORS` |

`<XTemplate page slug onNavigate>` switches pages internally when `onNavigate` is omitted. Detail pages (`:slug` routes, plus Hive's Legal `slug` tab and Padel's legal docs) select their item by `slug` (defaulting to the first item); unknown explicit slugs render the 404 page, and unknown paths resolve to `not-found`.

## Theme presets

Each template's manifest declares a `suggestedPreset` — a hue-generated OKLCH preset (group `Templates` in `@navin_hill/ui-studio-theme`) that reproduces the source palette without touching template code. The presets also carry the optional `highlight` role used by templates for brand pop colours (`bg-highlight text-highlight-foreground`).

In the Studio showcase (`apps/studio/src/showcase/templates/<slug>.tsx`), all five demos share `TemplateDemoChrome` (`template-demo-chrome.tsx`): page tabs, the detail-item switcher and a one-click preset chip (`aria-label="Apply the … theme preset"`, `aria-pressed` when active) that applies `manifest.suggestedPreset` through the same code path as the Theme Workbench — Studio's theme is global, so applying it updates the whole app and marks the working theme dirty until saved in the Workbench.

| Template | Preset id | Brand (light) |
|---|---|---|
| `padel-club` | `padel-club` | electric blue + lime highlight + cream + ink |
| `morrow` | `morrow` | ink-black actions, indigo highlight, grey surfaces, spectrum charts |
| `hive` | `hive` | electric blue + cream highlight, sharp 0px radii |
| `morph` | `morph` | ink-black actions, bubblegum-pink highlight, mint secondary |
| `relay` | `relay-saas` | deep-green ink actions, acid-lime highlight, pastel cards |

Source design models: `.agents/skills/hue/examples/<preset-id>/design-model.yaml` → `hue-to-preset.mjs --sync` → `packages/theme/scripts/build-preset-data.mjs`.

## Content slots

`TemplateContent = { nav: NavItem[]; slots: Record<string, SlotValue> }`. Slot ids are dotted paths (`home.hero.titleTop`, `home.ways.cards`, `eventDetail.event`, `common.faqs`, `footer.*`); media are `{ media: "image" | "video", src, alt }` resolved against `manifest.assetBase` (default `/templates/<slug>`, served from `apps/studio/public/templates/<slug>/`, source of truth in `packages/templates/assets/<slug>/`).

- Replace copy → edit `content.slots` (or pass your own `content`).
- Replace media → swap files in the asset store or change `MediaRef.src`.
- Refresh navigation → edit `content.nav` + `manifest.nav`.

## Validation

```ts
import { validateTemplate, collectMediaRefs } from "@navin_hill/ui-studio-templates"
const issues = validateTemplate(PADEL_CLUB_MANIFEST, myContent, { hasAsset: (src) => fs.existsSync(path.join(assetDir, src)) })
// TemplateContent / TemplateManifest types + every template's content live in the pure entry: MORROW_CONTENT, HIVE_CONTENT, MORPH_CONTENT, RELAY_CONTENT, PADEL_CLUB_CONTENT.
```

## Commands

```bash
pnpm --filter @navin_hill/ui-studio-templates test
pnpm --filter @navin_hill/ui-studio-templates typecheck
pnpm --filter @navin_hill/ui-studio-templates build
```

## Adding a template

Follow `.agents/skills/framer-import/SKILL.md` (Stage 5) and `references/ui-studio-integration.md` for every registration point (package exports, showcase page + `modules.ts`, registry item, assets, tests).
