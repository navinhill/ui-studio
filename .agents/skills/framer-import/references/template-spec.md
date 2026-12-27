# Template spec — `@navin_hill/ui-studio-templates`

Three separable concerns: **structure + motion** (React sections), **content** (`TemplateContent`: nav + flat slot map), **identity** (the active `@navin_hill/ui-studio-theme` preset). Tokens are never hard-coded.

## Manifest (`TemplateManifest`, `src/schema.ts`)

```ts
{
  schemaVersion: 1,
  slug: "padel-club",                    // ^[a-z0-9][a-z0-9-]*$
  name: "Padel Club",
  version: "0.1.0",
  description: "…",
  tags: ["sports", "club", "cms", "forms"],
  assetBase: "/templates/padel-club",    // served media store
  pages: [
    { id: "home", route: "/", title: "Home", kind: "page", sections: ["nav", "hero", …] },
    { id: "events", route: "/event", title: "Events", kind: "collection", collection: "events", sections: […] },
    { id: "event-detail", route: "/event/spring-doubles-open", title: "Event detail", kind: "item", collection: "events", sections: […] },
  ],
  nav: [{ label: "Home", href: "/" }, …],   // navigation is data
  motion: ["reveal-rise", "marquee", "circular-text", …],   // recipe ids from @navin_hill/ui-studio-motion
  suggestedPreset: "…",                  // optional theme preset id
  provenance: { origin: "framer-archive", archive: "framer-templates/<dir>", rebuilt: "framer-templates-rebuilt/<slug>" }
}
```

## Content (`TemplateContent`)

```ts
{ nav: NavItem[]; slots: Record<string, SlotValue> }
type SlotValue = string | number | boolean | null | MediaRef | SlotValue[] | { [key: string]: SlotValue }
type MediaRef  = { media: "image" | "video"; src: string; alt: string; poster?: string; aspect?: string }
```

- **Slot id convention:** `<page>.<section>.<name>` (e.g. `home.hero.titleTop`, `home.ways.cards`, `eventDetail.event`, `visit.form`), shared content `common.*` (`common.faqs`), chrome `brand.name`, `nav.menu`, `nav.cta`, `footer.*`.
- Lists and structured objects are slot values (typed in `content.ts` with interfaces such as `PadelEvent`, `PadelTier`, `PadelFaqs`). Keep a top-level slot per section group.
- Media `src` is relative to `assetBase` (or absolute `http(s)`/`data:`). Files live in `packages/templates/assets/<slug>/` and are mirrored to `apps/studio/public/templates/<slug>/`.
- Content is plain JSON-serialisable data → swap copy, media or nav without touching JSX.

## Accessors (`src/slots.ts`)

`getSlot(content, id)`, `slotString(content, id, fallback)`, `slotNumber`, `slotList<T>(content, id)`, `slotObject<T>(content, id)`, `slotMedia(content, id)`, `listSlotIds`, `collectMediaRefs`, `assetUrl(base, src)`, `isMediaRef`, `validateTemplate(manifest, content, { hasAsset })`.

## Runtime (`@navin_hill/ui-studio-templates/react`)

- `<TemplateProvider content manifest assetBase onNavigate>` + `useTemplate()` → `{ content, manifest, assetBase, onNavigate }`.
- `<TemplateLink href>` — internal links call `onNavigate` when given (or switch template pages via the template's own router); external `http(s)` links get `target=_blank rel=noopener noreferrer`; `mailto:`/`tel:`/`#` pass through.
- `<Slot id as className fallback>` — renders a text slot.
- `<Media id | media alt decorative className …>` — renders `<img>`/`<video>` resolved against `assetBase`.

## Sections recipe

```tsx
function HeroSection() {
  const { content } = useTemplate()
  const quick = slotObject<QuickBook>(content, "home.hero.quick")
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <Media id="home.hero.bg" decorative className="absolute inset-0 size-full object-cover" />
      <Reveal variant="rise" as="h1" className="relative font-heading uppercase">
        <Slot id="home.hero.titleTop" /> <Slot id="home.hero.titleAccent" />
      </Reveal>
      <PadelButton link={quick.cta} variant="lime" />
    </section>
  )
}
```

- `chrome.tsx`: `PadelButton` (variants primary/ink/lime/cream/ghost), `DisplayTitle`, `PadelNav` (menu drawer + CTA), `PadelFaqs` (accessible accordion, grid-rows transition), `PadelCtaBand`, `PadelFooter`, `PadelEventCard`, `SOCIAL_PATHS`.
- `index.tsx`: `<PadelClubTemplate page content assetBase onNavigate>` with `PADEL_CLUB_PAGE_ROUTES` and internal page switching; wraps `<ScrollProgress/>` + nav + page + footer.
- `src/templates.tsx` (React registry: `TEMPLATE_COMPONENTS[slug]`), `src/index.ts` (pure exports + manifests/content).

## Token utility map (Tailwind v4 bridge in `apps/studio/src/styles/index.css`)

| Role | Classes |
|---|---|
| page | `bg-background text-foreground`, `bg-card text-card-foreground`, `bg-secondary text-secondary-foreground`, `bg-muted`, `text-muted-foreground` |
| brand | `bg-primary text-primary-foreground`, `bg-accent text-accent-foreground`, `bg-foreground text-background` (inverse band) |
| lines | `border-border`, `border-dashed`, `divide-border`, `ring-ring` |
| radii | `rounded-sm` (control) · `rounded-[var(--ui-radius-panel)]` (cards) · `rounded-full` (pill) · `rounded-3xl`/`4xl` (shell) |
| type | `font-heading` (display), `font-sans` (UI), `font-mono`, `font-serif` |
| effects | `shadow-xl`, `backdrop-blur`, opacity modifiers (`text-primary-foreground/80`) |

## Validation & tests (`src/templates.test.ts`)

- manifest passes `templateManifestSchema.safeParse`
- `content.nav` deep-equals `manifest.nav`; slot ids are dotted
- every `MediaRef` (incl. nested in lists) exists in `assets/<slug>/` — `validateTemplate(…, { hasAsset })` returns no errors
- slot accessors resolve the expected values (spot-check hero title, list lengths, featured event)