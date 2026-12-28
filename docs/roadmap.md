# Roadmap

## Direction

**ui-studio** is a framework-agnostic design system, 4-layer UI catalog, spatial Visual Builder, WebGL Backgrounds Studio, Hue brand-extraction meta-skill, and AI-native MCP server — enabling humans and AI agents alike to extract a brand, tune every OKLCH token, compose multi-screen apps and Bento layouts visually with real code backing every option, and export cleanly to any stack.

## Shipped Platform Foundation

Everything below is built, tested, and verified on `main`:

- **Parametric OKLCH Theme Engine (`@navin_hill/ui-studio-theme`)**:
  - Single `ThemeParams` v1 model with **113 curated presets** across 6 groups (`navin_hill` 3, `Templates` 5, `Brands` 5, `Atelier` 35, `TweakCN` 38, `DaisyUI` 27), **8 style profiles**, and **261 font families** (47 bundled + 457 self-hosted assets) with hue-driven automatic font pairing. An optional `highlight` colour role (`--highlight`, `--highlight-foreground`) carries bold brand pop colours for templates (falling back to accent).
  - **Built-in WCAG AA Accessibility**: 12-check live audit, one-click `Fix Contrast`, contrast-aware ink (`pickInk`), Automatic font color (`autoInk`), AA-passing default **`navin_hill` Navin Teal** light/dark palette (`Navin Teal`, `Navin Rose`, `Navin Amber` ordered first with no `"Default"` picker label), focus-visible rings, and `prefers-reduced-motion` support.
  - **4-tier Semantic Radius System**: Shell / Panel / Control / 999px Pill with verbatim-vendor token + `[data-slot]` bridge ([radius-system.md](./radius-system.md)).
  - **10 Background Engines**: 4 CSS patterns + **6 WebGL shaders** (`dithering`, `image-dithering`, `mesh-gradient`, `grain-gradient`, `warp`, `god-rays`) with **unified 1/2/3-color mix**, rotation angle, X/Y offset, and scale.
  - **Shell & Chrome Model**: Side/Top Rail, Icons/Hidden collapse, Sheet/Dialogue overlays, Seamed/Floating regions, drag-resizing switches, hidden-by-default stable-gutter scrollbars, header/footer chrome, builder pane settings, and standalone CSS (`default.css`, `tokens.css`, `shell.css`).
- **4-Layer Open-Code Catalog & 154-Item Registry**:
  - **Layer 1**: 67 Base UI components/compositions + 9 MIT Studio Primitives (TanStack Table v9 Pro Data Table, Media & Uploader, CodeMirror 6 Editor, File Tree, xterm.js Terminal, AI Chat Primitives, `@xyflow/react` Node Workflow Canvas, D3 v7 Network Graph, Rich Text Editor).
  - **Charts**: 70 shadcn Recharts + 18 EvilCharts (9 Recharts + 9 ECharts) + 5 TanStack Charts (D3 grammar) — all live-synced to `--chart-1..5`.
  - **Forms & Hooks**: 5 React Hook Form + Zod v4 showcase pages and 5 reusable hooks.
  - **Layer 2 Blocks**: 9 composed blocks (Pro Data Table CRUD, Media Gallery, Changelog, AI Chat Workspace, Node Workflow, Network Graph, Kanban Board, Auth Screens, Marketing Sections).
  - **Layer 3 Shells**: 7 content-agnostic structural shells wired directly into the Visual Builder shell switcher.
  - **Layer 4 Apps**: 23 complete apps (8 generic SaaS/IDE/Mail/Messages/Kanban/Invoice/CRM/Finance/Graph apps + 15 wedding-planning apps with per-app configurators).
  - **Open-Code Registry**: `pnpm build:registry` emits **154 framework-agnostic JSON payloads** across 16 categories under `apps/studio/public/r/` (including `ascii` and `templates`).
- **Motion Library & Site Templates (`@navin_hill/ui-studio-motion`, `@navin_hill/ui-studio-templates`)**:
  - Framer-audited motion catalogue with 17 recipes (reveals, stagger, text split, marquee, circular text, counter, scroll progress, parallax, float, grain, pixel wipe), a zero-JS CSS emitter, and React components (`Reveal`, `Stagger`, `StaggerItem`, `TextReveal`, `Marquee`, `CircularText`, `Counter`, `ScrollProgress`, `Parallax`, `Float`, `Grain`, `PixelWipe`) — all reduced-motion aware. Builder motion presets map to `data-motion` recipes in the HTML/TSX exporters.
  - Template model (manifest + flat replaceable content slot map + media store + nav) with React runtime primitives (`TemplateProvider`, `TemplateLink`, `Slot`, `Media`), pure routing helpers, and **5 built-in site templates** converted from Framer designs: `padel-club` (12 pages), `morrow` (15), `hive` (6), `morph` (7), `relay` (2) — each with a matching `Templates` theme preset (`suggestedPreset`) that Studio's template showcase can apply in one click.
- **Unified Visual Builder, Backgrounds Builder & ASCII Studio (`@navin_hill/ui-studio-builder`, `@navin_hill/ascii` + Studio)**:
  - Unified normalized `StudioDocument` v1 with Zod/graph validators, multi-screen apps, 12-column Bento grids, bottom-up x/y rows & stacks, wrap, backdrops, overlays, action triggers, Bezier flows, tidy layout, share links, coalesced undo/redo, 32 blocks (including `ascii-surface`), 8 starter presets, 7 shell variants, and **5 deterministic exporters** (React TSX, zero-JS static HTML+CSS, CLI/Registry, `AppManifest`, JSON).
  - Dedicated **Backgrounds Builder** (`#/builders/backgrounds`) for multi-layer shader/gradient/pattern/atmospheric compositions with one-click theme sync.
  - Dedicated **ASCII Studio** (`#/builders/ascii`) and **ASCII Catalog** (`#/ascii/ascii-*`, 5 subgroups, 246 animated pieces, browser-native `/make/` SVG/image synthesizer, 57 swatch maps, Banner composer, OKLCH `theme-bridge`).
- **AI-Native MCP Server (`@navin_hill/ui-studio-mcp`)**:
  - **15 MCP tools** for catalog/theme/template inspection, **34,201-icon search across 13 bundled open-source libraries** with SVG output, **246-piece ASCII search (`search_ascii`)**, live App & Bento build creation/editing pushed directly into Studio's preview, live theming/shell switching, and 5-format code export.
- **Hue Brand-System Meta-Skill (`.agents/skills/hue`)**:
  - Generates complete design language skills, brand guidelines sheets, and OKLCH theme presets from a URL, brand name, codebase, screenshot, or brief — with **26 reference design models** and direct `hue-to-preset.mjs --sync` integration into `@navin_hill/ui-studio-theme`.
- **Full-Stack Observability (`docs/observability.md`)**:
  - Cross-linked Sentry (`@sentry/react`, `@sentry/node`, `wrapMcpServerWithSentry`) + PostHog (`posthog-js`, `posthog-node`) across Studio and MCP from a single workspace-root `.env`.

## Shipped Platform Package Family (2026-12-26)

43 publishable packages under `packages/foundation/*`, `packages/features/*`, and `packages/adapters/*`, proven end-to-end by `apps/example` — see [platform.md](./platform.md) for the full map, APIs and verification record.

- **Foundation**: `@navin_hill/contracts` (17-resource permission registry, Zod schemas, ports, mode presets), `@navin_hill/db` (one Drizzle schema + embedded idempotent migrations), `@navin_hill/core` (orgs, teams, dynamic roles, sharing, policy engine, projects/tasks, billing, notifications/outbox, approval policy, agents/tools/API keys, OAuth 2.1, content/SEO, commerce, admin, audit), `@navin_hill/cli` (`navin init|doctor|migrate` + `navinhill.config.ts`), `@navin_hill/testing` (DB contract suite).
- **Features**: `access`, `auth`, `organizations`, `projects`, `billing`, `notifications` (+ `./email` React Email templates), `agents`, `audit`, `content`, `commerce`, `admin` — each with pure `.` services and ui-studio `./react` screens.
- **Adapters**: Better Auth / authless / OIDC, PGlite / memory / Postgres / Neon HTTP / none databases, Hono HTTP API (full REST surface + RFC 9457 errors + guards), Node / Cloudflare / Vercel / Netlify runtimes, console / Resend / Cloudflare / SMTP mail, signed webhooks, Stripe + Polar billing & commerce, OpenFGA sharing, files + DB content, memory / local / S3 storage, MCP server.
- **Agents & MCP**: one registry for humans, API keys, agents, OAuth scopes and MCP scopes; approval policy (`deny` | `allowlist` | `allow`, deny-list always wins); OAuth 2.1 authorization server (DCR + PKCE + rotating refresh tokens) and JSON-RPC MCP endpoint at `/mcp`.
- **Modes**: browser (PGlite `idb://` + authless), local (PGlite file + Better Auth or authless), cloud (Neon/pg + Better Auth/OIDC on Workers/Vercel/Netlify/Node), static (content files, no DB), hybrid preset.
- **Published**: all 43 `@navin_hill/*` platform packages on npm (`latest` 0.2.1–0.2.2, plus `@navin_hill/contracts@0.3.0` and `@navin_hill/cli@0.3.3`; MIT, compiled `dist/` ESM + `.d.ts`), released by the Changesets → Release workflow with per-package tags/releases; `@navin_hill/ui-studio` / `ui-studio-shell` unchanged at 0.1.6.
- **Live-verified (2026-12-26)**: Cloudflare Workers deployment at <https://navin-example.navin-hill.workers.dev> with Neon Postgres (`navin migrate` + db-pg/db-neon contract suites), Better Auth, Resend + SMTP mail (verified domain, live invite email), Cloudflare R2 storage, OAuth 2.1 + MCP and admin — 19/19 API E2E steps and 20/20 browser UI steps (Playwright against the live URL); Playwright full flow green in authless HTTP, Better Auth HTTP and browser modes; live OpenFGA v1.23.1 server (found and fixed `remove()`, re-verified on published 0.2.2); real `oidc-provider` RS256 JWKS/token verification for `auth-oidc`; Stripe live-mode Checkout (subscription + one-time), Billing Portal and real signed webhook deliveries verified via a temporary sink; Vercel deployment at <https://navin-example-vercel.vercel.app> (prebuilt Build Output: esbuild-bundled function + static SPA, Neon HTTP, `runtime-vercel`), Cloudflare Pages at <https://navin-example-pages.pages.dev> (`_worker.js` + `_routes.json`, `nodejs_compat`) and Netlify at <https://navin-example-netlify.netlify.app> (Functions v2 + static publish dir, `runtime-netlify`) — all from the shared `server/app.ts` composition root, each 19/19 API E2E and 20/20 browser steps; Cloudflare `send_email` (`mail-cloudflare`) live-verified through the eucordia.org zone.
- **Remaining live verification**: Polar live checkout + webhooks (Polar declined the media-gen account at signup; adapter stays contract-tested); npm OIDC trusted publishers still need an interactive 2FA session (the Release workflow uses the `NPM_TOKEN` secret fallback until then). See [publishing.md](./publishing.md#platform-packages-release).

## Install Flows, Staged Capabilities, Domain Studios & Mission Control (2026-12-28)

- **Contracts**: `@navin_hill/contracts` owns 6 archetypes + flavors, 16 capability ports with adapters/env/fallbacks/dependency rules, 12 horizontal apps, the `wedding-planner` Domain Studio (+13 domain apps), 5 website templates + suggested presets, 3-state lifecycle resolution, `setCapability`/`mergeConfigs`/`applyArchetypeDefaults`, `installFlowIssues`, and deterministic `navinhill.config.ts`/`.env.example` renderers shared by CLI and GUI. Legacy config fields stay in sync; configs without `capabilities` resolve from the legacy fields.
- **CLI**: `navin init` (all 6 archetypes + 5 modes, flavors, domain studio, apps, template, authoring, repeatable capability specs, Pattern A profiles, `--interactive` 3-tier wizard, `--dry-run`/`--json`), `navin add|enable|stage|remove` (staged default, alias/wrapper resolution, adapter memory, `--force` for enabled/dependent removal), `navin profile add|list`, `navin scaffold`, capability-aware `navin doctor` and profile-aware `navin migrate`. Scaffolds runnable React console apps (server/browser/static + Hono server with `/api/project/health|status`), real `@navin_hill/ui-studio-templates` websites, and headless tool API/MCP/CLI projects; templates live in `packages/foundation/cli/templates/`.
- **Studio GUI**: `#/apps/installer` (3-tier installer: archetype/shape/capability cards + on-demand drawer, deterministic config/env/package/preflight inspector) and `#/apps/mission-control` (capability matrix with 1-click stage/promote + live `navin doctor` terminal, profiles/deployments, Sentry/PostHog/audit + outbox, OAuth 2.1 clients/API keys/MCP policy), both built on `@navin_hill/contracts` so GUI and CLI emit identical output.
- **Release**: changeset minor for `@navin_hill/contracts` + `@navin_hill/cli` to `0.3.0` (dependents auto-bumped by Changesets), followed by patch releases `@navin_hill/cli@0.3.1` (slop-free console template + pnpm command/runtime-node scaffold fixes), `0.3.2` (server fallback deps: `auth-none`, `mail-console`) and `0.3.3` (deduped adapter labels in the console), plus `@navin_hill/ui-studio-theme@0.1.1` (`--code` → `--card` so terminals/code blend with panels) and `@navin_hill/ui-studio-builder@0.1.2` / `@navin_hill/ui-studio-mcp@0.1.2`. 17 published self-installs live in `C:\Users\james\projects\software\ui-studio-installs`. Full behavior and verification record: [install-flows.md](./install-flows.md#9-implementation-status-2026-12-28).

## Parked: Framer Template Porting

5 of ~59 Framer archive templates are ported and published in `@navin_hill/ui-studio-templates` - `padel-club` (12 pages), `morrow` (15), `hive` (6), `morph` (7) and `relay` (2) - each with a matching `Templates` theme preset; the pipeline lives in `.agents/skills/framer-import/`. Deliberately set aside until install flows and the current platform items are flushed, verified end to end and documented. Resume by porting the next archive template with the same manifest + slot + media + preset pattern.

## Architectural Guardrails

- **One Theme Model**: Every visual control resolves through `ThemeParams` (`packages/theme/src/schema.ts`); never fork a second theme engine or hard-code one app's design.
- **Upstream Single Source**: `vendor/` remains verbatim MIT; adaptations live in Vite aliases, `apps/studio/src/vendor/`, or clean-room packages.
- **Framework-Agnostic Core**: Keep `packages/theme` and `packages/builder` free of React/DOM/Next.js dependencies so outputs stay portable across stacks.
- **Visual ↔ Code Lockstep**: Any capability added to the Visual Builder or Backgrounds Builder lands in the data model and exporters first.

## Next Milestones

1. **`v1.0.0` Umbrella Consolidation**: Consolidate `@navin_hill/ui-studio` with tree-shakeable subpath exports (`/theme`, `/css`, `/ui/*`, `/charts`, `/forms`, `/shell`) while carrying forward all `studio-admin` modules from `packages/shell` (see [publishing.md](./publishing.md)).
2. **Catalog & Icon Breadth**: Surface remaining upstream shadcn blocks (`dashboard-01`, `login-01..05`, `signup-01..05`, `sidebar-01..16`), expand marketing/motion blocks, and wire the 34,201-icon search index directly into Studio's Icon pages.
3. **Resume Framer Template Porting** (parked, see above): port the remaining ~54 archive templates into `@navin_hill/ui-studio-templates` once the install-flow items are flushed.

## Explicitly Out of Scope for Now

- No hosted multi-tenant cloud accounts, billing, or team lock-in required to use the studio.
- No second design system or legacy `v0.1.6` customizer revival.
