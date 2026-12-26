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
  ProductSummary,
  ProjectMemberSummary,
  ProjectSummary,
  ResourceShareSummary,
  RoleSummary,
  Session,
  TaskStatus,
  TaskSummary,
  TeamSummary,
  ToolCallReceipt,
} from "@navin_hill/contracts";

import type {
  AdminDataView,
  AppBackend,
  BillingView,
  ContentEntryView,
  CreateInvitationResult,
  MeResponse,
  ProjectAccessView,
  ProjectWorkspace,
  TeamMemberView,
  ToolView,
} from "./backend.ts";

/** Talks to the Hono API (local Node server or Cloudflare Worker). Same-origin cookies. */
export function createHttpBackend(): AppBackend {
  const ACTIVE_ORG_KEY = "navin-example:active-org";
  let activeOrgId: string | null =
    typeof localStorage !== "undefined" ? localStorage.getItem(ACTIVE_ORG_KEY) : null;

  function rememberOrg(orgId: string | null) {
    activeOrgId = orgId;
    try {
      if (orgId) localStorage.setItem(ACTIVE_ORG_KEY, orgId);
      else localStorage.removeItem(ACTIVE_ORG_KEY);
    } catch {
      // localStorage unavailable; org selection stays in memory.
    }
  }

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    if (init.body !== undefined && !headers.has("content-type")) {
      headers.set("content-type", "application/json");
    }
    if (activeOrgId) headers.set("x-active-org-id", activeOrgId);
    const response = await fetch(path, { ...init, headers, credentials: "include" });
    if (!response.ok) {
      let message = `${response.status} ${response.statusText}`;
      try {
        const body = (await response.json()) as { detail?: string; message?: string };
        message = body.detail ?? body.message ?? message;
      } catch {
        // Non-JSON error body; keep the status text.
      }
      const error = new Error(message) as Error & { status?: number };
      error.status = response.status;
      throw error;
    }
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  function json(method: string, body?: unknown): RequestInit {
    return { method, body: body === undefined ? undefined : JSON.stringify(body) };
  }

  async function fetchBilling(orgId: string): Promise<BillingView> {
    return request<BillingView>(`/api/orgs/${orgId}/billing`);
  }

  return {
    kind: "http",
    requiresAuth: true,

    async getMe() {
      try {
        const me = await request<MeResponse>("/api/me");
        rememberOrg(me.session.orgId ?? me.organizations[0]?.id ?? null);
        return me;
      } catch (error) {
        if ((error as { status?: number }).status === 401) return null;
        throw error;
      }
    },
    async signIn(input) {
      await request("/api/auth/sign-in/email", json("POST", input));
      rememberOrg(null);
    },
    async signUp(input) {
      await request("/api/auth/sign-up/email", json("POST", input));
      rememberOrg(null);
    },
    async signOut() {
      try {
        await request("/api/auth/sign-out", json("POST", {}));
      } catch {
        // Session may already be gone.
      }
      rememberOrg(null);
    },

    async createOrg(input) {
      const result = await request<{ organization: OrganizationSummary }>("/api/orgs", json("POST", input));
      return result.organization;
    },
    async activateOrg(orgId) {
      await request(`/api/orgs/${orgId}/activate`, json("POST"));
      rememberOrg(orgId);
    },
    async updateOrg(orgId, input) {
      return (await request<{ organization: OrganizationSummary }>(`/api/orgs/${orgId}`, json("PATCH", input))).organization;
    },
    async leaveOrg(orgId) {
      await request(`/api/orgs/${orgId}/leave`, json("POST"));
      if (activeOrgId === orgId) rememberOrg(null);
    },
    async deleteOrg(orgId) {
      await request(`/api/orgs/${orgId}`, json("DELETE"));
      if (activeOrgId === orgId) rememberOrg(null);
    },

    async listMembers(orgId) {
      return (await request<{ members: MemberSummary[] }>(`/api/orgs/${orgId}/members`)).members;
    },
    async listInvitations(orgId) {
      return (await request<{ invitations: InvitationSummary[] }>(`/api/orgs/${orgId}/invitations`)).invitations;
    },
    async createInvitation(orgId, input) {
      return request<CreateInvitationResult>(`/api/orgs/${orgId}/invitations`, json("POST", input));
    },
    async revokeInvitation(orgId, invitationId) {
      await request(`/api/orgs/${orgId}/invitations/${invitationId}`, json("DELETE"));
    },
    async updateMemberRole(orgId, memberId, role) {
      return (await request<{ member: MemberSummary }>(`/api/orgs/${orgId}/members/${memberId}`, json("PATCH", { role }))).member;
    },
    async removeMember(orgId, memberId) {
      await request(`/api/orgs/${orgId}/members/${memberId}`, json("DELETE"));
    },
    async getInvite(token) {
      return (await request<{ invitation: InvitationPreview }>(`/api/invites/${encodeURIComponent(token)}`)).invitation;
    },
    async acceptInvite(token) {
      return request<{ organization: OrganizationSummary; memberRole: string }>("/api/invites/accept", json("POST", { token }));
    },

    async listTeams(orgId) {
      return (await request<{ teams: TeamSummary[] }>(`/api/orgs/${orgId}/teams`)).teams;
    },
    async createTeam(orgId, name) {
      return (await request<{ team: TeamSummary }>(`/api/orgs/${orgId}/teams`, json("POST", { name }))).team;
    },
    async updateTeam(orgId, teamId, name) {
      return (await request<{ team: TeamSummary }>(`/api/orgs/${orgId}/teams/${teamId}`, json("PATCH", { name }))).team;
    },
    async deleteTeam(orgId, teamId) {
      await request(`/api/orgs/${orgId}/teams/${teamId}`, json("DELETE"));
    },
    async listTeamMembers(orgId, teamId) {
      return (await request<{ members: TeamMemberView[] }>(`/api/orgs/${orgId}/teams/${teamId}/members`)).members;
    },
    async addTeamMember(orgId, teamId, userId) {
      await request(`/api/orgs/${orgId}/teams/${teamId}/members`, json("POST", { userId }));
    },
    async removeTeamMember(orgId, teamId, userId) {
      await request(`/api/orgs/${orgId}/teams/${teamId}/members/${userId}`, json("DELETE"));
    },

    async listRoles(orgId) {
      return (await request<{ roles: RoleSummary[] }>(`/api/orgs/${orgId}/roles`)).roles;
    },
    async createRole(orgId, input) {
      return (await request<{ role: RoleSummary }>(`/api/orgs/${orgId}/roles`, json("POST", input))).role;
    },
    async updateRole(orgId, name, permissions) {
      return (await request<{ role: RoleSummary }>(`/api/orgs/${orgId}/roles/${encodeURIComponent(name)}`, json("PATCH", { permissions }))).role;
    },
    async deleteRole(orgId, name) {
      await request(`/api/orgs/${orgId}/roles/${encodeURIComponent(name)}`, json("DELETE"));
    },

    async listProjects(orgId) {
      return (await request<{ projects: ProjectSummary[] }>(`/api/orgs/${orgId}/projects`)).projects;
    },
    async createProject(orgId, input) {
      return (await request<{ project: ProjectSummary }>(`/api/orgs/${orgId}/projects`, json("POST", input))).project;
    },
    async getProjectWorkspace(orgId, projectId): Promise<ProjectWorkspace> {
      const base = `/api/orgs/${orgId}/projects/${projectId}`;
      const [{ project, access }, members, tasks, shares] = await Promise.all([
        request<{ project: ProjectSummary; access: ProjectAccessView }>(base),
        request<{ members: ProjectMemberSummary[] }>(`${base}/members`),
        request<{ tasks: TaskSummary[] }>(`${base}/tasks`),
        access_allowed(orgId, projectId) ? request<{ shares: ResourceShareSummary[] }>(`${base}/shares`).catch(() => ({ shares: [] })) : Promise.resolve({ shares: [] }),
      ]);
      return { project, access, members: members.members, tasks: tasks.tasks, shares: shares.shares };
    },
    async updateProject(orgId, projectId, patch) {
      return (await request<{ project: ProjectSummary }>(`/api/orgs/${orgId}/projects/${projectId}`, json("PATCH", patch))).project;
    },
    async deleteProject(orgId, projectId) {
      await request(`/api/orgs/${orgId}/projects/${projectId}`, json("DELETE"));
    },
    async addProjectMember(orgId, projectId, userId, role) {
      await request(`/api/orgs/${orgId}/projects/${projectId}/members`, json("POST", { userId, role }));
    },
    async removeProjectMember(orgId, projectId, userId) {
      await request(`/api/orgs/${orgId}/projects/${projectId}/members/${userId}`, json("DELETE"));
    },
    async shareProject(orgId, projectId, input) {
      await request(
        `/api/orgs/${orgId}/projects/${projectId}/shares`,
        json("POST", { resourceType: "project", resourceId: projectId, ...input }),
      );
    },
    async revokeProjectShare(orgId, projectId, shareId) {
      await request(`/api/orgs/${orgId}/projects/${projectId}/shares/${shareId}`, json("DELETE"));
    },
    async createTask(orgId, projectId, input) {
      return (await request<{ task: TaskSummary }>(`/api/orgs/${orgId}/projects/${projectId}/tasks`, json("POST", input))).task;
    },
    async updateTask(orgId, projectId, taskId, patch) {
      return (await request<{ task: TaskSummary }>(`/api/orgs/${orgId}/projects/${projectId}/tasks/${taskId}`, json("PATCH", patch))).task;
    },
    async deleteTask(orgId, projectId, taskId) {
      await request(`/api/orgs/${orgId}/projects/${projectId}/tasks/${taskId}`, json("DELETE"));
    },

    async listNotifications(orgId) {
      return (await request<{ notifications: NotificationSummary[] }>(`/api/orgs/${orgId}/notifications`)).notifications;
    },
    async createNotification(orgId, input) {
      return (await request<{ notification: NotificationSummary }>(`/api/orgs/${orgId}/notifications`, json("POST", input))).notification;
    },
    async updateNotification(orgId, notificationId, patch) {
      return (await request<{ notification: NotificationSummary }>(`/api/orgs/${orgId}/notifications/${notificationId}`, json("PATCH", patch))).notification;
    },
    async listNotificationPreferences(orgId) {
      return (await request<{ preferences: NotificationPreferenceSummary[] }>(`/api/orgs/${orgId}/notification-preferences`)).preferences;
    },
    async updateNotificationPreference(orgId, input) {
      return (await request<{ preference: NotificationPreferenceSummary }>(`/api/orgs/${orgId}/notification-preferences`, json("PUT", input))).preference;
    },
    async listWebhooks(orgId) {
      return (await request<{ webhooks: import("@navin_hill/core").WebhookEndpointSummary[] }>(`/api/orgs/${orgId}/webhooks`)).webhooks;
    },
    async createWebhook(orgId, input) {
      const result = await request<{ webhook: import("@navin_hill/core").WebhookEndpointSummary & { secret?: string } }>(`/api/orgs/${orgId}/webhooks`, json("POST", input));
      return { webhook: result.webhook, secret: result.webhook.secret ?? null };
    },
    async deleteWebhook(orgId, webhookId) {
      await request(`/api/orgs/${orgId}/webhooks/${webhookId}`, json("DELETE"));
    },

    async getBilling(orgId) {
      return fetchBilling(orgId);
    },
    async selectPlan(orgId, planId) {
      await request(`/api/orgs/${orgId}/billing/subscription`, json("POST", { planId, status: planId === "free" ? "canceled" : "active" }));
      return fetchBilling(orgId);
    },
    async listAudit(orgId, limit = 100) {
      return (await request<{ events: AuditEventSummary[] }>(`/api/orgs/${orgId}/audit?limit=${limit}`)).events;
    },

    async listAgents(orgId) {
      return (await request<{ agents: AgentSummary[] }>(`/api/orgs/${orgId}/agents`)).agents;
    },
    async createAgent(orgId, input) {
      return (await request<{ agent: AgentSummary }>(`/api/orgs/${orgId}/agents`, json("POST", input))).agent;
    },
    async deleteAgent(orgId, agentId) {
      await request(`/api/orgs/${orgId}/agents/${agentId}`, json("DELETE"));
    },
    async listAgentGrants(orgId, agentId) {
      return (await request<{ grants: AgentGrantSummary[] }>(`/api/orgs/${orgId}/agents/${agentId}/grants`)).grants;
    },
    async grantAgentPermission(orgId, agentId, permission) {
      await request(`/api/orgs/${orgId}/agents/${agentId}/grants`, json("POST", { permission }));
    },
    async revokeAgentPermission(orgId, agentId, permission) {
      await request(`/api/orgs/${orgId}/agents/${agentId}/grants/${encodeURIComponent(permission)}`, json("DELETE"));
    },
    async listApprovals(orgId) {
      return (await request<{ approvals: ApprovalRequestSummary[] }>(`/api/orgs/${orgId}/approvals`)).approvals;
    },
    async decideApproval(orgId, approvalId, decision) {
      return (await request<{ approval: ApprovalRequestSummary }>(`/api/orgs/${orgId}/approvals/${approvalId}/decide`, json("POST", { decision }))).approval;
    },
    async listTools(): Promise<ToolView[]> {
      return (await request<{ tools: ToolView[] }>("/api/tools")).tools;
    },
    async callTool(orgId, input) {
      return (await request<{ receipt: ToolCallReceipt }>(`/api/orgs/${orgId}/tools/call`, json("POST", input))).receipt;
    },
    async listApiKeys(orgId) {
      return (await request<{ apiKeys: ApiKeySummary[] }>(`/api/orgs/${orgId}/api-keys`)).apiKeys;
    },
    async createApiKey(orgId, input) {
      return request<{ apiKey: ApiKeySummary; secret: string }>(`/api/orgs/${orgId}/api-keys`, json("POST", input));
    },
    async revokeApiKey(orgId, apiKeyId) {
      await request(`/api/orgs/${orgId}/api-keys/${apiKeyId}`, json("DELETE"));
    },

    async listContent(orgId, collection) {
      if (!collection) return [];
      return (await request<{ entries: ContentEntryView[] }>(`/api/orgs/${orgId}/content?collection=${encodeURIComponent(collection)}`)).entries;
    },
    async upsertContent(orgId, input) {
      return (await request<{ entry: ContentEntryView }>(`/api/orgs/${orgId}/content`, json("POST", input))).entry;
    },
    async deleteContent(orgId, collection, slug) {
      await request(`/api/orgs/${orgId}/content/${encodeURIComponent(collection)}/${encodeURIComponent(slug)}`, json("DELETE"));
    },

    async listStoreProducts(orgId) {
      return (await request<{ products: ProductSummary[] }>(`/api/orgs/${orgId}/commerce/products`)).products;
    },
    async createStoreProduct(orgId, input) {
      return (await request<{ product: ProductSummary }>(`/api/orgs/${orgId}/commerce/products`, json("POST", input))).product;
    },
    async deleteStoreProduct(orgId, productId) {
      await request(`/api/orgs/${orgId}/commerce/products/${productId}`, json("DELETE"));
    },
    async listOrders(orgId) {
      return (await request<{ orders: OrderSummary[] }>(`/api/orgs/${orgId}/commerce/orders`)).orders;
    },

    async getAdminData(): Promise<AdminDataView | null> {
      try {
        const [stats, users, organizations] = await Promise.all([
          request<{ stats: AdminDataView["stats"] }>("/api/admin/stats"),
          request<{ users: AdminDataView["users"] }>("/api/admin/users"),
          request<{ organizations: AdminDataView["organizations"] }>("/api/admin/organizations"),
        ]);
        return { stats: stats.stats, users: users.users, organizations: organizations.organizations };
      } catch (error) {
        if ((error as { status?: number }).status === 403 || (error as { status?: number }).status === 401) return null;
        throw error;
      }
    },
    async updateAdminUser(userId, patch) {
      return (await request<{ user: AdminDataView["users"][number] }>(`/api/admin/users/${userId}`, json("PATCH", patch))).user;
    },
  };

  // Share endpoint requires project admin; avoid a noisy 403 by checking access first is done by caller
  // (we optimistically try shares and swallow errors inside getProjectWorkspace).
  function access_allowed(_orgId: string, _projectId: string): boolean {
    return true;
  }
}
