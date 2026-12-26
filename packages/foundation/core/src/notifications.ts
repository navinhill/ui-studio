import {
  type AlertInput,
  type MailAdapter,
  MailDeliveryError,
  type NotificationPreferenceSummary,
  type NotificationSummary,
  type OutboxMessageSummary,
  type OutboxStatus,
  type WebhookSender,
} from "@navin_hill/contracts";
import {
  type SystemsDb,
  members,
  notificationOutbox,
  notificationPreferences,
  notifications,
  users,
  webhookEndpoints,
} from "@navin_hill/db";
import { and, asc, desc, eq, inArray, isNull, lte, or } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { newId } from "./ids.ts";
import { parseRoles } from "./permissions.ts";
import { generateToken } from "./tokens.ts";

type NotificationRow = typeof notifications.$inferSelect;
type PreferenceRow = typeof notificationPreferences.$inferSelect;
type OutboxRow = typeof notificationOutbox.$inferSelect;
type WebhookEndpointRow = typeof webhookEndpoints.$inferSelect;

function parseJson<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function toNotification(row: NotificationRow): NotificationSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    userId: row.userId,
    category: row.category,
    title: row.title,
    body: row.body,
    actionUrl: row.actionUrl,
    readAt: row.readAt ? row.readAt.toISOString() : null,
    dismissedAt: row.dismissedAt ? row.dismissedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

function toPreference(row: PreferenceRow): NotificationPreferenceSummary {
  return { category: row.category, inApp: row.inApp, email: row.email, webhook: row.webhook };
}

function toOutboxSummary(row: OutboxRow): OutboxMessageSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    userId: row.userId,
    channel: row.channel as OutboxMessageSummary["channel"],
    recipient: row.recipient,
    template: row.template,
    payload: parseJson<Record<string, unknown> | null>(row.payload, null),
    status: row.status as OutboxStatus,
    attempts: row.attempts,
    maxAttempts: row.maxAttempts,
    availableAt: row.availableAt.toISOString(),
    lastError: row.lastError,
    dedupeKey: row.dedupeKey,
    sentAt: row.sentAt ? row.sentAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export interface WebhookEndpointSummary {
  id: string;
  organizationId: string;
  url: string;
  events: string[];
  active: boolean;
  createdAt: string;
}

function toWebhookEndpoint(row: WebhookEndpointRow): WebhookEndpointSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    url: row.url,
    events: parseJson<string[]>(row.events, []),
    active: row.active,
    createdAt: row.createdAt.toISOString(),
  };
}

/* -------------------------------------------------------------------------- */
/* In-app notifications                                                        */
/* -------------------------------------------------------------------------- */

export async function createNotification(
  db: SystemsDb,
  input: { organizationId: string; userId: string; category?: string; title: string; body?: string | null; actionUrl?: string | null },
): Promise<NotificationSummary> {
  const [created] = await db
    .insert(notifications)
    .values({
      id: newId(),
      organizationId: input.organizationId,
      userId: input.userId,
      category: input.category ?? "general",
      title: input.title,
      body: input.body ?? null,
      actionUrl: input.actionUrl ?? null,
    })
    .returning();
  if (!created) throw new Error("Failed to create notification");
  return toNotification(created);
}

export async function listNotifications(
  db: SystemsDb,
  organizationId: string,
  userId: string,
  options: { includeDismissed?: boolean; limit?: number } = {},
): Promise<NotificationSummary[]> {
  const conditions = [eq(notifications.organizationId, organizationId), eq(notifications.userId, userId)];
  if (!options.includeDismissed) conditions.push(isNull(notifications.dismissedAt));
  const rows = await db
    .select()
    .from(notifications)
    .where(and(...conditions))
    .orderBy(desc(notifications.createdAt))
    .limit(Math.min(Math.max(options.limit ?? 50, 1), 200));
  return rows.map(toNotification);
}

export async function updateNotification(
  db: SystemsDb,
  params: { organizationId: string; userId: string; notificationId: string; read?: boolean; dismissed?: boolean },
): Promise<NotificationSummary> {
  const patch: Partial<typeof notifications.$inferInsert> = {};
  if (params.read !== undefined) patch.readAt = params.read ? new Date() : null;
  if (params.dismissed !== undefined) patch.dismissedAt = params.dismissed ? new Date() : null;
  if (Object.keys(patch).length === 0) throw DomainError.validation("Nothing to update");
  const [updated] = await db
    .update(notifications)
    .set(patch)
    .where(
      and(
        eq(notifications.id, params.notificationId),
        eq(notifications.organizationId, params.organizationId),
        eq(notifications.userId, params.userId),
      ),
    )
    .returning();
  if (!updated) throw DomainError.notFound("Notification not found");
  return toNotification(updated);
}

/* -------------------------------------------------------------------------- */
/* Preferences                                                                 */
/* -------------------------------------------------------------------------- */

export async function listNotificationPreferences(
  db: SystemsDb,
  organizationId: string,
  userId: string,
  categories: readonly string[] = [],
): Promise<NotificationPreferenceSummary[]> {
  const rows = await db
    .select()
    .from(notificationPreferences)
    .where(
      and(
        eq(notificationPreferences.organizationId, organizationId),
        eq(notificationPreferences.userId, userId),
      ),
    );
  const byCategory = new Map(rows.map((row) => [row.category, toPreference(row)]));
  for (const category of categories) {
    if (!byCategory.has(category)) {
      byCategory.set(category, { category, inApp: true, email: true, webhook: true });
    }
  }
  return [...byCategory.values()].sort((a, b) => a.category.localeCompare(b.category));
}

export async function getNotificationPreference(
  db: SystemsDb,
  organizationId: string,
  userId: string,
  category: string,
): Promise<NotificationPreferenceSummary> {
  const [row] = await db
    .select()
    .from(notificationPreferences)
    .where(
      and(
        eq(notificationPreferences.organizationId, organizationId),
        eq(notificationPreferences.userId, userId),
        eq(notificationPreferences.category, category),
      ),
    )
    .limit(1);
  return row ? toPreference(row) : { category, inApp: true, email: true, webhook: true };
}

export async function updateNotificationPreference(
  db: SystemsDb,
  params: {
    organizationId: string;
    userId: string;
    category: string;
    inApp: boolean;
    email: boolean;
    webhook: boolean;
  },
): Promise<NotificationPreferenceSummary> {
  const [row] = await db
    .insert(notificationPreferences)
    .values({
      id: newId(),
      organizationId: params.organizationId,
      userId: params.userId,
      category: params.category,
      inApp: params.inApp,
      email: params.email,
      webhook: params.webhook,
    })
    .onConflictDoUpdate({
      target: [
        notificationPreferences.organizationId,
        notificationPreferences.userId,
        notificationPreferences.category,
      ],
      set: {
        inApp: params.inApp,
        email: params.email,
        webhook: params.webhook,
        updatedAt: new Date(),
      },
    })
    .returning();
  if (!row) throw new Error("Failed to update notification preference");
  return toPreference(row);
}

/* -------------------------------------------------------------------------- */
/* Transactional outbox                                                        */
/* -------------------------------------------------------------------------- */

export async function enqueueOutbox(
  db: SystemsDb,
  input: {
    organizationId?: string | null;
    userId?: string | null;
    channel: "email" | "webhook" | "in_app";
    recipient: string;
    template?: string | null;
    payload?: Record<string, unknown> | null;
    dedupeKey?: string | null;
    availableAt?: Date;
    maxAttempts?: number;
  },
): Promise<{ message: OutboxMessageSummary; deduped: boolean }> {
  const values: typeof notificationOutbox.$inferInsert = {
    id: newId(),
    organizationId: input.organizationId ?? null,
    userId: input.userId ?? null,
    channel: input.channel,
    recipient: input.recipient,
    template: input.template ?? null,
    payload: input.payload ? JSON.stringify(input.payload) : null,
    status: "pending",
    attempts: 0,
    maxAttempts: Math.min(Math.max(input.maxAttempts ?? 5, 1), 25),
    availableAt: input.availableAt ?? new Date(),
    dedupeKey: input.dedupeKey ?? null,
  };
  const inserted = await db.insert(notificationOutbox).values(values).onConflictDoNothing().returning();
  if (inserted[0]) return { message: toOutboxSummary(inserted[0]), deduped: false };
  if (input.dedupeKey) {
    const [existing] = await db
      .select()
      .from(notificationOutbox)
      .where(eq(notificationOutbox.dedupeKey, input.dedupeKey))
      .limit(1);
    if (existing) return { message: toOutboxSummary(existing), deduped: true };
  }
  throw new Error("Failed to enqueue outbox message");
}

export async function listOutbox(
  db: SystemsDb,
  organizationId: string,
  options: { status?: OutboxStatus; limit?: number } = {},
): Promise<OutboxMessageSummary[]> {
  const conditions = [eq(notificationOutbox.organizationId, organizationId)];
  if (options.status) conditions.push(eq(notificationOutbox.status, options.status));
  const rows = await db
    .select()
    .from(notificationOutbox)
    .where(and(...conditions))
    .orderBy(desc(notificationOutbox.createdAt))
    .limit(Math.min(Math.max(options.limit ?? 50, 1), 200));
  return rows.map(toOutboxSummary);
}

export interface EmailRenderInput {
  template: string;
  payload: Record<string, unknown>;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
}

export interface DispatchOutboxDeps {
  mail?: MailAdapter;
  webhookSender?: WebhookSender;
  renderEmail?: (input: EmailRenderInput) => Promise<RenderedEmail> | RenderedEmail;
  defaultFrom?: string;
  now?: Date;
  limit?: number;
  /** Backoff base in seconds (default 30). */
  backoffBaseSeconds?: number;
}

export interface DispatchOutboxResult {
  processed: number;
  sent: number;
  retried: number;
  dead: number;
}

function errorKind(error: unknown): "permanent" | "transient" {
  if (error instanceof MailDeliveryError) return error.kind;
  const kind = (error as { kind?: string } | null)?.kind;
  return kind === "permanent" ? "permanent" : "transient";
}

function retryDelaySeconds(error: unknown, attempts: number, base: number): number {
  const retryAfter = (error as { retryAfterSeconds?: number } | null)?.retryAfterSeconds;
  if (retryAfter && retryAfter > 0) return Math.min(retryAfter, 3600);
  return Math.min(base * 2 ** Math.max(attempts - 1, 0), 3600);
}

async function deliverOutboxRow(
  db: SystemsDb,
  row: OutboxRow,
  deps: DispatchOutboxDeps,
): Promise<void> {
  const payload = parseJson<Record<string, unknown>>(row.payload, {});
  if (row.channel === "in_app") {
    // In-app rows are flushed here to decouple fan-out from request latency.
    if (row.organizationId && row.userId) {
      await createNotification(db, {
        organizationId: row.organizationId,
        userId: row.userId,
        category: typeof payload.category === "string" ? payload.category : "general",
        title: typeof payload.title === "string" ? payload.title : "Notification",
        body: typeof payload.body === "string" ? payload.body : null,
        actionUrl: typeof payload.actionUrl === "string" ? payload.actionUrl : null,
      });
    }
    return;
  }
  if (row.channel === "email") {
    if (!deps.mail) throw new MailDeliveryError("transient", "No mail adapter configured", { provider: "outbox" });
    let rendered: RenderedEmail | null = null;
    if (row.template && deps.renderEmail) rendered = await deps.renderEmail({ template: row.template, payload });
    const subject = rendered?.subject ?? (typeof payload.subject === "string" ? payload.subject : "Notification");
    const html = rendered?.html ?? (typeof payload.html === "string" ? payload.html : undefined);
    const text = rendered?.text ?? (typeof payload.text === "string" ? payload.text : undefined);
    const from = rendered?.from ?? (typeof payload.from === "string" ? payload.from : deps.defaultFrom ?? "Navin <no-reply@navin.local>");
    await deps.mail.send({
      from,
      to: row.recipient,
      subject,
      html,
      text: text ?? (html ? undefined : subject),
      replyTo: rendered?.replyTo ?? (typeof payload.replyTo === "string" ? payload.replyTo : undefined),
    });
    return;
  }
  if (row.channel === "webhook") {
    if (!deps.webhookSender) {
      const error = new MailDeliveryError("transient", "No webhook sender configured", { provider: "outbox" });
      throw error;
    }
    const event = typeof payload.event === "string" ? payload.event : row.template ?? "notification";
    const secret = typeof payload.secret === "string" ? payload.secret : null;
    const headers =
      payload.headers && typeof payload.headers === "object" && !Array.isArray(payload.headers)
        ? (payload.headers as Record<string, string>)
        : undefined;
    const result = await deps.webhookSender.send({
      url: row.recipient,
      event,
      payload: payload.data ?? payload,
      secret,
      headers,
    });
    if (result.status < 200 || result.status >= 300) {
      const transient = result.status === 408 || result.status === 429 || result.status >= 500;
      throw new MailDeliveryError(transient ? "transient" : "permanent", `Webhook responded with ${result.status}`, {
        provider: "webhook",
        statusCode: result.status,
      });
    }
    return;
  }
  throw new MailDeliveryError("permanent", `Unknown outbox channel "${row.channel}"`, { provider: "outbox" });
}

/**
 * Claims and delivers due outbox rows. Safe to run concurrently: each row is claimed with a
 * conditional UPDATE (status = pending -> processing), so two dispatchers cannot double-send.
 */
export async function dispatchOutbox(
  db: SystemsDb,
  deps: DispatchOutboxDeps = {},
): Promise<DispatchOutboxResult> {
  const now = deps.now ?? new Date();
  const limit = Math.min(Math.max(deps.limit ?? 25, 1), 200);
  const baseBackoff = deps.backoffBaseSeconds ?? 30;
  const due = await db
    .select()
    .from(notificationOutbox)
    .where(
      and(
        or(eq(notificationOutbox.status, "pending"), eq(notificationOutbox.status, "failed")),
        lte(notificationOutbox.availableAt, now),
      ),
    )
    .orderBy(asc(notificationOutbox.availableAt))
    .limit(limit);

  const result: DispatchOutboxResult = { processed: 0, sent: 0, retried: 0, dead: 0 };
  for (const candidate of due) {
    const attempts = candidate.attempts + 1;
    const claimed = await db
      .update(notificationOutbox)
      .set({ status: "processing", attempts, updatedAt: new Date(), lastError: null })
      .where(
        and(
          eq(notificationOutbox.id, candidate.id),
          inArray(notificationOutbox.status, ["pending", "failed"]),
          lte(notificationOutbox.availableAt, now),
        ),
      )
      .returning();
    const row = claimed[0];
    if (!row) continue;
    result.processed += 1;
    try {
      await deliverOutboxRow(db, row, deps);
      await db
        .update(notificationOutbox)
        .set({ status: "sent", sentAt: new Date(), updatedAt: new Date(), lastError: null })
        .where(eq(notificationOutbox.id, row.id));
      result.sent += 1;
    } catch (error) {
      const permanent = errorKind(error) === "permanent";
      const exhausted = attempts >= row.maxAttempts;
      const message = error instanceof Error ? error.message : String(error);
      if (permanent || exhausted) {
        await db
          .update(notificationOutbox)
          .set({ status: "dead", lastError: message, updatedAt: new Date() })
          .where(eq(notificationOutbox.id, row.id));
        result.dead += 1;
      } else {
        const delay = retryDelaySeconds(error, attempts, baseBackoff);
        await db
          .update(notificationOutbox)
          .set({
            status: "pending",
            lastError: message,
            availableAt: new Date(now.getTime() + delay * 1000),
            updatedAt: new Date(),
          })
          .where(eq(notificationOutbox.id, row.id));
        result.retried += 1;
      }
    }
  }
  return result;
}

/* -------------------------------------------------------------------------- */
/* High-level notify / webhook endpoints / alerts                              */
/* -------------------------------------------------------------------------- */

export interface NotifyInput {
  organizationId: string;
  userIds: readonly string[];
  category?: string;
  title: string;
  body?: string | null;
  actionUrl?: string | null;
  /** Optional email fan-out (queued through the outbox when the user allows email). */
  email?: { template: string; data?: Record<string, unknown>; dedupeKeyPrefix?: string };
  /** Also dispatch webhook endpoints subscribed to this event. */
  webhookEvent?: string;
  webhookData?: Record<string, unknown>;
}

export async function listWebhookEndpoints(db: SystemsDb, organizationId: string): Promise<WebhookEndpointSummary[]> {
  const rows = await db
    .select()
    .from(webhookEndpoints)
    .where(eq(webhookEndpoints.organizationId, organizationId))
    .orderBy(desc(webhookEndpoints.createdAt));
  return rows.map(toWebhookEndpoint);
}

export async function createWebhookEndpoint(
  db: SystemsDb,
  params: { organizationId: string; url: string; events: string[]; secret?: string; active?: boolean; actorUserId: string },
): Promise<WebhookEndpointSummary & { secret: string }> {
  const secret = params.secret ?? generateToken("whsec");
  const [created] = await db
    .insert(webhookEndpoints)
    .values({
      id: newId(),
      organizationId: params.organizationId,
      url: params.url,
      events: JSON.stringify(params.events.length > 0 ? params.events : ["*"]),
      secret,
      active: params.active ?? true,
      createdBy: params.actorUserId,
    })
    .returning();
  if (!created) throw new Error("Failed to create webhook endpoint");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "webhook.created",
    resourceType: "webhook",
    resourceId: created.id,
    metadata: { url: created.url, events: params.events },
  });
  return { ...toWebhookEndpoint(created), secret };
}

export async function deleteWebhookEndpoint(
  db: SystemsDb,
  params: { organizationId: string; endpointId: string; actorUserId: string },
): Promise<{ deleted: true }> {
  const deleted = await db
    .delete(webhookEndpoints)
    .where(and(eq(webhookEndpoints.id, params.endpointId), eq(webhookEndpoints.organizationId, params.organizationId)))
    .returning();
  if (deleted.length === 0) throw DomainError.notFound("Webhook endpoint not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "webhook.deleted",
    resourceType: "webhook",
    resourceId: params.endpointId,
  });
  return { deleted: true };
}

export async function enqueueWebhookEvent(
  db: SystemsDb,
  params: { organizationId: string; event: string; data: Record<string, unknown>; dedupeKeyPrefix?: string },
): Promise<OutboxMessageSummary[]> {
  const rows = await db
    .select()
    .from(webhookEndpoints)
    .where(and(eq(webhookEndpoints.organizationId, params.organizationId), eq(webhookEndpoints.active, true)));
  const queued: OutboxMessageSummary[] = [];
  for (const endpoint of rows) {
    const events = parseJson<string[]>(endpoint.events, ["*"]);
    if (!events.includes("*") && !events.includes(params.event)) continue;
    const { message } = await enqueueOutbox(db, {
      organizationId: params.organizationId,
      channel: "webhook",
      recipient: endpoint.url,
      template: params.event,
      payload: {
        event: params.event,
        data: params.data,
        secret: endpoint.secret,
      },
      dedupeKey: params.dedupeKeyPrefix ? `${params.dedupeKeyPrefix}:${endpoint.id}` : null,
    });
    queued.push(message);
  }
  return queued;
}

/**
 * Fan-out helper used by feature services: creates in-app notifications, queues email when
 * requested and allowed by preferences, and emits webhook events to subscribed endpoints.
 */
export async function notify(db: SystemsDb, input: NotifyInput): Promise<NotificationSummary[]> {
  const created: NotificationSummary[] = [];
  const category = input.category ?? "general";
  for (const userId of input.userIds) {
    const prefs = await getNotificationPreference(db, input.organizationId, userId, category);
    let notification: NotificationSummary | null = null;
    if (prefs.inApp) {
      notification = await createNotification(db, {
        organizationId: input.organizationId,
        userId,
        category,
        title: input.title,
        body: input.body,
        actionUrl: input.actionUrl,
      });
      created.push(notification);
    }
    if (input.email && prefs.email) {
      const [recipient] = await db
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);
      if (recipient?.email) {
        await enqueueOutbox(db, {
          organizationId: input.organizationId,
          userId,
          channel: "email",
          recipient: recipient.email,
          template: input.email.template,
          payload: {
            userId,
            ...(input.email.data ?? {}),
            title: input.title,
            body: input.body ?? undefined,
          },
          dedupeKey: input.email.dedupeKeyPrefix ? `${input.email.dedupeKeyPrefix}:${userId}` : null,
        });
      }
    }
  }
  if (input.webhookEvent) {
    await enqueueWebhookEvent(db, {
      organizationId: input.organizationId,
      event: input.webhookEvent,
      data: { title: input.title, body: input.body ?? null, ...(input.webhookData ?? {}) },
      dedupeKeyPrefix: input.email?.dedupeKeyPrefix ?? undefined,
    });
  }
  return created;
}

export async function notifyOrgAdmins(
  db: SystemsDb,
  organizationId: string,
  input: Omit<NotifyInput, "organizationId" | "userIds"> & { userIds?: readonly string[] },
): Promise<NotificationSummary[]> {
  let userIds = input.userIds;
  if (!userIds) {
    const rows = await db
      .select({ userId: members.userId, role: members.role })
      .from(members)
      .where(eq(members.organizationId, organizationId));
    userIds = rows
      .filter((row) => {
        const roles = parseRoles(row.role);
        return roles.includes("owner") || roles.includes("admin");
      })
      .map((row) => row.userId);
  }
  if (userIds.length === 0) return [];
  return notify(db, { ...input, organizationId, userIds });
}

/** Operational alert: in-app + webhook fan-out to org admins + audit entry. */
export async function raiseAlert(
  db: SystemsDb,
  alert: AlertInput,
  options: { dedupeKeyPrefix?: string } = {},
): Promise<NotificationSummary[]> {
  if (!alert.organizationId) {
    await recordAudit(db, {
      organizationId: null,
      actorUserId: null,
      actorType: "system",
      action: "alert.raised",
      resourceType: "alert",
      metadata: { title: alert.title, body: alert.body, severity: alert.severity ?? "info" },
    });
    return [];
  }
  const created = await notifyOrgAdmins(db, alert.organizationId, {
    category: alert.category ?? "alert",
    title: alert.title,
    body: alert.body ?? null,
    actionUrl: alert.actionUrl ?? null,
    webhookEvent: "alert.raised",
    webhookData: { severity: alert.severity ?? "info", ...(alert.metadata ?? {}) },
    email: options.dedupeKeyPrefix
      ? { template: "alert", data: { severity: alert.severity ?? "info", ...(alert.metadata ?? {}) }, dedupeKeyPrefix: options.dedupeKeyPrefix }
      : undefined,
  });
  await recordAudit(db, {
    organizationId: alert.organizationId,
    actorUserId: null,
    actorType: "system",
    action: "alert.raised",
    resourceType: "alert",
    metadata: { title: alert.title, body: alert.body, severity: alert.severity ?? "info", ...(alert.metadata ?? {}) },
  });
  return created;
}
