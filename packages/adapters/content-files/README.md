# `@navin_hill/content-files`

Filesystem/MDX+JSON content adapter for static and local modes.

## Overview

Implements the `ContentAdapter` port from `@navin_hill/contracts` as a read-only view over a local content directory, parsing Markdown/MDX frontmatter with `gray-matter` and reading JSON files. Use it for static sites, local authoring and file-driven content; use `@navin_hill/content-db` when content must be written or tenant-scoped. It relies on `node:fs/promises`, so it targets Node runtimes.

## Install

```sh
pnpm add @navin_hill/content-files
```

Depends on `@navin_hill/contracts` and `gray-matter`. No environment variables are read. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createFilesContentAdapter } from "@navin_hill/content-files";

// Layout: content/posts/hello.md, content/posts/fr/bonjour.md, content/pages/about.json
const content = createFilesContentAdapter({
  root: "./content",
  extensions: [".md", ".mdx", ".json"],
});

const post = await content.get("posts", "hello");
const draft = await content.get("posts", "draft-post", { includeDrafts: true });
const french = await content.get("posts", "bonjour", { locale: "fr" });
const published = await content.list({ collection: "posts", status: "published", limit: 10, offset: 0 });
```

## Options and API

`createFilesContentAdapter(options: FilesContentOptions): ContentAdapter`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `root` | `string` | required | Content root directory, resolved to an absolute path. A missing root yields empty results. |
| `extensions` | `string[]` | `[".md", ".mdx", ".json"]` | Extensions to read; normalized to lowercase with a leading dot. |

The returned adapter has `kind: "files"` and implements `get` and `list`. `put` and `remove` are explicitly set to `undefined` in the returned object, so the adapter is read-only at runtime despite those methods being optional on `ContentAdapter`.

- Layout: `<root>/<collection>/<slug>.<ext>` and `<root>/<collection>/<locale>/<slug>.<ext>` (one locale folder level). Entry `id` is `<collection>/<slug>` for locale `en`, otherwise `<collection>/<locale>/<slug>`.
- Markdown/MDX: YAML frontmatter becomes `data` (all keys stay in `data`, including `status`, `locale`, `publishedAt`, `updatedAt`); the remaining text becomes `body`. `status` is `"draft"` only when frontmatter `status === "draft"`, otherwise `"published"`. `locale` is frontmatter `locale`, else the folder locale, else `"en"`. `publishedAt` reads frontmatter `publishedAt ?? date`; `updatedAt` reads frontmatter `updatedAt`, else the file mtime.
- JSON: a plain object becomes `data` with `status: "published"`, `body: null`, `publishedAt: null` and mtime as `updatedAt`. If every key is one of `data`, `body`, `status`, `locale`, `publishedAt`, `updatedAt`, the object is treated as an envelope with those fields instead.
- `get(collection, slug, options?)`: when `locale` is given it tries `<collection>/<locale>/<slug>.<ext>` first and falls back to `<collection>/<slug>.<ext>`; the parsed entry must still report the requested locale. Drafts return `null` unless `includeDrafts: true`. Without `locale`, only `<collection>/<slug>.<ext>` is checked.
- `list(query?)`: recursively walks collections and locale folders, filters by `collection`, `slug`, `locale` and `status` when provided, sorts by collection, slug then locale, then applies `offset` and `limit`.

## Notes

- Read-only: `adapter.put` and `adapter.remove` are `undefined`. Writes require `@navin_hill/content-db`.
- `list()` does not hide drafts on its own: omitting `status` returns both `draft` and `published` entries. Pass `status: "published"` for published-only listing. `get()` hides drafts by default.
- Collection, slug and locale segments are validated: they must be non-empty and must not contain NUL, `/` or `\`, be `.` or `..`, or start with `.`. Paths are additionally resolved and checked against the root. Hidden files (leading dot) are skipped, and directories below a locale folder are not traversed.
- Invalid JSON in a `.json` file throws with the file path; missing collections or files return `[]` / `null`. Only regular files with configured extensions are read.
- Envelope detection is purely key-based: a raw JSON content object whose keys all happen to be envelope keys is interpreted as an envelope.
- `scope` is ignored by this adapter (single-tenant filesystem content).

## Related packages

- `@navin_hill/content-db`
- `@navin_hill/content`
- `@navin_hill/contracts`
- `@navin_hill/storage-local`
