import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";

import type {
  NavinAuthAdapter,
  NavinAuthoring,
  NavinCapabilityFallback,
  NavinCapabilityScope,
  NavinCapabilityState,
  NavinConfig,
  NavinDatabase,
  NavinMailAdapter,
  NavinMode,
  NavinRuntime,
  NavinStorageAdapter,
} from "@navin_hill/contracts";
import { resolveCapabilities } from "@navin_hill/contracts";

import {
  addCapabilityCommand,
  attachTemplateCommand,
  enableCapabilityCommand,
  parseCapabilitySpec,
  profileAddCommand,
  profileListCommand,
  removeCapabilityCommand,
  stageCapabilityCommand,
  type CapabilityMutationResult,
} from "./capabilities.ts";
import { CONFIG_FILE, configFileFromFlags, loadConfig } from "./config.ts";
import { doctorCommand, formatDoctor } from "./doctor.ts";
import { initCommand } from "./init.ts";
import { migrateCommand } from "./migrate.ts";
import { refreshScaffold, slugifyName } from "./scaffold.ts";
import { runInitWizard } from "./wizard.ts";

export * from "./config.ts";
export * from "./doctor.ts";
export * from "./init.ts";
export * from "./migrate.ts";
export * from "./capabilities.ts";
export * from "./scaffold.ts";
export { runInitWizard } from "./wizard.ts";

const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string };
export const CLI_VERSION = packageJson.version;

export interface CliIo {
  stdout?: (line: string) => void;
  stderr?: (line: string) => void;
  cwd?: string;
  env?: Record<string, string | undefined>;
  /** Injectable prompt for tests / non-TTY interactive flows. */
  ask?: (question: string) => Promise<string>;
}

export interface ParsedArgs {
  command: string | undefined;
  positional: string[];
  flags: Record<string, string | boolean>;
  /** Repeated flag values, in order. */
  lists: Record<string, string[]>;
}

export function parseArgs(argv: readonly string[]): ParsedArgs {
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  const lists: Record<string, string[]> = {};
  let command: string | undefined;
  const record = (key: string, value: string) => {
    lists[key] = [...(lists[key] ?? []), value];
    flags[key] = value;
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]!;
    if (arg === "--") break;
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      if (eq > 0) {
        record(arg.slice(2, eq), arg.slice(eq + 1));
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith("-")) {
          record(key, next);
          i += 1;
        } else {
          flags[key] = true;
          lists[key] = [...(lists[key] ?? []), "true"];
        }
      }
    } else if (arg.startsWith("-") && arg.length === 2 && arg !== "-i" && arg !== "-h") {
      flags[arg.slice(1)] = true;
    } else if (!command) {
      command = arg;
    } else {
      positional.push(arg);
    }
  }
  return { command, positional, flags, lists };
}

const HELP = `navin — @navin_hill platform CLI (install flows + operations)

Usage:
  navin init [dir] [--archetype apps|website|store|tool|ui-studio|studio] [--flavor <id>]
             [--studio <domain-studio>] [--apps a,b,c] [--template <slug>] [--theme <preset>]
             [--authoring bundled|dev-only|stripped]
             [--mode browser|local|cloud|static|hybrid] [--runtime cloudflare|vercel|netlify|node]
             [--database neon-http|pg|pglite|memory|none] [--auth better-auth|none|oidc]
             [--mail resend|cloudflare|smtp|console] [--storage s3|local|memory]
             [--capability <port=state[:adapter[:fallback]][@scope]>]... [--scope <port>=shared|per-profile]...
             [--profile <name>] [--config-only] [--interactive] [--force] [--dry-run] [--json]
  navin add <capability|package|template:<slug>> [--state staged|enabled] [--adapter <id>] [--fallback mock|hidden]
             [--scope shared|per-profile] [--theme <preset>] [--config <file> | --profile <name>] [--dry-run] [--json]
  navin enable <capability|package> [--adapter <id>] [--scope ...] [--config|--profile] [--json]
  navin stage <capability|package> [--fallback mock|hidden] [--config|--profile] [--json]
  navin remove <capability|package> [--force] [--config|--profile] [--json]
  navin profile add <name> [--theme <preset>] [--apps a,b] [--authoring <mode>]
             [--capability <port=state[:adapter]>]... [--force] [--dry-run] [--json]
  navin profile list [--json]
  navin scaffold [--config <file> | --profile <name>] [--json]
  navin migrate [--config navinhill.config.ts | --profile <name>] [--data-dir ./.data/navin] [--json]
  navin doctor [--config navinhill.config.ts | --profile <name>] [--json]
  navin help | navin --version

Archetypes:
  apps        Web app, desktop shell or PWA with selected horizontal apps
  website     Marketing/blog/portfolio/docs site from a built-in ui-studio template
  store       Self-hosted or headless storefront (catalog, cart, checkout)
  tool        Headless CLI / REST API / MCP server / SDK (no UI chrome)
  ui-studio   Self-install or fork of ui-studio (theme authoring, white-label, registry)
  studio      Domain Studio (e.g. wedding-planner) + shared control plane + client profiles

Capability lifecycle (16 ports):
  absent  -> not installed
  staged  -> adapter installed + deterministic fallback (mock | hidden); navin enable <port> promotes
  enabled -> live adapter; env keys validated by navin doctor

Examples:
  navin init my-app --archetype studio --studio wedding-planner --capability billing=enabled:stripe@shared
  navin init site --template morph
  navin add template:hive
  navin add agents --staged --fallback hidden
  navin enable mail --adapter resend
  navin profile add north --theme brand-notion --apps mail,mission-control`;

function stringFlag(flags: Record<string, string | boolean>, key: string): string | undefined {
  const value = flags[key];
  return typeof value === "string" ? value : undefined;
}

function booleanFlag(flags: Record<string, string | boolean>, key: string): boolean {
  return flags[key] === true || flags[key] === "true";
}

function listFlag(parsed: ParsedArgs, key: string): string[] {
  return (parsed.lists[key] ?? []).filter((entry) => entry !== "true");
}

function csv(value: string | undefined): string[] | undefined {
  if (!value) return undefined;
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function parseScopes(entries: string[]): Record<string, NavinCapabilityScope> {
  const scopes: Record<string, NavinCapabilityScope> = {};
  for (const entry of entries) {
    const [port, scope] = entry.split("=");
    if (!port || (scope !== "shared" && scope !== "per-profile")) {
      throw new Error(`Invalid --scope "${entry}". Use --scope <port>=shared|per-profile.`);
    }
    scopes[port] = scope;
  }
  return scopes;
}

function formatCapabilityLine(result: CapabilityMutationResult, verb: string): string {
  const capability = result.capability;
  const bits = [`${verb} ${capability.id}: ${capability.state}`, `adapter=${capability.adapter}`];
  if (capability.scope === "shared") bits.push("scope=shared");
  if (capability.state === "staged") bits.push(`fallback=${capability.fallback}`);
  if (capability.state !== "absent") bits.push(`serving=${capability.activeAdapter}`);
  return bits.join(" · ");
}

async function defaultAsk(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

/** Programmatic CLI entry (used by bin.ts and tests). Returns a process exit code. */
export async function runCli(argv: readonly string[], io: CliIo = {}): Promise<number> {
  const out = io.stdout ?? ((line: string) => console.log(line));
  const err = io.stderr ?? ((line: string) => console.error(line));
  const cwd = io.cwd ?? process.cwd();
  const env = io.env ?? process.env;
  const parsed = parseArgs(argv);
  const command = parsed.command;
  const flags = parsed.flags;
  const json = booleanFlag(flags, "json");

  try {
    if (flags.version === true || command === "version" || command === "--version") {
      out(CLI_VERSION);
      return 0;
    }
    if (!command || command === "help" || flags.help === true || command === "--help" || command === "-h") {
      out(HELP);
      return 0;
    }

    if (command === "init") {
      let options = {
        cwd,
        directory: parsed.positional[0],
        name: stringFlag(flags, "name"),
        archetype: stringFlag(flags, "archetype"),
        flavor: stringFlag(flags, "flavor"),
        studio: stringFlag(flags, "studio"),
        apps: csv(stringFlag(flags, "apps")),
        authoring: stringFlag(flags, "authoring") as NavinAuthoring | undefined,
        template: stringFlag(flags, "template"),
        theme: stringFlag(flags, "theme"),
        mode: stringFlag(flags, "mode") as NavinMode | undefined,
        runtime: stringFlag(flags, "runtime") as NavinRuntime | undefined,
        database: stringFlag(flags, "database") as NavinDatabase | undefined,
        auth: stringFlag(flags, "auth") as NavinAuthAdapter | undefined,
        mail: stringFlag(flags, "mail") as NavinMailAdapter | undefined,
        storage: stringFlag(flags, "storage") as NavinStorageAdapter | undefined,
        capabilities: listFlag(parsed, "capability").map((spec) => parseCapabilitySpec(spec)),
        scopes: parseScopes(listFlag(parsed, "scope")),
        profile: stringFlag(flags, "profile"),
        configOnly: booleanFlag(flags, "config-only"),
        force: booleanFlag(flags, "force"),
        dryRun: booleanFlag(flags, "dry-run"),
      };
      if (booleanFlag(flags, "interactive") || flags.i === true) {
        const wizard = await runInitWizard(cwd, io.ask ?? defaultAsk, out);
        options = {
          ...options,
          ...wizard,
          directory: options.directory,
          name: options.name,
          apps: options.apps ?? wizard.apps,
          capabilities: [...(wizard.capabilities ?? []), ...(options.capabilities ?? [])],
        } as typeof options;
      }
      const result = await initCommand(options);
      if (json) {
        out(JSON.stringify(result, null, 2));
      } else {
        out(`${result.written ? "Wrote" : "Would write"} ${result.path}`);
        out(
          `Project: ${result.name} · archetype=${result.archetype} · mode=${result.config.mode} · runtime=${result.config.runtime} · db=${result.config.database} · auth=${result.config.auth.adapter}${result.port ? ` · port=${result.port}` : ""}`,
        );
        if (result.files.length > 0) out(`Files (${result.files.length}): ${result.files.slice(0, 6).join(", ")}${result.files.length > 6 ? ", …" : ""}`);
        out("");
        for (const step of result.nextSteps) out(`  → ${step}`);
      }
      return 0;
    }

    if (command === "add" || command === "enable" || command === "stage" || command === "remove") {
      const target = parsed.positional[0];
      if (!target) throw new Error(`Usage: navin ${command} <capability|package>`);
      const configFile = configFileFromFlags(cwd, flags);
      if (command === "add" && target.startsWith("template:")) {
        const slug = target.slice("template:".length).trim();
        if (!slug) throw new Error("Usage: navin add template:<slug>");
        const result = await attachTemplateCommand({
          cwd,
          slug,
          configFile,
          theme: stringFlag(flags, "theme"),
          dryRun: booleanFlag(flags, "dry-run"),
        });
        if (json) {
          out(JSON.stringify(result, null, 2));
        } else {
          out(
            `Attached template ${result.template.slug} (theme=${result.config.ui?.theme ?? result.template.suggestedPreset}) · ${result.written ? "wrote" : "would write"} ${result.path}`,
          );
          out(`  Packages: ${result.packages.join(" ")}`);
          out(`  → pnpm add ${result.packages.join(" ")}`);
        }
        return 0;
      }
      const common = {
        cwd,
        target,
        configFile,
        adapter: stringFlag(flags, "adapter"),
        fallback: stringFlag(flags, "fallback") as NavinCapabilityFallback | undefined,
        scope: stringFlag(flags, "scope") as NavinCapabilityScope | undefined,
        force: booleanFlag(flags, "force"),
        dryRun: booleanFlag(flags, "dry-run"),
      };
      const state = stringFlag(flags, "state") as NavinCapabilityState | undefined;
      const result =
        command === "add"
          ? await addCapabilityCommand({ ...common, state })
          : command === "enable"
            ? await enableCapabilityCommand(common)
            : command === "stage"
              ? await stageCapabilityCommand(common)
              : await removeCapabilityCommand(common);
      if (json) {
        out(JSON.stringify(result, null, 2));
      } else {
        const verb = result.removed ? "Removed" : command === "enable" ? "Enabled" : command === "stage" ? "Staged" : result.before.state === "absent" ? "Added" : "Updated";
        out(`${formatCapabilityLine(result, verb)} · ${result.written ? "wrote" : "would write"} ${result.path}`);
        if (!result.removed && result.packages.length > 0 && result.before.state === "absent") {
          out(`  Packages: ${result.packages.join(" ")}`);
          out(`  → pnpm add ${result.packages.join(" ")}`);
        }
        for (const issue of result.issues.filter((entry) => entry.severity === "warning")) out(`  [warning] ${issue.path}: ${issue.message}`);
      }
      return 0;
    }

    if (command === "profile") {
      const sub = parsed.positional[0];
      if (sub === "list") {
        const profiles = await profileListCommand(cwd);
        if (json) out(JSON.stringify(profiles, null, 2));
        else if (profiles.length === 0) out("No profiles yet. Create one with: navin profile add <name>");
        else {
          for (const profile of profiles) {
            const shared = Object.values(profile.capabilities).filter((capability) => capability.scope === "shared").length;
            out(
              `${profile.name.padEnd(16)} mode=${profile.mode} theme=${profile.theme ?? "inherited"} apps=${profile.apps.length} capabilities=${Object.values(profile.capabilities).filter((capability) => capability.state !== "absent").length} shared=${shared}`,
            );
          }
        }
        return 0;
      }
      if (sub === "add") {
        const name = parsed.positional[1];
        if (!name) throw new Error("Usage: navin profile add <name> [--theme <preset>] [--apps a,b] [--capability port=state[:adapter]]");
        const result = await profileAddCommand({
          cwd,
          name,
          theme: stringFlag(flags, "theme"),
          apps: csv(stringFlag(flags, "apps")),
          authoring: stringFlag(flags, "authoring") as NavinAuthoring | undefined,
          capabilitySpecs: listFlag(parsed, "capability").map((spec) => parseCapabilitySpec(spec)),
          dryRun: booleanFlag(flags, "dry-run"),
          force: booleanFlag(flags, "force"),
        });
        if (json) out(JSON.stringify(result, null, 2));
        else out(`${result.written ? "Wrote" : "Would write"} ${result.path} (extends ../${CONFIG_FILE})`);
        return 0;
      }
      throw new Error('Unknown profile command. Use "navin profile add <name>" or "navin profile list".');
    }

    if (command === "scaffold") {
      const updated = await refreshScaffold(cwd, configFileFromFlags(cwd, flags));
      if (json) out(JSON.stringify({ cwd, updated }, null, 2));
      else if (updated.length === 0) out("Nothing to refresh (no src/generated.ts scaffold found — run navin init first).");
      else out(`Refreshed ${updated.join(", ")}`);
      return 0;
    }

    if (command === "doctor") {
      const result = await doctorCommand({
        cwd,
        env,
        configFile: configFileFromFlags(cwd, flags),
      });
      out(json ? JSON.stringify(result, null, 2) : formatDoctor(result));
      return result.ok ? 0 : 1;
    }

    if (command === "migrate") {
      const result = await migrateCommand({
        cwd,
        env,
        configFile: configFileFromFlags(cwd, flags),
        dataDir: stringFlag(flags, "data-dir"),
      });
      if (json) {
        out(JSON.stringify(result, null, 2));
      } else {
        out(`Migrations applied: ${result.migrations} (${result.statements} statements)`);
        out(`Database: ${result.database} · target: ${result.target}`);
        out(`Tables ready: ${result.tables.length}`);
      }
      return 0;
    }

    err(`Unknown command "${command}". Run "navin help".`);
    return 2;
  } catch (error) {
    err(`navin: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

export async function promptLine(question: string): Promise<string> {
  return defaultAsk(question);
}

export type { NavinConfig };

/** Load the project config using --config / --profile flags (re-exported helper for programmatic callers). */
export async function loadCliConfig(cwd: string, flags: Record<string, string | boolean> = {}) {
  return loadConfig(cwd, configFileFromFlags(cwd, flags) ?? CONFIG_FILE);
}

/** Resolve a capability summary for a config (handy for scripts / Mission Control). */
export function capabilitySummary(config: NavinConfig) {
  return Object.values(resolveCapabilities(config)).map((capability) => ({
    id: capability.id,
    state: capability.state,
    adapter: capability.adapter,
    scope: capability.scope,
    fallback: capability.fallback,
    activeAdapter: capability.activeAdapter,
  }));
}

export { slugifyName };