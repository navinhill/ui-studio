# `@navin_hill/storage-s3`

S3-compatible storage adapter for AWS S3, Cloudflare R2 and MinIO, signed with SigV4 through `aws4fetch`.

## Overview

Implements the `StorageAdapter` port from `@navin_hill/contracts` against any S3-compatible endpoint. Requests are signed with AWS Signature Version 4 using `aws4fetch` (`AwsClient` for normal operations, `AwsV4Signer` for presigned URLs), and only `fetch`/Web Crypto are used, so it runs on Node, Cloudflare Workers and edge runtimes. Choose it for cloud object storage; use `@navin_hill/storage-local` for filesystem/IndexedDB and `@navin_hill/storage-memory` for tests.

## Install

```sh
pnpm add @navin_hill/storage-s3
```

Depends on `@navin_hill/contracts` and `aws4fetch` (`^1.0.20`). No environment variables are read; pass credentials in options. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createS3Storage } from "@navin_hill/storage-s3";

const storage = createS3Storage({
  endpoint: "https://<account-id>.r2.cloudflarestorage.com",
  bucket: "uploads",
  region: "auto",
  accessKeyId: "...",
  secretAccessKey: "...",
  publicBaseUrl: "https://cdn.example.com",
});

await storage.put("docs/hello.txt", "hello", {
  contentType: "text/plain",
  cacheControl: "public, max-age=3600",
  metadata: { author: "james" },
});

const got = await storage.get("docs/hello.txt");
const signed = await storage.getSignedUrl?.("docs/hello.txt", { expiresInSeconds: 900 });
const publicUrl = storage.getPublicUrl("docs/hello.txt"); // "https://cdn.example.com/docs/hello.txt" or null
```

## Options and API

`createS3Storage(options: S3StorageOptions): StorageAdapter & { getPublicUrl(key: string): string | null }`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `endpoint` | `string` | required | S3-compatible endpoint, e.g. `https://s3.us-east-1.amazonaws.com` or `https://<account>.r2.cloudflarestorage.com`. |
| `bucket` | `string` | required | Bucket name. |
| `accessKeyId` | `string` | required | Access key id for SigV4. |
| `secretAccessKey` | `string` | required | Secret access key for SigV4. |
| `region` | `string` | `"auto"` | Signing region (`"auto"` works for Cloudflare R2 and most compatible stores; set e.g. `"us-east-1"` for AWS S3). |
| `sessionToken` | `string` | none | Optional STS session token, signed into requests. |
| `forcePathStyle` | `boolean` | `true` | `true` uses `endpoint/bucket/key`; `false` uses `<bucket>.<host>/key`. |
| `fetch` | `S3Fetch` | `globalThis.fetch` | Custom fetch (tests, proxies). |
| `publicBaseUrl` | `string` | none | Public CDN/base URL used by `getPublicUrl`. |

Exports: `createS3Storage`, and types `S3StorageOptions`, `S3Fetch`. The adapter has `kind: "s3"` and implements `put`, `get`, `head`, `delete`, `list` and `getSignedUrl`. `getPublicUrl` is attached to the returned object and is not part of the `StorageAdapter` interface.

## Notes

- URL building: keys are percent-encoded per path segment (slashes kept). With `forcePathStyle: true` the bucket is appended to the endpoint path; with `false` it becomes a hostname prefix. Path-style is the default and suits MinIO and R2; switch to virtual-host style for AWS S3 buckets that require it.
- `put` sends `content-type` (default `application/octet-stream`), optional `cache-control`, and each metadata entry as `x-amz-meta-<lowercased name>`. It returns `etag` with quotes stripped, `size`, `contentType`, `lastModified` (current time) and `metadata` with the original keys.
- `get` returns `null` on 404; otherwise body bytes, `size` from `content-length` (or body length), `etag`, `contentType`, raw `last-modified` header, and lowercased `x-amz-meta-*` metadata. `head` returns `null` on 404 and reports `size: 0` when no `content-length` is present. Neither surfaces `cacheControl`.
- `delete` resolves on 2xx and 404, and throws on other statuses.
- `list` uses ListObjectsV2 (`list-type=2`, `prefix` when provided, `max-keys = limit` default 1000 minimum 1, `continuation-token = cursor`) and parses the XML response with entity decoding. Listed objects carry `contentType: null`; `nextCursor` comes from `NextContinuationToken`.
- `getSignedUrl` returns a presigned URL built with `AwsV4Signer` (`signQuery: true`), defaulting to `GET` and 3600 seconds (minimum 1); supports `method: "PUT"`. It always returns a URL string (never `null`).
- `getPublicUrl(key)` returns `${publicBaseUrl}/${encodedKey}` or `null` when `publicBaseUrl` is not set. Because it is not on `StorageAdapter`, keep the inferred return type of `createS3Storage` or narrow the stored adapter to call it.
- Failures throw `Error("S3 <action> failed with status <status>: <body snippet>")` (body truncated to 300 characters). Keys are not normalized or traversal-checked beyond per-segment URI encoding.

## Related packages

- `@navin_hill/storage-local`
- `@navin_hill/storage-memory`
- `@navin_hill/runtime-cloudflare`
- `@navin_hill/contracts`
