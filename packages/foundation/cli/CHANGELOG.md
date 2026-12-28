# @navin_hill/cli

## 0.4.1

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @navin_hill/contracts@0.5.0
  - @navin_hill/db@0.2.2
  - @navin_hill/db-pglite@0.2.2
  - @navin_hill/db-memory@0.2.2
  - @navin_hill/db-neon@0.2.2
  - @navin_hill/db-pg@0.2.2

## 0.4.0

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
  - @navin_hill/contracts@0.4.0
  - @navin_hill/db-pglite@0.2.1
  - @navin_hill/db-memory@0.2.1
  - @navin_hill/db-neon@0.2.1
  - @navin_hill/db-pg@0.2.1

## 0.3.3

### Patch Changes

- 4abe705: Stop repeating adapter names in the project console when the staged fallback is the same adapter.
  
  Capabilities tiles and the drawer show `Adapter → Fallback` only when the fallback differs (so a console-mailer mock no longer reads "Console mailer → Console mailer"), and Mission Control folds the Serving column into Adapter, showing `→ serving` only when it differs.

## 0.3.2

### Patch Changes

- dbb55c2: Always include the local server fallback packages in scaffolds (`@navin_hill/auth-none`, `@navin_hill/mail-console`) alongside `@navin_hill/runtime-node`.
  
  A server-mode project with staged hidden auth (for example `--archetype tool --mode cloud --runtime cloudflare --capability auth=staged:better-auth:hidden`) or an enabled remote mail adapter without local env/bindings crashed on `pnpm start` because the template's deterministic fallbacks were not in `package.json`.

## 0.3.1

### Patch Changes

- 663a0a2: Ship the slop-free project console template and install-flow fixes.
  
  - Console template: removed the Overview page, hero/eyebrow copy, explainer cards, debug notices and repeated badges; landing is now the default app (or Capabilities); panels, drawers and code blocks stay on theme surfaces; added realistic sample data across apps; icon-only actions with accessible labels.
  - CLI scaffolding: local server scaffolds always depend on `@navin_hill/runtime-node` even when the deployed runtime is Cloudflare/Vercel/Netlify; next steps and the README use `pnpm run doctor` (pnpm v10 reserves `pnpm doctor`) and `pnpm cli status`.
  - Tool CLI template tolerates a leading `--` passed through by pnpm when invoked as `pnpm cli -- status`.
  - Theme: `--code` / `--code-foreground` now resolve to the card surface so terminals, code blocks and editors blend with panels instead of rendering a grey slab.

## 0.3.0

### Minor Changes

- 1b5cf20: Install flows, staged capabilities, Domain Studios and Mission Control.
  
  - `@navin_hill/contracts`: 6 project archetypes, 16 capability ports with a 3-state lifecycle (`absent | staged | enabled`), `per-profile | shared` scope, adapters, env requirements, mock/hidden fallbacks and dependency rules; 12 horizontal apps; `wedding-planner` Domain Studio (+13 domain apps); 5 website templates + suggested theme presets; legacy-compatible `NavinConfig` extension; `resolveCapabilities`, `effectiveCoreAdapters`, `resolveProjectApps`, `planPackages`, `setCapability`, `mergeConfigs`, `applyArchetypeDefaults`, `installFlowIssues`; deterministic `renderNavinConfigSource` / `renderEnvExample` renderers shared by the CLI and Studio GUI.
  - `@navin_hill/cli`: `navin init` scaffolds runnable projects for every archetype and mode (React Project Console + Hono server API, real ui-studio template websites, headless tool API/MCP/CLI) with flavors, domain studios, apps, templates, authoring mode, capability specs, Pattern A profiles and a 3-tier `--interactive` wizard; `navin add|enable|stage|remove` mutate the lifecycle with alias/wrapper resolution and `--force` guards; `navin profile add|list`, `navin scaffold`, capability-aware `navin doctor` and profile-aware `navin migrate`.

### Patch Changes

- Updated dependencies [1b5cf20]
  - @navin_hill/contracts@0.3.0
  - @navin_hill/db-pglite@0.2.1
  - @navin_hill/db-memory@0.2.1
  - @navin_hill/db-neon@0.2.1
  - @navin_hill/db-pg@0.2.1

## 0.2.1

### Patch Changes

- 877afa2: Ship compiled ESM + `.d.ts` under `dist/` in every platform tarball so published packages run on plain Node (and bundlers) without native TypeScript stripping; workspace development still resolves `src/`. Also fixes `@navin_hill/db-pglite` creating the PGlite data directory before opening a fresh file database, and `@navin_hill/storage-s3` reading object size from Cloudflare R2 (identity encoding + ranged GET fallback when content-length is missing).
- Updated dependencies [877afa2]
  - @navin_hill/contracts@0.2.1
  - @navin_hill/db@0.2.1
  - @navin_hill/db-neon@0.2.1
  - @navin_hill/db-pg@0.2.1
  - @navin_hill/db-pglite@0.2.1
  - @navin_hill/db-memory@0.2.1

## 0.2.0

### Minor Changes

- 169b57e: Platform packages: complete the reusable platform family (slices 2–6) and make every package publishable.
  
  - **Foundation**: contracts adds the full permission registry (17 resources), Zod schemas, ports and mode presets; db adds the platform schema and idempotent `0002_platform_features` migration; core adds teams, dynamic roles, resource sharing, pure policy engine, notification outbox/webhooks/alerts, billing/entitlements/usage, approval policy, agents/tools/API keys, OAuth 2.1 server, typed content + SEO, commerce, admin and audit filters/CSV; new `@navin_hill/cli` (`navin init` / `doctor` / `migrate`).
  - **Features**: new `billing`, `notifications` (+ `./email` React Email templates), `agents`, `audit`, `content`, `commerce`, `admin`; access adds `RolesPanel`; organizations adds teams, settings and dynamic-role screens; projects adds task board, members and sharing panels; auth adds forgot/reset password screens.
  - **Adapters**: new `auth-oidc`, `db-none`, `mail-console`, `mail-resend`, `mail-cloudflare`, `mail-smtp`, `notifications-webhook`, `storage-memory`, `storage-local`, `storage-s3`, `billing-stripe`, `billing-polar`, `sharing-openfga`, `content-files`, `content-db`, `mcp`; `http-hono` now exposes the complete REST surface (orgs, settings, members, invites, teams, roles, projects, tasks, sharing, notifications, webhooks, billing, commerce, agents, approvals, API keys, audit, content/SEO, admin, OAuth, MCP) with route guards; `auth-better-auth` adds email verification/reset callbacks, rate limits and plugin passthrough; `auth-none` reloads sessions per request and supports an opt-in demo `platformRole`.
  - **Docs & release**: READMEs for every platform package, rewritten `docs/platform.md`, `scripts/release-packages.mjs` + release workflow publishing all publishable packages and tagging per package once bootstrapped on npm.

### Patch Changes

- Updated dependencies [169b57e]
  - @navin_hill/contracts@0.2.0
  - @navin_hill/db@0.2.0
  - @navin_hill/db-neon@0.2.0
  - @navin_hill/db-pg@0.2.0
  - @navin_hill/db-pglite@0.2.0
  - @navin_hill/db-memory@0.2.0
