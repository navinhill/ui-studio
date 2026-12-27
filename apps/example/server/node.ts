import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { serve } from "@hono/node-server";
import { createPgliteDb } from "@navin_hill/db-pglite";
import { createConsoleMail } from "@navin_hill/mail-console";
import { createNodeRuntime } from "@navin_hill/runtime-node";

import { createExampleApp, exampleEnvFromProcess, isExampleAppRoute } from "./app.ts";

const authFlagIndex = process.argv.indexOf("--auth");
const authMode =
  (authFlagIndex >= 0 ? process.argv[authFlagIndex + 1] : process.env.AUTH) ?? "none";
const port = Number(process.env.PORT ?? 8787);
const dataDir =
  process.env.PGLITE_DATA_DIR ?? path.resolve(import.meta.dirname, "..", ".data", "navin-example");
const distDir = path.resolve(import.meta.dirname, "..", "dist-http");

const handle = await createPgliteDb({ dataDir, migrate: true });
const runtime = createNodeRuntime({ isProduction: false, trustProxy: false });
const env = exampleEnvFromProcess(
  {
    ...process.env,
    AUTH_MODE: authMode,
    APP_URL: process.env.APP_URL ?? `http://localhost:${port}`,
  },
  { defaultAuthMode: "none", requireDatabaseUrl: false, defaultUrl: `http://localhost:${port}` },
);
// Local demo: PGlite + Node runtime + console mail + manual billing (shared composition root).
const { app, auth, billing, mcp } = createExampleApp({
  db: handle.db,
  runtime,
  env,
  mail: createConsoleMail(),
  allowManualBilling: true,
});

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".map": "application/json",
};

// Static SPA files for the built demo (dist-http). API routes above win.
app.get("*", (c) => {
  const url = new URL(c.req.url);
  if (isExampleAppRoute(url.pathname)) {
    return c.notFound();
  }
  let filePath = path.join(distDir, decodeURIComponent(url.pathname));
  if (!filePath.startsWith(distDir)) return c.text("Not found", 404);
  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, "index.html");
  }
  if (!existsSync(filePath)) {
    return c.text("Demo UI is not built. Run: pnpm --filter @navin_hill/example build:http", 404);
  }
  const body = readFileSync(filePath);
  return c.body(body, 200, {
    "content-type": MIME[path.extname(filePath)] ?? "application/octet-stream",
  });
});

serve({ fetch: app.fetch, port }, (info) => {
  console.log(
    `[example] ${env.APP_URL} · auth=${auth.kind} · runtime=${runtime.kind} · data=${dataDir} · billing=${billing?.kind ?? "manual"} · mcp=${mcp.resourceUrl}`,
  );
  void info;
});

async function shutdown() {
  await handle.close();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
