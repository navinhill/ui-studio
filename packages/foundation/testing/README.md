# @navin_hill/testing

Database adapter contract test suite for `@navin_hill` platform packages.

## Overview

`@navin_hill/testing` exports a `node:test` contract suite that every database adapter runs against its own driver. It verifies the behavior adapters must preserve for `@navin_hill/db` and `@navin_hill/core`: idempotent migrations, authless local owner bootstrap, the organization/invitation/membership/project lifecycle with audit events, and email-bound invitations. All ids, emails and slugs are randomized per run, so the suite is safe against a shared scratch database.

## Install

```sh
pnpm add -D @navin_hill/testing
```

Dependencies: `@navin_hill/contracts`, `@navin_hill/db`, `@navin_hill/core`, `drizzle-orm`. Your test also needs the adapter under test and a runner that supports `node:test` (this workspace uses `node --experimental-strip-types --test src/*.test.ts`). Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
// packages/adapters/db-memory/src/contract.test.ts
import { runDbContractTests } from "@navin_hill/testing";
import { createMemoryDb } from "./index.ts";

runDbContractTests({
  name: "db-memory",
  createDb: async () => createMemoryDb(), // must return { db: SystemsDb; close(): Promise<void> }
});
```

## API

Single entry `.`:

- `runDbContractTests({ name, createDb })` — registers the contract `test(...)` cases on `node:test`. `createDb` is called once per test and must resolve to a fresh `ContractDb`.
- `ContractDb` type — `{ db: SystemsDb; close(): Promise<void> }`.

Registered cases:

1. `${name}: migrations are idempotent` — calls `migrate(db)` twice, then queries `users`.
2. `${name}: authless local owner gets a personal organization and full permissions` — `ensureLocalOwner` produces `org_personal_<id>`, role `owner`, and permissions including `project:create` and `organization:delete`.
3. `${name}: organization, invitation, membership and project lifecycle` — create org, duplicate slug rejection, invite/resolve/accept (idempotent re-accept), role changes, last-owner protections, member removal, and audit actions (`organization.created`, `invitation.created`, `invitation.accepted`, `member.role_updated`, `member.removed`, `project.created`).
4. `${name}: email-bound invitations refuse a different account`.

## Notes

- The suite executes real SQL through your adapter and expects `migrate(db)` to be able to create all tables. Point it at an isolated database or schema.
- `createDb` must return a fresh database handle per call; the suite closes it in a `finally` block.
- Tests use `node:test` and `node:assert/strict`; registering the suite is all this package does, so the adapter's own test script decides how it runs.
- Only the database contract is covered here.

## Related packages

- `@navin_hill/db` — schema and `migrate`.
- `@navin_hill/core` — services exercised by the contract cases.
- `@navin_hill/contracts` — shared types.
- `@navin_hill/db-pglite`, `@navin_hill/db-pg`, `@navin_hill/db-neon`, `@navin_hill/db-memory` — adapters expected to pass the suite.
