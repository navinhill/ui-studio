/**
 * One permission registry for the whole platform: humans, API keys, agents and MCP scopes
 * all read these keys. Resource names and actions match Better Auth's access-control
 * statement shape so the auth adapter can build its `ac` instance from the same source.
 */
export const statements = {
  organization: ["read", "update", "delete"],
  member: ["read", "create", "update", "delete"],
  invitation: ["read", "create", "cancel"],
  team: ["read", "create", "update", "delete"],
  ac: ["read", "create", "update", "delete"],
  project: ["read", "create", "update", "delete", "share"],
  billing: ["read", "manage"],
  notification: ["read", "manage"],
  apiKey: ["read", "create", "delete"],
  agent: ["read", "manage", "run_tools", "approve"],
  audit: ["read"],
} as const;

export type PermissionStatements = typeof statements;
export type PermissionResource = keyof PermissionStatements;
export type PermissionAction<R extends PermissionResource> = PermissionStatements[R][number];
export type PermissionKey = {
  [R in PermissionResource]: `${R}:${PermissionAction<R>}`;
}[PermissionResource];

export const BUILTIN_ROLES = ["owner", "admin", "member"] as const;
export type BuiltinRole = (typeof BUILTIN_ROLES)[number];

export const ALL_PERMISSIONS: readonly PermissionKey[] = (
  Object.entries(statements) as Array<[PermissionResource, readonly string[]]>
).flatMap(([resource, actions]) => actions.map((action) => `${resource}:${action}` as PermissionKey));

const MEMBER_READ_PERMISSIONS = [
  "organization:read",
  "member:read",
  "team:read",
  "ac:read",
  "project:read",
  "billing:read",
  "notification:read",
  "agent:read",
] as const satisfies readonly PermissionKey[];

/** Built-in role -> permission keys. `"*"` means every permission (owner). */
export const ROLE_PERMISSIONS: Record<BuiltinRole, readonly string[]> = {
  owner: ["*"],
  admin: ALL_PERMISSIONS.filter((permission) => permission !== "organization:delete"),
  member: MEMBER_READ_PERMISSIONS,
};

export function isBuiltinRole(role: string): role is BuiltinRole {
  return (BUILTIN_ROLES as readonly string[]).includes(role);
}

export function splitPermissionKey(permission: string): [resource: string, action: string] | null {
  const index = permission.indexOf(":");
  if (index <= 0 || index === permission.length - 1) return null;
  return [permission.slice(0, index), permission.slice(index + 1)];
}

/** True when `granted` satisfies `required` (exact, `*`, or `resource:*`). */
export function hasPermission(granted: readonly string[], required: string): boolean {
  if (granted.includes("*") || granted.includes(required)) return true;
  const parsed = splitPermissionKey(required);
  if (!parsed) return false;
  return granted.includes(`${parsed[0]}:*`);
}

/** Flatten a Better Auth style statement map (`{ project: ["read"] }`) to permission keys. */
export function flattenStatements(roleStatements: Record<string, readonly string[]>): string[] {
  const out: string[] = [];
  for (const [resource, actions] of Object.entries(roleStatements)) {
    for (const action of actions) out.push(`${resource}:${action}`);
  }
  return out;
}

/** Convert permission keys back to the statement map Better Auth expects. */
export function toStatementMap(permissions: readonly string[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const permission of permissions) {
    const parsed = splitPermissionKey(permission);
    if (!parsed) continue;
    const [resource, action] = parsed;
    (out[resource] ??= []).push(action);
  }
  return out;
}
