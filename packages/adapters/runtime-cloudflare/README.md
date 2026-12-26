# @navin_hill/runtime-cloudflare

Cloudflare Workers `RuntimeAdapter` that trusts only `cf-connecting-ip`.

## Overview

Implements the `RuntimeAdapter` port from `@navin_hill/contracts` with `kind: "cloudflare"`. It reports production from the Worker's `ENVIRONMENT` binding, resolves the client IP exclusively from Cloudflare's `cf-connecting-ip` header, and never reads `process.env`. Choose it for Cloudflare Workers deployments, paired with `@navin_hill/db-neon` and `@navin_hill/http-hono`.

## Install

```sh
pnpm add @navin_hill/runtime-cloudflare
```

Depends only on `@navin_hill/contracts`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createCloudflareRuntime } from "@navin_hill/runtime-cloudflare";

interface Env {
  ENVIRONMENT?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const runtime = createCloudflareRuntime({ env });
    // runtime.kind === "cloudflare"
    // runtime.isProduction === (env.ENVIRONMENT === "production")
    return Response.json({ ip: runtime.getClientIp(request), production: runtime.isProduction });
  },
};
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `isProduction` | `boolean` | `options.env?.ENVIRONMENT === "production"` | Explicit production override. |
| `env` | `Record<string, unknown>` | - | Worker env bindings. Only `ENVIRONMENT` is read, and only to compute `isProduction`. |

## API

`createCloudflareRuntime(options: CloudflareRuntimeOptions = {}): RuntimeAdapter` returns `{ kind: "cloudflare", isProduction, getClientIp(request), isSecureRequest(request) }`.

## Notes

- `getClientIp` reads only `cf-connecting-ip` and returns `null` when it is absent. `x-forwarded-for` and `x-real-ip` are never consulted, so spoofed proxy headers have no effect (covered by the package test).
- `isSecureRequest` checks that the request URL protocol is `https:`; if the URL cannot be parsed it returns `true` (the Node runtime falls back to `isProduction` instead).
- There is no `trustProxy` option and no `process.env` access, so the adapter is safe to construct inside a Worker. It is stateless and cheap to create per request.
- With `@navin_hill/auth-better-auth`, `kind: "cloudflare"` selects `cf-connecting-ip` as Better Auth's IP header and `isProduction` controls `useSecureCookies`.

## Related packages

- `@navin_hill/runtime-node`
- `@navin_hill/runtime-vercel`
- `@navin_hill/runtime-netlify`
- `@navin_hill/db-neon`
- `@navin_hill/auth-better-auth`
