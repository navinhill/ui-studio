import { createBetterAuth, createBetterAuthAuthAdapter } from "@navin_hill/auth-better-auth";
import { createNeonDb } from "@navin_hill/db-neon";
import { createHttpApp } from "@navin_hill/http-hono";
import { createCloudflareRuntime } from "@navin_hill/runtime-cloudflare";

export interface Env {
  DATABASE_URL: string;
  BETTER_AUTH_SECRET: string;
  APP_URL: string;
  ENVIRONMENT?: string;
}

/**
 * Cloudflare Workers entry: Neon HTTP database + Better Auth, per-request runtime
 * (Workers bindings/secrets are request-scoped; never share across requests).
 * Static assets (dist-http) are served by the [assets] block in wrangler.toml.
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const runtime = createCloudflareRuntime({
      env: env as unknown as Record<string, unknown>,
    });
    const handle = createNeonDb(env.DATABASE_URL);
    const betterAuth = createBetterAuth({
      db: handle.db,
      secret: env.BETTER_AUTH_SECRET,
      baseURL: env.APP_URL,
      runtime,
    });
    const auth = createBetterAuthAuthAdapter({ auth: betterAuth, db: handle.db });
    const app = createHttpApp({ db: handle.db, auth, runtime });
    return app.fetch(request, env);
  },
};
