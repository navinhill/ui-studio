import { createBetterAuth, createBetterAuthAuthAdapter } from "@navin_hill/auth-better-auth";
import { createNoneAuth } from "@navin_hill/auth-none";
import { createPolarCommerceGateway, createPolarGateway } from "@navin_hill/billing-polar";
import { createStripeCommerceGateway, createStripeGateway } from "@navin_hill/billing-stripe";
import { createDbContentAdapter } from "@navin_hill/content-db";
import { composeAuthAdapters, createApiKeyAuthAdapter, createDefaultToolRegistry } from "@navin_hill/core";
import { createNeonDb } from "@navin_hill/db-neon";
import { createHttpApp } from "@navin_hill/http-hono";
import { createConsoleMail } from "@navin_hill/mail-console";
import { createResendMail } from "@navin_hill/mail-resend";
import { createMcpServer } from "@navin_hill/mcp";
import { renderEmailTemplate } from "@navin_hill/notifications/email";
import { createWebhookSender } from "@navin_hill/notifications-webhook";
import { createVercelRuntime } from "@navin_hill/runtime-vercel";

import { contentCollections } from "../src/content-model.ts";

/**
 * Vercel Functions entry (Node runtime): Neon HTTP database + Better Auth, the same
 * composeHttpApp wiring as the Node server and Cloudflare Worker. Static assets (dist-http)
 * are served by Vercel; vercel.json rewrites the API, OAuth discovery, MCP, sitemap and
 * robots paths to this function so they reach the app before the SPA fallback.
 */
function buildApp() {
  const env = process.env;
  const required = (name: string): string => {
    const value = env[name];
    if (!value) throw new Error("Missing required environment variable: " + name);
    return value;
  };
  const vercelHost = env.VERCEL_PROJECT_PRODUCTION_URL ?? env.VERCEL_URL;
  const appUrl = (env.APP_URL ?? (vercelHost ? "https://" + vercelHost : "http://localhost:3000")).replace(/\/$/, "");
  const runtime = createVercelRuntime();
  const handle = createNeonDb(required("DATABASE_URL"));
  const primaryAuth =
    env.AUTH_MODE === "none"
      ? createNoneAuth({ db: handle.db })
      : (() => {
          const betterAuth = createBetterAuth({
            db: handle.db,
            secret: required("BETTER_AUTH_SECRET"),
            baseURL: appUrl,
            runtime,
          });
          return createBetterAuthAuthAdapter({ auth: betterAuth, db: handle.db });
        })();
  const auth = composeAuthAdapters(primaryAuth, createApiKeyAuthAdapter(handle.db));
  const mailFrom = env.MAIL_FROM ?? "Navin Example <no-reply@navin.local>";
  const appName = "Navin Example";
  const mail = env.RESEND_API_KEY ? createResendMail({ apiKey: env.RESEND_API_KEY }) : createConsoleMail();
  const content = createDbContentAdapter(handle.db, { defaultScope: "global" });
  const webhookSender = createWebhookSender();
  const toolRegistry = createDefaultToolRegistry();
  const approvalPolicy = { mode: "deny" as const, denylist: [] };
  const mcp = createMcpServer({ db: handle.db, registry: toolRegistry, resourceUrl: appUrl + "/mcp", approvalPolicy });
  const stripeKeys =
    env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET
      ? { secretKey: env.STRIPE_SECRET_KEY, webhookSecret: env.STRIPE_WEBHOOK_SECRET }
      : null;
  const polarKeys =
    env.POLAR_ACCESS_TOKEN && env.POLAR_WEBHOOK_SECRET
      ? { accessToken: env.POLAR_ACCESS_TOKEN, webhookSecret: env.POLAR_WEBHOOK_SECRET }
      : null;
  const billing = stripeKeys ? createStripeGateway(stripeKeys) : polarKeys ? createPolarGateway(polarKeys) : undefined;
  const commerce = stripeKeys
    ? createStripeCommerceGateway(stripeKeys)
    : polarKeys
      ? createPolarCommerceGateway(polarKeys)
      : undefined;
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
    allowManualBilling: env.ALLOW_MANUAL_BILLING === "true",
    content,
    contentCollections,
    siteUrl: appUrl,
    mcp,
    toolRegistry,
    approvalPolicy,
    appUrl,
  });
  return app;
}

let app: ReturnType<typeof buildApp> | null = null;

// Vercel Functions (Node runtime) Web-standard handler: a named `fetch` export (Request -> Response).
// A default export is treated as a Node (req, res) handler by the Vercel launcher.
export function fetch(request: Request): Promise<Response> | Response {
  if (!app) app = buildApp();
  return app.fetch(request);
}
