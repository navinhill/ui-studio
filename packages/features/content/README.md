# @navin_hill/content

Pure content feature: typed collections, a content service over a pluggable adapter, and SEO/feed helpers.

## Overview

`@navin_hill/content` is a pure TypeScript package: it has no React/DOM entry and performs no I/O of its own. It re-exports the content and SEO helpers from `@navin_hill/core` and the `ContentAdapter` contract from `@navin_hill/contracts`. Storage is delegated to an adapter: `@navin_hill/content-files` serves static/local files and `@navin_hill/content-db` stores entries in Postgres. Collection schemas are validated with Zod, and the helpers cover sitemap, robots, RSS, JSON-LD and meta tags for statically rendered pages.

## Install

```sh
pnpm add @navin_hill/content
```

Dependencies: `@navin_hill/contracts`, `@navin_hill/core`, `@navin_hill/db`, `zod`. You also need a `ContentAdapter` implementation to read or write entries. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import {
  buildSitemap,
  contentSitemapEntries,
  createContentService,
  defineCollection,
  renderMetaTags,
} from "@navin_hill/content";
import { z } from "zod";

const posts = defineCollection({
  name: "posts",
  routePrefix: "/blog",
  seo: { titleField: "title", descriptionField: "description" },
  schema: z.object({ title: z.string(), description: z.string().optional() }),
});

const content = createContentService(adapter, [posts], { scope: "global" });
const entries = await content.list<{ title: string }>("posts");
const post = await content.get<{ title: string }>("posts", "hello-world");
const entriesForSitemap = contentSitemapEntries("https://example.test", await content.list("posts"), [posts]);

export const sitemap = () => buildSitemap(entriesForSitemap);
export const meta = renderMetaTags({ title: post?.data.title ?? "Blog", description: post?.data.description });
```

## API

Single entry `.` (no React or email subpaths):

- `defineCollection(definition)`, `createContentService(adapter, collections?, { scope? })` — the service returns `list(collection, query?)`, `get(collection, slug, { locale?, includeDrafts? })`, `upsert(input)`, `remove(collection, slug, { locale? })` and `related(collection, slug, limit?)`.
- SEO helpers — `buildSitemap(entries)`, `buildRobots({ sitemapUrl?, userAgent?, allow?, disallow? })`, `buildRss({ title, description, siteUrl, feedUrl?, language?, items })`, `buildJsonLd(type, data)`, `renderMetaTags(input)`, `contentSitemapEntries(baseUrl, entries, collections)`, `escapeXml(value)`, `absoluteUrl(baseUrl, pathOrUrl)`.
- Types — `CollectionDefinition`, `ContentCollections`, `SitemapEntry`, `RssItem`, `PageMetadataInput`, `ContentAdapter`, `ContentEntry`, `ContentQuery`, `ContentStatus`, `ContentUpsertInput`.

## Notes

- Pure package: `sideEffects: false`, no React peer and no UI entry, so it is safe in static/edge builds.
- `createContentService` enforces each collection's Zod schema on read and write; `list` returns only published entries unless `query.status` is set, and `get` hides drafts unless `includeDrafts` is true. `upsert` / `remove` throw a validation error when the adapter is read-only (does not implement `put` / `remove`).
- `scope` (`"global"` or `"org:<id>"`, as used by the DB adapter) is passed through to the adapter and can be overridden per query/input.
- `buildJsonLd` escapes `<` to avoid script-tag breakout; XML output (sitemap, RSS, meta tags) is escaped through `escapeXml`. Collection names must match `^[a-z0-9][a-z0-9_-]*$`.

## Related packages

- `@navin_hill/contracts` — `ContentAdapter` and content types.
- `@navin_hill/core` — content service and SEO helper implementations.
- `@navin_hill/content-files`, `@navin_hill/content-db` — file and database adapters.
- `@navin_hill/access` — `content:read`, `content:create`, `content:update`, `content:delete`, `content:publish`.
