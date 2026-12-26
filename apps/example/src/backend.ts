import type {
  InvitationPreview,
  InvitationSummary,
  MemberSummary,
  OrganizationSummary,
  ProjectSummary,
  Session,
} from "@navin_hill/contracts";

export interface MeResponse {
  session: Session;
  organizations: OrganizationSummary[];
}

export interface CreateInvitationResult {
  invitation: InvitationSummary;
  token: string;
  acceptPath: string;
}

/**
 * The browser app talks to this interface only. Two implementations exist:
 * the in-browser backend (PGlite + authless) and the HTTP backend (Hono API).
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
  listMembers(orgId: string): Promise<MemberSummary[]>;
  listInvitations(orgId: string): Promise<InvitationSummary[]>;
  createInvitation(
    orgId: string,
    input: { email: string; role: string },
  ): Promise<CreateInvitationResult>;
  revokeInvitation(orgId: string, invitationId: string): Promise<void>;
  updateMemberRole(orgId: string, memberId: string, role: string): Promise<MemberSummary>;
  removeMember(orgId: string, memberId: string): Promise<void>;
  listProjects(orgId: string): Promise<ProjectSummary[]>;
  createProject(
    orgId: string,
    input: { name: string; description?: string },
  ): Promise<ProjectSummary>;
  getInvite(token: string): Promise<InvitationPreview>;
  acceptInvite(token: string): Promise<{ organization: OrganizationSummary; memberRole: string }>;
}
