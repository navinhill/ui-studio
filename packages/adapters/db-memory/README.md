# @navin_hill/db-memory

In-memory Postgres (`PGlite memory://`) database handle for tests, demos and browser mode.

## Overview

A thin wrapper over `@navin_hill/db-pglite`'s `createPgliteDb` with `dataDir: "memory://"` and `migrate: true`. It produces a migrated `SystemsDb` from `@navin_hill/db` backed by an in-process Postgres (PGlite) that lives only for the lifetime of the handle. Choose it for unit/integration tests, ephemeral demos, and browser mode where persistence is not needed. It implements no `@navin_hill/contracts` port; callers consume `handle.db` as a `SystemsDb`.

## Install

```sh
pnpm add @navin_hill/db-memory
```

Depends on `@navin_hill/db`, `@navin_hill/db-pglite` and `drizzle-orm` (PGlite itself comes through `@navin_hill/db-pglite`). Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { users } from "@navin_hill/db";
import { createMemoryDb } from "@navin_hill/db-memory";

const handle = await createMemoryDb(); // PGlite memory:// + migrations
try {
  const rows = await handle.db.select().from(users);
  // use handle.db as a SystemsDb anywhere a database is required
} finally {
  await handle.close(); // discards the in-memory database
}
```

## API

| Export | Description |
| --- | --- |
| `createMemoryDb(): Promise<MemoryHandle>` | Creates PGlite `memory://` via `createPgliteDb({ dataDir: "memory://", migrate: true })`. |
| `MemoryHandle` | `{ kind: "memory"; db: SystemsDb; close(): Promise<void> }`. |

## Notes

- Every call returns an isolated database; data is discarded on `close()` and nothing is persisted. There is intentionally no `sync()` because there is no backing store.
- Migrations from `@navin_hill/db` run automatically on create (they are idempotent), so `handle.db` is ready to query.
- The handle exposes only `db` and `close()`. Use `@navin_hill/db-pglite` directly when you need the raw `client`, `sync()`, or a custom `dataDir` (`idb://<name>` or a filesystem path).
- The package test runs the shared database contract suite from `@navin_hill/testing` against this handle (`pnpm --filter @navin_hill/db-memory test`).
- Create one handle per test or request stack; it is not meant to be shared across processes.

## Related packages

- `@navin_hill/db-pglite`
- `@navin_hill/db-none`
- `@navin_hill/db-pg`
- `@navin_hill/db-neon`
- `@navin_hill/auth-none`
