import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { serve } from "@hono/node-server";
import { createBetterAuth, createBetterAuthAuthAdapter } from "@navin_hill/auth-better-auth";
import { createNoneAuth } from "@navin_hill/auth-none";
import { createStripeCommerceGateway, createStripeGateway } from "@navin_hill/billing-stripe";
import { createDbContentAdapter } from "@navin_hill/content-db";
import { composeAuthAdapters, createApiKeyAuthAdapter, createDefaultToolRegistry } from "@navin_hill/core";
import { createPgliteDb } from "@navin_hill/db-pglite";
import { createHttpApp } from "@navin_hill/http-hono";
import { createConsoleMail } from "@navin_hill/mail-console";
import { createMcpServer } from "@navin_hill/mcp";
import { renderEmailTemplate } from "@navin_hill/notifications/email";
import { createWebhookSender } from "@navin_hill/notifications-webhook";
import { createNodeRuntime } from "@navin_hill/runtime-node";

import { contentCollections } from "../src/content-model.ts";

const authFlagIndex = process.argv.indexOf("--auth");
const authMode =
  (authFlagIndex >= 0 ? process.argv[authFlagIndex + 1] : process.env.AUTH) ?? "none";
const port = Number(process.env.PORT ?? 8787);
const appUrl = process.env.APP_URL ?? `http://localhost:${port}`;
const dataDir =
  process.env.PGLITE_DATA_DIR ?? path.resolve(import.meta.dirname, "..", ".data", "navin-example");
const distDir = path.resolve(import.meta.dirname, "..", "dist-http");

const handle = await createPgliteDb({ dataDir, migrate: true });
const runtime = createNodeRuntime({ isProduction: false, trustProxy: false });
const mailFrom = process.env.MAIL_FROM ?? "Navin Example <no-reply@navin.local>";
const appName = "Navin Example";

const primaryAuth =
  authMode === "better-auth"
    ? (() => {
        const betterAuth = createBetterAuth({
          db: handle.db,
          secret:
            process.env.BETTER_AUTH_SECRET ?? "dev-only-secret-change-me-0123456789abcdef",
          baseURL: appUrl,
          runtime,
        });
        return createBetterAuthAuthAdapter({ auth: betterAuth, db: handle.db });
      })()
    : createNoneAuth({
        db: handle.db,
        // Opt-in demo flag: lets local authless runs explore the platform Admin UI.
        ...(process.env.DEMO_PLATFORM_ADMIN === "true"
          ? { user: { platformRole: "super_admin" as const } }
          : {}),
      });
const auth = composeAuthAdapters(primaryAuth, createApiKeyAuthAdapter(handle.db));

const mail = createConsoleMail();
const content = createDbContentAdapter(handle.db, { defaultScope: "global" });
const webhookSender = createWebhookSender();
const toolRegistry = createDefaultToolRegistry();
const approvalPolicy = { mode: "deny" as const, denylist: [] };
const mcp = createMcpServer({
  db: handle.db,
  registry: toolRegistry,
  resourceUrl: `${appUrl.replace(/\/$/, "")}/mcp`,
  approvalPolicy,
});

const stripeKeys =
  process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET
    ? { secretKey: process.env.STRIPE_SECRET_KEY, webhookSecret: process.env.STRIPE_WEBHOOK_SECRET }
    : null;
const billing = stripeKeys ? createStripeGateway(stripeKeys) : undefined;
const commerce = stripeKeys ? createStripeCommerceGateway(stripeKeys) : undefined;

const app = createHttpApp({
  db: handle.db,
  auth,
  runtime,
  mail,
  mailFrom,
  mailAppName: appName,
  renderEmail: ({ template, payload }) =>
    renderEmailTemplate({ template, payload }, { appName, from: mailFrom, url: appUrl }),
  webhookSender,
  billing,
  commerce,
  allowManualBilling: true,
  content,
  contentCollections,
  siteUrl: appUrl,
  mcp,
  toolRegistry,
  approvalPolicy,
  appUrl,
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
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/oauth/") || url.pathname.startsWith("/.well-known/") || url.pathname === "/mcp") {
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
    `[example] ${appUrl} · auth=${auth.kind} · runtime=${runtime.kind} · data=${dataDir} · billing=${billing?.kind ?? "manual"} · mcp=${mcp.resourceUrl}`,
  );
  void info;
});

async function shutdown() {
  await handle.close();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
