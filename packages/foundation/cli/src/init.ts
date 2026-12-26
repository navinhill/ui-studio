import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  type NavinAuthAdapter,
  type NavinConfig,
  type NavinDatabase,
  type NavinMailAdapter,
  type NavinMode,
  type NavinRuntime,
  type NavinStorageAdapter,
  MODE_PRESETS,
  validateConfig,
} from "@navin_hill/contracts";

import { CONFIG_FILE, configPathFor, packagesForConfig, renderConfigFile } from "./config.ts";

export interface InitOptions {
  cwd: string;
  mode?: NavinMode;
  runtime?: NavinRuntime;
  database?: NavinDatabase;
  auth?: NavinAuthAdapter;
  mail?: NavinMailAdapter;
  storage?: NavinStorageAdapter;
  force?: boolean;
  dryRun?: boolean;
  directory?: string;
}

export interface InitResult {
  config: NavinConfig;
  path: string;
  written: boolean;
  packages: string[];
  nextSteps: string[];
}

function clonePreset(mode: NavinMode): NavinConfig {
  return JSON.parse(JSON.stringify(MODE_PRESETS[mode])) as NavinConfig;
}

/** Creates `navinhill.config.ts` from a mode preset plus explicit adapter overrides. */
export function initCommand(options: InitOptions): InitResult {
  const mode = options.mode ?? "cloud";
  if (!(mode in MODE_PRESETS)) {
    throw new Error(`Unknown mode "${mode}". Choose: ${Object.keys(MODE_PRESETS).join(", ")}`);
  }
  const config = clonePreset(mode);
  if (options.runtime) config.runtime = options.runtime;
  if (options.database) config.database = options.database;
  if (options.auth) config.auth = { ...config.auth, adapter: options.auth };
  if (options.mail) config.mail = options.mail;
  if (options.storage) config.storage = options.storage;

  // Sensible adapter fixes when callers mix overrides across modes.
  if (config.mode === "static") {
    config.database = config.database === "pglite" ? "none" : config.database;
    config.auth = { adapter: "none" };
  }

  const errors = validateConfig(config).filter((issue) => issue.severity === "error");
  if (errors.length > 0) {
    throw new Error(`Invalid configuration:\n${errors.map((issue) => `  - ${issue.path}: ${issue.message}`).join("\n")}`);
  }

  const targetDir = options.directory ? path.resolve(options.cwd, options.directory) : options.cwd;
  if (!existsSync(targetDir) && !options.dryRun) mkdirSync(targetDir, { recursive: true });
  const filePath = configPathFor(targetDir, CONFIG_FILE);
  if (existsSync(filePath) && !options.force && !options.dryRun) {
    throw new Error(`${filePath} already exists. Pass --force to overwrite.`);
  }
  const rendered = renderConfigFile(config);
  if (!options.dryRun) writeFileSync(filePath, rendered, "utf8");
  const packages = packagesForConfig(config).flatMap((hint) => hint.packages);
  const nextSteps = [
    `Install adapters: pnpm add ${packages.join(" ")}`,
    "Run migrations: navin migrate",
    "Check environment: navin doctor",
    "Wire the HTTP app: createHttpApp({ db, auth, runtime }) (see docs/platform.md)",
  ];
  return { config, path: filePath, written: !options.dryRun, packages, nextSteps };
}
