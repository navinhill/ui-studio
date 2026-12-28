# @navin_hill/cli

Command-line install flows for `@navin_hill` platform apps: `navin init`, `add | enable | stage | remove`, `profile add | list`, `scaffold`, `doctor` and `migrate` around `navinhill.config.ts`.

## Overview

`@navin_hill/cli` owns the first-run and lifecycle workflow around `navinhill.config.ts`, the single config file typed by `@navin_hill/contracts`. It creates a complete config from an archetype/mode preset, scaffolds a runnable project from the bundled templates, mutates the 3-state capability lifecycle (`absent | staged | enabled`) while keeping legacy adapter fields in sync, writes Pattern A `profiles/*.ts` files that extend the root config, validates adapter combinations and environment variables, and runs the embedded SQL migrations from `@navin_hill/db` against whichever database adapter the config resolves. It contains no domain logic: tenancy, permissions and behavior live in `@navin_hill/core`, and adapters are optional peer dependencies imported dynamically at migration/server time. Full architecture: [docs/install-flows.md](../../../docs/install-flows.md).

## Install

```sh
pnpm add -D @navin_hill/cli
```

Optional peers, needed only for the database you migrate against: `@navin_hill/db-pglite`, `@navin_hill/db-pg`, `@navin_hill/db-neon`, `@navin_hill/db-memory`.

The published package compiles to ESM + `.d.ts` under `./dist` and ships the `templates/` folder; the `navin` bin points at `./dist/bin.js` and exports resolve to `./dist/*.js`, so it runs on plain Node. In this workspace, development still resolves the TypeScript source under `src/`.

## Usage

```sh
# Scaffold a multi-client Domain Studio with staged capabilities and Pattern A profile
pnpm exec navin init wedding-studio --archetype studio --studio wedding-planner \
  --flavor multi-client --apps mail,messages,kanban-tasks,mission-control \
  --capability billing=staged:stripe@shared --capability mail=staged:console:mock

# Website archetype backed by a real @navin_hill/ui-studio-templates site
pnpm exec navin init site --archetype website --flavor portfolio --template morph

# 3-tier interactive wizard (archetype -> shape -> capability overview)
pnpm exec navin init my-app --interactive

# Capability lifecycle
pnpm exec navin add agents                                  # staged by default (mcp)
pnpm exec navin enable billing --adapter stripe --scope shared
pnpm exec navin stage billing --fallback hidden
pnpm exec navin remove billing --force                      # required when enabled or dependents break
pnpm exec navin add @navin_hill/storage-s3                  # wrapper package / alias resolution

# Profiles (Pattern A: extends ../navinhill.config.ts)
pnpm exec navin profile add north --apps mail,mission-control --theme navin-teal \
  --capability auth=staged:none
pnpm exec navin profile list

# Inspect / refresh / migrate
pnpm exec navin scaffold
pnpm exec navin doctor --profile north
pnpm exec navin migrate --data-dir ./.data/navin --json
```

```ts
import {
  addCapabilityCommand,
  doctorCommand,
  initCommand,
  migrateCommand,
  profileAddCommand,
  runCli,
} from "@navin_hill/cli";

const generated = await initCommand({ cwd: process.cwd(), directory: "my-app", archetype: "studio", dryRun: true });
console.log(generated.files.length, generated.packages);
const added = await addCapabilityCommand({ cwd: process.cwd(), target: "billing", state: "enabled", adapter: "stripe", scope: "shared" });
const result = await doctorCommand({ cwd: process.cwd(), env: process.env });
const exitCode: number = await runCli(["migrate", "--json"], { cwd: process.cwd(), env: process.env });
await migrateCommand({ cwd: process.cwd(), dataDir: "./.data/navin" });
```

## Commands

```sh
navin init [dir] [--archetype apps|website|store|tool|ui-studio|studio] [--flavor <id>]
           [--studio <domain-studio>] [--apps a,b,c] [--template <slug>] [--theme <preset>]
           [--authoring bundled|dev-only|stripped] [--mode browser|local|cloud|static|hybrid]
           [--runtime cloudflare|vercel|netlify|node] [--database neon-http|pg|pglite|memory|none]
           [--auth better-auth|none|oidc] [--mail resend|cloudflare|smtp|console] [--storage s3|local|memory]
           [--capability <port=state[:adapter[:fallback]][@scope]>]... [--scope <port>=shared|per-profile]...
           [--profile <name>] [--config-only] [--interactive] [--force] [--dry-run] [--json]
navin add|enable|stage|remove <capability|package> [--state staged|enabled] [--adapter <id>]
           [--fallback mock|hidden] [--scope shared|per-profile] [--force] [--config <file> | --profile <name>] [--dry-run] [--json]
navin profile add <name> [--theme <preset>] [--apps a,b] [--authoring <mode>] [--capability <port=state[:adapter]>]... [--force] [--dry-run] [--json]
navin profile list [--json]
navin scaffold [--config <file> | --profile <name>] [--json]
navin doctor [--config navinhill.config.ts | --profile <name>] [--json]
navin migrate [--config navinhill.config.ts | --profile <name>] [--data-dir ./.data/navin] [--json]
navin help, navin --version
```

### What gets scaffolded

- `apps`, `store`, `ui-studio` and `studio`: a React "Project Console" (`src/` views: Overview, Capabilities, Runtime, Theme Studio; apps: Mission Control, Kanban, Mail, Storefront, RSVP, Budget, Generic) with semantic theme-token CSS and the curated `@navin_hill/ui-studio-theme` presets. Server modes add `server/app.ts` + `server/node.ts` (Hono + dynamic adapter imports + `/api/project/health` and `/api/project/status`) and scripts `dev`, `dev:api`, `build`, `start`, `doctor`, `migrate`, `typecheck`. `browser`/`static` modes produce a client-only bundle (`dev`, `build`, `preview`). Ports are deterministic in 4400–4459 from the project slug.
- `website`: renders a real `@navin_hill/ui-studio-templates` template (Tailwind v4 bridge, `scripts/prepare.mjs` copying template assets into `public/templates/<slug>`, suggested theme preset) with `dev`, `build`, `preview`, `typecheck`.
- `tool`: headless Hono API / MCP or CLI entrypoint (`scripts`: `dev`, `build`, `start`, `cli`, `migrate`, `doctor`, `typecheck`) with zero UI chrome.

Every scaffold writes `navinhill.config.ts`, `.env.example`, `README.md`, `src/generated.ts` (a typed snapshot of the resolved project: capabilities, adapters, apps, tools, profiles) and `package.json` with published `@navin_hill/*` dependency ranges.

## API

Single entry `.` (no subpaths):

- `init`: `initCommand`, `runInitWizard`, `InitOptions`, `InitResult`.
- Lifecycle & profiles: `parseCapabilitySpec`, `resolveCapabilityTarget`, `addCapabilityCommand`, `enableCapabilityCommand`, `stageCapabilityCommand`, `removeCapabilityCommand`, `profileAddCommand`, `profileListCommand`, `readRootConfigFile`.
- Config: `loadConfig`, `loadCliConfig`, `renderConfigFile`, `writeConfigFile`, `configPathFor`, `configFileFromFlags`, `profileNameFor`, `listProfileFiles`, `packagesForConfig`, `capabilitySummary`, `CONFIG_FILE`, `PROFILES_DIR`.
- Scaffold: `scaffoldProject`, `refreshScaffold`, `scaffoldSnapshotPreview`, `buildSnapshotSource`, `projectPort`, `slugifyName`, `summarizeProfile`, `TEMPLATE_COMPONENTS`.
- Checks: `doctorCommand`, `formatDoctor`, `migrateCommand`.
- Runtime: `runCli`, `parseArgs`, `promptLine`, `CLI_VERSION`; re-exports `defineConfig`, `MODE_PRESETS`, `validateConfig`, `NavinConfig`.

## Notes

- `navinhill.config.ts` is loaded with `jiti` (TypeScript + workspace alias support; `@navin_hill/contracts` is aliased to its source entry, with `fsCache`/`moduleCache` disabled so mutations are read back fresh). A missing file, or a default export without a string `mode`, is an error. Profiles are resolved by merging the base config with the profile override (`extends: "../navinhill.config.ts"`).
- `init` applies archetype defaults onto the mode preset (`applyArchetypeDefaults`): flavors, domain studio + 13 domain apps, horizontal apps, template/theme, authoring mode and the 16-port capability map adapted for the mode. It refuses to overwrite existing files without `--force`; `--config-only` writes config without templates; `--dry-run` skips writing and prints the plan.
- Capability specs: `port[=state[:adapter[:fallback]]][@scope]`. Targets can be a capability port, an adapter package (`@navin_hill/billing-stripe`) or an unambiguous adapter id; ambiguous aliases (for example `stripe`, shared by billing and commerce) are rejected with guidance. `add` defaults to `staged`; `enable` promotes; `stage` keeps the adapter with a `mock`/`hidden` fallback. Removed capabilities keep their chosen adapter for re-enable. `remove` requires `--force` when the capability is `enabled` or when removal leaves dependents invalid.
- `doctor` merges `validateConfig` issues (adapter/mode conflicts, capability dependencies, unknown archetype/flavor/studio/app/template/capability) with capability-aware environment checks: staged capabilities print their active fallback and promotion hint; enabled adapters check their required env keys (`DATABASE_URL`, `BETTER_AUTH_SECRET` with a 32-char strength warning, `APP_URL` in cloud mode, `OIDC_ISSUER`/`OIDC_AUDIENCE`, `RESEND_API_KEY`, SMTP, `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`, `POLAR_ACCESS_TOKEN` + `POLAR_WEBHOOK_SECRET`, `S3_*`, Cloudflare mail, telemetry DSNs, MCP OAuth and billing-webhook warnings). `--profile <name>` runs the same checks against the merged profile config. Returns exit code 1 (CLI) when `ok` is false.
- `migrate` targets: pglite (`--data-dir`, `PGLITE_DATA_DIR`, default `./.data/navin`), memory, neon-http and pg (`DATABASE_URL`) using the resolved `db` `activeAdapter`; `none`/absent returns with zero statements applied. A missing adapter package raises an error with the `pnpm add` hint.
- `scaffold` regenerates `src/generated.ts` and refreshes the rendered project template from the current config/profile.
- Exit codes: `0` success, `1` runtime/validation failure, `2` unknown command.

## Related packages

- `@navin_hill/contracts` - config types, mode presets, capability/archetype/app/domain registries, resolvers, renderers and `validateConfig`.
- `@navin_hill/db` - schema and idempotent migrations executed by `navin migrate`.
- `@navin_hill/core` - domain services for the generated app.
- `@navin_hill/db-pglite` - optional peer adapter for local/browser migrations.
