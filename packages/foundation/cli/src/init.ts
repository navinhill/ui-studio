import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  applyArchetypeDefaults,
  getArchetype,
  getSiteTemplate,
  MODE_PRESETS,
  renderEnvExample,
  resolveCapabilities,
  setCapability,
  SITE_TEMPLATES,
  validateConfig,
  type NavinAuthAdapter,
  type NavinAuthoring,
  type NavinCapabilityScope,
  type NavinDatabase,
  type NavinMailAdapter,
  type NavinMode,
  type NavinRuntime,
  type NavinStorageAdapter,
  type NavinConfig,
} from "@navin_hill/contracts";

import { parseCapabilitySpec, type CapabilityPatchSpec } from "./capabilities.ts";
import { CONFIG_FILE, PROFILES_DIR, configPathFor, packagesForConfig, renderConfigFile } from "./config.ts";
import { refreshScaffold, scaffoldProject, slugifyName } from "./scaffold.ts";

export interface InitOptions {
  cwd: string;
  directory?: string;
  name?: string;
  archetype?: string;
  flavor?: string;
  studio?: string;
  apps?: string[];
  authoring?: NavinAuthoring;
  template?: string;
  theme?: string;
  mode?: NavinMode;
  runtime?: NavinRuntime;
  database?: NavinDatabase;
  auth?: NavinAuthAdapter;
  mail?: NavinMailAdapter;
  storage?: NavinStorageAdapter;
  capabilities?: Array<CapabilityPatchSpec | string>;
  scopes?: Record<string, NavinCapabilityScope>;
  profile?: string;
  /** Only write navinhill.config.ts + .env.example (no project scaffold). */
  configOnly?: boolean;
  force?: boolean;
  dryRun?: boolean;
}

export interface InitResult {
  config: NavinConfig;
  path: string;
  written: boolean;
  packages: string[];
  nextSteps: string[];
  files: string[];
  name: string;
  archetype: string;
  port?: number;
}

function normalizeSpecs(specs: InitOptions["capabilities"]): CapabilityPatchSpec[] {
  return (specs ?? []).map((spec) => (typeof spec === "string" ? parseCapabilitySpec(spec) : spec));
}

/**
 * Scaffold a new navin project from an archetype + mode preset.
 * Writes navinhill.config.ts, .env.example, a runnable project scaffold and README.
 */
export async function initCommand(options: InitOptions): Promise<InitResult> {
  let inferredArchetype: string | undefined;
  let inferredStudio = options.studio;
  if (!options.archetype && options.template) {
    const tpl = getSiteTemplate(options.template);
    if (!tpl) {
      throw new Error(`Unknown template "${options.template}". Choose: ${SITE_TEMPLATES.map((entry) => entry.slug).join(", ")}`);
    }
    inferredArchetype = tpl.defaultArchetype;
    if (tpl.defaultArchetype === "studio" && !inferredStudio && tpl.domainStudio) {
      inferredStudio = tpl.domainStudio;
    }
  }
  const archetypeId = options.archetype ?? inferredArchetype ?? "apps";
  const archetype = getArchetype(archetypeId);
  if (!archetype) {
    throw new Error(`Unknown archetype "${archetypeId}". Choose: ${["apps", "website", "store", "tool", "ui-studio", "studio"].join(", ")}`);
  }
  const mode = options.mode ?? archetype.defaultMode;
  if (!(mode in MODE_PRESETS)) {
    throw new Error(`Unknown mode "${mode}". Choose: ${Object.keys(MODE_PRESETS).join(", ")}`);
  }
  if (options.authoring && !["bundled", "dev-only", "stripped"].includes(options.authoring)) {
    throw new Error(`Unknown authoring mode "${options.authoring}". Choose: bundled, dev-only, stripped.`);
  }
  const targetDir = options.directory ? path.resolve(options.cwd, options.directory) : options.cwd;
  const name = slugifyName(options.name ?? path.basename(targetDir));
  const base = structuredClone(MODE_PRESETS[mode]);
  let config = applyArchetypeDefaults(base, archetype.id, {
    name,
    flavor: options.flavor,
    studio: inferredStudio,
    apps: options.apps,
    authoring: options.authoring,
    template: options.template,
    theme: options.theme,
  });

  const currentState = (id: Parameters<typeof setCapability>[1], next: NavinConfig) => resolveCapabilities(next)[id].state;

  if (options.runtime) config = setCapability(config, "runtime", { state: "enabled", adapter: options.runtime });
  if (options.database) {
    if (options.database === "none") config = setCapability(config, "db", null);
    else {
      const state = currentState("db", config) === "absent" ? "enabled" : currentState("db", config);
      config = setCapability(config, "db", { state: state === "absent" ? "enabled" : state, adapter: options.database === "neon" ? "neon-http" : options.database });
    }
  }
  if (options.auth) config = setCapability(config, "auth", { state: "enabled", adapter: options.auth });
  if (options.mail) config = setCapability(config, "mail", { state: "enabled", adapter: options.mail });
  if (options.storage) config = setCapability(config, "storage", { state: "enabled", adapter: options.storage });

  for (const spec of normalizeSpecs(options.capabilities)) {
    const state = spec.state ?? (currentState(spec.id, config) === "absent" ? "staged" : currentState(spec.id, config));
    config = setCapability(config, spec.id, {
      state,
      ...(spec.adapter ? { adapter: spec.adapter } : {}),
      ...(spec.fallback ? { fallback: spec.fallback } : {}),
      ...(spec.scope ? { scope: spec.scope } : {}),
    });
  }
  for (const [id, scope] of Object.entries(options.scopes ?? {})) {
    const state = currentState(id as Parameters<typeof setCapability>[1], config);
    config = setCapability(config, id as Parameters<typeof setCapability>[1], { state, scope });
  }

  const errors = validateConfig(config).filter((issue) => issue.severity === "error");
  if (errors.length > 0) {
    throw new Error(`Invalid configuration:\n${errors.map((issue) => `  - ${issue.path}: ${issue.message}`).join("\n")}`);
  }

  const filePath = configPathFor(targetDir, CONFIG_FILE);
  if (existsSync(filePath) && !options.force && !options.dryRun) {
    throw new Error(`${filePath} already exists. Pass --force to overwrite.`);
  }

  let files: string[] = [];
  let port: number | undefined;
  if (!options.dryRun) {
    mkdirSync(targetDir, { recursive: true });
    if (options.configOnly) {
      writeFileSync(filePath, renderConfigFile(config), "utf8");
      writeFileSync(path.join(targetDir, ".env.example"), renderEnvExample(config), "utf8");
      files = [CONFIG_FILE, ".env.example"];
    } else {
      const scaffold = await scaffoldProject(config, targetDir, targetDir);
      files = scaffold.files;
      port = scaffold.port;
    }
    if (options.profile) {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(options.profile)) {
        throw new Error(`Invalid profile name "${options.profile}". Use lowercase letters, digits and dashes.`);
      }
      const profilePath = path.join(targetDir, PROFILES_DIR, `${options.profile}.ts`);
      mkdirSync(path.dirname(profilePath), { recursive: true });
      writeFileSync(profilePath, renderConfigFile({ name: options.profile }, { extends: "../navinhill.config.ts" }), "utf8");
      files.push(`${PROFILES_DIR}/${options.profile}.ts`);
      await refreshScaffold(targetDir);
    }
  }

  const packages = [...new Set(packagesForConfig(config).flatMap((hint) => hint.packages))];
  const staged = Object.values(resolveCapabilities(config)).filter((capability) => capability.state === "staged");
  const nextSteps: string[] = [];
  if (options.directory) nextSteps.push(`cd ${options.directory}`);
  nextSteps.push("pnpm install", "pnpm run doctor");
  const hasServer = config.mode !== "browser" && config.mode !== "static" && archetype.id !== "website";
  if (archetype.id === "tool") {
    if (resolveCapabilities(config).db.state !== "absent") nextSteps.push("pnpm migrate");
    nextSteps.push("pnpm start", "pnpm cli status");
  } else if (archetype.id === "website") {
    nextSteps.push("pnpm dev");
  } else if (hasServer) {
    if (config.mode === "local" || config.mode === "hybrid") nextSteps.push("pnpm migrate");
    nextSteps.push("pnpm build", "pnpm start");
  } else {
    nextSteps.push("pnpm dev");
  }
  if (staged.length > 0) {
    nextSteps.push(`Promote staged capabilities when ready: ${staged.map((capability) => `navin enable ${capability.id}`).join(" · ")}`);
  }
  return {
    config,
    path: filePath,
    written: !options.dryRun,
    packages,
    nextSteps,
    files,
    name,
    archetype: archetype.id,
    ...(port ? { port } : {}),
  };
}