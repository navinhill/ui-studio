# @navin_hill/cli

Command-line setup for `@navin_hill` platform apps: `navin init`, `navin doctor` and `navin migrate`.

## Overview

`@navin_hill/cli` owns the first-run workflow around `navinhill.config.ts`, the single config file typed by `@navin_hill/contracts`. It generates a config from a mode preset, validates the config and adapter combination against environment variables, and runs the embedded SQL migrations from `@navin_hill/db` against whichever database adapter the config selects. It contains no domain logic: tenancy, permissions and behavior live in `@navin_hill/core` (organizations above projects, one permission registry for humans, API keys, agents and MCP scopes), and database adapters are optional peer dependencies imported dynamically at migrate time.

## Install

```sh
pnpm add @navin_hill/cli
```

Optional peers, needed only for the database you migrate against: `@navin_hill/db-pglite`, `@navin_hill/db-pg`, `@navin_hill/db-neon`, `@navin_hill/db-memory`.

The published package compiles to ESM + `.d.ts` under `./dist`; the `navin` bin points at `./dist/bin.js` and exports resolve to `./dist/*.js`, so it runs on plain Node. In this workspace, development still resolves the TypeScript source under `src/`.

## Usage

```sh
pnpm exec navin init --mode local --runtime node --database pglite --auth better-auth --mail console --storage local
pnpm exec navin doctor --config navinhill.config.ts
pnpm exec navin migrate --data-dir ./.data/navin --json
```

```ts
import { doctorCommand, initCommand, migrateCommand, runCli } from "@navin_hill/cli";

const generated = initCommand({ cwd: process.cwd(), mode: "local", dryRun: true });
console.log(generated.packages);
const result = await doctorCommand({ cwd: process.cwd(), env: process.env });
const exitCode: number = await runCli(["migrate", "--json"], { cwd: process.cwd(), env: process.env });
await migrateCommand({ cwd: process.cwd(), dataDir: "./.data/navin" });
```

## API

Single entry `.` (no subpaths):

- Commands:
  - `navin init [dir] [--mode browser|local|cloud|static|hybrid] [--runtime cloudflare|vercel|netlify|node] [--database neon-http|pg|pglite|memory|none] [--auth better-auth|none|oidc] [--mail resend|cloudflare|smtp|console] [--storage s3|local|memory] [--force] [--dry-run] [--json]`
  - `navin doctor [--config navinhill.config.ts] [--json]`
  - `navin migrate [--config navinhill.config.ts] [--data-dir ./.data/navin] [--json]`
  - `navin help`, `navin --version`
- Programmatic API: `runCli(argv, io)`, `parseArgs`, `promptLine`, `initCommand`, `doctorCommand`, `formatDoctor`, `migrateCommand`, `loadConfig`, `renderConfigFile`, `configPathFor`, `packagesForConfig`, `CONFIG_FILE`, `CLI_VERSION`; re-exports `defineConfig`, `MODE_PRESETS`, `validateConfig`.

## Notes

- `navinhill.config.ts` is loaded with `jiti` (TypeScript + workspace alias support; `@navin_hill/contracts` is aliased to its source entry). A missing file, or a default export without a string `mode`, is an error.
- `init` clones `MODE_PRESETS` (default mode: `cloud`), applies overrides, runs `validateConfig`, writes `defineConfig({...})`, and lists the adapter/feature packages the config needs. It refuses to overwrite an existing config without `--force`; `--dry-run` skips writing and prints what would be written.
- `doctor` merges `validateConfig` issues with environment checks: `DATABASE_URL` for `neon-http`/`pg`, `BETTER_AUTH_SECRET` (warning under 32 characters), `APP_URL` in cloud mode, `OIDC_ISSUER` + `OIDC_AUDIENCE`, `RESEND_API_KEY`, SMTP (`SMTP_URL` or `SMTP_HOST`), `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`, `POLAR_ACCESS_TOKEN` + `POLAR_WEBHOOK_SECRET`, `S3_ENDPOINT`/`S3_BUCKET`/`S3_ACCESS_KEY_ID`/`S3_SECRET_ACCESS_KEY`, plus Cloudflare mail, MCP OAuth and billing-webhook warnings. It returns exit code 1 (CLI) when `ok` is false.
- `migrate` targets: `pglite` (`--data-dir`, `PGLITE_DATA_DIR`, default `./.data/navin`), `memory`, `neon-http` and `pg` (`DATABASE_URL`); `none` returns with zero statements applied. A missing adapter package raises an error with the `pnpm add` hint.
- Exit codes: `0` success, `1` runtime/validation failure, `2` unknown command.

## Related packages

- `@navin_hill/contracts` — config types, mode presets and `validateConfig`.
- `@navin_hill/db` — schema and idempotent migrations executed by `navin migrate`.
- `@navin_hill/core` — domain services for the generated app.
- `@navin_hill/db-pglite` — optional peer adapter for local/browser migrations.
