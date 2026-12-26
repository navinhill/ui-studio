# @navin_hill/auth-none

Authless `AuthAdapter`: every request resolves to one synthetic local owner.

## Overview

Implements the `AuthAdapter` port from `@navin_hill/contracts` with `kind: "none"`. Every request is treated as a single local owner (id `local_owner` by default); the owner row and a synthetic personal organization are created on first use, and requests can select another organization with the `x-active-org-id` header. There are no credentials, cookies, login routes or `handler`. Choose it for local development, demos, browser/static mode and single-user tools where the full organization/project/permission code paths should run without an auth provider.

## Install

```sh
pnpm add @navin_hill/auth-none
```

Depends on `@navin_hill/contracts`, `@navin_hill/core` and `@navin_hill/db`. Needs a migrated `SystemsDb` (for example from `@navin_hill/db-memory` or `@navin_hill/db-pglite`; not `@navin_hill/db-none`). Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createNoneAuth } from "@navin_hill/auth-none";

const auth = createNoneAuth({
  db, // migrated SystemsDb
  user: {
    name: "Demo Owner",
    platformRole: "admin", // opt-in for Admin UI demos; defaults to "user"
  },
});

const session = await auth.getSession(request);
// session.authMethod === "none"; session.user.id === "local_owner" (unless user.id is set)
```

## Options (`NoneAuthOptions`)

| Option | Type | Description |
| --- | --- | --- |
| `db` | `SystemsDb` | Required. Seeds the local owner and loads sessions from this database. |
| `user.id` | `string` | Owner user id; defaults to `LOCAL_OWNER_ID` (`"local_owner"`). |
| `user.email` | `string` | Defaults to `"owner@local.test"`. |
| `user.name` | `string` | Defaults to `"Local Owner"`. |
| `user.platformRole` | `"user" \| "admin" \| "super_admin"` | Written to the user row on first seed; defaults to the schema default `"user"`. |

## API

`createNoneAuth(options: NoneAuthOptions): AuthAdapter` returns `{ kind: "none", getSession, activateOrganization }`. `handler` is absent, so `@navin_hill/http-hono` does not mount `/api/auth/*`.

## Notes

- Demo/local semantics only: any caller receives the local owner's session and permissions. Do not expose it to untrusted clients.
- The first `getSession` call runs `ensureLocalOwner(db, user)` once per adapter instance (creating the user row if missing and applying `platformRole` when supplied). The personal organization is created on first session load.
- Every call reloads the session with `loadSessionForUser(db, userId, { authMethod: "none" })`, so bans, role changes and platform-role changes take effect immediately without recreating the adapter.
- Organization switching is stateless and header-based: a request carrying `x-active-org-id: <orgId>` gets that organization active when the owner is a member of it; otherwise the personal (or first) organization is selected. `activateOrganization` is a no-op, so after `POST /api/orgs/:orgId/activate` the client must keep sending the header.
- The owner id is fixed unless `user.id` is set, so requests share one user and personal organization. Use distinct ids or separate databases to isolate fixtures.
- The package has no test file of its own; it is exercised by `@navin_hill/http-hono`'s authless stack test and `@navin_hill/core` tests.

## Related packages

- `@navin_hill/auth-better-auth`
- `@navin_hill/auth-oidc`
- `@navin_hill/http-hono`
- `@navin_hill/db-memory`
- `@navin_hill/db-pglite`
