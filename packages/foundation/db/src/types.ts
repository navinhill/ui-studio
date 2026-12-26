import type { PgDatabase } from "drizzle-orm/pg-core";

import type * as schema from "./schema.ts";

/**
 * Driver-agnostic Drizzle database type. Node-postgres, Neon HTTP and PGlite all
 * satisfy it structurally through their Drizzle instances.
 */
// biome-ignore lint/suspicious/noExplicitAny: Drizzle driver HKTs differ per adapter.
export type SystemsDb = PgDatabase<any, typeof schema>;
