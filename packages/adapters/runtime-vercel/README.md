# @navin_hill/runtime-vercel

Vercel `RuntimeAdapter`: Node client-IP rules with `VERCEL_ENV` production detection.

## Overview

Implements the `RuntimeAdapter` port from `@navin_hill/contracts` with `kind: "vercel"`. It wraps `createNodeRuntime()` with `trustProxy: true` and detects production from Vercel's environment. Choose it for Vercel Functions running the platform stack (typically with `@navin_hill/db-pg` and `@navin_hill/http-hono`).

## Install

```sh
pnpm add @navin_hill/runtime-vercel
```

Depends on `@navin_hill/contracts` and `@navin_hill/runtime-node`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createVercelRuntime } from "@navin_hill/runtime-vercel";

const runtime = createVercelRuntime(); // production when VERCEL_ENV or NODE_ENV is "production"
runtime.kind; // "vercel"
runtime.getClientIp(request); // x-real-ip, then first x-forwarded-for hop
runtime.isSecureRequest(request);
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `isProduction` | `boolean` | `process.env.VERCEL_ENV === "production" \|\| process.env.NODE_ENV === "production"` | Explicit production override. |

## API

`createVercelRuntime(options: VercelRuntimeOptions = {}): RuntimeAdapter` returns the Node runtime's fields with `kind: "vercel"` and the Node `getClientIp` unchanged.

## Notes

- `getClientIp` uses the Node rules: trimmed `x-real-ip`, then the first comma-separated `x-forwarded-for` entry, else `null`.
- `trustProxy` is hard-coded to `true`; there is no factory switch. Only run behind Vercel's proxy, which sets these headers.
- Reads `process.env` (`VERCEL_ENV`, `NODE_ENV`), so it requires a Node-compatible runtime. Preview/development deployments are non-production unless `NODE_ENV=production`.
- `isSecureRequest` comes from the Node base: `https:` URL protocol check, falling back to `isProduction` on an unparseable URL.
- With `@navin_hill/auth-better-auth`, `kind: "vercel"` selects the IP headers `x-real-ip`, `x-forwarded-for`.

## Related packages

- `@navin_hill/runtime-node`
- `@navin_hill/runtime-netlify`
- `@navin_hill/runtime-cloudflare`
- `@navin_hill/http-hono`
