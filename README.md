# ui-studio

**The framework-agnostic OKLCH design system, 4-layer UI catalog, spatial Visual Builder, WebGL Backgrounds Studio, Hue brand-extraction skill, and AI-native MCP server** by [@navin_hill](https://github.com/navinhill).

> **Workspace status (2026-12-23):** `apps/studio`, `packages/theme`, `packages/builder`, `packages/mcp`, and `vendor/` live on `main` as local workspace packages. `packages/ui` (`@navin_hill/ui-studio`) and `packages/shell` (`@navin_hill/ui-studio-shell`) remain published and untouched for existing consumers.

## Highlights

- **Parametric OKLCH Theme Engine (`@navin_hill/ui-studio-theme`)** — Single `ThemeParams` source of truth resolving to light/dark CSS variables (OKLCH, HSL, RGB, HEX) and standalone CSS (`default.css`, `tokens.css`, `shell.css`) with zero framework lock-in. Ships **108 curated presets** (`navin_hill`, `Brands`, `Atelier`, `TweakCN`, `DaisyUI`), **8 style profiles**, **261 font families** (47 bundled + 457 self-hosted assets) with hue-driven auto font pairing, **4 semantic radius tiers** (Shell / Panel / Control / 999px Pill), **live 11-check WCAG AA contrast audit + one-click Fix Contrast + Automatic font ink**, and **10 background engines** (4 CSS patterns + 6 WebGL shaders — Dither, Image Dither, Mesh Gradient, Grain Gradient, Silk Warp, Soft Rays — with 1/2/3-color mix, rotation, X/Y offset, and scale).
- **4-Layer Open-Code Catalog & 154-Item Registry** — **Layer 1 Primitives** (67 Base UI components/compositions + 9 MIT Studio Primitives: TanStack Table v9 Pro Data Table, Media & Uploader, CodeMirror 6 Editor, File Tree, xterm.js Terminal, AI Chat Primitives, `@xyflow/react` Node Workflow Canvas, D3 v7 Network Graph, Rich Text Editor), **Charts** (70 shadcn Recharts + 18 EvilCharts Recharts/ECharts + 5 TanStack Charts), **Forms & Hooks** (5 React Hook Form + Zod v4 pages + 5 hooks), **Layer 2 Blocks** (9 composed blocks), **Layer 3 Shells** (7 content-agnostic structural shells), **Layer 4 Apps** (8 generic SaaS/IDE/Mail/Chat/Invoice/CRM/Finance/Graph apps + 15 wedding-planning apps), , **Motion** (4 recipes + 3 components), **Site Templates** (5), and **4 curated Icon galleries** — all built into **154 framework-agnostic JSON payloads** under `apps/studio/public/r/`.
- **Unified Spatial Visual Builder & Backgrounds Builder (`@navin_hill/ui-studio-builder`)** — Compose multi-screen apps, 12-column Bento grids, docked chrome, bottom-up x/y rows & stacks, backdrops, overlays, interactive triggers, and live Bezier flows on one canvas with **31 blocks**, **8 starter presets**, **7 live-switchable shells**, share links, coalesced undo/redo, and **5 deterministic exporters** (React TSX, zero-JS static HTML+CSS, CLI/Registry install, `AppManifest`, portable JSON). Pair with the dedicated **Backgrounds Builder** for layered WebGL shaders, gradients, patterns, and one-click theme sync.
- **AI-Native MCP Server (`@navin_hill/ui-studio-mcp`)** — **15 MCP tools** enabling Claude Code, Cursor, Antigravity, Codex, and Windsurf to inspect the catalog, search **34,201 bundled open-source icons across 13 libraries** (Lucide, Phosphor, Tabler, Iconoir, Healthicons, Temaki, Maki, Meteocons, Fluent Color, Fluent Emoji Flat, Simple Icons, Devicon, Circle Flags), compose live App & Bento builds pushed directly into Studio's preview, switch themes/shells, and export code.
- **Hue Brand-System Meta-Skill (`.agents/skills/hue`)** — Extracts complete design language skills, brand guidelines sheets, and `@navin_hill/ui-studio-theme` OKLCH presets from any URL, brand name, codebase, screenshot, or brief — shipping **26 reference design models** and a direct `hue-to-preset.mjs --sync` pipeline.
- **Full-Stack Observability** — Cross-linked Sentry (`@sentry/react`, `@sentry/node`, `wrapMcpServerWithSentry`) + PostHog (`posthog-js`, `posthog-node`) across Studio and MCP configured from one workspace-root `.env`.

## Monorepo Overview

| Area | Path | Package / Purpose |
| --- | --- | --- |
| Studio App | `apps/studio` | `@navin_hill/studio` — 4-layer showcase, live Theme Workbench, Unified Visual Builder, Backgrounds Builder, and Playwright verification. |
| Theme Engine | `packages/theme` | `@navin_hill/ui-studio-theme` — Parametric `ThemeParams`, OKLCH resolver, 113 presets, 8 styles, 261 fonts, WCAG AA audit/fixer, 10 background variants, and standalone CSS. |
| Builder Engine | `packages/builder` | `@navin_hill/ui-studio-builder` — Pure-TS normalized `StudioDocument` v1, Zod/graph validators, layout/Bento/flow/history ops, 31 blocks, 8 presets, share links, and 5 exporters. |
| Motion Library | `packages/motion` | `@navin_hill/ui-studio-motion` — Framer-audited motion tokens, recipe catalogue, CSS emitter (zero-JS `[data-motion]` utilities), and React components (`Reveal`, `Stagger`, `TextReveal`, `Marquee`, `CircularText`, `Counter`, `ScrollProgress`, `Parallax`), all reduced-motion aware. |
| Templates | `packages/templates` | `@navin_hill/ui-studio-templates` — template model (manifest + content slots + media + nav), runtime primitives (`TemplateProvider`, `TemplateLink`, `Slot`, `Media`), pure routing helpers and built-in page templates (`padel-club`: 12 pages covering Home, Courts, Coaching, Coaches + coach detail, Memberships, Events + event detail, About, Visit, Legal, 404). |
| MCP Server | `packages/mcp` | `@navin_hill/ui-studio-mcp` — 15 MCP tools for catalog/theme/template browsing, 34,201-icon search across 13 libraries, live Studio build composition, and code export. |
| Open-Code Registry | `apps/studio/public/r/` | 154 framework-agnostic JSON payloads (standalone Theme CSS, Base UI primitives, Layer 1–4 primitives/blocks/shells/apps, charts, forms, hooks, motion, AI, backgrounds, templates) via `pnpm build:registry`. |
| Upstream Vendors | `vendor/` | Verbatim MIT copies (`shadcn`, `evilcharts`, `base-ui`, reference `daisyui`). Never hand-edited; adapted via Vite aliases or `apps/studio/src/vendor/`. |
| Agent Skills | `.agents/skills/` | Project & product skills: `hue`, `framer-import`, `upstream`, `untard`, `service-builder`, `app-import`, `react-form-builder`, `bug-hunt`, `bug-hunt-lite`. |
| Published Packages | `packages/ui`, `packages/shell` | `@navin_hill/ui-studio` and `@navin_hill/ui-studio-shell` — Legacy published React primitives and workstation shell (untouched). |
| Docs | `docs/` | Architecture, workbench configuration, radius system, catalog coverage, publishing, observability, and roadmap. |

## Layout

```text
apps/
  studio/          @navin_hill/studio            4-layer showcase, Theme Workbench, Visual & Backgrounds Builders
packages/
  theme/           @navin_hill/ui-studio-theme   OKLCH parametric theme engine, 113 presets, 261 fonts, standalone CSS
  builder/         @navin_hill/ui-studio-builder pure-TS visual app/bento document model, ops, presets, 5 exporters
  mcp/             @navin_hill/ui-studio-mcp     MCP server (15 tools, 34k+ icon search, templates, live Studio builds)
  ui/              @navin_hill/ui-studio         published React primitives (v0.1.6, preserved)
  shell/           @navin_hill/ui-studio-shell   published workstation shell (v0.1.6, preserved)
vendor/
  shadcn/          verbatim MIT copy of shadcn/ui (Base UI base + charts + examples + docs + blocks)
  evilcharts/      verbatim MIT copy of EvilCharts (Recharts + ECharts primitives)
  base-ui/         verbatim MIT copy of Base UI
.agents/skills/    agent skills (hue brand-system generator, upstream, untard, service-builder, ...)
docs/              architecture, configuration, radius-system, catalog, publishing, observability, roadmap
```

Dependency direction for the published legacy packages stays one-way:
`ui-studio-shell` → `ui-studio` → external npm deps (`@base-ui/react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, …). Peers: `react`, `react-dom` (and `next`, optional).

The clean-room packages follow strict framework-agnostic layering:
`packages/theme` (depends only on `culori`) ← `packages/builder` (+ `zod`) ← `packages/mcp` (+ `@modelcontextprotocol/sdk`) & `apps/studio`.

## Docs

Start at [docs/README.md](./docs/README.md):

- [docs/architecture.md](./docs/architecture.md) — Layers, single sources of truth, vendor boundary, runtime architecture, and extension rules.
- [docs/configuration.md](./docs/configuration.md) — Every Theme Workbench option (Theme / Type / Shell / Prefs), OKLCH color picker, 1/2/3-color shader mix, WCAG AA accessibility, auto font pairing, scrollbars, header/footer chrome, and per-app configurator.
- [docs/radius-system.md](./docs/radius-system.md) — Semantic radius scale (Shell / Panel / Control / 999px Pill) and the verbatim-vendor bridge.
- [docs/catalog.md](./docs/catalog.md) — Full 4-layer catalog coverage: components, Studio primitives, charts, forms & hooks, blocks, shells, apps, builders, icons, and catalog pipeline.
- [docs/publishing.md](./docs/publishing.md) — Framework-agnostic publishing architecture (standalone CSS, compiled ESM, 154-item open-code registry) and `studio-admin` preservation plan.
- [docs/observability.md](./docs/observability.md) — Sentry + PostHog instrumentation across Studio and MCP from a single root `.env`.
- [docs/roadmap.md](./docs/roadmap.md) — Shipped milestones, active guardrails, and upcoming steps.
- [packages/theme/MAPPING.md](./packages/theme/MAPPING.md) — Exact `ThemeParams` → CSS variable contract.
- [packages/mcp/README.md](./packages/mcp/README.md) — Connecting Claude Code, Cursor, Antigravity, Codex, or Windsurf to the MCP server.
- [apps/studio/README.md](./apps/studio/README.md) — Running, navigating, and verifying Studio.

## Develop

```sh
pnpm install
pnpm typecheck

# Start Studio (catalog + fonts regenerate automatically before dev/build/typecheck)
pnpm dev                                      # http://127.0.0.1:4330
# Windows double-click launcher: Start Studio.cmd

# Start MCP server (stdio)
pnpm mcp

# Sync Hue brand models → regenerate theme presets → build theme & 154-item registry
node --experimental-strip-types .agents/skills/hue/scripts/hue-to-preset.mjs --sync
node --experimental-strip-types packages/theme/scripts/build-preset-data.mjs
pnpm build:registry
```

## Verify

```sh
pnpm --filter @navin_hill/ui-studio-theme test    # 25/25 theme engine tests
pnpm --filter @navin_hill/ui-studio-builder test  # 7/7 builder engine tests
pnpm --filter @navin_hill/ui-studio-mcp test      # 3/3 MCP server & 34k icon tests
pnpm --filter @navin_hill/studio test:library     # 113 presets, 8 styles, 261 fonts, catalog integrity
pnpm typecheck
pnpm --filter @navin_hill/studio build

# Browser checks (with pnpm dev running on :4330)
pnpm --filter @navin_hill/studio test:e2e         # library + 15 workbench checks
pnpm --filter @navin_hill/studio walk             # full showcase walk across all routes & demos
```

See [apps/studio/README.md](./apps/studio/README.md) for verification details and artifacts.

## Release Flow (Published Packages)

Applies to the published `@navin_hill/*` packages via Changesets + npm OIDC trusted publishing:

1. Add a changeset: `pnpm changeset` → writes `.changeset/<name>.md` (`patch` / `minor` / `major`).
2. CI (`.github/workflows/changeset.yml`) commits version bumps + each package's `CHANGELOG.md` directly to `main`.
3. That commit triggers `.github/workflows/release.yml`: typecheck → `changeset publish` to npm via **OIDC trusted publishing** (`npm-publish` GitHub environment, `id-token: write`, zero stored npm tokens) → GitHub release generated from the changelog.

npm Trusted Publisher settings: Publisher `GitHub Actions` · org `navinhill` · repo `ui-studio` · workflow `release.yml` · environment `npm-publish` · allowed actions: **publish + dist-tag**.
