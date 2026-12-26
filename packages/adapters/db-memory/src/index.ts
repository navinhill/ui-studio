import { type SystemsDb } from "@navin_hill/db";
import { createPgliteDb } from "@navin_hill/db-pglite";

export interface MemoryHandle {
  kind: "memory";
  db: SystemsDb;
  close(): Promise<void>;
}

/** In-memory Postgres (PGlite memory://) for tests, demos and browser mode. */
export async function createMemoryDb(): Promise<MemoryHandle> {
  const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  return {
    kind: "memory",
    db: handle.db,
    close: () => handle.close(),
  };
}
