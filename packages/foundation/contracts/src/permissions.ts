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
  task: ["read", "create", "update", "delete"],
  billing: ["read", "manage"],
  notification: ["read", "manage"],
  webhook: ["read", "manage"],
  apiKey: ["read", "create", "delete"],
  agent: ["read", "manage", "run_tools", "approve"],
  audit: ["read"],
  content: ["read", "create", "update", "delete", "publish"],
  commerce: ["read", "manage"],
  storage: ["read", "write", "delete"],
  admin: ["read", "manage", "impersonate"],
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
  "task:read",
  "billing:read",
  "notification:read",
  "agent:read",
  "content:read",
  "commerce:read",
] as const satisfies readonly PermissionKey[];

/** Platform-admin resources are never granted by an organization role. */
const PLATFORM_ONLY_PERMISSIONS: readonly string[] = ALL_PERMISSIONS.filter((permission) =>
  permission.startsWith("admin:"),
);

/** Built-in role -> permission keys. `"*"` means every permission (owner). */
export const ROLE_PERMISSIONS: Record<BuiltinRole, readonly string[]> = {
  owner: ["*"],
  admin: ALL_PERMISSIONS.filter(
    (permission) => permission !== "organization:delete" && !PLATFORM_ONLY_PERMISSIONS.includes(permission),
  ),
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

/** Validate and de-duplicate permission keys, dropping wildcard duplicates. */
export function normalizePermissions(permissions: readonly string[]): PermissionKey[] {
  const valid = new Set<string>(ALL_PERMISSIONS);
  const out = new Set<PermissionKey>();
  for (const raw of permissions) {
    const permission = raw.trim();
    if (permission === "*") {
      return [...ALL_PERMISSIONS];
    }
    if (permission.endsWith(":*")) {
      const resource = permission.slice(0, -2) as PermissionResource;
      if (resource in statements) {
        for (const action of statements[resource]) out.add(`${resource}:${action}` as PermissionKey);
      }
      continue;
    }
    if (!valid.has(permission)) {
      throw new Error(`Unknown permission "${permission}"`);
    }
    out.add(permission as PermissionKey);
  }
  return [...out];
}

/** Intersect permission lists using wildcard-aware satisfaction. */
export function intersectPermissions(
  a: readonly string[],
  b: readonly string[],
): string[] {
  const out: string[] = [];
  for (const permission of ALL_PERMISSIONS) {
    if (hasPermission(a, permission) && hasPermission(b, permission)) out.push(permission);
  }
  return out;
}

/**
 * Map an OAuth/MCP scope to platform permissions. Scopes use `resource:read` / `resource:write`
 * (write implies every non-read action on the resource) plus `resource:action` exact keys and `*`.
 */
const SCOPE_RESOURCE_ALIASES: Record<string, PermissionResource> = {
  projects: "project",
  tasks: "task",
  notifications: "notification",
  agents: "agent",
  webhooks: "webhook",
  members: "member",
  invitations: "invitation",
  teams: "team",
  contents: "content",
};

/** Resolve a scope resource name; plural OAuth scope names (projects, tasks, ...) alias the registry resource. */
function scopeResource(name: string): PermissionResource | null {
  if (name in statements) return name as PermissionResource;
  return SCOPE_RESOURCE_ALIASES[name] ?? null;
}

export function permissionsForScopes(scopes: readonly string[]): string[] {
  const out = new Set<string>();
  const valid = new Set<string>(ALL_PERMISSIONS);
  for (const raw of scopes) {
    const scope = raw.trim();
    if (!scope) continue;
    if (scope === "*" || scope === "platform") {
      for (const permission of ALL_PERMISSIONS) {
        if (!permission.startsWith("admin:")) out.add(permission);
      }
      continue;
    }
    if (scope.endsWith(":read")) {
      const resource = scopeResource(scope.slice(0, -5));
      if (resource && (statements[resource] as readonly string[]).includes("read")) {
        out.add(`${resource}:read`);
        continue;
      }
    }
    if (scope.endsWith(":write")) {
      const resource = scopeResource(scope.slice(0, -6));
      if (resource && resource !== "admin") {
        for (const action of statements[resource]) {
          if (action === "read" || action === "delete") continue;
          out.add(`${resource}:${action}`);
        }
        continue;
      }
    }
    if (valid.has(scope) && !scope.startsWith("admin:")) out.add(scope);
  }
  return [...out];
}
