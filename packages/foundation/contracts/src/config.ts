export type NavinMode = "browser" | "local" | "cloud" | "static" | "hybrid";
export type NavinRuntime = "cloudflare" | "vercel" | "netlify" | "node";
export type NavinDatabase = "neon" | "pg" | "pglite" | "memory" | "none";
export type NavinAuthAdapter = "better-auth" | "none" | "oidc";
export type NavinMailAdapter = "resend" | "cloudflare" | "smtp" | "console";
export type NavinStorageAdapter = "s3" | "local" | "memory";

export interface NavinConfig {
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
  };
}

/** Identity helper for `navinhill.config.ts`. */
export function defineConfig<const T extends NavinConfig>(config: T): T {
  return config;
}
