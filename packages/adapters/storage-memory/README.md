# `@navin_hill/storage-memory`

In-memory storage adapter for tests and ephemeral browser apps.

## Overview

Implements the `StorageAdapter` port from `@navin_hill/contracts` over a `Map`, with binary-safe buffering and no persistence or network access. Use it in unit tests, local prototypes and ephemeral browser sessions; use `@navin_hill/storage-local` for filesystem or IndexedDB persistence and `@navin_hill/storage-s3` for cloud object storage. It relies only on `TextEncoder`/`TextDecoder`, `btoa`/`atob` and Web Crypto, so it runs in Node 20+, browsers and workers.

## Install

```sh
pnpm add @navin_hill/storage-memory
```

Depends only on `@navin_hill/contracts`. No environment variables are read. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createMemoryStorage } from "@navin_hill/storage-memory";

const storage = createMemoryStorage();

await storage.put("docs/hello.txt", "hello", {
  contentType: "text/plain; charset=utf-8",
  metadata: { author: "james" },
});

const got = await storage.get("docs/hello.txt");
const head = await storage.head("docs/hello.txt");
const { objects, nextCursor } = await storage.list({ prefix: "docs/", limit: 100 });
await storage.delete("docs/hello.txt");
```

## API

| Export | Description |
| --- | --- |
| `createMemoryStorage()` | Returns a `StorageAdapter` with `kind: "memory"`. Takes no arguments. |
| `sha256Hex(bytes: Uint8Array): Promise<string>` | Web Crypto SHA-256 hex digest; also used internally for `etag` values. |

The adapter implements `put`, `get`, `head`, `delete` and `list`. `getSignedUrl` is not defined (it is optional on `StorageAdapter`).

## Notes

- Keys are accepted as-is with no normalization or validation; any string works as a `Map` key.
- Input bodies (`string` is UTF-8 encoded, `Uint8Array` is copied) and returned bodies are copied, so mutating caller buffers after `put` or after `get` does not affect stored data.
- `etag` is the SHA-256 hex digest of the bytes (Web Crypto); `lastModified` is `new Date().toISOString()` at write time; `contentType` defaults to `"application/octet-stream"`; `metadata` is copied on write and read. `cacheControl` is accepted and stored but is not included in `StorageObject` results.
- `put` overwrites existing keys and replaces the record, so omitted `metadata`/`cacheControl` are not carried over from the previous value.
- `get` and `head` return `null` for missing keys; `delete` is idempotent.
- `list` filters by `prefix`, sorts keys lexicographically, defaults `limit` to 1000 (minimum 1), and paginates with an opaque base64url cursor encoding the last returned key. `nextCursor` is only present when more keys remain.
- All data lives only for the lifetime of the adapter instance; there is no persistence across reloads or processes.

## Related packages

- `@navin_hill/storage-local`
- `@navin_hill/storage-s3`
- `@navin_hill/testing`
- `@navin_hill/contracts`
