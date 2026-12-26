import { PGlite } from "@electric-sql/pglite";
import { type SystemsDb, migrate as runMigrations, schema } from "@navin_hill/db";
import { drizzle } from "drizzle-orm/pglite";

export interface PgliteDbOptions {
  /**
   * PGlite data directory: "memory://" (default), a filesystem path (local/Node),
   * or "idb://<name>" for in-browser IndexedDB persistence.
   */
  dataDir?: string;
  /** Run migrations on create (default true; migrations are idempotent). */
  migrate?: boolean;
}

export interface PgliteHandle {
  kind: "pglite";
  db: SystemsDb;
  client: PGlite;
  /** Flush pending writes to the backing store (IndexedDB / filesystem). */
  sync(): Promise<void>;
  close(): Promise<void>;
}

/**
 * PGlite creates the leaf data directory itself but not missing parents, so a fresh app whose
 * .data/ directory does not exist yet fails with ENOENT. Create the full path first on Node
 * (browser runtimes use memory:// or idb:// and skip this).
 */
async function ensureDataDir(dataDir: string): Promise<void> {
  if (dataDir === "memory://" || dataDir.startsWith("idb://")) return;
  if (typeof process === "undefined" || !process.versions?.node) return;
  const { mkdirSync } = await import("node:fs");
  mkdirSync(dataDir, { recursive: true });
}

/** PGlite adapter: real Postgres in-process for local, browser and test modes. */
export async function createPgliteDb(options: PgliteDbOptions = {}): Promise<PgliteHandle> {
  const dataDir = options.dataDir ?? "memory://";
  await ensureDataDir(dataDir);
  const client = new PGlite(dataDir);
  await client.waitReady;
  const db = drizzle(client, { schema }) as unknown as SystemsDb;
  if (options.migrate !== false) await runMigrations(db);
  return {
    kind: "pglite",
    db,
    client,
    async sync() {
      await client.syncToFs();
    },
    async close() {
      await client.close();
    },
  };
}
