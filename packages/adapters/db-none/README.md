# @navin_hill/db-none

Static-mode database placeholder: an explicit "no database" marker whose every query throws.

## Overview

Not a `@navin_hill/contracts` port; it supplies a stand-in that satisfies the `SystemsDb` type from `@navin_hill/db` (the shared Drizzle schema type) without connecting to any database. Every property read, call and construct throws `NONE_DB_MESSAGE`, so accidental queries fail loudly instead of silently returning empty results. Choose it for static deployments or static/browser builds where the same code paths run without a database, and guard database-backed features with `isNoneDb(value)` or `handle.kind === "none"`.

## Install

```sh
pnpm add @navin_hill/db-none
```

Depends on `@navin_hill/contracts`, `@navin_hill/db` and `drizzle-orm`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createNoneHandle, isNoneDb, NONE_DB_KIND } from "@navin_hill/db-none";

const handle = createNoneHandle();
handle.kind; // "none" (NONE_DB_KIND)
isNoneDb(handle.db); // true

try {
  await handle.migrate(); // rejects: "Database is not available in static mode"
} catch (error) {
  // static mode: skip database features
}

await handle.close(); // no-op
// Any query throws: handle.db.select() -> Error(NONE_DB_MESSAGE)
```

## API

| Export | Description |
| --- | --- |
| `NONE_DB_KIND` | The string literal `"none"`. |
| `NONE_DB_MESSAGE` | `"Database is not available in static mode"`. |
| `createNoneDb(): SystemsDb` | Proxy that throws on every property read (except the marker and `Symbol.toStringTag`, which returns `"NoneDb"`), apply and construct. |
| `isNoneDb(value: unknown): boolean` | Detects the placeholder via `Symbol.for("@navin_hill/db-none/marker")`; returns `false` for other values and never throws. |
| `createNoneHandle(): NoneHandle` | `{ kind: "none", db, migrate(), close() }`: marker db, failing `migrate`, no-op `close`. |
| `NoneHandle` | Interface with `kind`, `db`, `migrate(): Promise<void>`, `close(): Promise<void>`. |

## Notes

- The marker is registered with `Symbol.for("@navin_hill/db-none/marker")`, so `isNoneDb` recognises the placeholder even across duplicated module instances; its `try/catch` keeps it safe on proxies that throw.
- Because every property read throws, do not `await` the placeholder or hand it to generic serializers: probes such as a `then` lookup throw too. `isNoneDb` only reads the marker symbol.
- `createNoneHandle()` exists so setup and shutdown code can be written uniformly: `migrate()` rejects with `NONE_DB_MESSAGE`, and `close()` resolves without doing anything.
- Use `isNoneDb(value)` (or `handle.kind === NONE_DB_KIND`) to gate database-backed features in static builds; pair it with `@navin_hill/content-files` for read-only public content.

## Related packages

- `@navin_hill/db-pglite`
- `@navin_hill/db-memory`
- `@navin_hill/auth-none`
- `@navin_hill/http-hono`
