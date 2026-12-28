# @navin_hill/contracts

Adapter-agnostic contracts shared by every `@navin_hill` package: permission registry, Zod schemas, ports, session types and config.

## Overview

This package is the dependency root of the platform (`contracts → db → core → features`). It owns the single permission registry read by humans, API keys, agents and MCP OAuth scopes, the `Session`/`AuthAdapter` identity contract used by HTTP guards, UI, MCP and agents, the port interfaces adapters implement, Zod input schemas, and the `NavinConfig` shape used by `navinhill.config.ts` and `@navin_hill/cli`, plus the install-flow registries, resolvers and deterministic config/env renderers shared by the CLI and the Studio GUI Installer. Adapters implement these contracts and never import feature packages.

## Install

```sh
pnpm add @navin_hill/contracts
```

Only runtime dependency: `zod`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import {
  ROLE_PERMISSIONS,
  defineConfig,
  hasPermission,
  permissionsForScopes,
  validateConfig,
  type NavinConfig,
} from "@navin_hill/contracts";

hasPermission(ROLE_PERMISSIONS.admin, "project:create"); // true
hasPermission(ROLE_PERMISSIONS.member, "project:create"); // false
permissionsForScopes(["project:read", "task:write"]); // project:read + task:create/update

const config: NavinConfig = defineConfig({
  mode: "local",
  runtime: "node",
  database: "pglite",
  auth: { adapter: "better-auth", methods: { password: true } },
  tenancy: { orgAboveProjects: true, personalOrg: true, teams: true, dynamicRoles: true },
});
const errors = validateConfig(config).filter((issue) => issue.severity === "error");
```

### Install flows

```ts
import {
  CAPABILITY_PORTS,
  MODE_PRESETS,
  applyArchetypeDefaults,
  installFlowIssues,
  renderEnvExample,
  renderNavinConfigSource,
  resolveCapabilities,
  setCapability,
} from "@navin_hill/contracts";

let config = applyArchetypeDefaults(MODE_PRESETS.local, "studio", {
  studio: "wedding-planner",
  flavor: "multi-client",
});
config = setCapability(config, "billing", { state: "staged", adapter: "stripe", fallback: "hidden", scope: "shared" });
const resolved = resolveCapabilities(config); // { billing: { state: "staged", activeAdapter: "hidden", ... }, ... }
const errors = installFlowIssues(config).filter((issue) => issue.severity === "error");
const configSource: string = renderNavinConfigSource(config);
const envSource: string = renderEnvExample(config);
```

## API

Single entry `.` (no subpaths), re-exporting six modules:

- **permissions** — `statements`, `ALL_PERMISSIONS`, `BUILTIN_ROLES`, `ROLE_PERMISSIONS`, `hasPermission`, `isBuiltinRole`, `splitPermissionKey`, `flattenStatements`, `toStatementMap`, `normalizePermissions`, `intersectPermissions`, `permissionsForScopes`. Resources: `organization`, `member`, `invitation`, `team`, `ac`, `project`, `task`, `billing`, `notification`, `webhook`, `apiKey`, `agent`, `audit`, `content`, `commerce`, `storage`, `admin`. Types: `PermissionKey`, `PermissionResource`, `PermissionAction`, `PermissionStatements`, `BuiltinRole`.
- **config** - `NavinMode` (`browser|local|cloud|static|hybrid`), `NavinRuntime`, `NavinDatabase`, `NavinAuthAdapter`, `NavinMailAdapter`, `NavinStorageAdapter`, `NavinConfig` (including `archetype`, `flavor`, `studio`, `apps`, `authoring`, `capabilities`, `extends`, `ui.template`), `defineConfig`, `MODE_PRESETS`, `validateConfig`, `ConfigIssue`.
- **install-flows** - `NavinArchetype`, `NavinAuthoring`, `NavinCapabilityId` (16 ports), `NavinCapabilityState` (`absent|staged|enabled`), `NavinCapabilityScope` (`per-profile|shared`), `NavinCapabilityFallback` (`mock|hidden`), `NavinCapabilityConfig`, `NavinCapabilityMap`, `ResolvedCapability`, `CapabilityPortDefinition`, `CapabilityAdapterDefinition`, `CapabilityFallbackDefinition`, `EnvRequirement`, `PackagePlanEntry`, `NavinAppDefinition`, `DomainStudioDefinition`, `ArchetypeDefinition`, `ArchetypeFlavorDefinition`, `RenderConfigOptions`; registries `CAPABILITY_PORTS`, `CAPABILITY_IDS`, `HORIZONTAL_APPS`, `DOMAIN_STUDIOS`, `APP_CATALOG`, `WEBSITE_TEMPLATES`, `TEMPLATE_SUGGESTED_PRESETS`, `ARCHETYPES`; helpers `getCapabilityPort`, `getCapabilityAdapter`, `getApp`, `getDomainStudio`, `getArchetype`; resolvers/mutations `resolveCapabilities`, `effectiveCoreAdapters`, `resolveProjectApps`, `planPackages`, `cloneConfig`, `setCapability`, `mergeConfigs`, `applyArchetypeDefaults`, `installFlowIssues`; renderers `renderNavinConfigSource`, `capabilityEnvRequirements`, `renderEnvExample`.
- **ports** — `RuntimeAdapter`, `MailAdapter` (+ `MailMessage`, `MailAttachment`, `MailDeliveryError`), `StorageAdapter`, `BillingGateway`, `CommerceGateway`, `SharingAdapter`, `ContentAdapter`, `WebhookSender`, `ToolDescriptor`, `ApprovalPolicy`, `Policy`, `PolicyDecision`, `AlertInput`.
- **schemas** — Zod schemas (and inferred input types) for organizations, invitations, members, teams, roles, projects, project members, tasks, sharing, notifications, notification preferences, webhook endpoints, agents, agent grants, API keys, tool calls, approvals, checkout/subscription/usage, content, products, commerce checkout, admin user updates, sign-in/sign-up, forgot/reset password.
- **types** — `Session`, `AuthAdapter`, `SessionUser`, `SessionOrganization`, `AgentPrincipal`, `AuthMethod`, and summary shapes (`OrganizationSummary`, `MemberSummary`, `InvitationSummary`, `TeamSummary`, `ProjectSummary`, `TaskSummary`, `RoleSummary`, `ResourceShareSummary`, `NotificationSummary`, `OutboxMessageSummary`, `AuditEventSummary`, `ApiKeySummary`, `AgentSummary`, `ApprovalRequestSummary`, `ProductSummary`, `OrderSummary`, `PlanDefinition`, `ToolCallReceipt`, ...).

## Notes

- `owner` is wildcard `"*"`; `admin` is every permission except `organization:delete` and platform `admin:*`; `member` is a fixed read-only set. Platform-admin resources are never granted by an organization role.
- `normalizePermissions` expands `*` and `resource:*` and rejects unknown keys; `hasPermission` matches exact keys, `*` and `resource:*`. `permissionsForScopes` maps OAuth-style `resource:read`/`resource:write` scopes plus exact `resource:action` keys; write never implies `delete` or `admin:*`.
- `validateConfig` encodes the mode/runtime rules used by `navin doctor`: browser mode needs `pglite`/`memory`, cloud mode rejects `pglite`, Cloudflare rejects `pg`, edge runtimes reject `pglite`, static mode rejects Better Auth and agents, content `db` needs a database, SCIM rejects `neon-http`, and hybrid mode is flagged experimental.
- `database: "neon"` is kept as an alias of `"neon-http"`.
- Install-flow resolution: `capabilities` entry wins over legacy `mode/runtime/database/auth/mail/storage/features` fields, and configs without `capabilities` resolve from those legacy fields. `staged` + `fallback: "mock"` sets `activeAdapter` to the mock adapter id (e.g. `none`, `pglite`, `console`), `staged` + `fallback: "hidden"` sets `"hidden"`, `absent` sets `"absent"`. `setCapability` keeps the legacy fields in sync; `scope` defaults to `per-profile`. `validateConfig` validates effective adapters and appends `installFlowIssues` (archetype/flavor/studio/app/template, unknown state/adapter/fallback/scope, adapter/mode or runtime conflicts and `requires` dependency errors).
- `renderNavinConfigSource` emits deterministic 2-space JSON body inside `defineConfig(...)` (optionally with an unquoted `extends` key for profiles); `renderEnvExample` lists enabled keys uncommented, staged keys commented out and notes `APP_URL`/`PGLITE_DATA_DIR` where relevant.
- Pure TypeScript with no React/DOM dependency; `permissions.test.ts` covers the permission helpers and `install-flows.test.ts` covers registries, lifecycle resolution, mutations, validation and renderers.

## Related packages

- `@navin_hill/db` — persistence typed against these contracts.
- `@navin_hill/core` — domain implementation of the contracts.
- `@navin_hill/access` — feature re-export of the permission registry.
- `@navin_hill/cli` — uses `defineConfig`, `MODE_PRESETS` and `validateConfig`.
