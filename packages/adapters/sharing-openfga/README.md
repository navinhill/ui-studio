# `@navin_hill/sharing-openfga`

OpenFGA relationship-based authorization adapter behind the `SharingAdapter` port.

## Overview

Implements the `SharingAdapter` port from `@navin_hill/contracts` against the OpenFGA HTTP API: `write`, `remove`, `check` and `list` translate platform share tuples (`viewer` / `editor` / `admin`) into OpenFGA relation tuples. Choose it when authorization is modelled as an OpenFGA relationship graph; the default host implementation uses database tables. The adapter uses `fetch` only.

## Install

```sh
pnpm add @navin_hill/sharing-openfga
```

Depends only on `@navin_hill/contracts`. No environment variables are read; pass the API URL, store id and optional token in options. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createOpenFgaSharingAdapter } from "@navin_hill/sharing-openfga";

const sharing = createOpenFgaSharingAdapter({
  apiUrl: "https://api.fga.example",
  storeId: "01HSTORE...",
  authorizationModelId: "01HMODEL...",
  apiToken: "fga_...",
  typeMap: {
    project: { resourceType: "document" },
    user: { subjectType: "employee" },
    team: { subjectType: "group" },
  },
});

const tuple = { organizationId: "org_1", resourceType: "project", resourceId: "proj_9", subjectType: "user" as const, subjectId: "user_7" };

await sharing.write({ ...tuple, level: "editor" });
const allowed = await sharing.check(tuple, "viewer");
const shares = await sharing.list("org_1", "project", "proj_9");
await sharing.remove(tuple);
```

## Options and API

`createOpenFgaSharingAdapter(options: OpenFgaSharingOptions): OpenFgaSharingAdapter`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `apiUrl` | `string` | required | OpenFGA API base; requests go to `${apiUrl}/stores/${encodeURIComponent(storeId)}/...`. |
| `storeId` | `string` | required | OpenFGA store id. |
| `authorizationModelId` | `string` | none | Sent as `authorization_model_id` on `/check` when set. |
| `apiToken` | `string` | none | Sent as `Authorization: Bearer` when set. |
| `fetch` | `OpenFgaFetch` | `globalThis.fetch` | Custom fetch (tests, proxies). |
| `typeMap` | `Record<string, OpenFgaTypeMapping>` | identity | Platform type to OpenFGA type translation: `{ resourceType?, subjectType? }` per platform type. |

Exports: `createOpenFgaSharingAdapter`, `levelToRelation(level)`, `relationToLevel(relation)` (maps `viewer` / `editor` / `admin`, `owner` -> `admin`, unknown -> `null`), and types `OpenFgaFetch`, `ShareLevel`, `ShareSubjectType`, `OpenFgaTypeMapping`, `OpenFgaSharingOptions`, `OpenFgaSharingAdapter`. The adapter has `kind: "openfga"`.

## Notes

- `write` posts `writes.tuple_keys` with one tuple to `/write`: `user: "<subjectType>:<subjectId>"`, `relation: <level>`, `object: "<resourceType>:<resourceId>"` (after `typeMap` translation).
- `remove` receives no level and OpenFGA rejects a `/write` that deletes a tuple which does not exist, so it first reads the subject/object tuples (`/read` with `tuple_key: { object, user }`, following `continuation_token`) and deletes only the writable relations (`viewer`, `editor`, `admin`) that actually exist, one `/write` per relation. If a tuple disappears between the read and the delete, that specific OpenFGA error (`cannot delete a tuple which does not exist`) is treated as success, so `remove` is idempotent. Verified live against OpenFGA v1.23.1.
- `check` posts to `/check` with `relation = minimumLevel` and returns `allowed === true`. The OpenFGA authorization model must encode the hierarchy (admin implies editor implies viewer) for "at least this level" to hold.
- `list` posts to `/read` with `tuple_key: { object }` and follows `continuation_token` (stopping on a missing or repeated token, capped at 1000 pages). It keeps direct `user`, `team` and `org` subjects, skips userset subjects containing `#`, unknown relations and other objects, and reverses `typeMap` (`owner` reads as `admin`).
- `organizationId` is not stored in OpenFGA: `list` echoes the `organizationId` argument onto every returned tuple, while `write`, `remove` and `check` ignore it. The host must scope resource ids (or use contextual tuples) per tenant.
- `authorization_model_id` is only sent on `/check`; `/write` and `/read` do not include it.
- Non-2xx responses throw `Error("OpenFGA request failed (<status>): <message>")`, preferring JSON `message`, then `code`, then the raw body or status text. Network failures throw `Error("OpenFGA request failed: ...")` with the original error as `cause`.

## Related packages

- `@navin_hill/access`
- `@navin_hill/projects`
- `@navin_hill/auth-better-auth`
- `@navin_hill/contracts`
