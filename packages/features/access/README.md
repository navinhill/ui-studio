# @navin_hill/access

Access-control feature: permission registry re-exports, `can()`, policy and role/share services, and React role controls.

## Overview

`@navin_hill/access` is the feature-facing surface for authorization. The `.` entry re-exports the single permission registry from `@navin_hill/contracts` (the same keys are used by humans, API keys, agents and MCP OAuth scopes) plus the role, policy and sharing services from `@navin_hill/core`. The `./react` entry adds role and permission UI built on `@navin_hill/ui-studio` primitives and semantic tokens.

## Install

```sh
pnpm add @navin_hill/access
# for the ./react entry
pnpm add react@^19 react-dom@^19 @navin_hill/ui-studio
```

`./react` peers: `react` and `react-dom` `^19.2.8`, `@navin_hill/ui-studio`. Import the ui-studio tokens once in your app stylesheet:

```css
@import "@navin_hill/ui-studio-theme/tokens.css";
```

Workspace development resolves the TypeScript source (. -> ./src/index.ts, ./react -> ./src/react.tsx); published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import {
  ALL_PERMISSIONS,
  ROLE_PERMISSIONS,
  can,
  hasPermission,
  permissionsForScopes,
} from "@navin_hill/access";

can(ROLE_PERMISSIONS.member, "project:read"); // true
hasPermission(ROLE_PERMISSIONS.admin, "billing:manage"); // true
permissionsForScopes(["project:read", "task:write"]);
ALL_PERMISSIONS.includes("admin:impersonate"); // true
```

```tsx
import { PermissionGate, RoleBadge, RoleSelect } from "@navin_hill/access/react";

export function Toolbar({ session, role, onRoleChange }: {
  session: { permissions: readonly string[] };
  role: string;
  onRoleChange: (role: string) => void;
}) {
  return (
    <>
      <RoleBadge role={role} />
      <RoleSelect value={role} onChange={onRoleChange} />
      <PermissionGate session={session} permission="project:create" fallback={<span>Read only</span>}>
        <button type="button">New project</button>
      </PermissionGate>
    </>
  );
}
```

## API

- `.` — from `@navin_hill/contracts`: `statements`, `ALL_PERMISSIONS`, `BUILTIN_ROLES`, `ROLE_PERMISSIONS`, `hasPermission`, `isBuiltinRole`, `splitPermissionKey`, `flattenStatements`, `toStatementMap`, `normalizePermissions`, `intersectPermissions`, `permissionsForScopes` and types `BuiltinRole`, `PermissionAction`, `PermissionKey`, `PermissionResource`, `PermissionStatements`, `Policy`, `PolicyDecision`, `ResourceShareSummary`, `RoleSummary`, `ShareLevel`, `ShareSubjectType`, `ShareTuple`, `SharingAdapter`. From `@navin_hill/core`: `can`, `getOrgPermissions`, `parseRoles`, `loadCustomRoles`, `resolveRolePermissions`, `listRoles`, `createRole`, `updateRole`, `deleteRole`, `definePolicy`, `allowDecision`, `denyDecision`, `evaluateAll`, `evaluateAny`, `PolicyEngine`, `createPolicyEngine`, `grantResourceShare`, `revokeResourceShare`, `listResourceShares`, `resolveShareLevel`, `assertShareAccess`, `shareLevelAtLeast`, `maxShareLevel`, `createTablesSharingAdapter`.
- `./react` — `RoleBadge` (`role`), `RoleSelect` (`value`, `onChange`, `roles`, `disabled`, `id`), `PermissionGate` (`session`, `permission`, `children`, `fallback`), `RolesPanel` (`roles`, `assignablePermissions`, `canManage`, `onCreate`, `onUpdate`, `onDelete`, `resourceLabels`), `organizationAssignablePermissions(all)` (filters out `admin:*`), plus prop types.

## Notes

- `ROLE_PERMISSIONS` is the single source of truth: `owner` = `*`, `admin` = everything except `organization:delete` and `admin:*`, `member` = a read-only set. Custom roles live in `organization_roles` and are expanded by `resolveRolePermissions`; built-in roles cannot be redefined, modified or deleted.
- `PermissionGate` is UI sugar only — the server still guards every mutation.
- `RolesPanel` treats built-in roles as read-only and lets custom roles be created, edited and deleted; permission groups come from the registry passed in, never a second hard-coded map. `RoleSelect` keeps an unknown current value as an extra option instead of dropping it.
- React screens use `@navin_hill/ui-studio` primitives and semantic tokens/radius variables only (no raw color palette).

## Related packages

- `@navin_hill/contracts` — permission registry source.
- `@navin_hill/core` — role, policy and sharing implementations.
- `@navin_hill/organizations` — uses `RoleSelect` in its members panel.
- `@navin_hill/admin` — platform-admin surface, separate from organization roles.
- `@navin_hill/auth` — session and permission helpers for React apps.
