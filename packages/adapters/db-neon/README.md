# @navin_hill/db-neon

Neon serverless HTTP `SystemsDb` adapter for Cloudflare Workers and edge runtimes.

## Overview

Uses `@neondatabase/serverless`'s `neon()` HTTP client with `drizzle-orm/neon-http` over the shared `@navin_hill/db` schema and returns a `NeonHandle` (`kind: "neon"`, `db`, `migrate()`, `close()`). It is not a `@navin_hill/contracts` port: it produces the `SystemsDb` accepted by `@navin_hill/core` and `@navin_hill/http-hono`. Because queries travel over HTTP instead of TCP sockets, it works on Cloudflare Workers and other fetch-based edge runtimes where `pg` cannot run. Choose it for Neon Postgres on Workers/edge; use `@navin_hill/db-pg` for Node Postgres/Supabase and `@navin_hill/db-pglite` for in-process local/browser Postgres.

## Install

```sh
pnpm add @navin_hill/db-neon
```

Depends on `@neondatabase/serverless`, `drizzle-orm` and `@navin_hill/db`. Requires a Neon Postgres connection string. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createNeonDb } from "@navin_hill/db-neon";

const handle = createNeonDb(process.env.DATABASE_URL!); // in a Worker, pass env.DATABASE_URL instead
await handle.migrate(); // explicit: not run by createNeonDb

// handle.db is a SystemsDb backed by the Neon HTTP driver
await handle.close(); // no-op: the HTTP driver holds no socket or pool
```

## API

| Export | Description |
| --- | --- |
| `createNeonDb(connectionString: string): NeonHandle` | Creates `neon(connectionString)`, wraps it with `drizzle(client, { schema })`, and returns the handle. |
| `NeonHandle` | `{ kind: "neon"; db: SystemsDb; migrate(): Promise<void>; close(): Promise<void> }`. |

## Notes

- The connection string is the only input; there is no pool `max` option. Queries are stateless HTTP requests, so there is no client-side pool to configure or keep open.
- `migrate()` is not automatic. Run it from a deploy step or guarded startup path rather than on every request.
- `close()` resolves without doing anything because there is no socket or pool to release.
- The contract test file in `src/index.test.ts` is gated on `TEST_NEON_DATABASE_URL` and runs the `@navin_hill/testing` database suite via `pnpm --filter @navin_hill/db-neon test` (it skips cleanly when the variable is unset; verified live against Neon, 4/4 passed).
- On Workers, construct the handle per request or cache it per isolate; either way it holds no connection state.

## Related packages

- `@navin_hill/db-pg`
- `@navin_hill/db-pglite`
- `@navin_hill/db-memory`
- `@navin_hill/db-none`
- `@navin_hill/runtime-cloudflare`
