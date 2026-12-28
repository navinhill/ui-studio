# ui-studio — Agent Guidelines

## Identity & Coordinates

- **Owner / Org:** `@navin_hill` · GitHub `navinhill/ui-studio` · npm scope `@navin_hill/*`
- **Publishing:** Changesets + GitHub Actions OIDC trusted publishing (`release.yml`, environment `npm-publish`)
- **Workspace:** pnpm monorepo (`apps/studio`, `packages/theme`, `packages/builder`, `packages/motion`, `packages/templates`, `packages/ascii`, `packages/mcp`, `packages/ui`, `packages/shell`, `packages/{foundation,features,adapters}/*`, `vendor/`)
- **Runtime:** Vite, React 19, Base UI, Tailwind CSS v4, OKLCH parametric theme engine, pure-TS Visual Builder, MCP server, Sentry + PostHog observability

## Operating Principles

- **Upstream & Untard Always Apply:** Trace issues to their owning source and fix them there (`/upstream`). Put any net-negative constraint, shim, redundant gate, or ceremony on trial and delete it (`/untard`).
- **End-State Product Quality:** Implement changes completely and end-to-end across code, tokens, exports, tests, and owning docs. Never ship partial shims, placeholder stubs, or narrow patches that leave loose ends.
- **Native & Open Source First:** Solve problems with existing platform primitives, native CSS/DOM/package capabilities, or proven open-source libraries before hand-rolling custom abstractions.
- **Single Source of Truth:** Edit each concern only at its owning source:
  - Theme model & bounds: `packages/theme/src/schema.ts`, `defaults.ts`, `control-map.ts`, `resolve.ts`
  - Theme presets: `packages/theme/scripts/build-preset-data.mjs` + `.agents/skills/hue/examples/` (`hue-to-preset.mjs --sync`)
  - Fonts: `packages/theme/src/typography.ts` + `packages/theme/src/self-hosted-fonts.json` (`build-catalog.mjs` generates `apps/studio/src/styles/fonts.css`)
  - Builder model, blocks, presets & exporters: `packages/builder/src/`
  - Motion tokens, recipes & components: `packages/motion/src/` (`catalog.ts`, `css.ts`, `react.tsx`)
  - Theme source includes an optional `highlight` colour role (`--highlight`, `--highlight-foreground`; templates use `bg-highlight` for brand pop colours, never `bg-accent`)
  - Template model, runtime, harvested components & built-in templates: `packages/templates/src/` (+ media hosted on Cloudflare R2 CDN `https://ui-studio-media.navinhill.com/templates/<slug>/` via `.agents/skills/framer-import/scripts/media-cdn.mjs` + per-template `media-manifest.json`; zero binary media committed in git/npm)
  - MCP tools & icon index: `packages/mcp/src/`
  - Observability config: workspace-root `.env` (template: `.env.example`, docs: `docs/observability.md`) — never commit secrets
  - Upstream copies: `vendor/` (`shadcn`, `evilcharts`, `base-ui`, reference `daisyui`) remain verbatim and are never hand-edited; adapt via Vite aliases or `apps/studio/src/vendor/`
- **Framework-Agnostic Layering:** Keep `packages/theme` (`culori` only) and `packages/builder` (`@navin_hill/ui-studio-theme` + `zod` only) free of React, DOM, and Next.js dependencies. Never introduce `next/*` imports into clean-room packages or registry items.
- **Preserve Published Legacy Packages:** Keep `packages/ui` and `packages/shell` (v0.1.6, consumed by `studio-admin`) unbroken until an intentional `v1.0.0` major consolidation.
- **Personal Dev Velocity:** Keep hygiene strictly rent-paying (focused unit tests, library/catalog integrity checks, typecheck, production build, browser verification). Avoid security theater, synthetic gates, or tests that freeze transient counts or shapes.
- **Studio UI Chrome Rules:** Uniform every component, block, app, shell, and builder to the system with zero one-offs:
  - Header and toolbar buttons are icon-only (~90%), never 3 words, and almost never 2 words. Common expected actions (`Export`, `Save`, `Play`/`Pause`/`Live`, `Send`/`Submit`, `Clear`/`Refresh`/`Reset`/`Restore`, `Undo`/`Redo`, `Edit`, `Copy`, `Share`, `Print`, `Reply`/`Message`, `New`/`Add`, `Delete`/`Remove`, `Search`, `Tidy`, `Preview`/`Code`, `Shell`, `Page`/`Flow`) never carry visible text labels (keep `aria-label` + `title`). Sidebar nav items keep their text labels.
  - Never use the magic wand icon (`Wand`, `Wand2`, `WandSparkles`) anywhere in the repo. Use `File` consistently as the canonical `Page` icon across the Studio.
  - Keep zero main-content header on every non-builder page (float theme/workbench icons directly over the top-right with no container or divider); only the two builders (`Visual Builder`, `Backgrounds`), sidebars, panels, and Workbench carry headers. Inside Builders, one unified header spans above both Main Canvas and Inspector (no separate `"INSPECTOR"` header/label), left-panel headers hold equal 50/50 nav tabs, `[toggle] [Folder project selector]` stay on the left of the unified header, and ONLY the Screen Size group centers over the Main Canvas with flanking controls offset off its edges.
  - Keep the sidebar `n_h` mark and expand icon dead-centered (`x = 29px` inside the `58px` rail, stationary with `0px` shift on expand/collapse); hovering the collapsed rail morphs `n_h` to expand and fades back after ~1.6s, and hovering the expanded sidebar reveals the collapse toggle and fades it out after ~1.8s unless the pointer stays in the sidebar header.
  - Never ship decorative read-only badge slop, useless dev-copy subtext, explanatory inspector blurbs, or redundant page eyebrows in UI surfaces.
- **Progressive Disclosure:** Keep context lean. Load detailed docs (`docs/`) and skill instructions (`.agents/skills/*/SKILL.md`) only when the task enters that domain.

## Repository Layout

| Path | Owns |
| --- | --- |
| `packages/theme` | `@navin_hill/ui-studio-theme`: parametric `ThemeParams`, OKLCH resolver, 125 presets (incl. 17 `Templates` presets), 8 style profiles, 261 fonts, 10 background engines (4 CSS + 6 WebGL shaders + 1/2/3-color mix), WCAG AA audit/fixer, standalone CSS |
| `packages/builder` | `@navin_hill/ui-studio-builder`: normalized `StudioDocument` v1, Zod/graph validators, layout/Bento/flow/overlay/history ops, 32 blocks (including `ascii-surface`), 8 starter presets, share links, 5 exporters |
| `packages/ascii` | `@navin_hill/ascii`: 246 animated ASCII pieces (scenes, landmarks, UI widgets, charts, logos, distros, 3D/physics), layered 200×100 Scene Studio, browser `/make/` SVG/image synthesizer, 57 named swatch maps, Banner composer, SVG & terminal output, OKLCH `theme-bridge` |
| `packages/mcp` | `@navin_hill/ui-studio-mcp`: 15 MCP tools exposing catalog, themes, templates (`list_templates`, `get_template`), 34,201-icon search across 13 libraries, ASCII search (`search_ascii`), live Studio builds, and multi-target export |
| `packages/ui`, `packages/shell` | `@navin_hill/ui-studio` & `@navin_hill/ui-studio-shell`: published React primitives and workstation shell (preserved at `0.1.6` for `studio-admin`) |
| `apps/studio` | 4-layer showcase + dedicated `ASCII` section (5 subgroups) + Templates Hub (`#/templates/templates-catalog`, `#/templates/harvested-components`), live Theme Workbench (`Navin Teal` default), 3 Builders (Visual Builder, Backgrounds, ASCII Studio), GUI Installer (`#/apps/installer`) + Mission Control (`#/apps/mission-control`), 174-item open-code registry (`public/r/`), Playwright verification |
| `vendor/` | Verbatim MIT upstream copies (`shadcn`, `evilcharts`, `base-ui`, reference `daisyui`). Never hand-edit; adapt via aliases or `apps/studio/src/vendor/` |
| `docs/` | Durable architecture, configuration, radius, catalog, publishing, observability, platform, install-flows, and roadmap docs (start at `docs/README.md`) |
| `_ops/roadmaps/` | Authoritative roadmaps (`roadmap.md`, `framer-templates-roadmap.md`, `agent-generative-ui-roadmap.md`). `_ops/user-notes/` is **user-owned, read-only** — never edit or overwrite files there. |
| `.agents/skills/` | Project-scoped skills (internal dev skills + flagship product skills like `hue` intended for distribution with MCP workflows) |

## Skill Map (Load On Demand)

Only read a skill's `SKILL.md` when your task matches its trigger.

| Skill | Use when | Path |
| --- | --- | --- |
| `upstream` | Tracing any failure, repeated symptom, or design tension to its true source | `.agents/skills/upstream/SKILL.md` |
| `untard` | Removing net-negative drag, redundant gates, shims, or over-engineering | `.agents/skills/untard/SKILL.md` |
| `hue` | Extracting brand systems, generating brand guidelines, or syncing `design-model.yaml` into OKLCH theme presets | `.agents/skills/hue/SKILL.md` |
| `bug-hunt-lite` | Fast diff-scoped adversarial security and logic pass | `.agents/skills/bug-hunt-lite/SKILL.md` |
| `bug-hunt` | Deep multi-stage security/vulnerability sweep across packages | `.agents/skills/bug-hunt/SKILL.md` |
| `service-builder` | Designing interface-agnostic TS services shared across MCP tools, CLI, and UI | `.agents/skills/service-builder/SKILL.md` |
| `app-import` | Packaging or mounting an external React app behind the `@navin_hill/ui-studio-shell` capability contract | `.agents/skills/app-import/SKILL.md` |
| `react-form-builder` | Building accessible, framework-agnostic forms with `react-hook-form`, Zod, Base UI `Field`, and studio form hooks | `.agents/skills/react-form-builder/SKILL.md` |

## Work & Verification Flow

1. Orient in the owning package, doc (`docs/README.md`), and relevant skill on demand.
2. Implement completely at the owning source with full parity across consumers and docs.
3. **Test only the systems you touch.** Run targeted tests and checks for the changed system only — do not run full suite tests, unrelated package tests, or repo-wide verification "just in case." If a broader run is genuinely required by the change's risk, say why before running it. Verify proportionally to what changed (on Windows PowerShell, invoke `pnpm.cmd` if script execution policy blocks `pnpm`):
   - Theme presets / hue models: `node --experimental-strip-types .agents/skills/hue/scripts/hue-to-preset.mjs --sync` → `node --experimental-strip-types packages/theme/scripts/build-preset-data.mjs` → `pnpm --filter @navin_hill/ui-studio-theme test` → `pnpm build:theme`
   - Builder / MCP: `pnpm --filter @navin_hill/ui-studio-builder test` / `pnpm --filter @navin_hill/ui-studio-mcp test`
   - Studio & catalog: `pnpm --filter @navin_hill/studio test:library` → `pnpm typecheck` → `pnpm --filter @navin_hill/studio build`
   - Browser verification (with `pnpm dev` on `:4330`): `pnpm --filter @navin_hill/studio test:e2e`
   - Registry (when registry sources change): `pnpm build:registry`
4. Keep the repo clean (never commit build caches, `.env`, or transient files) and preserve unrelated workspace changes.
5. **Session-End Workflow (Required Every Session):**
   - Run focused verification for every system you touched (confirming everything implemented is wired properly, including visual screenshot proof when visual changes were made). Do not run full suite tests unless the touched system requires them.
   - Document all changes **after** verification succeeds.
   - Commit and push to `origin/main`, poll GitHub Actions CI until green — if anything fails, fix, reverify, update docs, and repeat until CI is green.
   - Write a handoff file to `.history/.handoffs/mm-dd-yy-main-topic.md` capturing commit hashes/summaries, verified changes, and user intent/notes from the conversation so any human or agent can drop into `.history` and immediately get up to speed.
