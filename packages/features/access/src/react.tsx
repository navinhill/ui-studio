import { useMemo, useState, type FormEvent, type ReactNode } from "react";

import {
  BUILTIN_ROLES,
  type PermissionKey,
  type RoleSummary,
  hasPermission,
  isBuiltinRole,
} from "@navin_hill/contracts";
import { Button } from "@navin_hill/ui-studio/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@navin_hill/ui-studio/card";
import { Input } from "@navin_hill/ui-studio/input";
import { Label } from "@navin_hill/ui-studio/label";

const roleLabel = (role: string) => role.charAt(0).toUpperCase() + role.slice(1);

const selectClass =
  "border-border bg-background text-foreground focus-visible:border-ring focus-visible:ring-ring/50 h-8 rounded-[var(--ui-radius-control,var(--radius-md))] border px-2.5 text-sm outline-none focus-visible:ring-3 disabled:opacity-50";

export function RoleBadge({ role }: { role: string }) {
  const builtin = isBuiltinRole(role);
  return (
    <span
      data-slot="role-badge"
      className={
        builtin
          ? "bg-secondary text-secondary-foreground inline-flex h-6 items-center rounded-[var(--ui-radius-pill,999px)] px-2 text-xs font-medium"
          : "bg-muted text-muted-foreground inline-flex h-6 items-center rounded-[var(--ui-radius-pill,999px)] px-2 text-xs font-medium"
      }
    >
      {roleLabel(role)}
    </span>
  );
}

export interface RoleSelectProps {
  value: string;
  onChange: (role: string) => void;
  roles?: readonly string[];
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
}

export function RoleSelect({
  value,
  onChange,
  roles = BUILTIN_ROLES,
  disabled,
  id,
  ...rest
}: RoleSelectProps) {
  const options = roles.includes(value) ? roles : [...roles, value];
  return (
    <select
      id={id}
      aria-label={rest["aria-label"]}
      className={selectClass}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((role) => (
        <option key={role} value={role}>
          {roleLabel(role)}
        </option>
      ))}
    </select>
  );
}

export interface PermissionGateProps {
  session: { permissions: readonly string[] } | null | undefined;
  permission: string;
  children: ReactNode;
  fallback?: ReactNode;
}

/** Renders children only when the session holds the permission. UI sugar; server still guards. */
export function PermissionGate({ session, permission, children, fallback = null }: PermissionGateProps) {
  if (!session || !hasPermission(session.permissions, permission)) return <>{fallback}</>;
  return <>{children}</>;
}

export interface RolesPanelProps {
  roles: RoleSummary[];
  /** Permission keys that can be granted to custom roles (typically non-admin registry keys). */
  assignablePermissions: readonly string[];
  canManage: boolean;
  onCreate?: (input: { name: string; permissions: string[] }) => Promise<void> | void;
  onUpdate?: (name: string, permissions: string[]) => Promise<void> | void;
  onDelete?: (name: string) => Promise<void> | void;
  /** Optional human-friendly group labels for permission resources. */
  resourceLabels?: Record<string, string>;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}

function groupPermissions(permissions: readonly string[]): Array<[resource: string, keys: string[]]> {
  const groups = new Map<string, string[]>();
  for (const permission of permissions) {
    const resource = permission.split(":")[0] ?? "other";
    groups.set(resource, [...(groups.get(resource) ?? []), permission]);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

/**
 * Dynamic role editor: built-in roles are read-only; custom roles can be created, edited
 * and deleted. Permissions come from the single registry (never a second hard-coded map).
 */
export function RolesPanel({
  roles,
  assignablePermissions,
  canManage,
  onCreate,
  onUpdate,
  onDelete,
  resourceLabels = {},
}: RolesPanelProps) {
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [editSelected, setEditSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const groups = useMemo(() => groupPermissions(assignablePermissions), [assignablePermissions]);

  function toggle(list: string[], key: string): string[] {
    return list.includes(key) ? list.filter((item) => item !== key) : [...list, key];
  }

  function startEdit(role: RoleSummary) {
    setEditing(role.name);
    setEditSelected(role.permissions.filter((permission) => permission !== "*" && !permission.startsWith("admin:")));
    setError(null);
  }

  async function run(action: () => Promise<void> | void) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !onCreate) return;
    await run(async () => {
      await onCreate({ name: name.trim().toLowerCase(), permissions: selected });
      setName("");
      setSelected([]);
    });
  }

  function PermissionPicker({
    values,
    onChange,
    idPrefix,
    disabled,
  }: {
    values: readonly string[];
    onChange: (next: string[]) => void;
    idPrefix: string;
    disabled?: boolean;
  }) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(([resource, keys]) => (
          <fieldset key={resource} className="border-border grid gap-1.5 rounded-[var(--ui-radius-control,var(--radius-md))] border p-3">
            <legend className="text-muted-foreground px-1 text-[11px] font-medium tracking-wide uppercase">
              {resourceLabels[resource] ?? resource}
            </legend>
            {keys.map((key) => {
              const id = `${idPrefix}-${key.replace(":", "-")}`;
              return (
                <label key={key} htmlFor={id} className="text-foreground flex items-center gap-2 text-xs">
                  <input
                    id={id}
                    type="checkbox"
                    className="accent-primary size-3.5"
                    checked={values.includes(key)}
                    disabled={disabled}
                    onChange={() => onChange(toggle([...values], key))}
                  />
                  <span>{key.split(":")[1]}</span>
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Roles &amp; permissions</CardTitle>
        <CardDescription>
          Built-in roles stay fixed. Custom roles combine registry permissions and apply immediately to
          assigned members.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}

        <ul className="divide-border divide-y">
          {roles.map((role) => {
            const isEditing = editing === role.name;
            const permissionList =
              role.permissions.includes("*") ? ["* (all permissions)"] : role.permissions;
            return (
              <li key={role.name} className="grid gap-2 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <RoleBadge role={role.name} />
                    <span className="text-muted-foreground text-xs">
                      {role.builtin ? "Built-in" : "Custom"} · {permissionList.length}{" "}
                      {permissionList.length === 1 ? "permission" : "permissions"}
                    </span>
                  </div>
                  {!role.builtin && canManage && !isEditing && onUpdate ? (
                    <div className="flex items-center gap-1.5">
                      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => startEdit(role)}>
                        Edit
                      </Button>
                      {onDelete ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => run(() => onDelete(role.name))}
                        >
                          Delete
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                {!isEditing ? (
                  <div className="flex flex-wrap gap-1.5">
                    {role.builtin ? (
                      <span className="text-muted-foreground text-xs">
                        {role.permissions.includes("*")
                          ? "Every permission"
                          : `${role.permissions.length} registry permissions`}
                      </span>
                    ) : (
                      permissionList.slice(0, 12).map((permission) => (
                        <span
                          key={permission}
                          className="bg-muted text-muted-foreground inline-flex h-5 items-center rounded-[var(--ui-radius-pill,999px)] px-2 font-mono text-[11px]"
                        >
                          {permission}
                        </span>
                      ))
                    )}
                    {!role.builtin && permissionList.length > 12 ? (
                      <span className="text-muted-foreground text-xs">+{permissionList.length - 12} more</span>
                    ) : null}
                  </div>
                ) : (
                  <div className="grid gap-3">
                    <PermissionPicker
                      idPrefix={`edit-${role.name}`}
                      values={editSelected}
                      onChange={setEditSelected}
                      disabled={busy}
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={busy}
                        onClick={() =>
                          run(async () => {
                            await onUpdate?.(role.name, editSelected);
                            setEditing(null);
                          })
                        }
                      >
                        Save permissions
                      </Button>
                      <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setEditing(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {canManage && onCreate ? (
          <form onSubmit={handleCreate} className="border-border grid gap-3 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-4">
            <div className="flex flex-wrap items-end gap-2">
              <div className="grid min-w-52 flex-1 gap-1.5">
                <Label htmlFor="navin-role-name">New custom role</Label>
                <Input
                  id="navin-role-name"
                  placeholder="editor"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  disabled={busy}
                />
              </div>
              <Button type="submit" disabled={busy || !name.trim()}>
                {busy ? "Saving…" : "Create role"}
              </Button>
            </div>
            <PermissionPicker idPrefix="create-role" values={selected} onChange={setSelected} disabled={busy} />
          </form>
        ) : null}
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        {roles.filter((role) => role.builtin).length} built-in · {roles.filter((role) => !role.builtin).length} custom
      </CardFooter>
    </Card>
  );
}

/** Convenience helper: registry permissions safe to grant to organization roles. */
export function organizationAssignablePermissions(all: readonly string[]): PermissionKey[] {
  return all.filter((permission) => !permission.startsWith("admin:")) as PermissionKey[];
}
