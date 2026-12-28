# @navin_hill/ui-studio-templates

## 0.2.0

### Minor Changes

- 98472e4: Wave 1 Framer Templates, Cloudflare R2 Media CDN, Harvested Components & Platform Cohesion:
  
  - **Cloudflare R2 Media CDN (`@navin_hill/ui-studio-templates`)**: Migrated all 5 initial templates (`padel-club`, `morrow`, `hive`, `morph`, `relay`) and 12 new Wave 1 templates to `https://ui-studio-media.navinhill.com/templates/<slug>/` with `/cdn-cgi/image` AVIF/WebP transforms and per-template `media-manifest.json`; removed local bundled media (shrinking the npm tarball from ~28.8 MB to ~300 kB).
  - **12 Wave 1 Framer Site Templates (17 total built-in)**: Added `wedding`, `fin`, `mucho`, `listening-room`, `terminal`, `forma`, `amber`, `stubwork`, `dentao`, `alba`, `sterling`, and `kalmo` with semantic OKLCH tokens, replaceable slots, single-source `TEMPLATE_CATALOG`, and `provenance` attribution metadata.
  - **Harvested Components Registry (`@navin_hill/ui-studio-templates/components`)**: Added 8 standalone interactive widgets (`InteractiveBook` folded from `First Apps`, `PreviewPlayer`, `MenuDock`, `CaseStack`, `TileField`, `WindowFrame`/`NotFoundTerminal`, `HeroGallery`/`StoreCartDrawer`, `SectionVideo`) and pure `HARVESTED_COMPONENTS_CATALOG`.
  - **Theme Presets (`@navin_hill/ui-studio-theme`)**: Synced 12 new Hue `Templates` OKLCH presets (125 presets total, 17 in `Templates`).
  - **Motion Library (`@navin_hill/ui-studio-motion`)**: Added `handwriting`/`<Handwriting>`, `image-curtain`/`<ImageCurtain>`, and `hover-lift`/`<HoverLift>` (20 recipes / 15 React components).
  - **Orthogonal Template Installation (`@navin_hill/contracts`, `@navin_hill/cli`)**: Added `SITE_TEMPLATES` registry, `navin init --template <slug>` archetype inference (`website`, `store`, `studio`), `navin add template:<slug>`, and R2-aware `prepare.mjs`.
  - **MCP Server (`@navin_hill/ui-studio-mcp`)**: Surfaced CLI install commands and provenance on `get_template`, plus `harvested` category support.
  - **HTTP Telemetry (`@navin_hill/http-hono`)**: Added vendor-agnostic `HttpTelemetryHooks` (`onRequest`/`onError`) and `x-request-id` correlation middleware via `WeakMap<Request, string>`, wired into scaffolded `server/app.ts`.

### Patch Changes

- Updated dependencies [98472e4]
  - @navin_hill/ui-studio-motion@0.2.0

## 0.1.3

### Patch Changes

- ae595d7: Migrate `@navin_hill/ui-studio-builder`, `@navin_hill/ui-studio-mcp`, and `@navin_hill/ui-studio-templates` (plus the Studio app) from Zod 3 to Zod 4 (`^4.6.7`). Update builder record schemas to Zod 4's two-argument `z.record(keySchema, valueSchema)` form, constrain `useZodForm` to schemas with `FieldValues` input and output, and tighten the MCP ASCII test so draft landmarks stay unlisted.

## 0.1.2

### Patch Changes

- 3d8313a: Ship the MIT `LICENSE` in both published npm packages and add the repository homepage/bugs metadata to their manifests; point the motion README's Framer archive audit note at in-repo worked audits.
- Updated dependencies [3d8313a]
  - @navin_hill/ui-studio-motion@0.1.1

## 0.1.1

### Patch Changes

- 57202c2: Hive template: the nav header is now sticky and in flow instead of `position: fixed`, so it stays inside host scroll containers (including the Studio showcase) and never covers host chrome; initial render no longer scrolls the host page, and hosts that supply `onNavigate` own scroll restoration.

## 0.1.0

### Minor Changes

- First public release. Template model (manifest + replaceable content slots + media store) and built-in site templates for ui-studio:
  - pure entry (`@navin_hill/ui-studio-templates`): schema, slot accessors, validation, built-in manifests + content
  - React entry (`@navin_hill/ui-studio-templates/react`): `TemplateProvider`, `useTemplate`, `TemplateLink`, `Slot`, `Media`
  - five converted Framer templates with pure `routes.ts` helpers: `padel-club` (12 pages), `morrow` (15 pages), `hive` (6 pages), `morph` (7 pages), `relay` (2 pages)
  - templates use semantic theme tokens only and `@navin_hill/ui-studio-motion` for motion.
