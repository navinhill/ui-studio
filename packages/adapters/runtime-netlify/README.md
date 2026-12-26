# @navin_hill/runtime-netlify

Netlify `RuntimeAdapter` that prefers `x-nf-client-connection-ip` before the proxy chain.

## Overview

Implements the `RuntimeAdapter` port from `@navin_hill/contracts` with `kind: "netlify"`. It wraps `createNodeRuntime()` with `trustProxy: true` and adds Netlify's own client-IP header ahead of the Node fallback chain. Choose it for Netlify Functions (or other Node-compatible Netlify compute) where `process.env` is available.

## Install

```sh
pnpm add @navin_hill/runtime-netlify
```

Depends on `@navin_hill/contracts` and `@navin_hill/runtime-node`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createNetlifyRuntime } from "@navin_hill/runtime-netlify";

const runtime = createNetlifyRuntime(); // production when CONTEXT or NODE_ENV is "production"

runtime.kind; // "netlify"
runtime.getClientIp(request); // x-nf-client-connection-ip -> x-real-ip -> x-forwarded-for
runtime.isSecureRequest(request);
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `isProduction` | `boolean` | `process.env.CONTEXT === "production" \|\| process.env.NODE_ENV === "production"` | Explicit production override. |

## API

`createNetlifyRuntime(options: NetlifyRuntimeOptions = {}): RuntimeAdapter` returns the Node runtime's fields with `kind: "netlify"` and a Netlify-aware `getClientIp`.

## Notes

- `getClientIp` returns a trimmed `x-nf-client-connection-ip` when present. Otherwise it delegates to the Node base: `x-real-ip`, then the first `x-forwarded-for` hop, else `null`.
- The embedded Node runtime is always created with `trustProxy: true`; there is no factory option to disable proxy-header trust, so only deploy behind Netlify's edge.
- `isSecureRequest`, `isProduction` and the `process.env` reads (`CONTEXT`, `NODE_ENV`) come from the Node base and require a Node-compatible runtime, not a pure Web Worker.
- Only `CONTEXT === "production"` counts as a production deploy context; other Netlify contexts are non-production unless `NODE_ENV=production`.

## Related packages

- `@navin_hill/runtime-node`
- `@navin_hill/runtime-vercel`
- `@navin_hill/runtime-cloudflare`
- `@navin_hill/db-pg`
- `@navin_hill/http-hono`
