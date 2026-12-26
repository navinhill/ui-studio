import type { AuditEventInput } from "@navin_hill/contracts";
import { type SystemsDb, auditEvents } from "@navin_hill/db";
import { desc, eq } from "drizzle-orm";

import { newId } from "./ids.ts";

export interface AuditEventSummary {
  id: string;
  organizationId: string | null;
  actorUserId: string | null;
  actorType: string;
  action: string;
  resourceType: string | null;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

/** Append-only audit event. Every membership/role/invite mutation records one. */
export async function recordAudit(db: SystemsDb, input: AuditEventInput): Promise<void> {
  await db.insert(auditEvents).values({
    id: newId(),
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    actorType: input.actorType ?? "user",
    action: input.action,
    resourceType: input.resourceType ?? null,
    resourceId: input.resourceId ?? null,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    ip: input.ip ?? null,
  });
}

export async function listAuditEvents(
  db: SystemsDb,
  organizationId: string,
  limit = 50,
): Promise<AuditEventSummary[]> {
  const rows = await db
    .select()
    .from(auditEvents)
    .where(eq(auditEvents.organizationId, organizationId))
    .orderBy(desc(auditEvents.createdAt))
    .limit(Math.min(Math.max(limit, 1), 200));
  return rows.map((row) => {
    let metadata: Record<string, unknown> | null = null;
    if (row.metadata) {
      try {
        metadata = JSON.parse(row.metadata) as Record<string, unknown>;
      } catch {
        metadata = null;
      }
    }
    return {
      id: row.id,
      organizationId: row.organizationId,
      actorUserId: row.actorUserId,
      actorType: row.actorType,
      action: row.action,
      resourceType: row.resourceType,
      resourceId: row.resourceId,
      metadata,
      createdAt: row.createdAt.toISOString(),
    };
  });
}
