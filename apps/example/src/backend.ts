import type {
  AgentGrantSummary,
  AgentSummary,
  ApiKeySummary,
  ApprovalPolicy,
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
import type { BillingContext, PlatformOrganizationSummary, PlatformUserSummary, WebhookEndpointSummary } from "@navin_hill/core";

export interface MeResponse {
  session: Session;
  organizations: OrganizationSummary[];
}

export interface CreateInvitationResult {
  invitation: InvitationSummary;
  token: string;
  acceptPath: string;
}

export interface TeamMemberView {
  id: string;
  teamId: string;
  userId: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface ProjectAccessView {
  level: "viewer" | "editor" | "admin" | "owner";
  canRead: boolean;
  canEdit: boolean;
  canShare: boolean;
  canDelete: boolean;
  projectRole: string | null;
  shareLevel: ShareLevel | null;
}

export interface ProjectWorkspace {
  project: ProjectSummary;
  access: ProjectAccessView;
  members: ProjectMemberSummary[];
  tasks: TaskSummary[];
  shares: ResourceShareSummary[];
}

export interface BillingView {
  plans: PlanDefinition[];
  context: BillingContext;
}

export interface ToolView {
  name: string;
  description: string;
  permission: string;
  risk: string;
  requiresApproval: boolean;
  scopes: string[];
}

export interface ContentEntryView {
  id: string;
  collection: string;
  slug: string;
  locale: string;
  status: string;
  data: Record<string, unknown>;
  body: string | null;
  publishedAt: string | null;
  updatedAt: string;
}

export interface AdminDataView {
  stats: { users: number; organizations: number; projects: number; bannedUsers: number };
  users: PlatformUserSummary[];
  organizations: PlatformOrganizationSummary[];
}

/**
 * The browser app talks to this interface only. Implementations:
 *  - in-browser backend (PGlite + authless local owner),
 *  - HTTP backend (Hono API on Node or Cloudflare Workers).
 */
export interface AppBackend {
  readonly kind: string;
  readonly requiresAuth: boolean;
  getMe(): Promise<MeResponse | null>;
  signIn(input: { email: string; password: string }): Promise<void>;
  signUp(input: { name: string; email: string; password: string }): Promise<void>;
  signOut(): Promise<void>;

  createOrg(input: { name: string }): Promise<OrganizationSummary>;
  activateOrg(orgId: string): Promise<void>;
  updateOrg(orgId: string, input: { name?: string; slug?: string }): Promise<OrganizationSummary>;
  leaveOrg(orgId: string): Promise<void>;
  deleteOrg(orgId: string): Promise<void>;

  listMembers(orgId: string): Promise<MemberSummary[]>;
  listInvitations(orgId: string): Promise<InvitationSummary[]>;
  createInvitation(orgId: string, input: { email: string; role: string; teamId?: string }): Promise<CreateInvitationResult>;
  revokeInvitation(orgId: string, invitationId: string): Promise<void>;
  updateMemberRole(orgId: string, memberId: string, role: string): Promise<MemberSummary>;
  removeMember(orgId: string, memberId: string): Promise<void>;
  getInvite(token: string): Promise<InvitationPreview>;
  acceptInvite(token: string): Promise<{ organization: OrganizationSummary; memberRole: string }>;

  listTeams(orgId: string): Promise<TeamSummary[]>;
  createTeam(orgId: string, name: string): Promise<TeamSummary>;
  updateTeam(orgId: string, teamId: string, name: string): Promise<TeamSummary>;
  deleteTeam(orgId: string, teamId: string): Promise<void>;
  listTeamMembers(orgId: string, teamId: string): Promise<TeamMemberView[]>;
  addTeamMember(orgId: string, teamId: string, userId: string): Promise<void>;
  removeTeamMember(orgId: string, teamId: string, userId: string): Promise<void>;

  listRoles(orgId: string): Promise<RoleSummary[]>;
  createRole(orgId: string, input: { name: string; permissions: string[] }): Promise<RoleSummary>;
  updateRole(orgId: string, name: string, permissions: string[]): Promise<RoleSummary>;
  deleteRole(orgId: string, name: string): Promise<void>;

  listProjects(orgId: string): Promise<ProjectSummary[]>;
  createProject(orgId: string, input: { name: string; description?: string }): Promise<ProjectSummary>;
  getProjectWorkspace(orgId: string, projectId: string): Promise<ProjectWorkspace>;
  updateProject(orgId: string, projectId: string, patch: { name?: string; description?: string | null; status?: "active" | "archived" }): Promise<ProjectSummary>;
  deleteProject(orgId: string, projectId: string): Promise<void>;
  addProjectMember(orgId: string, projectId: string, userId: string, role: "viewer" | "editor" | "owner"): Promise<void>;
  removeProjectMember(orgId: string, projectId: string, userId: string): Promise<void>;
  shareProject(orgId: string, projectId: string, input: { subjectType: ShareSubjectType; subjectId: string; level: ShareLevel }): Promise<void>;
  revokeProjectShare(orgId: string, projectId: string, shareId: string): Promise<void>;
  createTask(orgId: string, projectId: string, input: { title: string; status?: TaskStatus; assigneeUserId?: string | null; labels?: string[] }): Promise<TaskSummary>;
  updateTask(orgId: string, projectId: string, taskId: string, patch: { title?: string; status?: TaskStatus; assigneeUserId?: string | null; labels?: string[] }): Promise<TaskSummary>;
  deleteTask(orgId: string, projectId: string, taskId: string): Promise<void>;

  listNotifications(orgId: string): Promise<NotificationSummary[]>;
  createNotification(orgId: string, input: { userId: string; title: string; body?: string; category?: string; actionUrl?: string }): Promise<NotificationSummary>;
  updateNotification(orgId: string, notificationId: string, patch: { read?: boolean; dismissed?: boolean }): Promise<NotificationSummary>;
  listNotificationPreferences(orgId: string): Promise<NotificationPreferenceSummary[]>;
  updateNotificationPreference(orgId: string, input: NotificationPreferenceSummary): Promise<NotificationPreferenceSummary>;
  listWebhooks(orgId: string): Promise<WebhookEndpointSummary[]>;
  createWebhook(orgId: string, input: { url: string; events: string[] }): Promise<{ webhook: WebhookEndpointSummary; secret: string | null }>;
  deleteWebhook(orgId: string, webhookId: string): Promise<void>;

  getBilling(orgId: string): Promise<BillingView>;
  selectPlan(orgId: string, planId: string): Promise<BillingView>;
  listAudit(orgId: string, limit?: number): Promise<AuditEventSummary[]>;

  listAgents(orgId: string): Promise<AgentSummary[]>;
  createAgent(orgId: string, input: { name: string; description?: string; runtime?: string }): Promise<AgentSummary>;
  deleteAgent(orgId: string, agentId: string): Promise<void>;
  listAgentGrants(orgId: string, agentId: string): Promise<AgentGrantSummary[]>;
  grantAgentPermission(orgId: string, agentId: string, permission: string): Promise<void>;
  revokeAgentPermission(orgId: string, agentId: string, permission: string): Promise<void>;
  listApprovals(orgId: string): Promise<ApprovalRequestSummary[]>;
  decideApproval(orgId: string, approvalId: string, decision: "approve" | "deny"): Promise<ApprovalRequestSummary>;
  listTools(): Promise<ToolView[]>;
  callTool(orgId: string, input: { tool: string; input: unknown; agentId?: string; headless?: boolean }): Promise<ToolCallReceipt>;
  listApiKeys(orgId: string): Promise<ApiKeySummary[]>;
  createApiKey(orgId: string, input: { name: string; scopes: string[]; agentId?: string }): Promise<{ apiKey: ApiKeySummary; secret: string }>;
  revokeApiKey(orgId: string, apiKeyId: string): Promise<void>;

  listContent(orgId: string, collection?: string): Promise<ContentEntryView[]>;
  upsertContent(orgId: string, input: { collection: string; slug: string; status: "draft" | "published"; data: Record<string, unknown>; body?: string | null }): Promise<ContentEntryView>;
  deleteContent(orgId: string, collection: string, slug: string): Promise<void>;

  listStoreProducts(orgId: string): Promise<ProductSummary[]>;
  createStoreProduct(orgId: string, input: { name: string; description?: string; prices: Array<{ currency: string; amount: number; interval: "one_time" | "month" | "year" }> }): Promise<ProductSummary>;
  deleteStoreProduct(orgId: string, productId: string): Promise<void>;
  listOrders(orgId: string): Promise<OrderSummary[]>;

  getAdminData(): Promise<AdminDataView | null>;
  updateAdminUser(userId: string, patch: { platformRole?: "user" | "admin" | "super_admin"; banned?: boolean; banReason?: string | null }): Promise<PlatformUserSummary>;

  readonly approvalPolicy?: ApprovalPolicy;
}
