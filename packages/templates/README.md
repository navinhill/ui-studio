# @navin_hill/ui-studio-templates

Template model and built-in page templates for ui-studio. A template separates **structure + motion** (React sections on semantic theme tokens + `@navin_hill/ui-studio-motion`), **content** (navigation + flat slot map: copy, media, lists) and **identity** (the active `@navin_hill/ui-studio-theme` preset).

- **Pure entry** `@navin_hill/ui-studio-templates` — schema, slot accessors, validation, built-in manifests + content (no React).
- **React entry** `@navin_hill/ui-studio-templates/react` — `TemplateProvider`, `useTemplate`, `TemplateLink`, `Slot`, `Media`.
- **Templates** — `@navin_hill/ui-studio-templates/<slug>` (e.g. `padel-club`), registry `TEMPLATE_COMPONENTS` in `src/templates.tsx`.

## Built-in templates

| Slug | Pages | Motion recipes | Source |
|---|---|---|---|
| `padel-club` | Home · Courts · Coaching · Coaches (CMS list, 6 items) · Coach detail (CMS item) · Memberships · Events (CMS list, 8 items) · Event detail (CMS item) · About · Visit · Legal (CMS docs + empty fallback) · 404 | reveal-rise, reveal-up, reveal-fade, reveal-scale, reveal-left, reveal-blur, stagger, text-split, marquee, circular-text, counter, scroll-progress | Framer archive `Padel Club (copy)` → see `.agents/skills/framer-import` |

```tsx
import { PadelClubTemplate, PADEL_CLUB_CONTENT, PADEL_CLUB_MANIFEST } from "@navin_hill/ui-studio-templates/padel-club"

<PadelClubTemplate page="home" />                                  // default content + media store
<PadelClubTemplate page="coach-detail" slug="elena-brooks" />      // CMS detail pages take a slug (defaults to the first item)
<PadelClubTemplate page="events" content={myContent} assetBase="/my/media" />   // replace copy, media, nav
```

## Routing

Each template ships a pure `routes.ts` (`PADEL_CLUB_PAGE_ROUTES`, `PADEL_CLUB_PAGE_TITLES`, `resolvePadelClubRoute(href, content)`, `padelClubDefaultSlug(page, content)`) so hosts can drive routing without React. `<PadelClubTemplate page slug onNavigate>` switches pages internally when `onNavigate` is omitted; detail pages (`coach-detail`, `event-detail`, `legal`) select their item by `slug`, and unknown paths resolve to `not-found`.

## Content slots

`TemplateContent = { nav: NavItem[]; slots: Record<string, SlotValue> }`. Slot ids are dotted paths (`home.hero.titleTop`, `home.ways.cards`, `eventDetail.event`, `common.faqs`, `footer.*`); media are `{ media: "image" | "video", src, alt }` resolved against `manifest.assetBase` (default `/templates/<slug>`, served from `apps/studio/public/templates/<slug>/`, source of truth in `packages/templates/assets/<slug>/`).

- Replace copy → edit `content.slots` (or pass your own `content`).
- Replace media → swap files in the asset store or change `MediaRef.src`.
- Refresh navigation → edit `content.nav` + `manifest.nav`.

## Validation

```ts
import { validateTemplate, collectMediaRefs } from "@navin_hill/ui-studio-templates"
const issues = validateTemplate(PADEL_CLUB_MANIFEST, myContent, { hasAsset: (src) => fs.existsSync(path.join(assetDir, src)) })
```

## Commands

```bash
pnpm --filter @navin_hill/ui-studio-templates test
pnpm --filter @navin_hill/ui-studio-templates typecheck
pnpm --filter @navin_hill/ui-studio-templates build
```

## Adding a template

Follow `.agents/skills/framer-import/SKILL.md` (Stage 5) and `references/ui-studio-integration.md` for every registration point (package exports, showcase page + `modules.ts`, registry item, assets, tests).
