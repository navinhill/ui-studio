# ui-studio

The design system, UI catalog and theme workbench by [@navin_hill](https://github.com/navinhill) —
the foundation for visually composing, theming and (next) publishing apps and sites.

> **Status (2026-12-22):** `apps/studio`, `packages/theme` and `vendor/` are
> committed on `main` as private local workspace packages (not published to npm).
> `packages/ui` and `packages/shell` are the previously published packages and
> remain untouched.

## What is here

| Area | Path | Contents |
| --- | --- | --- |
| Studio app | `apps/studio` | Complete 4-layer showcase: **Layer 1 Primitives** (67 Base UI components + Pro DataTable, Media & Uploader, CodeMirror 6 Editor, File Tree, xterm.js Terminal, AI Chat Primitives, MIT `@xyflow/react` Workflow Canvas, D3 Network Graph, Rich Text Editor), **Charts** (EvilCharts Recharts & ECharts, TanStack Charts, 70 shadcn charts), **Forms & Hooks** (5 pages), **Layer 2 Blocks** (9 composed blocks), **Layer 3 Shells** (7 content-agnostic structural shells), **Layer 4 Apps** (8 curated generic SaaS/IDE/Mail/Chat/Invoice/CRM/Finance/Graph apps + 15 wedding apps), **Visual Builders** (App Builder with live Shell Switcher + 12-col Bento Builder), and **Icons** (4 pages). |
| Open-Code Registry | `apps/studio/public/r/` | 125 framework-agnostic JSON payloads (standalone Theme CSS, Base UI primitives, Layer 1–4 primitives/blocks/shells/apps, EvilCharts, TanStack Charts, Forms & Hooks) built via `pnpm build:registry`. |
| Builder engine | `packages/builder` | `@navin_hill/ui-studio-builder`: pure-TS normalized document schema (`StudioDocument` v1 with `shellVariant`), Zod validators, drag/resize/shuffle/coalesced undo-redo ops, block registry, Blank & starter presets, and 5 exporters (React TSX, static HTML+CSS, CLI/Registry, `AppManifest`, JSON). |
| Theme engine | `packages/theme` | `@navin_hill/ui-studio-theme`: framework-agnostic parametric `ThemeParams` model, validated ranges, 100 presets, 8 style profiles, 43 font families, CSS resolver, and compiled ESM + standalone CSS build (`dist/`). |
| Upstream copy | `vendor/shadcn`, `vendor/evilcharts`, `vendor/base-ui` | Verbatim MIT copies of shadcn/ui (Base UI base), EvilCharts (Recharts + ECharts primitives), and Base UI. Never hand-edited. |
| Published packages | `packages/ui`, `packages/shell` | `@navin_hill/ui-studio` and `@navin_hill/ui-studio-shell` (unchanged by the reset). |
| Docs | `docs/` | Architecture, configuration coverage, catalog coverage and roadmap. |

Dependency direction for the published packages stays one-way:
`ui-studio-shell` → `ui-studio` → external npm deps (`@base-ui/react`,
`class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `chroma-js`,
`zustand`, …). Peers: `react`, `react-dom` (and `next`, optional, for the shell).

The studio app is separate: it consumes `packages/theme`, the vendored shadcn
Base UI copy, Base UI, and the locally bundled fonts/shaders/icons it needs.

## Layout

```
packages/
  ui/       @navin_hill/ui-studio        legacy published primitives + theme/customizer
  shell/    @navin_hill/ui-studio-shell  legacy published workstation shell
  theme/    @navin_hill/ui-studio-theme  parametric theme engine (schema, ranges, resolver, presets, fonts)
apps/
  studio/   local showcase + theme workbench (not published)
vendor/
  shadcn/   verbatim MIT copy of shadcn/ui (Base UI base + charts + examples + docs + blocks)
  base-ui/  verbatim MIT copy of Base UI
docs/       architecture, configuration, catalog, roadmap
```

## Docs

Start at [docs/README.md](./docs/README.md):

- [docs/architecture.md](./docs/architecture.md) — layers, single sources of truth, vendor boundary, extension rules.
- [docs/configuration.md](./docs/configuration.md) — every workbench option (Theme / Type / Shell / Prefs), the color picker, the field/consumer behind each option, accessibility, auto font pairing, scrollbars and the per-shell showcase configurator.
- [docs/radius-system.md](./docs/radius-system.md) — confirmed semantic radius mapping (Shell / Panel / Control / Pill 999px full-round) and the vendor bridge.
- [docs/catalog.md](./docs/catalog.md) — components, charts, tables, forms & hooks, shells, icons; mounted vs blocked vs not yet catalogued.
- [docs/publishing.md](./docs/publishing.md) — agnostic publishing architecture (compiled theme ESM + standalone CSS + open-code registry) and `studio-admin` preservation plan.
- [docs/roadmap.md](./docs/roadmap.md) — the next plan (visual app setup + publish flow) and current-phase guardrails.
- [packages/theme/MAPPING.md](./packages/theme/MAPPING.md) — source → output contract for the theme engine.
- [apps/studio/README.md](./apps/studio/README.md) — running, navigating and verifying the studio.

## Develop

```sh
pnpm install
pnpm typecheck

# Studio (catalog command runs automatically before dev/build/typecheck)
pnpm dev                                      # http://127.0.0.1:4330
# equivalent: pnpm --filter @navin_hill/studio dev
# Windows double-click launcher: Start Studio.cmd

# Build theme package + agnostic open-code registry (apps/studio/public/r/)
pnpm build:registry

# Engine tests
pnpm --filter @navin_hill/ui-studio-theme test
pnpm --filter @navin_hill/ui-studio-builder test
```

## Verify

```sh
pnpm --filter @navin_hill/ui-studio-theme test    # 23/23 unit tests
pnpm --filter @navin_hill/studio test:library    # presets, styles, fonts, catalog integrity
pnpm --filter @navin_hill/studio typecheck
pnpm --filter @navin_hill/studio build

# Browser checks (dev server running on :4330)
pnpm --filter @navin_hill/studio test:e2e         # library + 15 workbench checks
pnpm --filter @navin_hill/studio walk             # full showcase walk: 157 routes, 598 demos
```

See [apps/studio/README.md](./apps/studio/README.md) for details and artifacts.

## Release flow (changelogs every time)

This flow applies to the published packages; the reset work is not released.

1. Add a changeset: `pnpm changeset` → writes `.changeset/<name>.md` (patch/minor/major; both packages are `fixed`, they version together)
2. CI (`.github/workflows/changeset.yml`) commits the version bump + each package's `CHANGELOG.md` directly to main
3. That commit triggers `.github/workflows/release.yml`: typecheck → `changeset publish` to npm via **OIDC trusted publishing** (no stored npm token; job runs in the `npm-publish` GitHub environment with `id-token: write`) → GitHub release created from the changelog

npm Trusted Publisher settings (per package, both `@navin_hill/ui-studio` and `@navin_hill/ui-studio-shell`):
Publisher `GitHub Actions` · org `navinhill` · repo `ui-studio` · workflow `release.yml` · environment `npm-publish` · allowed actions: **publish + dist-tag**.
