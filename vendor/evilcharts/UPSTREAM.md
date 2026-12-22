# Upstream: EvilCharts

| | |
| --- | --- |
| Source | https://github.com/jamesnavinhill/evilcharts (fork of https://github.com/legions-developer/evilcharts) |
| Commit | 4c2dd7c9bae780703244265c9a4b509d40c055ad |
| License | MIT, see LICENSE |
| Copied | 2026-12-22, verbatim |

## What is here

| Here | Upstream | Contents |
| --- | --- | --- |
| `registry/ui/` | `src/registry/ui/` | Shared Recharts + ECharts chart containers, tooltips, legends, brushes, dots and backgrounds (11 files) |
| `registry/charts/` | `src/registry/charts/` | 9 Recharts + 9 ECharts compound chart primitives: area, bar, line, composed, pie, radar, radial, heatmap, sankey (18 files) |

## Rule for this folder

Files here are kept verbatim from upstream. Aliases in `apps/studio/vite.config.ts`
and `apps/studio/tsconfig.json` wire `@/registry/ui/(recharts|echarts)-*` and
`@/registry/charts/(recharts|echarts)-*` directly to this folder, and Studio demos
theme every chart using `var(--chart-1)` through `var(--chart-5)`.
