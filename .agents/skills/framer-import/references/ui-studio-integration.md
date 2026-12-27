# ui-studio integration — every registration point

## Packages

| Package | Path | Entry | Owns |
|---|---|---|---|
| `@navin_hill/ui-studio-motion` | `packages/motion` | `.` pure (`catalog.ts`, `css.ts`) · `./react` (`react.tsx`) | tokens, recipe catalogue, CSS emitter, motion components |
| `@navin_hill/ui-studio-templates` | `packages/templates` | `.` pure (`schema.ts`, `slots.ts`, manifests/content) · `./react` (`react.tsx`) · `./padel-club` · `./morrow` · `./hive` · `./morph` · `./relay` | template model, runtime primitives, built-in templates, assets |

Both are pnpm workspace packages and are declared in `apps/studio/package.json` (`workspace:*`). After adding or renaming a package run `pnpm install --offline` at the repo root once.

## Adding a template (`<slug>`)

1. `packages/templates/src/templates/<slug>/` — `manifest.ts`, `content.ts`, `chrome.tsx`, `<page>.tsx`, `index.tsx` (see `template-spec.md`).
2. `packages/templates/assets/<slug>/` — media store (source of truth).
3. `apps/studio/public/templates/<slug>/` — copy of the media store (Vite serves it at `/templates/<slug>/…`; `assetBase` in the manifest).
4. `packages/templates/src/templates.tsx` — add the component to `TEMPLATE_COMPONENTS` and re-export.
5. `packages/templates/src/index.ts` — export manifest, content, slot types.
6. `packages/templates/package.json` → `exports` — add `"./<slug>": "./src/templates/<slug>/index.tsx"` (+ `publishConfig.exports`).
7. `packages/templates/src/templates.test.ts` — manifest/content/asset assertions for the new template.
8. Showcase page `apps/studio/src/showcase/templates/<slug>.tsx` — exports `<Slug>TemplateDemo` rendered inside the shared `TemplateDemoChrome` (`./template-demo-chrome.tsx`): page tabs, optional detail-slug row, and `suggestedPreset={MANIFEST.suggestedPreset}` (the toolbar's one-click preset chip applies the preset via `useStudioThemeActions`).
9. `apps/studio/src/showcase/modules.ts`:
   - loader: `const loadXTemplate = () => import("./templates/<slug>")`
   - `curatedComponents`: `"showcase/templates#<slug>": pickExport(loadXTemplate, "<Slug>TemplateDemo"),`
   - `templatesSubgroups[0].items` — `mkItem("<slug>", "Title", "Description…", "packages/templates/src/templates/<slug>/index.tsx", [mkDemo("template-<slug>", "showcase/templates#<slug>")])`
   - `templatesGroup` is already in `groups`.
10. `scripts/build-registry.mjs` — nothing to edit: it scans `packages/templates/src/templates/*` and registers `template-<slug>` automatically from each `manifest.ts` (pages, routes, motion, `suggestedPreset`, asset base) and the exported `<Name>Template` component in `index.tsx`.
10b. Theme preset — add `.agents/skills/hue/examples/<preset-id>/design-model.yaml` (`group: "Templates"`, `inherit_defaults: false`, explicit font ids, `highlight` colour), run `hue-to-preset.mjs --sync` + `packages/theme/scripts/build-preset-data.mjs`, then set `suggestedPreset` in the manifest.
11. Tailwind: `apps/studio/src/styles/index.css` already has `@source "../../../../packages/motion/src";` and `@source "../../../../packages/templates/src";` — nothing to add for new templates.

## Commands

```bash
pnpm install --offline                                   # after workspace/package changes
pnpm --filter @navin_hill/ui-studio-motion test
pnpm --filter @navin_hill/ui-studio-motion typecheck
pnpm --filter @navin_hill/ui-studio-templates test
pnpm --filter @navin_hill/ui-studio-templates typecheck
pnpm build:registry                                      # theme build + registry → apps/studio/public/r (motion-library, template-<slug>)
pnpm --filter @navin_hill/studio typecheck
pnpm --filter @navin_hill/studio dev                     # http://127.0.0.1:4330/#/templates/<slug>
```

## Browser check recipe (headless Chrome)

- Studio routes are hash based: `#/<group>/<item-name>` → `http://127.0.0.1:4330/#/templates/padel-club`.
- The workspace scrolls inside `.studio-workspace-main` (not `window`); scroll that element in steps so `whileInView` reveals fire before screenshotting.
- Template page tabs are `<button aria-pressed>` elements (e.g. Home / Courts / … / 404); detail pages add a second row of `<button aria-pressed>` buttons that switch the `slug` prop.
- Token-only check: override `--primary`, `--highlight`, `--highlight-foreground`, `--accent`, `--secondary`, `--background`, `--foreground`, `--border`, `--card`, `--muted-foreground`, `--ring` on the template root (`.studio-workspace-main .min-h-screen`) with a brand palette — every colour in the template must follow. Use `bg-highlight text-highlight-foreground` for brand pop colours, `bg-secondary text-secondary-foreground` for mode-aware tinted surfaces, and `bg-chart-1..4 text-highlight-foreground` for pastel panels that must stay pastel in dark mode (never `bg-accent`). (The Padel palette: primary `oklch(0.48 0.29 265)`, highlight `oklch(0.93 0.21 118)`, highlight-foreground `oklch(0.22 0.05 255)`, secondary `oklch(0.95 0.02 90)`, foreground `oklch(0.22 0.05 255)`.)
- Preset check: click the preset chip in the template showcase toolbar (e.g. `Padel Club`, `Morrow`, `Hive`, `Morph`, `Relay SaaS`; `aria-label="Apply the … theme preset"`, `aria-pressed="true"` once applied) — it applies the template's `suggestedPreset` through the global Studio theme (`useStudioThemeActions`), equivalent to `applyPreset(id)` and picking it in the Theme Workbench. The template should read like its oracle without token overrides.
- Embed check: Fresh load at `#/templates/<slug>` keeps `.studio-workspace-main.scrollTop === 0` (title, tabs and chip visible) and the template header stays inside the demo card — use `sticky top-0` headers, never `position: fixed`, and let the host own scroll restoration when `onNavigate` is supplied.
- Check the browser console is empty (`console.error` / `pageerror`) for every page tab.

## Package scaffolding conventions (copy from `packages/builder` / `packages/motion`)

- `package.json`: `"type": "module"`, `main`/`types` → `./src/index.ts`, `exports` for subpaths, `publishConfig` with `./dist`, scripts `build` (`node scripts/build.mjs`), `typecheck` (`tsc --noEmit`), `test` (`node --experimental-strip-types --test src/<name>.test.ts`), `clean`.
- `tsconfig.json` extends `../../tsconfig.base.json` (`noEmit: true`, `include: ["src"]`).
- `tsconfig.build.json`: `noEmit: false`, `declaration`, `outDir: ./dist`, `rootDir: ./src`, `rewriteRelativeImportExtensions: true`, `allowImportingTsExtensions: false`, `jsx: "react-jsx"` for React packages, `include: ["src/**/*.ts", "src/**/*.tsx"]`, `exclude: ["src/**/*.test.ts"]`.
- `scripts/build.mjs`: locate `typescript/bin/tsc` in the package or repo `node_modules`, run `tsc -p tsconfig.build.json`.
- Tests use `node:test` + `node:assert/strict`; node strips local TS types but **not** files inside `node_modules`, so tests import only local relative TS modules (and plain JS deps like zod).
- React packages use `"use client"`, import `react` and `motion/react`, declare `react`/`motion` as peer + dev dependencies.

## Token bridge (apps/studio/src/styles/index.css)

`@theme inline` maps `--color-background/foreground/card/primary/secondary/muted/accent/highlight/destructive/border/input/ring/surface/chart-*`, `--radius-sm|md|lg` → control, `--radius-xl|2xl` → panel, `--radius-3xl|4xl` → shell, `--radius-full` → pill, `--font-sans/heading/serif/mono`. Theme CSS variables from `resolveTheme`: `--primary` (= preset `accent`), `--primary-foreground`, `--highlight` (preset `highlight`, falls back to `accent`), `--highlight-foreground`, `--secondary`, `--secondary-foreground`, `--accent` (subtle control hover tint — not a brand colour).
Use only: `bg-background`, `bg-card`, `text-card-foreground`, `bg-secondary`, `text-secondary-foreground`, `bg-muted`, `text-muted-foreground`, `bg-primary`, `text-primary-foreground`, `bg-highlight`, `text-highlight`, `text-highlight-foreground`, `bg-foreground`, `text-background`, `border-border`, `ring-ring`, `font-heading`, `font-sans`, `font-mono`, `rounded-sm`, `rounded-[var(--ui-radius-panel)]`, `rounded-full`. Do not use `bg-accent`/`text-accent` for bold brand colour — it is the theme's subtle hover tint.