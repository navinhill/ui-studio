import { createBetterAuth, createBetterAuthAuthAdapter } from "@navin_hill/auth-better-auth";
import { createNoneAuth } from "@navin_hill/auth-none";
import { createPolarCommerceGateway, createPolarGateway } from "@navin_hill/billing-polar";
import { createStripeCommerceGateway, createStripeGateway } from "@navin_hill/billing-stripe";
import type { MailAdapter, RuntimeAdapter } from "@navin_hill/contracts";
import { createDbContentAdapter } from "@navin_hill/content-db";
import { composeAuthAdapters, createApiKeyAuthAdapter, createDefaultToolRegistry } from "@navin_hill/core";
import type { SystemsDb } from "@navin_hill/db";
import { createHttpApp } from "@navin_hill/http-hono";
import { createCloudflareMail, type CloudflareSendEmailBinding } from "@navin_hill/mail-cloudflare";
import { createConsoleMail } from "@navin_hill/mail-console";
import { createResendMail } from "@navin_hill/mail-resend";
import { createMcpServer } from "@navin_hill/mcp";
import { renderEmailTemplate } from "@navin_hill/notifications/email";
import { createWebhookSender } from "@navin_hill/notifications-webhook";

import { contentCollections } from "../src/content-model.ts";

/** Route paths owned by the Hono app; everything else is static SPA content. */
const APP_ROUTE = /^\/(?:api|oauth|mcp|sitemap\.xml|robots\.txt|\.well-known)(?:\/.*)?$/;

export function isExampleAppRoute(pathname: string): boolean {
  return APP_ROUTE.test(pathname);
}

/** Environment shared by every example deployment target (Node, Workers, Pages, Vercel, Netlify). */
export interface ExampleEnv {
  DATABASE_URL?: string;
  BETTER_AUTH_SECRET?: string;
  APP_URL?: string;
  /** `better-auth` (default for cloud) or `none` (authless demo). */
  AUTH_MODE?: "better-auth" | "none";
  /** Resend API key; used when no Cloudflare `send_email` binding is present. */
  RESEND_API_KEY?: string;
  /** Cloudflare `send_email` binding (Workers and Pages); takes precedence over Resend. */
  SEND_EMAIL?: CloudflareSendEmailBinding;
  MAIL_FROM?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  POLAR_ACCESS_TOKEN?: string;
  POLAR_WEBHOOK_SECRET?: string;
  /** Expose the manual plan switch endpoint in cloud demos. */
  ALLOW_MANUAL_BILLING?: string;
  /** Promote the authless local user to platform super_admin (local demo only). */
  DEMO_PLATFORM_ADMIN?: string;
}

export interface ExampleAppOptions {
  db: SystemsDb;
  runtime: RuntimeAdapter;
  env: ExampleEnv;
  /** Mail adapter override (the local Node demo always uses console mail). */
  mail?: MailAdapter;
  /** Overrides ALLOW_MANUAL_BILLING (the local Node demo always enables manual billing). */
  allowManualBilling?: boolean;
}

/** Cloudflare `send_email` binding first, then Resend, then console (demo fallback). */
export function selectExampleMail(env: ExampleEnv): MailAdapter {
  if (env.SEND_EMAIL) return createCloudflareMail({ binding: env.SEND_EMAIL });
  if (env.RESEND_API_KEY) return createResendMail({ apiKey: env.RESEND_API_KEY });
  return createConsoleMail();
}

/**
 * The single composition root for the example's HTTP backend: Better Auth (or authless) +
 * API keys, mail, React Email rendering, webhook sender, content-db, MCP server, Stripe/Polar
 * billing + commerce and optional manual billing, wired into `createHttpApp`.
 */
export function createExampleApp(options: ExampleAppOptions) {
  const { db, runtime, env } = options;
  const appName = "Navin Example";
  const appUrl = (env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const authMode = env.AUTH_MODE ?? "better-auth";

  const primaryAuth =
    authMode === "none"
      ? createNoneAuth({
          db,
          ...(env.DEMO_PLATFORM_ADMIN === "true"
            ? { user: { platformRole: "super_admin" as const } }
            : {}),
        })
      : (() => {
          if (!env.BETTER_AUTH_SECRET) {
            throw new Error("Missing required environment variable: BETTER_AUTH_SECRET");
          }
          const betterAuth = createBetterAuth({
            db,
            secret: env.BETTER_AUTH_SECRET,
            baseURL: appUrl,
            runtime,
          });
          return createBetterAuthAuthAdapter({ auth: betterAuth, db });
        })();
  const auth = composeAuthAdapters(primaryAuth, createApiKeyAuthAdapter(db));

  const mailFrom = env.MAIL_FROM ?? "Navin Example <no-reply@navin.local>";
  const mail = options.mail ?? selectExampleMail(env);
  const content = createDbContentAdapter(db, { defaultScope: "global" });
  const webhookSender = createWebhookSender();
  const toolRegistry = createDefaultToolRegistry();
  const approvalPolicy = { mode: "deny" as const, denylist: [] };
  const mcp = createMcpServer({
    db,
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
    db,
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
    allowManualBilling: options.allowManualBilling ?? env.ALLOW_MANUAL_BILLING === "true",
    content,
    contentCollections,
    siteUrl: appUrl,
    mcp,
    toolRegistry,
    approvalPolicy,
    appUrl,
  });

  return { app, auth, authMode, appUrl, appName, mail, mailFrom, billing, commerce, mcp, toolRegistry, approvalPolicy };
}

export interface ProcessEnvOptions {
  defaultAuthMode?: "better-auth" | "none";
  /** Candidate URL env vars in priority order; host-only values get an https:// prefix. */
  urlKeys?: string[];
  defaultUrl?: string;
  requireDatabaseUrl?: boolean;
}

/** Normalizes a Node-style process.env for the cloud/server entries (Vercel, Netlify, local Node). */
export function exampleEnvFromProcess(
  source: Record<string, string | undefined>,
  options: ProcessEnvOptions = {},
): ExampleEnv {
  const {
    defaultAuthMode = "better-auth",
    urlKeys = ["APP_URL"],
    defaultUrl = "http://localhost:3000",
    requireDatabaseUrl = true,
  } = options;
  const databaseUrl = source.DATABASE_URL;
  if (requireDatabaseUrl && !databaseUrl) {
    throw new Error("Missing required environment variable: DATABASE_URL");
  }
  const rawUrl = urlKeys
    .map((key) => source[key]?.trim())
    .find((value): value is string => Boolean(value));
  const appUrl = (
    rawUrl ? (/^https?:\/\//.test(rawUrl) ? rawUrl : `https://${rawUrl}`) : defaultUrl
  ).replace(/\/$/, "");
  const authMode =
    source.AUTH_MODE === "none"
      ? "none"
      : source.AUTH_MODE === "better-auth"
        ? "better-auth"
        : defaultAuthMode;
  return {
    DATABASE_URL: databaseUrl,
    BETTER_AUTH_SECRET: source.BETTER_AUTH_SECRET,
    APP_URL: appUrl,
    AUTH_MODE: authMode,
    RESEND_API_KEY: source.RESEND_API_KEY,
    MAIL_FROM: source.MAIL_FROM,
    STRIPE_SECRET_KEY: source.STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET: source.STRIPE_WEBHOOK_SECRET,
    POLAR_ACCESS_TOKEN: source.POLAR_ACCESS_TOKEN,
    POLAR_WEBHOOK_SECRET: source.POLAR_WEBHOOK_SECRET,
    ALLOW_MANUAL_BILLING: source.ALLOW_MANUAL_BILLING,
    DEMO_PLATFORM_ADMIN: source.DEMO_PLATFORM_ADMIN,
  };
}
