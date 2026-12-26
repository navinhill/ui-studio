import {
  ALL_PERMISSIONS,
  flattenStatements,
  hasPermission,
  isBuiltinRole,
  normalizePermissions,
  ROLE_PERMISSIONS,
} from "@navin_hill/contracts";
import { type SystemsDb, organizationRoles } from "@navin_hill/db";
import { eq } from "drizzle-orm";

/** Roles are stored as a comma-separated string (Better Auth convention). */
export function parseRoles(role: string | null | undefined): string[] {
  if (!role) return ["member"];
  const roles = role
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return roles.length > 0 ? [...new Set(roles)] : ["member"];
}

/** Dynamic roles stored in organization_roles (Better Auth organizationRole.permission JSON). */
export async function loadCustomRoles(
  db: SystemsDb,
  organizationId: string,
): Promise<Record<string, string[]>> {
  const rows = await db
    .select({ role: organizationRoles.role, permission: organizationRoles.permission })
    .from(organizationRoles)
    .where(eq(organizationRoles.organizationId, organizationId));
  const out: Record<string, string[]> = {};
  for (const row of rows) {
    try {
      const parsed: unknown = JSON.parse(row.permission);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        out[row.role] = normalizePermissions(
          flattenStatements(parsed as Record<string, readonly string[]>),
        );
      }
    } catch {
      // Ignore malformed dynamic role rows; built-in permissions still apply.
    }
  }
  return out;
}

/** Expand roles (built-in + dynamic) into a flat permission list. */
export function resolveRolePermissions(
  roles: readonly string[],
  customRoles: Record<string, readonly string[]> = {},
): string[] {
  const granted = new Set<string>();
  for (const role of roles) {
    if (isBuiltinRole(role)) {
      const permissions = ROLE_PERMISSIONS[role];
      if (permissions.includes("*")) return [...ALL_PERMISSIONS];
      for (const permission of permissions) granted.add(permission);
    }
    const custom = customRoles[role];
    if (custom) {
      if (custom.includes("*")) return [...ALL_PERMISSIONS];
      for (const permission of custom) granted.add(permission);
    }
  }
  return [...granted];
}

export function can(granted: readonly string[], required: string): boolean {
  return hasPermission(granted, required);
}

export async function getOrgPermissions(
  db: SystemsDb,
  organizationId: string,
  role: string | null | undefined,
): Promise<string[]> {
  const customRoles = await loadCustomRoles(db, organizationId);
  return resolveRolePermissions(parseRoles(role), customRoles);
}
