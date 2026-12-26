import { useEffect, useState } from "react";

import { hasPermission } from "@navin_hill/access";
import { RoleBadge } from "@navin_hill/access/react";
import {
  SignInForm,
  SignUpForm,
  UserBadge,
  type SignInValues,
  type SignUpValues,
} from "@navin_hill/auth/react";
import type {
  InvitationPreview,
  InvitationSummary,
  MemberSummary,
  ProjectSummary,
} from "@navin_hill/contracts";
import {
  AcceptInvitationCard,
  CreateOrganizationForm,
  MembersPanel,
  OrgSwitcher,
} from "@navin_hill/organizations/react";
import { ProjectList } from "@navin_hill/projects/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@navin_hill/ui-studio/card";

import type { AppBackend, MeResponse } from "./backend.ts";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}

function tokenFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("token");
}

const CAPABILITY_CHECKS = [
  { permission: "project:create", label: "Create projects" },
  { permission: "invitation:create", label: "Invite members" },
  { permission: "member:update", label: "Manage roles" },
  { permission: "organization:delete", label: "Delete organization" },
] as const;

export function App({ backend }: { backend: AppBackend }) {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [authView, setAuthView] = useState<"sign-in" | "sign-up">("sign-in");
  const [activeOrgId, setActiveOrgId] = useState<string | null>(null);
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [invitations, setInvitations] = useState<InvitationSummary[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [inviteToken, setInviteToken] = useState<string | null>(() => tokenFromLocation());
  const [invitePreview, setInvitePreview] = useState<InvitationPreview | null | undefined>(undefined);
  const [refreshKey, setRefreshKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function applyMe(next: MeResponse | null) {
    setMe(next);
    if (!next) {
      setActiveOrgId(null);
      return;
    }
    setActiveOrgId((current) => {
      if (current && next.organizations.some((org) => org.id === current)) return current;
      return next.session.orgId ?? next.organizations[0]?.id ?? null;
    });
  }

  // Initial session.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const next = await backend.getMe();
        if (cancelled) return;
        applyMe(next);
      } catch (cause) {
        if (!cancelled) setError(errorText(cause));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backend]);

  // Org-scoped data for the active organization.
  useEffect(() => {
    if (!me || !activeOrgId) {
      setMembers([]);
      setInvitations([]);
      setProjects([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const [membersResult, invitesResult, projectsResult] = await Promise.allSettled([
        backend.listMembers(activeOrgId),
        backend.listInvitations(activeOrgId),
        backend.listProjects(activeOrgId),
      ]);
      if (cancelled) return;
      if (membersResult.status === "fulfilled") setMembers(membersResult.value);
      else setError(errorText(membersResult.reason));
      setInvitations(invitesResult.status === "fulfilled" ? invitesResult.value : []);
      setProjects(projectsResult.status === "fulfilled" ? projectsResult.value : []);
    })();
    return () => {
      cancelled = true;
    };
  }, [backend, me, activeOrgId, refreshKey]);

  // Invitation preview for /accept-invite?token=...
  useEffect(() => {
    if (!me || !inviteToken) {
      setInvitePreview(undefined);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const preview = await backend.getInvite(inviteToken);
        if (!cancelled) setInvitePreview(preview);
      } catch {
        if (!cancelled) setInvitePreview(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [backend, me, inviteToken, refreshKey]);

  function clearInvite() {
    if (typeof window !== "undefined") {
      window.history.replaceState({}, "", window.location.pathname);
    }
    setInviteToken(null);
    setInvitePreview(undefined);
  }

  async function refreshSession() {
    const next = await backend.getMe();
    setMe(next);
    setRefreshKey((key) => key + 1);
  }

  async function handleSignIn(values: SignInValues) {
    setError(null);
    await backend.signIn(values);
    const next = await backend.getMe();
    setMe(next);
    setActiveOrgId(next?.session.orgId ?? next?.organizations[0]?.id ?? null);
    setRefreshKey((key) => key + 1);
  }

  async function handleSignUp(values: SignUpValues) {
    setError(null);
    await backend.signUp(values);
    const next = await backend.getMe();
    setMe(next);
    setActiveOrgId(next?.session.orgId ?? next?.organizations[0]?.id ?? null);
    setRefreshKey((key) => key + 1);
  }

  async function handleSignOut() {
    setError(null);
    await backend.signOut();
    setMe(null);
    setActiveOrgId(null);
    setInvitePreview(undefined);
    setAuthView("sign-in");
    setRefreshKey((key) => key + 1);
  }

  async function handleSelectOrg(orgId: string) {
    if (!orgId || orgId === activeOrgId) return;
    setError(null);
    try {
      await backend.activateOrg(orgId);
      setActiveOrgId(orgId);
      await refreshSession();
    } catch (cause) {
      setError(errorText(cause));
    }
  }

  async function handleCreateOrg(input: { name: string }) {
    setError(null);
    const org = await backend.createOrg(input);
    await backend.activateOrg(org.id);
    setActiveOrgId(org.id);
    await refreshSession();
    setNotice(`Created organization "${org.name}".`);
  }

  async function handleInvite(input: { email: string; role: string }): Promise<string> {
    if (!activeOrgId) throw new Error("Select an organization first");
    const result = await backend.createInvitation(activeOrgId, input);
    setRefreshKey((key) => key + 1);
    return `${window.location.origin}${result.acceptPath}`;
  }

  async function handleUpdateRole(memberId: string, role: string) {
    if (!activeOrgId) return;
    await backend.updateMemberRole(activeOrgId, memberId, role);
    await refreshSession();
  }

  async function handleRemove(memberId: string) {
    if (!activeOrgId) return;
    await backend.removeMember(activeOrgId, memberId);
    await refreshSession();
  }

  async function handleRevokeInvitation(invitationId: string) {
    if (!activeOrgId) return;
    await backend.revokeInvitation(activeOrgId, invitationId);
    setRefreshKey((key) => key + 1);
  }

  async function handleCreateProject(input: { name: string; description?: string }) {
    if (!activeOrgId) throw new Error("Select an organization first");
    await backend.createProject(activeOrgId, input);
    setRefreshKey((key) => key + 1);
  }

  async function handleAcceptInvite() {
    if (!inviteToken) return;
    const result = await backend.acceptInvite(inviteToken);
    clearInvite();
    try {
      await backend.activateOrg(result.organization.id);
    } catch {
      // Accepted but activation failed; fall back to the session default below.
    }
    setActiveOrgId(result.organization.id);
    const next = await backend.getMe();
    setMe(next);
    setRefreshKey((key) => key + 1);
    setNotice(`Joined ${result.organization.name} as ${result.memberRole}.`);
  }

  const session = me?.session ?? null;
  const activeOrg = me?.organizations.find((org) => org.id === activeOrgId) ?? session?.org ?? null;

  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="border-border border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-2">
            <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-[var(--ui-radius-control,var(--radius-md))] text-xs font-semibold">
              n
            </span>
            <span className="text-sm font-semibold">navin platform example</span>
            <span className="bg-muted text-muted-foreground inline-flex h-6 items-center rounded-[var(--ui-radius-pill,999px)] px-2 text-xs">
              {backend.kind}
            </span>
          </div>
          {session ? (
            <UserBadge
              user={session.user}
              onSignOut={session.authMethod === "none" ? undefined : handleSignOut}
            />
          ) : null}
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-6 py-8">
        {notice ? (
          <div
            role="status"
            className="border-border bg-card flex items-center justify-between gap-3 rounded-[var(--ui-radius-panel,var(--radius-xl))] border px-3 py-2 text-xs"
          >
            <span>{notice}</span>
            <button type="button" className="text-muted-foreground" onClick={() => setNotice(null)}>
              Dismiss
            </button>
          </div>
        ) : null}
        {error ? (
          <div
            role="alert"
            className="border-destructive/40 bg-destructive/10 text-destructive flex items-center justify-between gap-3 rounded-[var(--ui-radius-panel,var(--radius-xl))] border px-3 py-2 text-xs"
          >
            <span>{error}</span>
            <button type="button" className="text-destructive" onClick={() => setError(null)}>
              Dismiss
            </button>
          </div>
        ) : null}

        {loading ? (
          <p className="text-muted-foreground text-sm">Loading…</p>
        ) : !me || !session ? (
          <section className="grid justify-items-center gap-4 py-10">
            <div className="grid gap-1 text-center">
              <h1 className="text-lg font-semibold">Sign in to continue</h1>
              <p className="text-muted-foreground text-xs">
                {inviteToken
                  ? "Sign in with the invited email address to accept your invitation."
                  : "This API runs Better Auth. Sign in or create an account to get your personal organization."}
              </p>
            </div>
            {authView === "sign-in" ? (
              <SignInForm
                onSignIn={handleSignIn}
                onSwitchToSignUp={() => setAuthView("sign-up")}
              />
            ) : (
              <SignUpForm
                onSignUp={handleSignUp}
                onSwitchToSignIn={() => setAuthView("sign-in")}
              />
            )}
          </section>
        ) : inviteToken && invitePreview !== undefined ? (
          <section className="grid justify-items-center py-10">
            <AcceptInvitationCard
              preview={invitePreview}
              onAccept={handleAcceptInvite}
              onBack={clearInvite}
            />
          </section>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Organization</CardTitle>
                <CardDescription>
                  The tenant boundary. Every project and membership below belongs to the active
                  organization.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5">
                <OrgSwitcher
                  organizations={me.organizations}
                  activeOrgId={activeOrgId}
                  onSelect={handleSelectOrg}
                />
                <CreateOrganizationForm onCreate={handleCreateOrg} />
              </CardContent>
            </Card>

            {activeOrg && session.org ? (
              <Card>
                <CardHeader>
                  <CardTitle>Session &amp; permissions</CardTitle>
                  <CardDescription>
                    Active organization: <span className="text-foreground">{activeOrg.name}</span>{" "}
                    · auth: {session.authMethod}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-muted-foreground text-xs">Roles</span>
                    {session.roles.map((role) => (
                      <RoleBadge key={role} role={role} />
                    ))}
                    <span className="text-muted-foreground text-xs">
                      · {session.permissions.length} permissions
                    </span>
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {CAPABILITY_CHECKS.map((check) => {
                      const allowed = hasPermission(session.permissions, check.permission);
                      return (
                        <li
                          key={check.permission}
                          className={
                            allowed
                              ? "bg-secondary text-secondary-foreground inline-flex h-6 items-center gap-1.5 rounded-[var(--ui-radius-pill,999px)] px-2.5 text-xs"
                              : "bg-muted text-muted-foreground inline-flex h-6 items-center gap-1.5 rounded-[var(--ui-radius-pill,999px)] px-2.5 text-xs line-through"
                          }
                          title={check.permission}
                        >
                          {check.label}
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            ) : null}

            {activeOrgId && session.org ? (
              <MembersPanel
                members={members}
                invitations={invitations}
                currentUserId={session.user.id}
                currentRoles={session.roles}
                canManage={hasPermission(session.permissions, "member:update")}
                canInvite={hasPermission(session.permissions, "invitation:create")}
                onInvite={handleInvite}
                onUpdateRole={handleUpdateRole}
                onRemove={handleRemove}
                onRevokeInvitation={handleRevokeInvitation}
              />
            ) : null}

            {activeOrgId && session.org ? (
              <ProjectList
                projects={projects}
                canCreate={hasPermission(session.permissions, "project:create")}
                onCreate={handleCreateProject}
              />
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
