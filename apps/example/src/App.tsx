import { useEffect, useState, type FormEvent } from "react";

import { ALL_PERMISSIONS, hasPermission } from "@navin_hill/access";
import { RoleBadge, RolesPanel, organizationAssignablePermissions } from "@navin_hill/access/react";
import { AgentsPanel, ApiKeysPanel, ApprovalsPanel, ToolRunnerPanel } from "@navin_hill/agents/react";
import { AdminPanel } from "@navin_hill/admin/react";
import { AuditLogPanel } from "@navin_hill/audit/react";
import {
  SignInForm,
  SignUpForm,
  UserBadge,
  type SignInValues,
  type SignUpValues,
} from "@navin_hill/auth/react";
import { BillingPlansPanel } from "@navin_hill/billing/react";
import { CommerceAdminPanel } from "@navin_hill/commerce/react";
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
  ProductSummary,
  ProjectSummary,
  RoleSummary,
  TeamSummary,
  ToolCallReceipt,
} from "@navin_hill/contracts";
import {
  NotificationCenter,
  NotificationPreferencesPanel,
  WebhooksPanel,
} from "@navin_hill/notifications/react";
import {
  AcceptInvitationCard,
  CreateOrganizationForm,
  MembersPanel,
  OrganizationSettingsCard,
  OrgSwitcher,
  TeamsPanel,
} from "@navin_hill/organizations/react";
import {
  ProjectList,
  ProjectMembersPanel,
  ProjectSharingPanel,
  TaskBoard,
} from "@navin_hill/projects/react";
import { Button } from "@navin_hill/ui-studio/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@navin_hill/ui-studio/card";
import { Input } from "@navin_hill/ui-studio/input";
import { Label } from "@navin_hill/ui-studio/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@navin_hill/ui-studio/tabs";

import type {
  AdminDataView,
  AppBackend,
  BillingView,
  ContentEntryView,
  MeResponse,
  ProjectWorkspace,
  TeamMemberView,
  ToolView,
} from "./backend.ts";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}

function tokenFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("token");
}

function fulfilled<T>(result: PromiseSettledResult<T>, fallback: T): T {
  return result.status === "fulfilled" ? result.value : fallback;
}

const CAPABILITY_CHECKS = [
  { permission: "project:create", label: "Create projects" },
  { permission: "invitation:create", label: "Invite members" },
  { permission: "member:update", label: "Manage roles" },
  { permission: "billing:manage", label: "Manage billing" },
  { permission: "agent:run_tools", label: "Run agent tools" },
  { permission: "organization:delete", label: "Delete organization" },
] as const;

const AGENT_ASSIGNABLE_PERMISSIONS = ALL_PERMISSIONS.filter((permission) => !permission.startsWith("admin:"));

const TAB_TRIGGER_CLASS =
  "text-muted-foreground hover:text-foreground data-active:bg-background data-active:text-foreground inline-flex h-8 flex-none items-center justify-center rounded-[var(--ui-radius-control,var(--radius-md))] px-3 text-xs font-medium whitespace-nowrap transition-colors";

export function App({ backend }: { backend: AppBackend }) {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [authView, setAuthView] = useState<"sign-in" | "sign-up">("sign-in");
  const [activeTab, setActiveTab] = useState("general");
  const [activeOrgId, setActiveOrgId] = useState<string | null>(null);
  const [inviteToken, setInviteToken] = useState<string | null>(() => tokenFromLocation());
  const [invitePreview, setInvitePreview] = useState<InvitationPreview | null | undefined>(undefined);
  const [refreshKey, setRefreshKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Organization-scoped data.
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [invitations, setInvitations] = useState<InvitationSummary[]>([]);
  const [teams, setTeams] = useState<TeamSummary[]>([]);
  // Org whose lists/selections are currently loaded; gates per-selection fetches so
  // switching orgs never requests the previous org's ids from the new org.
  const [dataOrgId, setDataOrgId] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMemberView[]>([]);
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<ProjectWorkspace | null>(null);
  const [notifications, setNotifications] = useState<NotificationSummary[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferenceSummary[]>([]);
  const [webhooks, setWebhooks] = useState<Array<{ id: string; url: string; events: string[]; active: boolean; createdAt: string; organizationId: string }>>([]);
  const [billing, setBilling] = useState<BillingView | null>(null);
  const [audit, setAudit] = useState<AuditEventSummary[]>([]);
  const [agents, setAgents] = useState<AgentSummary[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [grants, setGrants] = useState<AgentGrantSummary[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequestSummary[]>([]);
  const [tools, setTools] = useState<ToolView[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKeySummary[]>([]);
  const [contentEntries, setContentEntries] = useState<ContentEntryView[]>([]);
  const [contentTitle, setContentTitle] = useState("");
  const [contentSlug, setContentSlug] = useState("");
  const [contentBody, setContentBody] = useState("");
  const [storeProducts, setStoreProducts] = useState<ProductSummary[]>([]);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [adminData, setAdminData] = useState<AdminDataView | null>(null);

  const bump = () => setRefreshKey((key) => key + 1);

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

  // 1. Initial session.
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

  // 2. Organization-scoped data.
  useEffect(() => {
    if (!me || !activeOrgId) {
      setDataOrgId(null);
      setMembers([]);
      setInvitations([]);
      setTeams([]);
      setRoles([]);
      setProjects([]);
      setNotifications([]);
      setPreferences([]);
      setWebhooks([]);
      setBilling(null);
      setAudit([]);
      setAgents([]);
      setApprovals([]);
      setApiKeys([]);
      setContentEntries([]);
      setStoreProducts([]);
      setOrders([]);
      setWorkspace(null);
      return;
    }
    let cancelled = false;
    const orgId = activeOrgId;
    (async () => {
      const results = await Promise.allSettled([
        backend.listMembers(orgId),
        backend.listInvitations(orgId),
        backend.listTeams(orgId),
        backend.listRoles(orgId),
        backend.listProjects(orgId),
        backend.listNotifications(orgId),
        backend.listNotificationPreferences(orgId),
        backend.listWebhooks(orgId),
        backend.getBilling(orgId),
        backend.listAgents(orgId),
        backend.listApprovals(orgId),
        backend.listTools(),
        backend.listApiKeys(orgId),
        backend.listAudit(orgId, 100),
        backend.listContent(orgId, "blog"),
        backend.listStoreProducts(orgId),
        backend.listOrders(orgId),
      ]);
      if (cancelled) return;
      setDataOrgId(orgId);
      setMembers(fulfilled(results[0], [] as MemberSummary[]));
      setInvitations(fulfilled(results[1], [] as InvitationSummary[]));
      const nextTeams = fulfilled(results[2], [] as TeamSummary[]);
      setTeams(nextTeams);
      setSelectedTeamId((current) => (current && nextTeams.some((team) => team.id === current) ? current : nextTeams[0]?.id ?? null));
      setRoles(fulfilled(results[3], [] as RoleSummary[]));
      const nextProjects = fulfilled(results[4], [] as ProjectSummary[]);
      setProjects(nextProjects);
      setSelectedProjectId((current) => (current && nextProjects.some((project) => project.id === current) ? current : nextProjects[0]?.id ?? null));
      setNotifications(fulfilled(results[5], [] as NotificationSummary[]));
      setPreferences(fulfilled(results[6], [] as NotificationPreferenceSummary[]));
      setWebhooks(fulfilled(results[7], [] as typeof webhooks));
      setBilling(fulfilled(results[8], null));
      const nextAgents = fulfilled(results[9], [] as AgentSummary[]);
      setAgents(nextAgents);
      setSelectedAgentId((current) => (current && nextAgents.some((agent) => agent.id === current) ? current : nextAgents[0]?.id ?? null));
      setApprovals(fulfilled(results[10], [] as ApprovalRequestSummary[]));
      setTools(fulfilled(results[11], [] as ToolView[]));
      setApiKeys(fulfilled(results[12], [] as ApiKeySummary[]));
      setAudit(fulfilled(results[13], [] as AuditEventSummary[]));
      setContentEntries(fulfilled(results[14], [] as ContentEntryView[]));
      setStoreProducts(fulfilled(results[15], [] as ProductSummary[]));
      setOrders(fulfilled(results[16], [] as OrderSummary[]));
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backend, me, activeOrgId, refreshKey]);

  // 3. Team members for the selected team.
  useEffect(() => {
    if (!activeOrgId || !selectedTeamId || dataOrgId !== activeOrgId) {
      setTeamMembers([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const list = await backend.listTeamMembers(activeOrgId, selectedTeamId);
        if (!cancelled) setTeamMembers(list);
      } catch {
        if (!cancelled) setTeamMembers([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [backend, activeOrgId, selectedTeamId, dataOrgId, refreshKey]);

  // 4. Selected project workspace (access, members, tasks, shares).
  useEffect(() => {
    if (!activeOrgId || !selectedProjectId || dataOrgId !== activeOrgId) {
      setWorkspace(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const next = await backend.getProjectWorkspace(activeOrgId, selectedProjectId);
        if (!cancelled) setWorkspace(next);
      } catch {
        if (!cancelled) setWorkspace(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [backend, activeOrgId, selectedProjectId, dataOrgId, refreshKey]);

  // 5. Grants for the selected agent.
  useEffect(() => {
    if (!activeOrgId || !selectedAgentId || dataOrgId !== activeOrgId) {
      setGrants([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const next = await backend.listAgentGrants(activeOrgId, selectedAgentId);
        if (!cancelled) setGrants(next);
      } catch {
        if (!cancelled) setGrants([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [backend, activeOrgId, selectedAgentId, dataOrgId, refreshKey]);

  // 6. Platform admin data (only requested for platform admins).
  useEffect(() => {
    const platformRole = me?.session.platformRole ?? "user";
    if (!me || (platformRole !== "admin" && platformRole !== "super_admin")) {
      setAdminData(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = await backend.getAdminData();
        if (!cancelled) setAdminData(data);
      } catch {
        if (!cancelled) setAdminData(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [backend, me, refreshKey]);

  // 7. Invitation preview for /accept-invite?token=...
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

  async function refreshSession(preferredOrgId?: string) {
    const next = await backend.getMe();
    if (preferredOrgId) {
      setMe(next);
      setActiveOrgId(preferredOrgId);
    } else {
      applyMe(next);
    }
    bump();
  }

  async function handleSignIn(values: SignInValues) {
    setError(null);
    await backend.signIn(values);
    const next = await backend.getMe();
    applyMe(next);
    bump();
  }

  async function handleSignUp(values: SignUpValues) {
    setError(null);
    await backend.signUp(values);
    const next = await backend.getMe();
    applyMe(next);
    bump();
  }

  async function handleSignOut() {
    setError(null);
    await backend.signOut();
    setMe(null);
    setActiveOrgId(null);
    setInvitePreview(undefined);
    setAuthView("sign-in");
    setActiveTab("general");
    bump();
  }

  async function handleSelectOrg(orgId: string) {
    if (!orgId || orgId === activeOrgId) return;
    setError(null);
    try {
      await backend.activateOrg(orgId);
      await refreshSession(orgId);
    } catch (cause) {
      setError(errorText(cause));
    }
  }

  async function handleCreateOrg(input: { name: string }) {
    setError(null);
    const org = await backend.createOrg(input);
    await backend.activateOrg(org.id);
    await refreshSession(org.id);
    setNotice(`Created organization "${org.name}".`);
  }

  async function handleInvite(input: { email: string; role: string }): Promise<string> {
    if (!activeOrgId) throw new Error("Select an organization first");
    const result = await backend.createInvitation(activeOrgId, input);
    bump();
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
    bump();
  }

  async function handleCreateProject(input: { name: string; description?: string }) {
    if (!activeOrgId) throw new Error("Select an organization first");
    const project = await backend.createProject(activeOrgId, input);
    setSelectedProjectId(project.id);
    bump();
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
    await refreshSession(result.organization.id);
    setNotice(`Joined ${result.organization.name} as ${result.memberRole}.`);
  }

  async function handleTestNotification() {
    if (!activeOrgId || !me) return;
    await backend.createNotification(activeOrgId, {
      userId: me.session.user.id,
      title: "Test notification",
      body: "In-app, email and webhook delivery share one transactional outbox.",
      category: "general",
    });
    bump();
  }

  async function handleContentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeOrgId || !contentTitle.trim() || !contentSlug.trim()) return;
    setError(null);
    try {
      await backend.upsertContent(activeOrgId, {
        collection: "blog",
        slug: contentSlug.trim().toLowerCase(),
        status: "published",
        data: { title: contentTitle.trim(), description: contentBody.slice(0, 140) },
        body: contentBody,
      });
      setContentTitle("");
      setContentSlug("");
      setContentBody("");
      setNotice("Content entry saved and published.");
      bump();
    } catch (cause) {
      setError(errorText(cause));
    }
  }

  const session = me?.session ?? null;
  const activeOrg = me?.organizations.find((org) => org.id === activeOrgId) ?? null;
  const platformRole = session?.platformRole ?? "user";
  const isPlatformAdmin = platformRole === "admin" || platformRole === "super_admin";
  const assignablePermissions = organizationAssignablePermissions(ALL_PERMISSIONS);
  const can = (permission: string) => Boolean(session && hasPermission(session.permissions, permission));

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
            <UserBadge user={session.user} onSignOut={session.authMethod === "none" ? undefined : handleSignOut} />
          ) : null}
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-6 py-8">
        {notice ? (
          <div role="status" className="border-border bg-card flex items-center justify-between gap-3 rounded-[var(--ui-radius-panel,var(--radius-xl))] border px-3 py-2 text-xs">
            <span>{notice}</span>
            <button type="button" className="text-muted-foreground" onClick={() => setNotice(null)}>
              Dismiss
            </button>
          </div>
        ) : null}
        {error ? (
          <div role="alert" className="border-destructive/40 bg-destructive/10 text-destructive flex items-center justify-between gap-3 rounded-[var(--ui-radius-panel,var(--radius-xl))] border px-3 py-2 text-xs">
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
              <SignInForm onSignIn={handleSignIn} onSwitchToSignUp={() => setAuthView("sign-up")} />
            ) : (
              <SignUpForm onSignUp={handleSignUp} onSwitchToSignIn={() => setAuthView("sign-in")} />
            )}
          </section>
        ) : inviteToken && invitePreview !== undefined ? (
          <section className="grid justify-items-center py-10">
            <AcceptInvitationCard preview={invitePreview} onAccept={handleAcceptInvite} onBack={clearInvite} />
          </section>
        ) : (
          <>
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="grid gap-1">
                    <CardTitle>{activeOrg?.name ?? "Select an organization"}</CardTitle>
                    <CardDescription>
                      Organization above project · auth: {session.authMethod}
                      {isPlatformAdmin ? ` · platform ${platformRole}` : ""}
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {session.roles.map((role) => (
                      <RoleBadge key={role} role={role} />
                    ))}
                    <span className="text-muted-foreground text-xs">{session.permissions.length} permissions</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="grid gap-4">
                <OrgSwitcher organizations={me.organizations} activeOrgId={activeOrgId} onSelect={handleSelectOrg} />
                <CreateOrganizationForm onCreate={handleCreateOrg} />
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

            {activeOrgId && activeOrg ? (
              <Tabs value={activeTab} onValueChange={(value) => setActiveTab(String(value))} className="flex-col gap-4">
                <TabsList className="bg-muted inline-flex h-auto w-full flex-wrap items-center justify-start gap-1 rounded-[var(--ui-radius-control,var(--radius-md))] p-1">
                  <TabsTrigger value="general" className={TAB_TRIGGER_CLASS}>General</TabsTrigger>
                  <TabsTrigger value="members" className={TAB_TRIGGER_CLASS}>Members</TabsTrigger>
                  <TabsTrigger value="access" className={TAB_TRIGGER_CLASS}>Access</TabsTrigger>
                  <TabsTrigger value="projects" className={TAB_TRIGGER_CLASS}>Projects</TabsTrigger>
                  <TabsTrigger value="agents" className={TAB_TRIGGER_CLASS}>Agents</TabsTrigger>
                  <TabsTrigger value="operations" className={TAB_TRIGGER_CLASS}>Notifications</TabsTrigger>
                  <TabsTrigger value="content" className={TAB_TRIGGER_CLASS}>Content &amp; store</TabsTrigger>
                  <TabsTrigger value="audit" className={TAB_TRIGGER_CLASS}>Audit</TabsTrigger>
                  {isPlatformAdmin ? <TabsTrigger value="admin" className={TAB_TRIGGER_CLASS}>Admin</TabsTrigger> : null}
                </TabsList>

                <TabsContent value="general" className="grid gap-6">
                  <OrganizationSettingsCard
                    organization={activeOrg}
                    canManage={can("organization:update")}
                    canDelete={can("organization:delete")}
                    onUpdate={async (input) => {
                      if (!activeOrgId) return;
                      await backend.updateOrg(activeOrgId, input);
                      await refreshSession();
                    }}
                    onLeave={async () => {
                      if (!activeOrgId) return;
                      await backend.leaveOrg(activeOrgId);
                      await refreshSession();
                    }}
                    onDelete={async () => {
                      if (!activeOrgId) return;
                      await backend.deleteOrg(activeOrgId);
                      await refreshSession();
                    }}
                  />
                </TabsContent>

                <TabsContent value="members" className="grid gap-6">
                  <MembersPanel
                    members={members}
                    invitations={invitations}
                    currentUserId={session.user.id}
                    currentRoles={session.roles}
                    roles={roles.map((role) => role.name)}
                    canManage={can("member:update")}
                    canInvite={can("invitation:create")}
                    onInvite={handleInvite}
                    onUpdateRole={handleUpdateRole}
                    onRemove={handleRemove}
                    onRevokeInvitation={handleRevokeInvitation}
                  />
                  <TeamsPanel
                    teams={teams}
                    members={members}
                    selectedTeamId={selectedTeamId}
                    teamMembers={teamMembers}
                    canManage={can("team:update")}
                    onSelect={setSelectedTeamId}
                    onCreate={async (name) => {
                      if (!activeOrgId) return;
                      const team = await backend.createTeam(activeOrgId, name);
                      setSelectedTeamId(team.id);
                      bump();
                    }}
                    onRename={async (teamId, name) => {
                      if (!activeOrgId) return;
                      await backend.updateTeam(activeOrgId, teamId, name);
                      bump();
                    }}
                    onDelete={async (teamId) => {
                      if (!activeOrgId) return;
                      await backend.deleteTeam(activeOrgId, teamId);
                      bump();
                    }}
                    onAddMember={async (teamId, userId) => {
                      if (!activeOrgId) return;
                      await backend.addTeamMember(activeOrgId, teamId, userId);
                      bump();
                    }}
                    onRemoveMember={async (teamId, userId) => {
                      if (!activeOrgId) return;
                      await backend.removeTeamMember(activeOrgId, teamId, userId);
                      bump();
                    }}
                  />
                </TabsContent>

                <TabsContent value="access" className="grid gap-6">
                  <RolesPanel
                    roles={roles}
                    assignablePermissions={assignablePermissions}
                    canManage={can("ac:create")}
                    onCreate={async (input) => {
                      if (!activeOrgId) return;
                      await backend.createRole(activeOrgId, input);
                      bump();
                    }}
                    onUpdate={async (name, permissions) => {
                      if (!activeOrgId) return;
                      await backend.updateRole(activeOrgId, name, permissions);
                      bump();
                    }}
                    onDelete={async (name) => {
                      if (!activeOrgId) return;
                      await backend.deleteRole(activeOrgId, name);
                      bump();
                    }}
                  />
                </TabsContent>

                <TabsContent value="projects" className="grid gap-6">
                  <ProjectList
                    projects={projects}
                    canCreate={can("project:create")}
                    onCreate={handleCreateProject}
                    onOpen={(project) => setSelectedProjectId(project.id)}
                  />
                  {workspace ? (
                    <>
                      <Card>
                        <CardHeader>
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="grid gap-1">
                              <CardTitle>{workspace.project.name}</CardTitle>
                              <CardDescription>
                                /{workspace.project.slug} · your access: {workspace.access.level}
                                {workspace.access.projectRole ? ` · project role ${workspace.access.projectRole}` : ""}
                                {workspace.access.shareLevel ? ` · share ${workspace.access.shareLevel}` : ""}
                              </CardDescription>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {workspace.access.canEdit ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={async () => {
                                    if (!activeOrgId || !selectedProjectId) return;
                                    await backend.updateProject(activeOrgId, selectedProjectId, {
                                      status: workspace.project.status === "archived" ? "active" : "archived",
                                    });
                                    bump();
                                  }}
                                >
                                  {workspace.project.status === "archived" ? "Restore" : "Archive"}
                                </Button>
                              ) : null}
                              {workspace.access.canDelete ? (
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={async () => {
                                    if (!activeOrgId || !selectedProjectId) return;
                                    await backend.deleteProject(activeOrgId, selectedProjectId);
                                    setSelectedProjectId(null);
                                    bump();
                                  }}
                                >
                                  Delete project
                                </Button>
                              ) : null}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground text-xs">
                            {workspace.project.description ?? "No description."} · status {workspace.project.status}
                          </p>
                        </CardContent>
                      </Card>
                      <TaskBoard
                        tasks={workspace.tasks}
                        members={members}
                        canEdit={workspace.access.canEdit}
                        onCreate={async (input) => {
                          if (!activeOrgId || !selectedProjectId) return;
                          await backend.createTask(activeOrgId, selectedProjectId, input);
                          bump();
                        }}
                        onUpdate={async (taskId, patch) => {
                          if (!activeOrgId || !selectedProjectId) return;
                          await backend.updateTask(activeOrgId, selectedProjectId, taskId, patch);
                          bump();
                        }}
                        onDelete={async (taskId) => {
                          if (!activeOrgId || !selectedProjectId) return;
                          await backend.deleteTask(activeOrgId, selectedProjectId, taskId);
                          bump();
                        }}
                      />
                      <ProjectMembersPanel
                        members={workspace.members}
                        organizationMembers={members}
                        canManage={workspace.access.canShare}
                        onAdd={async (userId, role) => {
                          if (!activeOrgId || !selectedProjectId) return;
                          await backend.addProjectMember(activeOrgId, selectedProjectId, userId, role);
                          bump();
                        }}
                        onRemove={async (userId) => {
                          if (!activeOrgId || !selectedProjectId) return;
                          await backend.removeProjectMember(activeOrgId, selectedProjectId, userId);
                          bump();
                        }}
                      />
                      <ProjectSharingPanel
                        shares={workspace.shares}
                        organizationMembers={members}
                        teams={teams}
                        canManage={workspace.access.canShare}
                        onShare={async (input) => {
                          if (!activeOrgId || !selectedProjectId) return;
                          await backend.shareProject(activeOrgId, selectedProjectId, input);
                          bump();
                        }}
                        onRevoke={async (shareId) => {
                          if (!activeOrgId || !selectedProjectId) return;
                          await backend.revokeProjectShare(activeOrgId, selectedProjectId, shareId);
                          bump();
                        }}
                      />
                    </>
                  ) : null}
                </TabsContent>

                <TabsContent value="agents" className="grid gap-6">
                  <AgentsPanel
                    agents={agents}
                    selectedAgentId={selectedAgentId}
                    grants={grants}
                    assignablePermissions={AGENT_ASSIGNABLE_PERMISSIONS}
                    canManage={can("agent:manage")}
                    onSelect={setSelectedAgentId}
                    onCreate={async (input) => {
                      if (!activeOrgId) return;
                      await backend.createAgent(activeOrgId, input);
                      bump();
                    }}
                    onDelete={async (agentId) => {
                      if (!activeOrgId) return;
                      await backend.deleteAgent(activeOrgId, agentId);
                      bump();
                    }}
                    onGrant={async (input) => {
                      if (!activeOrgId || !selectedAgentId) return;
                      await backend.grantAgentPermission(activeOrgId, selectedAgentId, input.permission);
                      bump();
                    }}
                    onRevokeGrant={async (permission) => {
                      if (!activeOrgId || !selectedAgentId) return;
                      await backend.revokeAgentPermission(activeOrgId, selectedAgentId, permission);
                      bump();
                    }}
                  />
                  <ToolRunnerPanel
                    tools={tools}
                    canRun={can("agent:run_tools")}
                    agentId={selectedAgentId}
                    onCall={async (input): Promise<ToolCallReceipt> => {
                      if (!activeOrgId) throw new Error("Select an organization first");
                      const receipt = await backend.callTool(activeOrgId, input);
                      bump();
                      return receipt;
                    }}
                  />
                  <ApprovalsPanel
                    approvals={approvals}
                    canApprove={can("agent:approve")}
                    onDecide={async (approvalId, decision) => {
                      if (!activeOrgId) return;
                      await backend.decideApproval(activeOrgId, approvalId, decision);
                      bump();
                    }}
                  />
                  <ApiKeysPanel
                    apiKeys={apiKeys}
                    agents={agents}
                    canManage={can("apiKey:create")}
                    onCreate={async (input) => {
                      if (!activeOrgId) throw new Error("Select an organization first");
                      const result = await backend.createApiKey(activeOrgId, input);
                      bump();
                      return { secret: result.secret };
                    }}
                    onRevoke={async (id) => {
                      if (!activeOrgId) return;
                      await backend.revokeApiKey(activeOrgId, id);
                      bump();
                    }}
                  />
                </TabsContent>

                <TabsContent value="operations" className="grid gap-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-muted-foreground text-xs">
                      In-app notifications, outbox-backed email, signed webhooks and plan entitlements.
                    </p>
                    <Button type="button" variant="outline" size="sm" onClick={() => void handleTestNotification()}>
                      Send test notification
                    </Button>
                  </div>
                  <NotificationCenter
                    notifications={notifications}
                    onMarkRead={async (id) => {
                      if (!activeOrgId) return;
                      await backend.updateNotification(activeOrgId, id, { read: true });
                      bump();
                    }}
                    onDismiss={async (id) => {
                      if (!activeOrgId) return;
                      await backend.updateNotification(activeOrgId, id, { dismissed: true });
                      bump();
                    }}
                    onRefresh={async () => {
                      if (!activeOrgId) return;
                      const list = await backend.listNotifications(activeOrgId);
                      setNotifications(list);
                    }}
                  />
                  <NotificationPreferencesPanel
                    preferences={preferences}
                    categories={["general", "billing", "security", "alert"]}
                    onChange={async (input) => {
                      if (!activeOrgId) return;
                      await backend.updateNotificationPreference(activeOrgId, input);
                      bump();
                    }}
                  />
                  <WebhooksPanel
                    endpoints={webhooks}
                    canManage={can("webhook:manage")}
                    onCreate={async (input) => {
                      if (!activeOrgId) return;
                      const result = await backend.createWebhook(activeOrgId, input);
                      bump();
                      return result.secret ?? undefined;
                    }}
                    onDelete={async (id) => {
                      if (!activeOrgId) return;
                      await backend.deleteWebhook(activeOrgId, id);
                      bump();
                    }}
                  />
                  {billing ? (
                    <BillingPlansPanel
                      plans={billing.plans}
                      context={billing.context}
                      canManage={can("billing:manage")}
                      onSelectPlan={async (planId) => {
                        if (!activeOrgId) return;
                        await backend.selectPlan(activeOrgId, planId);
                        bump();
                      }}
                    />
                  ) : null}
                </TabsContent>

                <TabsContent value="content" className="grid gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Content (blog collection)</CardTitle>
                      <CardDescription>
                        Org-scoped CMS entries validated with Zod; public delivery reads the global scope via
                        /api/content/blog.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                      <form onSubmit={handleContentSubmit} className="flex flex-wrap items-end gap-2">
                        <div className="grid min-w-40 flex-1 gap-1.5">
                          <Label htmlFor="navin-content-title">Title</Label>
                          <Input id="navin-content-title" placeholder="Launch notes" value={contentTitle} onChange={(event) => setContentTitle(event.target.value)} />
                        </div>
                        <div className="grid w-40 gap-1.5">
                          <Label htmlFor="navin-content-slug">Slug</Label>
                          <Input id="navin-content-slug" placeholder="launch-notes" value={contentSlug} onChange={(event) => setContentSlug(event.target.value)} />
                        </div>
                        <div className="grid min-w-52 flex-[2] gap-1.5">
                          <Label htmlFor="navin-content-body">Body</Label>
                          <Input id="navin-content-body" placeholder="Markdown or summary" value={contentBody} onChange={(event) => setContentBody(event.target.value)} />
                        </div>
                        <Button type="submit" variant="outline" disabled={!contentTitle.trim() || !contentSlug.trim()}>
                          Save &amp; publish
                        </Button>
                      </form>
                      {contentEntries.length === 0 ? (
                        <p className="text-muted-foreground text-xs">No content entries yet.</p>
                      ) : (
                        <ul className="divide-border divide-y">
                          {contentEntries.map((entry) => (
                            <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                              <div className="grid gap-0.5">
                                <span className="text-foreground text-sm font-medium">
                                  {String(entry.data.title ?? entry.slug)}{" "}
                                  <span className="text-muted-foreground text-xs font-normal">/{entry.slug}</span>
                                </span>
                                <span className="text-muted-foreground text-[11px]">
                                  {entry.status} · {entry.locale} · updated {new Date(entry.updatedAt).toLocaleString()}
                                </span>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={async () => {
                                  if (!activeOrgId) return;
                                  await backend.deleteContent(activeOrgId, entry.collection, entry.slug);
                                  bump();
                                }}
                              >
                                Delete
                              </Button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </CardContent>
                    <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
                      {contentEntries.length} entries · collection: blog
                    </CardFooter>
                  </Card>
                  <CommerceAdminPanel
                    products={storeProducts}
                    orders={orders}
                    canManage={can("commerce:manage")}
                    onCreate={async (input) => {
                      if (!activeOrgId) return;
                      await backend.createStoreProduct(activeOrgId, input);
                      bump();
                    }}
                    onDelete={async (productId) => {
                      if (!activeOrgId) return;
                      await backend.deleteStoreProduct(activeOrgId, productId);
                      bump();
                    }}
                  />
                </TabsContent>

                <TabsContent value="audit" className="grid gap-6">
                  <AuditLogPanel
                    events={audit}
                    canExport
                    onExportCsv={() => {
                      if (!activeOrgId) return;
                      window.open(`/api/orgs/${activeOrgId}/audit?format=csv`, "_blank", "noopener");
                    }}
                    onRefresh={async () => {
                      if (!activeOrgId) return;
                      setAudit(await backend.listAudit(activeOrgId, 100));
                    }}
                  />
                </TabsContent>

                {isPlatformAdmin ? (
                  <TabsContent value="admin" className="grid gap-6">
                    {adminData ? (
                      <AdminPanel
                        stats={adminData.stats}
                        users={adminData.users}
                        organizations={adminData.organizations}
                        canManage={platformRole === "super_admin"}
                        currentUserId={session.user.id}
                        onSearchUsers={async (search) => {
                          const data = await backend.getAdminData();
                          if (data) {
                            setAdminData({
                              ...data,
                              users: search.trim()
                                ? data.users.filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(search.trim().toLowerCase()))
                                : data.users,
                            });
                          }
                        }}
                        onUpdateUser={async (userId, patch) => {
                          await backend.updateAdminUser(userId, patch);
                          const data = await backend.getAdminData();
                          if (data) setAdminData(data);
                        }}
                      />
                    ) : (
                      <p className="text-muted-foreground text-sm">Loading admin data…</p>
                    )}
                  </TabsContent>
                ) : null}
              </Tabs>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
