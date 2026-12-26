import type {
  InvitationPreview,
  MemberSummary,
  OrganizationSummary,
  ProjectSummary,
  Session,
} from "@navin_hill/contracts";
import { hasPermission } from "@navin_hill/contracts";
import {
  LOCAL_OWNER_ID,
  acceptInvitation,
  createInvitation,
  createOrganization,
  createProject,
  ensureLocalOwner,
  getOrgAccess,
  listInvitations,
  listMembers,
  listOrganizationsForUser,
  listProjects,
  loadSessionForUser,
  removeMember,
  resolveInvitation,
  revokeInvitation,
  updateMemberRole,
} from "@navin_hill/core";
import { createPgliteDb } from "@navin_hill/db-pglite";

import type { AppBackend, CreateInvitationResult, MeResponse } from "./backend.ts";

/**
 * In-browser backend: PGlite (persisted to IndexedDB via idb://, falling back to memory://)
 * plus the authless local owner. No server, no network. This is the "browser" mode proof.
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
  await handle.sync();

  const ACTIVE_ORG_KEY = "navin-example:active-org";
  let activeOrgId: string | null =
    typeof localStorage !== "undefined" ? localStorage.getItem(ACTIVE_ORG_KEY) : null;

  async function persist() {
    try {
      await handle.sync();
    } catch (error) {
      console.warn("[browser-backend] sync failed", error);
    }
  }

  function rememberOrg(orgId: string | null) {
    activeOrgId = orgId;
    try {
      if (orgId) localStorage.setItem(ACTIVE_ORG_KEY, orgId);
      else localStorage.removeItem(ACTIVE_ORG_KEY);
    } catch {
      // localStorage unavailable; org selection stays in memory.
    }
  }

  async function session(): Promise<Session> {
    const current = await loadSessionForUser(db, LOCAL_OWNER_ID, { activeOrgId, authMethod: "none" });
    if (!current) throw new Error("Local session unavailable");
    return current;
  }

  async function guard(orgId: string, permission: string): Promise<Session> {
    const current = await session();
    const access = await getOrgAccess(db, orgId, current.user.id);
    if (!access || !hasPermission(access.permissions, permission)) {
      throw new Error(`Missing permission: ${permission}`);
    }
    return current;
  }

  return {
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
    async signOut() {
      // Authless: nothing to sign out of.
    },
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
      });
      await persist();
      return {
        ...result,
        acceptPath: `/accept-invite?token=${encodeURIComponent(result.token)}`,
      };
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
  };
}
