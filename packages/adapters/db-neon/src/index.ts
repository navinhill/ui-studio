import { neon } from "@neondatabase/serverless";
import { type SystemsDb, migrate as runMigrations, schema } from "@navin_hill/db";
import { drizzle } from "drizzle-orm/neon-http";

export interface NeonHandle {
  kind: "neon";
  db: SystemsDb;
  migrate(): Promise<void>;
  close(): Promise<void>;
}

/** Neon serverless HTTP adapter (Cloudflare Workers and other edge runtimes). */
export function createNeonDb(connectionString: string): NeonHandle {
  const client = neon(connectionString);
  const db = drizzle(client, { schema }) as unknown as SystemsDb;
  return {
    kind: "neon",
    db,
    migrate: () => runMigrations(db),
    close: async () => {},
  };
}
