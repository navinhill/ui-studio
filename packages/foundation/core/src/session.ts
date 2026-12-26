import { type AuthMethod, type Session, hasPermission } from "@navin_hill/contracts";
import { type SystemsDb, members, organizations, users } from "@navin_hill/db";
import { and, eq } from "drizzle-orm";

import { DomainError } from "./errors.ts";
import { isPersonalOrganizationId } from "./ids.ts";
import { ensurePersonalOrganization } from "./organizations.ts";
import { loadCustomRoles, parseRoles, resolveRolePermissions } from "./permissions.ts";

type UserRow = typeof users.$inferSelect;

export function isUserBanned(user: Pick<UserRow, "banned" | "banExpires">, now = new Date()): boolean {
  if (!user.banned) return false;
  if (user.banExpires && user.banExpires.getTime() <= now.getTime()) return false;
  return true;
}

/**
 * Resolves the full session for a user: ensures the personal org exists, picks the active
 * organization (requested if still a member, else personal/first) and expands permissions.
 */
export async function loadSessionForUser(
  db: SystemsDb,
  userId: string,
  options: { activeOrgId?: string | null; authMethod: AuthMethod },
): Promise<Session | null> {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return null;
  if (isUserBanned(user)) return null;
  await ensurePersonalOrganization(db, user);

  const rows = await db
    .select({ organization: organizations, role: members.role })
    .from(members)
    .innerJoin(organizations, eq(members.organizationId, organizations.id))
    .where(eq(members.userId, userId))
    .orderBy(organizations.createdAt);
  if (rows.length === 0) return null;

  const requested = options.activeOrgId
    ? rows.find((row) => row.organization.id === options.activeOrgId)
    : undefined;
  const active =
    requested ??
    rows.find((row) => isPersonalOrganizationId(row.organization.id)) ??
    rows[0];
  if (!active) return null;

  const customRoles = await loadCustomRoles(db, active.organization.id);
  const roles = parseRoles(active.role);
  const permissions = resolveRolePermissions(roles, customRoles);

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
    },
    orgId: active.organization.id,
    org: {
      id: active.organization.id,
      name: active.organization.name,
      slug: active.organization.slug,
      isPersonal: isPersonalOrganizationId(active.organization.id),
      role: active.role,
    },
    roles,
    permissions,
    authMethod: options.authMethod,
    platformRole: user.role ?? "user",
  };
}

export interface OrgAccess {
  membership: typeof members.$inferSelect;
  roles: string[];
  permissions: string[];
}

/** Membership + expanded permissions for one (org, user) pair, independent of active org. */
export async function getOrgAccess(
  db: SystemsDb,
  organizationId: string,
  userId: string,
): Promise<OrgAccess | null> {
  const [membership] = await db
    .select()
    .from(members)
    .where(and(eq(members.organizationId, organizationId), eq(members.userId, userId)))
    .limit(1);
  if (!membership) return null;
  const customRoles = await loadCustomRoles(db, organizationId);
  const roles = parseRoles(membership.role);
  return { membership, roles, permissions: resolveRolePermissions(roles, customRoles) };
}

export function assertOrgPermission(access: OrgAccess | null, permission: string): OrgAccess {
  if (!access) throw DomainError.forbidden("You are not a member of this organization");
  if (!hasPermission(access.permissions, permission)) {
    throw DomainError.forbidden(`Missing permission: ${permission}`);
  }
  return access;
}

export async function findUserById(db: SystemsDb, userId: string): Promise<UserRow | null> {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return user ?? null;
}
