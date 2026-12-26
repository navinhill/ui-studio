# `@navin_hill/storage-local`

Local storage adapter with a Node filesystem export and a browser IndexedDB subpath.

## Overview

Implements the `StorageAdapter` port from `@navin_hill/contracts` for local/offline environments. The default export (`@navin_hill/storage-local`) is `createLocalStorage`, a Node filesystem-backed adapter for local dev, self-hosting and tests. The `@navin_hill/storage-local/browser` subpath exports `createIndexedDbStorage`, an IndexedDB-backed adapter with no Node.js imports for browser apps. Use `@navin_hill/storage-s3` for cloud object storage and `@navin_hill/storage-memory` for ephemeral in-memory tests.

## Install

```sh
pnpm add @navin_hill/storage-local
```

Depends only on `@navin_hill/contracts`. No environment variables are read. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

Node (default entry):

```ts
import { createLocalStorage } from "@navin_hill/storage-local";

const storage = createLocalStorage({ root: "./.storage", baseUrl: "/files" });

await storage.put("docs/hello.txt", "hello", {
  contentType: "text/plain; charset=utf-8",
  metadata: { author: "james" },
});
const got = await storage.get("docs/hello.txt");
const page = await storage.list({ prefix: "docs/", limit: 50 });
const url = await storage.getSignedUrl?.("docs/hello.txt"); // "/files/docs/hello.txt" (null without baseUrl)
```

Browser (`@navin_hill/storage-local/browser`):

```ts
import { createIndexedDbStorage } from "@navin_hill/storage-local/browser";

const storage = createIndexedDbStorage({ dbName: "my-app-storage", storeName: "objects" });
await storage.put("prefs.json", JSON.stringify({ theme: "dark" }), { contentType: "application/json" });
```

## Options and API

| Export | Entry | Options | `kind` |
| --- | --- | --- | --- |
| `createLocalStorage(options)` | `@navin_hill/storage-local` | `LocalStorageOptions`: `root` (required directory, created on first write), `baseUrl?` | `"local"` |
| `createIndexedDbStorage(options?)` | `@navin_hill/storage-local/browser` | `IndexedDbStorageOptions`: `dbName?` (default `"navin-storage"`), `storeName?` (default `"objects"`) | `"indexeddb"` |
| `normalizeStorageKey(key)` | `@navin_hill/storage-local` | none | returns the normalized posix key |

Both adapters implement `put`, `get`, `head`, `delete`, `list` and a `StorageObject` shape (`key`, `size`, `etag`, `contentType`, `lastModified`, optional `metadata`).

## Notes

- Node key handling: `normalizeStorageKey` converts backslashes to `/` and rejects empty keys, NUL bytes, absolute or drive-prefixed paths, empty / `.` / `..` segments, and the reserved `.navin-meta` prefix. Keys resolving outside `root` are rejected.
- Node persistence: writes go to a temp file then `rename`; metadata (`contentType`, `metadata`, `cacheControl`) lives in a JSON sidecar at `<root>/.navin-meta/<sha256(key)>.json`. `contentType` is taken from `put` options or inferred from the file extension (common web/media types, else `application/octet-stream`). `etag` is the SHA-256 hex digest of the bytes. `cacheControl` is persisted in the sidecar but is not included in `StorageObject` results.
- Node `list` is recursive, skips `.navin-meta`, sorts keys lexicographically, filters by `prefix`, defaults `limit` to 1000 (minimum 1), and paginates with an opaque base64url cursor encoding the last key. `get`/`head` return `null` for missing keys; `delete` is idempotent. A missing root yields `list() -> { objects: [] }`.
- Node `getSignedUrl` only joins `baseUrl` with the encoded key and returns `null` when `baseUrl` is unset; it does not sign, expire, or honour `expiresInSeconds` / `method`.
- Browser adapter: uses IndexedDB (database version 1, object store keyed by `key`), computes the etag with Web Crypto SHA-256, defaults `contentType` to `"application/octet-stream"` (no extension inference), and treats keys as opaque (no path validation). `put` and `get` copy `Uint8Array` bodies.
- Browser `list` loads all keys, filters and sorts in memory, applies the same default limit of 1000 and base64url cursor. `getSignedUrl` is not provided on the browser adapter. Opening the database rejects when `indexedDB` is unavailable.

## Related packages

- `@navin_hill/storage-s3`
- `@navin_hill/storage-memory`
- `@navin_hill/content-files`
- `@navin_hill/runtime-node`
- `@navin_hill/contracts`
