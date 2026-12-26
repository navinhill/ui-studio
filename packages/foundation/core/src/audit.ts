import type { AuditEventInput, AuditEventSummary } from "@navin_hill/contracts";
import { type SystemsDb, auditEvents } from "@navin_hill/db";
import { and, desc, eq, gte, lte, sql, type SQL } from "drizzle-orm";

import { newId } from "./ids.ts";

export type { AuditEventSummary };

function parseMetadata(value: string | null): Record<string, unknown> | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Append-only audit event. Every membership/role/invite/billing/agent mutation records one. */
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

export interface AuditQuery {
  limit?: number;
  action?: string;
  actorUserId?: string;
  resourceType?: string;
  resourceId?: string;
  from?: Date | string;
  to?: Date | string;
}

export async function listAuditEvents(
  db: SystemsDb,
  organizationId: string | null,
  limitOrQuery: number | AuditQuery = 50,
): Promise<AuditEventSummary[]> {
  const query: AuditQuery = typeof limitOrQuery === "number" ? { limit: limitOrQuery } : limitOrQuery;
  const filters: SQL[] = [];
  if (organizationId) filters.push(eq(auditEvents.organizationId, organizationId));
  if (query.action) filters.push(eq(auditEvents.action, query.action));
  if (query.actorUserId) filters.push(eq(auditEvents.actorUserId, query.actorUserId));
  if (query.resourceType) filters.push(eq(auditEvents.resourceType, query.resourceType));
  if (query.resourceId) filters.push(eq(auditEvents.resourceId, query.resourceId));
  if (query.from) filters.push(gte(auditEvents.createdAt, new Date(query.from)));
  if (query.to) filters.push(lte(auditEvents.createdAt, new Date(query.to)));

  const limit = Math.min(Math.max(query.limit ?? 50, 1), 500);
  const rows = await db
    .select()
    .from(auditEvents)
    .where(filters.length > 0 ? and(...filters) : undefined)
    .orderBy(desc(auditEvents.createdAt))
    .limit(limit);
  return rows.map((row) => ({
    id: row.id,
    organizationId: row.organizationId,
    actorUserId: row.actorUserId,
    actorType: row.actorType,
    action: row.action,
    resourceType: row.resourceType,
    resourceId: row.resourceId,
    metadata: parseMetadata(row.metadata),
    ip: row.ip,
    createdAt: row.createdAt.toISOString(),
  }));
}

/** List audit events across all organizations (platform admin only). */
export async function listAllAuditEvents(db: SystemsDb, query: AuditQuery = {}): Promise<AuditEventSummary[]> {
  return listAuditEvents(db, null, query);
}

/** CSV export for compliance hand-off. */
export async function exportAuditEventsCsv(
  db: SystemsDb,
  organizationId: string | null,
  query: AuditQuery = {},
): Promise<string> {
  const events = await listAuditEvents(db, organizationId, { ...query, limit: query.limit ?? 500 });
  const header = ["id", "createdAt", "organizationId", "actorType", "actorUserId", "action", "resourceType", "resourceId", "ip", "metadata"];
  const escape = (value: unknown) => {
    const text = value === null || value === undefined ? "" : typeof value === "string" ? value : JSON.stringify(value);
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const rows = events.map((event) =>
    [event.id, event.createdAt, event.organizationId, event.actorType, event.actorUserId, event.action, event.resourceType, event.resourceId, event.ip, event.metadata]
      .map(escape)
      .join(","),
  );
  return [header.join(","), ...rows].join("\n");
}

/** Count audit events matching a filter (used by health/statistics). */
export async function countAuditEvents(db: SystemsDb, organizationId: string | null): Promise<number> {
  const [row] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(auditEvents)
    .where(organizationId ? eq(auditEvents.organizationId, organizationId) : undefined);
  return Number(row?.value ?? 0);
}
