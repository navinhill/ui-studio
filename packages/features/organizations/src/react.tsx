import { useState, type FormEvent } from "react";

import type {
  InvitationPreview,
  InvitationSummary,
  MemberSummary,
  OrganizationSummary,
  TeamSummary,
} from "@navin_hill/contracts";
import { BUILTIN_ROLES } from "@navin_hill/contracts";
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

import { RoleBadge, RoleSelect } from "@navin_hill/access/react";

const selectClass =
  "border-border bg-background text-foreground focus-visible:border-ring focus-visible:ring-ring/50 h-8 rounded-[var(--ui-radius-control,var(--radius-md))] border px-2.5 text-sm outline-none focus-visible:ring-3 disabled:opacity-50";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}

export interface OrgSwitcherProps {
  organizations: OrganizationSummary[];
  activeOrgId: string | null;
  onSelect: (orgId: string) => void;
  disabled?: boolean;
}

export function OrgSwitcher({ organizations, activeOrgId, onSelect, disabled }: OrgSwitcherProps) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="navin-org-switcher" className="text-muted-foreground text-xs">
        Organization
      </label>
      <select
        id="navin-org-switcher"
        className={selectClass}
        value={activeOrgId ?? ""}
        disabled={disabled}
        onChange={(event) => onSelect(event.target.value)}
      >
        {organizations.map((org) => (
          <option key={org.id} value={org.id}>
            {org.name}
            {org.isPersonal ? " (Personal)" : ""}
          </option>
        ))}
      </select>
    </div>
  );
}

export interface CreateOrganizationFormProps {
  onCreate: (input: { name: string }) => Promise<void> | void;
  disabled?: boolean;
}

export function CreateOrganizationForm({ onCreate, disabled }: CreateOrganizationFormProps) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await onCreate({ name: name.trim() });
      setName("");
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-2">
      <div className="grid min-w-48 flex-1 gap-1.5">
        <Label htmlFor="navin-create-org">New organization</Label>
        <Input
          id="navin-create-org"
          placeholder="Acme Studio"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={disabled || busy}
        />
      </div>
      <Button type="submit" variant="outline" disabled={disabled || busy || !name.trim()}>
        {busy ? "Creating…" : "Create organization"}
      </Button>
      {error ? (
        <p role="alert" className="text-destructive w-full text-xs">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export interface MembersPanelProps {
  members: MemberSummary[];
  invitations?: InvitationSummary[];
  currentUserId: string;
  currentRoles: readonly string[];
  canManage: boolean;
  canInvite: boolean;
  /** Built-in + custom role names assignable in this organization. */
  roles?: readonly string[];
  onInvite?: (input: { email: string; role: string }) => Promise<string | void> | string | void;
  onUpdateRole?: (memberId: string, role: string) => Promise<void> | void;
  onRemove?: (memberId: string) => Promise<void> | void;
  onRevokeInvitation?: (invitationId: string) => Promise<void> | void;
}

export function MembersPanel({
  members,
  invitations = [],
  currentUserId,
  currentRoles,
  canManage,
  canInvite,
  roles = BUILTIN_ROLES,
  onInvite,
  onUpdateRole,
  onRemove,
  onRevokeInvitation,
}: MembersPanelProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  const isOwner = currentRoles.includes("owner");
  const allRoles = roles.includes("member") ? roles : [...BUILTIN_ROLES, ...roles];
  const assignableRoles = isOwner ? allRoles : allRoles.filter((item) => item !== "owner");

  async function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onInvite || !email.trim()) return;
    setBusy(true);
    setError(null);
    setInviteLink(null);
    try {
      const link = await onInvite({ email: email.trim(), role });
      if (typeof link === "string" && link.length > 0) setInviteLink(link);
      setEmail("");
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  async function run(action: () => Promise<void> | void) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  const pendingInvites = invitations.filter((invitation) => invitation.status === "pending");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Members</CardTitle>
        <CardDescription>
          People with access to this organization. Roles control permissions across every project.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        {canInvite && onInvite ? (
          <form onSubmit={handleInvite} className="flex flex-wrap items-end gap-2">
            <div className="grid min-w-48 flex-1 gap-1.5">
              <Label htmlFor="navin-invite-email">Invite by email</Label>
              <Input
                id="navin-invite-email"
                type="email"
                placeholder="person@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={busy}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="navin-invite-role">Role</Label>
              <RoleSelect
                id="navin-invite-role"
                value={role}
                roles={assignableRoles}
                onChange={setRole}
                disabled={busy}
              />
            </div>
            <Button type="submit" disabled={busy || !email.trim()}>
              {busy ? "Sending…" : "Create invite"}
            </Button>
            {inviteLink ? (
              <p className="text-muted-foreground w-full break-all text-xs">
                Invite link (share it): <code className="text-foreground">{inviteLink}</code>
              </p>
            ) : null}
          </form>
        ) : null}

        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}

        <ul className="divide-border divide-y">
          {members.map((member) => {
            const isSelf = member.userId === currentUserId;
            const editable = canManage && !isSelf && Boolean(onUpdateRole);
            const removable = canManage && !isSelf && Boolean(onRemove);
            return (
              <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <div className="grid gap-0.5">
                  <span className="text-foreground text-sm font-medium">
                    {member.name}
                    {isSelf ? <span className="text-muted-foreground"> (you)</span> : null}
                  </span>
                  <span className="text-muted-foreground text-xs">{member.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  {editable ? (
                    <RoleSelect
                      aria-label={`Role for ${member.name}`}
                      value={member.role}
                      roles={isOwner ? assignableRoles : assignableRoles.filter((item) => item !== "owner")}
                      disabled={busy}
                      onChange={(nextRole) => run(() => onUpdateRole?.(member.id, nextRole) ?? undefined)}
                    />
                  ) : (
                    <RoleBadge role={member.role} />
                  )}
                  {removable ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => run(() => onRemove?.(member.id) ?? undefined)}
                    >
                      Remove
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>

        {pendingInvites.length > 0 ? (
          <div className="grid gap-2">
            <h3 className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              Pending invitations
            </h3>
            <ul className="divide-border divide-y">
              {pendingInvites.map((invitation) => (
                <li key={invitation.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                  <div className="grid gap-0.5">
                    <span className="text-foreground text-sm">{invitation.email}</span>
                    <span className="text-muted-foreground text-xs">
                      {invitation.role} · expires {new Date(invitation.expiresAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <RoleBadge role={invitation.role} />
                    {canInvite && onRevokeInvitation ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => run(() => onRevokeInvitation(invitation.id))}
                      >
                        Revoke
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        {members.length} {members.length === 1 ? "member" : "members"}
      </CardFooter>
    </Card>
  );
}

export interface AcceptInvitationCardProps {
  preview: InvitationPreview | null;
  onAccept: () => Promise<void> | void;
  onBack?: () => void;
}

export function AcceptInvitationCard({ preview, onAccept, onBack }: AcceptInvitationCardProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!preview) {
    return (
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Invitation not found</CardTitle>
          <CardDescription>This invitation link is invalid or has been removed.</CardDescription>
        </CardHeader>
        {onBack ? (
          <CardFooter className="border-t pt-4">
            <Button type="button" variant="outline" onClick={onBack}>
              Back
            </Button>
          </CardFooter>
        ) : null}
      </Card>
    );
  }

  const reasonText =
    preview.reason === "email_mismatch"
      ? `This invitation was sent to ${preview.email}. Sign in with that account to accept it.`
      : preview.reason === "expired_or_used"
        ? "This invitation has expired or was already used."
        : null;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Join {preview.organizationName}</CardTitle>
        <CardDescription>
          You were invited as <span className="text-foreground font-medium">{preview.role}</span> ({preview.email}).
        </CardDescription>
      </CardHeader>
      <CardContent>
        {reasonText ? (
          <p role="alert" className="text-destructive text-xs">
            {reasonText}
          </p>
        ) : (
          <p className="text-muted-foreground text-xs">
            Accepting adds this organization to your account. You can switch back to your personal
            organization at any time.
          </p>
        )}
        {error ? (
          <p role="alert" className="text-destructive mt-2 text-xs">
            {error}
          </p>
        ) : null}
      </CardContent>
      <CardFooter className="flex items-center justify-between gap-2 border-t pt-4">
        <Button
          type="button"
          disabled={!preview.valid || busy}
          onClick={async () => {
            setBusy(true);
            setError(null);
            try {
              await onAccept();
            } catch (cause) {
              setError(errorText(cause));
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Joining…" : "Accept invitation"}
        </Button>
        {onBack ? (
          <Button type="button" variant="link" size="sm" onClick={onBack}>
            Back
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  );
}


export interface TeamsPanelProps {
  teams: TeamSummary[];
  members: MemberSummary[];
  selectedTeamId?: string | null;
  teamMembers?: Array<{ id: string; teamId: string; userId: string; email: string; name: string; createdAt: string }>;
  canManage: boolean;
  onSelect?: (teamId: string) => void;
  onCreate?: (name: string) => Promise<void> | void;
  onRename?: (teamId: string, name: string) => Promise<void> | void;
  onDelete?: (teamId: string) => Promise<void> | void;
  onAddMember?: (teamId: string, userId: string) => Promise<void> | void;
  onRemoveMember?: (teamId: string, userId: string) => Promise<void> | void;
}

/** Optional sub-groups inside an organization (used for team shares and routing). */
export function TeamsPanel({
  teams,
  members,
  selectedTeamId,
  teamMembers = [],
  canManage,
  onSelect,
  onCreate,
  onRename,
  onDelete,
  onAddMember,
  onRemoveMember,
}: TeamsPanelProps) {
  const [name, setName] = useState("");
  const [addUserId, setAddUserId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selected = teams.find((team) => team.id === selectedTeamId) ?? null;
  const selectedMemberIds = new Set(teamMembers.filter((item) => item.teamId === selectedTeamId).map((item) => item.userId));
  const candidates = members.filter((member) => !selectedMemberIds.has(member.userId));

  async function run(action: () => Promise<void> | void) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Teams</CardTitle>
        <CardDescription>
          Optional sub-groups for routing, team-scoped shares and invitations.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {canManage && onCreate ? (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!name.trim()) return;
              void run(async () => {
                await onCreate(name.trim());
                setName("");
              });
            }}
          >
            <div className="grid min-w-48 flex-1 gap-1.5">
              <Label htmlFor="navin-team-name">New team</Label>
              <Input id="navin-team-name" placeholder="Design" value={name} onChange={(event) => setName(event.target.value)} disabled={busy} />
            </div>
            <Button type="submit" variant="outline" disabled={busy || !name.trim()}>
              {busy ? "Creating…" : "Create team"}
            </Button>
          </form>
        ) : null}
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {teams.length === 0 ? (
          <p className="text-muted-foreground text-xs">No teams yet.</p>
        ) : (
          <ul className="divide-border divide-y">
            {teams.map((team) => {
              const active = team.id === selectedTeamId;
              return (
                <li key={team.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <button
                    type="button"
                    onClick={() => onSelect?.(team.id)}
                    className={`text-left text-sm ${active ? "text-foreground font-semibold" : "text-foreground"}`}
                  >
                    {team.name}
                    <span className="text-muted-foreground ml-2 text-xs font-normal">
                      {team.memberCount} {team.memberCount === 1 ? "member" : "members"}
                    </span>
                  </button>
                  {canManage ? (
                    <div className="flex items-center gap-1.5">
                      {onRename ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => {
                            const next = typeof window !== "undefined" ? window.prompt("Rename team", team.name) : null;
                            if (next && next.trim()) void run(() => onRename(team.id, next.trim()));
                          }}
                        >
                          Rename
                        </Button>
                      ) : null}
                      {onDelete ? (
                        <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(() => onDelete(team.id))}>
                          Delete
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}

        {selected ? (
          <div className="border-border grid gap-3 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-foreground text-sm font-medium">{selected.name} members</h3>
              <span className="text-muted-foreground text-xs">{selected.memberCount} total</span>
            </div>
            {teamMembers.filter((item) => item.teamId === selected.id).length === 0 ? (
              <p className="text-muted-foreground text-xs">No team members yet.</p>
            ) : (
              <ul className="grid gap-1.5">
                {teamMembers
                  .filter((item) => item.teamId === selected.id)
                  .map((member) => (
                    <li key={member.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-foreground">
                        {member.name} <span className="text-muted-foreground">· {member.email}</span>
                      </span>
                      {canManage && onRemoveMember ? (
                        <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(() => onRemoveMember(selected.id, member.userId))}>
                          Remove
                        </Button>
                      ) : null}
                    </li>
                  ))}
              </ul>
            )}
            {canManage && onAddMember && candidates.length > 0 ? (
              <form
                className="flex flex-wrap items-end gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!addUserId) return;
                  void run(async () => {
                    await onAddMember(selected.id, addUserId);
                    setAddUserId("");
                  });
                }}
              >
                <div className="grid min-w-48 flex-1 gap-1.5">
                  <Label htmlFor="navin-team-add-member">Add organization member</Label>
                  <select
                    id="navin-team-add-member"
                    className={selectClass}
                    value={addUserId}
                    onChange={(event) => setAddUserId(event.target.value)}
                    disabled={busy}
                  >
                    <option value="">Select a member…</option>
                    {candidates.map((member) => (
                      <option key={member.userId} value={member.userId}>
                        {member.name} ({member.email})
                      </option>
                    ))}
                  </select>
                </div>
                <Button type="submit" variant="outline" disabled={busy || !addUserId}>
                  Add to team
                </Button>
              </form>
            ) : null}
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        {teams.length} {teams.length === 1 ? "team" : "teams"}
      </CardFooter>
    </Card>
  );
}

export interface OrganizationSettingsCardProps {
  organization: OrganizationSummary;
  canManage: boolean;
  canDelete: boolean;
  onUpdate?: (input: { name?: string; slug?: string }) => Promise<void> | void;
  onLeave?: () => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
}

/** General settings, leave, and delete controls for the active organization. */
export function OrganizationSettingsCard({
  organization,
  canManage,
  canDelete,
  onUpdate,
  onLeave,
  onDelete,
}: OrganizationSettingsCardProps) {
  const [name, setName] = useState(organization.name);
  const [slug, setSlug] = useState(organization.slug);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function run(action: () => Promise<void> | void) {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await action();
      setSaved(true);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organization settings</CardTitle>
        <CardDescription>
          {organization.isPersonal
            ? "Your personal organization. Name it for yourself; the slug stays fixed."
            : "Rename your organization or change its URL slug."}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!canManage || !onUpdate) return;
            void run(() =>
              onUpdate({
                name: name.trim() || organization.name,
                ...(organization.isPersonal ? {} : { slug: slug.trim().toLowerCase() || organization.slug }),
              }),
            );
          }}
        >
          <div className="grid min-w-48 flex-1 gap-1.5">
            <Label htmlFor="navin-org-name">Organization name</Label>
            <Input id="navin-org-name" value={name} onChange={(event) => setName(event.target.value)} disabled={!canManage || busy} />
          </div>
          <div className="grid min-w-48 flex-1 gap-1.5">
            <Label htmlFor="navin-org-slug">Slug</Label>
            <Input id="navin-org-slug" value={slug} onChange={(event) => setSlug(event.target.value)} disabled={!canManage || busy || organization.isPersonal} />
          </div>
          {canManage && onUpdate ? (
            <Button type="submit" variant="outline" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </Button>
          ) : null}
        </form>
        {saved ? <p className="text-muted-foreground text-xs">Saved.</p> : null}
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
      </CardContent>
      {(onLeave || (canDelete && onDelete)) ? (
        <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          <span className="text-muted-foreground text-xs">
            {organization.isPersonal ? "Personal organizations cannot be deleted." : "Leaving or deleting is immediate."}
          </span>
          <div className="flex items-center gap-2">
            {onLeave ? (
              <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(onLeave)}>
                Leave organization
              </Button>
            ) : null}
            {canDelete && onDelete && !organization.isPersonal ? (
              <Button type="button" variant="destructive" size="sm" disabled={busy} onClick={() => run(onDelete)}>
                Delete organization
              </Button>
            ) : null}
          </div>
        </CardFooter>
      ) : null}
    </Card>
  );
}
