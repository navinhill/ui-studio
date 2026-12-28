# @navin_hill/ui-studio-mcp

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
  - @navin_hill/ui-studio-theme@0.2.0
  - @navin_hill/ui-studio-builder@0.1.3

## 0.1.2

### Patch Changes

- Updated dependencies [663a0a2]
  - @navin_hill/ui-studio-theme@0.1.1
  - @navin_hill/ui-studio-builder@0.1.2

## 0.1.1

### Patch Changes

- ae595d7: Migrate `@navin_hill/ui-studio-builder`, `@navin_hill/ui-studio-mcp`, and `@navin_hill/ui-studio-templates` (plus the Studio app) from Zod 3 to Zod 4 (`^4.6.7`). Update builder record schemas to Zod 4's two-argument `z.record(keySchema, valueSchema)` form, constrain `useZodForm` to schemas with `FieldValues` input and output, and tighten the MCP ASCII test so draft landmarks stay unlisted.
- Updated dependencies [ae595d7]
  - @navin_hill/ui-studio-builder@0.1.1

## 0.1.0

- Initial public release: 13 MCP tools covering catalog/theme inspection, 34,201-icon search across 13 open-source libraries, 267-piece `@navin_hill/ascii` search (`search_ascii`), live Visual Builder composition, and 5-format code export. Compiled to `dist/` with bundled registry index for standalone `npx @navin_hill/ui-studio-mcp` execution.
