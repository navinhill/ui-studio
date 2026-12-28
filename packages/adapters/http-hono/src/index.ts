import {
  acceptInvitationInputSchema,
  addProjectMemberInputSchema,
  addTeamMemberInputSchema,
  adminUpdateUserInputSchema,
  type ApprovalPolicy,
  type AuthAdapter,
  type BillingGateway,
  commerceCheckoutInputSchema,
  type CommerceGateway,
  contentUpsertInputSchema,
  createAgentInputSchema,
  createApiKeyInputSchema,
  createCheckoutInputSchema,
  createOrganizationInputSchema,
  createProductInputSchema,
  createProjectInputSchema,
  createRoleInputSchema,
  createTaskInputSchema,
  createTeamInputSchema,
  createWebhookEndpointInputSchema,
  decideApprovalInputSchema,
  grantAgentPermissionInputSchema,
  hasPermission,
  inviteMemberInputSchema,
  recordUsageInputSchema,
  type RuntimeAdapter,
  type Session,
  shareResourceInputSchema,
  toolCallInputSchema,
  updateAgentInputSchema,
  updateMemberRoleInputSchema,
  updateNotificationInputSchema,
  updateNotificationPreferenceInputSchema,
  updateOrganizationInputSchema,
  updateProductInputSchema,
  updateProjectInputSchema,
  updateRoleInputSchema,
  updateTaskInputSchema,
  updateTeamInputSchema,
  upsertSubscriptionInputSchema,
} from "@navin_hill/contracts";
import {
  DEFAULT_PLANS,
  DomainError,
  type CollectionDefinition,
  acceptInvitation,
  addProjectMember,
  addTeamMember,
  applySubscriptionSnapshot,
  approveAuthorization,
  assertProjectAccess,
  authorizationServerMetadata,
  buildJsonLd,
  buildRobots,
  buildRss,
  buildSitemap,
  buildToolExecutionContext,
  contentSitemapEntries,
  createAgent,
  createApiKey,
  createCommerceCheckout,
  createContentService,
  createDefaultToolRegistry,
  createInvitation,
  createNotification,
  createOrganization,
  createProduct,
  createProject,
  createRole,
  createTask,
  createTeam,
  createWebhookEndpoint,
  decideApproval,
  deleteAgent,
  deleteOrganization,
  deleteProduct,
  deleteProject,
  deleteRole,
  deleteTask,
  deleteTeam,
  deleteWebhookEndpoint,
  dispatchOutbox,
  enqueueOutbox,
  executeToolCall,
  exchangeAuthorizationCode,
  exportAuditEventsCsv,
  findUserById,
  getBillingContext,
  getOrgAccess,
  getOrganization,
  getPlatformStats,
  getTeam,
  grantAgentPermission,
  handleBillingWebhook,
  handleCommerceWebhook,
  isDomainError,
  isPlatformAdmin,
  leaveOrganization,
  listAgentGrants,
  listAgentToolCalls,
  listAgents,
  listApiKeys,
  listApprovals,
  listAuditEvents,
  listInvitations,
  listMembers,
  listNotificationPreferences,
  listNotifications,
  listOrganizationsForUser,
  listOutbox,
  listPlatformOrganizations,
  listPlatformUsers,
  listOrders,
  listProducts,
  listProjectMembers,
  listProjects,
  listResourceShares,
  listRoles,
  listTasks,
  listTeamMembers,
  listTeams,
  listWebhookEndpoints,
  normalizeRequestedScopes,
  openBillingPortal,
  protectedResourceMetadata,
  recordUsage,
  refreshOAuthAccessToken,
  registerOAuthClient,
  removeMember,
  removeProjectMember,
  removeTeamMember,
  resolveInvitation,
  revokeAgentPermission,
  revokeApiKey,
  revokeInvitation,
  revokeOAuthToken,
  revokeResourceShare,
  startCheckout,
  updateAgent,
  updateMemberRole,
  updateNotification,
  updateNotificationPreference,
  updateOrganization,
  updateProduct,
  updateProject,
  updateRole,
  updateTask,
  updateTeam,
  updatePlatformUser,
  validateAuthorizationRequest,
  getAgent,
  getApproval,
  grantResourceShare,
  type DispatchOutboxDeps,
  type ToolRegistry,
} from "@navin_hill/core";
import type { SystemsDb } from "@navin_hill/db";
import { Hono, type Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "zod";

export interface McpHttpEndpoint {
  handleRequest(request: Request): Promise<Response>;
}

export interface HttpRequestTelemetryEvent {
  requestId: string;
  method: string;
  path: string;
  status: number;
  durationMs: number;
}

export interface HttpErrorTelemetryEvent {
  requestId: string;
  method: string;
  path: string;
  status: number;
  error: unknown;
}

export interface HttpTelemetryHooks {
  onRequest?: (event: HttpRequestTelemetryEvent) => void | Promise<void>;
  onError?: (event: HttpErrorTelemetryEvent) => void | Promise<void>;
}

export interface HttpAppOptions {
  db: SystemsDb;
  auth: AuthAdapter;
  runtime: RuntimeAdapter;
  /** Optional vendor-agnostic request/error telemetry hooks. */
  telemetry?: HttpTelemetryHooks;
  /** Mail adapter used for invitation + notification outbox delivery. */
  mail?: import("@navin_hill/contracts").MailAdapter;
  mailFrom?: string;
  mailAppName?: string;
  /** Outbound webhook sender for notification outbox rows. */
  webhookSender?: import("@navin_hill/contracts").WebhookSender;
  /** Renders outbox email templates (wire @navin_hill/notifications/email). */
  renderEmail?: DispatchOutboxDeps["renderEmail"];
  billing?: BillingGateway;
  billingPlans?: readonly import("@navin_hill/contracts").PlanDefinition[];
  /** Enables POST /api/orgs/:orgId/billing/subscription for local demos/tests. */
  allowManualBilling?: boolean;
  commerce?: CommerceGateway;
  content?: import("@navin_hill/contracts").ContentAdapter;
  contentCollections?: readonly CollectionDefinition<unknown>[];
  siteUrl?: string;
  mcp?: McpHttpEndpoint;
  /** Overrides the request origin used for OAuth metadata / links. */
  appUrl?: string;
  approvalPolicy?: ApprovalPolicy;
  toolRegistry?: ToolRegistry;
}

export interface GuardedRoute {
  method: string;
  path: string;
  guard: string;
}

type AppContext = Context;
type HttpApp = Hono & { guardedRoutes: GuardedRoute[] };

async function readJson<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw DomainError.badRequest("Request body must be valid JSON");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`)
      .join("; ");
    throw DomainError.validation(detail);
  }
  return parsed.data;
}

function problem(c: Context, error: DomainError) {
  return c.json(
    {
      type: `https://navin.hill/problems/${error.code}`,
      title: error.title,
      status: error.status,
      detail: error.message,
      code: error.code,
    },
    error.status as ContentfulStatusCode,
    { "content-type": "application/problem+json" },
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header || !header.toLowerCase().startsWith("bearer ")) return null;
  return header.slice(7).trim() || null;
}

async function readFormOrJson(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      const body = (await request.json()) as unknown;
      if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
      return {};
    } catch {
      throw DomainError.badRequest("Request body must be valid JSON");
    }
  }
  const text = await request.text();
  const params = new URLSearchParams(text);
  const out: Record<string, unknown> = {};
  for (const [key, value] of params.entries()) {
    if (key in out) {
      const existing = out[key];
      out[key] = Array.isArray(existing) ? [...existing, value] : [existing, value];
    } else {
      out[key] = value;
    }
  }
  return out;
}

function fieldString(body: Record<string, unknown>, key: string): string | undefined {
  const value = body[key];
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return undefined;
}

function fieldStringArray(body: Record<string, unknown>, key: string): string[] {
  const value = body[key];
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  if (typeof value === "string") return value.split(/[\s,]+/).filter(Boolean);
  return [];
}

/**
 * Hono HTTP surface for the platform. One router, session/org guards on every tenant
 * route, RFC 9457 problem responses. Runs unchanged on Cloudflare, Vercel, Netlify and Node.
 */
export function createHttpApp(options: HttpAppOptions): HttpApp {
  const { db, auth, runtime } = options;
  const app = new Hono() as HttpApp;
  const guardedRoutes: GuardedRoute[] = [];
  app.guardedRoutes = guardedRoutes;
  const toolRegistry = options.toolRegistry ?? createDefaultToolRegistry();
  const plans = options.billingPlans ?? DEFAULT_PLANS;
  const requestIds = new WeakMap<Request, string>();

  const emitTelemetry = <T>(hook: ((event: T) => void | Promise<void>) | undefined, event: T) => {
    if (!hook) return;
    try {
      const maybe = hook(event);
      if (maybe && typeof (maybe as Promise<void>).catch === "function") {
        void (maybe as Promise<void>).catch(() => undefined);
      }
    } catch {
      /* telemetry hooks must never fail HTTP responses */
    }
  };

  app.use("*", async (c, next) => {
    const requestId = c.req.header("x-request-id")?.trim() || crypto.randomUUID();
    requestIds.set(c.req.raw, requestId);
    const startedAt = Date.now();
    await next();
    c.header("x-request-id", requestId);
    emitTelemetry(options.telemetry?.onRequest, {
      requestId,
      method: c.req.method,
      path: new URL(c.req.url).pathname,
      status: c.res.status,
      durationMs: Date.now() - startedAt,
    });
  });

  function baseUrl(c: Context): string {
    return (options.appUrl ?? new URL(c.req.url).origin).replace(/\/$/, "");
  }

  function register(
    method: "get" | "post" | "put" | "patch" | "delete",
    path: string,
    guard: string,
    handler: (c: Context) => Response | Promise<Response>,
  ) {
    guardedRoutes.push({ method: method.toUpperCase(), path, guard });
    (app[method] as (path: string, handler: (c: Context) => Response | Promise<Response>) => void)(path, handler);
  }

  async function requireSession(request: Request): Promise<Session> {
    const session = await auth.getSession(request);
    if (!session) throw DomainError.unauthorized();
    return session;
  }

  async function requireOrg(request: Request, orgId: string | undefined, permission: string) {
    const session = await requireSession(request);
    if (!orgId) throw DomainError.notFound("Organization not found");
    const access = await getOrgAccess(db, orgId, session.user.id);
    if (!access) throw DomainError.forbidden("You are not a member of this organization");
    if (!hasPermission(access.permissions, permission)) {
      throw DomainError.forbidden(`Missing permission: ${permission}`);
    }
    return { session, access, orgId };
  }

  async function requireOrgMember(request: Request, orgId: string | undefined) {
    const session = await requireSession(request);
    if (!orgId) throw DomainError.notFound("Organization not found");
    const access = await getOrgAccess(db, orgId, session.user.id);
    if (!access) throw DomainError.forbidden("You are not a member of this organization");
    return { session, access, orgId };
  }

  async function requireProject(
    request: Request,
    orgId: string | undefined,
    projectId: string | undefined,
    minimum: "viewer" | "editor" | "admin" | "owner",
  ) {
    const session = await requireSession(request);
    if (!orgId || !projectId) throw DomainError.notFound("Project not found");
    const access = await assertProjectAccess(db, {
      organizationId: orgId,
      projectId,
      userId: session.user.id,
      minimum,
    });
    return { session, access, orgId, projectId };
  }

  async function requirePlatformAdmin(request: Request): Promise<Session> {
    const session = await requireSession(request);
    if (!isPlatformAdmin(session)) throw DomainError.forbidden("Platform admin access required");
    return session;
  }

  function contentService(scope: string, collections = options.contentCollections ?? []) {
    if (!options.content) throw new DomainError("bad_request", "Content is not configured on this server");
    return createContentService(options.content, collections, { scope });
  }

  app.get("/api/health", (c) =>
    c.json({ ok: true, auth: auth.kind, runtime: runtime.kind, production: runtime.isProduction }),
  );

  if (auth.handler) {
    const handler = auth.handler;
    app.all("/api/auth/*", (c) => handler(c.req.raw));
  }

  /* ---------------------------------------------------------------------- */
  /* Session + organizations                                                 */
  /* ---------------------------------------------------------------------- */

  app.get("/api/me", async (c) => {
    const session = await requireSession(c.req.raw);
    const organizations = await listOrganizationsForUser(db, session.user.id);
    return c.json({ session, organizations });
  });

  app.get("/api/orgs", async (c) => {
    const session = await requireSession(c.req.raw);
    return c.json({ organizations: await listOrganizationsForUser(db, session.user.id) });
  });

  app.post("/api/orgs", async (c) => {
    const session = await requireSession(c.req.raw);
    const input = await readJson(c.req.raw, createOrganizationInputSchema);
    const organization = await createOrganization(db, {
      name: input.name,
      slug: input.slug,
      ownerId: session.user.id,
    });
    return c.json({ organization }, 201);
  });

  register("post", "/api/orgs/:orgId/activate", "@member", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "organization:read");
    await auth.activateOrganization?.(c.req.raw, orgId!);
    return c.json({ ok: true, orgId, userId: session.user.id });
  });

  register("patch", "/api/orgs/:orgId", "organization:update", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "organization:update");
    const input = await readJson(c.req.raw, updateOrganizationInputSchema);
    const organization = await updateOrganization(db, {
      organizationId: orgId!,
      name: input.name,
      slug: input.slug,
      actorUserId: session.user.id,
    });
    return c.json({ organization });
  });

  register("delete", "/api/orgs/:orgId", "organization:delete", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "organization:delete");
    return c.json(await deleteOrganization(db, { organizationId: orgId!, actorUserId: session.user.id }));
  });

  register("post", "/api/orgs/:orgId/leave", "@member", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrgMember(c.req.raw, orgId);
    return c.json(await leaveOrganization(db, { organizationId: orgId!, userId: session.user.id }));
  });

  /* ---------------------------------------------------------------------- */
  /* Members + invitations                                                   */
  /* ---------------------------------------------------------------------- */

  register("get", "/api/orgs/:orgId/members", "member:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "member:read");
    return c.json({ members: await listMembers(db, orgId!) });
  });

  register("get", "/api/orgs/:orgId/invitations", "invitation:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "invitation:read");
    return c.json({ invitations: await listInvitations(db, orgId!) });
  });

  register("post", "/api/orgs/:orgId/invitations", "invitation:create", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "invitation:create");
    const input = await readJson(c.req.raw, inviteMemberInputSchema);
    const result = await createInvitation(db, {
      organizationId: orgId!,
      email: input.email,
      role: input.role,
      inviterId: session.user.id,
      teamId: input.teamId ?? null,
      expiresInDays: input.expiresInDays,
    });
    const acceptPath = `/accept-invite?token=${encodeURIComponent(result.token)}`;
    if (options.mail && options.renderEmail) {
      try {
        const [org, inviter] = await Promise.all([getOrganization(db, orgId!), findUserById(db, session.user.id)]);
        await enqueueOutbox(db, {
          organizationId: orgId!,
          channel: "email",
          recipient: input.email,
          template: "invitation",
          dedupeKey: `invitation:${result.invitation.id}`,
          payload: {
            organizationName: org?.name ?? "Organization",
            inviterName: inviter?.name ?? session.user.name,
            role: input.role,
            acceptUrl: `${baseUrl(c)}${acceptPath}`,
            expiresAt: result.invitation.expiresAt,
          },
        });
        await dispatchOutbox(db, {
          mail: options.mail,
          webhookSender: options.webhookSender,
          renderEmail: options.renderEmail,
          defaultFrom: options.mailFrom,
          limit: 5,
        });
      } catch (error) {
        console.error("[http-hono] invitation email enqueue failed", error);
      }
    }
    return c.json({ ...result, acceptPath }, 201);
  });

  register("delete", "/api/orgs/:orgId/invitations/:invitationId", "invitation:cancel", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "invitation:cancel");
    const invitationId = c.req.param("invitationId");
    if (!invitationId) throw DomainError.notFound("Invitation not found");
    return c.json(await revokeInvitation(db, { organizationId: orgId!, invitationId, actorUserId: session.user.id }));
  });

  register("patch", "/api/orgs/:orgId/members/:memberId", "member:update", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "member:update");
    const memberId = c.req.param("memberId");
    if (!memberId) throw DomainError.notFound("Member not found");
    const input = await readJson(c.req.raw, updateMemberRoleInputSchema);
    const member = await updateMemberRole(db, {
      organizationId: orgId!,
      memberId,
      role: input.role,
      actorUserId: session.user.id,
    });
    return c.json({ member });
  });

  register("delete", "/api/orgs/:orgId/members/:memberId", "member:delete", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "member:delete");
    const memberId = c.req.param("memberId");
    if (!memberId) throw DomainError.notFound("Member not found");
    return c.json(await removeMember(db, { organizationId: orgId!, memberId, actorUserId: session.user.id }));
  });

  app.get("/api/invites/:token", async (c) => {
    const session = await requireSession(c.req.raw);
    const token = c.req.param("token");
    if (!token) throw DomainError.notFound("Invitation not found");
    const invitation = await resolveInvitation(db, token, { email: session.user.email });
    if (!invitation) throw DomainError.notFound("Invitation not found");
    return c.json({ invitation });
  });

  app.post("/api/invites/accept", async (c) => {
    const session = await requireSession(c.req.raw);
    const input = await readJson(c.req.raw, acceptInvitationInputSchema);
    const result = await acceptInvitation(db, {
      token: input.token,
      userId: session.user.id,
      userEmail: session.user.email,
    });
    return c.json(result);
  });

  /* ---------------------------------------------------------------------- */
  /* Teams                                                                   */
  /* ---------------------------------------------------------------------- */

  register("get", "/api/orgs/:orgId/teams", "team:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "team:read");
    return c.json({ teams: await listTeams(db, orgId!) });
  });

  register("post", "/api/orgs/:orgId/teams", "team:create", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "team:create");
    const input = await readJson(c.req.raw, createTeamInputSchema);
    const team = await createTeam(db, { organizationId: orgId!, name: input.name, actorUserId: session.user.id });
    return c.json({ team }, 201);
  });

  register("get", "/api/orgs/:orgId/teams/:teamId", "team:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "team:read");
    return c.json({ team: await getTeam(db, orgId!, c.req.param("teamId")!) });
  });

  register("patch", "/api/orgs/:orgId/teams/:teamId", "team:update", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "team:update");
    const input = await readJson(c.req.raw, updateTeamInputSchema);
    const team = await updateTeam(db, {
      organizationId: orgId!,
      teamId: c.req.param("teamId")!,
      name: input.name,
      actorUserId: session.user.id,
    });
    return c.json({ team });
  });

  register("delete", "/api/orgs/:orgId/teams/:teamId", "team:delete", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "team:delete");
    return c.json(await deleteTeam(db, { organizationId: orgId!, teamId: c.req.param("teamId")!, actorUserId: session.user.id }));
  });

  register("get", "/api/orgs/:orgId/teams/:teamId/members", "team:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "team:read");
    return c.json({ members: await listTeamMembers(db, orgId!, c.req.param("teamId")!) });
  });

  register("post", "/api/orgs/:orgId/teams/:teamId/members", "team:update", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "team:update");
    const input = await readJson(c.req.raw, addTeamMemberInputSchema);
    return c.json(
      await addTeamMember(db, {
        organizationId: orgId!,
        teamId: c.req.param("teamId")!,
        userId: input.userId,
        actorUserId: session.user.id,
      }),
      201,
    );
  });

  register("delete", "/api/orgs/:orgId/teams/:teamId/members/:userId", "team:update", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "team:update");
    return c.json(
      await removeTeamMember(db, {
        organizationId: orgId!,
        teamId: c.req.param("teamId")!,
        userId: c.req.param("userId")!,
        actorUserId: session.user.id,
      }),
    );
  });

  /* ---------------------------------------------------------------------- */
  /* Dynamic roles                                                           */
  /* ---------------------------------------------------------------------- */

  register("get", "/api/orgs/:orgId/roles", "ac:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "ac:read");
    return c.json({ roles: await listRoles(db, orgId!) });
  });

  register("post", "/api/orgs/:orgId/roles", "ac:create", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "ac:create");
    const input = await readJson(c.req.raw, createRoleInputSchema);
    const role = await createRole(db, {
      organizationId: orgId!,
      name: input.name,
      permissions: input.permissions,
      actorUserId: session.user.id,
    });
    return c.json({ role }, 201);
  });

  register("patch", "/api/orgs/:orgId/roles/:roleName", "ac:update", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "ac:update");
    const input = await readJson(c.req.raw, updateRoleInputSchema);
    const role = await updateRole(db, {
      organizationId: orgId!,
      name: c.req.param("roleName")!,
      permissions: input.permissions,
      actorUserId: session.user.id,
    });
    return c.json({ role });
  });

  register("delete", "/api/orgs/:orgId/roles/:roleName", "ac:delete", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "ac:delete");
    return c.json(await deleteRole(db, { organizationId: orgId!, name: c.req.param("roleName")!, actorUserId: session.user.id }));
  });

  /* ---------------------------------------------------------------------- */
  /* Projects, membership, sharing, tasks                                    */
  /* ---------------------------------------------------------------------- */

  register("get", "/api/orgs/:orgId/projects", "project:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "project:read");
    return c.json({ projects: await listProjects(db, orgId!) });
  });

  register("post", "/api/orgs/:orgId/projects", "project:create", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "project:create");
    const input = await readJson(c.req.raw, createProjectInputSchema);
    const project = await createProject(db, {
      organizationId: orgId!,
      name: input.name,
      description: input.description ?? null,
      createdBy: session.user.id,
    });
    return c.json({ project }, 201);
  });

  register("get", "/api/orgs/:orgId/projects/:projectId", "@project:viewer", async (c) => {
    const { access } = await requireProject(c.req.raw, c.req.param("orgId"), c.req.param("projectId"), "viewer");
    return c.json({
      project: access.project,
      access: {
        level: access.level,
        canRead: access.canRead,
        canEdit: access.canEdit,
        canShare: access.canShare,
        canDelete: access.canDelete,
        projectRole: access.projectRole,
        shareLevel: access.shareLevel,
      },
    });
  });

  register("patch", "/api/orgs/:orgId/projects/:projectId", "@project:editor", async (c) => {
    const { session, projectId, orgId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "editor",
    );
    const input = await readJson(c.req.raw, updateProjectInputSchema);
    const project = await updateProject(db, {
      organizationId: orgId,
      projectId,
      name: input.name,
      description: input.description,
      status: input.status,
      actorUserId: session.user.id,
    });
    return c.json({ project });
  });

  register("delete", "/api/orgs/:orgId/projects/:projectId", "@project:owner", async (c) => {
    const { session, projectId, orgId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "owner",
    );
    return c.json(await deleteProject(db, { organizationId: orgId, projectId, actorUserId: session.user.id }));
  });

  register("get", "/api/orgs/:orgId/projects/:projectId/members", "@project:viewer", async (c) => {
    const { orgId, projectId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "viewer",
    );
    return c.json({ members: await listProjectMembers(db, orgId, projectId) });
  });

  register("post", "/api/orgs/:orgId/projects/:projectId/members", "@project:admin", async (c) => {
    const { session, orgId, projectId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "admin",
    );
    const input = await readJson(c.req.raw, addProjectMemberInputSchema);
    const member = await addProjectMember(db, {
      organizationId: orgId,
      projectId,
      userId: input.userId,
      role: input.role,
      actorUserId: session.user.id,
    });
    return c.json({ member }, 201);
  });

  register("delete", "/api/orgs/:orgId/projects/:projectId/members/:userId", "@project:admin", async (c) => {
    const { session, orgId, projectId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "admin",
    );
    return c.json(
      await removeProjectMember(db, {
        organizationId: orgId,
        projectId,
        userId: c.req.param("userId")!,
        actorUserId: session.user.id,
      }),
    );
  });

  register("get", "/api/orgs/:orgId/projects/:projectId/shares", "@project:admin", async (c) => {
    const { orgId, projectId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "admin",
    );
    return c.json({ shares: await listResourceShares(db, orgId, "project", projectId) });
  });

  register("post", "/api/orgs/:orgId/projects/:projectId/shares", "@project:admin", async (c) => {
    const { session, orgId, projectId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "admin",
    );
    const input = await readJson(c.req.raw, shareResourceInputSchema);
    const share = await grantResourceShare(db, {
      organizationId: orgId,
      resourceType: input.resourceType === "project" ? "project" : input.resourceType,
      resourceId: projectId,
      subjectType: input.subjectType,
      subjectId: input.subjectId,
      level: input.level,
      actorUserId: session.user.id,
    });
    return c.json({ share }, 201);
  });

  register("delete", "/api/orgs/:orgId/projects/:projectId/shares/:shareId", "@project:admin", async (c) => {
    const { session, orgId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "admin",
    );
    return c.json(
      await revokeResourceShare(db, {
        organizationId: orgId,
        shareId: c.req.param("shareId")!,
        actorUserId: session.user.id,
      }),
    );
  });

  register("get", "/api/orgs/:orgId/projects/:projectId/tasks", "@project:viewer", async (c) => {
    const { orgId, projectId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "viewer",
    );
    const status = c.req.query("status");
    const filters: { status?: "todo" | "in_progress" | "done"; assigneeUserId?: string } = {};
    if (status === "todo" || status === "in_progress" || status === "done") filters.status = status;
    const assignee = c.req.query("assigneeUserId");
    if (assignee) filters.assigneeUserId = assignee;
    return c.json({ tasks: await listTasks(db, orgId, projectId, filters) });
  });

  register("post", "/api/orgs/:orgId/projects/:projectId/tasks", "@project:editor", async (c) => {
    const { session, orgId, projectId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "editor",
    );
    const input = await readJson(c.req.raw, createTaskInputSchema);
    const task = await createTask(db, {
      organizationId: orgId,
      projectId,
      title: input.title,
      description: input.description ?? null,
      status: input.status,
      assigneeUserId: input.assigneeUserId ?? null,
      labels: input.labels,
      createdBy: session.user.id,
    });
    return c.json({ task }, 201);
  });

  register("patch", "/api/orgs/:orgId/projects/:projectId/tasks/:taskId", "@project:editor", async (c) => {
    const { session, orgId, projectId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "editor",
    );
    const input = await readJson(c.req.raw, updateTaskInputSchema);
    const task = await updateTask(db, {
      organizationId: orgId,
      projectId,
      taskId: c.req.param("taskId")!,
      title: input.title,
      description: input.description,
      status: input.status,
      assigneeUserId: input.assigneeUserId,
      labels: input.labels,
      actorUserId: session.user.id,
    });
    return c.json({ task });
  });

  register("delete", "/api/orgs/:orgId/projects/:projectId/tasks/:taskId", "@project:editor", async (c) => {
    const { session, orgId, projectId } = await requireProject(
      c.req.raw,
      c.req.param("orgId"),
      c.req.param("projectId"),
      "editor",
    );
    return c.json(
      await deleteTask(db, {
        organizationId: orgId,
        projectId,
        taskId: c.req.param("taskId")!,
        actorUserId: session.user.id,
      }),
    );
  });

  /* ---------------------------------------------------------------------- */
  /* Notifications, preferences, webhooks, outbox                            */
  /* ---------------------------------------------------------------------- */

  register("get", "/api/orgs/:orgId/notifications", "notification:read", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "notification:read");
    const includeDismissed = c.req.query("includeDismissed") === "true";
    return c.json({ notifications: await listNotifications(db, orgId!, session.user.id, { includeDismissed }) });
  });

  register("post", "/api/orgs/:orgId/notifications", "notification:manage", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "notification:manage");
    const body = await readJson(
      c.req.raw,
      z.object({
        userId: z.string().min(1),
        category: z.string().trim().min(1).max(80).default("general"),
        title: z.string().trim().min(1).max(200),
        body: z.string().max(4000).nullable().optional(),
        actionUrl: z.string().max(1000).nullable().optional(),
      }),
    );
    const notification = await createNotification(db, {
      organizationId: orgId!,
      userId: body.userId,
      category: body.category,
      title: body.title,
      body: body.body ?? null,
      actionUrl: body.actionUrl ?? null,
    });
    return c.json({ notification }, 201);
  });

  register("patch", "/api/orgs/:orgId/notifications/:notificationId", "notification:read", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "notification:read");
    const input = await readJson(c.req.raw, updateNotificationInputSchema);
    const notification = await updateNotification(db, {
      organizationId: orgId!,
      userId: session.user.id,
      notificationId: c.req.param("notificationId")!,
      read: input.read,
      dismissed: input.dismissed,
    });
    return c.json({ notification });
  });

  register("get", "/api/orgs/:orgId/notification-preferences", "notification:read", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "notification:read");
    return c.json({ preferences: await listNotificationPreferences(db, orgId!, session.user.id) });
  });

  register("put", "/api/orgs/:orgId/notification-preferences", "notification:read", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "notification:read");
    const input = await readJson(c.req.raw, updateNotificationPreferenceInputSchema);
    const preference = await updateNotificationPreference(db, {
      organizationId: orgId!,
      userId: session.user.id,
      category: input.category,
      inApp: input.inApp,
      email: input.email,
      webhook: input.webhook,
    });
    return c.json({ preference });
  });

  register("get", "/api/orgs/:orgId/webhooks", "webhook:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "webhook:read");
    return c.json({ webhooks: await listWebhookEndpoints(db, orgId!) });
  });

  register("post", "/api/orgs/:orgId/webhooks", "webhook:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "webhook:manage");
    const input = await readJson(c.req.raw, createWebhookEndpointInputSchema);
    const webhook = await createWebhookEndpoint(db, {
      organizationId: orgId!,
      url: input.url,
      events: input.events,
      secret: input.secret,
      active: input.active,
      actorUserId: session.user.id,
    });
    return c.json({ webhook }, 201);
  });

  register("delete", "/api/orgs/:orgId/webhooks/:webhookId", "webhook:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "webhook:manage");
    return c.json(
      await deleteWebhookEndpoint(db, {
        organizationId: orgId!,
        endpointId: c.req.param("webhookId")!,
        actorUserId: session.user.id,
      }),
    );
  });

  register("get", "/api/orgs/:orgId/outbox", "notification:manage", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "notification:manage");
    const status = c.req.query("status");
    const allowed = ["pending", "processing", "sent", "failed", "dead"] as const;
    const filter = allowed.find((value) => value === status);
    return c.json({ messages: await listOutbox(db, orgId!, filter ? { status: filter } : {}) });
  });

  register("post", "/api/orgs/:orgId/outbox/dispatch", "notification:manage", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "notification:manage");
    const result = await dispatchOutbox(db, {
      mail: options.mail,
      webhookSender: options.webhookSender,
      renderEmail: options.renderEmail,
      defaultFrom: options.mailFrom,
      limit: 25,
    });
    return c.json(result);
  });

  /* ---------------------------------------------------------------------- */
  /* Billing                                                                 */
  /* ---------------------------------------------------------------------- */

  register("get", "/api/orgs/:orgId/billing", "billing:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "billing:read");
    const context = await getBillingContext(db, orgId!, plans);
    return c.json({ plans, context });
  });

  register("post", "/api/orgs/:orgId/billing/checkout", "billing:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "billing:manage");
    if (!options.billing) throw new DomainError("bad_request", "Billing gateway is not configured");
    const input = await readJson(c.req.raw, createCheckoutInputSchema);
    const session_ = await startCheckout(db, options.billing, {
      organizationId: orgId!,
      planId: input.planId,
      interval: input.interval,
      successUrl: input.successUrl,
      cancelUrl: input.cancelUrl,
      customerEmail: session.user.email,
      seats: input.seats,
      plans,
    });
    return c.json({ session: session_ });
  });

  register("post", "/api/orgs/:orgId/billing/portal", "billing:manage", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "billing:manage");
    if (!options.billing) throw new DomainError("bad_request", "Billing gateway is not configured");
    const body = await readFormOrJson(c.req.raw);
    const returnUrl = fieldString(body, "returnUrl") ?? `${baseUrl(c)}/settings/billing`;
    const portal = await openBillingPortal(db, options.billing, { organizationId: orgId!, returnUrl });
    return c.json({ portal });
  });

  register("post", "/api/orgs/:orgId/billing/subscription", "billing:manage", async (c) => {
    if (!options.allowManualBilling) throw DomainError.notFound("Route not found");
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "billing:manage");
    const input = await readJson(c.req.raw, upsertSubscriptionInputSchema);
    const plan = plans.find((item) => item.id === input.planId);
    if (!plan) throw DomainError.validation(`Unknown plan "${input.planId}"`);
    const context = await applySubscriptionSnapshot(
      db,
      {
        provider: "manual",
        customerId: `manual_${orgId}`,
        subscriptionId: `manual_${orgId}`,
        priceId: plan.priceIds?.month ?? plan.id,
        planId: plan.id,
        status: input.status,
        seats: input.seats ?? null,
        currentPeriodEnd: input.currentPeriodEnd ?? null,
        cancelAtPeriodEnd: input.cancelAtPeriodEnd ?? false,
        organizationId: orgId!,
        metadata: { manual: "true" },
      },
      { plans },
    );
    return c.json({ context });
  });

  register("post", "/api/orgs/:orgId/billing/usage", "billing:manage", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "billing:manage");
    const input = await readJson(c.req.raw, recordUsageInputSchema);
    return c.json({ usage: await recordUsage(db, { organizationId: orgId!, metric: input.metric, quantity: input.quantity }) }, 201);
  });

  app.post("/api/webhooks/billing", async (c) => {
    if (!options.billing) throw DomainError.notFound("Billing is not configured");
    const rawBody = await c.req.text();
    return c.json(
      await handleBillingWebhook(db, options.billing, { rawBody, headers: c.req.raw.headers }, { plans }),
    );
  });

  app.post("/api/webhooks/billing/:provider", async (c) => {
    if (!options.billing) throw DomainError.notFound("Billing is not configured");
    if (c.req.param("provider") !== options.billing.kind) throw DomainError.notFound("Unknown billing provider");
    const rawBody = await c.req.text();
    return c.json(
      await handleBillingWebhook(db, options.billing, { rawBody, headers: c.req.raw.headers }, { plans }),
    );
  });

  /* ---------------------------------------------------------------------- */
  /* Agents, tools, approvals, API keys                                      */
  /* ---------------------------------------------------------------------- */

  register("get", "/api/orgs/:orgId/agents", "agent:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "agent:read");
    return c.json({ agents: await listAgents(db, orgId!) });
  });

  register("post", "/api/orgs/:orgId/agents", "agent:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "agent:manage");
    const input = await readJson(c.req.raw, createAgentInputSchema);
    const agent = await createAgent(db, {
      organizationId: orgId!,
      name: input.name,
      description: input.description ?? null,
      runtime: input.runtime,
      actorUserId: session.user.id,
    });
    return c.json({ agent }, 201);
  });

  register("get", "/api/orgs/:orgId/agents/:agentId", "agent:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "agent:read");
    return c.json({ agent: await getAgent(db, orgId!, c.req.param("agentId")!) });
  });

  register("patch", "/api/orgs/:orgId/agents/:agentId", "agent:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "agent:manage");
    const input = await readJson(c.req.raw, updateAgentInputSchema);
    const agent = await updateAgent(db, {
      organizationId: orgId!,
      agentId: c.req.param("agentId")!,
      name: input.name,
      description: input.description,
      runtime: input.runtime,
      status: input.status,
      actorUserId: session.user.id,
    });
    return c.json({ agent });
  });

  register("delete", "/api/orgs/:orgId/agents/:agentId", "agent:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "agent:manage");
    return c.json(await deleteAgent(db, { organizationId: orgId!, agentId: c.req.param("agentId")!, actorUserId: session.user.id }));
  });

  register("get", "/api/orgs/:orgId/agents/:agentId/grants", "agent:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "agent:read");
    return c.json({ grants: await listAgentGrants(db, orgId!, c.req.param("agentId")!) });
  });

  register("post", "/api/orgs/:orgId/agents/:agentId/grants", "agent:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "agent:manage");
    const input = await readJson(c.req.raw, grantAgentPermissionInputSchema);
    const grant = await grantAgentPermission(db, {
      organizationId: orgId!,
      agentId: c.req.param("agentId")!,
      permission: input.permission,
      constraints: input.constraints,
      expiresAt: input.expiresAt ?? null,
      actorUserId: session.user.id,
    });
    return c.json({ grant }, 201);
  });

  register("delete", "/api/orgs/:orgId/agents/:agentId/grants/:permission", "agent:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "agent:manage");
    return c.json(
      await revokeAgentPermission(db, {
        organizationId: orgId!,
        agentId: c.req.param("agentId")!,
        permission: decodeURIComponent(c.req.param("permission")!),
        actorUserId: session.user.id,
      }),
    );
  });

  app.get("/api/tools", async (c) => {
    await requireSession(c.req.raw);
    return c.json({
      tools: toolRegistry.list({ agentToolOnly: true }).map((tool) => ({
        name: tool.name,
        description: tool.description,
        permission: tool.permission,
        risk: tool.risk,
        requiresApproval: tool.requiresApproval,
        scopes: tool.scopes,
      })),
    });
  });

  register("post", "/api/orgs/:orgId/tools/call", "@member", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrgMember(c.req.raw, orgId);
    const input = await readJson(c.req.raw, toolCallInputSchema);
    const ctx = await buildToolExecutionContext(db, {
      organizationId: orgId!,
      userId: session.user.id,
      scopes: session.scopes,
      agentId: input.agentId ?? session.agent?.id ?? null,
      apiKeyId: session.apiKeyId ?? null,
      approvalPolicy: options.approvalPolicy,
    });
    if (!ctx) throw DomainError.forbidden("No effective permissions for this tool call");
    const interactiveDefault =
      session.authMethod === "better-auth" || session.authMethod === "none" || session.authMethod === "oidc";
    const headless = input.headless ?? !interactiveDefault;
    const receipt = await executeToolCall(db, toolRegistry, ctx, {
      tool: input.tool,
      input: input.input,
      headless,
      approvalPolicy: options.approvalPolicy,
    });
    return c.json({ receipt });
  });

  register("get", "/api/orgs/:orgId/approvals", "agent:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "agent:read");
    const status = c.req.query("status");
    const allowed = ["pending", "approved", "denied", "expired", "executed", "failed"] as const;
    const filter = allowed.find((value) => value === status);
    return c.json({ approvals: await listApprovals(db, orgId!, filter ? { status: filter } : {}) });
  });

  register("get", "/api/orgs/:orgId/approvals/:approvalId", "agent:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "agent:read");
    return c.json({ approval: await getApproval(db, orgId!, c.req.param("approvalId")!) });
  });

  register("post", "/api/orgs/:orgId/approvals/:approvalId/decide", "agent:approve", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "agent:approve");
    const input = await readJson(c.req.raw, decideApprovalInputSchema);
    const approval = await decideApproval(db, toolRegistry, {
      organizationId: orgId!,
      approvalId: c.req.param("approvalId")!,
      decision: input.decision,
      note: input.note ?? null,
      actorUserId: session.user.id,
      approvalPolicy: options.approvalPolicy,
    });
    return c.json({ approval });
  });

  register("get", "/api/orgs/:orgId/tool-calls", "agent:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "agent:read");
    return c.json({ calls: await listAgentToolCalls(db, orgId!, { agentId: c.req.query("agentId") }) });
  });

  register("get", "/api/orgs/:orgId/api-keys", "apiKey:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "apiKey:read");
    return c.json({ apiKeys: await listApiKeys(db, orgId!) });
  });

  register("post", "/api/orgs/:orgId/api-keys", "apiKey:create", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "apiKey:create");
    const input = await readJson(c.req.raw, createApiKeyInputSchema);
    const result = await createApiKey(db, {
      organizationId: orgId!,
      name: input.name,
      scopes: input.scopes,
      agentId: input.agentId ?? null,
      expiresInDays: input.expiresInDays ?? null,
      createdBy: session.user.id,
    });
    return c.json(result, 201);
  });

  register("delete", "/api/orgs/:orgId/api-keys/:apiKeyId", "apiKey:delete", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "apiKey:delete");
    return c.json(await revokeApiKey(db, { organizationId: orgId!, apiKeyId: c.req.param("apiKeyId")!, actorUserId: session.user.id }));
  });

  /* ---------------------------------------------------------------------- */
  /* Audit                                                                   */
  /* ---------------------------------------------------------------------- */

  register("get", "/api/orgs/:orgId/audit", "audit:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "audit:read");
    const limitParam = Number(c.req.query("limit") ?? "50");
    const query = {
      limit: Number.isFinite(limitParam) ? limitParam : 50,
      action: c.req.query("action") || undefined,
      actorUserId: c.req.query("actorUserId") || undefined,
      resourceType: c.req.query("resourceType") || undefined,
      resourceId: c.req.query("resourceId") || undefined,
    };
    if (c.req.query("format") === "csv") {
      const csv = await exportAuditEventsCsv(db, orgId!, query);
      return c.body(csv, 200, {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="audit-${orgId}.csv"`,
      });
    }
    return c.json({ events: await listAuditEvents(db, orgId!, query) });
  });

  /* ---------------------------------------------------------------------- */
  /* Content + SEO                                                           */
  /* ---------------------------------------------------------------------- */

  register("get", "/api/orgs/:orgId/content", "content:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "content:read");
    if (!options.content) throw new DomainError("bad_request", "Content is not configured on this server");
    const collection = c.req.query("collection");
    if (!collection) throw DomainError.validation("collection query parameter is required");
    const queryLocale = c.req.query("locale");
    const [drafts, published] = await Promise.all([
      options.content.list({ collection, locale: queryLocale, status: "draft", scope: `org:${orgId}` }),
      options.content.list({ collection, locale: queryLocale, status: "published", scope: `org:${orgId}` }),
    ]);
    return c.json({ entries: [...drafts, ...published].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)) });
  });

  register("post", "/api/orgs/:orgId/content", "content:create", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "content:create");
    const input = await readJson(c.req.raw, contentUpsertInputSchema);
    const service = contentService(`org:${orgId}`);
    const entry = await service.upsert({
      collection: input.collection,
      slug: input.slug,
      locale: input.locale,
      status: input.status,
      data: input.data,
      body: input.body ?? null,
      publishedAt: input.publishedAt ?? null,
      scope: `org:${orgId}`,
    });
    return c.json({ entry }, 201);
  });

  register("put", "/api/orgs/:orgId/content/:collection/:slug", "content:update", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "content:update");
    const input = await readJson(c.req.raw, contentUpsertInputSchema);
    const service = contentService(`org:${orgId}`);
    const entry = await service.upsert({
      collection: c.req.param("collection")!,
      slug: c.req.param("slug")!,
      locale: input.locale,
      status: input.status,
      data: input.data,
      body: input.body ?? null,
      publishedAt: input.publishedAt ?? null,
      scope: `org:${orgId}`,
    });
    return c.json({ entry });
  });

  register("delete", "/api/orgs/:orgId/content/:collection/:slug", "content:delete", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "content:delete");
    const service = contentService(`org:${orgId}`);
    await service.remove(c.req.param("collection")!, c.req.param("slug")!, { locale: c.req.query("locale") });
    return c.json({ deleted: true });
  });

  app.get("/api/content/:collection/feed.xml", async (c) => {
    if (!options.content || !options.siteUrl) throw DomainError.notFound("Feed is not configured");
    const service = contentService("global");
    const collection = c.req.param("collection");
    const entries = await service.list(collection, { limit: 50 });
    const definition = (options.contentCollections ?? []).find((item) => item.name === collection);
    const prefix = definition?.routePrefix ?? `/${collection}`;
    const xml = buildRss({
      title: options.mailAppName ?? "Navin",
      description: `Latest ${collection}`,
      siteUrl: options.siteUrl,
      feedUrl: `${options.siteUrl.replace(/\/$/, "")}/api/content/${collection}/feed.xml`,
      items: entries.map((entry) => ({
        title: typeof entry.data.title === "string" ? entry.data.title : entry.slug,
        link: `${prefix}/${entry.slug}`,
        description: typeof entry.data.description === "string" ? entry.data.description : null,
        pubDate: entry.publishedAt ?? entry.updatedAt,
      })),
    });
    return c.body(xml, 200, { "content-type": "application/rss+xml; charset=utf-8" });
  });

  app.get("/api/content/:collection/:slug", async (c) => {
    if (!options.content) throw new DomainError("bad_request", "Content is not configured on this server");
    const service = contentService("global");
    const entry = await service.get(c.req.param("collection"), c.req.param("slug"), {
      locale: c.req.query("locale"),
    });
    if (!entry) throw DomainError.notFound("Content entry not found");
    return c.json({ entry });
  });

  app.get("/api/content/:collection", async (c) => {
    if (!options.content) throw new DomainError("bad_request", "Content is not configured on this server");
    const service = contentService("global");
    const limitParam = Number(c.req.query("limit") ?? "20");
    const offsetParam = Number(c.req.query("offset") ?? "0");
    return c.json({
      entries: await service.list(c.req.param("collection"), {
        locale: c.req.query("locale"),
        limit: Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 100) : 20,
        offset: Number.isFinite(offsetParam) && offsetParam > 0 ? offsetParam : 0,
      }),
    });
  });

  app.get("/sitemap.xml", async (c) => {
    if (!options.content || !options.siteUrl || !options.contentCollections?.length) {
      throw DomainError.notFound("Sitemap is not configured");
    }
    const service = contentService("global");
    const entries = [];
    for (const collection of options.contentCollections) {
      const items = await service.list(collection.name, { limit: 1000 });
      entries.push(...items.map((item) => ({ ...item, collection: collection.name })));
    }
    const xml = buildSitemap(contentSitemapEntries(options.siteUrl, entries, options.contentCollections));
    return c.body(xml, 200, { "content-type": "application/xml; charset=utf-8" });
  });

  app.get("/robots.txt", (c) => {
    if (!options.siteUrl) throw DomainError.notFound("robots.txt is not configured");
    const clean = options.siteUrl.replace(/\/$/, "");
    return c.body(
      buildRobots({
        sitemapUrl: options.content && options.contentCollections?.length ? `${clean}/sitemap.xml` : undefined,
        disallow: ["/api/", "/admin/", "/settings/"],
      }),
      200,
      { "content-type": "text/plain; charset=utf-8" },
    );
  });

  /* ---------------------------------------------------------------------- */
  /* Commerce                                                                */
  /* ---------------------------------------------------------------------- */

  app.get("/api/commerce/products", async (c) => {
    const orgId = c.req.query("orgId") ?? c.req.header("x-org-id");
    if (!orgId) throw DomainError.validation("orgId query parameter is required");
    return c.json({ products: await listProducts(db, orgId) });
  });

  register("get", "/api/orgs/:orgId/commerce/products", "commerce:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "commerce:read");
    return c.json({ products: await listProducts(db, orgId!, { includeDrafts: true }) });
  });

  register("post", "/api/orgs/:orgId/commerce/products", "commerce:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "commerce:manage");
    const input = await readJson(c.req.raw, createProductInputSchema);
    const product = await createProduct(db, {
      organizationId: orgId!,
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      status: input.status,
      prices: input.prices,
      actorUserId: session.user.id,
    });
    return c.json({ product }, 201);
  });

  register("patch", "/api/orgs/:orgId/commerce/products/:productId", "commerce:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "commerce:manage");
    const input = await readJson(c.req.raw, updateProductInputSchema);
    const product = await updateProduct(db, {
      organizationId: orgId!,
      productId: c.req.param("productId")!,
      name: input.name,
      description: input.description,
      status: input.status,
      actorUserId: session.user.id,
    });
    return c.json({ product });
  });

  register("delete", "/api/orgs/:orgId/commerce/products/:productId", "commerce:manage", async (c) => {
    const orgId = c.req.param("orgId");
    const { session } = await requireOrg(c.req.raw, orgId, "commerce:manage");
    return c.json(await deleteProduct(db, { organizationId: orgId!, productId: c.req.param("productId")!, actorUserId: session.user.id }));
  });

  app.post("/api/commerce/checkout", async (c) => {
    if (!options.commerce) throw new DomainError("bad_request", "Commerce gateway is not configured");
    const session = await auth.getSession(c.req.raw);
    const input = await readJson(c.req.raw, commerceCheckoutInputSchema);
    const orgId = input.organizationId ?? session?.orgId;
    if (!orgId) throw DomainError.validation("organizationId is required");
    const result = await createCommerceCheckout(db, options.commerce, {
      organizationId: orgId,
      items: input.items,
      customerEmail: input.customerEmail,
      customerUserId: session?.user.id ?? null,
      successUrl: input.successUrl,
      cancelUrl: input.cancelUrl,
    });
    return c.json(result, 201);
  });

  register("get", "/api/orgs/:orgId/commerce/orders", "commerce:read", async (c) => {
    const orgId = c.req.param("orgId");
    await requireOrg(c.req.raw, orgId, "commerce:read");
    const limitParam = Number(c.req.query("limit") ?? "50");
    return c.json({ orders: await listOrders(db, orgId!, Number.isFinite(limitParam) ? limitParam : 50) });
  });

  app.post("/api/webhooks/commerce", async (c) => {
    if (!options.commerce) throw DomainError.notFound("Commerce is not configured");
    const rawBody = await c.req.text();
    return c.json(await handleCommerceWebhook(db, options.commerce, { rawBody, headers: c.req.raw.headers }));
  });

  /* ---------------------------------------------------------------------- */
  /* Platform admin                                                          */
  /* ---------------------------------------------------------------------- */

  app.get("/api/admin/stats", async (c) => {
    await requirePlatformAdmin(c.req.raw);
    return c.json({ stats: await getPlatformStats(db) });
  });

  app.get("/api/admin/users", async (c) => {
    await requirePlatformAdmin(c.req.raw);
    return c.json({
      users: await listPlatformUsers(db, {
        search: c.req.query("search") || undefined,
        limit: Number(c.req.query("limit") ?? "100"),
      }),
    });
  });

  app.patch("/api/admin/users/:userId", async (c) => {
    const session = await requirePlatformAdmin(c.req.raw);
    const input = await readJson(c.req.raw, adminUpdateUserInputSchema);
    const user = await updatePlatformUser(db, {
      userId: c.req.param("userId")!,
      platformRole: input.platformRole,
      banned: input.banned,
      banReason: input.banReason,
      banExpiresAt: input.banned === false ? null : (input.banExpiresAt ?? undefined),
      actorUserId: session.user.id,
    });
    return c.json({ user });
  });

  app.get("/api/admin/organizations", async (c) => {
    await requirePlatformAdmin(c.req.raw);
    return c.json({
      organizations: await listPlatformOrganizations(db, {
        search: c.req.query("search") || undefined,
        limit: Number(c.req.query("limit") ?? "100"),
      }),
    });
  });

  app.get("/api/admin/audit", async (c) => {
    await requirePlatformAdmin(c.req.raw);
    const limitParam = Number(c.req.query("limit") ?? "100");
    return c.json({
      events: await listAuditEvents(db, null, {
        limit: Number.isFinite(limitParam) ? limitParam : 100,
        action: c.req.query("action") || undefined,
      }),
    });
  });

  /* ---------------------------------------------------------------------- */
  /* OAuth 2.1 authorization server + MCP endpoint                           */
  /* ---------------------------------------------------------------------- */

  function resourceUrl(c: Context): string {
    return `${baseUrl(c)}/mcp`;
  }

  app.get("/.well-known/oauth-protected-resource", (c) =>
    c.json(protectedResourceMetadata(resourceUrl(c), [baseUrl(c)])),
  );
  app.get("/.well-known/oauth-protected-resource/mcp", (c) =>
    c.json(protectedResourceMetadata(resourceUrl(c), [baseUrl(c)])),
  );
  app.get("/.well-known/oauth-authorization-server", (c) => c.json(authorizationServerMetadata(baseUrl(c))));

  app.post("/oauth/register", async (c) => {
    let raw: Record<string, unknown>;
    try {
      raw = (await c.req.json()) as Record<string, unknown>;
    } catch {
      throw DomainError.badRequest("Request body must be valid JSON");
    }
    const clientName = typeof raw.client_name === "string" ? raw.client_name : "MCP Client";
    const redirectUris = fieldStringArray(raw, "redirect_uris");
    const scopes = fieldStringArray(raw, "scope").length > 0 ? fieldStringArray(raw, "scope") : fieldStringArray(raw, "scopes");
    const client = await registerOAuthClient(db, {
      clientName,
      redirectUris,
      ...(scopes.length > 0 ? { scopes } : {}),
    });
    return c.json(
      {
        client_id: client.clientId,
        client_name: client.clientName,
        redirect_uris: client.redirectUris,
        scope: client.scopes.join(" "),
        grant_types: ["authorization_code", "refresh_token"],
        response_types: ["code"],
        token_endpoint_auth_method: "none",
        client_id_issued_at: Math.floor(Date.now() / 1000),
      },
      201,
    );
  });

  app.get("/oauth/authorize", async (c) => {
    const query = c.req.query();
    const scopes = (query.scope ?? "project:read task:read").split(/\s+/).filter(Boolean);
    const validated = await validateAuthorizationRequest(db, {
      clientId: query.client_id ?? "",
      redirectUri: query.redirect_uri ?? "",
      scopes,
      codeChallenge: query.code_challenge ?? "",
      codeChallengeMethod: query.code_challenge_method ?? "S256",
      resource: query.resource ?? resourceUrl(c),
    });
    const session = await requireSession(c.req.raw);
    const fields: Array<[string, string]> = [
      ["response_type", "code"],
      ["client_id", query.client_id ?? ""],
      ["redirect_uri", query.redirect_uri ?? ""],
      ["scope", validated.scopes.join(" ")],
      ["state", query.state ?? ""],
      ["code_challenge", query.code_challenge ?? ""],
      ["code_challenge_method", "S256"],
      ["resource", query.resource ?? resourceUrl(c)],
    ];
    const hidden = fields
      .map(([name, value]) => `<input type="hidden" name="${name}" value="${escapeHtml(value)}" />`)
      .join("");
    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Authorize ${escapeHtml(validated.client.clientName)}</title>
<style>body{margin:0;background:#f5f5f4;color:#18181b;font-family:ui-sans-serif,system-ui,sans-serif;display:grid;place-items:center;min-height:100vh}.card{background:#fff;border:1px solid #e4e4e7;border-radius:10px;padding:28px;max-width:440px;width:calc(100% - 32px)}h1{font-size:18px;margin:0 0 8px}p{color:#71717a;font-size:14px;line-height:1.5}code{background:#f4f4f5;border-radius:6px;padding:2px 6px;font-size:12px}.actions{display:flex;gap:8px;margin-top:20px}button{border-radius:8px;padding:10px 16px;font-size:14px;font-weight:600;cursor:pointer;border:1px solid #e4e4e7;background:#fff;color:#18181b}button[value=approve]{background:#18181b;color:#fafafa;border-color:#18181b}</style></head>
<body><main class="card"><h1>Authorize ${escapeHtml(validated.client.clientName)}</h1>
<p>Signed in as ${escapeHtml(session.user.email)}. This client is requesting access to your organization with scopes: ${validated.scopes.map((scope) => `<code>${escapeHtml(scope)}</code>`).join(" ")}.</p>
<form method="post" action="/oauth/authorize">${hidden}<input type="hidden" name="organization_id" value="${escapeHtml(session.orgId ?? "")}" />
<div class="actions"><button type="submit" name="decision" value="approve">Approve</button><button type="submit" name="decision" value="deny">Deny</button></div></form></main></body></html>`;
    return c.html(html);
  });

  app.post("/oauth/authorize", async (c) => {
    const session = await requireSession(c.req.raw);
    const body = await readFormOrJson(c.req.raw);
    const clientId = fieldString(body, "client_id") ?? "";
    const redirectUri = fieldString(body, "redirect_uri") ?? "";
    const codeChallenge = fieldString(body, "code_challenge") ?? "";
    const scopes = fieldStringArray(body, "scope");
    const resource = fieldString(body, "resource") ?? resourceUrl(c);
    const state = fieldString(body, "state") ?? null;
    // Require an explicit decision: a POST without one must never count as consent.
    const decision = fieldString(body, "decision");
    const organizationId = fieldString(body, "organization_id") ?? session.orgId ?? "";
    if (decision !== "approve") {
      const url = new URL(redirectUri);
      url.searchParams.set("error", "access_denied");
      if (state) url.searchParams.set("state", state);
      return c.redirect(url.toString(), 302);
    }
    const result = await approveAuthorization(db, {
      clientId,
      redirectUri,
      userId: session.user.id,
      organizationId,
      scopes,
      codeChallenge,
      codeChallengeMethod: fieldString(body, "code_challenge_method") ?? "S256",
      resource,
      state,
      agentId: fieldString(body, "agent_id") ?? null,
    });
    return c.redirect(result.redirectUrl, 302);
  });

  app.post("/oauth/token", async (c) => {
    const body = await readFormOrJson(c.req.raw);
    const grantType = fieldString(body, "grant_type");
    try {
      if (grantType === "authorization_code") {
        const result = await exchangeAuthorizationCode(db, {
          code: fieldString(body, "code") ?? "",
          clientId: fieldString(body, "client_id") ?? "",
          redirectUri: fieldString(body, "redirect_uri") ?? "",
          codeVerifier: fieldString(body, "code_verifier") ?? "",
          resource: fieldString(body, "resource") ?? null,
        });
        return c.json(result, 200, { "cache-control": "no-store", pragma: "no-cache" });
      }
      if (grantType === "refresh_token") {
        const result = await refreshOAuthAccessToken(db, {
          refreshToken: fieldString(body, "refresh_token") ?? "",
          clientId: fieldString(body, "client_id") ?? "",
          scopes: fieldStringArray(body, "scope").length > 0 ? fieldStringArray(body, "scope") : undefined,
        });
        return c.json(result, 200, { "cache-control": "no-store", pragma: "no-cache" });
      }
      return c.json({ error: "unsupported_grant_type", error_description: "Use authorization_code or refresh_token" }, 400);
    } catch (error) {
      if (isDomainError(error)) {
        const oauthError = (error as DomainError & { oauthError?: string }).oauthError;
        if (oauthError) {
          return c.json({ error: oauthError, error_description: error.message.replace(/^[^:]+:\s*/, "") }, 400);
        }
      }
      throw error;
    }
  });

  app.post("/oauth/revoke", async (c) => {
    const body = await readFormOrJson(c.req.raw);
    const token = fieldString(body, "token");
    if (token) await revokeOAuthToken(db, token);
    return c.body(null, 200);
  });

  if (options.mcp) {
    const mcp = options.mcp;
    app.all("/mcp", (c) => mcp.handleRequest(c.req.raw));
  }

  app.onError((error, c) => {
    const requestId = requestIds.get(c.req.raw) ?? c.req.header("x-request-id")?.trim() ?? crypto.randomUUID();
    c.header("x-request-id", requestId);
    const status = isDomainError(error) ? error.status : 500;
    emitTelemetry(options.telemetry?.onError, {
      requestId,
      method: c.req.method,
      path: new URL(c.req.url).pathname,
      status,
      error,
    });
    if (isDomainError(error)) return problem(c, error);
    console.error("[http-hono] unhandled error", error);
    return c.json(
      {
        type: "about:blank",
        title: "Internal Server Error",
        status: 500,
        detail: "Unexpected server error",
      },
      500,
    );
  });

  app.notFound((c) =>
    c.json(
      {
        type: "https://navin.hill/problems/not_found",
        title: "Not Found",
        status: 404,
        detail: "Route not found",
        code: "not_found",
      },
      404,
    ),
  );

  return app;
}

export type { AuthAdapter, RuntimeAdapter, Session };
export { normalizeRequestedScopes, buildJsonLd };
