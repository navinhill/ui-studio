import { migrate, schema } from "@navin_hill/db";
import { type NavinConfig, resolveCapabilities } from "@navin_hill/contracts";

import { loadConfig } from "./config.ts";

type Env = Record<string, string | undefined>;

export interface MigrateOptions {
  cwd: string;
  env?: Env;
  configFile?: string;
  config?: NavinConfig;
  dataDir?: string;
  close?: boolean;
}

export interface MigrateResult {
  database: string;
  migrations: number;
  statements: number;
  target: string;
  tables: string[];
}

async function importAdapter(name: string): Promise<Record<string, unknown>> {
  try {
    return (await import(name)) as Record<string, unknown>;
  } catch (error) {
    throw new Error(
      `Adapter package "${name}" is not installed. Install it with: pnpm add ${name} (original: ${error instanceof Error ? error.message : String(error)})`,
    );
  }
}

/** Runs the idempotent platform migrations against the database selected by config. */
export async function migrateCommand(options: MigrateOptions): Promise<MigrateResult> {
  const env = options.env ?? process.env;
  const loaded = options.config
    ? { config: options.config, path: "(inline)" }
    : await loadConfig(options.cwd, options.configFile);
  const config = loaded.config;
  const dbCapability = resolveCapabilities(config).db;
  const activeDatabase = dbCapability.state === "absent" || dbCapability.activeAdapter === "hidden" ? "none" : dbCapability.activeAdapter;
  const database = activeDatabase === "neon" ? "neon-http" : activeDatabase;
  const migrations = (await import("@navin_hill/db")).migrations;
  const statementCount = migrations.reduce((sum, migration) => sum + migration.statements.length, 0);
  const tables = Object.keys(schema).filter((key) => key !== "authSchema" && !key.endsWith("Schema"));

  if (database === "none" || database === "absent") {
    return {
      database: "none",
      migrations: migrations.length,
      statements: 0,
      target: dbCapability.state === "absent" ? "no database (db capability absent)" : "no database (db capability hidden)",
      tables: [],
    };
  }
  if (database === "pglite") {
    const dataDir = options.dataDir ?? env.PGLITE_DATA_DIR ?? "./.data/navin";
    const mod = await importAdapter("@navin_hill/db-pglite");
    const create = mod.createPgliteDb as (opts: { dataDir: string; migrate?: boolean }) => Promise<{ db: Parameters<typeof migrate>[0]; close(): Promise<void> }>;
    const handle = await create({ dataDir, migrate: false });
    try {
      await migrate(handle.db);
    } finally {
      if (options.close !== false) await handle.close();
    }
    return { database, migrations: migrations.length, statements: statementCount, target: dataDir, tables };
  }
  if (database === "memory") {
    const mod = await importAdapter("@navin_hill/db-memory");
    const create = mod.createMemoryDb as () => Promise<{ db: Parameters<typeof migrate>[0]; close(): Promise<void> }>;
    const handle = await create();
    try {
      await migrate(handle.db);
    } finally {
      await handle.close();
    }
    return { database, migrations: migrations.length, statements: statementCount, target: "memory://", tables };
  }
  if (database === "neon-http") {
    const url = env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is required for neon-http migrations");
    const mod = await importAdapter("@navin_hill/db-neon");
    const create = mod.createNeonDb as (connectionString: string) => { db: Parameters<typeof migrate>[0]; migrate(): Promise<void>; close(): Promise<void> };
    const handle = create(url);
    try {
      await migrate(handle.db);
    } finally {
      await handle.close();
    }
    return { database, migrations: migrations.length, statements: statementCount, target: "DATABASE_URL (neon-http)", tables };
  }
  if (database === "pg") {
    const url = env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is required for pg migrations");
    const mod = await importAdapter("@navin_hill/db-pg");
    const create = mod.createPgDb as (connectionString: string) => { db: Parameters<typeof migrate>[0]; migrate(): Promise<void>; close(): Promise<void> };
    const handle = create(url);
    try {
      await migrate(handle.db);
    } finally {
      await handle.close();
    }
    return { database, migrations: migrations.length, statements: statementCount, target: "DATABASE_URL (pg)", tables };
  }
  throw new Error(`Unsupported database adapter "${String(database)}"`);
}
