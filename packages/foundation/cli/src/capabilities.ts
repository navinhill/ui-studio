import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  CAPABILITY_IDS,
  CAPABILITY_PORTS,
  getCapabilityAdapter,
  getCapabilityPort,
  getSiteTemplate,
  mergeConfigs,
  resolveCapabilities,
  setCapability,
  SITE_TEMPLATES,
  validateConfig,
  type ConfigIssue,
  type NavinCapabilityConfig,
  type NavinCapabilityFallback,
  type NavinCapabilityId,
  type NavinCapabilityScope,
  type NavinCapabilityState,
  type NavinConfig,
  type ResolvedCapability,
  type SiteTemplateDefinition,
} from "@navin_hill/contracts";

import { CONFIG_FILE, PROFILES_DIR, configPathFor, listProfileFiles, loadConfig, renderConfigFile, writeConfigFile } from "./config.ts";
import { refreshScaffold } from "./scaffold.ts";

export interface CapabilityPatchSpec {
  id: NavinCapabilityId;
  state?: NavinCapabilityState;
  adapter?: string;
  fallback?: NavinCapabilityFallback;
  scope?: NavinCapabilityScope;
}

const STATES: readonly NavinCapabilityState[] = ["absent", "staged", "enabled"];
const FALLBACKS: readonly NavinCapabilityFallback[] = ["mock", "hidden"];
const SCOPES: readonly NavinCapabilityScope[] = ["per-profile", "shared"];

/**
 * Parse a capability spec: `port[=state[:adapter[:fallback]]][@scope]`
 * Examples: `billing=enabled:stripe`, `telemetry=staged::hidden`, `auth@shared`, `db=absent`.
 */
export function parseCapabilitySpec(input: string): CapabilityPatchSpec {
  const raw = input.trim();
  if (!raw) throw new Error("Empty capability spec.");
  let scope: NavinCapabilityScope | undefined;
  let body = raw;
  const at = body.lastIndexOf("@");
  if (at > 0) {
    const scopeText = body.slice(at + 1);
    if (!(SCOPES as readonly string[]).includes(scopeText)) throw new Error(`Unknown scope "${scopeText}". Choose: ${SCOPES.join(", ")}.`);
    scope = scopeText as NavinCapabilityScope;
    body = body.slice(0, at);
  }
  const eq = body.indexOf("=");
  const target = eq >= 0 ? body.slice(0, eq) : body;
  const value = eq >= 0 ? body.slice(eq + 1) : undefined;
  const resolved = resolveCapabilityTarget(target);
  const spec: CapabilityPatchSpec = { id: resolved.port, ...(resolved.adapter ? { adapter: resolved.adapter } : {}) };
  if (value !== undefined && value.length > 0) {
    const [stateText, adapterText, fallbackText] = value.split(":");
    if (stateText) {
      if (!(STATES as readonly string[]).includes(stateText)) throw new Error(`Unknown state "${stateText}". Choose: ${STATES.join(", ")}.`);
      spec.state = stateText as NavinCapabilityState;
    }
    if (adapterText) spec.adapter = adapterText;
    if (fallbackText) {
      if (!(FALLBACKS as readonly string[]).includes(fallbackText)) throw new Error(`Unknown fallback "${fallbackText}". Choose: ${FALLBACKS.join(", ")}.`);
      spec.fallback = fallbackText as NavinCapabilityFallback;
    }
  }
  if (scope) spec.scope = scope;
  return spec;
}

/** Resolve a wrapper package or adapter alias to its capability port (and adapter when implied). */
export function resolveCapabilityTarget(target: string): { port: NavinCapabilityId; adapter?: string } {
  if ((CAPABILITY_IDS as readonly string[]).includes(target)) return { port: target as NavinCapabilityId };
  const matches: Array<{ port: NavinCapabilityId; adapter: string }> = [];
  for (const port of CAPABILITY_PORTS) {
    for (const adapter of port.adapters) {
      if (adapter.packages.includes(target) || adapter.id === target) matches.push({ port: port.id, adapter: adapter.id });
    }
  }
  const unique = [...new Map(matches.map((match) => [`${match.port}:${match.adapter}`, match])).values()];
  if (unique.length === 1) return { port: unique[0]!.port, adapter: unique[0]!.adapter };
  if (unique.length > 1) {
    throw new Error(
      `"${target}" matches multiple capabilities: ${unique.map((m) => `${m.port} (${m.adapter})`).join(", ")}. Name the capability port instead.`,
    );
  }
  throw new Error(`Unknown capability or package "${target}". Capabilities: ${CAPABILITY_IDS.join(", ")}.`);
}

export interface CapabilityMutationOptions {
  cwd: string;
  target: string;
  configFile?: string;
  adapter?: string;
  state?: NavinCapabilityState;
  scope?: NavinCapabilityScope;
  fallback?: NavinCapabilityFallback;
  force?: boolean;
  dryRun?: boolean;
}

export interface CapabilityMutationResult {
  path: string;
  written: boolean;
  config: NavinConfig;
  capability: ResolvedCapability;
  before: ResolvedCapability;
  packages: string[];
  issues: ConfigIssue[];
  removed: boolean;
}

function formatIssues(issues: ConfigIssue[]): string {
  return issues
    .filter((issue) => issue.severity === "error")
    .map((issue) => `  - ${issue.path}: ${issue.message}`)
    .join("\n");
}

async function runMutation(options: CapabilityMutationOptions, mode: "add" | "enable" | "stage" | "remove"): Promise<CapabilityMutationResult> {
  const loaded = await loadConfig(options.cwd, options.configFile ?? CONFIG_FILE);
  const spec = parseCapabilitySpec(options.target);
  const port = getCapabilityPort(spec.id);
  if (!port) throw new Error(`Unknown capability "${spec.id}".`);
  const before = resolveCapabilities(loaded.config)[spec.id];
  if (mode === "remove" && before.state === "enabled" && !options.force) {
    throw new Error(`Cannot remove "${spec.id}": it is enabled. Stage it first (navin stage ${spec.id}) or pass --force.`);
  }

  let next: NavinConfig;
  let removed = false;
  if (mode === "remove") {
    next = setCapability(loaded.config, spec.id, null);
    removed = true;
  } else {
    const state: NavinCapabilityState = options.state ?? spec.state ?? (mode === "enable" ? "enabled" : "staged");
    const adapter = options.adapter ?? spec.adapter ?? (mode === "add" && before.state === "absent" && before.adapter === "none" ? port.defaultAdapter : undefined);
    const fallback = options.fallback ?? spec.fallback;
    const scope = options.scope ?? spec.scope;
    next = setCapability(loaded.config, spec.id, {
      state,
      ...(adapter ? { adapter } : {}),
      ...(fallback ? { fallback } : {}),
      ...(scope ? { scope } : {}),
    });
  }

  const issues = validateConfig(next);
  const errors = issues.filter((issue) => issue.severity === "error");
  if (errors.length > 0) {
    if (!(mode === "remove" && options.force)) {
      const prefix = mode === "remove" ? `Cannot remove "${spec.id}"` : `Invalid capability change for "${spec.id}"`;
      throw new Error(`${prefix}:\n${formatIssues(errors)}${mode === "remove" ? "\nRemove the dependent capabilities first, or pass --force." : ""}`);
    }
  }

  let written = false;
  if (!options.dryRun) {
    const targetConfigFile = options.configFile ?? CONFIG_FILE;
    writeConfigFile(options.cwd, next, { configFile: targetConfigFile });
    written = true;
    if (targetConfigFile === CONFIG_FILE) {
      try {
        await refreshScaffold(options.cwd);
      } catch {
        /* scaffold refresh is best-effort for config-only projects */
      }
    }
  }
  const capability = resolveCapabilities(next)[spec.id];
  return {
    path: loaded.path,
    written,
    config: next,
    capability,
    before,
    packages: capability.state === "absent" ? [] : capability.packages,
    issues,
    removed,
  };
}

/** `navin add <capability|package> [--adapter ...] [--state staged|enabled] [--fallback mock|hidden] [--scope ...]` (default: staged). */
export function addCapabilityCommand(options: CapabilityMutationOptions): Promise<CapabilityMutationResult> {
  return runMutation(options, "add");
}

/** `navin enable <capability|package>` — promote a capability to enabled. */
export function enableCapabilityCommand(options: CapabilityMutationOptions): Promise<CapabilityMutationResult> {
  return runMutation(options, "enable");
}

/** `navin stage <capability|package>` — keep the adapter installed with a deterministic fallback. */
export function stageCapabilityCommand(options: CapabilityMutationOptions): Promise<CapabilityMutationResult> {
  return runMutation(options, "stage");
}

/** `navin remove <capability|package> [--force]` — set capability state to absent. */
export function removeCapabilityCommand(options: CapabilityMutationOptions): Promise<CapabilityMutationResult> {
  return runMutation(options, "remove");
}

/* ------------------------------ Templates --------------------------------- */

export interface AttachTemplateOptions {
  cwd: string;
  slug: string;
  configFile?: string;
  theme?: string;
  dryRun?: boolean;
}

export interface AttachTemplateResult {
  path: string;
  written: boolean;
  config: NavinConfig;
  template: SiteTemplateDefinition;
  packages: string[];
  issues: ConfigIssue[];
}

/** `navin add template:<slug> [--theme <preset>]` — attach a compatible site template to an existing project. */
export async function attachTemplateCommand(options: AttachTemplateOptions): Promise<AttachTemplateResult> {
  const tpl = getSiteTemplate(options.slug);
  if (!tpl) {
    throw new Error(`Unknown template "${options.slug}". Choose: ${SITE_TEMPLATES.map((entry) => entry.slug).join(", ")}.`);
  }
  const loaded = await loadConfig(options.cwd, options.configFile ?? CONFIG_FILE);
  if (loaded.config.archetype && !tpl.compatibleArchetypes.includes(loaded.config.archetype)) {
    throw new Error(
      `Template "${tpl.slug}" is not compatible with archetype "${loaded.config.archetype}". Compatible archetypes: ${tpl.compatibleArchetypes.join(", ")}.`,
    );
  }
  const next: NavinConfig = {
    ...loaded.config,
    ui: {
      ...loaded.config.ui,
      template: tpl.slug,
      theme: options.theme ?? tpl.suggestedPreset,
    },
  };
  const issues = validateConfig(next);
  const errors = issues.filter((issue) => issue.severity === "error");
  if (errors.length > 0) {
    throw new Error(`Invalid template change for "${tpl.slug}":\n${formatIssues(errors)}`);
  }
  let written = false;
  if (!options.dryRun) {
    const targetConfigFile = options.configFile ?? CONFIG_FILE;
    writeConfigFile(options.cwd, next, { configFile: targetConfigFile });
    written = true;
    if (targetConfigFile === CONFIG_FILE) {
      try {
        await refreshScaffold(options.cwd);
      } catch {
        /* scaffold refresh is best-effort for config-only projects */
      }
    }
  }
  return {
    path: loaded.path,
    written,
    config: next,
    template: tpl,
    packages: ["@navin_hill/ui-studio-templates", "@navin_hill/ui-studio-motion", "motion"],
    issues,
  };
}

/* ------------------------------ Profiles ---------------------------------- */

export interface ProfileAddOptions {
  cwd: string;
  name: string;
  theme?: string;
  apps?: string[];
  authoring?: "bundled" | "dev-only" | "stripped";
  capabilitySpecs?: CapabilityPatchSpec[];
  dryRun?: boolean;
  force?: boolean;
}

export interface ProfileAddResult {
  path: string;
  written: boolean;
  config: NavinConfig;
  override: Partial<NavinConfig>;
  issues: ConfigIssue[];
}

/** `navin profile add <name> [--theme ...] [--apps a,b] [--capability port=state[:adapter]]` — Pattern A profile extending the root config. */
export async function profileAddCommand(options: ProfileAddOptions): Promise<ProfileAddResult> {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(options.name)) {
    throw new Error(`Invalid profile name "${options.name}". Use lowercase letters, digits and dashes.`);
  }
  const base = await loadConfig(options.cwd, CONFIG_FILE);
  const override: Partial<NavinConfig> = { name: options.name };
  if (options.theme) override.ui = { theme: options.theme };
  if (options.apps) override.apps = [...options.apps];
  if (options.authoring) override.authoring = options.authoring;
  if (options.capabilitySpecs && options.capabilitySpecs.length > 0) {
    const capabilities: Partial<Record<NavinCapabilityId, NavinCapabilityConfig>> = {};
    for (const spec of options.capabilitySpecs) {
      const port = getCapabilityPort(spec.id);
      if (!port) throw new Error(`Unknown capability "${spec.id}".`);
      const entry: NavinCapabilityConfig = { state: spec.state ?? "enabled" };
      if (spec.adapter) {
        if (!getCapabilityAdapter(port, spec.adapter)) {
          throw new Error(`Unknown adapter "${spec.adapter}" for capability "${spec.id}". Choose: ${port.adapters.map((a) => a.id).join(", ")}.`);
        }
        entry.adapter = spec.adapter;
      }
      if (spec.fallback) entry.fallback = spec.fallback;
      if (spec.scope) entry.scope = spec.scope;
      capabilities[spec.id] = entry;
    }
    override.capabilities = capabilities;
  }
  const merged = mergeConfigs(base.config, override);
  const issues = validateConfig(merged);
  const errors = issues.filter((issue) => issue.severity === "error");
  if (errors.length > 0 && !options.force) {
    throw new Error(`Invalid profile "${options.name}":\n${formatIssues(errors)}`);
  }
  const profilePath = path.join(options.cwd, PROFILES_DIR, `${options.name}.ts`);
  if (existsSync(profilePath) && !options.force) {
    throw new Error(`${profilePath} already exists. Pass --force to overwrite.`);
  }
  const source = renderConfigFile(override, { extends: "../navinhill.config.ts" });
  let written = false;
  if (!options.dryRun) {
    mkdirSync(path.dirname(profilePath), { recursive: true });
    writeFileSync(profilePath, source, "utf8");
    written = true;
    try {
      await refreshScaffold(options.cwd);
    } catch {
      /* scaffold refresh is best-effort for config-only projects */
    }
  }
  return { path: profilePath, written, config: merged, override, issues };
}

export interface ProfileSummary {
  name: string;
  path: string;
  config: NavinConfig;
  theme?: string;
  studio?: string;
  mode: NavinConfig["mode"];
  apps: string[];
  capabilities: Record<string, { state: string; adapter: string; scope: string }>;
}

/** `navin profile list` — resolve every profiles/*.ts on top of the root config. */
export async function profileListCommand(cwd: string): Promise<ProfileSummary[]> {
  const out: ProfileSummary[] = [];
  for (const name of listProfileFiles(cwd)) {
    const loaded = await loadConfig(cwd, path.join(PROFILES_DIR, `${name}.ts`));
    const caps = resolveCapabilities(loaded.config);
    out.push({
      name,
      path: loaded.path,
      config: loaded.config,
      mode: loaded.config.mode,
      apps: [...(loaded.config.apps ?? [])],
      capabilities: Object.fromEntries(Object.values(caps).map((cap) => [cap.id, { state: cap.state, adapter: cap.adapter, scope: cap.scope }])),
      ...(loaded.config.ui?.theme ? { theme: loaded.config.ui.theme } : {}),
      ...(loaded.config.studio ? { studio: loaded.config.studio } : {}),
    });
  }
  return out;
}

/** Read the raw base config file text (used by the interactive wizard / doctor context). */
export function readRootConfigFile(cwd: string): string | undefined {
  const file = configPathFor(cwd, CONFIG_FILE);
  return existsSync(file) ? readFileSync(file, "utf8") : undefined;
}