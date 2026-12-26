import type { ReactNode } from "react";

import { BUILTIN_ROLES, hasPermission, isBuiltinRole } from "@navin_hill/contracts";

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
