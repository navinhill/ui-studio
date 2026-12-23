# ui-studio — Agent Guidelines

## Identity & Coordinates

- **Owner / Org:** `@navin_hill` · GitHub `navinhill/ui-studio` · npm scope `@navin_hill/*`
- **Publishing:** Changesets + GitHub Actions OIDC trusted publishing (`release.yml`, environment `npm-publish`)
- **Workspace:** pnpm monorepo (`apps/studio`, `packages/theme`, `packages/builder`, `packages/mcp`, `packages/ui`, `packages/shell`, `vendor/`)
- **Runtime:** Vite, React, Base UI, Tailwind CSS v4, OKLCH parametric theme engine, MCP server

## Operating Principles

- **Upstream & Untard Always Apply:** Trace issues to their owning source and fix them there (`/upstream`). Put any net-negative constraint, shim, redundant gate, or ceremony on trial and delete it (`/untard`).
- **End-State Product Quality:** Implement changes completely and end-to-end across code, tokens, exports, tests, and owning docs. Never ship partial shims, placeholder stubs, or narrow patches that leave loose ends.
- **Native & Open Source First:** Solve problems with existing platform primitives, native CSS/DOM/package capabilities, or proven open-source libraries before hand-rolling custom abstractions.
- **Single Source of Truth:** Edit each concern only at its owning source (`packages/theme/src/schema.ts` for the theme model, `packages/theme/scripts/build-preset-data.mjs` + `.agents/skills/hue/examples/` for presets, `vendor/` copies remain verbatim and are never hand-edited).
- **Personal Dev Velocity:** Keep hygiene strictly rent-paying (focused unit tests, library/catalog integrity checks, typecheck, production build, browser verification). Avoid security theater, synthetic gates, or tests that freeze transient counts or shapes.
- **Progressive Disclosure:** Keep context lean. Load detailed docs (`docs/`) and skill instructions (`.agents/skills/*/SKILL.md`) only when the task enters that domain.

## Repository Layout

| Path | Owns |
| --- | --- |
| `packages/theme` | `@navin_hill/ui-studio-theme`: parametric `ThemeParams`, OKLCH resolver, presets, styles, fonts, WCAG AA audit, standalone CSS |
| `packages/builder` | `@navin_hill/ui-studio-builder`: normalized `StudioDocument`, ops, block registry, exporters |
| `packages/mcp` | `@navin_hill/ui-studio-mcp`: MCP server exposing catalog, themes, icons, live builds, and exporters |
| `packages/ui`, `packages/shell` | `@navin_hill/ui-studio` & `@navin_hill/ui-studio-shell`: published React primitives and shell packages |
| `apps/studio` | Local showcase, theme workbench, visual builders, open-code registry (`public/r/`), Playwright verification |
| `vendor/` | Verbatim MIT upstream copies (`shadcn`, `evilcharts`, `base-ui`). Never hand-edit; adapt via aliases or `apps/studio/src/vendor/` |
| `docs/` | Durable architecture, configuration, radius, catalog, and publishing docs (start at `docs/README.md`) |
| `.agents/skills/` | Project-scoped skills (both internal dev skills and flagship product skills such as `hue` intended for distribution with MCP workflows) |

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
3. Verify proportionally to what changed (on Windows PowerShell, invoke `pnpm.cmd` if script execution policy blocks `pnpm`):
   - Theme presets / hue models: `node --experimental-strip-types .agents/skills/hue/scripts/hue-to-preset.mjs --sync` → `node --experimental-strip-types packages/theme/scripts/build-preset-data.mjs` → `pnpm --filter @navin_hill/ui-studio-theme test` → `pnpm build:theme`
   - Builder / MCP: `pnpm --filter @navin_hill/ui-studio-builder test` / `pnpm --filter @navin_hill/ui-studio-mcp test`
   - Studio & catalog: `pnpm --filter @navin_hill/studio test:library` → `pnpm typecheck` → `pnpm --filter @navin_hill/studio build`
   - Browser verification (with `pnpm dev` on `:4330`): `pnpm --filter @navin_hill/studio test:e2e`
   - Registry (when registry sources change): `pnpm build:registry`
4. Keep the repo clean (never commit build caches or transient files) and preserve unrelated workspace changes.
