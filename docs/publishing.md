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
| **3b. ASCII Engine (npm)** | `@navin_hill/ascii` (`dist/*` + `.d.ts` + `navin-ascii` CLI) | Animated ASCII scenes, widgets, charts, logos, Scene Studio, browser `/make/` synthesizer, Banner composer, SVG/terminal output | Core none; React peer optional for `./react` |
| **3c. Motion Library (npm)** | `@navin_hill/ui-studio-motion` (`dist/index.js` pure + `dist/react.js` + `.d.ts`) | Motion tokens, 20-recipe catalogue, zero-JS CSS emitter (`[data-motion]`, `[data-loop]`, `[data-grain]`), 15 React components (`Reveal`, `Stagger`, `TextReveal`, `Marquee`, `CircularText`, `Counter`, `ScrollProgress`, `Parallax`, `Float`, `Grain`, `PixelWipe`, `Handwriting`, `ImageCurtain`, `HoverLift`, etc.) | Core none; React + `motion` peer optional for `./react` |
| **3d. Site Templates & Harvested Components (npm)** | `@navin_hill/ui-studio-templates` (`dist/index.js` pure + `dist/react.js` + `./components` + `./<slug>` subpaths; zero bundled media — hosted on Cloudflare R2 CDN `https://ui-studio-media.navinhill.com/templates/<slug>/`) | Template model + replaceable content slots, runtime (`TemplateProvider`, `TemplateLink`, `Slot`, `Media`), single-source `TEMPLATE_CATALOG`, pure routing helpers, 17 Framer-converted site templates, and 8 standalone harvested interactive components (`./components`) | Core none (`zod` + `@navin_hill/ui-studio-motion`); React peer optional for `./react`, `./components`, and `./<slug>` |
| **4. Open-Code Registry** | `pnpm build:registry` → **174** JSON payloads (`apps/studio/public/r/{index,<name>}.json`) across 17 categories (incl. `17` templates + `8` harvested) | `shadcn` CLI **or** plain HTTP/JSON fetch from any script/agent | Per-item metadata (`framework: "agnostic" \| "react"`) |
| **5. AI-Native MCP Server** | `@navin_hill/ui-studio-mcp` (15 tools + 34,201 icons across 13 libraries + 246 ASCII pieces + 17 site templates + harvested category hint) | Claude Code, Cursor, Antigravity, Codex, Windsurf | None (Model Context Protocol over stdio) |
| **6. Published React Packages** | `@navin_hill/ui-studio` and `@navin_hill/ui-studio-shell` | React apps (`studio-admin`, `eucordia`, future apps) | React peers (`next` optional) |
| **7. Platform Packages** | 43 packages under `@navin_hill/*`: `contracts`, `db`, `core`, `cli`, `testing`, 11 features, 27 adapters | Apps and services composing the platform family (see [platform.md](./platform.md)) | Agnostic ports; runtime peers optional (React 19 + `@navin_hill/ui-studio` for `./react`) |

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
pnpm --filter @navin_hill/ui-studio-motion test
pnpm --filter @navin_hill/ui-studio-templates test
pnpm --filter @navin_hill/ui-studio-builder test
pnpm --filter @navin_hill/ui-studio-mcp test
pnpm --filter @navin_hill/studio test:library
pnpm typecheck
pnpm --filter @navin_hill/studio build
```

## Platform packages release

Every published tarball ships compiled ESM + `.d.ts` under `dist/`, plus README, LICENSE and `CHANGELOG.md`; platform packages also include `src`. `@navin_hill/ui-studio-templates` ships **zero bundled media** (all template media is served from Cloudflare R2 CDN `https://ui-studio-media.navinhill.com/templates/<slug>/` with `/cdn-cgi/image` AVIF/WebP transforms, keeping the npm tarball ~300 kB instead of 28.8+ MB) and exports standalone harvested widgets via `@navin_hill/ui-studio-templates/components` (`pnpm pack` rewrites `workspace:*` dependencies to the current versions at pack time and runs the `prepack` build). The publishable package list lives in `scripts/release-packages.mjs` (**51 packages**: `packages/ui`, `packages/shell`, `packages/theme`, `packages/builder`, `packages/motion`, `packages/templates`, `packages/ascii`, `packages/mcp`, and the 43 packages under `packages/foundation/*`, `packages/adapters/*`, `packages/features/*`, emitted in dependency order).

1. A changeset (e.g. `.changeset/platform-0-2-1-dist-build.md`) lists every changed package. When it lands on `main`, the Changesets workflow runs `pnpm changeset version`, commits the version bumps + per-package `CHANGELOG.md`, and dispatches `release.yml`.
2. `release.yml` runs `pnpm -r typecheck`, then iterates `node scripts/release-packages.mjs`:
   - version already on npm (`npm view "$name@$ver" version --prefer-online`) → skip;
   - package name not on npm at all → `::notice` and skip (see bootstrap below);
   - otherwise `pnpm --filter <name> publish --access public --no-git-checks`, which runs `prepack` (`tsc -p tsconfig.build.json`) and publishes with `publishConfig` swapped to `./dist/*`; already-published conflicts are tolerated.
3. Tagging: the legacy fixed-version `v<version>` tag/release for `@navin_hill/ui-studio` + `@navin_hill/ui-studio-shell` is unchanged. Each platform package gets its own `<name>@<version>` tag and GitHub release built from its `CHANGELOG.md` first section. The version lookup in this step polls with `--prefer-online` and a 10 s backoff (12 attempts) because npm's read path can lag a fresh publish by minutes; do not assume a skip means the publish failed.

### npm authentication: OIDC trusted publishing vs `NPM_TOKEN`

OIDC trusted publishing (`id-token: write`, environment `npm-publish`) is the primary path: no stored token, and npm accepts the workflow's OIDC token for packages that have a trusted publisher saved. However, saving a trusted publisher on npmjs.com requires an interactive 2FA browser session (`npm trust github ...` is refused for granular access tokens: "Granular access tokens that bypass two-factor authentication may not perform this action").

Until every package has a trusted publisher saved (npmjs.com → package → Settings → Trusted Publisher: owner/user `navinhill`, repository `ui-studio`, workflow filename `release.yml`, environment `npm-publish`, allowed actions `publish` + `dist-tag`), the workflow authenticates with the `NPM_TOKEN` repository secret (`secrets.NPM_TOKEN`, an npm owner token for the `@navin_hill` scope). pnpm logs `[WARN] Skipped OIDC: ERR_PNPM_AUTH_TOKEN_EXCHANGE ... 404` once per package and then publishes with the token. Once every package has a trusted publisher, delete the `NPM_TOKEN` secret; the OIDC branch is then skipped automatically.

### Publication status

- Studio engine & ASCII packages: `@navin_hill/ui-studio-theme@0.2.0`, `@navin_hill/ui-studio-builder@0.1.3`, `@navin_hill/ui-studio-motion@0.2.0`, `@navin_hill/ui-studio-templates@0.2.0`, `@navin_hill/ascii@0.1.1`, and `@navin_hill/ui-studio-mcp@0.2.0` published publicly on npm by `release.yml` with per-package tags and GitHub releases. Engine tarballs ship the MIT `LICENSE`; motion `0.1.1` and templates `0.1.2`+ also carry repository homepage/bugs metadata. Builder, MCP, templates and the Studio app run on Zod 4 (`zod ^4.6.7`). npm's read path can lag a fresh publish by several minutes (brand-new package names can be held by npm's staged-release review, where `0.0.0-stage` appears first; builder `0.1.1` became visible ~6 minutes after its publish call, past the tag step's 2-minute poll); if the tag step logs `skip tag`, re-dispatch `release.yml` (`gh workflow run release.yml --ref main`) once the version is visible to create the tag and GitHub release.
- `@navin_hill/*` platform packages: bootstrapped at `0.2.0` with the owner token (43/43), then `0.2.1` (dist builds + `db-pglite` mkdir fix + `storage-s3` R2 size fix) published by the Release workflow via the `NPM_TOKEN` fallback, with 43 `<name>@0.2.1` tags and GitHub releases.
- `@navin_hill/sharing-openfga@0.2.2` (live OpenFGA `remove()` fix from changeset `8c47d7d`) was published by the same workflow with tag and GitHub release `@navin_hill/sharing-openfga@0.2.2`.
- `@navin_hill/ui-studio` and `@navin_hill/ui-studio-shell` remain at `0.1.6`.

### First-publish bootstrap (one-time per new package name)

npm's OIDC trusted publishing only works for a package that already exists on the registry, and a trusted publisher is configured per package in the npmjs.com package settings. Until a new package name has been bootstrapped, the workflow skips it without failing. To bootstrap (as an npm owner of the `@navin_hill` scope):

```sh
# from ui-studio/ after the changeset version commit (version bumped, e.g. 0.2.0)
pnpm --filter @navin_hill/contracts publish --access public --no-git-checks
# or publish every missing platform package in dependency order:
node scripts/release-packages.mjs | while IFS=$'\t' read -r pkg name ver; do
  case "$pkg" in packages/ui|packages/shell) continue ;; esac
  npm view "$name@$ver" version >/dev/null 2>&1 || pnpm --filter "$name" publish --access public --no-git-checks
done
```

Then save the trusted publisher on npmjs.com as described above. `pnpm pack` (or `pnpm --filter <name> publish --dry-run`) works locally without auth to inspect the tarball.

### Local verification before release

```sh
pnpm --filter "./packages/foundation/*" --filter "./packages/adapters/*" --filter "./packages/features/*" test
pnpm -r typecheck
pnpm build:platform                                    # compile all 43 platform packages to dist/
node scripts/release-packages.mjs                      # 51 publishable packages, dependency order
pnpm --filter @navin_hill/example build && pnpm --filter @navin_hill/example build:http
pnpm --filter @navin_hill/example worker:dry-run
pnpm --filter @navin_hill/example pages:build && pnpm --filter @navin_hill/example netlify:build && pnpm --filter @navin_hill/example vercel:build
```
