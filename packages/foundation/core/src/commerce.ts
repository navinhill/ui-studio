import type {
  BillingWebhookRequest,
  CommerceCheckoutRequest,
  CommerceGateway,
  OrderItemSummary,
  OrderSummary,
  ProductPriceSummary,
  ProductSummary,
} from "@navin_hill/contracts";
import {
  type SystemsDb,
  orderItems,
  orders,
  processedWebhooks,
  productPrices,
  products,
} from "@navin_hill/db";
import { and, desc, eq, inArray } from "drizzle-orm";

import { recordAudit } from "./audit.ts";
import { DomainError } from "./errors.ts";
import { newId, slugify } from "./ids.ts";

type ProductRow = typeof products.$inferSelect;
type PriceRow = typeof productPrices.$inferSelect;
type OrderRow = typeof orders.$inferSelect;
type OrderItemRow = typeof orderItems.$inferSelect;

function toPrice(row: PriceRow): ProductPriceSummary {
  return {
    id: row.id,
    productId: row.productId,
    currency: row.currency,
    amount: row.amount,
    interval: row.interval as ProductPriceSummary["interval"],
    providerPriceId: row.providerPriceId,
    active: row.active,
  };
}

function toProduct(row: ProductRow, prices: PriceRow[]): ProductSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    name: row.name,
    slug: row.slug,
    description: row.description,
    status: row.status,
    prices: prices.map(toPrice),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toOrderItem(row: OrderItemRow): OrderItemSummary {
  return {
    id: row.id,
    productId: row.productId,
    priceId: row.priceId,
    name: row.name,
    quantity: row.quantity,
    unitAmount: row.unitAmount,
    total: row.total,
  };
}

function toOrder(row: OrderRow, items: OrderItemRow[]): OrderSummary {
  return {
    id: row.id,
    organizationId: row.organizationId,
    customerEmail: row.customerEmail,
    customerUserId: row.customerUserId,
    status: row.status,
    currency: row.currency,
    subtotal: row.subtotal,
    tax: row.tax,
    total: row.total,
    provider: row.provider,
    providerCheckoutId: row.providerCheckoutId,
    providerOrderId: row.providerOrderId,
    items: items.map(toOrderItem),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listProducts(
  db: SystemsDb,
  organizationId: string,
  options: { includeDrafts?: boolean } = {},
): Promise<ProductSummary[]> {
  const productRows = await db
    .select()
    .from(products)
    .where(eq(products.organizationId, organizationId))
    .orderBy(desc(products.createdAt));
  if (productRows.length === 0) return [];
  const priceRows = await db
    .select()
    .from(productPrices)
    .where(
      and(
        eq(productPrices.organizationId, organizationId),
        inArray(productPrices.productId, productRows.map((row) => row.id)),
      ),
    );
  return productRows
    .filter((row) => options.includeDrafts || row.status === "active")
    .map((row) => toProduct(row, priceRows.filter((price) => price.productId === row.id && (options.includeDrafts || price.active))));
}

export async function getProduct(db: SystemsDb, organizationId: string, productId: string): Promise<ProductSummary> {
  const [row] = await db
    .select()
    .from(products)
    .where(and(eq(products.id, productId), eq(products.organizationId, organizationId)))
    .limit(1);
  if (!row) throw DomainError.notFound("Product not found");
  const priceRows = await db
    .select()
    .from(productPrices)
    .where(and(eq(productPrices.productId, productId), eq(productPrices.organizationId, organizationId)));
  return toProduct(row, priceRows);
}

export async function createProduct(
  db: SystemsDb,
  params: {
    organizationId: string;
    name: string;
    slug?: string;
    description?: string | null;
    status?: string;
    prices: Array<{ currency?: string; amount: number; interval?: "one_time" | "month" | "year"; providerPriceId?: string | null }>;
    actorUserId: string;
  },
): Promise<ProductSummary> {
  const id = newId();
  const baseSlug = params.slug ?? slugify(params.name, `product-${id.slice(0, 8)}`);
  let slug = baseSlug;
  const [existingSlug] = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.organizationId, params.organizationId), eq(products.slug, slug)))
    .limit(1);
  if (existingSlug) {
    if (params.slug) throw DomainError.conflict(`Product slug "${slug}" is already taken`);
    slug = `${baseSlug}-${id.slice(0, 6)}`;
  }
  const [created] = await db
    .insert(products)
    .values({
      id,
      organizationId: params.organizationId,
      name: params.name.trim(),
      slug,
      description: params.description ?? null,
      status: params.status ?? "active",
    })
    .returning();
  if (!created) throw new Error("Failed to create product");
  const priceRows: PriceRow[] = [];
  for (const price of params.prices) {
    const [row] = await db
      .insert(productPrices)
      .values({
        id: newId(),
        organizationId: params.organizationId,
        productId: id,
        currency: (price.currency ?? "usd").toLowerCase(),
        amount: Math.round(price.amount),
        interval: price.interval ?? "one_time",
        providerPriceId: price.providerPriceId ?? null,
      })
      .returning();
    if (row) priceRows.push(row);
  }
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "commerce.product_created",
    resourceType: "commerce",
    resourceId: id,
    metadata: { name: created.name, slug, prices: priceRows.length },
  });
  return toProduct(created, priceRows);
}

export async function updateProduct(
  db: SystemsDb,
  params: {
    organizationId: string;
    productId: string;
    name?: string;
    description?: string | null;
    status?: string;
    prices?: Array<{ currency?: string; amount: number; interval?: "one_time" | "month" | "year"; providerPriceId?: string | null }>;
    actorUserId: string;
  },
): Promise<ProductSummary> {
  await getProduct(db, params.organizationId, params.productId);
  const patch: Partial<typeof products.$inferInsert> = { updatedAt: new Date() };
  if (params.name !== undefined) patch.name = params.name.trim();
  if (params.description !== undefined) patch.description = params.description;
  if (params.status !== undefined) patch.status = params.status;
  const [updated] = await db
    .update(products)
    .set(patch)
    .where(and(eq(products.id, params.productId), eq(products.organizationId, params.organizationId)))
    .returning();
  if (!updated) throw DomainError.notFound("Product not found");
  if (params.prices) {
    await db
      .update(productPrices)
      .set({ active: false })
      .where(and(eq(productPrices.productId, params.productId), eq(productPrices.organizationId, params.organizationId)));
    for (const price of params.prices) {
      await db.insert(productPrices).values({
        id: newId(),
        organizationId: params.organizationId,
        productId: params.productId,
        currency: (price.currency ?? "usd").toLowerCase(),
        amount: Math.round(price.amount),
        interval: price.interval ?? "one_time",
        providerPriceId: price.providerPriceId ?? null,
      });
    }
  }
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "commerce.product_updated",
    resourceType: "commerce",
    resourceId: params.productId,
    metadata: { name: updated.name, status: updated.status },
  });
  return getProduct(db, params.organizationId, params.productId);
}

export async function deleteProduct(
  db: SystemsDb,
  params: { organizationId: string; productId: string; actorUserId: string },
): Promise<{ deleted: true }> {
  const deleted = await db
    .delete(products)
    .where(and(eq(products.id, params.productId), eq(products.organizationId, params.organizationId)))
    .returning();
  if (deleted.length === 0) throw DomainError.notFound("Product not found");
  await recordAudit(db, {
    organizationId: params.organizationId,
    actorUserId: params.actorUserId,
    action: "commerce.product_deleted",
    resourceType: "commerce",
    resourceId: params.productId,
    metadata: { name: deleted[0]?.name },
  });
  return { deleted: true };
}

export async function listOrders(db: SystemsDb, organizationId: string, limit = 50): Promise<OrderSummary[]> {
  const orderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.organizationId, organizationId))
    .orderBy(desc(orders.createdAt))
    .limit(Math.min(Math.max(limit, 1), 200));
  if (orderRows.length === 0) return [];
  const itemRows = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderRows.map((row) => row.id)));
  return orderRows.map((row) => toOrder(row, itemRows.filter((item) => item.orderId === row.id)));
}

export async function getOrder(db: SystemsDb, organizationId: string, orderId: string): Promise<OrderSummary> {
  const [row] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.organizationId, organizationId)))
    .limit(1);
  if (!row) throw DomainError.notFound("Order not found");
  const itemRows = await db.select().from(orderItems).where(eq(orderItems.orderId, row.id));
  return toOrder(row, itemRows);
}

/**
 * Creates a pending order from active catalog prices and opens a provider checkout session.
 * Money is computed in integer minor units; the provider must charge exactly these prices.
 */
export async function createCommerceCheckout(
  db: SystemsDb,
  gateway: CommerceGateway,
  params: {
    organizationId: string;
    items: Array<{ priceId: string; quantity: number }>;
    customerEmail?: string;
    customerUserId?: string | null;
    successUrl: string;
    cancelUrl: string;
  },
): Promise<{ order: OrderSummary; session: { id: string; url: string; provider: string } }> {
  const priceIds = params.items.map((item) => item.priceId);
  const priceRows = await db
    .select({ price: productPrices, product: products })
    .from(productPrices)
    .innerJoin(products, eq(productPrices.productId, products.id))
    .where(
      and(
        eq(productPrices.organizationId, params.organizationId),
        eq(products.organizationId, params.organizationId),
        inArray(productPrices.id, priceIds),
      ),
    );
  const lineItems = params.items.map((item) => {
    const found = priceRows.find((row) => row.price.id === item.priceId);
    if (!found) throw DomainError.validation(`Price "${item.priceId}" is not available`);
    if (!found.price.active || found.product.status !== "active") {
      throw DomainError.validation(`Price "${item.priceId}" is not active`);
    }
    if (item.quantity < 1 || item.quantity > 1000) throw DomainError.validation("Quantity must be between 1 and 1000");
    return {
      priceId: found.price.id,
      providerPriceId: found.price.providerPriceId,
      productId: found.product.id,
      name: found.product.name,
      quantity: item.quantity,
      unitAmount: found.price.amount,
      currency: found.price.currency,
    };
  });
  const currencies = new Set(lineItems.map((item) => item.currency));
  if (currencies.size > 1) throw DomainError.validation("All items in one checkout must share a currency");
  const currency = lineItems[0]?.currency ?? "usd";
  const subtotal = lineItems.reduce((sum, item) => sum + item.unitAmount * item.quantity, 0);
  const orderId = newId();
  await db.insert(orders).values({
    id: orderId,
    organizationId: params.organizationId,
    customerEmail: params.customerEmail?.trim().toLowerCase() ?? null,
    customerUserId: params.customerUserId ?? null,
    status: "pending",
    currency,
    subtotal,
    tax: 0,
    total: subtotal,
    provider: gateway.kind,
  });
  for (const item of lineItems) {
    await db.insert(orderItems).values({
      id: newId(),
      orderId,
      organizationId: params.organizationId,
      productId: item.productId,
      priceId: item.priceId,
      name: item.name,
      quantity: item.quantity,
      unitAmount: item.unitAmount,
      total: item.unitAmount * item.quantity,
    });
  }
  const request: CommerceCheckoutRequest = {
    organizationId: params.organizationId,
    orderId,
    lineItems,
    customerEmail: params.customerEmail,
    successUrl: params.successUrl,
    cancelUrl: params.cancelUrl,
    currency,
    metadata: { orderId, organizationId: params.organizationId },
  };
  try {
    const session = await gateway.createCheckoutSession(request);
    await db
      .update(orders)
      .set({ providerCheckoutId: session.id, updatedAt: new Date() })
      .where(eq(orders.id, orderId));
    await recordAudit(db, {
      organizationId: params.organizationId,
      actorUserId: params.customerUserId ?? null,
      action: "commerce.checkout_started",
      resourceType: "commerce",
      resourceId: orderId,
      metadata: { provider: gateway.kind, sessionId: session.id, total: subtotal, currency },
    });
    return { order: await getOrder(db, params.organizationId, orderId), session };
  } catch (error) {
    await db
      .update(orders)
      .set({ status: "failed", updatedAt: new Date() })
      .where(eq(orders.id, orderId));
    throw error;
  }
}

export async function markOrderPaid(
  db: SystemsDb,
  params: { orderId?: string | null; providerCheckoutId?: string | null; providerOrderId?: string | null; actorType?: "system" | "user" },
): Promise<OrderSummary | null> {
  let row: OrderRow | undefined;
  if (params.orderId) {
    [row] = await db.select().from(orders).where(eq(orders.id, params.orderId)).limit(1);
  } else if (params.providerCheckoutId) {
    [row] = await db
      .select()
      .from(orders)
      .where(eq(orders.providerCheckoutId, params.providerCheckoutId))
      .limit(1);
  }
  if (!row) return null;
  if (params.providerCheckoutId && row.providerCheckoutId && row.providerCheckoutId !== params.providerCheckoutId) return null;
  if (row.status === "paid") return getOrder(db, row.organizationId, row.id);
  await db
    .update(orders)
    .set({
      status: "paid",
      providerOrderId: params.providerOrderId ?? row.providerOrderId,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, row.id));
  await recordAudit(db, {
    organizationId: row.organizationId,
    actorUserId: null,
    actorType: params.actorType ?? "system",
    action: "commerce.order_paid",
    resourceType: "commerce",
    resourceId: row.id,
    metadata: { total: row.total, currency: row.currency, providerOrderId: params.providerOrderId ?? null },
  });
  return getOrder(db, row.organizationId, row.id);
}

export interface CommerceWebhookOutcome {
  received: true;
  duplicate: boolean;
  eventType: string;
  order: OrderSummary | null;
}

/** Verifies + normalizes + idempotently applies a commerce provider webhook. */
export async function handleCommerceWebhook(
  db: SystemsDb,
  gateway: CommerceGateway,
  request: BillingWebhookRequest,
): Promise<CommerceWebhookOutcome> {
  const event = await gateway.parseWebhook(request);
  const [existing] = await db
    .select({ id: processedWebhooks.id })
    .from(processedWebhooks)
    .where(and(eq(processedWebhooks.provider, `commerce:${gateway.kind}`), eq(processedWebhooks.eventId, event.id)))
    .limit(1);
  if (existing) return { received: true, duplicate: true, eventType: event.event.type, order: null };
  let order: OrderSummary | null = null;
  if (event.event.type === "order.paid") {
    order = await markOrderPaid(db, {
      orderId: event.event.orderId ?? null,
      providerCheckoutId: event.event.providerCheckoutId ?? null,
      providerOrderId: event.event.providerOrderId ?? null,
    });
  }
  await db
    .insert(processedWebhooks)
    .values({ id: newId(), provider: `commerce:${gateway.kind}`, eventId: event.id, type: event.event.type })
    .onConflictDoNothing();
  return { received: true, duplicate: false, eventType: event.event.type, order };
}
