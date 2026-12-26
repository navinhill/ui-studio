export type AuthMethod = "better-auth" | "none" | "oidc" | "api-key" | "agent" | "oauth";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  image: string | null;
}

export interface SessionOrganization {
  id: string;
  name: string;
  slug: string;
  isPersonal: boolean;
  role: string;
}

export interface AgentPrincipal {
  id: string;
  name: string;
  ownerUserId: string | null;
  runtime: string;
  scopes: string[];
}

export interface Session {
  user: SessionUser;
  /** Active organization (personal org on first sign-in). */
  orgId: string | null;
  org: SessionOrganization | null;
  roles: string[];
  permissions: string[];
  authMethod: AuthMethod;
  /** Effective scopes for API-key / OAuth / agent sessions. Absent for full browser sessions. */
  scopes?: string[];
  /** Set when the caller is an agent principal or an agent-bound API key / OAuth token. */
  agent?: AgentPrincipal;
  /** Platform-level role (super_admin/admin) from the user record, never from org membership. */
  platformRole?: string | null;
  /** API key id when authenticated by an API key (for audit/tool-call attribution). */
  apiKeyId?: string | null;
}

/**
 * The single identity contract. Every surface (HTTP guards, UI, MCP, agents) reads
 * sessions through this; adapters decide where the session came from.
 */
export interface AuthAdapter {
  readonly kind: AuthMethod;
  getSession(request: Request): Promise<Session | null>;
  /** Better Auth handler mounted at /api/auth/*. Absent for authless/stateless adapters. */
  handler?(request: Request): Promise<Response>;
  /** Persist the active organization for this request's session (no-op for authless). */
  activateOrganization?(request: Request, organizationId: string): Promise<void>;
}

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  isPersonal: boolean;
  role: string;
  createdAt: string;
}

export interface MemberSummary {
  id: string;
  userId: string;
  email: string;
  name: string;
  image: string | null;
  role: string;
  createdAt: string;
}

export interface InvitationSummary {
  id: string;
  email: string;
  role: string;
  status: string;
  teamId: string | null;
  expiresAt: string;
  createdAt: string;
}

export interface TeamSummary {
  id: string;
  organizationId: string;
  name: string;
  memberCount: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface ProjectSummary {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMemberSummary {
  id: string;
  projectId: string;
  userId: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

export type TaskStatus = "todo" | "in_progress" | "done";

export interface TaskSummary {
  id: string;
  organizationId: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  assigneeUserId: string | null;
  labels: string[];
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ShareLevel = "viewer" | "editor" | "admin";
export type ShareSubjectType = "user" | "team" | "org";

export interface ResourceShareSummary {
  id: string;
  organizationId: string;
  resourceType: string;
  resourceId: string;
  subjectType: ShareSubjectType;
  subjectId: string;
  level: ShareLevel;
  createdAt: string;
}

export interface RoleSummary {
  name: string;
  builtin: boolean;
  permissions: string[];
  organizationId: string | null;
}

export interface InvitationPreview {
  id: string;
  email: string;
  role: string;
  organizationName: string;
  organizationSlug: string;
  valid: boolean;
  reason: "expired_or_used" | "email_mismatch" | null;
}

export interface AuditEventInput {
  organizationId: string | null;
  actorUserId: string | null;
  actorType?: "user" | "agent" | "system" | "api_key";
  action: string;
  resourceType?: string | null;
  resourceId?: string | null;
  metadata?: Record<string, unknown> | null;
  ip?: string | null;
}

export interface AuditEventSummary {
  id: string;
  organizationId: string | null;
  actorUserId: string | null;
  actorType: string;
  action: string;
  resourceType: string | null;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  ip: string | null;
  createdAt: string;
}

export interface NotificationSummary {
  id: string;
  organizationId: string;
  userId: string;
  category: string;
  title: string;
  body: string | null;
  actionUrl: string | null;
  readAt: string | null;
  dismissedAt: string | null;
  createdAt: string;
}

export interface NotificationPreferenceSummary {
  category: string;
  inApp: boolean;
  email: boolean;
  webhook: boolean;
}

export type OutboxStatus = "pending" | "processing" | "sent" | "failed" | "dead";

export interface OutboxMessageSummary {
  id: string;
  organizationId: string | null;
  userId: string | null;
  channel: "email" | "webhook" | "in_app";
  recipient: string;
  template: string | null;
  payload: Record<string, unknown> | null;
  status: OutboxStatus;
  attempts: number;
  maxAttempts: number;
  availableAt: string;
  lastError: string | null;
  dedupeKey: string | null;
  sentAt: string | null;
  createdAt: string;
}

export interface ApiKeySummary {
  id: string;
  organizationId: string;
  name: string;
  prefix: string;
  scopes: string[];
  agentId: string | null;
  createdBy: string | null;
  expiresAt: string | null;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface AgentSummary {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  ownerUserId: string | null;
  runtime: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgentGrantSummary {
  id: string;
  organizationId: string;
  agentId: string;
  permission: string;
  constraints: Record<string, unknown> | null;
  expiresAt: string | null;
  grantedBy: string | null;
  createdAt: string;
}

export type ApprovalStatus = "pending" | "approved" | "denied" | "expired" | "executed" | "failed";

export interface ApprovalRequestSummary {
  id: string;
  organizationId: string;
  agentId: string | null;
  toolName: string;
  input: unknown;
  permission: string;
  risk: string;
  status: ApprovalStatus;
  requestedBy: string | null;
  decidedBy: string | null;
  decisionNote: string | null;
  result: unknown;
  error: string | null;
  expiresAt: string;
  createdAt: string;
  decidedAt: string | null;
}

export interface ProductPriceSummary {
  id: string;
  productId: string;
  currency: string;
  /** Minor units (cents). */
  amount: number;
  interval: "one_time" | "month" | "year";
  providerPriceId: string | null;
  active: boolean;
}

export interface ProductSummary {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  prices: ProductPriceSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemSummary {
  id: string;
  productId: string | null;
  priceId: string | null;
  name: string;
  quantity: number;
  unitAmount: number;
  total: number;
}

export interface OrderSummary {
  id: string;
  organizationId: string;
  customerEmail: string | null;
  customerUserId: string | null;
  status: string;
  currency: string;
  subtotal: number;
  tax: number;
  total: number;
  provider: string | null;
  providerCheckoutId: string | null;
  providerOrderId: string | null;
  items: OrderItemSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface PlanDefinition {
  id: string;
  name: string;
  description?: string;
  /** Minor units per month; null = contact sales / custom pricing. */
  priceMonthly: number | null;
  priceYearly: number | null;
  currency: string;
  /** Provider price ids for recurring intervals (configured by the host). */
  priceIds?: { month?: string; year?: string };
  features: Record<string, string | number | boolean>;
  limitations?: string[];
  popular?: boolean;
  order?: number;
}

export interface ToolCallReceipt {
  status: "executed" | "approval_required" | "denied" | "failed";
  tool: string;
  permission: string;
  risk: string;
  output?: unknown;
  approval?: ApprovalRequestSummary;
  error?: string;
  callId?: string;
}
