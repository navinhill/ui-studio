import {
  BUILTIN_ROLES,
  type RoleSummary,
  normalizePermissions,
  ROLE_PERMISSIONS,
  toStatementMap,
} from "@navin_hill/contracts";
import { type SystemsDb, members, organizationRoles } from "@navin_hill/db";
import { and, asc, eq } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { newId } from "./ids.ts";
import { loadCustomRoles, parseRoles } from "./permissions.ts";

export type { RoleSummary };

function validateRolePermissions(permissions: readonly string[]): string[] {
  let normalized: string[];
  try {
    normalized = normalizePermissions(permissions);
  } catch (error) {
    throw DomainError.validation(error instanceof Error ? error.message : "Invalid permissions");
  }
  const forbidden = normalized.filter((permission) => permission.startsWith("admin:"));
  if (forbidden.length > 0) {
    throw DomainError.validation("Platform admin permissions cannot be granted through organization roles");
  }
  return normalized;
}

export async function listRoles(db: SystemsDb, organizationId: string): Promise<RoleSummary[]> {
  const custom = await loadCustomRoles(db, organizationId);
  const builtin: RoleSummary[] = BUILTIN_ROLES.map((name) => ({
    name,
    builtin: true,
    permissions:
      ROLE_PERMISSIONS[name].includes("*")
        ? ["*"]
        : [...ROLE_PERMISSIONS[name]],
    organizationId: null,
  }));
  const dynamic: RoleSummary[] = Object.entries(custom)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, permissions]) => ({
      name,
      builtin: false,
      permissions: [...permissions],
      organizationId,
    }));
  return [...builtin, ...dynamic];
}

export async function createRole(
  db: SystemsDb,
  params: { organizationId: string; name: string; permissions: readonly string[]; actorUserId: string },
): Promise<RoleSummary> {
  const name = params.name.trim().toLowerCase();
  if ((BUILTIN_ROLES as readonly string[]).includes(name)) {
    throw DomainError.conflict(`"${name}" is a built-in role and cannot be redefined`);
  }
  const permissions = validateRolePermissions(params.permissions);
  const [existing] = await db
    .select({ id: organizationRoles.id })
    .from(organizationRoles)
    .where(and(eq(organizationRoles.organizationId, params.organizationId), eq(organizationRoles.role, name)))
    .limit(1);
  if (existing) throw DomainError.conflict(`Role "${name}" already exists`);

  await db.insert(organizationRoles).values({
    id: newId(),
    organizationId: params.organizationId,
    role: name,
    permission: JSON.stringify(toStatementMap(permissions)),
  });
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "role.created",
    resourceType: "ac",
    resourceId: name,
    metadata: { permissions },
  });
  return { name, builtin: false, permissions, organizationId: params.organizationId };
}

export async function updateRole(
  db: SystemsDb,
  params: { organizationId: string; name: string; permissions: readonly string[]; actorUserId: string },
): Promise<RoleSummary> {
  const name = params.name.trim().toLowerCase();
  if ((BUILTIN_ROLES as readonly string[]).includes(name)) {
    throw DomainError.validation("Built-in roles cannot be modified");
  }
  const permissions = validateRolePermissions(params.permissions);
  const updated = await db
    .update(organizationRoles)
    .set({ permission: JSON.stringify(toStatementMap(permissions)), updatedAt: new Date() })
    .where(and(eq(organizationRoles.organizationId, params.organizationId), eq(organizationRoles.role, name)))
    .returning();
  if (updated.length === 0) throw DomainError.notFound("Role not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "role.updated",
    resourceType: "ac",
    resourceId: name,
    metadata: { permissions },
  });
  return { name, builtin: false, permissions, organizationId: params.organizationId };
}

export async function deleteRole(
  db: SystemsDb,
  params: { organizationId: string; name: string; actorUserId: string },
): Promise<{ deleted: true }> {
  const name = params.name.trim().toLowerCase();
  if ((BUILTIN_ROLES as readonly string[]).includes(name)) {
    throw DomainError.validation("Built-in roles cannot be deleted");
  }
  const rows = await db
    .select({ role: members.role })
    .from(members)
    .where(eq(members.organizationId, params.organizationId));
  const inUse = rows.some((row) => parseRoles(row.role).includes(name));
  if (inUse) throw DomainError.conflict("Role is still assigned to one or more members");
  const deleted = await db
    .delete(organizationRoles)
    .where(and(eq(organizationRoles.organizationId, params.organizationId), eq(organizationRoles.role, name)))
    .returning();
  if (deleted.length === 0) throw DomainError.notFound("Role not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "role.deleted",
    resourceType: "ac",
    resourceId: name,
  });
  return { deleted: true };
}

export async function listDynamicRoleRows(db: SystemsDb, organizationId: string) {
  return db
    .select()
    .from(organizationRoles)
    .where(eq(organizationRoles.organizationId, organizationId))
    .orderBy(asc(organizationRoles.role));
}
