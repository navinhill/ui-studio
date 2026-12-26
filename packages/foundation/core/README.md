# @navin_hill/core

Pure TypeScript domain core for the `@navin_hill` platform: permissions, organizations, teams, roles, sharing, projects/tasks, billing, notifications, agents, OAuth, content, commerce, admin and audit.

## Overview

Feature packages re-export focused slices of this package; the rules live here. `@navin_hill/core` works on a driver-agnostic `SystemsDb` from `@navin_hill/db` and values from `@navin_hill/contracts`, and owns the tenant model (one personal organization per user, organizations above projects, project membership and resource shares, teams), authorization (built-in `owner|admin|member` roles plus dynamic roles from `organization_roles`, expanded against the one permission registry used by humans, API keys, agents and MCP scopes), and the stateful workflows behind them. It has no HTTP, React or provider SDK dependency.

## Install

```sh
pnpm add @navin_hill/core
```

Dependencies: `@navin_hill/contracts`, `@navin_hill/db`, `drizzle-orm`, `zod`. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import {
  assertOrgPermission,
  can,
  createProject,
  getOrgAccess,
  grantResourceShare,
  resolveRolePermissions,
} from "@navin_hill/core";
import type { SystemsDb } from "@navin_hill/db";

export async function createSharedProject(db: SystemsDb, orgId: string, userId: string, name: string) {
  assertOrgPermission(await getOrgAccess(db, orgId, userId), "project:create");
  const project = await createProject(db, { organizationId: orgId, name, createdBy: userId });
  await grantResourceShare(db, {
    organizationId: orgId,
    resourceType: "project",
    resourceId: project.id,
    subjectType: "team",
    subjectId: "team_123",
    level: "editor",
    actorUserId: userId,
  });
  return project;
}

can(resolveRolePermissions(["member"]), "project:read"); // true
```

## API

Single entry `.` exporting these module areas:

- **permissions / roles / session** — `parseRoles`, `loadCustomRoles`, `resolveRolePermissions`, `can`, `getOrgPermissions`; `listRoles`, `createRole`, `updateRole`, `deleteRole`; `loadSessionForUser`, `getOrgAccess`, `assertOrgPermission`, `isUserBanned`, `findUserById`; `ensureLocalOwner`, `LOCAL_OWNER_ID`.
- **organizations / teams** — `createOrganization`, `ensurePersonalOrganization`, `listOrganizationsForUser`, `getOrganization`, `updateOrganization`, `leaveOrganization`, `deleteOrganization`, `getMembership`, `listMembers`, `updateMemberRole`, `removeMember`, `createInvitation`, `listInvitations`, `resolveInvitation`, `acceptInvitation`, `revokeInvitation`, `countPendingInvitations`; `listTeams`, `getTeam`, `createTeam`, `updateTeam`, `deleteTeam`, `listTeamMembers`, `addTeamMember`, `removeTeamMember`.
- **sharing / policies** — `grantResourceShare`, `revokeResourceShare`, `listResourceShares`, `resolveShareLevel`, `assertShareAccess`, `shareLevelAtLeast`, `maxShareLevel`, `userSubjectIds`, `createTablesSharingAdapter`; `definePolicy`, `allowDecision`, `denyDecision`, `evaluateAll`, `evaluateAny`, `PolicyEngine`, `createPolicyEngine`.
- **projects** — `listProjects`, `createProject`, `getProject`, `updateProject`, `deleteProject`, `listProjectMembers`, `addProjectMember`, `removeProjectMember`, `getProjectAccess`, `assertProjectAccess`, `listAccessibleProjects`, `listTasks`, `createTask`, `updateTask`, `deleteTask`.
- **notifications** — `createNotification`, `listNotifications`, `updateNotification`, `getNotificationPreference`, `listNotificationPreferences`, `updateNotificationPreference`, `enqueueOutbox`, `listOutbox`, `dispatchOutbox`, `notify`, `notifyOrgAdmins`, `raiseAlert`, `listWebhookEndpoints`, `createWebhookEndpoint`, `deleteWebhookEndpoint`, `enqueueWebhookEvent`.
- **billing / commerce** — `DEFAULT_PLANS`, `getStoredSubscription`, `getBillingContext`, `hasEntitlement`, `getEntitlementNumber`, `requireEntitlement`, `startCheckout`, `openBillingPortal`, `applySubscriptionSnapshot`, `handleBillingWebhook`, `recordUsage`, `getUsageSummary`, `listUsage`, `checkSeatLimit`, `entitlementPolicy`, `usageLimitPolicy`, `planEntitlements`, `findPlan`, `resolvePlanForPrice`, `parseEntitlementValue`, `entitlementValueToString`; `listProducts`, `getProduct`, `createProduct`, `updateProduct`, `deleteProduct`, `createCommerceCheckout`, `handleCommerceWebhook`, `markOrderPaid`, `listOrders`, `getOrder`.
- **agents / approvals** — `defineTool`, `ToolRegistry`, `createToolRegistry`, `createDefaultToolRegistry`, `listAgents`, `getAgent`, `createAgent`, `updateAgent`, `deleteAgent`, `listAgentGrants`, `grantAgentPermission`, `revokeAgentPermission`, `computeEffectivePermissions`, `createApiKey`, `listApiKeys`, `revokeApiKey`, `authenticateApiKey`, `createApiKeyAuthAdapter`, `composeAuthAdapters`, `scopeAllowsTool`, `buildToolExecutionContext`, `executeToolCall`, `listApprovals`, `getApproval`, `decideApproval`, `listAgentToolCalls`; `evaluateApprovalPolicy`, `isExactSingleCommand`, `validateAllowlist`, `DEFAULT_APPROVAL_POLICY`.
- **oauth** — `OAUTH_SCOPES`, `registerOAuthClient`, `getOAuthClient`, `validateAuthorizationRequest`, `buildAuthorizationRedirect`, `approveAuthorization`, `exchangeAuthorizationCode`, `refreshOAuthAccessToken`, `revokeOAuthToken`, `authenticateOAuthAccessToken`, `authenticateBearerCredential`, `authorizationServerMetadata`, `protectedResourceMetadata`, `normalizeRequestedScopes`.
- **content** — `defineCollection`, `createContentService` (returns `list`, `get`, `upsert`, `remove`, `related` with schema validation and draft filtering), `buildSitemap`, `buildRobots`, `buildRss`, `buildJsonLd`, `renderMetaTags`, `contentSitemapEntries`, `escapeXml`, `absoluteUrl`.
- **admin / audit / primitives** — `isPlatformAdmin`, `requirePlatformAdmin`, `listPlatformUsers`, `updatePlatformUser`, `listPlatformOrganizations`, `getPlatformStats`, `listUserOrganizations`; `recordAudit`, `listAuditEvents`, `listAllAuditEvents`, `exportAuditEventsCsv`, `countAuditEvents`; `DomainError`, `isDomainError`, `newId`, `slugify`, `personalOrganizationId`, `isPersonalOrganizationId`, `generateToken`, `sha256Hex`, `sha256Base64Url`, `base64UrlEncode`, `timingSafeEqualString`, `normalizeEmail`.

## Notes

- Mutations record audit events. `DomainError` carries an HTTP-ready `code`, `status` and `title` (`bad_request`, `unauthorized`, `forbidden`, `not_found`, `conflict`, `validation`, `gone`); never branch on its message.
- Tenancy guards: the last owner cannot be demoted or removed, only owners change ownership, personal organizations cannot be deleted, and invitations are stored as SHA-256 hashes, bound to the invited email and single-use (accepting again as the same member is idempotent).
- Approvals: in-app calls can pause as `approval_required`; headless calls (MCP, API keys, scheduled) never pause and evaluate an `ApprovalPolicy` instead. The default policy is `{ mode: "deny" }`; `allowlist` entries must be exact single commands, and the denylist always wins.
- Notifications: `notify()` fans out in-app, email and webhook through one outbox. `dispatchOutbox` retries transient failures with exponential backoff up to `maxAttempts`, then dead-letters; permanent failures dead-letter immediately. Webhook rows are delivered by a `WebhookSender` adapter (for example `@navin_hill/notifications-webhook`), which signs requests when the endpoint has a secret.
- Billing and commerce webhooks are idempotent through `processed_webhooks`. `DEFAULT_PLANS` ships `free`, `pro` and `enterprise` definitions.
- Pure TypeScript (no React/DOM, no vendor SDKs); `platform.test.ts` runs against the PGlite adapter and covers teams/roles/sharing, policies, notifications, billing, agents/API keys, OAuth PKCE, commerce, SEO helpers and admin moderation.

## Related packages

- `@navin_hill/contracts` — registry, schemas, ports and session types consumed here.
- `@navin_hill/db` — schema and `SystemsDb` type.
- `@navin_hill/testing` — database contract suite exercising core flows.
- `@navin_hill/access`, `@navin_hill/organizations`, `@navin_hill/projects`, `@navin_hill/agents` — focused feature surfaces over this package.
