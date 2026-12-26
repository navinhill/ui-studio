# `@navin_hill/content-db`

Postgres/Drizzle content adapter for cloud mode backed by the `content_entries` table.

## Overview

Implements the `ContentAdapter` port from `@navin_hill/contracts` on top of the `contentEntries` Drizzle table exported by `@navin_hill/db`. Use it for writable, dynamic or tenant-scoped content in cloud deployments (Postgres, or PGlite via `@navin_hill/db-pglite`); use `@navin_hill/content-files` for read-only file-based content in static or local modes. Every operation runs against the `SystemsDb` instance you pass in.

## Install

```sh
pnpm add @navin_hill/content-db
```

Depends on `@navin_hill/contracts`, `@navin_hill/db`, `@navin_hill/core` and `drizzle-orm`. The `content_entries` table must exist (apply `@navin_hill/db` migrations, e.g. through `@navin_hill/db-pglite` or your Postgres setup). No environment variables are read. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createDbContentAdapter } from "@navin_hill/content-db";

const content = createDbContentAdapter(db, { defaultScope: "global" });

const saved = await content.put?.({
  collection: "posts",
  slug: "hello",
  locale: "en",
  status: "published",
  data: { title: "Hello" },
  body: "# Hello",
  publishedAt: new Date().toISOString(),
});

const entry = await content.get("posts", "hello");
const draft = await content.get("posts", "hello", { includeDrafts: true });
const page = await content.list({ collection: "posts", status: "published", limit: 20, offset: 0 });
const tenant = await content.get("posts", "hello", { scope: "org:org_1" });

await content.remove?.("posts", "hello", { locale: "en" });
```

## Options and API

`createDbContentAdapter(db: SystemsDb, options?: DbContentAdapterOptions): ContentAdapter`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultScope` | `string` | `"global"` | Scope used by `get`, `list`, `put` and `remove` when a call does not pass an explicit `scope`. |

`DbContentAdapterOptions` is the only exported type; the returned adapter has `kind: "db"` and implements `get`, `list`, `put` and `remove`.

- `get(collection, slug, options?)`: exact match on `scope`, `collection`, `slug`, `locale` (default `"en"`). Drafts return `null` unless `includeDrafts: true`.
- `list(query?)`: filters by `scope` (or `defaultScope`), `collection`, `slug` and `locale`; `status` defaults to `"published"` when omitted. Ordered by `updatedAt` descending, then `id` descending. `limit` and `offset` are clamped to non-negative integers.
- `put(input)`: upserts on the unique key `(scope, collection, slug, locale)`. On insert, omitted fields default to `locale: "en"`, `status: "draft"`, `data: {}`, `body: null`, `publishedAt: null` (or `now` when inserting as `published`).
- `remove(collection, slug, options?)`: deletes the row for the resolved `scope` and `locale`; removing a missing entry is a no-op.

## Notes

- `scope` is an opaque tenant key stored verbatim in `content_entries.scope`. `get`, `list` and `remove` only see the resolved scope, so the same collection/slug/locale can exist independently per scope.
- Scopes shaped `org:<id>` populate the `organization_id` column with `<id>` (other scopes store `NULL`). That column references `organizations(id) ON DELETE CASCADE` in the schema, so an org-scoped `put` requires the organization row to exist in Postgres and deleting the organization removes its content rows.
- Upserts keep the existing `id` and `createdAt` and replace `data` and `updatedAt`. Optional fields are partial on update: an omitted `status`, `body` or `publishedAt` keeps the stored value (pass `null` explicitly to clear `body` / `publishedAt`); publishing a draft without `publishedAt` stamps `now`.
- `data` is serialized as JSON and parsed back; invalid JSON in the column reads as `{}`. Any stored status other than `"draft"` is mapped to `"published"` on read.
- There is no locale fallback: `get("posts", "hello")` with the default locale does not return a `fr` row.
- `put` and `remove` are optional on the `ContentAdapter` interface, so call them with `adapter.put?.(...)` or narrow the adapter first; they are present at runtime.

## Related packages

- `@navin_hill/content-files`
- `@navin_hill/content`
- `@navin_hill/db`
- `@navin_hill/db-pglite`
- `@navin_hill/contracts`
