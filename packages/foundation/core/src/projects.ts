import type {
  ProjectMemberSummary,
  ProjectSummary,
  ShareLevel,
  TaskStatus,
  TaskSummary,
} from "@navin_hill/contracts";
import { hasPermission } from "@navin_hill/contracts";
import {
  type SystemsDb,
  members,
  projectMembers,
  projects,
  tasks,
  users,
} from "@navin_hill/db";
import { and, asc, desc, eq } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { newId, slugify } from "./ids.ts";
import { getOrgAccess, type OrgAccess } from "./session.ts";
import { maxShareLevel, resolveShareLevel } from "./sharing.ts";

type ProjectRow = typeof projects.$inferSelect;
type TaskRow = typeof tasks.$inferSelect;

export type ProjectAccessLevel = "viewer" | "editor" | "admin" | "owner";
const ACCESS_RANK: Record<ProjectAccessLevel, number> = { viewer: 1, editor: 2, admin: 3, owner: 4 };

function toProjectSummary(row: ProjectRow): ProjectSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    name: row.name,
    slug: row.slug,
    description: row.description,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toTaskSummary(row: TaskRow): TaskSummary {
  let labels: string[] = [];
  try {
    const parsed: unknown = JSON.parse(row.labels);
    if (Array.isArray(parsed)) labels = parsed.filter((label): label is string => typeof label === "string");
  } catch {
    labels = [];
  }
  return {
    id: row.id,
    organizationId: row.organizationId,
    projectId: row.projectId,
    title: row.title,
    description: row.description,
    status: row.status as TaskStatus,
    assigneeUserId: row.assigneeUserId,
    labels,
    createdBy: row.createdBy,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function getProjectRow(db: SystemsDb, organizationId: string, projectId: string) {
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.organizationId, organizationId)))
    .limit(1);
  if (!row) throw DomainError.notFound("Project not found");
  return row;
}

export async function listProjects(db: SystemsDb, organizationId: string): Promise<ProjectSummary[]> {
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.organizationId, organizationId))
    .orderBy(desc(projects.updatedAt));
  return rows.map(toProjectSummary);
}

export async function createProject(
  db: SystemsDb,
  params: {
    organizationId: string;
    name: string;
    description?: string | null;
    createdBy: string;
  },
): Promise<ProjectSummary> {
  const id = newId();
  const baseSlug = slugify(params.name, `project-${id.slice(0, 8)}`);
  let slug = baseSlug;
  const [existing] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(and(eq(projects.organizationId, params.organizationId), eq(projects.slug, slug)))
    .limit(1);
  if (existing) slug = `${baseSlug}-${id.slice(0, 6)}`;
  const [created] = await db
    .insert(projects)
    .values({
      id,
      organizationId: params.organizationId,
      name: params.name,
      slug,
      description: params.description ?? null,
      createdBy: params.createdBy,
    })
    .returning();
  if (!created) throw new Error("Failed to create project");
  await db.insert(projectMembers).values({
    id: newId(),
    projectId: created.id,
    organizationId: params.organizationId,
    userId: params.createdBy,
    role: "owner",
  });
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.createdBy,
    action: "project.created",
    resourceType: "project",
    resourceId: created.id,
    metadata: { name: created.name, slug: created.slug },
  });
  return toProjectSummary(created);
}

export async function getProject(
  db: SystemsDb,
  organizationId: string,
  projectId: string,
): Promise<ProjectSummary> {
  return toProjectSummary(await getProjectRow(db, organizationId, projectId));
}

export async function updateProject(
  db: SystemsDb,
  params: {
    organizationId: string;
    projectId: string;
    name?: string;
    description?: string | null;
    status?: string;
    actorUserId: string;
  },
): Promise<ProjectSummary> {
  const current = await getProjectRow(db, params.organizationId, params.projectId);
  const patch: Partial<typeof projects.$inferInsert> = { updatedAt: new Date() };
  if (params.name !== undefined) patch.name = params.name.trim();
  if (params.description !== undefined) patch.description = params.description;
  if (params.status !== undefined) patch.status = params.status;
  const [updated] = await db
    .update(projects)
    .set(patch)
    .where(and(eq(projects.id, params.projectId), eq(projects.organizationId, params.organizationId)))
    .returning();
  if (!updated) throw DomainError.notFound("Project not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "project.updated",
    resourceType: "project",
    resourceId: params.projectId,
    metadata: { from: { name: current.name, status: current.status }, to: { name: updated.name, status: updated.status } },
  });
  return toProjectSummary(updated);
}

export async function deleteProject(
  db: SystemsDb,
  params: { organizationId: string; projectId: string; actorUserId: string },
): Promise<{ deleted: true }> {
  const project = await getProjectRow(db, params.organizationId, params.projectId);
  await db
    .delete(projects)
    .where(and(eq(projects.id, params.projectId), eq(projects.organizationId, params.organizationId)));
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "project.deleted",
    resourceType: "project",
    resourceId: params.projectId,
    metadata: { name: project.name, slug: project.slug },
  });
  return { deleted: true };
}

/* -------------------------------------------------------------------------- */
/* Project membership + resolved access                                        */
/* -------------------------------------------------------------------------- */

export async function listProjectMembers(
  db: SystemsDb,
  organizationId: string,
  projectId: string,
): Promise<ProjectMemberSummary[]> {
  await getProjectRow(db, organizationId, projectId);
  const rows = await db
    .select({
      id: projectMembers.id,
      projectId: projectMembers.projectId,
      userId: projectMembers.userId,
      email: users.email,
      name: users.name,
      role: projectMembers.role,
      createdAt: projectMembers.createdAt,
    })
    .from(projectMembers)
    .innerJoin(users, eq(projectMembers.userId, users.id))
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.organizationId, organizationId)))
    .orderBy(asc(projectMembers.createdAt));
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

async function assertOrgUser(db: SystemsDb, organizationId: string, userId: string) {
  const [row] = await db
    .select({ id: members.id })
    .from(members)
    .where(and(eq(members.organizationId, organizationId), eq(members.userId, userId)))
    .limit(1);
  if (!row) throw DomainError.validation("User is not a member of this organization");
}

export async function addProjectMember(
  db: SystemsDb,
  params: {
    organizationId: string;
    projectId: string;
    userId: string;
    role: "viewer" | "editor" | "owner";
    actorUserId: string;
  },
): Promise<ProjectMemberSummary> {
  await getProjectRow(db, params.organizationId, params.projectId);
  await assertOrgUser(db, params.organizationId, params.userId);
  await db
    .insert(projectMembers)
    .values({
      id: newId(),
      projectId: params.projectId,
      organizationId: params.organizationId,
      userId: params.userId,
      role: params.role,
    })
    .onConflictDoUpdate({
      target: [projectMembers.projectId, projectMembers.userId],
      set: { role: params.role },
    });
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "project.member_added",
    resourceType: "project",
    resourceId: params.projectId,
    metadata: { userId: params.userId, role: params.role },
  });
  const list = await listProjectMembers(db, params.organizationId, params.projectId);
  const member = list.find((item) => item.userId === params.userId);
  if (!member) throw new Error("Failed to load project member");
  return member;
}

export async function removeProjectMember(
  db: SystemsDb,
  params: { organizationId: string; projectId: string; userId: string; actorUserId: string },
): Promise<{ removed: true }> {
  await getProjectRow(db, params.organizationId, params.projectId);
  const [target] = await db
    .select()
    .from(projectMembers)
    .where(and(eq(projectMembers.projectId, params.projectId), eq(projectMembers.userId, params.userId)))
    .limit(1);
  if (!target) throw DomainError.notFound("Project member not found");
  if (target.role === "owner") {
    const owners = await db
      .select({ id: projectMembers.id })
      .from(projectMembers)
      .where(and(eq(projectMembers.projectId, params.projectId), eq(projectMembers.role, "owner")));
    if (owners.length <= 1) throw DomainError.validation("A project must keep at least one owner");
  }
  await db.delete(projectMembers).where(eq(projectMembers.id, target.id));
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "project.member_removed",
    resourceType: "project",
    resourceId: params.projectId,
    metadata: { userId: params.userId },
  });
  return { removed: true };
}

export interface ProjectAccess {
  project: ProjectSummary;
  organizationId: string;
  level: ProjectAccessLevel;
  orgAccess: OrgAccess | null;
  projectRole: string | null;
  shareLevel: ShareLevel | null;
  canRead: boolean;
  canEdit: boolean;
  canShare: boolean;
  canDelete: boolean;
}

/**
 * Resolves effective project access from org role + project membership + resource shares.
 * Org owners/admins manage every project; org members can read; project members and share
 * subjects (user/team/org) get their role/share level.
 */
export async function getProjectAccess(
  db: SystemsDb,
  organizationId: string,
  projectId: string,
  userId: string,
): Promise<ProjectAccess> {
  const project = await getProjectRow(db, organizationId, projectId);
  const orgAccess = await getOrgAccess(db, organizationId, userId);
  const [membership] = await db
    .select({ role: projectMembers.role })
    .from(projectMembers)
    .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)))
    .limit(1);
  const shareLevel = await resolveShareLevel(db, {
    organizationId,
    resourceType: "project",
    resourceId: projectId,
    userId,
  });

  const levels: ProjectAccessLevel[] = [];
  if (membership) {
    const role = membership.role;
    if (role === "owner" || role === "editor" || role === "viewer") levels.push(role);
  }
  if (shareLevel) levels.push(shareLevel === "admin" ? "admin" : shareLevel);
  if (orgAccess) {
    if (hasPermission(orgAccess.permissions, "project:delete") || hasPermission(orgAccess.permissions, "project:share")) {
      levels.push("owner");
    } else if (hasPermission(orgAccess.permissions, "project:update")) {
      levels.push("editor");
    } else if (hasPermission(orgAccess.permissions, "project:read")) {
      levels.push("viewer");
    }
  }
  const best = levels.reduce<ProjectAccessLevel | null>((acc, level) => {
    if (!acc) return level;
    return ACCESS_RANK[level] > ACCESS_RANK[acc] ? level : acc;
  }, null);

  return {
    project: toProjectSummary(project),
    organizationId,
    level: best ?? "viewer",
    orgAccess,
    projectRole: membership?.role ?? null,
    shareLevel,
    canRead: best !== null,
    canEdit: best === "editor" || best === "admin" || best === "owner",
    canShare: best === "admin" || best === "owner",
    canDelete: best === "owner",
  };
}

export async function assertProjectAccess(
  db: SystemsDb,
  params: { organizationId: string; projectId: string; userId: string; minimum: ProjectAccessLevel },
): Promise<ProjectAccess> {
  const access = await getProjectAccess(db, params.organizationId, params.projectId, params.userId);
  if (!access.canRead || ACCESS_RANK[access.level] < ACCESS_RANK[params.minimum]) {
    throw DomainError.forbidden("You do not have access to this project");
  }
  return access;
}

/** Batch helper for listing only projects a user can read. */
export async function listAccessibleProjects(
  db: SystemsDb,
  organizationId: string,
  userId: string,
): Promise<ProjectSummary[]> {
  const all = await listProjects(db, organizationId);
  const out: ProjectSummary[] = [];
  for (const project of all) {
    const access = await getProjectAccess(db, organizationId, project.id, userId);
    if (access.canRead) out.push(project);
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/* Tasks                                                                       */
/* -------------------------------------------------------------------------- */

export async function listTasks(
  db: SystemsDb,
  organizationId: string,
  projectId: string,
  filters: { status?: TaskStatus; assigneeUserId?: string } = {},
): Promise<TaskSummary[]> {
  await getProjectRow(db, organizationId, projectId);
  const conditions = [eq(tasks.organizationId, organizationId), eq(tasks.projectId, projectId)];
  if (filters.status) conditions.push(eq(tasks.status, filters.status));
  if (filters.assigneeUserId) conditions.push(eq(tasks.assigneeUserId, filters.assigneeUserId));
  const rows = await db
    .select()
    .from(tasks)
    .where(and(...conditions))
    .orderBy(asc(tasks.createdAt));
  return rows.map(toTaskSummary);
}

export async function createTask(
  db: SystemsDb,
  params: {
    organizationId: string;
    projectId: string;
    title: string;
    description?: string | null;
    status?: TaskStatus;
    assigneeUserId?: string | null;
    labels?: string[];
    createdBy: string;
  },
): Promise<TaskSummary> {
  await getProjectRow(db, params.organizationId, params.projectId);
  if (params.assigneeUserId) await assertOrgUser(db, params.organizationId, params.assigneeUserId);
  const [created] = await db
    .insert(tasks)
    .values({
      id: newId(),
      organizationId: params.organizationId,
      projectId: params.projectId,
      title: params.title.trim(),
      description: params.description ?? null,
      status: params.status ?? "todo",
      assigneeUserId: params.assigneeUserId ?? null,
      labels: JSON.stringify(params.labels ?? []),
      createdBy: params.createdBy,
    })
    .returning();
  if (!created) throw new Error("Failed to create task");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.createdBy,
    action: "task.created",
    resourceType: "task",
    resourceId: created.id,
    metadata: { projectId: params.projectId, title: created.title },
  });
  return toTaskSummary(created);
}

export async function updateTask(
  db: SystemsDb,
  params: {
    organizationId: string;
    projectId: string;
    taskId: string;
    title?: string;
    description?: string | null;
    status?: TaskStatus;
    assigneeUserId?: string | null;
    labels?: string[];
    actorUserId: string;
  },
): Promise<TaskSummary> {
  await getProjectRow(db, params.organizationId, params.projectId);
  const [current] = await db
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.id, params.taskId),
        eq(tasks.projectId, params.projectId),
        eq(tasks.organizationId, params.organizationId),
      ),
    )
    .limit(1);
  if (!current) throw DomainError.notFound("Task not found");
  if (params.assigneeUserId) await assertOrgUser(db, params.organizationId, params.assigneeUserId);
  const patch: Partial<typeof tasks.$inferInsert> = { updatedAt: new Date() };
  if (params.title !== undefined) patch.title = params.title.trim();
  if (params.description !== undefined) patch.description = params.description;
  if (params.status !== undefined) patch.status = params.status;
  if (params.assigneeUserId !== undefined) patch.assigneeUserId = params.assigneeUserId;
  if (params.labels !== undefined) patch.labels = JSON.stringify(params.labels);
  const [updated] = await db.update(tasks).set(patch).where(eq(tasks.id, params.taskId)).returning();
  if (!updated) throw DomainError.notFound("Task not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "task.updated",
    resourceType: "task",
    resourceId: params.taskId,
    metadata: { projectId: params.projectId, status: updated.status },
  });
  return toTaskSummary(updated);
}

export async function deleteTask(
  db: SystemsDb,
  params: { organizationId: string; projectId: string; taskId: string; actorUserId: string },
): Promise<{ deleted: true }> {
  await getProjectRow(db, params.organizationId, params.projectId);
  const deleted = await db
    .delete(tasks)
    .where(
      and(
        eq(tasks.id, params.taskId),
        eq(tasks.projectId, params.projectId),
        eq(tasks.organizationId, params.organizationId),
      ),
    )
    .returning();
  if (deleted.length === 0) throw DomainError.notFound("Task not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "task.deleted",
    resourceType: "task",
    resourceId: params.taskId,
    metadata: { projectId: params.projectId },
  });
  return { deleted: true };
}

export { maxShareLevel };
