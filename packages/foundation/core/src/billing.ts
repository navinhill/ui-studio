import type {
  BillingGateway,
  BillingWebhookRequest,
  CheckoutSessionRequest,
  NormalizedBillingEvent,
  PlanDefinition,
  Policy,
  PolicyDecision,
  PortalSessionRequest,
  SubscriptionSnapshot,
} from "@navin_hill/contracts";
import {
  type SystemsDb,
  entitlements,
  members,
  processedWebhooks,
  subscriptions,
  usageRecords,
} from "@navin_hill/db";
import { and, desc, eq, gte, sql } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { newId } from "./ids.ts";
import { allowDecision, definePolicy, denyDecision } from "./policies.ts";

/** Plan catalog type (hosts can extend/replace via options). */
export type { PlanDefinition };

export const DEFAULT_PLANS: readonly PlanDefinition[] = [
  {
    id: "free",
    name: "Free",
    description: "Personal projects and small teams getting started.",
    priceMonthly: 0,
    priceYearly: 0,
    currency: "usd",
    features: { seats: 3, projects: 3, tasks: 50, agents: 0, sso: false, auditRetentionDays: 7 },
    limitations: ["Up to 3 members", "Community support"],
  },
  {
    id: "pro",
    name: "Pro",
    description: "Growing teams that need more projects, agents and integrations.",
    priceMonthly: 2900,
    priceYearly: 29000,
    currency: "usd",
    popular: true,
    features: { seats: 25, projects: 100, tasks: 5000, agents: 10, sso: false, auditRetentionDays: 90 },
    limitations: ["Up to 25 members", "Email support"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Unlimited scale, SSO/SCIM-ready and priority support.",
    priceMonthly: null,
    priceYearly: null,
    currency: "usd",
    features: { seats: 100000, projects: 100000, tasks: 1000000, agents: 1000, sso: true, auditRetentionDays: 3650 },
    limitations: ["Custom seats and terms", "Dedicated support"],
  },
];

export function entitlementValueToString(value: string | number | boolean): string {
  if (typeof value === "boolean") return value ? "true" : "false";
  return String(value);
}

export function parseEntitlementValue(value: string): string | number | boolean {
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return value;
}

export function planEntitlements(plan: PlanDefinition): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [feature, value] of Object.entries(plan.features ?? {})) {
    out[feature] = entitlementValueToString(value);
  }
  return out;
}

export function findPlan(plans: readonly PlanDefinition[], planId: string | null | undefined): PlanDefinition | null {
  if (!planId) return null;
  return plans.find((plan) => plan.id === planId) ?? null;
}

export function resolvePlanForPrice(
  plans: readonly PlanDefinition[],
  priceId: string | null | undefined,
): PlanDefinition | null {
  if (!priceId) return null;
  return (
    plans.find((plan) => plan.priceIds?.month === priceId || plan.priceIds?.year === priceId) ??
    plans.find((plan) => plan.id === priceId) ??
    null
  );
}

export interface BillingContext {
  organizationId: string;
  subscription: SubscriptionSnapshot | null;
  plan: PlanDefinition;
  planId: string;
  /** Effective feature map: plan defaults overridden by stored entitlements/manual grants. */
  entitlements: Record<string, string>;
}

export async function getStoredSubscription(db: SystemsDb, organizationId: string) {
  const [row] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.organizationId, organizationId))
    .limit(1);
  return row ?? null;
}

export async function getBillingContext(
  db: SystemsDb,
  organizationId: string,
  plans: readonly PlanDefinition[] = DEFAULT_PLANS,
): Promise<BillingContext> {
  const sub = await getStoredSubscription(db, organizationId);
  const plan =
    (sub && ["active", "trialing", "past_due"].includes(sub.status) ? findPlan(plans, sub.planId) : null) ??
    findPlan(plans, "free") ??
    plans[0] ?? {
      id: "free",
      name: "Free",
      priceMonthly: 0,
      priceYearly: 0,
      currency: "usd",
      features: {},
    };
  const stored = await db
    .select()
    .from(entitlements)
    .where(eq(entitlements.organizationId, organizationId));
  const effective: Record<string, string> = { ...planEntitlements(plan) };
  const now = Date.now();
  // Manual/override grants (source != "plan") win over plan defaults; stored plan rows
  // (written by applySubscriptionSnapshot) are then applied on top.
  for (const row of stored) {
    if (row.source === "plan") continue;
    if (row.expiresAt && row.expiresAt.getTime() <= now) continue;
    effective[row.feature] = row.value;
  }
  for (const row of stored) {
    if (row.source !== "plan") continue;
    if (row.expiresAt && row.expiresAt.getTime() <= now) continue;
    effective[row.feature] = row.value;
  }
  const subscription: SubscriptionSnapshot | null = sub
    ? {
        provider: sub.provider,
        customerId: sub.customerId,
        subscriptionId: sub.subscriptionId,
        priceId: sub.priceId,
        planId: sub.planId,
        status: sub.status,
        seats: sub.seats,
        currentPeriodEnd: sub.currentPeriodEnd ? sub.currentPeriodEnd.toISOString() : null,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
        organizationId: sub.organizationId,
      }
    : null;
  return { organizationId, subscription, plan, planId: plan.id, entitlements: effective };
}

export async function hasEntitlement(
  db: SystemsDb,
  organizationId: string,
  feature: string,
  plans: readonly PlanDefinition[] = DEFAULT_PLANS,
): Promise<boolean> {
  const context = await getBillingContext(db, organizationId, plans);
  const value = parseEntitlementValue(context.entitlements[feature] ?? "false");
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value > 0;
  return value !== "" && value !== "false";
}

export async function getEntitlementNumber(
  db: SystemsDb,
  organizationId: string,
  feature: string,
  plans: readonly PlanDefinition[] = DEFAULT_PLANS,
): Promise<number | null> {
  const context = await getBillingContext(db, organizationId, plans);
  const value = parseEntitlementValue(context.entitlements[feature] ?? "false");
  return typeof value === "number" ? value : value === true ? Number.POSITIVE_INFINITY : null;
}

export async function requireEntitlement(
  db: SystemsDb,
  organizationId: string,
  feature: string,
  plans: readonly PlanDefinition[] = DEFAULT_PLANS,
): Promise<void> {
  if (!(await hasEntitlement(db, organizationId, feature, plans))) {
    throw DomainError.forbidden(`Your plan does not include "${feature}"`);
  }
}

/** Replace plan-derived entitlements for an org (manual/override rows are preserved). */
async function syncPlanEntitlements(
  db: SystemsDb,
  organizationId: string,
  plan: PlanDefinition,
): Promise<void> {
  await db
    .delete(entitlements)
    .where(and(eq(entitlements.organizationId, organizationId), eq(entitlements.source, "plan")));
  const features = planEntitlements(plan);
  for (const [feature, value] of Object.entries(features)) {
    await db.insert(entitlements).values({
      id: newId(),
      organizationId,
      feature,
      value,
      source: "plan",
    });
  }
}

async function resolveOrganizationForSnapshot(
  db: SystemsDb,
  snapshot: SubscriptionSnapshot,
): Promise<string | null> {
  if (snapshot.organizationId) {
    const [org] = await db
      .select({ id: members.organizationId })
      .from(members)
      .where(eq(members.organizationId, snapshot.organizationId))
      .limit(1);
    const [existingOrg] = org
      ? [org]
      : await db
          .select({ id: subscriptions.organizationId })
          .from(subscriptions)
          .where(eq(subscriptions.organizationId, snapshot.organizationId))
          .limit(1);
    if (existingOrg) return snapshot.organizationId;
  }
  const [bySub] = await db
    .select({ organizationId: subscriptions.organizationId })
    .from(subscriptions)
    .where(eq(subscriptions.subscriptionId, snapshot.subscriptionId))
    .limit(1);
  if (bySub) return bySub.organizationId;
  const [byCustomer] = await db
    .select({ organizationId: subscriptions.organizationId })
    .from(subscriptions)
    .where(eq(subscriptions.customerId, snapshot.customerId))
    .limit(1);
  return byCustomer?.organizationId ?? null;
}

/**
 * Applies a normalized subscription snapshot: upserts the org subscription and replaces
 * plan-derived entitlements. Idempotent; deleted/canceled subscriptions fall back to free.
 */
export async function applySubscriptionSnapshot(
  db: SystemsDb,
  snapshot: SubscriptionSnapshot,
  options: { plans?: readonly PlanDefinition[]; actorType?: "system" | "user" } = {},
): Promise<BillingContext | null> {
  const plans = options.plans ?? DEFAULT_PLANS;
  const organizationId = await resolveOrganizationForSnapshot(db, snapshot);
  if (!organizationId) return null;
  const plan = resolvePlanForPrice(plans, snapshot.priceId) ?? findPlan(plans, snapshot.planId);
  const planId = plan?.id ?? snapshot.planId ?? "free";
  const canceled = snapshot.status === "canceled" && !snapshot.cancelAtPeriodEnd;
  const [existing] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.organizationId, organizationId))
    .limit(1);
  const values = {
    provider: snapshot.provider,
    customerId: snapshot.customerId,
    subscriptionId: snapshot.subscriptionId,
    priceId: snapshot.priceId,
    planId,
    status: snapshot.status,
    seats: snapshot.seats,
    currentPeriodEnd: snapshot.currentPeriodEnd ? new Date(snapshot.currentPeriodEnd) : null,
    cancelAtPeriodEnd: snapshot.cancelAtPeriodEnd,
    metadata: snapshot.metadata ? JSON.stringify(snapshot.metadata) : null,
    updatedAt: new Date(),
  };
  if (existing) {
    await db.update(subscriptions).set(values).where(eq(subscriptions.id, existing.id));
  } else {
    await db.insert(subscriptions).values({ id: newId(), organizationId, ...values });
  }
  const effectivePlan = canceled ? findPlan(plans, "free") ?? plan : plan;
  if (effectivePlan) {
    await syncPlanEntitlements(db, organizationId, effectivePlan);
  } else {
    await db
      .delete(entitlements)
      .where(and(eq(entitlements.organizationId, organizationId), eq(entitlements.source, "plan")));
  }
  await recordAudit(db, {
    organizationId,
    actorUserId: null,
    actorType: options.actorType ?? "system",
    action: "billing.subscription_updated",
    resourceType: "billing",
    resourceId: snapshot.subscriptionId,
    metadata: { provider: snapshot.provider, planId, status: snapshot.status, seats: snapshot.seats, cancelAtPeriodEnd: snapshot.cancelAtPeriodEnd },
  });
  return getBillingContext(db, organizationId, plans);
}

export async function startCheckout(
  db: SystemsDb,
  gateway: BillingGateway,
  params: {
    organizationId: string;
    planId: string;
    interval?: "month" | "year";
    successUrl: string;
    cancelUrl: string;
    customerEmail?: string;
    seats?: number;
    plans?: readonly PlanDefinition[];
  },
) {
  const plans = params.plans ?? DEFAULT_PLANS;
  const plan = findPlan(plans, params.planId);
  if (!plan || plan.id === "free") throw DomainError.validation("Choose a paid plan");
  const interval = params.interval ?? "month";
  const priceId = plan.priceIds?.[interval];
  if (!priceId) {
    throw DomainError.validation(`Plan "${plan.id}" has no configured ${interval} price (set priceIds.${interval})`);
  }
  const sub = await getStoredSubscription(db, params.organizationId);
  const request: CheckoutSessionRequest = {
    organizationId: params.organizationId,
    planId: plan.id,
    priceId,
    successUrl: params.successUrl,
    cancelUrl: params.cancelUrl,
    customerEmail: params.customerEmail,
    customerId: sub?.customerId ?? null,
    seats: params.seats,
    metadata: { organizationId: params.organizationId, planId: plan.id },
  };
  const session = await gateway.createCheckoutSession(request);
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: null,
    actorType: "system",
    action: "billing.checkout_started",
    resourceType: "billing",
    resourceId: session.id,
    metadata: { planId: plan.id, provider: gateway.kind },
  });
  return session;
}

export async function openBillingPortal(
  db: SystemsDb,
  gateway: BillingGateway,
  params: { organizationId: string; returnUrl: string },
) {
  const sub = await getStoredSubscription(db, params.organizationId);
  if (!sub?.customerId) throw DomainError.validation("No billing customer exists for this organization yet");
  const request: PortalSessionRequest = {
    organizationId: params.organizationId,
    customerId: sub.customerId,
    returnUrl: params.returnUrl,
  };
  return gateway.createPortalSession(request);
}

export async function recordUsage(
  db: SystemsDb,
  params: { organizationId: string; metric: string; quantity: number; now?: Date },
) {
  const now = params.now ?? new Date();
  const periodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const periodEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  const [created] = await db
    .insert(usageRecords)
    .values({
      id: newId(),
      organizationId: params.organizationId,
      metric: params.metric,
      quantity: Math.max(0, Math.round(params.quantity)),
      periodStart,
      periodEnd,
    })
    .returning();
  return {
    id: created?.id ?? "",
    metric: params.metric,
    quantity: params.quantity,
    periodStart: periodStart.toISOString(),
    periodEnd: periodEnd.toISOString(),
  };
}

export async function getUsageSummary(
  db: SystemsDb,
  organizationId: string,
  metric: string,
  now = new Date(),
): Promise<{ metric: string; quantity: number; periodStart: string; periodEnd: string }> {
  const periodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const periodEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  const [row] = await db
    .select({ total: sql<number>`coalesce(sum(${usageRecords.quantity}), 0)::int` })
    .from(usageRecords)
    .where(
      and(
        eq(usageRecords.organizationId, organizationId),
        eq(usageRecords.metric, metric),
        gte(usageRecords.createdAt, periodStart),
      ),
    );
  return { metric, quantity: Number(row?.total ?? 0), periodStart: periodStart.toISOString(), periodEnd: periodEnd.toISOString() };
}

export async function listUsage(
  db: SystemsDb,
  organizationId: string,
  limit = 50,
): Promise<Array<{ id: string; metric: string; quantity: number; periodStart: string; periodEnd: string; createdAt: string }>> {
  const rows = await db
    .select()
    .from(usageRecords)
    .where(eq(usageRecords.organizationId, organizationId))
    .orderBy(desc(usageRecords.createdAt))
    .limit(Math.min(Math.max(limit, 1), 200));
  return rows.map((row) => ({
    id: row.id,
    metric: row.metric,
    quantity: row.quantity,
    periodStart: row.periodStart.toISOString(),
    periodEnd: row.periodEnd.toISOString(),
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function checkSeatLimit(
  db: SystemsDb,
  organizationId: string,
  additionalSeats = 1,
  plans: readonly PlanDefinition[] = DEFAULT_PLANS,
): Promise<{ allowed: boolean; current: number; limit: number | null }> {
  const context = await getBillingContext(db, organizationId, plans);
  const [row] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(members)
    .where(eq(members.organizationId, organizationId));
  const current = Number(row?.value ?? 0);
  const rawLimit = parseEntitlementValue(context.entitlements.seats ?? "0");
  const limit = typeof rawLimit === "number" ? rawLimit : rawLimit === true ? Number.POSITIVE_INFINITY : null;
  return { allowed: limit === null ? false : current + additionalSeats <= limit, current, limit };
}

/**
 * Declarative policy: organization must hold an entitlement (e.g. "agents", "sso").
 * Context is a BillingContext (see getBillingContext).
 */
export function entitlementPolicy(
  feature: string,
  options: { id?: string; requiresManualReviewOnDeny?: boolean } = {},
): Policy<BillingContext> {
  return definePolicy<BillingContext>({
    id: options.id ?? `billing.entitlement.${feature}`,
    description: `Requires the "${feature}" entitlement`,
    evaluate(context) {
      const value = parseEntitlementValue(context.entitlements[feature] ?? "false");
      const enabled = typeof value === "boolean" ? value : typeof value === "number" ? value > 0 : value !== "" && value !== "false";
      return enabled
        ? allowDecision(`Plan ${context.planId} includes ${feature}`)
        : denyDecision(`Upgrade required: plan ${context.planId} does not include ${feature}`, {
            requiresManualReview: options.requiresManualReviewOnDeny ?? false,
          });
    },
  });
}

/** Policy: usage metric must stay under the plan feature limit. */
export function usageLimitPolicy(
  metric: string,
  feature = metric,
): Policy<BillingContext & { usage?: number }> {
  return definePolicy<BillingContext & { usage?: number }>({
    id: `billing.usage_limit.${metric}`,
    evaluate(context): PolicyDecision {
      const limitValue = parseEntitlementValue(context.entitlements[feature] ?? "0");
      const limit = typeof limitValue === "number" ? limitValue : 0;
      const usage = context.usage ?? 0;
      return usage < limit
        ? allowDecision(`${usage}/${limit} ${metric} used`)
        : denyDecision(`Plan limit reached for ${metric} (${usage}/${limit})`, { requiresManualReview: true });
    },
  });
}

export interface BillingWebhookOutcome {
  received: true;
  duplicate: boolean;
  eventType: string;
  handled: boolean;
  organizationId?: string | null;
}

/** Verifies + normalizes + idempotently applies a provider billing webhook. */
export async function handleBillingWebhook(
  db: SystemsDb,
  gateway: BillingGateway,
  request: BillingWebhookRequest,
  options: { plans?: readonly PlanDefinition[] } = {},
): Promise<BillingWebhookOutcome> {
  const event = await gateway.parseWebhook(request);
  const existing = await db
    .select({ id: processedWebhooks.id })
    .from(processedWebhooks)
    .where(and(eq(processedWebhooks.provider, gateway.kind), eq(processedWebhooks.eventId, event.id)))
    .limit(1);
  if (existing.length > 0) {
    return { received: true, duplicate: true, eventType: event.event.type, handled: false };
  }
  let organizationId: string | null = event.event.organizationId ?? null;
  let handled = false;
  if (event.event.subscription) {
    const context = await applySubscriptionSnapshot(db, event.event.subscription, { plans: options.plans });
    organizationId = context?.organizationId ?? organizationId;
    handled = context !== null;
  } else if (event.event.type === "checkout.completed" && event.event.organizationId) {
    const [org] = await db
      .select({ id: members.organizationId })
      .from(members)
      .where(eq(members.organizationId, event.event.organizationId))
      .limit(1);
    if (org) {
      await recordAudit(db, {
        organizationId: org.id,
        actorUserId: null,
        actorType: "system",
        action: "billing.checkout_completed",
        resourceType: "billing",
        resourceId: event.id,
        metadata: { provider: gateway.kind, planId: event.event.planId ?? null },
      });
      handled = true;
    }
  } else if (event.event.type === "payment.failed" && event.event.organizationId) {
    organizationId = event.event.organizationId;
    await recordAudit(db, {
      organizationId,
      actorUserId: null,
      actorType: "system",
      action: "billing.payment_failed",
      resourceType: "billing",
      resourceId: event.id,
      metadata: { provider: gateway.kind },
    });
    handled = true;
  }
  await db
    .insert(processedWebhooks)
    .values({ id: newId(), provider: gateway.kind, eventId: event.id, type: event.event.type })
    .onConflictDoNothing();
  return { received: true, duplicate: false, eventType: event.event.type, handled, organizationId };
}

export type { NormalizedBillingEvent };
