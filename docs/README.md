# ui-studio docs

Documentation for the ui-studio reset: the parametric theme engine, the catalog,
the workbench, and where the product is heading.

## Read in this order

| Doc | What it covers |
| --- | --- |
| [architecture.md](./architecture.md) | Layers, source-of-truth rules, vendor boundary, how the theme flows from `ThemeParams` to CSS, how to extend. |
| [configuration.md](./configuration.md) | Every option exposed in the workbench (Theme / Type / Shell / Prefs), the color picker, the source field behind each option, and what it emits. |
| [radius-system.md](./radius-system.md) | Confirmed radius mapping, industry-standard 999px pill, and the vendor bridge (token remap + semantic `[data-slot]` overrides). |
| [catalog.md](./catalog.md) | What the showcase contains: components, charts (shadcn, EvilCharts, TanStack Charts), forms & hooks, tables, shells, icons, demos, what is mounted, what is listed as blocked. |
| [publishing.md](./publishing.md) | Framework-agnostic publishing architecture: compiled theme package, standalone CSS, open-code registry (`/r/*.json`), and preserving `packages/ui` & `packages/shell` for `studio-admin`. |
| [observability.md](./observability.md) | Sentry + PostHog instrumentation across Studio (`@sentry/react`, `posthog-js`, source maps, replay, tracing, logs, metrics) and MCP (`@sentry/node`, `posthog-node`), plus root `.env` config. |
| [roadmap.md](./roadmap.md) | The next plan (visual app setup + publish flow) and the foundation rules that keep it adaptable. |
| [../packages/theme/MAPPING.md](../packages/theme/MAPPING.md) | Exact source → output contract for the theme engine, preset and font adapters. |
| [../apps/studio/README.md](../apps/studio/README.md) | How to run, verify and navigate the studio app. |

## Status (2026-12-22)

- `apps/studio`, `packages/theme` and `vendor/` are committed on `main` as private local workspace packages (not published to npm).
- `packages/ui` and `packages/shell` are the previously published packages and are untouched by the reset.
- The design defaults are **signature-first but still being dialed in**. The engine is designed so the default look can move without changing the model.

## Checks at a glance

Run from `ui-studio/`:

```sh
pnpm --filter @navin_hill/ui-studio-theme test   # 23/23 unit tests
pnpm --filter @navin_hill/studio test:library   # presets, styles, fonts, catalog integrity
pnpm --filter @navin_hill/studio typecheck
pnpm --filter @navin_hill/studio build
```

Browser checks (need the dev server on http://127.0.0.1:4330):

```sh
pnpm --filter @navin_hill/studio dev             # terminal 1
pnpm --filter @navin_hill/studio test:e2e        # library + 15 workbench checks
pnpm --filter @navin_hill/studio walk            # full showcase walk
```

Expected state after the 2026-12-19 catalog completeness pass: 100 presets, 8 style
profiles, 43 font families (47 verified assets), 67 components, 70 charts, 601 demos
(509 mountable), 15 shells, 4 icon pages, 157 routes.
