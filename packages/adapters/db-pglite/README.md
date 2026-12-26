# @navin_hill/db-pglite

PGlite `SystemsDb` adapter: in-memory, local filesystem or browser IndexedDB (`idb://`) Postgres.

## Overview

Runs real Postgres in-process through `@electric-sql/pglite` and exposes it as a Drizzle `SystemsDb` over the shared `@navin_hill/db` schema. It is not a `@navin_hill/contracts` port: it returns a `PgliteHandle` carrying the `SystemsDb`, the raw PGlite `client`, a `sync()` flush and `close()`. Choose it for local development servers (filesystem directory), browser-only mode (IndexedDB via `idb://<name>`), and tests (`memory://`). PGlite is an embedded, single-process database, so it is not a shared production server.

## Install

```sh
pnpm add @navin_hill/db-pglite
```

Depends on `@electric-sql/pglite`, `drizzle-orm` and `@navin_hill/db`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createPgliteDb } from "@navin_hill/db-pglite";

const handle = await createPgliteDb({
  dataDir: "idb://studio", // browser IndexedDB; "./.data/pg" in Node; "memory://" is the default
  migrate: true, // default: run @navin_hill/db migrations on create
});

// ...use handle.db (a migrated SystemsDb)...

await handle.sync(); // flush pending writes to IndexedDB / filesystem
await handle.close();
```

## Options (`PgliteDbOptions`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `dataDir` | `string` | `"memory://"` | PGlite data directory: `"memory://"`, a filesystem path (local/Node), or `"idb://<name>"` for in-browser IndexedDB persistence. |
| `migrate` | `boolean` | `true` | Run the shared migrations on create (they are idempotent). Set `false` only if you run migrations yourself. |

## API

| Export | Description |
| --- | --- |
| `createPgliteDb(options = {}): Promise<PgliteHandle>` | Creates `new PGlite(dataDir)`, awaits `waitReady`, wraps it with `drizzle(client, { schema })`, then migrates unless `migrate === false`. |
| `PgliteHandle` | `{ kind: "pglite"; db: SystemsDb; client: PGlite; sync(): Promise<void>; close(): Promise<void> }`. |
| `PgliteDbOptions` | The options interface above. |

## Notes

- **`idb://` persistence needs `sync()`**: `sync()` calls `client.syncToFs()` to flush pending writes to the backing store (IndexedDB for `idb://<name>`, or the filesystem directory). `close()` only closes the client and does not call `sync()`, so call `await handle.sync()` after writes that must survive a reload or restart.
- `idb://<name>` requires IndexedDB and therefore a browser context; in Node use a filesystem path or `"memory://"`.
- `"memory://"` is ephemeral. `@navin_hill/db-memory` wraps this mode with a smaller handle (`db` and `close()`) and always runs migrations.
- `db` is typed as `SystemsDb`, so core services and `@navin_hill/http-hono` accept it unchanged. `client` is exposed for PGlite-specific operations.
- `createPgliteDb` is async: it waits for PGlite readiness and, by default, runs migrations. The package test runs the `@navin_hill/testing` database contract suite against `memory://`.

## Related packages

- `@navin_hill/db-memory`
- `@navin_hill/db-pg`
- `@navin_hill/db-neon`
- `@navin_hill/db-none`
