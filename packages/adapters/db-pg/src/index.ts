import { type SystemsDb, migrate as runMigrations, schema } from "@navin_hill/db";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

export interface PgHandle {
  kind: "pg";
  db: SystemsDb;
  pool: Pool;
  migrate(): Promise<void>;
  close(): Promise<void>;
}

/** node-postgres adapter (Node, Vercel, Netlify, self-host, Supabase Postgres). */
export function createPgDb(options: string | { connectionString: string; max?: number }): PgHandle {
  const connectionString = typeof options === "string" ? options : options.connectionString;
  const pool = new Pool({
    connectionString,
    max: typeof options === "string" ? undefined : options.max,
  });
  const db = drizzle(pool, { schema }) as unknown as SystemsDb;
  return {
    kind: "pg",
    db,
    pool,
    migrate: () => runMigrations(db),
    close: () => pool.end(),
  };
}
