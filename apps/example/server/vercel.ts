import { createNeonDb } from "@navin_hill/db-neon";
import { createVercelRuntime } from "@navin_hill/runtime-vercel";

import { createExampleApp, exampleEnvFromProcess } from "./app.ts";

let app: ReturnType<typeof createExampleApp>["app"] | null = null;

function getApp() {
  if (!app) {
    const env = exampleEnvFromProcess(process.env, {
      urlKeys: ["APP_URL", "VERCEL_PROJECT_PRODUCTION_URL", "VERCEL_URL"],
    });
    const handle = createNeonDb(env.DATABASE_URL!);
    app = createExampleApp({ env, runtime: createVercelRuntime(), db: handle.db }).app;
  }
  return app;
}

// Vercel Functions (Node runtime) Web-standard handler: a named `fetch` export (Request -> Response).
// A default export is treated as a Node (req, res) handler by the Vercel launcher.
export function fetch(request: Request): Promise<Response> | Response {
  return getApp().fetch(request);
}
