# @navin_hill/db

Single Drizzle schema and embedded idempotent SQL migrations for `@navin_hill` platform packages.

## Overview

`@navin_hill/db` is the persistence root shared by `@navin_hill/core` and the database adapters. It defines 37 Drizzle `pgTable` tables covering the Better Auth tables plus the org-above-project domain, and embeds the SQL migrations used by `navin migrate` and the contract tests. Domain rules live in `@navin_hill/core`; drivers (`@navin_hill/db-pglite`, `@navin_hill/db-pg`, `@navin_hill/db-neon`, `@navin_hill/db-memory`, `@navin_hill/db-none`) wrap their Drizzle instance as `SystemsDb` and never import feature packages.

## Install

```sh
pnpm add @navin_hill/db
```

Dependency: `drizzle-orm`. You also need one database adapter to obtain a live `SystemsDb`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { migrate, schema, type SystemsDb } from "@navin_hill/db";
import { eq } from "drizzle-orm";

export async function prepareDb(db: SystemsDb) {
  await migrate(db); // idempotent; safe on every boot
  return db.select().from(schema.projects).where(eq(schema.projects.organizationId, "org_123"));
}
```

## API

Single entry `.`:

- `schema` — namespace object containing every table (`schema.projects`, `schema.members`, ...).
- Named table exports — `users`, `sessions`, `accounts`, `verifications`, `organizations`, `members`, `invitations`, `teams`, `teamMembers`, `organizationRoles`, `projects`, `projectMembers`, `resourceShares`, `tasks`, `auditEvents`, `subscriptions`, `entitlements`, `usageRecords`, `processedWebhooks`, `notifications`, `notificationPreferences`, `notificationOutbox`, `webhookEndpoints`, `agents`, `agentGrants`, `apiKeys`, `agentApprovals`, `agentToolCalls`, `contentEntries`, `products`, `productPrices`, `orders`, `orderItems`, `oauthClients`, `oauthAuthorizationCodes`, `oauthAccessTokens`, `oauthRefreshTokens`, `authSchema`.
- `migrations` — `ReadonlyArray<{ id: string; statements: readonly string[] }>` with `0001_init` and `0002_platform_features`.
- `migrate(db)` — executes every migration statement in order against a `SystemsDb`.
- `SystemsDb` type — driver-agnostic `PgDatabase<any, typeof schema>`, structurally satisfied by node-postgres, Neon HTTP and PGlite Drizzle instances.

## Notes

- Migrations are embedded SQL strings, not generated files. Every statement is written to be idempotent (`CREATE TABLE IF NOT EXISTS`, `CREATE UNIQUE INDEX IF NOT EXISTS`), so `migrate()` can run repeatedly; there is no migration ledger.
- The `@navin_hill/cli` test asserts that running `migrate()` twice on PGlite reports the same statement count and that the expected tables exist afterwards.
- Every tenant row carries `organization_id`, but queries in `@navin_hill/core` still filter by organization explicitly.
- `authSchema` groups the Better Auth-owned tables for adapters that need them. Better Auth tables also carry the platform fields (for example ban fields and platform role on `users`).
- No dependency on `@navin_hill/contracts` or `@navin_hill/core`; dependencies point into this package, not out of it.

## Related packages

- `@navin_hill/contracts` — shared schemas, ports and session types.
- `@navin_hill/core` — domain services over this schema.
- `@navin_hill/testing` — contract suite that runs these migrations on each adapter.
- `@navin_hill/cli` — `navin migrate` executes `migrate(db)`.
