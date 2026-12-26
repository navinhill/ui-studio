import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  defineConfig,
  MODE_PRESETS,
  type NavinConfig,
  validateConfig,
} from "@navin_hill/contracts";
import { createJiti } from "jiti";

export const CONFIG_FILE = "navinhill.config.ts";

let contractsAlias: string | null = null;
function resolveContractsEntry(): string {
  if (contractsAlias) return contractsAlias;
  try {
    contractsAlias = fileURLToPath(import.meta.resolve("@navin_hill/contracts"));
  } catch {
    contractsAlias = path.resolve(import.meta.dirname, "..", "..", "contracts", "src", "index.ts");
  }
  return contractsAlias;
}

/** Render a standalone `navinhill.config.ts` from a NavinConfig object. */
export function renderConfigFile(config: NavinConfig): string {
  const body = JSON.stringify(config, null, 2);
  return `import { defineConfig } from "@navin_hill/contracts";

export default defineConfig(${body});
`;
}

export function configPathFor(cwd: string, configFile = CONFIG_FILE): string {
  return path.isAbsolute(configFile) ? configFile : path.join(cwd, configFile);
}

/** Load `navinhill.config.ts` with jiti (TypeScript + workspace alias support). */
export async function loadConfig(cwd: string, configFile = CONFIG_FILE): Promise<{ config: NavinConfig; path: string }> {
  const file = configPathFor(cwd, configFile);
  if (!existsSync(file)) {
    throw new Error(`Config file not found: ${file}. Run "navin init" first.`);
  }
  let raw: string;
  try {
    raw = readFileSync(file, "utf8");
  } catch (error) {
    throw new Error(`Unable to read ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
  const jiti = createJiti(import.meta.url, {
    interopDefault: true,
    alias: { "@navin_hill/contracts": resolveContractsEntry() },
  });
  const module = (await jiti.import(file)) as { default?: unknown } | NavinConfig;
  const config = (module && typeof module === "object" && "default" in module ? module.default : module) as NavinConfig | undefined;
  if (!config || typeof config !== "object" || typeof (config as NavinConfig).mode !== "string") {
    throw new Error(`${file} must export default defineConfig({ ... })`);
  }
  return { config, path: file };
}

export interface PackageHint {
  feature: string;
  packages: string[];
}

/** Adapter + foundation packages needed for a config (install hint for init / doctor). */
export function packagesForConfig(config: NavinConfig): PackageHint[] {
  const out: PackageHint[] = [
    {
      feature: "foundation",
      packages: ["@navin_hill/contracts", "@navin_hill/db", "@navin_hill/core"],
    },
  ];
  const database = config.database === "neon" ? "neon-http" : config.database;
  const dbPackage =
    database === "neon-http"
      ? "@navin_hill/db-neon"
      : database === "pg"
        ? "@navin_hill/db-pg"
        : database === "pglite"
          ? "@navin_hill/db-pglite"
          : database === "memory"
            ? "@navin_hill/db-memory"
            : "@navin_hill/db-none";
  out.push({ feature: "database", packages: [dbPackage] });
  const runtimePackage = `@navin_hill/runtime-${config.runtime}`;
  out.push({ feature: "runtime", packages: [runtimePackage] });
  if (config.auth.adapter !== "none" || config.mode !== "static") {
    const authPackage =
      config.auth.adapter === "better-auth"
        ? "@navin_hill/auth-better-auth"
        : config.auth.adapter === "oidc"
          ? "@navin_hill/auth-oidc"
          : "@navin_hill/auth-none";
    out.push({ feature: "auth", packages: [authPackage] });
  }
  if (config.mail) out.push({ feature: "mail", packages: [`@navin_hill/mail-${config.mail}`] });
  if (config.storage) out.push({ feature: "storage", packages: [`@navin_hill/storage-${config.storage}`] });
  const features: string[] = [];
  if (config.features?.projects !== false && config.mode !== "static") features.push("@navin_hill/projects");
  if (config.features?.billing) features.push("@navin_hill/billing", `@navin_hill/billing-${config.features.billing}`);
  if (config.features?.notifications !== false && config.mode !== "static") {
    features.push("@navin_hill/notifications", "@navin_hill/notifications-webhook");
  }
  if (config.features?.agents) features.push("@navin_hill/agents", "@navin_hill/mcp");
  if (config.features?.audit !== false && config.mode !== "static") features.push("@navin_hill/audit");
  if (config.features?.content) {
    features.push("@navin_hill/content", config.features.content === "db" ? "@navin_hill/content-db" : "@navin_hill/content-files");
  }
  if (config.features?.commerce) features.push("@navin_hill/commerce");
  if (config.features?.admin) features.push("@navin_hill/admin");
  if (config.sharing === "openfga") features.push("@navin_hill/sharing-openfga");
  if (features.length > 0) out.push({ feature: "features", packages: [...new Set(features)] });
  if (config.mode !== "static") out.push({ feature: "http", packages: ["@navin_hill/http-hono"] });
  return out;
}

export { defineConfig, MODE_PRESETS, validateConfig };
export type { NavinConfig };
