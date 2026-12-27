import { createNeonDb } from "@navin_hill/db-neon";
import { createCloudflareRuntime } from "@navin_hill/runtime-cloudflare";

import { createExampleApp, type ExampleEnv, isExampleAppRoute } from "./app.ts";

export interface StaticAssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface Env extends ExampleEnv {
  DATABASE_URL: string;
  /** Static asset binding: Workers `[assets]` or Pages `_worker.js`. */
  ASSETS?: StaticAssetsBinding;
}

/**
 * Cloudflare entry (Workers with `[assets]` and Pages advanced mode `_worker.js`):
 * Neon HTTP database + Better Auth via the shared example composition. Bindings/secrets are
 * request-scoped. On Workers, `run_worker_first` only sends app routes here; Pages forwards
 * everything to `_worker.js`, so non-app paths are delegated to the ASSETS binding.
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (env.ASSETS && !isExampleAppRoute(new URL(request.url).pathname)) {
      return env.ASSETS.fetch(request);
    }
    const runtime = createCloudflareRuntime({
      env: env as unknown as Record<string, unknown>,
    });
    const handle = createNeonDb(env.DATABASE_URL);
    const appUrl = (env.APP_URL ?? new URL(request.url).origin).replace(/\/$/, "");
    const { app } = createExampleApp({
      db: handle.db,
      runtime,
      env: { ...env, APP_URL: appUrl },
    });
    return app.fetch(request, env);
  },
};
