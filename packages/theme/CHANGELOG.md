# @navin_hill/ui-studio-theme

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

- 663a0a2: Ship the slop-free project console template and install-flow fixes.
  
  - Console template: removed the Overview page, hero/eyebrow copy, explainer cards, debug notices and repeated badges; landing is now the default app (or Capabilities); panels, drawers and code blocks stay on theme surfaces; added realistic sample data across apps; icon-only actions with accessible labels.
  - CLI scaffolding: local server scaffolds always depend on `@navin_hill/runtime-node` even when the deployed runtime is Cloudflare/Vercel/Netlify; next steps and the README use `pnpm run doctor` (pnpm v10 reserves `pnpm doctor`) and `pnpm cli status`.
  - Tool CLI template tolerates a leading `--` passed through by pnpm when invoked as `pnpm cli -- status`.
  - Theme: `--code` / `--code-foreground` now resolve to the card surface so terminals, code blocks and editors blend with panels instead of rendering a grey slab.

## 0.1.0

- Initial public release: framework-agnostic OKLCH parametric `ThemeParams` engine, **Navin Teal** canonical default, 108 presets across 5 groups (`navin_hill`, `Brands`, `Atelier`, `TweakCN`, `DaisyUI`), 8 style profiles, 261 fonts with automatic hue pairing, 10 background engines with 1/2/3-color mix, 4-tier semantic radius system, WCAG AA audit & contrast fixer, and standalone CSS (`default.css`, `tokens.css`, `shell.css`).
