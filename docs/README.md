# ui-studio docs

Documentation for **ui-studio**: the OKLCH parametric theme engine, 4-layer UI catalog, Theme Workbench, Unified Visual & Backgrounds Builders, AI-native MCP server, Hue brand-extraction pipeline, publishing architecture, and observability.

## Read in this order

| Doc | What it covers |
| --- | --- |
| [architecture.md](./architecture.md) | Layers, single sources of truth, vendor boundary, theme/builder/MCP flow, and how to extend. |
| [_ops/audits/12-18-ingest/agent-generative-ui/audit-report.md](../_ops/audits/12-18-ingest/agent-generative-ui/audit-report.md) | Pre-decision audit of 14 agent/generative-UI vendors (raw vendor evidence; `docs/generative-ui-integration-audit.md` was deliberately removed in `8bd3b1c`). |
| [_ops/roadmaps/agent-generative-ui-roadmap.md](../_ops/roadmaps/agent-generative-ui-roadmap.md) | **Authoritative agent & generative-UI plan:** 4-plane boundary, A items (3 formats IN), B items (2 stream translators), C items (OUT), 14-vendor disposition, Verified → Published → Documented gates, swarm lanes. |
| [styling-states.md](./styling-states.md) | Canonical state matrix across interactive, color/surface, shell/chrome, typography/radius, accessibility, and builder domains (enabled vs available). |
| [builder-dnd-architecture.md](./builder-dnd-architecture.md) | Visual Builder DnD root-cause audit and durable `@dnd-kit/core` 2D grid placement, multi-edge resize, and container-fill architecture. |
| [configuration.md](./configuration.md) | Every option exposed in the Theme Workbench (Theme / Type / Shell / Prefs), vertical OKLCH color picker with opacity & readout, dev source persistence, 1/2/3-color shader mix, WCAG AA accessibility, auto font pairing, chrome settings, and per-app configurators. |
| [radius-system.md](./radius-system.md) | Confirmed 4-tier semantic radius mapping (Shell / Panel / Control / 999px Pill) and the verbatim-vendor bridge. |
| [catalog.md](./catalog.md) | Full 4-layer showcase coverage: components, Studio primitives, charts (shadcn, EvilCharts, TanStack Charts), forms & hooks, blocks, shells, apps, builders, icons (4 Studio galleries + 34,201 MCP icons), and pipeline integrity. |
| [publishing.md](./publishing.md) | Framework-agnostic distribution: standalone CSS, compiled theme & builder packages, 174-item open-code registry (`/r/*.json`), R2 CDN media hosting, MCP server, and preserving `packages/ui` & `packages/shell` for `studio-admin`. |
| [observability.md](./observability.md) | Cross-linked Sentry + PostHog instrumentation across Studio and MCP from root `.env`, plus vendor-agnostic `@navin_hill/http-hono` `HttpTelemetryHooks` + `x-request-id` middleware. |
| [platform.md](./platform.md) | Platform package family (43 publishable packages: foundation, features, adapters) + example app: tenancy/RBAC, sharing, policies, billing, notifications, agents/MCP, OAuth, content/SEO, commerce, admin, CLI, modes, HTTP API, verification, publication. |
| [install-flows.md](./install-flows.md) | Canonical install flows: 6 project archetypes, 3-state capability lifecycle (`absent \| staged \| enabled`), per-client `profiles` vs shared control plane, 16 package ports, Domain Studios + Authoring Suite toggle, 3-tier progressive non-disclosure UX, and Mission Control blueprint. |
| [framer-templates-roadmap.md](./framer-templates-roadmap.md) | Framer archive extraction & porting roadmap: Wave 1 (17/57 templates shipped), Cloudflare R2 Media CDN, harvested components registry, orthogonal CLI wiring, and Waves 2–4 backlog. |
| [roadmap.md](./roadmap.md) | Shipped platform milestones, architectural guardrails, and upcoming phases. |
| [../packages/theme/MAPPING.md](../packages/theme/MAPPING.md) | Exact `ThemeParams` → CSS variable contract for the theme engine, preset, and font adapters. |
| [../packages/builder/README.md](../packages/builder/README.md) | Pure-TS `StudioDocument` model, operations, history, presets, share links, and 5 exporters. |
| [../packages/mcp/README.md](../packages/mcp/README.md) | Connecting AI coding agents to the 15-tool MCP server and 34,201-icon search. |
| [../apps/studio/README.md](../apps/studio/README.md) | How to run, navigate, and verify the Studio app. |

## Status (2026-12-28)

- Studio engine & ASCII packages published publicly on npm: `@navin_hill/ui-studio-theme@0.2.0`, `@navin_hill/ui-studio-builder@0.1.3`, `@navin_hill/ui-studio-motion@0.2.0`, `@navin_hill/ui-studio-templates@0.2.0`, `@navin_hill/ascii@0.1.1`, and `@navin_hill/ui-studio-mcp@0.2.0` (compiled `dist/` ESM + `.d.ts` + standalone CSS/binaries).
- `packages/ui` (`@navin_hill/ui-studio@0.1.6`) and `packages/shell` (`@navin_hill/ui-studio-shell@0.1.6`) remain published and untouched for existing consumers (`studio-admin`).
- Platform family: 43 publishable packages - `packages/foundation/*` (contracts, db, core, cli, testing), `packages/features/*` (access, auth, organizations, projects, billing, notifications, agents, audit, content, commerce, admin) and `packages/adapters/*` (27 provider adapters) - published on npm at `0.2.1`–`0.2.2` (`@navin_hill/contracts@0.3.0`, `@navin_hill/cli@0.3.3`; compiled `dist/` ESM + `.d.ts`), with the reference app `apps/example` deployed from one shared `server/app.ts` composition root to Cloudflare Workers (<https://navin-example.navin-hill.workers.dev>), Cloudflare Pages (<https://navin-example-pages.pages.dev>), Vercel (<https://navin-example-vercel.vercel.app>) and Netlify (<https://navin-example-netlify.netlify.app>), all on Neon HTTP + Resend + R2. See [platform.md](./platform.md).
- **Install flows shipped (2026-12-28)**: `@navin_hill/contracts` + `@navin_hill/cli` add 6 archetypes, 16 capability ports with the 3-state lifecycle (`absent | staged | enabled`), Domain Studios, Pattern A profiles, the 3-tier `navin init --interactive` wizard, lifecycle commands (`add|enable|stage|remove`), `profile add|list`, `scaffold`, and runnable project templates (React Project Console, ui-studio template websites, headless tool API/MCP/CLI). Studio adds `#/apps/installer` and `#/apps/mission-control` from the same contracts renderers. See [install-flows.md](./install-flows.md) for behavior + verification.
- Default theme uses the **`navin_hill` Navin Teal** palette (`navin-teal`, with `Navin Teal`, `Navin Rose`, `Navin Amber` ordered first in the Theme Picker and no `"Default"` label), floating regions, hidden scrollbars, and WCAG AA compliance across both light and dark modes.

## Checks at a glance

Run from `ui-studio/`:

```sh
pnpm --filter @navin_hill/ui-studio-theme test     # 26/26 unit tests
pnpm --filter @navin_hill/ui-studio-motion test    # 8/8 unit tests
pnpm --filter @navin_hill/ui-studio-templates test # 67/67 unit tests
pnpm --filter @navin_hill/ascii test               # 17/17 unit tests
pnpm --filter @navin_hill/ui-studio-builder test   # 8/8 unit tests
pnpm --filter @navin_hill/ui-studio-mcp test       # 5/5 unit tests
pnpm --filter @navin_hill/contracts test           # 12/12 contracts tests (permissions + install flows)
pnpm --filter @navin_hill/cli test                 # 9/9 CLI tests (init, doctor, migrate, wizard, profiles, lifecycle, templates)
pnpm --filter @navin_hill/http-hono test           # 5/5 HTTP adapter + telemetry hook tests
pnpm --filter "./packages/foundation/*" --filter "./packages/adapters/*" --filter "./packages/features/*" test   # platform unit + integration suites
pnpm build:platform                              # compile all 43 platform packages to dist/
pnpm --filter @navin_hill/example build:http      # example app wired to the HTTP API
pnpm --filter @navin_hill/example worker:dry-run  # Cloudflare Worker bundle check
pnpm --filter @navin_hill/example pages:build    # Cloudflare Pages dist-pages/ (_worker.js + _routes.json)
pnpm --filter @navin_hill/example netlify:build  # Netlify dist-netlify/ (publish/ + functions/api.mjs)
pnpm --filter @navin_hill/example vercel:build   # Vercel .vercel/output (prebuilt Build Output)
pnpm --filter @navin_hill/studio test:library     # 125 presets, 8 styles, 261 fonts, catalog integrity
pnpm typecheck
pnpm --filter @navin_hill/studio build
```

Browser checks (need the dev server on `http://127.0.0.1:4330`):

```sh
pnpm dev                                          # terminal 1
pnpm --filter @navin_hill/studio test:e2e         # library + 15 workbench checks
pnpm --filter @navin_hill/studio walk             # full showcase walk
```

Verified baseline: **125 presets** across 6 groups (`navin_hill` first with `Navin Teal` default, `Templates` 17), **8 style profiles**, **261 font families** (47 bundled + 457 self-hosted assets), **10 background engines** (4 CSS + 6 WebGL shaders), **67 upstream components + 9 MIT Studio primitives**, **70 shadcn + 18 EvilCharts + 5 TanStack charts**, **5 forms & hooks pages**, **9 blocks**, **7 structural shells**, **25 apps** (including Project Installer and Mission Control), **3 builders** (Visual Builder + Backgrounds Builder + ASCII Studio), **dedicated ASCII catalog** (246 animated pieces across 5 subgroups via `@navin_hill/ascii`), **4 Studio icon galleries + 34,201 MCP icons across 13 libraries**, **15 MCP tools**, **20 motion recipes + 15 motion components**, **17 site templates + 8 harvested standalone components** (media hosted on Cloudflare R2 CDN `https://ui-studio-media.navinhill.com`), **174 open-code registry items across 17 categories**, **51 publishable npm packages**, and **601 upstream demos (524 mountable, 77 listed blockers; all 499 documented previews catalogued)**.
