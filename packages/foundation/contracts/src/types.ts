export type AuthMethod = "better-auth" | "none" | "oidc";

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

export interface Session {
  user: SessionUser;
  /** Active organization (personal org on first sign-in). */
  orgId: string | null;
  org: SessionOrganization | null;
  roles: string[];
  permissions: string[];
  authMethod: AuthMethod;
}

/**
 * The single identity contract. Every surface (HTTP guards, UI, MCP, agents) reads
 * sessions through this; adapters decide where the session came from.
 */
export interface AuthAdapter {
  readonly kind: AuthMethod;
  getSession(request: Request): Promise<Session | null>;
  /** Better Auth handler mounted at /api/auth/*. Absent for authless mode. */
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
  actorType?: "user" | "agent" | "system";
  action: string;
  resourceType?: string | null;
  resourceId?: string | null;
  metadata?: Record<string, unknown> | null;
  ip?: string | null;
}
