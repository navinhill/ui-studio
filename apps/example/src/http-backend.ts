import type {
  InvitationPreview,
  InvitationSummary,
  MemberSummary,
  OrganizationSummary,
  ProjectSummary,
} from "@navin_hill/contracts";

import type { AppBackend, CreateInvitationResult, MeResponse } from "./backend.ts";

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
      await request("/api/auth/sign-in/email", { method: "POST", body: JSON.stringify(input) });
      rememberOrg(null);
    },
    async signUp(input) {
      await request("/api/auth/sign-up/email", { method: "POST", body: JSON.stringify(input) });
      rememberOrg(null);
    },
    async signOut() {
      try {
        await request("/api/auth/sign-out", { method: "POST", body: "{}" });
      } catch {
        // Session may already be gone.
      }
      rememberOrg(null);
    },
    async createOrg(input) {
      const result = await request<{ organization: OrganizationSummary }>("/api/orgs", {
        method: "POST",
        body: JSON.stringify(input),
      });
      return result.organization;
    },
    async activateOrg(orgId) {
      await request(`/api/orgs/${orgId}/activate`, { method: "POST" });
      rememberOrg(orgId);
    },
    async listMembers(orgId) {
      return (await request<{ members: MemberSummary[] }>(`/api/orgs/${orgId}/members`)).members;
    },
    async listInvitations(orgId) {
      return (await request<{ invitations: InvitationSummary[] }>(`/api/orgs/${orgId}/invitations`))
        .invitations;
    },
    async createInvitation(orgId, input) {
      return request<CreateInvitationResult>(`/api/orgs/${orgId}/invitations`, {
        method: "POST",
        body: JSON.stringify(input),
      });
    },
    async revokeInvitation(orgId, invitationId) {
      await request(`/api/orgs/${orgId}/invitations/${invitationId}`, { method: "DELETE" });
    },
    async updateMemberRole(orgId, memberId, role) {
      const result = await request<{ member: MemberSummary }>(
        `/api/orgs/${orgId}/members/${memberId}`,
        { method: "PATCH", body: JSON.stringify({ role }) },
      );
      return result.member;
    },
    async removeMember(orgId, memberId) {
      await request(`/api/orgs/${orgId}/members/${memberId}`, { method: "DELETE" });
    },
    async listProjects(orgId) {
      return (await request<{ projects: ProjectSummary[] }>(`/api/orgs/${orgId}/projects`)).projects;
    },
    async createProject(orgId, input) {
      const result = await request<{ project: ProjectSummary }>(`/api/orgs/${orgId}/projects`, {
        method: "POST",
        body: JSON.stringify(input),
      });
      return result.project;
    },
    async getInvite(token) {
      return (
        await request<{ invitation: InvitationPreview }>(`/api/invites/${encodeURIComponent(token)}`)
      ).invitation;
    },
    async acceptInvite(token) {
      return request<{ organization: OrganizationSummary; memberRole: string }>(
        "/api/invites/accept",
        { method: "POST", body: JSON.stringify({ token }) },
      );
    },
  };
}
