import { createNeonDb } from "@navin_hill/db-neon";
import { createNetlifyRuntime } from "@navin_hill/runtime-netlify";

import { createExampleApp, exampleEnvFromProcess } from "./app.ts";

let app: ReturnType<typeof createExampleApp>["app"] | null = null;

function getApp(request: Request) {
  if (!app) {
    const env = exampleEnvFromProcess(
      { ...process.env, APP_URL: process.env.APP_URL ?? new URL(request.url).origin },
      {
        urlKeys: ["APP_URL", "DEPLOY_PRIME_URL", "URL"],
        defaultUrl: "http://localhost:8888",
      },
    );
    const handle = createNeonDb(env.DATABASE_URL!);
    app = createExampleApp({ env, runtime: createNetlifyRuntime(), db: handle.db }).app;
  }
  return app;
}

/**
 * Netlify Functions v2 (Web-standard handler): Neon HTTP database + Better Auth via the shared
 * example composition. `config.path` routes app routes to this function; Netlify serves the
 * static SPA (dist-netlify/publish) for everything else. Netlify Functions only receive
 * user-defined environment variables at runtime, so the app URL falls back to the request origin.
 */
export default function handler(request: Request): Promise<Response> | Response {
  return getApp(request).fetch(request);
}

export const config = {
  path: [
    "/api",
    "/api/*",
    "/oauth",
    "/oauth/*",
    "/.well-known",
    "/.well-known/*",
    "/mcp",
    "/mcp/*",
    "/sitemap.xml",
    "/robots.txt",
  ],
};
