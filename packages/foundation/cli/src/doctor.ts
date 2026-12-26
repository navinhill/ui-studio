import { type ConfigIssue, type NavinConfig, validateConfig } from "@navin_hill/contracts";

import { loadConfig, packagesForConfig } from "./config.ts";

export interface DoctorCheck {
  name: string;
  ok: boolean;
  detail: string;
  severity: "error" | "warning";
}

export interface DoctorResult {
  ok: boolean;
  configPath: string;
  config: NavinConfig;
  issues: ConfigIssue[];
  checks: DoctorCheck[];
  packages: string[];
}

type Env = Record<string, string | undefined>;

function checkEnv(env: Env, keys: readonly string[], label: string, alternatives = false): DoctorCheck {
  const present = keys.filter((key) => Boolean(env[key]?.trim()));
  const ok = alternatives ? present.length > 0 : present.length === keys.length;
  return {
    name: label,
    ok,
    severity: "error",
    detail: ok
      ? `${alternatives ? present.join(" / ") : keys.join(", ")} set`
      : alternatives
        ? `Set one of: ${keys.join(", ")}`
        : `Missing: ${keys.filter((key) => !present.includes(key)).join(", ")}`,
  };
}

export async function doctorCommand(options: { cwd: string; env?: Env; configFile?: string; config?: NavinConfig }): Promise<DoctorResult> {
  const env = options.env ?? process.env;
  const loaded = options.config
    ? { config: options.config, path: options.configFile ?? "(inline)" }
    : await loadConfig(options.cwd, options.configFile);
  const config = loaded.config;
  const issues = validateConfig(config);
  const checks: DoctorCheck[] = [];

  const database = config.database === "neon" ? "neon-http" : config.database;
  if (database === "neon-http") checks.push(checkEnv(env, ["DATABASE_URL"], "Neon connection string"));
  else if (database === "pg") checks.push(checkEnv(env, ["DATABASE_URL"], "Postgres connection string"));
  else if (database === "pglite") {
    checks.push({
      name: "PGlite data directory",
      ok: true,
      severity: "warning",
      detail: env.PGLITE_DATA_DIR ? `${env.PGLITE_DATA_DIR}` : "Using default ./.data/navin (set PGLITE_DATA_DIR to override)",
    });
  }
  if (config.auth.adapter === "better-auth") {
    checks.push(checkEnv(env, ["BETTER_AUTH_SECRET"], "Better Auth secret"));
    checks.push({
      name: "Better Auth secret strength",
      ok: (env.BETTER_AUTH_SECRET ?? "").length >= 32,
      severity: "warning",
      detail: "Use at least 32 characters in production",
    });
    if (config.mode === "cloud") checks.push(checkEnv(env, ["APP_URL"], "Public app URL", false));
  }
  if (config.auth.adapter === "oidc") {
    checks.push(checkEnv(env, ["OIDC_ISSUER", "OIDC_AUDIENCE"], "OIDC issuer + audience"));
  }
  if (config.mail === "resend") checks.push(checkEnv(env, ["RESEND_API_KEY"], "Resend API key"));
  if (config.mail === "smtp") checks.push(checkEnv(env, ["SMTP_URL", "SMTP_HOST"], "SMTP connection", true));
  if (config.mail === "cloudflare") {
    checks.push({
      name: "Cloudflare Email binding",
      ok: config.runtime === "cloudflare",
      severity: "error",
      detail: "Bind a send_email binding named EMAIL in wrangler.toml and pass it as createCloudflareMail({ binding })",
    });
  }
  const billing = config.features?.billing;
  if (billing === "stripe") {
    checks.push(checkEnv(env, ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"], "Stripe billing keys"));
  } else if (billing === "polar") {
    checks.push(checkEnv(env, ["POLAR_ACCESS_TOKEN", "POLAR_WEBHOOK_SECRET"], "Polar billing keys"));
  }
  if (config.storage === "s3") {
    checks.push(checkEnv(env, ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"], "S3-compatible storage"));
  }
  if (config.features?.agents && config.auth.plugins?.mcp !== false) {
    checks.push({
      name: "MCP OAuth",
      ok: config.mode !== "static",
      severity: "warning",
      detail: "MCP OAuth discovery is served at /.well-known/oauth-authorization-server; register clients via /oauth/register",
    });
  }
  if (config.features?.billing && config.mode !== "cloud") {
    checks.push({
      name: "Billing webhooks",
      ok: false,
      severity: "warning",
      detail: "Billing needs a public HTTPS webhook endpoint (cloud mode or a tunnel) in production",
    });
  }
  const packages = packagesForConfig(config).flatMap((hint) => hint.packages);
  const hasErrors = issues.some((issue) => issue.severity === "error") || checks.some((check) => !check.ok && check.severity === "error");
  return { ok: !hasErrors, configPath: loaded.path, config, issues, checks, packages };
}

export function formatDoctor(result: DoctorResult): string {
  const lines: string[] = [`navin doctor · ${result.configPath}`, `mode=${result.config.mode} runtime=${result.config.runtime} database=${result.config.database} auth=${result.config.auth.adapter}`, ""];
  for (const issue of result.issues) {
    lines.push(`  [${issue.severity}] ${issue.path}: ${issue.message}`);
  }
  for (const check of result.checks) {
    lines.push(`  [${check.ok ? "ok" : check.severity}] ${check.name}: ${check.detail}`);
  }
  lines.push("", result.ok ? "Result: ready" : "Result: fix errors above");
  return lines.join("\n");
}
