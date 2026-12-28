# @navin_hill/ui-studio-motion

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

## 0.1.1

### Patch Changes

- 3d8313a: Ship the MIT `LICENSE` in both published npm packages and add the repository homepage/bugs metadata to their manifests; point the motion README's Framer archive audit note at in-repo worked audits.

## 0.1.0

### Minor Changes

- First public release. Curated, Framer-audited motion library for ui-studio:
  - motion tokens, recipe catalogue (`reveal-rise`, `reveal-up`, `reveal-fade`, `reveal-scale`, `reveal-left`, `reveal-right`, `reveal-blur`, `stagger`, `text-split`, `marquee`, `circular-text`, `counter`, `scroll-progress`, `scroll-parallax`, `float`, `grain`, `pixel-wipe`) and zero-JS CSS emitter (`reveal-*`, `[data-loop="float"]`, `[data-grain]`)
  - React components: `Reveal`, `Stagger`, `StaggerItem`, `TextReveal`, `Marquee`, `CircularText`, `Counter`, `ScrollProgress`, `Parallax`, `Float`, `Grain`, `PixelWipe` (`@navin_hill/ui-studio-motion/react`)
  - All recipes honour `prefers-reduced-motion`.
