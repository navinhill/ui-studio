# Catalog coverage

What is in the showcase today, what each page offers, and what is known to be
missing. Source of the upstream groups: `apps/studio/scripts/build-catalog.mjs`
(regenerated on dev, build, typecheck and tests). Curated groups:
`apps/studio/src/showcase/curated-groups.json`.

## Summary

| Group | Pages | Options / setups shown |
| --- | --- | --- |
| Components (Layer 1) | 76 | 64 Base UI primitives + 3 documented compositions (Data Table, Date Picker, Typography) + 9 Studio Primitives (`Pro Data Table`, `Media & Uploader`, `Code Editor`, `File Tree`, `Terminal Surface`, `AI Chat Primitives`, `Node Workflow Canvas`, `Network Graph`, `Rich Text Editor`). |
| Charts | 74 | All Charts overview + EvilCharts (Recharts, 9 charts) + EvilCharts (ECharts, 9 charts) + TanStack Charts (5 charts) + 70 shadcn Recharts examples. |
| Forms & Hooks (curated) | 5 | Registration Form, Validation Modes, Multi-Step Wizard, Dynamic Field Array, and reusable Form Hooks (`useZodForm`, `useFormPersist`, `useUnsavedChanges`, `useMultiStepForm`, `useAsyncSubmit`). |
| Blocks (Layer 2) | 9 | Pro Data Table CRUD, Media Gallery & Assets, Changelog, AI Chat Workspace, Node Workflow Canvas, Network Graph Explorer, Kanban Board, Auth Screens, and Marketing Sections. |
| Shells (Layer 3) | 7 | Pure content-agnostic structural shells (`Sidebar`, `Inset Floating`, `Dual-Rail`, `Top Navigation`, `Hybrid`, `Workstation Split`, `Minimal Focus`) also wired into App Builder's live Shell Switcher. |
| Apps (Layer 4) | 25 | 8 curated generic apps (`Mail`, `Messages`, `IDE & AI Workbench`, `Kanban & Tasks`, `Invoice Builder`, `Analytics & CRM`, `Finance & Billing`, `Workflow & Graph Studio`) + `Project Installer` (`#/apps/installer`) + `Mission Control` (`#/apps/mission-control`) alongside the 15 wedding-planning app examples. |
| Templates (curated) | 17 + 8 harvested | Full-page site templates converted from Framer designs — 5 initial (`Padel Club` 12 pages, `Morrow` 15, `Hive` 6, `Morph` 7, `Relay` 2) + 12 Wave 1 (`wedding`, `fin`, `mucho`, `listening-room`, `terminal`, `forma`, `amber`, `stubwork`, `dentao`, `alba`, `sterling`, `kalmo`) + 8 standalone harvested interactive components (media on Cloudflare R2 CDN) — with replaceable copy/media/navigation slots, pure routing helpers, a matching `Templates` theme preset and motion from `@navin_hill/ui-studio-motion`. |
| Builder | 3 | **Visual Builder** (`#/builders/studio` — unified spatial canvas for multi-screen apps, 12-col Bento grids, 32 blocks including `ASCII Art & Telemetry`, docked chrome across 7 shells, bottom-up x/y layout, overlays, triggers, Bezier flows, live MCP previews, share links, and 5 export targets), **Backgrounds** (`#/builders/backgrounds` — layered WebGL shader, gradient, pattern, aurora, volumetric beam, vignette, and atmospheric studio with one-click theme sync), and **ASCII Studio** (`#/builders/ascii` — layered 200×100 halftone Scene Studio, browser SVG/image-to-ASCII synthesizer, Banner composer, 57 swatch label maps, and React/TS/HTML/SVG/Terminal export). |
| ASCII (curated) | 5 | Dedicated `ASCII` section (`#/ascii/ascii-*`) powered by `@navin_hill/ascii` (246 animated pieces): **Scenes & Landmarks**, **Components & Widgets**, **Charts & Telemetry**, **Logos, Brands & Distros**, and **3D, Physics, Nature & FX** — with `Native / Ink / Theme` OKLCH color modes, live `PieceSchema` dialog inspector, and direct open-in-ASCII-Studio deep links. |
| Icons (curated + MCP) | 4 | Phosphor, Tabler, Iconoir galleries + Planning Kit in Studio; plus **34,201 bundled open-source icons across 13 libraries** searchable with SVG output via `@navin_hill/ui-studio-mcp`. |

Catalog totals from `validate-library`: **67 components, 70 charts, 601 demos
(524 mountable, 77 listed blockers); all 499 documented upstream previews catalogued.**
Open-Code Registry (`pnpm build:registry` → `apps/studio/public/r/`): **174 framework-agnostic JSON payloads** across 17 categories (`theme`, `ui` including `ui-calendar` & `ui-date-picker`, `charts`, `tables`, `ai`, `motion`, `backgrounds`, `hooks`, `blocks`, `patterns`, `forms`, `primitives`, `shells`, `apps`, `ascii`, `templates`, `harvested`).

## Components

Each component page shows its title and every mounted non-RTL demo as a
**Preview / Code** block (source text loads lazily via `?raw` only when Code opens or
the in-block copy button is used). Both preview and code views carry an icon-only copy
button in the top-right corner of the block. In column grids (All Charts), opening Code
locks the block to its preview height and the code scrolls inline. Demo names encode the
option: basic, variants, sizes, states, RTL, and so on. Page subtext/description and
helper copy are intentionally not shown.

The 64 primitives are exactly the files in `vendor/shadcn/registry/bases/base/ui`
(except `_registry`). Three more documented components are composed from those
primitives and are included as first-class pages:

| Page | Docs page | Demos | What it covers |
| --- | --- | --- | --- |
| Data Table | `vendor/shadcn/docs/components/base/data-table.mdx` | `data-table-demo` (1 mounted) | TanStack Table v9: sorting, filtering, column visibility, pagination, row selection, row actions. |
| Date Picker | `date-picker.mdx` | 7 mounted | Basic, dropdown demo, date of birth, input, natural language, range, time. |
| Typography | `typography.mdx` | 14 mounted | Demo, h1–h4, p, blockquote, table, list, inline code, lead, large, small, muted. |

Notable primitive pages for "setups and options":

- **Charts** — the `chart` component (7 demos) plus 70 dedicated chart examples.
  Every chart demo is wide-laid-out and mounted; charts read `--chart-1..5` from the
  theme. The "All Charts" page renders all 70 in a responsive grid.
- **Table** — the primitive `Table` (3 mounted demos: table, footer, actions) plus
  **Data Table** above.
- **Sidebar** (13 mounted demos), **Button** (13), **Input** (14), **Combobox** (11),
  **Calendar** (9), **Field** (12), **Questionnaire** (14), **Code Block** (23) etc.
  each show their upstream variations.

### Blocked demos (catalogued, not surfaced in the UI)

77 demo entries stay in the catalog with the exact blockers. They are not rendered as developer-facing copy on component
pages. They fall into three buckets:

1. **RTL docs wrappers** — most `*-rtl` examples import `@/components/language-selector`,
   a docs-app-only helper.
2. **Next.js-only demos** — `next/image` (6), `next/link` (6), `next/font/google` (1).
3. **Docs-app helpers / missing examples** — `@/lib/ai`, `@/components/markdown`,
   `@/components/message-animated`, `@/hooks/use-mobile`, `@/hooks/use-media-query`,
   `@/hooks/use-copy-to-clipboard`, and one example referencing an uninstalled
   upstream snippet (`>Start Time<`).

### Not catalogued yet

These exist in the vendored copy but are not surfaced as catalog pages:

- **Upstream blocks** in `vendor/shadcn/registry/bases/base/blocks`: `dashboard-01`,
  `login-01..05`, `signup-01..05`, `sidebar-01..16` and the `preview` card sets.
  They are copied (not edited) and most resolve against the packages the app
  installs; `dashboard-01` is flagged by the vendor walker because the vendor manifest
  does not declare `@dnd-kit/*` (the app itself has those packages). They are
  candidates for a future "Layouts/Blocks" group.
- **Unreferenced examples** in `vendor/shadcn/examples/base` (94 non-RTL files at the
  last audit): AI/document helper examples (`chain-of-thought-*`, `plan-*`, `queue-*`,
  `shimmer-*`, `tool-*`, `terminal-*`, …), `data-picker-with-dropdowns`, and
  variants not referenced by any copied docs page. The components they demonstrate
  (`trace`, `message`, `message-scroller`, `questionnaire`, `attachment`, `marker`,
  `bubble`) are catalogued with their own mounted demos; these extra files are not.
- **Other upstream bases** — `vendor/shadcn/registry/bases/{aria,radix,ui-sdk}` are
  present in the copy but not catalogued. The studio targets the Base UI base only.
- **Docs MDX bodies** — only frontmatter (title, description) is used. The edit
  instructions, installation steps and MDX prose are not rendered.
- **`sonner`** has no docs page upstream and no demos; `direction` likewise has no
  demos. Both appear as pages with zero demos and no errors.

## Charts

- **shadcn Recharts**: 70 chart examples live under `vendor/shadcn/registry/new-york-v4/charts`, plus an "All Charts" overview page.
- **EvilCharts (Recharts & ECharts)**: 18 compound chart primitives (Area, Bar, Line, Composed, Pie, Radar, Radial, Heatmap, Sankey) copied verbatim from `jamesnavinhill/evilcharts` into `vendor/evilcharts/`, mounted in two grid pages (`#/charts/evilcharts-recharts` and `#/charts/evilcharts-echarts`) with live OKLCH theme syncing via `useThemeRevision()`.
- **TanStack Charts**: Framework-agnostic D3 visualization grammar (`@tanstack/charts` + `@tanstack/react-charts`) mounted at `#/charts/tanstack-charts` (Area, Multi-Series Line/Stacked/Share switcher, Grouped Bar, Horizontal Bar, Binned Histogram).
- All three chart families read `--chart-1..5`, so the theme's Graphs section restyles every chart live.

## Forms & Hooks

Five curated pages under `apps/studio/src/showcase/forms/` (catalog group **Forms & Hooks**, route `#/forms/<name>`), inspired by `jamesnavinhill/shadcn-forms-masterclass` and built on Base UI primitives + React Hook Form + Zod v4:

- **Registration Form** (`#/forms/registration-form`) — full field suite with password strength, role select, multi-select focus areas, bio counter, radio cadence, switches, terms checkbox, and auto-saved drafts.
- **Validation Modes** (`#/forms/validation-modes`) — interactive side-by-side comparison of `onChange`, `onBlur`, `onSubmit`, and `onTouched`.
- **Multi-Step Wizard** (`#/forms/multi-step-wizard`) — 3-step wizard validating per-step field slices via `useMultiStepForm`.
- **Dynamic Field Array** (`#/forms/dynamic-field-array`) — repeatable rows via `useFieldArray` + Zod array validation.
- **Form Hooks** (`#/forms/form-hooks`) — live sandbox for `useZodForm`, `useFormPersist`, `useUnsavedChanges`, `useMultiStepForm`, and `useAsyncSubmit` (`src/showcase/forms/hooks.ts`).

## Layer 1 Studio Primitives (`apps/studio/src/primitives/`)

Nine framework-agnostic, MIT-licensed foundation primitives surfaced under **Components**, wired into **Builders**, and exported in `apps/studio/public/r/`:

- **Pro Data Table** (`primitives/data-table/pro-data-table.tsx`) — TanStack Table v9 (`useTable` + `tableFeatures`) with `@dnd-kit` drag column reorder, drag column resize, logical left/right column pinning, header options dropdowns, faceted filters, global search, density toggle, pagination, and CSV export.
- **Media & Uploader** (`primitives/media/media-primitives.tsx`) — `MediaCard`, `MediaGrid`, keyboard-navigable `MediaLightbox`, and transport-agnostic `FileDropzone`.
- **IDE Primitives** (`primitives/ide/`) — `CodeEditor` (CodeMirror 6 synced to ThemeParams), `FileTree` (pluggable explorer with search & dirty dots), and `TerminalSurface` (`@xterm/xterm` synced live to CSS tokens).
- **AI Chat Primitives** (`primitives/ai/ai-chat-primitives.tsx`) — `ChatMessageItem`, collapsible `ReasoningTrace`, `ArtifactCard`, and `PromptComposer`.
- **Canvas & Graph Primitives** (`primitives/canvas/`) — `NodeWorkflowCanvas` (MIT `@xyflow/react`) and `NetworkGraph` (MIT D3 v7 combining Sherlock's deterministic hub/tier `computeStructuredGraphLayout` with force physics).
- **Rich Text Editor** (`primitives/editor/rich-text-editor.tsx`) — Token-themed markdown editor with toolbar shortcuts, live preview, and word/reading-time counter.

## Layer 2 Blocks (`apps/studio/src/showcase/blocks/`)

Nine composed blocks under **Blocks** (`#/blocks/<name>`): Pro Data Table CRUD, Media Gallery & Assets, Changelog, AI Chat Workspace, Node Workflow Canvas, Network Graph Explorer, Kanban Board (`@dnd-kit/core`), Auth Screens, and Marketing Sections.

## Layer 3 Shells (`apps/studio/src/showcase/app-shells/`)

Seven pure content-agnostic structural shells under **Shells** (`#/shells/<name>`): Sidebar Shell, Inset Floating Shell, Dual-Rail Shell, Top Navigation Shell, Hybrid Shell, Workstation Split Shell, and Minimal Focus Shell. The same 7 shell layouts power App Builder's live Shell Switcher (`chrome.shellVariant`).

## Layer 4 Apps (`apps/studio/src/showcase/apps/` + `shells/`)

8 curated generic SaaS/productivity apps (**Mail**, **Messages**, **IDE & AI Workbench**, **Kanban & Tasks**, **Invoice Builder**, **Analytics & CRM**, **Finance & Billing**, **Workflow & Graph Studio**) alongside the 15 wedding-planning app examples under `apps/studio/src/showcase/shells/` (catalog group `apps`, route `#/apps/<name>`):
Eucordia, Planning Dashboard, Sidebar Workspace, Collapsed Sidebar, RSVP Tracker,
Seating Chart, Budget Ledger, Vendor CRM, Day Timeline, Moodboard, Photo Gallery,
Ceremony Playlist, Invitation Studio, Guest Portal Login, Gift Registry.

They are composed from the catalog primitives through `src/showcase/shells/parts.tsx`:
Badge (status/count pills), Button (actions, nav entries, transport controls, chips),
Card / ShellCard (panels), Avatar + AvatarFallback (brand mark, initials), Progress
(progress lines), Separator, Checkbox (checklists, remember-device), Input, Table,
Resizable and per-icon Phosphor glyphs. No raw `<button>` elements remain in the shell
files. The Moodboard typography label reads the actually-applied theme font names
instead of hard-coded families.

Each app page renders an **App configuration** panel driven by
`SHELL_DEFINITIONS` in `src/showcase/shells/shell-config.tsx`:

- **Header** (shells with a top bar) — Full / Minimal / Hidden
- **Navigation** (shells with a rail) — Full / Compact / Hidden
- **Surface** — Flat / Elevated (adds theme shadow to cards)
- **Density** — Comfortable / Compact (scales spacing inside the preview only)
- **Sections** — one toggle per declared shell section (e.g. Planning Dashboard:
  Hero banner, Stat cards, Budget by category, Upcoming schedule, Next up tasks;
  Eucordia: Event calendar, Selected day, Checklist, Guest list)

Configuration persists per app in `localStorage["ui-studio-shell-config-v1"]`.
Apps follow every theme change (tokens + auto-detected fonts) and every mode, and
the preview reflects the active preset/style. Studio-level shell layout options
(side/top rail, collapsed/hidden sidebar, overlays, floating surfaces) are separate
and described in [configuration.md](./configuration.md#shell-layout-combinations).

## Demo loading

`DemoBlock` mounts a demo only when it comes within 640px of the workspace scroller;
until then it shows a quiet placeholder. Resolved demo components and source text
are cached for the session in `showcase/modules.ts`; source is fetched only when
**Code** is opened (or Copy is pressed). After a page settles, idle time preloads that
page's demo modules. Code and preview views both have an icon-only copy button in the
top-right of the block; column-grid blocks keep their height when Code opens and scroll
the code inside the block. The 70-chart **All Charts** page therefore renders its first
screen quickly, loads remaining charts as they approach the viewport, and revisits are
instant from cache.

## Icons

Curated wedding-relevant subsets, imported per icon (no barrel imports) so bundles
stay small:

| Page | Set | Count | Controls |
| --- | --- | --- | --- |
| Phosphor | `@phosphor-icons/react/dist/csr/<Name>` | 48 gallery icons | Color swatches; Size and Weight as current-value popover selectors (single chevron, listbox centered below) |
| Tabler | `@tabler/icons-react/icons/<Name>` | 48 icons | Color swatches; Size and Stroke popover selectors |
| Iconoir | `iconoir-react/regular` | 48 icons | Color swatch, Size S/M/L, Stroke 1 / 1.5 / 2 |
| Planning Kit | Mixed | 36 picked icons | Fixed mixed weights (Phosphor duotone, Tabler 1.5, Iconoir 1.5) |

Limits worth knowing: the Studio icon pages show the curated subsets for fast visual browsing,
while **`@navin_hill/ui-studio-mcp`** indexes and searches all **34,201 bundled open-source icons across 13 full libraries** (`lucide`, `phosphor`, `tabler`, `iconoir`, `healthicons`, `temaki`, `maki`, `meteocons`, `fluent-color`, `fluent-emoji-flat`, `simple-icons`, `devicon`, `circle-flags`) with direct SVG output. All Studio glyphs paint with `currentColor`.

## Catalog pipeline

`node scripts/build-catalog.mjs` runs automatically before `dev`, `build` and
`typecheck`. It:

1. Lists every Base UI primitive in `vendor/shadcn/registry/bases/base/ui` with its
   docs frontmatter.
2. Adds documented compositions — docs pages with `component: true` that have no
   single `ui/<name>.tsx` (Data Table, Date Picker, Typography) and their example
   files.
3. Lists every chart example and the "All Charts" grid page.
4. Walks each demo's import chain with `vendor-imports.mjs`, marking it mountable
   only when the whole chain resolves to vendor files or installed packages.
5. Writes `src/catalog/generated.json`, `src/showcase/generated-modules.ts` (lazy
   imports for mountable non-RTL demos only) and `src/styles/fonts.css` (from the
   font registry).
6. Merges curated `shells` and `icons` groups at runtime in `showcase/modules.ts`.

`scripts/validate-library.mjs` now enforces that every example referenced by a
copied upstream docs page is listed in the catalog, that summary counts match, and
that every mounted demo has a generated import. This closes the silent-drop gap
that previously left data-table, date-picker and typography demos unlisted.

The walker (`scripts/walk-showcase.mjs`) warms every route, sweeps each route's
scroll region top to bottom so deferred demos mount, then checks one `main h1`
matching the item title, one ready visible preview per expected demo, document title,
and zero console/page/request/HTTP errors. Artifacts:
`apps/studio/artifacts/showcase-walk/`.
