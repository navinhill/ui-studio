import { createInterface } from "node:readline/promises";

import type { NavinAuthAdapter, NavinConfig, NavinDatabase, NavinMailAdapter, NavinMode, NavinRuntime, NavinStorageAdapter } from "@navin_hill/contracts";

import { doctorCommand, formatDoctor } from "./doctor.ts";
import { initCommand } from "./init.ts";
import { migrateCommand } from "./migrate.ts";

export * from "./config.ts";
export * from "./doctor.ts";
export * from "./init.ts";
export * from "./migrate.ts";

export const CLI_VERSION = "0.1.0";

export interface CliIo {
  stdout?: (line: string) => void;
  stderr?: (line: string) => void;
  cwd?: string;
  env?: Record<string, string | undefined>;
}

interface ParsedArgs {
  command: string | undefined;
  positional: string[];
  flags: Record<string, string | boolean>;
}

export function parseArgs(argv: readonly string[]): ParsedArgs {
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  let command: string | undefined;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]!;
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      if (eq > 0) {
        flags[arg.slice(2, eq)] = arg.slice(eq + 1);
      } else {
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith("-")) {
          flags[key] = next;
          i += 1;
        } else {
          flags[key] = true;
        }
      }
    } else if (!command) {
      command = arg;
    } else {
      positional.push(arg);
    }
  }
  return { command, positional, flags };
}

const HELP = `navin — @navin_hill platform CLI

Usage:
  navin init [dir] [--mode browser|local|cloud|static|hybrid] [--runtime cloudflare|vercel|netlify|node]
             [--database neon-http|pg|pglite|memory|none] [--auth better-auth|none|oidc]
             [--mail resend|cloudflare|smtp|console] [--storage s3|local|memory] [--force] [--dry-run] [--json]
  navin migrate [--config navinhill.config.ts] [--data-dir ./.data/navin] [--json]
  navin doctor [--config navinhill.config.ts] [--json]
  navin help | navin --version

Commands:
  init      Write navinhill.config.ts from a mode preset and print adapter install hints.
  migrate   Run idempotent platform SQL migrations on the configured database.
  doctor    Validate the config, adapter combination and required environment variables.`;

function stringFlag(flags: Record<string, string | boolean>, key: string): string | undefined {
  const value = flags[key];
  return typeof value === "string" ? value : undefined;
}

/** Programmatic CLI entry (used by bin.ts and tests). Returns a process exit code. */
export async function runCli(argv: readonly string[], io: CliIo = {}): Promise<number> {
  const out = io.stdout ?? ((line: string) => console.log(line));
  const err = io.stderr ?? ((line: string) => console.error(line));
  const cwd = io.cwd ?? process.cwd();
  const env = io.env ?? process.env;
  const parsed = parseArgs(argv);
  const command = parsed.command;

  try {
    if (parsed.flags.version === true || command === "version" || command === "--version") {
      out(CLI_VERSION);
      return 0;
    }
    if (!command || command === "help" || parsed.flags.help === true) {
      out(HELP);
      return 0;
    }
    if (command === "init") {
      const result = initCommand({
        cwd,
        directory: parsed.positional[0],
        mode: stringFlag(parsed.flags, "mode") as NavinMode | undefined,
        runtime: stringFlag(parsed.flags, "runtime") as NavinRuntime | undefined,
        database: stringFlag(parsed.flags, "database") as NavinDatabase | undefined,
        auth: stringFlag(parsed.flags, "auth") as NavinAuthAdapter | undefined,
        mail: stringFlag(parsed.flags, "mail") as NavinMailAdapter | undefined,
        storage: stringFlag(parsed.flags, "storage") as NavinStorageAdapter | undefined,
        force: parsed.flags.force === true,
        dryRun: parsed.flags["dry-run"] === true,
      });
      if (parsed.flags.json === true) {
        out(JSON.stringify(result, null, 2));
      } else {
        out(`${result.written ? "Wrote" : "Would write"} ${result.path}`);
        out(`Mode: ${result.config.mode} · runtime=${result.config.runtime} · db=${result.config.database} · auth=${result.config.auth.adapter}`);
        out("");
        for (const step of result.nextSteps) out(`  → ${step}`);
      }
      return 0;
    }
    if (command === "doctor") {
      const result = await doctorCommand({
        cwd,
        env,
        configFile: stringFlag(parsed.flags, "config"),
      });
      out(parsed.flags.json === true ? JSON.stringify(result, null, 2) : formatDoctor(result));
      return result.ok ? 0 : 1;
    }
    if (command === "migrate") {
      const result = await migrateCommand({
        cwd,
        env,
        configFile: stringFlag(parsed.flags, "config"),
        dataDir: stringFlag(parsed.flags, "data-dir"),
      });
      if (parsed.flags.json === true) {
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
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

export type { NavinConfig };
