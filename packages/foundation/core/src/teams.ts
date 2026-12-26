import type { TeamSummary } from "@navin_hill/contracts";
import { type SystemsDb, members, teamMembers, teams, users } from "@navin_hill/db";
import { and, asc, eq, sql } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { newId } from "./ids.ts";

type TeamRow = typeof teams.$inferSelect;

function toTeamSummary(row: TeamRow): TeamSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    name: row.name,
    memberCount: row.memberCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt ? row.updatedAt.toISOString() : null,
  };
}

async function getTeamRow(db: SystemsDb, organizationId: string, teamId: string) {
  const [team] = await db
    .select()
    .from(teams)
    .where(and(eq(teams.id, teamId), eq(teams.organizationId, organizationId)))
    .limit(1);
  if (!team) throw DomainError.notFound("Team not found");
  return team;
}

async function syncMemberCount(db: SystemsDb, teamId: string) {
  const [row] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(teamMembers)
    .where(eq(teamMembers.teamId, teamId));
  await db
    .update(teams)
    .set({ memberCount: Number(row?.value ?? 0), updatedAt: new Date() })
    .where(eq(teams.id, teamId));
}

export async function listTeams(db: SystemsDb, organizationId: string): Promise<TeamSummary[]> {
  const rows = await db
    .select()
    .from(teams)
    .where(eq(teams.organizationId, organizationId))
    .orderBy(asc(teams.createdAt));
  return rows.map(toTeamSummary);
}

export async function getTeam(db: SystemsDb, organizationId: string, teamId: string): Promise<TeamSummary> {
  return toTeamSummary(await getTeamRow(db, organizationId, teamId));
}

export async function createTeam(
  db: SystemsDb,
  params: { organizationId: string; name: string; actorUserId: string },
): Promise<TeamSummary> {
  const [created] = await db
    .insert(teams)
    .values({
      id: newId(),
      organizationId: params.organizationId,
      name: params.name.trim(),
      memberCount: 0,
    })
    .returning();
  if (!created) throw new Error("Failed to create team");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "team.created",
    resourceType: "team",
    resourceId: created.id,
    metadata: { name: created.name },
  });
  return toTeamSummary(created);
}

export async function updateTeam(
  db: SystemsDb,
  params: { organizationId: string; teamId: string; name: string; actorUserId: string },
): Promise<TeamSummary> {
  await getTeamRow(db, params.organizationId, params.teamId);
  const [updated] = await db
    .update(teams)
    .set({ name: params.name.trim(), updatedAt: new Date() })
    .where(and(eq(teams.id, params.teamId), eq(teams.organizationId, params.organizationId)))
    .returning();
  if (!updated) throw DomainError.notFound("Team not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "team.updated",
    resourceType: "team",
    resourceId: params.teamId,
    metadata: { name: updated.name },
  });
  return toTeamSummary(updated);
}

export async function deleteTeam(
  db: SystemsDb,
  params: { organizationId: string; teamId: string; actorUserId: string },
): Promise<{ deleted: true }> {
  const team = await getTeamRow(db, params.organizationId, params.teamId);
  await db.delete(teams).where(and(eq(teams.id, params.teamId), eq(teams.organizationId, params.organizationId)));
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "team.deleted",
    resourceType: "team",
    resourceId: params.teamId,
    metadata: { name: team.name },
  });
  return { deleted: true };
}

export interface TeamMemberSummary {
  id: string;
  teamId: string;
  userId: string;
  email: string;
  name: string;
  createdAt: string;
}

export async function listTeamMembers(
  db: SystemsDb,
  organizationId: string,
  teamId: string,
): Promise<TeamMemberSummary[]> {
  await getTeamRow(db, organizationId, teamId);
  const rows = await db
    .select({
      id: teamMembers.id,
      teamId: teamMembers.teamId,
      userId: teamMembers.userId,
      email: users.email,
      name: users.name,
      createdAt: teamMembers.createdAt,
    })
    .from(teamMembers)
    .innerJoin(users, eq(teamMembers.userId, users.id))
    .where(eq(teamMembers.teamId, teamId))
    .orderBy(asc(teamMembers.createdAt));
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

export async function addTeamMember(
  db: SystemsDb,
  params: { organizationId: string; teamId: string; userId: string; actorUserId: string },
): Promise<{ added: boolean }> {
  await getTeamRow(db, params.organizationId, params.teamId);
  const [member] = await db
    .select({ id: members.id })
    .from(members)
    .where(and(eq(members.organizationId, params.organizationId), eq(members.userId, params.userId)))
    .limit(1);
  if (!member) throw DomainError.validation("User is not a member of this organization");
  const inserted = await db
    .insert(teamMembers)
    .values({
      id: newId(),
      teamId: params.teamId,
      userId: params.userId,
      membershipKey: `${params.teamId}:${params.userId}`,
    })
    .onConflictDoNothing()
    .returning();
  if (inserted.length > 0) {
    await syncMemberCount(db, params.teamId);
    await recordAudit(db, {
      organizationId: params.organizationId,
      actorUserId: params.actorUserId,
      action: "team.member_added",
      resourceType: "team",
      resourceId: params.teamId,
      metadata: { userId: params.userId },
    });
  }
  return { added: inserted.length > 0 };
}

export async function removeTeamMember(
  db: SystemsDb,
  params: { organizationId: string; teamId: string; userId: string; actorUserId: string },
): Promise<{ removed: true }> {
  await getTeamRow(db, params.organizationId, params.teamId);
  const removed = await db
    .delete(teamMembers)
    .where(and(eq(teamMembers.teamId, params.teamId), eq(teamMembers.userId, params.userId)))
    .returning();
  if (removed.length > 0) {
    await syncMemberCount(db, params.teamId);
    await recordAudit(db, {
      organizationId: params.organizationId,
      actorUserId: params.actorUserId,
      action: "team.member_removed",
      resourceType: "team",
      resourceId: params.teamId,
      metadata: { userId: params.userId },
    });
  }
  return { removed: true };
}
