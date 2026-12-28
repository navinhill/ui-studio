import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { Hono } from "hono";
import { createHttpApp } from "@navin_hill/http-hono";
import {
  planPackages,
  resolveCapabilities,
  resolveProjectApps,
  type NavinConfig,
} from "@navin_hill/contracts";

import config from "../navinhill.config.ts";

const CONFIG = config as NavinConfig;
const SERVE_STATIC = __SERVE_STATIC__;
const DIST_DIR = path.resolve(import.meta.dirname, "..", "dist");

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".wasm": "application/wasm",
  ".map": "application/json",
};

const APP_ROUTE = /^\/(?:api|oauth|mcp|sitemap\.xml|robots\.txt|\.well-known)(?:\/.*)?$/;

async function loadPackage(name: string): Promise<Record<string, unknown>> {
  try {
    return (await import(name)) as Record<string, unknown>;
  } catch (error) {
    throw new Error(`Package "${name}" is not installed. Run: pnpm add ${name} (${error instanceof Error ? error.message : String(error)})`);
  }
}

interface DbHandle {
  db: unknown;
  close?: () => Promise<void> | void;
  migrate?: () => Promise<void> | void;
}

async function createRuntime(): Promise<unknown> {
  const mod = await loadPackage("@navin_hill/runtime-node");
  const create = mod.createNodeRuntime as (options: { isProduction: boolean; trustProxy: boolean }) => unknown;
  return create({ isProduction: process.env.NODE_ENV === "production", trustProxy: false });
}

async function createDatabase(): Promise<DbHandle | null> {
  const capability = resolveCapabilities(CONFIG).db;
  if (capability.state === "absent") return null;
  const adapter = capability.activeAdapter;
  if (adapter === "absent" || adapter === "hidden" || adapter === "none" || adapter === "mock") return null;
  if (adapter === "pglite") {
    const mod = await loadPackage("@navin_hill/db-pglite");
    const create = mod.createPgliteDb as (options: { dataDir: string; migrate?: boolean }) => Promise<DbHandle>;
    return create({ dataDir: process.env.PGLITE_DATA_DIR ?? path.resolve(process.cwd(), ".data/navin"), migrate: true });
  }
  if (adapter === "memory") {
    const mod = await loadPackage("@navin_hill/db-memory");
    const create = mod.createMemoryDb as () => Promise<DbHandle>;
    return create();
  }
  if (adapter === "neon-http" || adapter === "pg") {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error(`DATABASE_URL is required for the ${adapter} database adapter. Copy .env.example to .env and fill it in.`);
    const mod = await loadPackage(adapter === "neon-http" ? "@navin_hill/db-neon" : "@navin_hill/db-pg");
    const create = mod[adapter === "neon-http" ? "createNeonDb" : "createPgDb"] as (connectionString: string) => DbHandle;
    const handle = create(url);
    try {
      await handle.migrate?.();
    } catch {
      /* migrations are idempotent; run `navin migrate` to surface real failures */
    }
    return handle;
  }
  return null;
}

async function createAuth(db: unknown, runtime: unknown, appUrl: string): Promise<unknown> {
  const capability = resolveCapabilities(CONFIG).auth;
  const noneAuth = async () => {
    const mod = await loadPackage("@navin_hill/auth-none");
    return (mod.createNoneAuth as (options: { db: unknown }) => unknown)({ db });
  };
  if (capability.state === "absent" || capability.activeAdapter === "hidden") return noneAuth();
  if (capability.activeAdapter === "better-auth") {
    const secret = process.env.BETTER_AUTH_SECRET;
    if (!secret) throw new Error("BETTER_AUTH_SECRET is required for Better Auth. Copy .env.example to .env and fill it in.");
    const authPackage = await loadPackage("@navin_hill/auth-better-auth");
    const betterAuth = (authPackage.createBetterAuth as (options: Record<string, unknown>) => unknown)({ db, secret, baseURL: appUrl, runtime });
    return (authPackage.createBetterAuthAuthAdapter as (options: { auth: unknown; db: unknown }) => unknown)({ auth: betterAuth, db });
  }
  if (capability.activeAdapter === "oidc") {
    if (!process.env.OIDC_ISSUER || !process.env.OIDC_AUDIENCE) {
      console.warn("[auth] OIDC_ISSUER / OIDC_AUDIENCE not set - falling back to the authless local owner");
      return noneAuth();
    }
    const mod = await loadPackage("@navin_hill/auth-oidc");
    return (mod.createOidcAuth as (options: Record<string, unknown>) => unknown)({
      db,
      issuer: process.env.OIDC_ISSUER,
      audience: process.env.OIDC_AUDIENCE,
    });
  }
  return noneAuth();
}

async function createMail(): Promise<unknown | undefined> {
  const capability = resolveCapabilities(CONFIG).mail;
  if (capability.state === "absent" || capability.activeAdapter === "hidden") return undefined;
  const consoleMail = async (reason?: string) => {
    if (reason) console.warn(`[mail] ${reason} - falling back to the console mailer`);
    const mod = await loadPackage("@navin_hill/mail-console");
    return (mod.createConsoleMail as () => unknown)();
  };
  if (capability.activeAdapter === "console") return consoleMail();
  if (capability.activeAdapter === "resend") {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return consoleMail("RESEND_API_KEY is not set");
    const mod = await loadPackage("@navin_hill/mail-resend");
    return (mod.createResendMail as (options: { apiKey: string }) => unknown)({ apiKey });
  }
  return consoleMail(`adapter "${capability.adapter}" needs server bindings; using the console mailer for local runs`);
}

interface Gateways {
  billing?: unknown;
  commerce?: unknown;
}

async function createGateways(): Promise<Gateways> {
  const caps = resolveCapabilities(CONFIG);
  const billing = caps.billing.state === "enabled" ? caps.billing : null;
  const commerce = caps.commerce.state === "enabled" ? caps.commerce : null;
  if (!billing && !commerce) return {};
  const provider = commerce?.adapter ?? billing?.adapter;
  if (provider === "stripe") {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secretKey || !webhookSecret) {
      console.warn("[billing] STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET not set - checkout stays in deterministic fallback");
      return {};
    }
    const mod = await loadPackage("@navin_hill/billing-stripe");
    return {
      ...(billing ? { billing: (mod.createStripeGateway as (options: { secretKey: string; webhookSecret: string }) => unknown)({ secretKey, webhookSecret }) } : {}),
      ...(commerce ? { commerce: (mod.createStripeCommerceGateway as (options: { secretKey: string; webhookSecret: string }) => unknown)({ secretKey, webhookSecret }) } : {}),
    };
  }
  if (provider === "polar") {
    const accessToken = process.env.POLAR_ACCESS_TOKEN;
    const webhookSecret = process.env.POLAR_WEBHOOK_SECRET;
    if (!accessToken || !webhookSecret) {
      console.warn("[billing] POLAR_ACCESS_TOKEN / POLAR_WEBHOOK_SECRET not set - checkout stays in deterministic fallback");
      return {};
    }
    const mod = await loadPackage("@navin_hill/billing-polar");
    return {
      ...(billing ? { billing: (mod.createPolarGateway as (options: { accessToken: string; webhookSecret: string }) => unknown)({ accessToken, webhookSecret }) } : {}),
      ...(commerce ? { commerce: (mod.createPolarCommerceGateway as (options: { accessToken: string; webhookSecret: string }) => unknown)({ accessToken, webhookSecret }) } : {}),
    };
  }
  return {};
}

export interface ProjectServer {
  app: Hono;
  close: () => Promise<void>;
  summary: string;
}

export async function createProjectServer(port: number): Promise<ProjectServer> {
  const caps = resolveCapabilities(CONFIG);
  const appUrl = (process.env.APP_URL ?? `http://127.0.0.1:${port}`).replace(/\/$/, "");
  const runtime = await createRuntime();
  const dbHandle = await createDatabase();
  const db = dbHandle?.db ?? null;
  const mail = await createMail();

  let app: Hono;
  let warnings: string[] = [];

  if (db) {
    const auth = await createAuth(db, runtime, appUrl);
    const gateways = await createGateways();
    const agentsActive = caps.agents.state !== "absent" && caps.agents.activeAdapter === "mcp";
    let mcp: unknown;
    let toolRegistry: unknown;
    const approvalPolicy = { mode: "deny" as const, denylist: [] as string[] };
    if (agentsActive) {
      try {
        const core = await loadPackage("@navin_hill/core");
        const mcpPackage = await loadPackage("@navin_hill/mcp");
        toolRegistry = (core.createDefaultToolRegistry as () => unknown)();
        mcp = (mcpPackage.createMcpServer as (options: Record<string, unknown>) => unknown)({
          db,
          registry: toolRegistry,
          resourceUrl: `${appUrl}/mcp`,
          approvalPolicy,
        });
      } catch (error) {
        warnings.push(`agents capability could not mount MCP: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    const telemetryActive =
      caps.telemetry.state === "enabled" ||
      (caps.telemetry.state === "staged" && caps.telemetry.fallback === "mock");
    app = createHttpApp({
      db: db as never,
      auth: auth as never,
      runtime: runtime as never,
      ...(telemetryActive
        ? {
            telemetry: {
              onRequest: (event) => {
                console.info(JSON.stringify({ level: "info", kind: "http.request", ...event }));
              },
              onError: (event) => {
                console.error(
                  JSON.stringify({
                    level: "error",
                    kind: "http.error",
                    requestId: event.requestId,
                    method: event.method,
                    path: event.path,
                    status: event.status,
                    message: event.error instanceof Error ? event.error.message : String(event.error),
                  }),
                );
              },
            },
          }
        : {}),
      mail: mail as never,
      mailFrom: process.env.MAIL_FROM ?? `${CONFIG.name ?? "Navin Project"} <no-reply@navin.local>`,
      mailAppName: CONFIG.name ?? "Navin Project",
      siteUrl: appUrl,
      appUrl,
      allowManualBilling: CONFIG.mode !== "cloud",
      ...(gateways.billing ? { billing: gateways.billing as never } : {}),
      ...(gateways.commerce ? { commerce: gateways.commerce as never } : {}),
      ...(mcp ? { mcp: mcp as never, toolRegistry: toolRegistry as never, approvalPolicy } : {}),
    }) as unknown as Hono;
  } else {
    app = new Hono();
  }

  app.get("/api/project/health", (context) =>
    context.json({ ok: true, name: CONFIG.name ?? "navin-project", time: new Date().toISOString() }),
  );

  app.get("/api/project/status", (context) => {
    const resolved = resolveCapabilities(CONFIG);
    return context.json({
      ok: true,
      name: CONFIG.name ?? "navin-project",
      profile: process.env.NAVIN_PROFILE ?? null,
      checkedAt: new Date().toISOString(),
      capabilities: Object.values(resolved).map((capability) => ({
        id: capability.id,
        state: capability.state,
        adapter: capability.adapter,
        adapterLabel: capability.adapterLabel,
        activeAdapter: capability.activeAdapter,
        fallback: capability.fallback,
        scope: capability.scope,
        packages: capability.packages,
      })),
      apps: resolveProjectApps(CONFIG).map((entry) => entry.id),
      packages: [...new Set(planPackages(CONFIG).flatMap((entry) => entry.packages))],
      gateway: db ? "platform" : "standalone",
      warnings,
    });
  });

  if (SERVE_STATIC) {
    app.get("*", (context) => {
      const url = new URL(context.req.url);
      if (APP_ROUTE.test(url.pathname)) return context.notFound();
      let filePath = path.join(DIST_DIR, decodeURIComponent(url.pathname));
      if (!filePath.startsWith(DIST_DIR)) return context.text("Not found", 404);
      if (!existsSync(filePath) || statSync(filePath).isDirectory()) filePath = path.join(DIST_DIR, "index.html");
      if (!existsSync(filePath)) {
        return context.text("UI is not built yet. Run: pnpm build", 404);
      }
      const body = readFileSync(filePath);
      return context.body(body, 200, { "content-type": MIME[path.extname(filePath)] ?? "application/octet-stream" });
    });
  }

  const summary = [
    `name=${CONFIG.name ?? "navin-project"}`,
    `mode=${CONFIG.mode}`,
    `runtime=${caps.runtime.adapter}`,
    `db=${db ? caps.db.activeAdapter : "none"}`,
    `auth=${caps.auth.activeAdapter}`,
    `mail=${mail ? caps.mail.activeAdapter : "none"}`,
    ...(warnings.length > 0 ? [`warnings=${warnings.length}`] : []),
  ].join(" ");

  return {
    app,
    summary,
    close: async () => {
      await dbHandle?.close?.();
    },
  };
}