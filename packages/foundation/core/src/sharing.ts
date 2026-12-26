import type {
  ResourceShareSummary,
  ShareLevel,
  ShareSubjectType,
  ShareTuple,
  SharingAdapter,
} from "@navin_hill/contracts";
import { type SystemsDb, resourceShares, teamMembers, teams } from "@navin_hill/db";
import { and, eq } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { newId } from "./ids.ts";

const LEVEL_RANK: Record<ShareLevel, number> = { viewer: 1, editor: 2, admin: 3 };

export function shareLevelAtLeast(actual: ShareLevel | null, minimum: ShareLevel): boolean {
  if (!actual) return false;
  return LEVEL_RANK[actual] >= LEVEL_RANK[minimum];
}

export function maxShareLevel(levels: readonly (ShareLevel | null | undefined)[]): ShareLevel | null {
  let best: ShareLevel | null = null;
  for (const level of levels) {
    if (!level) continue;
    if (!best || LEVEL_RANK[level] > LEVEL_RANK[best]) best = level;
  }
  return best;
}

type ShareRow = typeof resourceShares.$inferSelect;

function toSummary(row: ShareRow): ResourceShareSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    resourceType: row.resourceType,
    resourceId: row.resourceId,
    subjectType: row.subjectType as ShareSubjectType,
    subjectId: row.subjectId,
    level: row.level as ShareLevel,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listResourceShares(
  db: SystemsDb,
  organizationId: string,
  resourceType: string,
  resourceId: string,
): Promise<ResourceShareSummary[]> {
  const rows = await db
    .select()
    .from(resourceShares)
    .where(
      and(
        eq(resourceShares.organizationId, organizationId),
        eq(resourceShares.resourceType, resourceType),
        eq(resourceShares.resourceId, resourceId),
      ),
    );
  return rows.map(toSummary);
}

export async function grantResourceShare(
  db: SystemsDb,
  params: {
    organizationId: string;
    resourceType: string;
    resourceId: string;
    subjectType: ShareSubjectType;
    subjectId: string;
    level: ShareLevel;
    actorUserId: string;
  },
): Promise<ResourceShareSummary> {
  if (params.subjectType === "org" && params.subjectId !== params.organizationId) {
    throw DomainError.validation("Organization shares must target the owning organization");
  }
  const [row] = await db
    .insert(resourceShares)
    .values({
      id: newId(),
      organizationId: params.organizationId,
      resourceType: params.resourceType,
      resourceId: params.resourceId,
      subjectType: params.subjectType,
      subjectId: params.subjectId,
      level: params.level,
      createdBy: params.actorUserId,
    })
    .onConflictDoUpdate({
      target: [
        resourceShares.resourceType,
        resourceShares.resourceId,
        resourceShares.subjectType,
        resourceShares.subjectId,
      ],
      set: { level: params.level },
    })
    .returning();
  if (!row) throw new Error("Failed to grant share");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "share.granted",
    resourceType: params.resourceType,
    resourceId: params.resourceId,
    metadata: { subjectType: params.subjectType, subjectId: params.subjectId, level: params.level },
  });
  return toSummary(row);
}

export async function revokeResourceShare(
  db: SystemsDb,
  params: { organizationId: string; shareId: string; actorUserId: string },
): Promise<{ revoked: true }> {
  const [existing] = await db
    .select()
    .from(resourceShares)
    .where(and(eq(resourceShares.id, params.shareId), eq(resourceShares.organizationId, params.organizationId)))
    .limit(1);
  if (!existing) throw DomainError.notFound("Share not found");
  await db.delete(resourceShares).where(eq(resourceShares.id, params.shareId));
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "share.revoked",
    resourceType: existing.resourceType,
    resourceId: existing.resourceId,
    metadata: { subjectType: existing.subjectType, subjectId: existing.subjectId },
  });
  return { revoked: true };
}

export async function userSubjectIds(
  db: SystemsDb,
  organizationId: string,
  userId: string,
): Promise<{ user: string; teams: string[]; org: string }> {
  const rows = await db
    .select({ teamId: teamMembers.teamId })
    .from(teamMembers)
    .innerJoin(teams, eq(teamMembers.teamId, teams.id))
    .where(and(eq(teamMembers.userId, userId), eq(teams.organizationId, organizationId)));
  return { user: userId, teams: rows.map((row) => row.teamId), org: organizationId };
}

/** Max direct/team/org share level for a user on one resource. */
export async function resolveShareLevel(
  db: SystemsDb,
  params: { organizationId: string; resourceType: string; resourceId: string; userId: string },
): Promise<ShareLevel | null> {
  const subjects = await userSubjectIds(db, params.organizationId, params.userId);
  const rows = await db
    .select({ subjectType: resourceShares.subjectType, subjectId: resourceShares.subjectId, level: resourceShares.level })
    .from(resourceShares)
    .where(
      and(
        eq(resourceShares.organizationId, params.organizationId),
        eq(resourceShares.resourceType, params.resourceType),
        eq(resourceShares.resourceId, params.resourceId),
      ),
    );
  const levels: ShareLevel[] = [];
  for (const row of rows) {
    const matches =
      (row.subjectType === "user" && row.subjectId === subjects.user) ||
      (row.subjectType === "team" && subjects.teams.includes(row.subjectId)) ||
      (row.subjectType === "org" && row.subjectId === subjects.org);
    if (matches) levels.push(row.level as ShareLevel);
  }
  return maxShareLevel(levels);
}

export async function assertShareAccess(
  db: SystemsDb,
  params: {
    organizationId: string;
    resourceType: string;
    resourceId: string;
    userId: string;
    minimum: ShareLevel;
  },
): Promise<ShareLevel> {
  const level = await resolveShareLevel(db, params);
  if (!shareLevelAtLeast(level, params.minimum)) {
    throw DomainError.forbidden("You do not have access to this resource");
  }
  return level ?? params.minimum;
}

/** Tables-backed SharingAdapter (default). OpenFGA can replace it without touching features. */
export function createTablesSharingAdapter(db: SystemsDb): SharingAdapter {
  return {
    kind: "tables",
    async write(tuple) {
      await db
        .insert(resourceShares)
        .values({
          id: newId(),
          organizationId: tuple.organizationId,
          resourceType: tuple.resourceType,
          resourceId: tuple.resourceId,
          subjectType: tuple.subjectType,
          subjectId: tuple.subjectId,
          level: tuple.level,
        })
        .onConflictDoUpdate({
          target: [
            resourceShares.resourceType,
            resourceShares.resourceId,
            resourceShares.subjectType,
            resourceShares.subjectId,
          ],
          set: { level: tuple.level },
        });
    },
    async remove(tuple) {
      await db
        .delete(resourceShares)
        .where(
          and(
            eq(resourceShares.resourceType, tuple.resourceType),
            eq(resourceShares.resourceId, tuple.resourceId),
            eq(resourceShares.subjectType, tuple.subjectType),
            eq(resourceShares.subjectId, tuple.subjectId),
          ),
        );
    },
    async check(tuple, minimumLevel) {
      if (tuple.subjectType === "user") {
        const level = await resolveShareLevel(db, {
          organizationId: tuple.organizationId,
          resourceType: tuple.resourceType,
          resourceId: tuple.resourceId,
          userId: tuple.subjectId,
        });
        return shareLevelAtLeast(level, minimumLevel);
      }
      const [row] = await db
        .select({ level: resourceShares.level })
        .from(resourceShares)
        .where(
          and(
            eq(resourceShares.resourceType, tuple.resourceType),
            eq(resourceShares.resourceId, tuple.resourceId),
            eq(resourceShares.subjectType, tuple.subjectType),
            eq(resourceShares.subjectId, tuple.subjectId),
          ),
        )
        .limit(1);
      return shareLevelAtLeast((row?.level as ShareLevel | undefined) ?? null, minimumLevel);
    },
    async list(organizationId, resourceType, resourceId) {
      const rows = await listResourceShares(db, organizationId, resourceType, resourceId);
      return rows.map<ShareTuple>((row) => ({
        organizationId: row.organizationId,
        resourceType: row.resourceType,
        resourceId: row.resourceId,
        subjectType: row.subjectType,
        subjectId: row.subjectId,
        level: row.level,
      }));
    },
  };
}
