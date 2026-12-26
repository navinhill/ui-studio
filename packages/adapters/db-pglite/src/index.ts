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

/** PGlite adapter: real Postgres in-process for local, browser and test modes. */
export async function createPgliteDb(options: PgliteDbOptions = {}): Promise<PgliteHandle> {
  const client = new PGlite(options.dataDir ?? "memory://");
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
