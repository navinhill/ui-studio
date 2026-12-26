# @navin_hill/agents

Agent feature: agent principals, permission grants, API keys, the shared tool registry, approvals and MCP OAuth-backed tool calls.

## Overview

`@navin_hill/agents` exposes the agent and tool execution services from `@navin_hill/core`. Agents never borrow a user's identity: an agent has explicit permission grants, API keys are hashed at rest, scoped and optionally bound to an agent, and every tool call is checked against the same permission registry and tool registry used by in-app calls, MCP tools and approval policy. Effective permissions are the intersection of the org role, token scopes and optional agent grants. The `./react` entry provides agent, approval, tool-runner and API-key panels on `@navin_hill/ui-studio` primitives.

## Install

```sh
pnpm add @navin_hill/agents
# for the ./react entry
pnpm add react@^19 react-dom@^19 @navin_hill/ui-studio
```

`./react` peers: `react`, `react-dom` `^19.2.8`, `@navin_hill/ui-studio`. Import tokens once:

```css
@import "@navin_hill/ui-studio-theme/tokens.css";
```

Workspace development resolves the TypeScript source (. -> ./src/index.ts, ./react -> ./src/react.tsx); published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import {
  createApiKey,
  createDefaultToolRegistry,
  executeToolCall,
  grantAgentPermission,
  createAgent,
} from "@navin_hill/agents";
import type { SystemsDb } from "@navin_hill/db";

export async function runListProjects(db: SystemsDb, organizationId: string, userId: string) {
  const agent = await createAgent(db, { organizationId, name: "Reporter", runtime: "api", actorUserId: userId });
  await grantAgentPermission(db, { organizationId, agentId: agent.id, permission: "project:read", actorUserId: userId });
  const key = await createApiKey(db, { organizationId, name: "reporter-key", scopes: ["project:read"], agentId: agent.id, createdBy: userId });

  const registry = createDefaultToolRegistry();
  const receipt = await executeToolCall(
    db,
    registry,
    { db, organizationId, userId, userEmail: "bot@example.test", userName: "Reporter", permissions: ["project:read"], agentId: agent.id },
    { tool: "projects.list", input: {}, headless: true },
  );
  return { key, receipt };
}
```

## API

- `.` — `ToolRegistry`, `createToolRegistry`, `createDefaultToolRegistry` (tools: `projects.list`, `projects.create`, `projects.update`, `tasks.list`, `tasks.create`, `audit.list`), `defineTool`, `scopeAllowsTool`, `buildToolExecutionContext`, `executeToolCall`; `listAgents`, `getAgent`, `createAgent`, `updateAgent`, `deleteAgent`, `listAgentGrants`, `grantAgentPermission`, `revokeAgentPermission`, `computeEffectivePermissions`; `createApiKey`, `listApiKeys`, `revokeApiKey`, `authenticateApiKey`, `createApiKeyAuthAdapter`; `listApprovals`, `getApproval`, `decideApproval`, `listAgentToolCalls`; `evaluateApprovalPolicy`, `isExactSingleCommand`, `validateAllowlist`, `DEFAULT_APPROVAL_POLICY`; types `RegisteredTool`, `ToolExecutionContext`, `ExecuteToolOptions`, `ApiKeyAuthResult`, `ApprovalPolicyOutcome`, `ApprovalPolicyResult`, `AgentSummary`, `AgentGrantSummary`, `ApiKeySummary`, `ApprovalRequestSummary`, `ToolCallReceipt`, `ToolDescriptor`.
- `./react` — `AgentsPanel` (`agents`, `selectedAgentId`, `grants`, `assignablePermissions`, `canManage`, `onSelect`, `onCreate`, `onDelete`, `onGrant`, `onRevokeGrant`), `ApprovalsPanel` (`approvals`, `canApprove`, `onDecide`), `ToolRunnerPanel` (`tools`, `canRun`, `agentId`, `onCall`), `ApiKeysPanel` (`apiKeys`, `agents`, `canManage`, `scopeOptions`, `onCreate`, `onRevoke`); types `AgentsPanelProps`, `ApprovalsPanelProps`, `ToolRunnerTool`, `ToolRunnerPanelProps`, `ApiKeysPanelProps`.

## Notes

- Tool calls return a `ToolCallReceipt` with status `executed`, `approval_required`, `denied` or `failed`. In-app calls (`headless` false/omitted) create a pending approval when the tool requires it; headless calls resolve through `evaluateApprovalPolicy` and never pause.
- `DEFAULT_APPROVAL_POLICY` is `{ mode: "deny" }`. Allowlist entries must be exact single commands (`isExactSingleCommand`); the denylist always wins regardless of mode or approver.
- API keys are returned once at creation; only a hash is stored. `authenticateApiKey` / `createApiKeyAuthAdapter` authenticate bearer keys; `authenticateBearerCredential` in `@navin_hill/core` also accepts OAuth access tokens.
- The default tool registry is the single source read by the in-app runner, MCP `tools/list` and approval policy. Tool descriptors declare `permission`, `risk`, `requiresApproval`, `scopes` and `agentTool`.
- `ApiKeysPanel` shows the secret once and defaults `scopeOptions` to `project:read`, `project:write`, `task:read`, `task:write`, `audit:read`, `agent:read`. React screens use `@navin_hill/ui-studio` primitives and semantic tokens only.

## Related packages

- `@navin_hill/core` — agent, API key, approval and OAuth services.
- `@navin_hill/contracts` — `ToolDescriptor`, `ApprovalPolicy`, permission keys.
- `@navin_hill/access` — permission registry and `can()`.
- `@navin_hill/audit` — audit trail for tool calls and approvals.
- `@navin_hill/billing` — entitlements such as `agents` seat/feature limits.
