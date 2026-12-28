import {
  ALL_PERMISSIONS,
  type AgentGrantSummary,
  type AgentPrincipal,
  type AgentSummary,
  type ApiKeySummary,
  type ApprovalPolicy,
  type ApprovalRequestSummary,
  type ApprovalStatus,
  type AuthAdapter,
  createApiKeyInputSchema,
  hasPermission,
  intersectPermissions,
  permissionsForScopes,
  type Session,
  type ToolCallReceipt,
  type ToolDescriptor,
  type ToolRisk,
} from "@navin_hill/contracts";
import {
  type SystemsDb,
  agentApprovals,
  agentGrants,
  agents,
  agentToolCalls,
  apiKeys,
  members,
  organizations,
  tasks,
  users,
} from "@navin_hill/db";
import { and, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { z } from "zod";

import { DEFAULT_APPROVAL_POLICY, evaluateApprovalPolicy } from "./approval-policy.ts";
import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { newId } from "./ids.ts";
import { parseRoles } from "./permissions.ts";
import { createProject, listProjects, listTasks, updateProject } from "./projects.ts";
import { getOrgAccess } from "./session.ts";
import { generateToken, sha256Hex } from "./tokens.ts";

/* -------------------------------------------------------------------------- */
/* Tool registry                                                               */
/* -------------------------------------------------------------------------- */

export interface ToolExecutionContext {
  db: SystemsDb;
  organizationId: string;
  userId: string;
  userEmail: string;
  userName: string;
  /** Effective permissions (org ∩ token scope ∩ agent grant). */
  permissions: string[];
  /** Present when the call is authenticated by an API key / OAuth token. */
  scopes?: string[];
  agentId?: string | null;
  apiKeyId?: string | null;
  approvalId?: string | null;
  /**
   * Per-tool constraints collected from agent grants (e.g. { projectId: "..." }).
   * Tool handlers should call assertConstraintAllowed before acting on scoped inputs.
   */
  constraints?: Record<string, unknown>;
}

export interface RegisteredTool<Input = unknown, Output = unknown> extends ToolDescriptor<Input> {
  handler(input: Input, context: ToolExecutionContext): Promise<Output> | Output;
}

export function defineTool<Input, Output = unknown>(
  tool: Omit<RegisteredTool<Input, Output>, "agentTool"> & { agentTool?: boolean },
): RegisteredTool<Input, Output> {
  return { ...tool, agentTool: tool.agentTool ?? true };
}

/** Single registry: in-app tool runner, MCP tools/list and approval policy all read it. */
export class ToolRegistry {
  private readonly tools = new Map<string, RegisteredTool>();

  register<Input, Output>(tool: RegisteredTool<Input, Output>): this {
    if (this.tools.has(tool.name)) throw new Error(`Tool "${tool.name}" is already registered`);
    this.tools.set(tool.name, tool as unknown as RegisteredTool);
    return this;
  }

  registerAll(tools: readonly RegisteredTool[]): this {
    for (const tool of tools) this.register(tool);
    return this;
  }

  get(name: string): RegisteredTool | undefined {
    return this.tools.get(name);
  }

  list(options: { agentToolOnly?: boolean } = {}): RegisteredTool[] {
    const all = [...this.tools.values()];
    return options.agentToolOnly ? all.filter((tool) => tool.agentTool) : all;
  }
}

export function createToolRegistry(tools: readonly RegisteredTool[] = []): ToolRegistry {
  return new ToolRegistry().registerAll(tools);
}

/* -------------------------------------------------------------------------- */
/* Default tools (org-above-project domain)                                    */
/* -------------------------------------------------------------------------- */

export function createDefaultToolRegistry(): ToolRegistry {
  const registry = new ToolRegistry();
  registry.register(
    defineTool({
      name: "projects.list",
      description: "List projects in the active organization.",
      inputSchema: z.object({}).strict(),
      permission: "project:read",
      risk: "read",
      requiresApproval: false,
      scopes: ["project:read", "projects:read"],
      handler: async (_input, ctx) => listProjects(ctx.db, ctx.organizationId),
    }),
  );
  registry.register(
    defineTool({
      name: "projects.create",
      description: "Create a new project in the active organization.",
      inputSchema: z.object({ name: z.string().trim().min(1).max(120), description: z.string().max(2000).optional() }),
      permission: "project:create",
      risk: "write",
      requiresApproval: true,
      scopes: ["project:write", "projects:write"],
      handler: async (input, ctx) =>
        createProject(ctx.db, {
          organizationId: ctx.organizationId,
          name: input.name,
          description: input.description ?? null,
          createdBy: ctx.userId,
        }),
    }),
  );
  registry.register(
    defineTool({
      name: "projects.update",
      description: "Update a project's name, description or status.",
      inputSchema: z.object({
        projectId: z.string().min(1),
        name: z.string().trim().min(1).max(120).optional(),
        description: z.string().max(2000).nullable().optional(),
        status: z.enum(["active", "archived"]).optional(),
      }),
      permission: "project:update",
      risk: "write",
      requiresApproval: true,
      scopes: ["project:write", "projects:write"],
      handler: async (input, ctx) => {
        assertToolProjectConstraint(ctx, input.projectId);
        return updateProject(ctx.db, {
          organizationId: ctx.organizationId,
          projectId: input.projectId,
          name: input.name,
          description: input.description,
          status: input.status,
          actorUserId: ctx.userId,
        });
      },
    }),
  );
  registry.register(
    defineTool({
      name: "tasks.list",
      description: "List tasks for a project.",
      inputSchema: z.object({ projectId: z.string().min(1) }),
      permission: "task:read",
      risk: "read",
      requiresApproval: false,
      scopes: ["task:read", "tasks:read"],
      handler: async (input, ctx) => {
        assertToolProjectConstraint(ctx, input.projectId);
        return listTasks(ctx.db, ctx.organizationId, input.projectId);
      },
    }),
  );
  registry.register(
    defineTool({
      name: "tasks.create",
      description: "Create a task in a project.",
      inputSchema: z.object({
        projectId: z.string().min(1),
        title: z.string().trim().min(1).max(200),
        description: z.string().max(4000).optional(),
        labels: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
      }),
      permission: "task:create",
      risk: "write",
      requiresApproval: true,
      scopes: ["task:write", "tasks:write"],
      handler: async (input, ctx) => {
        assertToolProjectConstraint(ctx, input.projectId);
        const [created] = await ctx.db
          .insert(tasks)
          .values({
            id: newId(),
            organizationId: ctx.organizationId,
            projectId: input.projectId,
            title: input.title,
            description: input.description ?? null,
            status: "todo",
            labels: JSON.stringify(input.labels ?? []),
            createdBy: ctx.userId,
          })
          .returning();
        if (!created) throw new Error("Failed to create task");
        return {
          id: created.id,
          projectId: created.projectId,
          title: created.title,
          status: created.status,
          labels: input.labels ?? [],
        };
      },
    }),
  );
  registry.register(
    defineTool({
      name: "audit.list",
      description: "Read recent audit events for the active organization.",
      inputSchema: z.object({ limit: z.number().int().min(1).max(100).optional() }),
      permission: "audit:read",
      risk: "read",
      requiresApproval: false,
      scopes: ["audit:read"],
      handler: async (input, ctx) => {
        const { listAuditEvents } = await import("./audit.ts");
        return listAuditEvents(ctx.db, ctx.organizationId, input.limit ?? 25);
      },
    }),
  );
  return registry;
}

function assertToolProjectConstraint(ctx: ToolExecutionContext, projectId: string) {
  const constrained = ctx.constraints?.projectId;
  if (typeof constrained === "string" && constrained !== projectId) {
    throw DomainError.forbidden("Agent grant is constrained to a different project");
  }
}

/* -------------------------------------------------------------------------- */
/* Agents + grants                                                             */
/* -------------------------------------------------------------------------- */

type AgentRow = typeof agents.$inferSelect;
type GrantRow = typeof agentGrants.$inferSelect;
type ApiKeyRow = typeof apiKeys.$inferSelect;
type ApprovalRow = typeof agentApprovals.$inferSelect;

function parseStringArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function parseJson(value: string | null | undefined): unknown {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function toAgent(row: AgentRow): AgentSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    name: row.name,
    description: row.description,
    ownerUserId: row.ownerUserId,
    runtime: row.runtime,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toGrant(row: GrantRow): AgentGrantSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    agentId: row.agentId,
    permission: row.permission,
    constraints: (parseJson(row.constraints) as Record<string, unknown> | null) ?? null,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    grantedBy: row.grantedBy,
    createdAt: row.createdAt.toISOString(),
  };
}

function toApiKey(row: ApiKeyRow): ApiKeySummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    name: row.name,
    prefix: row.prefix,
    scopes: parseStringArray(row.scopes),
    agentId: row.agentId,
    createdBy: row.createdBy,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    lastUsedAt: row.lastUsedAt ? row.lastUsedAt.toISOString() : null,
    revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

function toApproval(row: ApprovalRow): ApprovalRequestSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    agentId: row.agentId,
    toolName: row.toolName,
    input: parseJson(row.input),
    permission: row.permission,
    risk: row.risk,
    status: row.status as ApprovalStatus,
    requestedBy: row.requestedBy,
    decidedBy: row.decidedBy,
    decisionNote: row.decisionNote,
    result: parseJson(row.result),
    error: row.error,
    expiresAt: row.expiresAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    decidedAt: row.decidedAt ? row.decidedAt.toISOString() : null,
  };
}

export async function listAgents(db: SystemsDb, organizationId: string): Promise<AgentSummary[]> {
  const rows = await db
    .select()
    .from(agents)
    .where(eq(agents.organizationId, organizationId))
    .orderBy(desc(agents.createdAt));
  return rows.map(toAgent);
}

export async function getAgent(db: SystemsDb, organizationId: string, agentId: string): Promise<AgentSummary> {
  const [row] = await db
    .select()
    .from(agents)
    .where(and(eq(agents.id, agentId), eq(agents.organizationId, organizationId)))
    .limit(1);
  if (!row) throw DomainError.notFound("Agent not found");
  return toAgent(row);
}

export async function createAgent(
  db: SystemsDb,
  params: { organizationId: string; name: string; description?: string | null; runtime?: string; actorUserId: string },
): Promise<AgentSummary> {
  const [existing] = await db
    .select({ id: agents.id })
    .from(agents)
    .where(and(eq(agents.organizationId, params.organizationId), eq(agents.name, params.name.trim())))
    .limit(1);
  if (existing) throw DomainError.conflict(`Agent "${params.name}" already exists`);
  const [created] = await db
    .insert(agents)
    .values({
      id: newId(),
      organizationId: params.organizationId,
      name: params.name.trim(),
      description: params.description ?? null,
      ownerUserId: params.actorUserId,
      runtime: params.runtime ?? "api",
      status: "active",
    })
    .returning();
  if (!created) throw new Error("Failed to create agent");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "agent.created",
    resourceType: "agent",
    resourceId: created.id,
    metadata: { name: created.name, runtime: created.runtime },
  });
  return toAgent(created);
}

export async function updateAgent(
  db: SystemsDb,
  params: {
    organizationId: string;
    agentId: string;
    name?: string;
    description?: string | null;
    runtime?: string;
    status?: "active" | "disabled";
    actorUserId: string;
  },
): Promise<AgentSummary> {
  const current = await getAgent(db, params.organizationId, params.agentId);
  const patch: Partial<typeof agents.$inferInsert> = { updatedAt: new Date() };
  if (params.name !== undefined) patch.name = params.name.trim();
  if (params.description !== undefined) patch.description = params.description;
  if (params.runtime !== undefined) patch.runtime = params.runtime;
  if (params.status !== undefined) patch.status = params.status;
  try {
    const [updated] = await db
      .update(agents)
      .set(patch)
      .where(and(eq(agents.id, params.agentId), eq(agents.organizationId, params.organizationId)))
      .returning();
    if (!updated) throw DomainError.notFound("Agent not found");
    await recordAudit(db, {
      organizationId: params.organizationId,
      actorUserId: params.actorUserId,
      action: "agent.updated",
      resourceType: "agent",
      resourceId: params.agentId,
      metadata: { from: { name: current.name, status: current.status }, to: { name: updated.name, status: updated.status } },
    });
    return toAgent(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/unique|duplicate/i.test(message)) throw DomainError.conflict("An agent with that name already exists");
    throw error;
  }
}

export async function deleteAgent(
  db: SystemsDb,
  params: { organizationId: string; agentId: string; actorUserId: string },
): Promise<{ deleted: true }> {
  await getAgent(db, params.organizationId, params.agentId);
  await db.delete(agents).where(and(eq(agents.id, params.agentId), eq(agents.organizationId, params.organizationId)));
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "agent.deleted",
    resourceType: "agent",
    resourceId: params.agentId,
  });
  return { deleted: true };
}

export async function listAgentGrants(
  db: SystemsDb,
  organizationId: string,
  agentId: string,
): Promise<AgentGrantSummary[]> {
  await getAgent(db, organizationId, agentId);
  const rows = await db
    .select()
    .from(agentGrants)
    .where(and(eq(agentGrants.agentId, agentId), eq(agentGrants.organizationId, organizationId)));
  return rows.map(toGrant);
}

export async function grantAgentPermission(
  db: SystemsDb,
  params: {
    organizationId: string;
    agentId: string;
    permission: string;
    constraints?: Record<string, unknown>;
    expiresAt?: string | null;
    actorUserId: string;
  },
): Promise<AgentGrantSummary> {
  await getAgent(db, params.organizationId, params.agentId);
  if (params.permission !== "*" && !ALL_PERMISSIONS.includes(params.permission as (typeof ALL_PERMISSIONS)[number])) {
    throw DomainError.validation(`Unknown permission "${params.permission}"`);
  }
  if (params.permission.startsWith("admin:") || params.permission === "*") {
    if (params.permission.startsWith("admin:")) {
      throw DomainError.validation("Platform admin permissions cannot be granted to agents");
    }
  }
  const [row] = await db
    .insert(agentGrants)
    .values({
      id: newId(),
      organizationId: params.organizationId,
      agentId: params.agentId,
      permission: params.permission,
      constraints: params.constraints ? JSON.stringify(params.constraints) : null,
      expiresAt: params.expiresAt ? new Date(params.expiresAt) : null,
      grantedBy: params.actorUserId,
    })
    .onConflictDoUpdate({
      target: [agentGrants.agentId, agentGrants.permission],
      set: {
        constraints: params.constraints ? JSON.stringify(params.constraints) : null,
        expiresAt: params.expiresAt ? new Date(params.expiresAt) : null,
        grantedBy: params.actorUserId,
      },
    })
    .returning();
  if (!row) throw new Error("Failed to grant agent permission");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "agent.grant_updated",
    resourceType: "agent",
    resourceId: params.agentId,
    metadata: { permission: params.permission, constraints: params.constraints ?? null, expiresAt: params.expiresAt ?? null },
  });
  return toGrant(row);
}

export async function revokeAgentPermission(
  db: SystemsDb,
  params: { organizationId: string; agentId: string; permission: string; actorUserId: string },
): Promise<{ revoked: true }> {
  const deleted = await db
    .delete(agentGrants)
    .where(
      and(
        eq(agentGrants.organizationId, params.organizationId),
        eq(agentGrants.agentId, params.agentId),
        eq(agentGrants.permission, params.permission),
      ),
    )
    .returning();
  if (deleted.length === 0) throw DomainError.notFound("Agent grant not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "agent.grant_revoked",
    resourceType: "agent",
    resourceId: params.agentId,
    metadata: { permission: params.permission },
  });
  return { revoked: true };
}

async function loadActiveAgentGrants(db: SystemsDb, organizationId: string, agentId: string) {
  const rows = await db
    .select()
    .from(agentGrants)
    .where(and(eq(agentGrants.organizationId, organizationId), eq(agentGrants.agentId, agentId)));
  const now = Date.now();
  return rows.filter((row) => !row.expiresAt || row.expiresAt.getTime() > now);
}

/**
 * Effective permissions = org membership permissions ∩ token scopes ∩ active agent grants.
 * Agents never borrow a user's identity implicitly: absent any agent grant, agents get nothing.
 */
export async function computeEffectivePermissions(
  db: SystemsDb,
  params: { organizationId: string; userId: string; scopes?: readonly string[]; agentId?: string | null },
): Promise<{ permissions: string[]; agent: AgentPrincipal | null; constraints: Record<string, unknown> }> {
  const access = await getOrgAccess(db, params.organizationId, params.userId);
  if (!access) return { permissions: [], agent: null, constraints: {} };
  let permissions: string[] = [...access.permissions];
  const constraints: Record<string, unknown> = {};
  let agentPrincipal: AgentPrincipal | null = null;

  if (params.scopes !== undefined) {
    permissions = intersectPermissions(permissions, permissionsForScopes(params.scopes));
  }
  if (params.agentId) {
    const [row] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, params.agentId), eq(agents.organizationId, params.organizationId)))
      .limit(1);
    if (!row || row.status !== "active") return { permissions: [], agent: null, constraints: {} };
    const grants = await loadActiveAgentGrants(db, params.organizationId, params.agentId);
    const grantPermissions: string[] = [];
    for (const grant of grants) {
      grantPermissions.push(grant.permission);
      const parsed = parseJson(grant.constraints) as Record<string, unknown> | null;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) Object.assign(constraints, parsed);
    }
    permissions = intersectPermissions(permissions, grantPermissions.length > 0 ? grantPermissions : []);
    agentPrincipal = {
      id: row.id,
      name: row.name,
      ownerUserId: row.ownerUserId,
      runtime: row.runtime,
      scopes: params.scopes ? [...params.scopes] : [],
    };
  }
  return { permissions, agent: agentPrincipal, constraints };
}

/* -------------------------------------------------------------------------- */
/* API keys                                                                    */
/* -------------------------------------------------------------------------- */

export async function createApiKey(
  db: SystemsDb,
  params: {
    organizationId: string;
    name: string;
    scopes: readonly string[];
    agentId?: string | null;
    expiresInDays?: number | null;
    createdBy: string;
  },
): Promise<{ apiKey: ApiKeySummary; secret: string }> {
  const parsed = createApiKeyInputSchema.parse({
    name: params.name,
    scopes: [...params.scopes],
    agentId: params.agentId ?? undefined,
    expiresInDays: params.expiresInDays ?? undefined,
  });
  if (parsed.agentId) await getAgent(db, params.organizationId, parsed.agentId);
  const secret = generateToken("nvk");
  const prefix = secret.slice(0, 12);
  const [created] = await db
    .insert(apiKeys)
    .values({
      id: newId(),
      organizationId: params.organizationId,
      name: parsed.name,
      prefix,
      keyHash: await sha256Hex(secret),
      scopes: JSON.stringify(parsed.scopes),
      agentId: parsed.agentId ?? null,
      createdBy: params.createdBy,
      expiresAt: parsed.expiresInDays ? new Date(Date.now() + parsed.expiresInDays * 86_400_000) : null,
    })
    .returning();
  if (!created) throw new Error("Failed to create API key");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.createdBy,
    action: "api_key.created",
    resourceType: "apiKey",
    resourceId: created.id,
    metadata: { name: created.name, prefix, scopes: parsed.scopes, agentId: parsed.agentId ?? null },
  });
  return { apiKey: toApiKey(created), secret };
}

export async function listApiKeys(db: SystemsDb, organizationId: string): Promise<ApiKeySummary[]> {
  const rows = await db
    .select()
    .from(apiKeys)
    .where(eq(apiKeys.organizationId, organizationId))
    .orderBy(desc(apiKeys.createdAt));
  return rows.map(toApiKey);
}

export async function revokeApiKey(
  db: SystemsDb,
  params: { organizationId: string; apiKeyId: string; actorUserId: string },
): Promise<{ revoked: true }> {
  const [updated] = await db
    .update(apiKeys)
    .set({ revokedAt: new Date() })
    .where(and(eq(apiKeys.id, params.apiKeyId), eq(apiKeys.organizationId, params.organizationId)))
    .returning();
  if (!updated) throw DomainError.notFound("API key not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "api_key.revoked",
    resourceType: "apiKey",
    resourceId: params.apiKeyId,
    metadata: { name: updated.name, prefix: updated.prefix },
  });
  return { revoked: true };
}

export interface ApiKeyAuthResult {
  apiKey: ApiKeySummary;
  session: Session;
  agent: AgentPrincipal | null;
}

/** Resolve a raw API key into a restricted platform session (org-scoped, hashed lookup). */
export async function authenticateApiKey(db: SystemsDb, rawKey: string): Promise<ApiKeyAuthResult | null> {
  const trimmed = rawKey.trim();
  if (!trimmed.startsWith("nvk_")) return null;
  const keyHash = await sha256Hex(trimmed);
  const [row] = await db.select().from(apiKeys).where(eq(apiKeys.keyHash, keyHash)).limit(1);
  if (!row || row.revokedAt) return null;
  if (row.expiresAt && row.expiresAt.getTime() <= Date.now()) return null;
  if (!row.createdBy) return null;
  const [user] = await db.select().from(users).where(eq(users.id, row.createdBy)).limit(1);
  if (!user || user.banned) return null;
  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, row.organizationId))
    .limit(1);
  if (!org) return null;
  const access = await getOrgAccess(db, row.organizationId, user.id);
  if (!access) return null;
  const scopes = parseStringArray(row.scopes);
  const effective = await computeEffectivePermissions(db, {
    organizationId: row.organizationId,
    userId: user.id,
    scopes,
    agentId: row.agentId,
  });
  await db.update(apiKeys).set({ lastUsedAt: new Date() }).where(eq(apiKeys.id, row.id));
  const session: Session = {
    user: { id: user.id, email: user.email, name: user.name, image: user.image },
    orgId: org.id,
    org: {
      id: org.id,
      name: org.name,
      slug: org.slug,
      isPersonal: org.id.startsWith("org_personal_"),
      role: access.membership.role,
    },
    roles: parseRoles(access.membership.role),
    permissions: effective.permissions,
    authMethod: effective.agent ? "agent" : "api-key",
    scopes,
    agent: effective.agent ?? undefined,
    platformRole: user.role ?? "user",
    apiKeyId: row.id,
  };
  return { apiKey: toApiKey(row), session, agent: effective.agent };
}

/** AuthAdapter that resolves API keys from Authorization: Bearer nvk_... or x-api-key. */
export function createApiKeyAuthAdapter(db: SystemsDb): AuthAdapter {
  return {
    kind: "api-key",
    async getSession(request) {
      const authorization = request.headers.get("authorization");
      const bearer = authorization?.toLowerCase().startsWith("bearer ")
        ? authorization.slice(7).trim()
        : null;
      const raw = bearer ?? request.headers.get("x-api-key")?.trim() ?? null;
      if (!raw) return null;
      const result = await authenticateApiKey(db, raw);
      return result?.session ?? null;
    },
  };
}

/** Compose a primary auth adapter with fallbacks (API keys, OAuth tokens, custom). */
export function composeAuthAdapters(primary: AuthAdapter, ...fallbacks: AuthAdapter[]): AuthAdapter {
  return {
    kind: primary.kind,
    handler: primary.handler,
    async getSession(request) {
      // Explicit bearer/API-key credentials take precedence over ambient cookies/local identity.
      const hasCredential = request.headers.has("authorization") || request.headers.has("x-api-key");
      if (hasCredential) {
        for (const fallback of fallbacks) {
          const session = await fallback.getSession(request);
          if (session) return session;
        }
      }
      const first = await primary.getSession(request);
      if (first) return first;
      for (const fallback of fallbacks) {
        const session = await fallback.getSession(request);
        if (session) return session;
      }
      return null;
    },
    async activateOrganization(request, organizationId) {
      const session = await primary.getSession(request);
      if (session) {
        await primary.activateOrganization?.(request, organizationId);
        return;
      }
      for (const fallback of fallbacks) {
        const fallbackSession = await fallback.getSession(request);
        if (fallbackSession) {
          await fallback.activateOrganization?.(request, organizationId);
          return;
        }
      }
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Tool execution + approvals                                                  */
/* -------------------------------------------------------------------------- */

export function scopeAllowsTool(scopes: readonly string[] | undefined, tool: ToolDescriptor): boolean {
  if (!scopes) return true;
  if (scopes.includes("*") || scopes.includes("platform")) return true;
  const mapped = permissionsForScopes(scopes);
  return tool.scopes.some((scope) => scopes.includes(scope)) || hasPermission(mapped, tool.permission);
}

export async function buildToolExecutionContext(
  db: SystemsDb,
  params: {
    organizationId: string;
    userId: string;
    scopes?: readonly string[];
    agentId?: string | null;
    apiKeyId?: string | null;
    approvalId?: string | null;
    approvalPolicy?: ApprovalPolicy;
  },
): Promise<ToolExecutionContext | null> {
  const [user] = await db.select().from(users).where(eq(users.id, params.userId)).limit(1);
  if (!user || user.banned) return null;
  const effective = await computeEffectivePermissions(db, {
    organizationId: params.organizationId,
    userId: params.userId,
    scopes: params.scopes,
    agentId: params.agentId,
  });
  if (!effective.agent && params.agentId) return null; // disabled/missing agent
  return {
    db,
    organizationId: params.organizationId,
    userId: user.id,
    userEmail: user.email,
    userName: user.name,
    permissions: effective.permissions,
    scopes: params.scopes ? [...params.scopes] : undefined,
    agentId: params.agentId ?? null,
    apiKeyId: params.apiKeyId ?? null,
    approvalId: params.approvalId ?? null,
    constraints: effective.constraints,
  };
}

export interface ExecuteToolOptions {
  tool: string;
  input?: unknown;
  /** Headless surfaces (MCP/API keys/scheduled) resolve approval via policy, never pause. */
  headless?: boolean;
  approvalPolicy?: ApprovalPolicy;
  approvalTtlSeconds?: number;
}

async function recordToolCall(
  db: SystemsDb,
  ctx: ToolExecutionContext,
  tool: ToolDescriptor,
  input: unknown,
  status: string,
  extra: { output?: unknown; error?: string; approvalId?: string | null } = {},
): Promise<string> {
  const id = newId();
  await db.insert(agentToolCalls).values({
    id,
    organizationId: ctx.organizationId,
    agentId: ctx.agentId ?? null,
    toolName: tool.name,
    permission: tool.permission,
    risk: tool.risk,
    status,
    input: input === undefined ? null : JSON.stringify(input),
    output: extra.output === undefined ? null : JSON.stringify(extra.output),
    error: extra.error ?? null,
    approvalId: extra.approvalId ?? null,
    apiKeyId: ctx.apiKeyId ?? null,
    userId: ctx.userId,
    finishedAt: new Date(),
  });
  return id;
}

async function runToolHandler(
  tool: RegisteredTool,
  input: unknown,
  ctx: ToolExecutionContext,
): Promise<{ ok: true; output: unknown } | { ok: false; error: string }> {
  try {
    const output = await tool.handler(input, ctx);
    return { ok: true, output };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * Runs one tool through the single permission + approval gate. Every outcome is audited.
 * Interactive callers get a pending approval request when policy demands it; headless
 * callers are denied by default-deny / non-allowlisted policy.
 */
export async function executeToolCall(
  db: SystemsDb,
  registry: ToolRegistry,
  ctx: ToolExecutionContext,
  options: ExecuteToolOptions,
): Promise<ToolCallReceipt> {
  const tool = registry.get(options.tool);
  if (!tool) {
    return { status: "denied", tool: options.tool, permission: "", risk: "read", error: "Unknown tool" };
  }
  if (!hasPermission(ctx.permissions, tool.permission)) {
    await recordToolCall(db, ctx, tool, options.input, "denied", { error: "Missing permission" });
    await recordAudit(db, {
      organizationId: ctx.organizationId,
      actorUserId: ctx.userId,
      actorType: ctx.agentId ? "agent" : "user",
      action: "agent.tool_denied",
      resourceType: "agent",
      resourceId: ctx.agentId ?? tool.name,
      metadata: { tool: tool.name, permission: tool.permission, reason: "missing_permission" },
    });
    return {
      status: "denied",
      tool: tool.name,
      permission: tool.permission,
      risk: tool.risk,
      error: `Missing permission: ${tool.permission}`,
    };
  }
  if (!scopeAllowsTool(ctx.scopes, tool)) {
    await recordToolCall(db, ctx, tool, options.input, "denied", { error: "Missing scope" });
    return {
      status: "denied",
      tool: tool.name,
      permission: tool.permission,
      risk: tool.risk,
      error: "Token scope does not allow this tool",
    };
  }
  const parsed = tool.inputSchema.safeParse(options.input ?? {});
  if (!parsed.success) {
    const detail = parsed.error.issues.map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`).join("; ");
    await recordToolCall(db, ctx, tool, options.input, "failed", { error: detail });
    return { status: "failed", tool: tool.name, permission: tool.permission, risk: tool.risk, error: `Invalid input: ${detail}` };
  }

  if (tool.requiresApproval) {
    const policy = options.approvalPolicy ?? DEFAULT_APPROVAL_POLICY;
    const result = evaluateApprovalPolicy(policy, tool.name, { interactive: options.headless !== true });
    if (result.outcome === "deny") {
      await recordToolCall(db, ctx, tool, parsed.data, "denied", { error: result.reason });
      await recordAudit(db, {
        organizationId: ctx.organizationId,
        actorUserId: ctx.userId,
        actorType: ctx.agentId ? "agent" : "user",
        action: "agent.approval_denied",
        resourceType: "agent",
        resourceId: ctx.agentId ?? tool.name,
        metadata: { tool: tool.name, reason: result.reason, stage: "policy" },
      });
      return { status: "denied", tool: tool.name, permission: tool.permission, risk: tool.risk, error: result.reason };
    }
    if (result.outcome === "require_approval") {
      const ttl = options.approvalTtlSeconds ?? 900;
      const inputDigest = await sha256Hex(JSON.stringify(parsed.data));
      const [approval] = await db
        .insert(agentApprovals)
        .values({
          id: newId(),
          organizationId: ctx.organizationId,
          agentId: ctx.agentId ?? null,
          toolName: tool.name,
          input: JSON.stringify(parsed.data),
          inputDigest,
          permission: tool.permission,
          risk: tool.risk,
          status: "pending",
          requestedBy: ctx.userId,
          requestedScopes: ctx.scopes ? JSON.stringify(ctx.scopes) : null,
          expiresAt: new Date(Date.now() + ttl * 1000),
        })
        .returning();
      if (!approval) throw new Error("Failed to create approval request");
      await recordToolCall(db, ctx, tool, parsed.data, "approval_required", { approvalId: approval.id });
      await recordAudit(db, {
        organizationId: ctx.organizationId,
        actorUserId: ctx.userId,
        actorType: ctx.agentId ? "agent" : "user",
        action: "agent.approval_requested",
        resourceType: "agent",
        resourceId: approval.id,
        metadata: { tool: tool.name, permission: tool.permission, risk: tool.risk },
      });
      return {
        status: "approval_required",
        tool: tool.name,
        permission: tool.permission,
        risk: tool.risk,
        approval: toApproval(approval),
      };
    }
  }

  const executed = await runToolHandler(tool, parsed.data, ctx);
  if (!executed.ok) {
    const callId = await recordToolCall(db, ctx, tool, parsed.data, "failed", { error: executed.error });
    await recordAudit(db, {
      organizationId: ctx.organizationId,
      actorUserId: ctx.userId,
      actorType: ctx.agentId ? "agent" : "user",
      action: "agent.tool_failed",
      resourceType: "agent",
      resourceId: ctx.agentId ?? tool.name,
      metadata: { tool: tool.name, permission: tool.permission, error: executed.error },
    });
    return { status: "failed", tool: tool.name, permission: tool.permission, risk: tool.risk, error: executed.error, callId };
  }
  const callId = await recordToolCall(db, ctx, tool, parsed.data, "executed", { output: executed.output });
  await recordAudit(db, {
    organizationId: ctx.organizationId,
    actorUserId: ctx.userId,
    actorType: ctx.agentId ? "agent" : "user",
    action: "agent.tool_executed",
    resourceType: "agent",
    resourceId: ctx.agentId ?? tool.name,
    metadata: { tool: tool.name, permission: tool.permission, risk: tool.risk, callId },
  });
  return { status: "executed", tool: tool.name, permission: tool.permission, risk: tool.risk, output: executed.output, callId };
}

export async function listApprovals(
  db: SystemsDb,
  organizationId: string,
  options: { status?: ApprovalStatus; limit?: number } = {},
): Promise<ApprovalRequestSummary[]> {
  const now = new Date();
  // Lazily expire pending approvals whose TTL elapsed.
  await db
    .update(agentApprovals)
    .set({ status: "expired", decidedAt: now })
    .where(
      and(
        eq(agentApprovals.organizationId, organizationId),
        eq(agentApprovals.status, "pending"),
        sql`${agentApprovals.expiresAt} <= ${now}`,
      ),
    );
  const conditions = [eq(agentApprovals.organizationId, organizationId)];
  if (options.status) conditions.push(eq(agentApprovals.status, options.status));
  const rows = await db
    .select()
    .from(agentApprovals)
    .where(and(...conditions))
    .orderBy(desc(agentApprovals.createdAt))
    .limit(Math.min(Math.max(options.limit ?? 50, 1), 200));
  return rows.map(toApproval);
}

export async function getApproval(
  db: SystemsDb,
  organizationId: string,
  approvalId: string,
): Promise<ApprovalRequestSummary> {
  const [row] = await db
    .select()
    .from(agentApprovals)
    .where(and(eq(agentApprovals.id, approvalId), eq(agentApprovals.organizationId, organizationId)))
    .limit(1);
  if (!row) throw DomainError.notFound("Approval request not found");
  return toApproval(row);
}

/**
 * Human decision on a pending approval (plan -> approve -> execute -> receipt).
 * Approving executes the tool as the original requester with the stored scopes + agent
 * grants re-applied; every outcome is recorded on the approval and in the audit sink.
 */
export async function decideApproval(
  db: SystemsDb,
  registry: ToolRegistry,
  params: {
    organizationId: string;
    approvalId: string;
    decision: "approve" | "deny";
    note?: string | null;
    actorUserId: string;
    approvalPolicy?: ApprovalPolicy;
  },
): Promise<ApprovalRequestSummary> {
  const [row] = await db
    .select()
    .from(agentApprovals)
    .where(and(eq(agentApprovals.id, params.approvalId), eq(agentApprovals.organizationId, params.organizationId)))
    .limit(1);
  if (!row) throw DomainError.notFound("Approval request not found");
  if (row.status !== "pending") throw DomainError.conflict(`Approval is already ${row.status}`);
  const now = new Date();
  if (row.expiresAt.getTime() <= now.getTime()) {
    await db
      .update(agentApprovals)
      .set({ status: "expired", decidedAt: now })
      .where(eq(agentApprovals.id, row.id));
    throw DomainError.gone("Approval request has expired");
  }

  if (params.decision === "deny") {
    const [denied] = await db
      .update(agentApprovals)
      .set({
        status: "denied",
        decidedBy: params.actorUserId,
        decidedAt: now,
        decisionNote: params.note ?? null,
      })
      .where(and(eq(agentApprovals.id, row.id), eq(agentApprovals.status, "pending")))
      .returning();
    if (!denied) throw DomainError.conflict("Approval was already decided");
    await recordAudit(db, {
      organizationId: params.organizationId,
      actorUserId: params.actorUserId,
      action: "agent.approval_denied",
      resourceType: "agent",
      resourceId: row.id,
      metadata: { tool: row.toolName, note: params.note ?? null, stage: "human" },
    });
    return toApproval(denied);
  }

  const claimed = await db
    .update(agentApprovals)
    .set({
      status: "approved",
      decidedBy: params.actorUserId,
      decidedAt: now,
      decisionNote: params.note ?? null,
    })
    .where(and(eq(agentApprovals.id, row.id), eq(agentApprovals.status, "pending")))
    .returning();
  const approved = claimed[0];
  if (!approved) throw DomainError.conflict("Approval was already decided");

  const tool = registry.get(row.toolName);
  if (!tool || !approved.requestedBy) {
    const [failed] = await db
      .update(agentApprovals)
      .set({ status: "failed", error: "Tool or requester no longer exists" })
      .where(eq(agentApprovals.id, row.id))
      .returning();
    await recordAudit(db, {
      organizationId: params.organizationId,
      actorUserId: params.actorUserId,
      action: "agent.approval_approved",
      resourceType: "agent",
      resourceId: row.id,
      metadata: { tool: row.toolName, executed: false, error: "Tool or requester no longer exists" },
    });
    return toApproval(failed ?? approved);
  }

  const scopes = parseStringArray(approved.requestedScopes);
  const ctx = await buildToolExecutionContext(db, {
    organizationId: params.organizationId,
    userId: approved.requestedBy,
    scopes: approved.requestedScopes ? scopes : undefined,
    agentId: approved.agentId,
    approvalId: approved.id,
    approvalPolicy: params.approvalPolicy,
  });
  if (!ctx) {
    const [failed] = await db
      .update(agentApprovals)
      .set({ status: "failed", error: "Requester or agent is no longer active" })
      .where(eq(agentApprovals.id, row.id))
      .returning();
    return toApproval(failed ?? approved);
  }
  const input = parseJson(approved.input) ?? {};
  if (approved.inputDigest) {
    const currentDigest = await sha256Hex(JSON.stringify(input));
    if (currentDigest !== approved.inputDigest) {
      const [failed] = await db
        .update(agentApprovals)
        .set({ status: "failed", error: "Input arguments do not match approved digest" })
        .where(eq(agentApprovals.id, row.id))
        .returning();
      await recordAudit(db, {
        organizationId: params.organizationId,
        actorUserId: params.actorUserId,
        action: "agent.approval_approved",
        resourceType: "agent",
        resourceId: row.id,
        metadata: { tool: row.toolName, executed: false, error: "input_digest_mismatch", approvalId: approved.id },
      });
      return toApproval(failed ?? approved);
    }
  }
  const executed = await runToolHandler(tool, input, ctx);
  if (!executed.ok) {
    const [failed] = await db
      .update(agentApprovals)
      .set({ status: "failed", error: executed.error })
      .where(eq(agentApprovals.id, row.id))
      .returning();
    await recordToolCall(db, ctx, tool, input, "failed", { error: executed.error, approvalId: approved.id });
    await recordAudit(db, {
      organizationId: params.organizationId,
      actorUserId: params.actorUserId,
      action: "agent.approval_approved",
      resourceType: "agent",
      resourceId: row.id,
      metadata: { tool: row.toolName, executed: false, error: executed.error },
    });
    return toApproval(failed ?? approved);
  }
  const [done] = await db
    .update(agentApprovals)
    .set({ status: "executed", result: JSON.stringify(executed.output ?? null), error: null })
    .where(eq(agentApprovals.id, row.id))
    .returning();
  await recordToolCall(db, ctx, tool, input, "executed", { output: executed.output, approvalId: approved.id });
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "agent.approval_approved",
    resourceType: "agent",
    resourceId: row.id,
    metadata: { tool: row.toolName, executed: true, approvalId: approved.id },
  });
  return toApproval(done ?? approved);
}

export async function listAgentToolCalls(
  db: SystemsDb,
  organizationId: string,
  options: { limit?: number; agentId?: string } = {},
) {
  const conditions = [eq(agentToolCalls.organizationId, organizationId)];
  if (options.agentId) conditions.push(eq(agentToolCalls.agentId, options.agentId));
  const rows = await db
    .select()
    .from(agentToolCalls)
    .where(and(...conditions))
    .orderBy(desc(agentToolCalls.createdAt))
    .limit(Math.min(Math.max(options.limit ?? 50, 1), 200));
  return rows.map((row) => ({
    id: row.id,
    agentId: row.agentId,
    toolName: row.toolName,
    permission: row.permission,
    risk: row.risk,
    status: row.status,
    input: parseJson(row.input),
    output: parseJson(row.output),
    error: row.error,
    approvalId: row.approvalId,
    userId: row.userId,
    createdAt: row.createdAt.toISOString(),
  }));
}

export { getOrgAccess, parseRoles };
