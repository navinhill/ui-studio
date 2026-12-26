import type {
  AgentGrantSummary,
  AgentSummary,
  ApiKeySummary,
  ApprovalRequestSummary,
  AuditEventSummary,
  InvitationPreview,
  InvitationSummary,
  MemberSummary,
  NotificationPreferenceSummary,
  NotificationSummary,
  OrderSummary,
  OrganizationSummary,
  PlanDefinition,
  ProductSummary,
  ProjectMemberSummary,
  ProjectSummary,
  ResourceShareSummary,
  RoleSummary,
  Session,
  ShareLevel,
  ShareSubjectType,
  TaskStatus,
  TaskSummary,
  TeamSummary,
  ToolCallReceipt,
} from "@navin_hill/contracts";
import { hasPermission } from "@navin_hill/contracts";
import { createDbContentAdapter } from "@navin_hill/content-db";
import {
  DEFAULT_PLANS,
  LOCAL_OWNER_ID,
  acceptInvitation,
  addProjectMember,
  addTeamMember,
  applySubscriptionSnapshot,
  assertProjectAccess,
  buildToolExecutionContext,
  createAgent,
  createApiKey,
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
  decideApproval as decideApprovalCore,
  deleteAgent,
  deleteOrganization,
  deleteProduct,
  deleteProject,
  deleteRole,
  deleteTask,
  deleteTeam,
  deleteWebhookEndpoint,
  ensureLocalOwner,
  executeToolCall,
  getBillingContext,
  getOrgAccess,
  getPlatformStats,
  grantAgentPermission,
  grantResourceShare,
  isPlatformAdmin,
  leaveOrganization,
  listAgents,
  listAgentGrants,
  listApiKeys,
  listApprovals,
  listAuditEvents,
  listInvitations,
  listMembers,
  listNotificationPreferences,
  listNotifications,
  listOrders,
  listOrganizationsForUser,
  listPlatformOrganizations,
  listPlatformUsers,
  listProducts,
  listProjects,
  listProjectMembers,
  listResourceShares,
  listRoles,
  listTasks,
  listTeamMembers,
  listTeams,
  listWebhookEndpoints,
  loadSessionForUser,
  parseEntitlementValue,
  removeMember,
  removeProjectMember,
  removeTeamMember,
  resolveInvitation,
  revokeAgentPermission,
  revokeApiKey,
  revokeInvitation,
  revokeResourceShare,
  updateMemberRole,
  updateNotification,
  updateNotificationPreference,
  updateOrganization,
  updatePlatformUser,
  updateProject,
  updateRole,
  updateTask,
  updateTeam,
} from "@navin_hill/core";
import { eq } from "drizzle-orm";
import { createPgliteDb } from "@navin_hill/db-pglite";
import { users } from "@navin_hill/db";

import type {
  AdminDataView,
  AppBackend,
  BillingView,
  ContentEntryView,
  CreateInvitationResult,
  MeResponse,
  ProjectWorkspace,
  TeamMemberView,
  ToolView,
} from "./backend.ts";

const PLANS: readonly PlanDefinition[] = DEFAULT_PLANS;

/**
 * In-browser backend: PGlite (persisted to IndexedDB via idb://, falling back to memory://)
 * plus the authless local owner. Demonstrates every platform feature without a server.
 */
export async function createBrowserBackend(): Promise<AppBackend> {
  let handle: Awaited<ReturnType<typeof createPgliteDb>>;
  try {
    handle = await createPgliteDb({ dataDir: "idb://navin-example", migrate: true });
  } catch (error) {
    console.warn("[browser-backend] IndexedDB persistence unavailable, using memory://", error);
    handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
  }
  const db = handle.db;
  await ensureLocalOwner(db);
  // Demo-only: the authless local owner is the platform super admin so the admin surface is explorable.
  await db.update(users).set({ role: "super_admin" }).where(eq(users.id, LOCAL_OWNER_ID));
  await handle.sync();

  const contentAdapter = createDbContentAdapter(db, { defaultScope: "global" });
  const registry = createDefaultToolRegistry();
  const ACTIVE_ORG_KEY = "navin-example:active-org";
  let activeOrgId: string | null =
    typeof localStorage !== "undefined" ? localStorage.getItem(ACTIVE_ORG_KEY) : null;

  // The HTTP backend resolves the session and org access on every stateless request. In the
  // single-tab browser backend that would repeat ~8 PGlite queries per read call (a workspace
  // refresh issues 17 calls), so memoize them and clear the cache on every mutation and org switch.
  let sessionCache: Promise<Session> | null = null;
  const accessCache = new Map<string, Promise<Awaited<ReturnType<typeof getOrgAccess>>>>();

  function invalidateAuthCache() {
    sessionCache = null;
    accessCache.clear();
  }

  async function persist() {
    invalidateAuthCache();
    try {
      await handle.sync();
    } catch (error) {
      console.warn("[browser-backend] sync failed", error);
    }
  }

  function rememberOrg(orgId: string | null) {
    activeOrgId = orgId;
    invalidateAuthCache();
    try {
      if (orgId) localStorage.setItem(ACTIVE_ORG_KEY, orgId);
      else localStorage.removeItem(ACTIVE_ORG_KEY);
    } catch {
      // localStorage unavailable; org selection stays in memory.
    }
  }

  async function session(): Promise<Session> {
    if (!sessionCache) {
      const pending = (async () => {
        const current = await loadSessionForUser(db, LOCAL_OWNER_ID, { activeOrgId, authMethod: "none" });
        if (!current) throw new Error("Local session unavailable");
        return current;
      })();
      sessionCache = pending;
      pending.catch(() => {
        if (sessionCache === pending) sessionCache = null;
      });
    }
    return sessionCache;
  }

  async function orgAccess(orgId: string): Promise<Awaited<ReturnType<typeof getOrgAccess>>> {
    let pending = accessCache.get(orgId);
    if (!pending) {
      const request = (async () => {
        const current = await session();
        return getOrgAccess(db, orgId, current.user.id);
      })();
      accessCache.set(orgId, request);
      pending = request;
      request.catch(() => {
        if (accessCache.get(orgId) === request) accessCache.delete(orgId);
      });
    }
    return pending;
  }

  async function guard(orgId: string, permission: string): Promise<Session> {
    const [current, access] = await Promise.all([session(), orgAccess(orgId)]);
    if (!access || !hasPermission(access.permissions, permission)) {
      throw new Error(`Missing permission: ${permission}`);
    }
    return current;
  }

  async function projectGuard(orgId: string, projectId: string, minimum: "viewer" | "editor" | "admin" | "owner") {
    const current = await session();
    const access = await assertProjectAccess(db, { organizationId: orgId, projectId, userId: current.user.id, minimum });
    return { current, access };
  }

  async function billing(orgId: string): Promise<BillingView> {
    return { plans: [...PLANS], context: await getBillingContext(db, orgId, PLANS) };
  }

  function toContentView(entry: {
    id: string;
    collection: string;
    slug: string;
    locale: string;
    status: string;
    data: unknown;
    body: string | null;
    publishedAt: string | null;
    updatedAt: string;
  }): ContentEntryView {
    return {
      id: entry.id,
      collection: entry.collection,
      slug: entry.slug,
      locale: entry.locale,
      status: entry.status,
      data: (entry.data ?? {}) as Record<string, unknown>,
      body: entry.body,
      publishedAt: entry.publishedAt,
      updatedAt: entry.updatedAt,
    };
  }

  const backend: AppBackend = {
    kind: "browser-pglite",
    requiresAuth: false,

    async getMe(): Promise<MeResponse> {
      const current = await session();
      return { session: current, organizations: await listOrganizationsForUser(db, current.user.id) };
    },
    async signIn() {
      throw new Error("Sign-in is not used in browser mode");
    },
    async signUp() {
      throw new Error("Sign-up is not used in browser mode");
    },
    async signOut() {},

    async createOrg(input): Promise<OrganizationSummary> {
      const current = await session();
      const org = await createOrganization(db, { name: input.name, ownerId: current.user.id });
      await persist();
      return org;
    },
    async activateOrg(orgId) {
      const current = await session();
      const access = await getOrgAccess(db, orgId, current.user.id);
      if (!access) throw new Error("You are not a member of this organization");
      rememberOrg(orgId);
    },
    async updateOrg(orgId, input) {
      const current = await guard(orgId, "organization:update");
      const organization = await updateOrganization(db, { organizationId: orgId, ...input, actorUserId: current.user.id });
      await persist();
      return organization;
    },
    async leaveOrg(orgId) {
      const current = await session();
      await leaveOrganization(db, { organizationId: orgId, userId: current.user.id });
      if (activeOrgId === orgId) rememberOrg(null);
      await persist();
    },
    async deleteOrg(orgId) {
      const current = await guard(orgId, "organization:delete");
      await deleteOrganization(db, { organizationId: orgId, actorUserId: current.user.id });
      if (activeOrgId === orgId) rememberOrg(null);
      await persist();
    },

    async listMembers(orgId): Promise<MemberSummary[]> {
      await guard(orgId, "member:read");
      return listMembers(db, orgId);
    },
    async listInvitations(orgId) {
      await guard(orgId, "invitation:read");
      return listInvitations(db, orgId);
    },
    async createInvitation(orgId, input): Promise<CreateInvitationResult> {
      const current = await guard(orgId, "invitation:create");
      const result = await createInvitation(db, {
        organizationId: orgId,
        email: input.email,
        role: input.role,
        inviterId: current.user.id,
        teamId: input.teamId ?? null,
      });
      await persist();
      return { ...result, acceptPath: `/accept-invite?token=${encodeURIComponent(result.token)}` };
    },
    async revokeInvitation(orgId, invitationId) {
      const current = await guard(orgId, "invitation:cancel");
      await revokeInvitation(db, { organizationId: orgId, invitationId, actorUserId: current.user.id });
      await persist();
    },
    async updateMemberRole(orgId, memberId, role) {
      const current = await guard(orgId, "member:update");
      const updated = await updateMemberRole(db, { organizationId: orgId, memberId, role, actorUserId: current.user.id });
      await persist();
      return updated;
    },
    async removeMember(orgId, memberId) {
      const current = await guard(orgId, "member:delete");
      await removeMember(db, { organizationId: orgId, memberId, actorUserId: current.user.id });
      await persist();
    },
    async getInvite(token): Promise<InvitationPreview> {
      const current = await session();
      const preview = await resolveInvitation(db, token, { email: current.user.email });
      if (!preview) throw new Error("Invitation not found");
      return preview;
    },
    async acceptInvite(token) {
      const current = await session();
      const accepted = await acceptInvitation(db, { token, userId: current.user.id, userEmail: current.user.email });
      await persist();
      return accepted;
    },

    async listTeams(orgId): Promise<TeamSummary[]> {
      await guard(orgId, "team:read");
      return listTeams(db, orgId);
    },
    async createTeam(orgId, name) {
      const current = await guard(orgId, "team:create");
      const team = await createTeam(db, { organizationId: orgId, name, actorUserId: current.user.id });
      await persist();
      return team;
    },
    async updateTeam(orgId, teamId, name) {
      const current = await guard(orgId, "team:update");
      const team = await updateTeam(db, { organizationId: orgId, teamId, name, actorUserId: current.user.id });
      await persist();
      return team;
    },
    async deleteTeam(orgId, teamId) {
      const current = await guard(orgId, "team:delete");
      await deleteTeam(db, { organizationId: orgId, teamId, actorUserId: current.user.id });
      await persist();
    },
    async listTeamMembers(orgId, teamId): Promise<TeamMemberView[]> {
      await guard(orgId, "team:read");
      return listTeamMembers(db, orgId, teamId);
    },
    async addTeamMember(orgId, teamId, userId) {
      const current = await guard(orgId, "team:update");
      await addTeamMember(db, { organizationId: orgId, teamId, userId, actorUserId: current.user.id });
      await persist();
    },
    async removeTeamMember(orgId, teamId, userId) {
      const current = await guard(orgId, "team:update");
      await removeTeamMember(db, { organizationId: orgId, teamId, userId, actorUserId: current.user.id });
      await persist();
    },

    async listRoles(orgId): Promise<RoleSummary[]> {
      await guard(orgId, "ac:read");
      return listRoles(db, orgId);
    },
    async createRole(orgId, input) {
      const current = await guard(orgId, "ac:create");
      const role = await createRole(db, { organizationId: orgId, name: input.name, permissions: input.permissions, actorUserId: current.user.id });
      await persist();
      return role;
    },
    async updateRole(orgId, name, permissions) {
      const current = await guard(orgId, "ac:update");
      const role = await updateRole(db, { organizationId: orgId, name, permissions, actorUserId: current.user.id });
      await persist();
      return role;
    },
    async deleteRole(orgId, name) {
      const current = await guard(orgId, "ac:delete");
      await deleteRole(db, { organizationId: orgId, name, actorUserId: current.user.id });
      await persist();
    },

    async listProjects(orgId): Promise<ProjectSummary[]> {
      await guard(orgId, "project:read");
      return listProjects(db, orgId);
    },
    async createProject(orgId, input): Promise<ProjectSummary> {
      const current = await guard(orgId, "project:create");
      const project = await createProject(db, {
        organizationId: orgId,
        name: input.name,
        description: input.description ?? null,
        createdBy: current.user.id,
      });
      await persist();
      return project;
    },
    async getProjectWorkspace(orgId, projectId): Promise<ProjectWorkspace> {
      const { current, access } = await projectGuard(orgId, projectId, "viewer");
      const [members, tasks, shares] = await Promise.all([
        listProjectMembers(db, orgId, projectId),
        listTasks(db, orgId, projectId),
        access.canShare ? listResourceShares(db, orgId, "project", projectId) : Promise.resolve([]),
      ]);
      void current;
      return {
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
        members,
        tasks,
        shares,
      };
    },
    async updateProject(orgId, projectId, patch) {
      const { current } = await projectGuard(orgId, projectId, "editor");
      const project = await updateProject(db, { organizationId: orgId, projectId, ...patch, actorUserId: current.user.id });
      await persist();
      return project;
    },
    async deleteProject(orgId, projectId) {
      const { current } = await projectGuard(orgId, projectId, "owner");
      await deleteProject(db, { organizationId: orgId, projectId, actorUserId: current.user.id });
      await persist();
    },
    async addProjectMember(orgId, projectId, userId, role) {
      const { current } = await projectGuard(orgId, projectId, "admin");
      await addProjectMember(db, { organizationId: orgId, projectId, userId, role, actorUserId: current.user.id });
      await persist();
    },
    async removeProjectMember(orgId, projectId, userId) {
      const { current } = await projectGuard(orgId, projectId, "admin");
      await removeProjectMember(db, { organizationId: orgId, projectId, userId, actorUserId: current.user.id });
      await persist();
    },
    async shareProject(orgId, projectId, input) {
      const { current } = await projectGuard(orgId, projectId, "admin");
      await grantResourceShare(db, {
        organizationId: orgId,
        resourceType: "project",
        resourceId: projectId,
        subjectType: input.subjectType,
        subjectId: input.subjectType === "org" ? orgId : input.subjectId,
        level: input.level,
        actorUserId: current.user.id,
      });
      await persist();
    },
    async revokeProjectShare(orgId, projectId, shareId) {
      const { current } = await projectGuard(orgId, projectId, "admin");
      await revokeResourceShare(db, { organizationId: orgId, shareId, actorUserId: current.user.id });
      await persist();
    },
    async createTask(orgId, projectId, input) {
      const { current } = await projectGuard(orgId, projectId, "editor");
      const task = await createTask(db, {
        organizationId: orgId,
        projectId,
        title: input.title,
        status: input.status,
        assigneeUserId: input.assigneeUserId ?? null,
        labels: input.labels ?? [],
        createdBy: current.user.id,
      });
      await persist();
      return task;
    },
    async updateTask(orgId, projectId, taskId, patch) {
      const { current } = await projectGuard(orgId, projectId, "editor");
      const task = await updateTask(db, { organizationId: orgId, projectId, taskId, ...patch, actorUserId: current.user.id });
      await persist();
      return task;
    },
    async deleteTask(orgId, projectId, taskId) {
      const { current } = await projectGuard(orgId, projectId, "editor");
      await deleteTask(db, { organizationId: orgId, projectId, taskId, actorUserId: current.user.id });
      await persist();
    },

    async listNotifications(orgId): Promise<NotificationSummary[]> {
      const current = await guard(orgId, "notification:read");
      return listNotifications(db, orgId, current.user.id);
    },
    async createNotification(orgId, input) {
      await guard(orgId, "notification:manage");
      const notification = await createNotification(db, {
        organizationId: orgId,
        userId: input.userId,
        title: input.title,
        body: input.body ?? null,
        category: input.category ?? "general",
        actionUrl: input.actionUrl ?? null,
      });
      await persist();
      return notification;
    },
    async updateNotification(orgId, notificationId, patch) {
      const current = await guard(orgId, "notification:read");
      const notification = await updateNotification(db, { organizationId: orgId, userId: current.user.id, notificationId, ...patch });
      await persist();
      return notification;
    },
    async listNotificationPreferences(orgId): Promise<NotificationPreferenceSummary[]> {
      const current = await guard(orgId, "notification:read");
      return listNotificationPreferences(db, orgId, current.user.id, ["general", "billing", "security", "alert"]);
    },
    async updateNotificationPreference(orgId, input) {
      const current = await guard(orgId, "notification:read");
      const preference = await updateNotificationPreference(db, { organizationId: orgId, userId: current.user.id, ...input });
      await persist();
      return preference;
    },
    async listWebhooks(orgId) {
      await guard(orgId, "webhook:read");
      return listWebhookEndpoints(db, orgId);
    },
    async createWebhook(orgId, input) {
      const current = await guard(orgId, "webhook:manage");
      const webhook = await createWebhookEndpoint(db, {
        organizationId: orgId,
        url: input.url,
        events: input.events,
        actorUserId: current.user.id,
      });
      await persist();
      return { webhook, secret: webhook.secret };
    },
    async deleteWebhook(orgId, webhookId) {
      const current = await guard(orgId, "webhook:manage");
      await deleteWebhookEndpoint(db, { organizationId: orgId, endpointId: webhookId, actorUserId: current.user.id });
      await persist();
    },

    async getBilling(orgId): Promise<BillingView> {
      await guard(orgId, "billing:read");
      return billing(orgId);
    },
    async selectPlan(orgId, planId) {
      const current = await guard(orgId, "billing:manage");
      const plan = PLANS.find((item) => item.id === planId);
      if (!plan) throw new Error(`Unknown plan "${planId}"`);
      const seats = parseEntitlementValue(String(plan.features.seats ?? 1));
      await applySubscriptionSnapshot(
        db,
        {
          provider: "manual",
          customerId: `manual_${orgId}`,
          subscriptionId: `manual_${orgId}`,
          priceId: plan.priceIds?.month ?? plan.id,
          planId: plan.id,
          status: plan.id === "free" ? "canceled" : "active",
          seats: typeof seats === "number" ? seats : 1,
          currentPeriodEnd: null,
          cancelAtPeriodEnd: false,
          organizationId: orgId,
        },
        { plans: PLANS },
      );
      // applySubscriptionSnapshot records the audit event as system; also record the actor for local demos.
      void current;
      await persist();
      return billing(orgId);
    },
    async listAudit(orgId, limit = 100): Promise<AuditEventSummary[]> {
      await guard(orgId, "audit:read");
      return listAuditEvents(db, orgId, limit);
    },

    async listAgents(orgId): Promise<AgentSummary[]> {
      await guard(orgId, "agent:read");
      return listAgents(db, orgId);
    },
    async createAgent(orgId, input) {
      const current = await guard(orgId, "agent:manage");
      const agent = await createAgent(db, {
        organizationId: orgId,
        name: input.name,
        description: input.description ?? null,
        runtime: input.runtime ?? "api",
        actorUserId: current.user.id,
      });
      await persist();
      return agent;
    },
    async deleteAgent(orgId, agentId) {
      const current = await guard(orgId, "agent:manage");
      await deleteAgent(db, { organizationId: orgId, agentId, actorUserId: current.user.id });
      await persist();
    },
    async listAgentGrants(orgId, agentId): Promise<AgentGrantSummary[]> {
      await guard(orgId, "agent:read");
      return listAgentGrants(db, orgId, agentId);
    },
    async grantAgentPermission(orgId, agentId, permission) {
      const current = await guard(orgId, "agent:manage");
      await grantAgentPermission(db, { organizationId: orgId, agentId, permission, actorUserId: current.user.id });
      await persist();
    },
    async revokeAgentPermission(orgId, agentId, permission) {
      const current = await guard(orgId, "agent:manage");
      await revokeAgentPermission(db, { organizationId: orgId, agentId, permission, actorUserId: current.user.id });
      await persist();
    },
    async listApprovals(orgId): Promise<ApprovalRequestSummary[]> {
      await guard(orgId, "agent:read");
      return listApprovals(db, orgId);
    },
    async decideApproval(orgId, approvalId, decision) {
      const current = await guard(orgId, "agent:approve");
      // Approvals execute headless=false? The decision itself executes as requester with stored scopes.
      const approval = await decideApprovalCore(db, registry, {
        organizationId: orgId,
        approvalId,
        decision,
        actorUserId: current.user.id,
      });
      await persist();
      return approval;
    },
    async listTools(): Promise<ToolView[]> {
      await session();
      return registry.list({ agentToolOnly: true }).map((tool) => ({
        name: tool.name,
        description: tool.description,
        permission: tool.permission,
        risk: tool.risk,
        requiresApproval: tool.requiresApproval,
        scopes: tool.scopes,
      }));
    },
    async callTool(orgId, input) {
      const current = await guard(orgId, "agent:read");
      const ctx = await buildToolExecutionContext(db, {
        organizationId: orgId,
        userId: current.user.id,
        agentId: input.agentId ?? null,
      });
      if (!ctx) throw new Error("No effective permissions for this tool call");
      const receipt = await executeToolCall(db, registry, ctx, {
        tool: input.tool,
        input: input.input,
        headless: input.headless ?? false,
      });
      await persist();
      return receipt;
    },
    async listApiKeys(orgId): Promise<ApiKeySummary[]> {
      await guard(orgId, "apiKey:read");
      return listApiKeys(db, orgId);
    },
    async createApiKey(orgId, input) {
      const current = await guard(orgId, "apiKey:create");
      const result = await createApiKey(db, {
        organizationId: orgId,
        name: input.name,
        scopes: input.scopes,
        agentId: input.agentId ?? null,
        createdBy: current.user.id,
      });
      await persist();
      return result;
    },
    async revokeApiKey(orgId, apiKeyId) {
      const current = await guard(orgId, "apiKey:delete");
      await revokeApiKey(db, { organizationId: orgId, apiKeyId, actorUserId: current.user.id });
      await persist();
    },

    async listContent(orgId, collection): Promise<ContentEntryView[]> {
      await guard(orgId, "content:read");
      if (!collection) return [];
      const scope = `org:${orgId}`;
      const [drafts, published] = await Promise.all([
        contentAdapter.list({ collection, status: "draft", scope }),
        contentAdapter.list({ collection, status: "published", scope }),
      ]);
      return [...drafts, ...published].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)).map(toContentView);
    },
    async upsertContent(orgId, input) {
      await guard(orgId, "content:create");
      const entry = await contentAdapter.put!({
        collection: input.collection,
        slug: input.slug,
        locale: "en",
        status: input.status,
        data: input.data,
        body: input.body ?? null,
        publishedAt: input.status === "published" ? new Date().toISOString() : null,
        scope: `org:${orgId}`,
      });
      await persist();
      return toContentView(entry);
    },
    async deleteContent(orgId, collection, slug) {
      await guard(orgId, "content:delete");
      await contentAdapter.remove!(collection, slug, { scope: `org:${orgId}` });
      await persist();
    },

    async listStoreProducts(orgId): Promise<ProductSummary[]> {
      await guard(orgId, "commerce:read");
      return listProducts(db, orgId, { includeDrafts: true });
    },
    async createStoreProduct(orgId, input) {
      const current = await guard(orgId, "commerce:manage");
      const product = await createProduct(db, {
        organizationId: orgId,
        name: input.name,
        description: input.description ?? null,
        prices: input.prices,
        actorUserId: current.user.id,
      });
      await persist();
      return product;
    },
    async deleteStoreProduct(orgId, productId) {
      const current = await guard(orgId, "commerce:manage");
      await deleteProduct(db, { organizationId: orgId, productId, actorUserId: current.user.id });
      await persist();
    },
    async listOrders(orgId): Promise<OrderSummary[]> {
      await guard(orgId, "commerce:read");
      return listOrders(db, orgId);
    },

    async getAdminData(): Promise<AdminDataView | null> {
      const current = await session();
      if (!isPlatformAdmin(current)) return null;
      return {
        stats: await getPlatformStats(db),
        users: await listPlatformUsers(db),
        organizations: await listPlatformOrganizations(db),
      };
    },
    async updateAdminUser(userId, patch) {
      const current = await session();
      if (!isPlatformAdmin(current)) throw new Error("Platform admin access required");
      const user = await updatePlatformUser(db, {
        userId,
        platformRole: patch.platformRole,
        banned: patch.banned,
        banReason: patch.banReason,
        actorUserId: current.user.id,
      });
      await persist();
      return user;
    },
  };
  return backend;
}
