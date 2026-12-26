# @navin_hill/runtime-node

Node `RuntimeAdapter`: production detection, client IP resolution and HTTPS detection.

## Overview

Implements the `RuntimeAdapter` port from `@navin_hill/contracts` with `kind: "node"`. The runtime adapter centralises every environment-specific decision (client IP trust, secure requests, production detection) so the rest of the platform does not read proxy headers or environment variables directly. Choose it for local Node servers and self-hosting; the Vercel and Netlify runtimes are built on top of it. Targets runtimes with `process.env` and the Fetch `Request` API.

## Install

```sh
pnpm add @navin_hill/runtime-node
```

Depends only on `@navin_hill/contracts`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createNodeRuntime } from "@navin_hill/runtime-node";

const runtime = createNodeRuntime({
  isProduction: process.env.NODE_ENV === "production",
  trustProxy: false, // directly exposed: ignore x-real-ip / x-forwarded-for
});

runtime.kind; // "node"
runtime.getClientIp(request); // string | null
runtime.isSecureRequest(request); // boolean
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `isProduction` | `boolean` | `process.env.NODE_ENV === "production"` | Production flag reported by the adapter (used for secure cookies and diagnostics). |
| `trustProxy` | `boolean` | `true` | Trust `x-real-ip` / the first `x-forwarded-for` hop. Set `false` when clients connect directly. |

## API

`createNodeRuntime(options: NodeRuntimeOptions = {}): RuntimeAdapter` returns `{ kind: "node", isProduction, getClientIp(request), isSecureRequest(request) }`.

## Notes

- `getClientIp` returns `null` when `trustProxy` is `false`. Otherwise it reads the trimmed `x-real-ip`, then the first comma-separated `x-forwarded-for` entry, else `null`. These headers are client-spoofable unless a trusted proxy rewrites them.
- `isSecureRequest` returns `true` when the request URL protocol is `https:`. If the URL cannot be parsed it falls back to `isProduction`.
- Stateless; construct once per process. `runtime.kind` drives Better Auth's IP header selection (`x-forwarded-for` for Node).

## Related packages

- `@navin_hill/runtime-vercel`
- `@navin_hill/runtime-netlify`
- `@navin_hill/runtime-cloudflare`
- `@navin_hill/http-hono`
