import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  defineConfig,
  MODE_PRESETS,
  mergeConfigs,
  planPackages,
  renderNavinConfigSource,
  type NavinConfig,
  type RenderConfigOptions,
  validateConfig,
} from "@navin_hill/contracts";
import { createJiti } from "jiti";

export const CONFIG_FILE = "navinhill.config.ts";
export const PROFILES_DIR = "profiles";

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

/** Render a standalone navinhill.config.ts (or a profile extending the root config). */
export function renderConfigFile(config: NavinConfig | Partial<NavinConfig>, options: RenderConfigOptions = {}): string {
  return renderNavinConfigSource(config, options);
}

export function configPathFor(cwd: string, configFile = CONFIG_FILE): string {
  return path.isAbsolute(configFile) ? configFile : path.join(cwd, configFile);
}

async function importConfigFile(file: string): Promise<unknown> {
  let raw: string;
  try {
    raw = readFileSync(file, "utf8");
  } catch (error) {
    throw new Error(`Unable to read ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
  void raw;
  const jiti = createJiti(import.meta.url, {
    interopDefault: true,
    alias: { "@navin_hill/contracts": resolveContractsEntry() },
    // Always read the current config from disk: CLI mutations rewrite navinhill.config.ts in place.
    fsCache: false,
    moduleCache: false,
  });
  const module = (await jiti.import(file)) as { default?: unknown } | NavinConfig;
  return module && typeof module === "object" && "default" in module ? module.default : module;
}

async function loadConfigChain(file: string, seen: Set<string>): Promise<NavinConfig> {
  const resolvedFile = path.resolve(file);
  if (seen.has(resolvedFile)) {
    throw new Error(`Circular config extends chain: ${[...seen, resolvedFile].join(" -> ")}`);
  }
  seen.add(resolvedFile);
  const raw = (await importConfigFile(resolvedFile)) as (Partial<NavinConfig> & { extends?: unknown }) | undefined;
  if (!raw || typeof raw !== "object") {
    throw new Error(`${resolvedFile} must export default defineConfig({ ... })`);
  }
  if (typeof raw.extends === "string" && raw.extends.trim()) {
    const basePath = path.resolve(path.dirname(resolvedFile), raw.extends);
    const base = await loadConfigChain(basePath, seen);
    const merged = mergeConfigs(base, raw as Partial<NavinConfig>);
    if (typeof merged.mode !== "string") {
      throw new Error(`${resolvedFile} must export default defineConfig({ ... })`);
    }
    return merged;
  }
  if (typeof raw.mode !== "string") {
    throw new Error(`${resolvedFile} must export default defineConfig({ ... })`);
  }
  return raw as NavinConfig;
}

/** Load navinhill.config.ts (or a profiles/*.ts file) with jiti and resolve `extends` chains. */
export async function loadConfig(
  cwd: string,
  configFile = CONFIG_FILE,
): Promise<{ config: NavinConfig; path: string; profile?: string }> {
  const file = configPathFor(cwd, configFile);
  if (!existsSync(file)) {
    throw new Error(`Config file not found: ${file}. Run "navin init" first.`);
  }
  const config = await loadConfigChain(file, new Set());
  const profile = profileNameFor(cwd, file);
  return { config, path: file, ...(profile ? { profile } : {}) };
}

/** Returns the profile slug when the config file lives under profiles/. */
export function profileNameFor(cwd: string, file: string): string | undefined {
  const profilesDir = path.resolve(cwd, PROFILES_DIR);
  const resolved = path.resolve(file);
  if (path.dirname(resolved) !== profilesDir) return undefined;
  return path.basename(resolved).replace(/\.(ts|mts|js|mjs)$/, "");
}

/** Last CLI flag value for the config file: --profile <name> resolves to profiles/<name>.ts. */
export function configFileFromFlags(cwd: string, flags: Record<string, string | boolean>): string | undefined {
  const explicit = typeof flags.config === "string" ? flags.config : undefined;
  const profile = typeof flags.profile === "string" ? flags.profile : undefined;
  if (explicit && profile) throw new Error("Pass either --config or --profile, not both.");
  if (profile) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(profile)) throw new Error(`Invalid profile name "${profile}". Use lowercase letters, digits and dashes.`);
    return path.join(PROFILES_DIR, `${profile}.ts`);
  }
  return explicit;
}

export function writeConfigFile(targetDir: string, config: NavinConfig, options: RenderConfigOptions & { configFile?: string } = {}): string {
  const filePath = configPathFor(targetDir, options.configFile ?? CONFIG_FILE);
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, renderConfigFile(config, options), "utf8");
  return filePath;
}

export function listProfileFiles(cwd: string): string[] {
  const dir = path.resolve(cwd, PROFILES_DIR);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => /\.(ts|mts)$/.test(name))
    .sort()
    .map((name) => name.replace(/\.(ts|mts)$/, ""));
}

export interface PackageHint {
  feature: string;
  packages: string[];
}

/** Adapter + foundation packages needed for a config (install hint for init / doctor). */
export function packagesForConfig(config: NavinConfig): PackageHint[] {
  return planPackages(config)
    .filter((entry) => entry.packages.length > 0)
    .map((entry) => ({ feature: entry.port, packages: [...entry.packages] }));
}

export { defineConfig, MODE_PRESETS, validateConfig };
export type { NavinConfig };