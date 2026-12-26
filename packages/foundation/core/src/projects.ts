import type { ProjectSummary } from "@navin_hill/contracts";
import { type SystemsDb, projectMembers, projects } from "@navin_hill/db";
import { and, desc, eq } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { newId, slugify } from "./ids.ts";

type ProjectRow = typeof projects.$inferSelect;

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
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.organizationId, organizationId)))
    .limit(1);
  if (!row) throw DomainError.notFound("Project not found");
  return toProjectSummary(row);
}
