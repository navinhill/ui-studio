# @navin_hill/organizations

Organizations feature: organizations, members, invitations, teams and React organization screens.

## Overview

`@navin_hill/organizations` exposes the organization, membership, invitation and team services from `@navin_hill/core`. The organization is the tenant above projects: every user gets a personal organization, team organizations are created explicitly, and invitations are hashed, email-bound, expiring and single-use. Roles are checked against the single permission registry reused by API keys, agents and MCP scopes; organization roles never grant platform `admin:*` permissions. The `./react` entry provides switcher, member, invitation, team and settings screens on `@navin_hill/ui-studio` primitives.

## Install

```sh
pnpm add @navin_hill/organizations
# for the ./react entry
pnpm add react@^19 react-dom@^19 @navin_hill/ui-studio
```

`./react` peers: `react`, `react-dom` `^19.2.8`, `@navin_hill/ui-studio`. Import tokens once:

```css
@import "@navin_hill/ui-studio-theme/tokens.css";
```

Workspace development resolves the TypeScript source (. -> ./src/index.ts, ./react -> ./src/react.tsx); published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import {
  acceptInvitation,
  createInvitation,
  createOrganization,
  resolveInvitation,
} from "@navin_hill/organizations";
import type { SystemsDb } from "@navin_hill/db";

export async function inviteToOrg(db: SystemsDb, ownerId: string, inviteeId: string) {
  const org = await createOrganization(db, { name: "Acme Studio", slug: "acme", ownerId });
  const { token } = await createInvitation(db, {
    organizationId: org.id,
    email: "ada@acme.test",
    role: "member",
    inviterId: ownerId,
    expiresInDays: 7,
  });
  const preview = await resolveInvitation(db, token, { email: "ada@acme.test" });
  const accepted = await acceptInvitation(db, { token, userId: inviteeId, userEmail: "ada@acme.test" });
  return { org, preview, accepted };
}
```

```tsx
import { MembersPanel, OrgSwitcher } from "@navin_hill/organizations/react";

<OrgSwitcher organizations={organizations} activeOrgId={session.orgId} onSelect={(orgId) => switchOrg(orgId)} />
<MembersPanel
  members={members}
  invitations={invitations}
  currentUserId={session.user.id}
  currentRoles={session.roles}
  canManage
  canInvite
  onInvite={({ email, role }) => inviteMember(email, role)}
/>
```

## API

- `.` — `getOrganization`, `getMembership`, `listOrganizationsForUser`, `createOrganization`, `ensurePersonalOrganization`, `updateOrganization`, `leaveOrganization`, `deleteOrganization`, `listMembers`, `updateMemberRole`, `removeMember`, `listInvitations`, `createInvitation`, `resolveInvitation`, `acceptInvitation`, `revokeInvitation`, `countPendingInvitations`, `listTeams`, `getTeam`, `createTeam`, `updateTeam`, `deleteTeam`, `listTeamMembers`, `addTeamMember`, `removeTeamMember`, `isPersonalOrganizationId`; types `OrganizationSummary`, `MemberSummary`, `InvitationSummary`, `InvitationPreview`, `TeamSummary`, `TeamMemberSummary`.
- `./react` — `OrgSwitcher` (`organizations`, `activeOrgId`, `onSelect`, `disabled`), `CreateOrganizationForm` (`onCreate`, `disabled`), `MembersPanel` (`members`, `invitations`, `currentUserId`, `currentRoles`, `canManage`, `canInvite`, `roles`, `onInvite`, `onUpdateRole`, `onRemove`, `onRevokeInvitation`), `AcceptInvitationCard` (`preview`, `onAccept`, `onBack`), `TeamsPanel` (`teams`, `members`, `selectedTeamId`, `teamMembers`, `canManage`, `onSelect`, `onCreate`, `onRename`, `onDelete`, `onAddMember`, `onRemoveMember`), `OrganizationSettingsCard` (`organization`, `canManage`, `canDelete`, `onUpdate`, `onLeave`, `onDelete`); matching `*Props` types.

## Notes

- Invariants enforced by the services: the last owner cannot be demoted or removed, only owners change ownership, and the personal organization (`org_personal_<userId>`) cannot be deleted. Duplicate organization slugs are rejected with a conflict.
- Invitations return the raw `token` once (only its SHA-256 hash is stored); `resolveInvitation` returns `valid: false` with `reason` `expired_or_used` or `email_mismatch`; `acceptInvitation` refuses a different email and is idempotent when the invitee is already a member.
- `MembersPanel` hides the `owner` option from non-owners and shows the invite link once; `TeamsPanel` only offers organization members who are not already in the selected team; `AcceptInvitationCard` disables acceptance when the preview is invalid. React screens use `@navin_hill/ui-studio` primitives and semantic tokens only.

## Related packages

- `@navin_hill/contracts` — organization schemas and summary types.
- `@navin_hill/core` — organization, invitation and team implementations.
- `@navin_hill/access` — roles and permission registry used by `MembersPanel`.
- `@navin_hill/auth` — sessions and sign-in flows that precede org selection.
- `@navin_hill/projects` — tenant-scoped projects under an organization.
- `@navin_hill/notifications` — invitation emails and admin alerts.
