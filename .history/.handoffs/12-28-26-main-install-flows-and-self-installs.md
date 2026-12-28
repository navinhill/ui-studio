# 2026-12-28 — Install flows, slop-free consoles, published self-installs

## TL;DR

The "Install Flows, Staged Capabilities, Domain Studios & Mission Control" milestone is shipped, released to npm and verified end to end through **17 published self-installs** in `C:\Users\james\projects\software\ui-studio-installs` (see that folder's `README.md`). The generated project console was stripped of dev copy/eyebrows/explainers/repeated badges/labels, and the theme `--code` token now blends terminals and code blocks with panels.

## Commits on `origin/main` (in order)

| Commit | Summary |
| --- | --- |
| `1b5cf20` | feat(platform): install flows, 3-state capability lifecycle, Pattern A profiles, scaffolds |
| `c54af49` | feat(studio): Project Installer (`#/apps/installer`) + Mission Control (`#/apps/mission-control`) |
| `5893be8` | docs: install flows, scaffolds, parked Framer template porting at 5/59 |
| `08a0e46` | chore: version packages → `contracts@0.3.0`, `cli@0.3.0`, platform `0.2.2`, `ui-studio-theme@0.1.0` |
| `72c686f` | fix(studio): convert xterm palette to sRGB via 1×1 canvas and re-sync on theme changes |
| `8363aa2` | fix(theme): `--code` / `--code-foreground` map to `--card` / `--card-foreground` (no grey slab) |
| `663a0a2` | fix(cli): slop-free console template (no Overview/hero/eyebrows/explainers/repeated pills, icon-only actions, opaque drawer, theme code blocks) + scaffold fixes (`pnpm run doctor`, `pnpm cli status`, tool CLI tolerates leading `--`, `runtime-node` always added for server scaffolds) |
| `6f4d5bc` | chore: version packages → `cli@0.3.1`, `ui-studio-theme@0.1.1`, `ui-studio-builder@0.1.2`, `ui-studio-mcp@0.1.2` |
| `dbb55c2` | fix(cli): server scaffolds always include fallback packages `@navin_hill/auth-none` + `@navin_hill/mail-console` |
| `8163361` | chore: version packages → `cli@0.3.2` |
| `4abe705` | fix(cli): dedupe adapter labels (no "Console mailer → Console mailer"; Mission Control folds Serving into Adapter) |
| `dd96502` | chore: version packages → `cli@0.3.3` |
| `17b8835` | docs: record slop-free console, patch releases and the 17 published self-installs with verification |

Published versions (npm `latest`): `@navin_hill/cli@0.3.3`, `@navin_hill/contracts@0.3.0`, `@navin_hill/ui-studio-theme@0.1.1`, `@navin_hill/ui-studio-builder@0.1.2`, `@navin_hill/ui-studio-mcp@0.1.2`, platform packages `0.2.1–0.2.2`; `@navin_hill/ui-studio` and `@navin_hill/ui-studio-shell` remain untouched at `0.1.6` (never touched in this work).

## Owning sources

- Console template: `packages/foundation/cli/templates/console/src/` (`App.tsx`, `styles.css`, `icons.tsx`, `views/{Capabilities,Runtime,ThemeStudio}.tsx`, `apps/{AppHost,Generic,Kanban,Mail,MissionControl,Storefront,Rsvp,Budget}.tsx`; `views/Overview.tsx` deleted).
- Tool CLI template: `packages/foundation/cli/templates/tool/cli.ts`.
- Scaffold/plan/next steps: `packages/foundation/cli/src/{scaffold.ts,init.ts,cli.test.ts}`.
- Theme `--code` mapping: `packages/theme/src/{resolve.ts,theme.test.ts}` + Studio fallback `apps/studio/src/styles/index.css`.
- Terminal palette sRGB + re-sync: `apps/studio/src/primitives/ide/terminal-surface.tsx`, `apps/studio/src/theme/theme-sync.ts` (moved from `styles/` because `@/styles/*` aliases vendor shadcn).
- Contracts registries/resolvers/renderers: `packages/foundation/contracts/src/install-flows.ts`.

## Console rules (from the user — keep enforcing)

- Zero dev copy, zero eyebrows (no uppercase tracked labels above headings), zero subtext/helper blurbs, zero explainer cards, zero repeated identical pills/badges/labels, zero wasted space.
- No "Open …" buttons, no icon + 2-word buttons; action buttons are icon-only with `aria-label` + `title`. Sidebar nav keeps text labels.
- Terminal/code surfaces must be seamless with the page/theme (natural terminal bg; no random grey slabs). `--code` = `--card`.
- Landing = default app (storefront for stores) else `#/capabilities`; `#/runtime`, `#/theme`, `#/apps/<id>`. Removed `#/overview` falls back to landing.
- Generated console shows `Adapter → Fallback` only when the fallback differs; Mission Control single Adapter column.
- Generated README documents the full install flow; the UI contains none.

## Verification record

- Tests: `@navin_hill/cli` 8/8 (typecheck + build green); `@navin_hill/ui-studio-theme` 26/26; `@navin_hill/contracts` 11/11 (earlier). Studio typecheck/build/test:library green; Studio `#/apps/installer` + `#/apps/mission-control` + terminal pages verified in Playwright with 0 errors.
- Release workflow: Changesets bot commits + Release publishes green for `6f4d5bc`, `8163361`, `dd96502`. Release flow = push to `main` with a changeset → Changesets workflow runs `changeset version`, commits "chore: version packages", dispatches `release.yml` (publishes unpublished versions via OIDC/NPM_TOKEN, tags + GitHub releases).
- Self-install suite (`ui-studio-installs`, generated with published `@navin_hill/cli@0.3.3`): 16 runnable projects + config-only `lifecycle-lab`.
  - `pnpm install` 16/16 OK; `pnpm run doctor`, `typecheck`, `migrate`, `build` (scripts that exist) 16/16 pass (`installs-verify/summary.json`).
  - Runtime Playwright pass, one server at a time (start → verify → stop): 16/16 `ready=true`, 0 console/page errors; consoles landing Capabilities / Storefront; drawer opaque and bg == page bg; `.code-block` bg == `.card` bg; websites render correct titles/h1/presets; 4 tool APIs serve `/api/project/health` + `/api/project/status` and `pnpm run cli health|status` + `pnpm cli -- health` succeed; `tool-atlas-api-cloudflare` starts locally with staged hidden auth/mail (`installs-verify/runtime-summary.json`, `shots/installs/`).
  - `studio-everafter`: profiles `north` (relay-saas, mail enabled resend, doctor exit 1 missing `RESEND_API_KEY`) and `atelier` (navin-rose, mail enabled console, agents staged mcp hidden, doctor exit 0 ready).
  - `lifecycle-lab` CLI mutations: alias `@navin_hill/storage-s3` → storage staged s3 mock; `add agents --staged --fallback hidden`; ambiguous `add stripe` rejected; `enable mail --adapter console` → doctor 0; `stage mail --fallback hidden`; `enable billing --adapter stripe` → doctor 1; `remove billing` → enabled error; `remove billing --force`; `add billing` remembers stripe; `add db` → `remove db` lists 6 dependents + requires `--force`; `remove db --force`; `enable db --adapter pglite` → doctor `Result: ready` (`installs-verify/lifecycle-lab-run.json`, `lifecycle-lab-dependent-removal.txt`).
- All servers stopped; no project listeners remain on 4400–4559.

## Kinks found and fixed (published patch trail)

1. `pnpm doctor` shadowed by pnpm v10 built-in → `pnpm run doctor` everywhere.
2. `pnpm cli -- status` passes literal `--` in pnpm v10 → tool CLI strips leading `--`, docs say `pnpm cli status`.
3. Cloud-runtime server scaffolds missing `@navin_hill/runtime-node` → always added when `hasServer`.
4. Staged-hidden auth / enabled remote mail without local env missing fallback packages → `@navin_hill/auth-none` + `@navin_hill/mail-console` always added when `hasServer`.
5. Console repeated identical adapter labels → deduped.

## Notes / hazards

- `ui-studio-installs` is not a git repo; its `README.md` is the index (projects, ports, run commands, coverage, verification).
- `published-cli` in `C:\Users\james\AppData\Local\Temp\opencode` holds the registry-installed CLI used for generation; npm packument cache can lag a fresh publish — install exact version with `--prefer-online`.
- `gen-installs.mjs` deletes each project dir before re-init (Windows `node_modules` deletion is slow; ~1–6 min for all 17); `install-all.mjs` runs `pnpm install`; `verify-build-all.mjs` and `verify-runtime-all.mjs` produce `installs-verify/*`.
- **Do not touch** untracked `_ops/references/`, `vendor/daisyui/`. During the final hour another session was concurrently editing Framer template sources (`packages/templates/**`, `apps/studio/src/showcase/templates/**`, `.agents/skills/framer-import/**`, `docs/framer-templates-roadmap.md`) — those working-tree changes are **not** mine and were left untouched/uncommitted.
- Parked: Framer template porting (5/59 ported) — set aside until install flows were flushed; template-progress note lives in `docs/roadmap.md` ("Parked: Framer Template Porting") and `docs/framer-templates-roadmap.md`.
