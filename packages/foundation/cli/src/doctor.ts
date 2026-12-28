import {
  CAPABILITY_PORTS,
  getCapabilityAdapter,
  resolveCapabilities,
  validateConfig,
  type ConfigIssue,
  type EnvRequirement,
  type NavinCapabilityId,
  type NavinConfig,
  type ResolvedCapability,
} from "@navin_hill/contracts";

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
  profile?: string;
  config: NavinConfig;
  issues: ConfigIssue[];
  checks: DoctorCheck[];
  packages: string[];
  capabilities: Record<NavinCapabilityId, ResolvedCapability>;
}

type Env = Record<string, string | undefined>;

function envCheck(env: Env, requirement: EnvRequirement): DoctorCheck {
  const present = requirement.keys.filter((key) => Boolean(env[key]?.trim()));
  const ok = requirement.mode === "any" ? present.length > 0 : present.length === requirement.keys.length;
  return {
    name: requirement.label,
    ok,
    severity: "error",
    detail: ok
      ? `${requirement.mode === "any" ? present.join(" / ") : requirement.keys.join(", ")} set`
      : requirement.mode === "any"
        ? `Set one of: ${requirement.keys.join(", ")}`
        : `Missing: ${requirement.keys.filter((key) => !present.includes(key)).join(", ")}`,
  };
}

export async function doctorCommand(options: {
  cwd: string;
  env?: Env;
  configFile?: string;
  config?: NavinConfig;
}): Promise<DoctorResult> {
  const env = options.env ?? process.env;
  const loaded = options.config
    ? { config: options.config, path: options.configFile ?? "(inline)", profile: undefined as string | undefined }
    : await loadConfig(options.cwd, options.configFile);
  const config = loaded.config;
  const issues = validateConfig(config);
  const capabilities = resolveCapabilities(config);
  const checks: DoctorCheck[] = [];

  for (const port of CAPABILITY_PORTS) {
    const capability = capabilities[port.id];
    if (capability.state === "absent") continue;
    const adapterDef = getCapabilityAdapter(port, capability.adapter);
    const mockLabel = port.mock?.label;
    if (capability.state === "staged") {
      const fallback = capability.fallback === "hidden" ? (port.hidden?.label ?? "hidden") : (mockLabel ?? capability.activeAdapter);
      const detail =
        capability.fallback === "mock"
          ? `${capability.adapterLabel} installed, serving "${fallback}" until promoted (navin enable ${port.id})`
          : `${capability.adapterLabel} installed, UI hidden until promoted (navin enable ${port.id})`;
      checks.push({ name: `${port.label} (staged)`, ok: true, severity: "warning", detail });
      continue;
    }
    if (!adapterDef) continue;

    for (const requirement of adapterDef.env ?? []) checks.push(envCheck(env, requirement));

    if (port.id === "db" && capability.adapter === "pglite") {
      checks.push({
        name: "PGlite data directory",
        ok: true,
        severity: "warning",
        detail: env.PGLITE_DATA_DIR ? `${env.PGLITE_DATA_DIR}` : "Using default ./.data/navin (set PGLITE_DATA_DIR to override)",
      });
    }
    if (port.id === "auth" && capability.adapter === "better-auth") {
      checks.push({
        name: "Better Auth secret strength",
        ok: (env.BETTER_AUTH_SECRET ?? "").length >= 32,
        severity: "warning",
        detail: "Use at least 32 characters in production",
      });
      if (config.mode === "cloud") {
        checks.push({
          name: "Public app URL",
          ok: Boolean(env.APP_URL?.trim()),
          severity: "error",
          detail: env.APP_URL?.trim() ? "APP_URL set" : "Missing: APP_URL",
        });
      }
    }
    if (port.id === "mail" && capability.adapter === "cloudflare") {
      checks.push({
        name: "Cloudflare Email binding",
        ok: config.runtime === "cloudflare",
        severity: "error",
        detail: "Bind a send_email binding named EMAIL in wrangler.toml and pass it as createCloudflareMail({ binding })",
      });
    }
    if ((port.id === "billing" || port.id === "commerce") && config.mode !== "cloud") {
      checks.push({
        name: port.id === "billing" ? "Billing webhooks" : "Commerce webhooks",
        ok: false,
        severity: "warning",
        detail: config.mode === "browser" || config.mode === "static"
          ? "Checkout/webhooks need a server; browser and static modes can only show a catalog."
          : "Webhooks need a public HTTPS endpoint (cloud mode or a tunnel) in production",
      });
    }
    if (port.id === "agents") {
      checks.push({
        name: "MCP OAuth",
        ok: config.mode !== "static",
        severity: "warning",
        detail: "MCP OAuth discovery is served at /.well-known/oauth-authorization-server; register clients via /oauth/register",
      });
    }
    if (adapterDef.note && port.id !== "agents" && port.id !== "mail") {
      checks.push({ name: `${port.label} note`, ok: true, severity: "warning", detail: adapterDef.note });
    }
  }

  const packages = [...new Set(packagesForConfig(config).flatMap((hint) => hint.packages))];
  const hasErrors = issues.some((issue) => issue.severity === "error") || checks.some((check) => !check.ok && check.severity === "error");
  return {
    ok: !hasErrors,
    configPath: loaded.path,
    ...(loaded.profile ? { profile: loaded.profile } : {}),
    config,
    issues,
    checks,
    packages,
    capabilities,
  };
}

export function formatDoctor(result: DoctorResult): string {
  const counts = { enabled: 0, staged: 0, absent: 0 };
  for (const capability of Object.values(result.capabilities)) counts[capability.state] += 1;
  const active = CAPABILITY_PORTS.map((port) => result.capabilities[port.id])
    .filter((capability) => capability.state !== "absent")
    .map((capability) => `${capability.id}=${capability.state}(${capability.adapter}${capability.scope === "shared" ? ", shared" : ""})`);
  const lines: string[] = [
    `navin doctor - ${result.configPath}${result.profile ? ` (profile: ${result.profile})` : ""}`,
    `mode=${result.config.mode} runtime=${result.config.runtime} database=${result.capabilities.db.adapter} auth=${result.capabilities.auth.adapter}${result.config.archetype ? ` archetype=${result.config.archetype}` : ""}`,
    `capabilities: ${counts.enabled} enabled, ${counts.staged} staged, ${counts.absent} absent`,
    ...(active.length > 0 ? [`  ${active.join("  ")}`] : []),
    "",
  ];
  for (const issue of result.issues) lines.push(`  [${issue.severity}] ${issue.path}: ${issue.message}`);
  for (const check of result.checks) lines.push(`  [${check.ok ? "ok" : check.severity}] ${check.name}: ${check.detail}`);
  lines.push("", result.ok ? "Result: ready" : "Result: fix errors above");
  return lines.join("\n");
}