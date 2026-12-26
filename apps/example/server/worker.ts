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
import { createCloudflareRuntime } from "@navin_hill/runtime-cloudflare";

import { contentCollections } from "../src/content-model.ts";

export interface Env {
  DATABASE_URL: string;
  BETTER_AUTH_SECRET: string;
  APP_URL: string;
  ENVIRONMENT?: string;
  /** Use authless mode for local/staging demos (default: Better Auth). */
  AUTH_MODE?: "better-auth" | "none";
  /** Resend API key; falls back to console mail when absent (demo only). */
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  /** Stripe billing/commerce keys (optional). */
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  /** Polar billing/commerce keys (optional; used when Stripe is not set). */
  POLAR_ACCESS_TOKEN?: string;
  POLAR_WEBHOOK_SECRET?: string;
  /** Expose the manual plan switch endpoint in cloud demos. */
  ALLOW_MANUAL_BILLING?: string;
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
    const primaryAuth =
      env.AUTH_MODE === "none"
        ? createNoneAuth({ db: handle.db })
        : (() => {
            const betterAuth = createBetterAuth({
              db: handle.db,
              secret: env.BETTER_AUTH_SECRET,
              baseURL: env.APP_URL,
              runtime,
            });
            return createBetterAuthAuthAdapter({ auth: betterAuth, db: handle.db });
          })();
    const auth = composeAuthAdapters(primaryAuth, createApiKeyAuthAdapter(handle.db));
    const mailFrom = env.MAIL_FROM ?? "Navin Example <no-reply@navin.local>";
    const appName = "Navin Example";
    const mail = env.RESEND_API_KEY
      ? createResendMail({ apiKey: env.RESEND_API_KEY })
      : createConsoleMail();
    const content = createDbContentAdapter(handle.db, { defaultScope: "global" });
    const webhookSender = createWebhookSender();
    const toolRegistry = createDefaultToolRegistry();
    const approvalPolicy = { mode: "deny" as const, denylist: [] };
    const appUrl = env.APP_URL.replace(/\/$/, "");
    const mcp = createMcpServer({
      db: handle.db,
      registry: toolRegistry,
      resourceUrl: `${appUrl}/mcp`,
      approvalPolicy,
    });
    const stripeKeys =
      env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET
        ? { secretKey: env.STRIPE_SECRET_KEY, webhookSecret: env.STRIPE_WEBHOOK_SECRET }
        : null;
    const polarKeys =
      env.POLAR_ACCESS_TOKEN && env.POLAR_WEBHOOK_SECRET
        ? { accessToken: env.POLAR_ACCESS_TOKEN, webhookSecret: env.POLAR_WEBHOOK_SECRET }
        : null;
    const billing = stripeKeys
      ? createStripeGateway(stripeKeys)
      : polarKeys
        ? createPolarGateway(polarKeys)
        : undefined;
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
    return app.fetch(request, env);
  },
};
