import { effectiveCoreAdapters, installFlowIssues } from "./install-flows.ts";
import type { NavinArchetype, NavinAuthoring, NavinCapabilityMap } from "./install-flows.ts";

export type NavinMode = "browser" | "local" | "cloud" | "static" | "hybrid";
export type NavinRuntime = "cloudflare" | "vercel" | "netlify" | "node";
/** `neon` is kept as an alias of `neon-http` for early adopters. */
export type NavinDatabase = "neon-http" | "neon" | "pg" | "pglite" | "memory" | "none";
export type NavinAuthAdapter = "better-auth" | "none" | "oidc";
export type NavinMailAdapter = "resend" | "cloudflare" | "smtp" | "console";
export type NavinStorageAdapter = "s3" | "local" | "memory";

export interface NavinConfig {
  /** Project display name (defaults to the project directory name). */
  name?: string;
  archetype?: NavinArchetype;
  flavor?: string;
  /** Domain studio id when archetype === "studio" (e.g. "wedding-planner"). */
  studio?: string;
  /** Selected horizontal/domain apps (domain studio apps are implied by `studio`). */
  apps?: string[];
  /** Authoring Suite mode: bundled in the deploy, dev-only or stripped. */
  authoring?: NavinAuthoring;
  /** 3-state capability lifecycle overlay (absent | staged | enabled). */
  capabilities?: NavinCapabilityMap;
  /** Relative path to a base config; profile files extend the root config. */
  extends?: string;
  mode: NavinMode;
  runtime: NavinRuntime;
  database: NavinDatabase;
  auth: {
    adapter: NavinAuthAdapter;
    methods?: {
      password?: boolean;
      magicLink?: boolean;
      passkey?: boolean;
      twoFactor?: boolean;
      otp?: boolean;
    };
    social?: string[];
    plugins?: {
      admin?: boolean;
      apiKeys?: boolean;
      sso?: boolean;
      scim?: boolean;
      mcp?: boolean;
    };
  };
  tenancy: {
    orgAboveProjects: true;
    personalOrg: boolean;
    teams: boolean;
    dynamicRoles: boolean;
  };
  sharing?: "tables" | "openfga" | "none";
  features?: {
    projects?: boolean;
    tasks?: boolean;
    billing?: false | "stripe" | "polar";
    notifications?: boolean;
    agents?: boolean;
    audit?: boolean;
    content?: false | "files" | "db";
    commerce?: boolean;
    admin?: boolean;
  };
  mail?: NavinMailAdapter;
  storage?: NavinStorageAdapter;
  ui?: {
    primitives?: "@navin_hill/ui-studio";
    theme?: string;
    /** Built-in ui-studio site template slug (website archetype). */
    template?: string;
  };
}

/** Identity helper for `navinhill.config.ts`. */
export function defineConfig<const T extends NavinConfig>(config: T): T {
  return config;
}

/** Preset over ports for each mode used by `navin init`. */
export const MODE_PRESETS: Record<NavinMode, NavinConfig> = {
  browser: {
    mode: "browser",
    runtime: "node",
    database: "pglite",
    auth: { adapter: "none" },
    tenancy: { orgAboveProjects: true, personalOrg: true, teams: true, dynamicRoles: true },
    sharing: "tables",
    features: {
      projects: true,
      tasks: true,
      notifications: true,
      audit: true,
      content: "files",
      agents: false,
      billing: false,
      commerce: false,
      admin: false,
    },
    mail: "console",
    storage: "memory",
  },
  local: {
    mode: "local",
    runtime: "node",
    database: "pglite",
    auth: { adapter: "better-auth", methods: { password: true } },
    tenancy: { orgAboveProjects: true, personalOrg: true, teams: true, dynamicRoles: true },
    sharing: "tables",
    features: {
      projects: true,
      tasks: true,
      notifications: true,
      audit: true,
      content: "files",
      agents: true,
      billing: false,
      commerce: false,
      admin: true,
    },
    mail: "console",
    storage: "local",
  },
  cloud: {
    mode: "cloud",
    runtime: "cloudflare",
    database: "neon-http",
    auth: { adapter: "better-auth", methods: { password: true }, plugins: { admin: true, apiKeys: true, mcp: true } },
    tenancy: { orgAboveProjects: true, personalOrg: true, teams: true, dynamicRoles: true },
    sharing: "tables",
    features: {
      projects: true,
      tasks: true,
      billing: "stripe",
      notifications: true,
      agents: true,
      audit: true,
      content: "db",
      commerce: true,
      admin: true,
    },
    mail: "resend",
    storage: "s3",
  },
  static: {
    mode: "static",
    runtime: "node",
    database: "none",
    auth: { adapter: "none" },
    tenancy: { orgAboveProjects: true, personalOrg: false, teams: false, dynamicRoles: false },
    sharing: "none",
    features: {
      projects: false,
      tasks: false,
      billing: false,
      notifications: false,
      agents: false,
      audit: false,
      content: "files",
      commerce: false,
      admin: false,
    },
    mail: "console",
    storage: "memory",
  },
  hybrid: {
    mode: "hybrid",
    runtime: "node",
    database: "pglite",
    auth: { adapter: "better-auth", methods: { password: true } },
    tenancy: { orgAboveProjects: true, personalOrg: true, teams: true, dynamicRoles: true },
    sharing: "tables",
    features: {
      projects: true,
      tasks: true,
      notifications: true,
      audit: true,
      content: "files",
      agents: true,
      billing: false,
      commerce: false,
      admin: false,
    },
    mail: "console",
    storage: "local",
  },
};

export interface ConfigIssue {
  severity: "error" | "warning";
  path: string;
  message: string;
}

/** Static validation shared by `navin doctor` and host boot code. */
export function validateConfig(config: NavinConfig): ConfigIssue[] {
  const issues: ConfigIssue[] = [];
  const effective = effectiveCoreAdapters(config);
  const database = effective.database === "neon" ? "neon-http" : effective.database;
  const auth = effective.auth;
  const mail = effective.mail;
  const runtime = effective.runtime;

  if (config.mode === "browser" && database !== "pglite" && database !== "memory" && database !== "none") {
    issues.push({
      severity: "error",
      path: "database",
      message: "Browser mode runs in-process and needs database \"pglite\" or \"memory\".",
    });
  }
  if (config.mode === "static" && database !== "none") {
    issues.push({
      severity: "warning",
      path: "database",
      message: "Static mode has no runtime database; prefer database \"none\".",
    });
  }
  if (config.mode === "cloud" && database === "pglite") {
    issues.push({
      severity: "error",
      path: "database",
      message: "Cloud mode needs a networked database: \"neon-http\" or \"pg\".",
    });
  }
  if (runtime === "cloudflare" && database === "pg") {
    issues.push({
      severity: "error",
      path: "database",
      message: "Cloudflare Workers cannot use node-postgres; use database \"neon-http\".",
    });
  }
  if (runtime !== "node" && database === "pglite") {
    issues.push({
      severity: "error",
      path: "database",
      message: "PGlite needs a Node/browser runtime; edge runtimes should use \"neon-http\".",
    });
  }
  if ((runtime === "vercel" || runtime === "netlify") && database === "neon-http") {
    issues.push({
      severity: "warning",
      path: "database",
      message: "Neon HTTP works, but node-postgres (\"pg\") is the recommended adapter on Vercel/Netlify.",
    });
  }
  if (config.features?.billing && config.mode !== "cloud") {
    issues.push({
      severity: "warning",
      path: "features.billing",
      message: "Billing webhooks need a public HTTPS endpoint; use cloud mode in production.",
    });
  }
  if (config.features?.agents && config.mode === "static") {
    issues.push({
      severity: "error",
      path: "features.agents",
      message: "Agents require a runtime database and cannot run in static mode.",
    });
  }
  if (config.features?.commerce && (config.mode === "static" || config.mode === "browser")) {
    issues.push({
      severity: "warning",
      path: "features.commerce",
      message: "Commerce checkout webhooks need a server; browser/static modes can only show a catalog.",
    });
  }
  if (config.features?.content === "db" && database === "none") {
    issues.push({
      severity: "error",
      path: "features.content",
      message: "Content DB adapter needs a database; use content \"files\" for static mode.",
    });
  }
  if (auth === "better-auth" && config.mode === "static") {
    issues.push({
      severity: "error",
      path: "auth.adapter",
      message: "Static mode cannot run Better Auth; use auth adapter \"none\".",
    });
  }
  if (mail === "cloudflare" && runtime !== "cloudflare") {
    issues.push({
      severity: "warning",
      path: "mail",
      message: "Cloudflare Email binding is only available on Cloudflare Workers.",
    });
  }
  if (config.auth.plugins?.scim && database === "neon-http") {
    issues.push({
      severity: "error",
      path: "auth.plugins.scim",
      message: "SCIM provisioning requires a transaction-capable driver (\"pg\", not \"neon-http\").",
    });
  }
  if (config.mode === "hybrid") {
    issues.push({
      severity: "warning",
      path: "mode",
      message: "Hybrid local-to-cloud sync is experimental; core local and cloud modes are production-ready.",
    });
  }
  issues.push(...installFlowIssues(config));
  return issues;
}