import { useState } from "react";

import type {
  AgentGrantSummary,
  AgentSummary,
  ApiKeySummary,
  ApprovalRequestSummary,
  ToolCallReceipt,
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

const selectClass =
  "border-border bg-background text-foreground focus-visible:border-ring focus-visible:ring-ring/50 h-8 rounded-[var(--ui-radius-control,var(--radius-md))] border px-2.5 text-sm outline-none focus-visible:ring-3 disabled:opacity-50";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}

export interface AgentsPanelProps {
  agents: AgentSummary[];
  selectedAgentId?: string | null;
  grants?: AgentGrantSummary[];
  assignablePermissions: readonly string[];
  canManage: boolean;
  onSelect?: (agentId: string) => void;
  onCreate?: (input: { name: string; description?: string; runtime?: string }) => Promise<void> | void;
  onDelete?: (agentId: string) => Promise<void> | void;
  onGrant?: (input: { permission: string; constraints?: Record<string, unknown> }) => Promise<void> | void;
  onRevokeGrant?: (permission: string) => Promise<void> | void;
}

/** Agent principals + explicit permission grants (agents never borrow user identity). */
export function AgentsPanel({
  agents,
  selectedAgentId,
  grants = [],
  assignablePermissions,
  canManage,
  onSelect,
  onCreate,
  onDelete,
  onGrant,
  onRevokeGrant,
}: AgentsPanelProps) {
  const [name, setName] = useState("");
  const [runtime, setRuntime] = useState("api");
  const [permission, setPermission] = useState(assignablePermissions[0] ?? "project:read");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selected = agents.find((agent) => agent.id === selectedAgentId) ?? null;
  const granted = new Set(grants.map((grant) => grant.permission));
  const available = assignablePermissions.filter((item) => !granted.has(item));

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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agents</CardTitle>
        <CardDescription>
          Agent principals with explicit grants. Effective permission = member permission ∩ token scope ∩ grants.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {canManage && onCreate ? (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!name.trim()) return;
              void run(async () => {
                await onCreate({ name: name.trim(), runtime: runtime.trim() || "api" });
                setName("");
              });
            }}
          >
            <div className="grid min-w-44 flex-1 gap-1.5">
              <Label htmlFor="navin-agent-name">New agent</Label>
              <Input id="navin-agent-name" placeholder="Release assistant" value={name} onChange={(event) => setName(event.target.value)} disabled={busy} />
            </div>
            <div className="grid w-28 gap-1.5">
              <Label htmlFor="navin-agent-runtime">Runtime</Label>
              <Input id="navin-agent-runtime" value={runtime} onChange={(event) => setRuntime(event.target.value)} disabled={busy} />
            </div>
            <Button type="submit" variant="outline" disabled={busy || !name.trim()}>
              Create agent
            </Button>
          </form>
        ) : null}
        {agents.length === 0 ? (
          <p className="text-muted-foreground text-xs">No agents yet. Create one to grant scoped tool access.</p>
        ) : (
          <ul className="divide-border divide-y">
            {agents.map((agent) => {
              const active = agent.id === selectedAgentId;
              return (
                <li key={agent.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <button type="button" className="grid gap-0.5 text-left" onClick={() => onSelect?.(agent.id)}>
                    <span className={`text-sm ${active ? "text-foreground font-semibold" : "text-foreground"}`}>{agent.name}</span>
                    <span className="text-muted-foreground text-[11px]">
                      {agent.runtime} · {agent.status} · {agent.description ?? "no description"}
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <span className={`inline-flex h-5 items-center rounded-[var(--ui-radius-pill,999px)] px-2 text-[10px] ${agent.status === "active" ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}>
                      {agent.status}
                    </span>
                    {canManage && onDelete ? (
                      <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(() => onDelete(agent.id))}>
                        Delete
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {selected ? (
          <div className="border-border grid gap-3 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-foreground text-sm font-medium">{selected.name} grants</h3>
              <span className="text-muted-foreground text-xs">{grants.length} granted</span>
            </div>
            {grants.length === 0 ? (
              <p className="text-muted-foreground text-xs">No grants: this agent cannot run any tool yet.</p>
            ) : (
              <ul className="grid gap-1.5">
                {grants.map((grant) => (
                  <li key={grant.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-foreground font-mono">
                      {grant.permission}
                      {grant.constraints ? <span className="text-muted-foreground font-sans"> · {JSON.stringify(grant.constraints)}</span> : null}
                    </span>
                    {canManage && onRevokeGrant ? (
                      <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(() => onRevokeGrant(grant.permission))}>
                        Revoke
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            {canManage && onGrant && available.length > 0 ? (
              <form
                className="flex flex-wrap items-end gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void run(async () => {
                    await onGrant({ permission });
                  });
                }}
              >
                <div className="grid min-w-48 flex-1 gap-1.5">
                  <Label htmlFor="navin-agent-grant">Grant permission</Label>
                  <select id="navin-agent-grant" className={selectClass} value={permission} onChange={(event) => setPermission(event.target.value)} disabled={busy}>
                    {available.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
                <Button type="submit" variant="outline" disabled={busy}>
                  Grant
                </Button>
              </form>
            ) : null}
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        {agents.length} {agents.length === 1 ? "agent" : "agents"}
      </CardFooter>
    </Card>
  );
}

export interface ApprovalsPanelProps {
  approvals: ApprovalRequestSummary[];
  canApprove: boolean;
  onDecide?: (approvalId: string, decision: "approve" | "deny", note?: string) => Promise<void> | void;
}

/** Human-in-the-loop approval queue: plan → approve → execute → receipt. */
export function ApprovalsPanel({ approvals, canApprove, onDecide }: ApprovalsPanelProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(id: string, action: () => Promise<void> | void) {
    setBusy(id);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tool approvals</CardTitle>
        <CardDescription>
          Pending requests pause until a human approves or denies. Headless surfaces never pause; policy denies by default.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {approvals.length === 0 ? (
          <p className="text-muted-foreground text-xs">No approval requests.</p>
        ) : (
          <ul className="divide-border divide-y">
            {approvals.map((approval) => (
              <li key={approval.id} className="grid gap-2 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-foreground font-mono text-xs font-medium">{approval.toolName}</span>
                    <span className="bg-secondary text-secondary-foreground inline-flex h-5 items-center rounded-[var(--ui-radius-pill,999px)] px-2 text-[10px]">
                      {approval.risk}
                    </span>
                    <span className="text-muted-foreground text-[11px]">{approval.status}</span>
                  </div>
                  <span className="text-muted-foreground text-[11px]">
                    {new Date(approval.createdAt).toLocaleString()}
                  </span>
                </div>
                <code className="text-muted-foreground bg-muted/60 line-clamp-2 w-fit max-w-full rounded-[var(--ui-radius-control,var(--radius-md))] px-2 py-1 text-[11px] break-all">
                  {JSON.stringify(approval.input)}
                </code>
                {approval.status === "pending" && canApprove && onDecide ? (
                  <div className="flex items-center gap-1.5">
                    <Button type="button" size="sm" disabled={busy !== null} onClick={() => run(approval.id, () => onDecide(approval.id, "approve"))}>
                      Approve &amp; run
                    </Button>
                    <Button type="button" variant="ghost" size="sm" disabled={busy !== null} onClick={() => run(approval.id, () => onDecide(approval.id, "deny"))}>
                      Deny
                    </Button>
                  </div>
                ) : null}
                {approval.result !== null && approval.result !== undefined ? (
                  <code className="text-muted-foreground bg-muted/60 line-clamp-2 w-fit max-w-full rounded-[var(--ui-radius-control,var(--radius-md))] px-2 py-1 text-[11px] break-all">
                    receipt: {JSON.stringify(approval.result)}
                  </code>
                ) : null}
                {approval.error ? <p className="text-destructive text-xs">{approval.error}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        {approvals.filter((item) => item.status === "pending").length} pending · {approvals.length} total
      </CardFooter>
    </Card>
  );
}

export interface ToolRunnerTool {
  name: string;
  description: string;
  permission: string;
  risk: string;
  requiresApproval: boolean;
}

export interface ToolRunnerPanelProps {
  tools: ToolRunnerTool[];
  canRun: boolean;
  agentId?: string | null;
  onCall?: (input: { tool: string; input: unknown; headless?: boolean; agentId?: string }) => Promise<ToolCallReceipt>;
}

/** In-app tool runner sharing the exact registry/permission/approval gate as MCP. */
export function ToolRunnerPanel({ tools, canRun, agentId, onCall }: ToolRunnerPanelProps) {
  const [tool, setTool] = useState(tools[0]?.name ?? "");
  const [inputJson, setInputJson] = useState("{}");
  const [headless, setHeadless] = useState(false);
  const [receipt, setReceipt] = useState<ToolCallReceipt | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selected = tools.find((item) => item.name === tool) ?? tools[0];

  async function handleRun() {
    if (!onCall || !selected) return;
    setBusy(true);
    setError(null);
    setReceipt(null);
    try {
      let parsed: unknown;
      try {
        parsed = JSON.parse(inputJson || "{}");
      } catch {
        throw new Error("Tool input must be valid JSON");
      }
      const result = await onCall({ tool: selected.name, input: parsed, headless, agentId: agentId ?? undefined });
      setReceipt(result);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tool runner</CardTitle>
        <CardDescription>
          Calls the shared registry. Write tools pause for approval unless the headless policy explicitly allows them.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid min-w-52 flex-1 gap-1.5">
            <Label htmlFor="navin-tool-select">Tool</Label>
            <select id="navin-tool-select" className={selectClass} value={selected?.name ?? ""} onChange={(event) => setTool(event.target.value)} disabled={busy}>
              {tools.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name} · {item.permission}
                </option>
              ))}
            </select>
          </div>
          <label className="text-muted-foreground flex items-center gap-2 pb-1.5 text-xs">
            <input type="checkbox" className="accent-primary size-3.5" checked={headless} onChange={(event) => setHeadless(event.target.checked)} disabled={busy} />
            Headless (policy-resolved)
          </label>
        </div>
        {selected ? (
          <p className="text-muted-foreground text-xs">
            {selected.description} · risk {selected.risk} · {selected.requiresApproval ? "needs approval" : "no approval"}
          </p>
        ) : null}
        <div className="grid gap-1.5">
          <Label htmlFor="navin-tool-input">Input JSON</Label>
          <textarea
            id="navin-tool-input"
            className="border-border bg-background text-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-20 w-full rounded-[var(--ui-radius-control,var(--radius-md))] border p-2.5 font-mono text-xs outline-none focus-visible:ring-3 disabled:opacity-50"
            value={inputJson}
            onChange={(event) => setInputJson(event.target.value)}
            disabled={busy || !canRun}
          />
        </div>
        <div>
          <Button type="button" variant="outline" disabled={busy || !canRun || !selected} onClick={() => void handleRun()}>
            {busy ? "Running…" : "Run tool"}
          </Button>
        </div>
        {receipt ? (
          <div className="bg-muted/60 grid gap-1 rounded-[var(--ui-radius-control,var(--radius-md))] p-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-foreground font-medium">{receipt.status}</span>
              <span className="text-muted-foreground font-mono">{receipt.tool}</span>
              {receipt.error ? <span className="text-destructive">{receipt.error}</span> : null}
            </div>
            {receipt.status === "approval_required" && receipt.approval ? (
              <span className="text-muted-foreground">
                Approval requested ({receipt.approval.id}) — approve it in the approvals panel below.
              </span>
            ) : null}
            {receipt.output !== undefined ? (
              <code className="text-muted-foreground max-h-40 overflow-auto break-all whitespace-pre-wrap">
                {JSON.stringify(receipt.output, null, 2)}
              </code>
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export interface ApiKeysPanelProps {
  apiKeys: ApiKeySummary[];
  agents?: AgentSummary[];
  canManage: boolean;
  scopeOptions?: readonly string[];
  onCreate?: (input: { name: string; scopes: string[]; agentId?: string; expiresInDays?: number }) => Promise<{ secret: string } | void> | { secret: string } | void;
  onRevoke?: (id: string) => Promise<void> | void;
}

/** Organization API keys: hashed at rest, scoped, optionally bound to an agent. */
export function ApiKeysPanel({
  apiKeys,
  agents = [],
  canManage,
  scopeOptions = ["project:read", "project:write", "task:read", "task:write", "audit:read", "agent:read"],
  onCreate,
  onRevoke,
}: ApiKeysPanelProps) {
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState<string[]>(["project:read", "task:read"]);
  const [agentId, setAgentId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);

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

  return (
    <Card>
      <CardHeader>
        <CardTitle>API keys</CardTitle>
        <CardDescription>
          Hashed keys for service agents and scripts. Effective permission = creator's org role ∩ key scopes ∩ optional agent grants.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {apiKeys.length === 0 ? (
          <p className="text-muted-foreground text-xs">No API keys yet.</p>
        ) : (
          <ul className="divide-border divide-y">
            {apiKeys.map((key) => (
              <li key={key.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="grid gap-0.5">
                  <span className="text-foreground text-xs font-medium">
                    {key.name} <span className="text-muted-foreground font-mono font-normal">{key.prefix}…</span>
                  </span>
                  <span className="text-muted-foreground text-[11px]">
                    {key.scopes.join(", ")}
                    {key.agentId ? ` · agent ${key.agentId.slice(0, 8)}` : ""}
                    {key.revokedAt ? " · revoked" : key.expiresAt ? ` · expires ${new Date(key.expiresAt).toLocaleDateString()}` : ""}
                  </span>
                </div>
                {canManage && onRevoke && !key.revokedAt ? (
                  <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(() => onRevoke(key.id))}>
                    Revoke
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {secret ? (
          <p className="text-muted-foreground bg-muted/60 rounded-[var(--ui-radius-control,var(--radius-md))] px-2.5 py-2 text-xs break-all">
            API key secret (shown once): <code className="text-foreground">{secret}</code>
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {canManage && onCreate ? (
          <form
            className="border-border grid gap-3 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!name.trim() || scopes.length === 0) return;
              void run(async () => {
                const created = await onCreate({
                  name: name.trim(),
                  scopes,
                  ...(agentId ? { agentId } : {}),
                });
                setName("");
                setSecret(created && typeof created === "object" && "secret" in created ? created.secret : null);
              });
            }}
          >
            <div className="flex flex-wrap items-end gap-2">
              <div className="grid min-w-44 flex-1 gap-1.5">
                <Label htmlFor="navin-apikey-name">Key name</Label>
                <Input id="navin-apikey-name" placeholder="CI ingest" value={name} onChange={(event) => setName(event.target.value)} disabled={busy} />
              </div>
              {agents.length > 0 ? (
                <div className="grid min-w-40 gap-1.5">
                  <Label htmlFor="navin-apikey-agent">Bind to agent (optional)</Label>
                  <select id="navin-apikey-agent" className={selectClass} value={agentId} onChange={(event) => setAgentId(event.target.value)} disabled={busy}>
                    <option value="">None</option>
                    {agents.map((agent) => (
                      <option key={agent.id} value={agent.id}>
                        {agent.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-3">
              {scopeOptions.map((scope) => (
                <label key={scope} className="text-foreground flex items-center gap-1.5 font-mono text-[11px]">
                  <input
                    type="checkbox"
                    className="accent-primary size-3.5"
                    checked={scopes.includes(scope)}
                    disabled={busy}
                    onChange={() => setScopes((current) => (current.includes(scope) ? current.filter((item) => item !== scope) : [...current, scope]))}
                  />
                  {scope}
                </label>
              ))}
            </div>
            <div>
              <Button type="submit" variant="outline" disabled={busy || !name.trim() || scopes.length === 0}>
                {busy ? "Creating…" : "Create API key"}
              </Button>
            </div>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
