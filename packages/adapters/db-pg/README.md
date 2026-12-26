# @navin_hill/db-pg

node-postgres (`pg`) `SystemsDb` adapter for Node, Vercel, Netlify, self-hosting and Supabase Postgres.

## Overview

Wraps a `pg` connection pool with Drizzle (`drizzle-orm/node-postgres`) over the shared `@navin_hill/db` schema and returns a `PgHandle` (`kind: "pg"`, `db`, `pool`, `migrate()`, `close()`). It is not a `@navin_hill/contracts` port: it produces the `SystemsDb` accepted by `@navin_hill/core` and `@navin_hill/http-hono`. Choose it on any Node-compatible runtime with TCP sockets: local servers, Vercel/Netlify Functions, containers, self-hosted Postgres and Supabase Postgres. For Cloudflare Workers or HTTP-only edges use `@navin_hill/db-neon`.

## Install

```sh
pnpm add @navin_hill/db-pg
```

Depends on `pg` (`^8.23.1`), `drizzle-orm` and `@navin_hill/db`. `pg` opens TCP connections, so the deployment runtime must be Node-compatible. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createPgDb } from "@navin_hill/db-pg";

const handle = createPgDb({
  connectionString: process.env.DATABASE_URL!,
  max: 10, // optional pg Pool size
});

await handle.migrate(); // explicit: createPgDb neither connects nor migrates
// handle.db -> SystemsDb   |   handle.pool -> pg Pool

await handle.close(); // pool.end()
```

## API

| Export | Description |
| --- | --- |
| `createPgDb(options: string \| { connectionString: string; max?: number }): PgHandle` | Builds the `Pool` (forwarding `max` only for the object form), wraps it in Drizzle with the shared `schema`, and returns the handle. Synchronous. |
| `PgHandle` | `{ kind: "pg"; db: SystemsDb; pool: Pool; migrate(): Promise<void>; close(): Promise<void> }`. |

## Notes

- `createPgDb` does not connect, migrate or validate eagerly; `pg.Pool` connects lazily on the first query. Call `await handle.migrate()` at startup; it runs the `@navin_hill/db` migrations through the pool.
- `close()` calls `pool.end()`; once it resolves, the handle's `db` can no longer query.
- A plain connection string leaves `max` undefined (the `pg` default applies); the object form forwards `max` to `new Pool`.
- The package test is gated on `TEST_DATABASE_URL`: without it the contract tests from `@navin_hill/testing` are skipped (`pnpm --filter @navin_hill/db-pg test`).
- The adapter accepts only `connectionString` and `max`; there are no separate TLS or pool options — put driver parameters in the connection string.

## Related packages

- `@navin_hill/db-neon`
- `@navin_hill/db-pglite`
- `@navin_hill/db-memory`
- `@navin_hill/runtime-node`
- `@navin_hill/db-none`
