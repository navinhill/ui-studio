import type {
  InvitationPreview,
  InvitationSummary,
  MemberSummary,
  OrganizationSummary,
} from "@navin_hill/contracts";
import {
  type SystemsDb,
  invitations,
  members,
  organizationRoles,
  organizations,
  teamMembers,
  teams,
  users,
} from "@navin_hill/db";
import { and, count, desc, eq, gt, isNull, or } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { isPersonalOrganizationId, newId, personalOrganizationId, slugify } from "./ids.ts";
import { parseRoles, resolveRolePermissions } from "./permissions.ts";
import { generateToken, normalizeEmail, sha256Hex } from "./tokens.ts";

type OrganizationRow = typeof organizations.$inferSelect;
type MemberRow = typeof members.$inferSelect;
type InvitationRow = typeof invitations.$inferSelect;

function toOrganizationSummary(row: OrganizationRow, role: string): OrganizationSummary {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    isPersonal: isPersonalOrganizationId(row.id),
    role,
    createdAt: row.createdAt.toISOString(),
  };
}

function toInvitationSummary(row: InvitationRow): InvitationSummary {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    status: row.status,
    teamId: row.teamId,
    expiresAt: row.expiresAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getOrganization(db: SystemsDb, organizationId: string) {
  const [row] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1);
  return row ?? null;
}

export async function getMembership(db: SystemsDb, organizationId: string, userId: string) {
  const [row] = await db
    .select()
    .from(members)
    .where(and(eq(members.organizationId, organizationId), eq(members.userId, userId)))
    .limit(1);
  return row ?? null;
}

export async function listOrganizationsForUser(
  db: SystemsDb,
  userId: string,
): Promise<OrganizationSummary[]> {
  const rows = await db
    .select({ organization: organizations, role: members.role })
    .from(members)
    .innerJoin(organizations, eq(members.organizationId, organizations.id))
    .where(eq(members.userId, userId))
    .orderBy(organizations.createdAt);
  return rows.map((row) => toOrganizationSummary(row.organization, row.role));
}

export async function createOrganization(
  db: SystemsDb,
  params: {
    name: string;
    slug?: string;
    ownerId: string;
    id?: string;
    isPersonal?: boolean;
    actorUserId?: string;
  },
): Promise<OrganizationSummary> {
  const id = params.id ?? newId();
  const baseSlug = params.slug ?? slugify(params.name, `org-${id.slice(0, 8)}`);
  let slug = baseSlug;
  const [existingSlug] = await db
    .select({ id: organizations.id })
    .from(organizations)
    .where(eq(organizations.slug, slug))
    .limit(1);
  if (existingSlug) {
    if (params.slug) throw DomainError.conflict(`Organization slug "${slug}" is already taken`);
    slug = `${baseSlug}-${id.slice(0, 6)}`;
  }
  const [created] = await db
    .insert(organizations)
    .values({
      id,
      name: params.name,
      slug,
      metadata: JSON.stringify({ personal: params.isPersonal === true }),
    })
    .returning();
  if (!created) throw new Error("Failed to create organization");
  await db.insert(members).values({
    id: newId(),
    organizationId: created.id,
    userId: params.ownerId,
    role: "owner",
  });
  await recordAudit(db, {
    organizationId: created.id,
    actorUserId: params.actorUserId ?? params.ownerId,
    action: "organization.created",
    resourceType: "organization",
    resourceId: created.id,
    metadata: { name: created.name, slug: created.slug, personal: params.isPersonal === true },
  });
  return toOrganizationSummary(created, "owner");
}

/**
 * Every user owns one personal organization. Called on first session so signup and
 * authless local identity always land in a valid tenant.
 */
export async function ensurePersonalOrganization(
  db: SystemsDb,
  user: { id: string; email: string; name?: string | null },
): Promise<OrganizationRow> {
  const id = personalOrganizationId(user.id);
  const [existing] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, id))
    .limit(1);
  if (existing) {
    const membership = await getMembership(db, id, user.id);
    if (!membership) {
      await db.insert(members).values({
        id: newId(),
        organizationId: id,
        userId: user.id,
        role: "owner",
      });
    }
    return existing;
  }
  await createOrganization(db, {
    id,
    name: "Personal",
    slug: `personal-${user.id}`.toLowerCase().slice(0, 64),
    ownerId: user.id,
    isPersonal: true,
  });
  const created = await getOrganization(db, id);
  if (!created) throw new Error("Failed to create personal organization");
  return created;
}

export async function listMembers(db: SystemsDb, organizationId: string): Promise<MemberSummary[]> {
  const rows = await db
    .select({
      member: members,
      email: users.email,
      name: users.name,
      image: users.image,
    })
    .from(members)
    .innerJoin(users, eq(members.userId, users.id))
    .where(eq(members.organizationId, organizationId))
    .orderBy(members.createdAt);
  return rows.map((row) => ({
    id: row.member.id,
    userId: row.member.userId,
    email: row.email,
    name: row.name,
    image: row.image,
    role: row.member.role,
    createdAt: row.member.createdAt.toISOString(),
  }));
}

export async function listInvitations(
  db: SystemsDb,
  organizationId: string,
): Promise<InvitationSummary[]> {
  const rows = await db
    .select()
    .from(invitations)
    .where(eq(invitations.organizationId, organizationId))
    .orderBy(desc(invitations.createdAt));
  return rows.map(toInvitationSummary);
}

async function assertAssignableRole(db: SystemsDb, organizationId: string, role: string) {
  if (role === "owner" || role === "admin" || role === "member") return;
  const [custom] = await db
    .select({ id: organizationRoles.id })
    .from(organizationRoles)
    .where(and(eq(organizationRoles.organizationId, organizationId), eq(organizationRoles.role, role)))
    .limit(1);
  if (!custom) throw DomainError.validation(`Unknown role "${role}"`);
}

export async function createInvitation(
  db: SystemsDb,
  params: {
    organizationId: string;
    email: string;
    role: string;
    inviterId: string;
    teamId?: string | null;
    expiresInDays?: number;
  },
): Promise<{ invitation: InvitationSummary; token: string }> {
  const email = normalizeEmail(params.email);
  await assertAssignableRole(db, params.organizationId, params.role);

  const [existingMember] = await db
    .select({ id: members.id })
    .from(members)
    .innerJoin(users, eq(members.userId, users.id))
    .where(and(eq(members.organizationId, params.organizationId), eq(users.email, email)))
    .limit(1);
  if (existingMember) throw DomainError.conflict("This person is already a member of the organization");

  await db
    .update(invitations)
    .set({ status: "canceled" })
    .where(
      and(
        eq(invitations.organizationId, params.organizationId),
        eq(invitations.email, email),
        eq(invitations.status, "pending"),
      ),
    );

  const rawToken = generateToken("inv");
  const tokenHash = await sha256Hex(rawToken);
  const days = params.expiresInDays ?? 7;
  const [created] = await db
    .insert(invitations)
    .values({
      id: newId(),
      organizationId: params.organizationId,
      email,
      role: params.role,
      inviterId: params.inviterId,
      status: "pending",
      teamId: params.teamId ?? null,
      tokenHash,
      expiresAt: new Date(Date.now() + days * 86_400_000),
    })
    .returning();
  if (!created) throw new Error("Failed to create invitation");

  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.inviterId,
    action: "invitation.created",
    resourceType: "invitation",
    resourceId: created.id,
    metadata: { email, role: params.role },
  });
  return { invitation: toInvitationSummary(created), token: rawToken };
}

export async function resolveInvitation(
  db: SystemsDb,
  token: string,
  viewer?: { email: string } | null,
): Promise<InvitationPreview | null> {
  const tokenHash = await sha256Hex(token.trim());
  const [row] = await db
    .select({
      invitation: invitations,
      organizationName: organizations.name,
      organizationSlug: organizations.slug,
    })
    .from(invitations)
    .innerJoin(organizations, eq(invitations.organizationId, organizations.id))
    .where(eq(invitations.tokenHash, tokenHash))
    .limit(1);
  if (!row) return null;
  const expired = row.invitation.expiresAt.getTime() <= Date.now();
  const usable = row.invitation.status === "pending" && !expired;
  const emailMismatch = viewer ? viewer.email.trim().toLowerCase() !== row.invitation.email : false;
  return {
    id: row.invitation.id,
    email: row.invitation.email,
    role: row.invitation.role,
    organizationName: row.organizationName,
    organizationSlug: row.organizationSlug,
    valid: usable && !emailMismatch,
    reason: !usable ? "expired_or_used" : emailMismatch ? "email_mismatch" : null,
  };
}

export async function acceptInvitation(
  db: SystemsDb,
  params: { token: string; userId: string; userEmail: string },
): Promise<{ organization: OrganizationSummary; memberRole: string }> {
  const tokenHash = await sha256Hex(params.token.trim());
  const [invite] = await db
    .select()
    .from(invitations)
    .where(eq(invitations.tokenHash, tokenHash))
    .limit(1);
  if (!invite) throw DomainError.notFound("Invitation not found");
  if (normalizeEmail(params.userEmail) !== invite.email) {
    throw DomainError.forbidden("This invitation was sent to a different email address");
  }

  // Already a member: accepting the same invitation again is idempotent (unless it was revoked).
  const existing = await getMembership(db, invite.organizationId, params.userId);
  if (existing) {
    if (invite.status === "canceled" || invite.status === "revoked") {
      throw DomainError.conflict("This invitation was canceled");
    }
    if (invite.status === "pending") {
      await db.update(invitations).set({ status: "accepted" }).where(eq(invitations.id, invite.id));
    }
    const org = await getOrganization(db, invite.organizationId);
    if (!org) throw DomainError.notFound("Organization not found");
    return { organization: toOrganizationSummary(org, existing.role), memberRole: existing.role };
  }

  if (invite.status !== "pending") throw DomainError.conflict("This invitation was already used or canceled");
  if (invite.expiresAt.getTime() <= Date.now()) throw DomainError.gone("This invitation has expired");

  const now = new Date();
  const claimed = await db
    .update(invitations)
    .set({ status: "accepted" })
    .where(
      and(
        eq(invitations.id, invite.id),
        eq(invitations.status, "pending"),
        gt(invitations.expiresAt, now),
      ),
    )
    .returning();
  if (claimed.length === 0) throw DomainError.conflict("Invalid or already used invitation");

  await db.insert(members).values({
    id: newId(),
    organizationId: invite.organizationId,
    userId: params.userId,
    role: invite.role,
  });

  if (invite.teamId) {
    const [team] = await db
      .select({ id: teams.id })
      .from(teams)
      .where(and(eq(teams.id, invite.teamId), eq(teams.organizationId, invite.organizationId)))
      .limit(1);
    if (team) {
      const inserted = await db
        .insert(teamMembers)
        .values({
          id: newId(),
          teamId: invite.teamId,
          userId: params.userId,
          membershipKey: `${invite.teamId}:${params.userId}`,
        })
        .onConflictDoNothing()
        .returning();
      if (inserted.length > 0) {
        const [teamRow] = await db
          .select({ memberCount: teams.memberCount })
          .from(teams)
          .where(eq(teams.id, invite.teamId))
          .limit(1);
        await db
          .update(teams)
          .set({ memberCount: (teamRow?.memberCount ?? 0) + 1 })
          .where(eq(teams.id, invite.teamId));
      }
    }
  }

  const org = await getOrganization(db, invite.organizationId);
  if (!org) throw DomainError.notFound("Organization not found");
  await recordAudit(db, {
    organizationId: org.id,
    actorUserId: params.userId,
    action: "invitation.accepted",
    resourceType: "invitation",
    resourceId: invite.id,
    metadata: { role: invite.role },
  });
  return { organization: toOrganizationSummary(org, invite.role), memberRole: invite.role };
}

export async function revokeInvitation(
  db: SystemsDb,
  params: { organizationId: string; invitationId: string; actorUserId: string },
): Promise<{ revoked: true }> {
  const revoked = await db
    .update(invitations)
    .set({ status: "canceled" })
    .where(
      and(
        eq(invitations.id, params.invitationId),
        eq(invitations.organizationId, params.organizationId),
        or(eq(invitations.status, "pending"), isNull(invitations.status)),
      ),
    )
    .returning();
  if (revoked.length === 0) throw DomainError.notFound("Pending invitation not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "invitation.revoked",
    resourceType: "invitation",
    resourceId: params.invitationId,
  });
  return { revoked: true };
}

async function ownerCount(db: SystemsDb, organizationId: string): Promise<number> {
  const rows = await db
    .select({ role: members.role })
    .from(members)
    .where(eq(members.organizationId, organizationId));
  return rows.filter((row) => parseRoles(row.role).includes("owner")).length;
}

export async function updateMemberRole(
  db: SystemsDb,
  params: { organizationId: string; memberId: string; role: string; actorUserId: string },
): Promise<MemberSummary> {
  await assertAssignableRole(db, params.organizationId, params.role);
  const [target] = await db
    .select()
    .from(members)
    .where(and(eq(members.id, params.memberId), eq(members.organizationId, params.organizationId)))
    .limit(1);
  if (!target) throw DomainError.notFound("Member not found");

  const targetIsOwner = parseRoles(target.role).includes("owner");
  const newIsOwner = parseRoles(params.role).includes("owner");
  if ((targetIsOwner || newIsOwner) && params.actorUserId !== target.userId) {
    const actor = await getMembership(db, params.organizationId, params.actorUserId);
    if (!actor || !parseRoles(actor.role).includes("owner")) {
      throw DomainError.forbidden("Only an owner can change ownership roles");
    }
  }
  if (targetIsOwner && !newIsOwner) {
    if ((await ownerCount(db, params.organizationId)) <= 1) {
      throw DomainError.validation("An organization must keep at least one owner");
    }
  }

  await db.update(members).set({ role: params.role }).where(eq(members.id, target.id));
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "member.role_updated",
    resourceType: "member",
    resourceId: target.id,
    metadata: { from: target.role, to: params.role },
  });
  const list = await listMembers(db, params.organizationId);
  const updated = list.find((member) => member.id === target.id);
  if (!updated) throw new Error("Failed to load updated member");
  return updated;
}

export async function removeMember(
  db: SystemsDb,
  params: { organizationId: string; memberId: string; actorUserId: string },
): Promise<{ removed: true }> {
  const [target] = await db
    .select()
    .from(members)
    .where(and(eq(members.id, params.memberId), eq(members.organizationId, params.organizationId)))
    .limit(1);
  if (!target) throw DomainError.notFound("Member not found");
  if (target.userId === params.actorUserId) {
    throw DomainError.validation("You cannot remove yourself from the organization");
  }
  if (parseRoles(target.role).includes("owner") && (await ownerCount(db, params.organizationId)) <= 1) {
    throw DomainError.validation("An organization must keep at least one owner");
  }
  await db.delete(members).where(eq(members.id, target.id));
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "member.removed",
    resourceType: "member",
    resourceId: target.id,
    metadata: { userId: target.userId, role: target.role },
  });
  return { removed: true };
}

export async function countPendingInvitations(db: SystemsDb, organizationId: string): Promise<number> {
  const [row] = await db
    .select({ value: count() })
    .from(invitations)
    .where(and(eq(invitations.organizationId, organizationId), eq(invitations.status, "pending")));
  return row?.value ?? 0;
}

export async function updateOrganization(
  db: SystemsDb,
  params: { organizationId: string; name?: string; slug?: string; actorUserId: string },
): Promise<OrganizationSummary> {
  const current = await getOrganization(db, params.organizationId);
  if (!current) throw DomainError.notFound("Organization not found");
  const membership = await getMembership(db, params.organizationId, params.actorUserId);
  if (!membership) throw DomainError.forbidden("You are not a member of this organization");
  const patch: Partial<typeof organizations.$inferInsert> = {};
  if (params.name !== undefined) patch.name = params.name.trim();
  if (params.slug !== undefined) {
    const slug = params.slug.trim().toLowerCase();
    if (slug !== current.slug) {
      if (isPersonalOrganizationId(params.organizationId)) {
        throw DomainError.validation("The personal organization slug cannot be changed");
      }
      const [conflict] = await db
        .select({ id: organizations.id })
        .from(organizations)
        .where(eq(organizations.slug, slug))
        .limit(1);
      if (conflict) throw DomainError.conflict(`Organization slug "${slug}" is already taken`);
      patch.slug = slug;
    }
  }
  if (Object.keys(patch).length === 0) return toOrganizationSummary(current, membership.role);
  const [updated] = await db
    .update(organizations)
    .set(patch)
    .where(eq(organizations.id, params.organizationId))
    .returning();
  if (!updated) throw DomainError.notFound("Organization not found");
  await recordAudit(db, {
    organizationId: updated.id,
    actorUserId: params.actorUserId,
    action: "organization.updated",
    resourceType: "organization",
    resourceId: updated.id,
    metadata: { from: { name: current.name, slug: current.slug }, to: { name: updated.name, slug: updated.slug } },
  });
  return toOrganizationSummary(updated, membership.role);
}

export async function leaveOrganization(
  db: SystemsDb,
  params: { organizationId: string; userId: string },
): Promise<{ left: true }> {
  const membership = await getMembership(db, params.organizationId, params.userId);
  if (!membership) throw DomainError.notFound("Membership not found");
  if (parseRoles(membership.role).includes("owner") && (await ownerCount(db, params.organizationId)) <= 1) {
    throw DomainError.validation("Transfer ownership before leaving: an organization must keep at least one owner");
  }
  const orgTeams = await db
    .select({ id: teams.id })
    .from(teams)
    .where(eq(teams.organizationId, params.organizationId));
  await db.delete(members).where(eq(members.id, membership.id));
  for (const team of orgTeams) {
    await db
      .delete(teamMembers)
      .where(and(eq(teamMembers.teamId, team.id), eq(teamMembers.userId, params.userId)));
  }
  for (const team of orgTeams) {
    const [row] = await db
      .select({ value: count() })
      .from(teamMembers)
      .where(eq(teamMembers.teamId, team.id));
    await db
      .update(teams)
      .set({ memberCount: Number(row?.value ?? 0), updatedAt: new Date() })
      .where(eq(teams.id, team.id));
  }
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.userId,
    action: "organization.member_left",
    resourceType: "member",
    resourceId: membership.id,
    metadata: { role: membership.role },
  });
  return { left: true };
}

export async function deleteOrganization(
  db: SystemsDb,
  params: { organizationId: string; actorUserId: string },
): Promise<{ deleted: true }> {
  const current = await getOrganization(db, params.organizationId);
  if (!current) throw DomainError.notFound("Organization not found");
  if (isPersonalOrganizationId(params.organizationId)) {
    throw DomainError.validation("The personal organization cannot be deleted");
  }
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "organization.deleted",
    resourceType: "organization",
    resourceId: params.organizationId,
    metadata: { name: current.name, slug: current.slug },
  });
  await db.delete(organizations).where(eq(organizations.id, params.organizationId));
  return { deleted: true };
}

export { resolveRolePermissions };
