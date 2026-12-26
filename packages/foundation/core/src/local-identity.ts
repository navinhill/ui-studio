import type { Session } from "@navin_hill/contracts";
import { type SystemsDb, users } from "@navin_hill/db";
import { eq } from "drizzle-orm";

import { loadSessionForUser } from "./session.ts";

export const LOCAL_OWNER_ID = "local_owner";

/**
 * Authless identity: one synthetic owner per database. Used for browser/local/static
 * modes so the same org/member/project code paths run without any auth provider.
 */
export async function ensureLocalOwner(
  db: SystemsDb,
  options: {
    id?: string;
    email?: string;
    name?: string;
    /** Optional platform role for local demo owners (e.g. "super_admin"). */
    platformRole?: "user" | "admin" | "super_admin";
  } = {},
): Promise<Session> {
  const id = options.id ?? LOCAL_OWNER_ID;
  const email = (options.email ?? "owner@local.test").trim().toLowerCase();
  const name = options.name ?? "Local Owner";
  const [existing] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!existing) {
    await db
      .insert(users)
      .values({ id, email, name, emailVerified: true })
      .onConflictDoNothing();
  }
  if (options.platformRole && existing?.role !== options.platformRole) {
    await db.update(users).set({ role: options.platformRole }).where(eq(users.id, id));
  }
  const session = await loadSessionForUser(db, id, { authMethod: "none" });
  if (!session) throw new Error("Failed to create the local owner session");
  return session;
}
