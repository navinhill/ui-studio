# Publishing & Distribution Architecture

`ui-studio` is designed to publish with a **framework-agnostic mindset**: low-level
design tokens, CSS layout rules, and open-code sources stay decoupled from Next.js
or any single framework, while React apps can install clean compiled packages under
the `@navin_hill/*` namespace.

## Distribution layers

| Layer | Artifact | Consumers | Framework lock-in |
| --- | --- | --- | --- |
| **1. Standalone CSS** | `@navin_hill/ui-studio-theme/{default,tokens,shell}.css` | Plain HTML, Astro, Vue, Svelte, Solid, React, Tailwind | None (pure CSS) |
| **2. Theme Engine (npm)** | `@navin_hill/ui-studio-theme` (`dist/index.js` + `.d.ts`) | Any JS/TS runtime (browser or SSR) | None (only `culori`) |
| **3. Builder Engine (npm)** | `@navin_hill/ui-studio-builder` (`dist/index.js` + `.d.ts`) | Visual editors, generators, CLI/MCP pipelines | None (`@navin_hill/ui-studio-theme` + `zod`) |
| **4. Open-Code Registry** | `pnpm build:registry` → **144** JSON payloads (`apps/studio/public/r/{index,<name>}.json`) across 14 categories | `shadcn` CLI **or** plain HTTP/JSON fetch from any script/agent | Per-item metadata (`framework: "agnostic" \| "react"`) |
| **5. AI-Native MCP Server** | `@navin_hill/ui-studio-mcp` (12 tools + 34,201 icons across 13 libraries) | Claude Code, Cursor, Antigravity, Codex, Windsurf | None (Model Context Protocol over stdio) |
| **6. Published React Packages** | `@navin_hill/ui-studio` and `@navin_hill/ui-studio-shell` | React apps (`studio-admin`, `eucordia`, future apps) | React peers (`next` optional) |

### Why this is more agnostic than standard shadcn distribution

- **Zero Next.js assumptions**: Theme tokens, shell layout CSS, Base UI primitives, EvilCharts, TanStack Charts, and form hooks do not import `next/*`.
- **Self-describing registry items**: Every generated `/r/<name>.json` conforms to the `shadcn` registry-item schema (`name`, `type`, `dependencies`, `files`) *and* carries a `uiStudio` block (`framework`, `runtime`, `category`, `license`) so non-shadcn tools can filter and consume items directly.
- **Engines stay modular**: Heavy runtime engines (`recharts`, `echarts`, `@tanstack/react-charts`, `react-hook-form`, `zod`) stay clean dependencies rather than monolithic forks, while all component APIs, theme bindings (`--chart-1..5`), and hooks are owned under `@navin_hill/*`.

## Preserving `packages/ui` and `packages/shell` (`studio-admin` inventory)

`packages/ui` (`@navin_hill/ui-studio@0.1.6`) and `packages/shell` (`@navin_hill/ui-studio-shell@0.1.6`)
are kept **intact and unbroken** while we prepare the next major (`v1.0.0`) consolidation.
In particular, `packages/shell` carries production modules that `studio-admin` depends on and that must be carried forward (or re-exported cleanly) before any v1.0.0 cutover:

- **Workstation shell & chrome**: `shell/*`, `shell/static-sidebar`, `registry/*`, `registry/settings`, `manifest`, `context`
- **AI / IDE workbench elements**: `ai-elements/*`
- **Data & workspace surfaces**: `calendar`, `dashboard/*`, `date-range-picker`, `simple-icon`
- **State & preferences**: `stores/workstation-store`, `stores/nav-preferences-store`, `stores/preferences-store`, `lib/preferences/*`, `lib/navigation/*`, `lib/data-table-features`, `theme-boot`, `theme-sync`

### Recommended v1.0.0 consolidation path (when ready)

1. **Publish `@navin_hill/ui-studio-theme` first** (zero breaking impact on `0.1.6` consumers):
   - Set `"private": false` in `packages/theme/package.json`
   - Configure npm OIDC Trusted Publisher for `@navin_hill/ui-studio-theme` (org `navinhill`, repo `ui-studio`, workflow `release.yml`, environment `npm-publish`)
   - Add `packages/theme` to the publish loop in `.github/workflows/release.yml` (running `pnpm --filter @navin_hill/ui-studio-theme build` before publish)
2. **Consolidate under `@navin_hill/ui-studio` v1.0.0** (one umbrella package with tree-shakeable subpath exports, optional peers for `echarts` / `@tanstack/react-charts` / `next`):
   - `@navin_hill/ui-studio/theme` + `/css` (re-exporting `@navin_hill/ui-studio-theme`)
   - `@navin_hill/ui-studio/ui/*` (themed Base UI primitives)
   - `@navin_hill/ui-studio/charts` (Recharts, EvilCharts, TanStack Charts)
   - `@navin_hill/ui-studio/forms` (form primitives + hooks)
   - `@navin_hill/ui-studio/shell` (new data-attribute shell runtime + carried-over workstation/AI/calendar/dashboard modules from `packages/shell`)
3. **Keep `0.1.6` consumers safe**: Bump to `1.0.0` via `pnpm changeset` (`major`) so existing `^0.1.6` pins continue working untouched until each app upgrades.

## Local build & verification commands

```sh
# Build @navin_hill/ui-studio-theme (dist/ ESM + .d.ts + standalone CSS)
pnpm build:theme

# Build theme + generate open-code registry under apps/studio/public/r/
pnpm build:registry

# Verify everything before cutting a changeset
pnpm --filter @navin_hill/ui-studio-theme test
pnpm --filter @navin_hill/ui-studio-builder test
pnpm --filter @navin_hill/ui-studio-mcp test
pnpm --filter @navin_hill/studio test:library
pnpm typecheck
pnpm --filter @navin_hill/studio build
```
