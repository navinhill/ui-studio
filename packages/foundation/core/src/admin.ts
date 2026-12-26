import type { Session } from "@navin_hill/contracts";
import {
  type SystemsDb,
  members,
  organizations,
  projects,
  sessions,
  users,
} from "@navin_hill/db";
import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";

export function isPlatformAdmin(session: Session | null | undefined): boolean {
  const role = session?.platformRole ?? "";
  return role === "admin" || role === "super_admin";
}

export function requirePlatformAdmin(session: Session | null | undefined): Session {
  if (!session) throw DomainError.unauthorized();
  if (!isPlatformAdmin(session)) throw DomainError.forbidden("Platform admin access required");
  return session;
}

export interface PlatformUserSummary {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  platformRole: string;
  banned: boolean;
  banReason: string | null;
  banExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

function toPlatformUser(row: typeof users.$inferSelect): PlatformUserSummary {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    emailVerified: row.emailVerified,
    image: row.image,
    platformRole: row.role,
    banned: row.banned,
    banReason: row.banReason,
    banExpiresAt: row.banExpires ? row.banExpires.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listPlatformUsers(
  db: SystemsDb,
  options: { search?: string; limit?: number } = {},
): Promise<PlatformUserSummary[]> {
  const limit = Math.min(Math.max(options.limit ?? 100, 1), 500);
  const search = options.search?.trim();
  const rows = await db
    .select()
    .from(users)
    .where(search ? or(ilike(users.email, `%${search}%`), ilike(users.name, `%${search}%`)) : undefined)
    .orderBy(desc(users.createdAt))
    .limit(limit);
  return rows.map(toPlatformUser);
}

export async function updatePlatformUser(
  db: SystemsDb,
  params: {
    userId: string;
    platformRole?: "user" | "admin" | "super_admin";
    banned?: boolean;
    banReason?: string | null;
    banExpiresAt?: string | null;
    actorUserId: string;
  },
): Promise<PlatformUserSummary> {
  const [target] = await db.select().from(users).where(eq(users.id, params.userId)).limit(1);
  if (!target) throw DomainError.notFound("User not found");
  if (params.userId === params.actorUserId && (params.platformRole === "user" || params.banned === true)) {
    throw DomainError.validation("You cannot demote or ban yourself");
  }
  if (target.role === "super_admin" && params.platformRole && params.platformRole !== "super_admin") {
    const [row] = await db
      .select({ value: count() })
      .from(users)
      .where(eq(users.role, "super_admin"));
    if ((row?.value ?? 0) <= 1) throw DomainError.validation("At least one platform super_admin must remain");
  }
  const patch: Partial<typeof users.$inferInsert> = { updatedAt: new Date() };
  if (params.platformRole !== undefined) patch.role = params.platformRole;
  if (params.banned !== undefined) patch.banned = params.banned;
  if (params.banReason !== undefined) patch.banReason = params.banReason;
  if (params.banExpiresAt !== undefined) patch.banExpires = params.banExpiresAt ? new Date(params.banExpiresAt) : null;
  const [updated] = await db.update(users).set(patch).where(eq(users.id, params.userId)).returning();
  if (!updated) throw DomainError.notFound("User not found");
  if (params.banned === true) {
    // Revoking sessions immediately enforces the ban on cookie-based sessions.
    await db.delete(sessions).where(eq(sessions.userId, params.userId));
  }
  await recordAudit(db, {
    organizationId: null,
    actorUserId: params.actorUserId,
    action: "admin.user_updated",
    resourceType: "user",
    resourceId: params.userId,
    metadata: {
      from: { platformRole: target.role, banned: target.banned },
      to: { platformRole: updated.role, banned: updated.banned, banReason: updated.banReason ?? null },
    },
  });
  return toPlatformUser(updated);
}

export interface PlatformOrganizationSummary {
  id: string;
  name: string;
  slug: string;
  isPersonal: boolean;
  memberCount: number;
  createdAt: string;
}

export async function listPlatformOrganizations(
  db: SystemsDb,
  options: { search?: string; limit?: number } = {},
): Promise<PlatformOrganizationSummary[]> {
  const limit = Math.min(Math.max(options.limit ?? 100, 1), 500);
  const search = options.search?.trim();
  const rows = await db
    .select({
      id: organizations.id,
      name: organizations.name,
      slug: organizations.slug,
      createdAt: organizations.createdAt,
      memberCount: count(members.id),
    })
    .from(organizations)
    .leftJoin(members, eq(members.organizationId, organizations.id))
    .where(search ? or(ilike(organizations.name, `%${search}%`), ilike(organizations.slug, `%${search}%`)) : undefined)
    .groupBy(organizations.id, organizations.name, organizations.slug, organizations.createdAt)
    .orderBy(desc(organizations.createdAt))
    .limit(limit);
  return rows.map((row) => ({
    ...row,
    isPersonal: row.id.startsWith("org_personal_"),
    memberCount: Number(row.memberCount),
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function getPlatformStats(db: SystemsDb): Promise<{
  users: number;
  organizations: number;
  projects: number;
  bannedUsers: number;
}> {
  const [[userRow], [orgRow], [projectRow], [bannedRow]] = await Promise.all([
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(organizations),
    db.select({ value: count() }).from(projects),
    db.select({ value: count() }).from(users).where(eq(users.banned, true)),
  ]);
  return {
    users: Number(userRow?.value ?? 0),
    organizations: Number(orgRow?.value ?? 0),
    projects: Number(projectRow?.value ?? 0),
    bannedUsers: Number(bannedRow?.value ?? 0),
  };
}

/** Look up a user's memberships across organizations (admin support view). */
export async function listUserOrganizations(db: SystemsDb, userId: string) {
  const rows = await db
    .select({ organization: organizations, role: members.role })
    .from(members)
    .innerJoin(organizations, eq(members.organizationId, organizations.id))
    .where(eq(members.userId, userId));
  return rows.map((row) => ({
    id: row.organization.id,
    name: row.organization.name,
    slug: row.organization.slug,
    role: row.role,
  }));
}

export { and };
