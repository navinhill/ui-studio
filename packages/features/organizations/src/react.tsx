import { useState, type FormEvent } from "react";

import type {
  InvitationPreview,
  InvitationSummary,
  MemberSummary,
  OrganizationSummary,
} from "@navin_hill/contracts";
import { BUILTIN_ROLES, isBuiltinRole } from "@navin_hill/contracts";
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
  const assignableRoles = isOwner ? BUILTIN_ROLES : BUILTIN_ROLES.filter((item) => item !== "owner");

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
            const memberIsBuiltin = isBuiltinRole(member.role);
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
                  {editable && memberIsBuiltin ? (
                    <RoleSelect
                      aria-label={`Role for ${member.name}`}
                      value={member.role}
                      roles={assignableRoles}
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
