import type {
  BillingGateway,
  BillingWebhookEvent,
  BillingWebhookRequest,
  CheckoutSession,
  CheckoutSessionRequest,
  CommerceCheckoutRequest,
  CommerceCheckoutSession,
  CommerceGateway,
  CommerceWebhookEvent,
  NormalizedBillingEvent,
  NormalizedCommerceEvent,
  PortalSession,
  PortalSessionRequest,
  SubscriptionSnapshot,
} from "@navin_hill/contracts";

export type StripeFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export interface StripeGatewayOptions {
  secretKey: string;
  webhookSecret: string;
  /** Stripe REST API base (default "https://api.stripe.com/v1"). */
  apiBase?: string;
  /** Custom fetch implementation (tests, proxies). Defaults to globalThis.fetch. */
  fetch?: StripeFetch;
  /** Clock used for webhook timestamp tolerance checks (defaults to Date.now). */
  now?: () => number;
}

export interface StripeBillingGateway extends BillingGateway {
  readonly kind: "stripe";
}

export interface StripeCommerceGateway extends CommerceGateway {
  readonly kind: "stripe";
}

const DEFAULT_API_BASE = "https://api.stripe.com/v1";
const SIGNATURE_TOLERANCE_SECONDS = 300;
const encoder = new TextEncoder();
const HEX_PATTERN = /^[0-9a-f]+$/i;

type JsonRecord = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* Form encoding (application/x-www-form-urlencoded with bracket notation)     */
/* -------------------------------------------------------------------------- */

function encodeKeyPath(key: string): string {
  // Keep brackets literal (line_items[0][price]) while percent-encoding key segments.
  return key
    .split(/(\[|\])/)
    .map((segment) => (segment === "[" || segment === "]" ? segment : encodeURIComponent(segment)))
    .join("");
}

/**
 * Encodes a nested object as Stripe's bracket form encoding:
 * { line_items: [{ price: "price_1", quantity: 2 }] } -> "line_items[0][price]=price_1&line_items[0][quantity]=2".
 * null/undefined values are omitted; booleans become "true"/"false".
 */
export function encodeStripeForm(input: Record<string, unknown>): string {
  const parts: string[] = [];
  const visit = (key: string, value: unknown): void => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((item, index) => visit(`${key}[${index}]`, item));
      return;
    }
    if (value instanceof Date) {
      parts.push(`${encodeKeyPath(key)}=${encodeURIComponent(value.toISOString())}`);
      return;
    }
    if (typeof value === "object") {
      for (const [childKey, childValue] of Object.entries(value as JsonRecord)) {
        visit(`${key}[${childKey.replace(/[[\]]/g, "")}]`, childValue);
      }
      return;
    }
    parts.push(`${encodeKeyPath(key)}=${encodeURIComponent(String(value))}`);
  };
  for (const [key, value] of Object.entries(input)) visit(key, value);
  return parts.join("&");
}

/* -------------------------------------------------------------------------- */
/* Webhook signature verification (Web Crypto HMAC-SHA256)                    */
/* -------------------------------------------------------------------------- */

function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (const byte of bytes) out += byte.toString(16).padStart(2, "0");
  return out;
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length === 0 || hex.length % 2 !== 0 || !HEX_PATTERN.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let index = 0; index < out.length; index += 1) {
    out[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= (a[index] ?? 0) ^ (b[index] ?? 0);
  }
  return diff === 0;
}

async function hmacSha256(secret: string, payload: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return new Uint8Array(signature);
}

function readHeader(headers: BillingWebhookRequest["headers"], name: string): string | null {
  if (headers instanceof Headers) return headers.get(name);
  const wanted = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === wanted && typeof value === "string") return value;
  }
  return null;
}

/** Case-insensitive header lookup for Headers instances and plain header maps. */
export function getStripeHeader(headers: BillingWebhookRequest["headers"], name: string): string | null {
  return readHeader(headers, name);
}

export interface VerifyStripeSignatureOptions {
  rawBody: string;
  header: string | null;
  webhookSecret: string;
  toleranceSeconds?: number;
  nowMs?: number;
}

/**
 * Verifies the Stripe-Signature header: "t=<unix seconds>,v1=<hex>[,v1=<hex>...]".
 * HMAC-SHA256(webhookSecret, "<t>.<rawBody>") must match one of the v1 signatures.
 * Throws an Error whose message contains "signature" when missing, invalid or expired.
 */
export async function verifyStripeWebhookSignature(options: VerifyStripeSignatureOptions): Promise<void> {
  const header = options.header?.trim();
  if (!header) throw new Error("Missing Stripe signature header");

  let timestamp: number | null = null;
  const candidates: string[] = [];
  for (const part of header.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const separator = trimmed.indexOf("=");
    if (separator <= 0) continue;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    if (key === "t" && value !== "") timestamp = Number(value);
    else if (key === "v1" && value !== "") candidates.push(value);
  }
  if (timestamp === null || !Number.isFinite(timestamp) || candidates.length === 0) {
    throw new Error("Invalid Stripe signature header");
  }

  const expected = await hmacSha256(options.webhookSecret, `${timestamp}.${options.rawBody}`);
  const matched = candidates.some((candidate) => {
    const decoded = hexToBytes(candidate);
    return decoded !== null && constantTimeEqual(decoded, expected);
  });
  if (!matched) throw new Error("Invalid Stripe webhook signature");

  const tolerance = options.toleranceSeconds ?? SIGNATURE_TOLERANCE_SECONDS;
  const nowSeconds = Math.floor((options.nowMs ?? Date.now()) / 1000);
  if (Math.abs(nowSeconds - timestamp) > tolerance) {
    throw new Error("Stripe webhook signature timestamp is outside the allowed tolerance (expired)");
  }
}

/** Exposed for tests/tools: computes the Stripe-Signature header value for a payload. */
export async function signStripeWebhookPayload(
  rawBody: string,
  webhookSecret: string,
  timestampSeconds = Math.floor(Date.now() / 1000),
): Promise<string> {
  const signature = bytesToHex(await hmacSha256(webhookSecret, `${timestampSeconds}.${rawBody}`));
  return `t=${timestampSeconds},v1=${signature}`;
}

/* -------------------------------------------------------------------------- */
/* Stripe REST client                                                          */
/* -------------------------------------------------------------------------- */

function asRecord(value: unknown): JsonRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? (value as JsonRecord) : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function idOf(value: unknown): string | null {
  if (typeof value === "string") return value.length > 0 ? value : null;
  return asString(asRecord(value)?.id);
}

function stringRecord(value: unknown): Record<string, string> {
  const record = asRecord(value);
  if (!record) return {};
  const out: Record<string, string> = {};
  for (const [key, entry] of Object.entries(record)) {
    if (typeof entry === "string") out[key] = entry;
    else if (typeof entry === "number" || typeof entry === "boolean") out[key] = String(entry);
  }
  return out;
}

function toIsoDate(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    const ms = value > 1e12 ? value : value * 1000;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  if (typeof value === "string" && value.trim() !== "") {
    const trimmed = value.trim();
    if (/^\d+(\.\d+)?$/.test(trimmed)) return toIsoDate(Number(trimmed));
    const date = new Date(trimmed);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return null;
}

async function readResponseBody(response: Response): Promise<{ text: string; payload: unknown }> {
  if (typeof response.text === "function") {
    const text = await response.text();
    let payload: unknown = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }
    return { text, payload };
  }
  if (typeof response.json === "function") {
    try {
      return { text: "", payload: await response.json() };
    } catch {
      return { text: "", payload: null };
    }
  }
  return { text: "", payload: null };
}

function createStripeClient(options: StripeGatewayOptions) {
  const apiBase = (options.apiBase ?? DEFAULT_API_BASE).replace(/\/+$/, "");
  const fetchImpl: StripeFetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));

  async function post(path: string, form: Record<string, unknown>): Promise<JsonRecord> {
    let response: Response;
    try {
      response = await fetchImpl(`${apiBase}${path}`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${options.secretKey}`,
          "content-type": "application/x-www-form-urlencoded",
          accept: "application/json",
        },
        body: encodeStripeForm(form),
      });
    } catch (error) {
      throw new Error(
        `Stripe API request failed: ${error instanceof Error ? error.message : String(error)}`,
        { cause: error },
      );
    }
    const { text, payload } = await readResponseBody(response);
    if (!response.ok) {
      const error = asRecord(asRecord(payload)?.error);
      const message = asString(error?.message) ?? (text.trim() || response.statusText || "Unknown error");
      throw new Error(`Stripe API error (${response.status}): ${message}`);
    }
    const record = asRecord(payload);
    if (!record) throw new Error("Stripe API returned an invalid JSON response");
    return record;
  }

  return { post };
}

async function verifyStripeRequest(request: BillingWebhookRequest, options: StripeGatewayOptions): Promise<void> {
  await verifyStripeWebhookSignature({
    rawBody: request.rawBody,
    header: readHeader(request.headers, "stripe-signature"),
    webhookSecret: options.webhookSecret,
    nowMs: options.now?.(),
  });
}

interface StripeEventEnvelope {
  id: string;
  type: string;
  object: JsonRecord;
}

function parseStripeEvent(rawBody: string): StripeEventEnvelope {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    throw new Error("Invalid Stripe webhook payload: body is not valid JSON");
  }
  const envelope = asRecord(parsed);
  if (!envelope) throw new Error("Invalid Stripe webhook payload");
  const data = asRecord(envelope.data);
  return {
    id: asString(envelope.id) ?? "",
    type: asString(envelope.type) ?? "",
    object: asRecord(data?.object) ?? {},
  };
}

/* -------------------------------------------------------------------------- */
/* Billing normalization                                                       */
/* -------------------------------------------------------------------------- */

function normalizeSubscription(subscription: JsonRecord): SubscriptionSnapshot {
  const items = asRecord(subscription.items);
  const data = Array.isArray(items?.data) ? items.data : [];
  const firstItem = asRecord(data[0]);
  const price = asRecord(firstItem?.price);
  const priceId = asString(price?.id) ?? asString(firstItem?.price) ?? asString(firstItem?.price_id) ?? null;
  const metadata = stringRecord(subscription.metadata);
  return {
    provider: "stripe",
    customerId: idOf(subscription.customer) ?? "",
    subscriptionId: asString(subscription.id) ?? "",
    priceId,
    planId: metadata.planId ?? null,
    status: asString(subscription.status) ?? "unknown",
    seats: asNumber(firstItem?.quantity) ?? null,
    currentPeriodEnd: toIsoDate(subscription.current_period_end ?? firstItem?.current_period_end ?? null),
    cancelAtPeriodEnd: subscription.cancel_at_period_end === true,
    organizationId: metadata.organizationId ?? asString(subscription.client_reference_id) ?? null,
    metadata,
  };
}

function invoiceMetadata(invoice: JsonRecord): Record<string, string> {
  const candidates: unknown[] = [
    asRecord(invoice.subscription_details)?.metadata,
    asRecord(asRecord(invoice.parent)?.subscription_details)?.metadata,
    invoice.metadata,
  ];
  const lines = asRecord(invoice.lines);
  if (Array.isArray(lines?.data)) {
    for (const line of lines.data) candidates.push(asRecord(line)?.metadata);
  }
  const merged: Record<string, string> = {};
  for (const candidate of candidates) {
    for (const [key, value] of Object.entries(stringRecord(candidate))) {
      if (!(key in merged)) merged[key] = value;
    }
  }
  return merged;
}

/** Maps a raw Stripe billing event + object to the platform's NormalizedBillingEvent. */
export function normalizeStripeBillingEvent(type: string, object: JsonRecord): NormalizedBillingEvent {
  switch (type) {
    case "customer.subscription.created":
      return { type: "subscription.created", subscription: normalizeSubscription(object), rawType: type };
    case "customer.subscription.updated":
      return { type: "subscription.updated", subscription: normalizeSubscription(object), rawType: type };
    case "customer.subscription.deleted":
      return { type: "subscription.deleted", subscription: normalizeSubscription(object), rawType: type };
    case "checkout.session.completed": {
      const metadata = stringRecord(object.metadata);
      return {
        type: "checkout.completed",
        organizationId: asString(object.client_reference_id) ?? metadata.organizationId ?? null,
        customerId: idOf(object.customer),
        planId: metadata.planId ?? null,
        rawType: type,
      };
    }
    case "invoice.payment_failed": {
      const metadata = invoiceMetadata(object);
      return {
        type: "payment.failed",
        organizationId: metadata.organizationId ?? null,
        customerId: idOf(object.customer),
        planId: metadata.planId ?? null,
        rawType: type,
      };
    }
    default:
      return { type: "ignored", rawType: type };
  }
}

/** Maps a raw Stripe checkout event + session object to the platform's NormalizedCommerceEvent. */
export function normalizeStripeCommerceEvent(type: string, session: JsonRecord): NormalizedCommerceEvent {
  const metadata = stringRecord(session.metadata);
  const base = {
    orderId: asString(session.client_reference_id) ?? metadata.orderId ?? null,
    providerOrderId: idOf(session.payment_intent),
    providerCheckoutId: asString(session.id),
    rawType: type,
  };
  switch (type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      return { type: "order.paid", ...base };
    case "checkout.session.async_payment_failed":
    case "checkout.session.expired":
      return { type: "order.failed", ...base };
    default:
      return { type: "ignored", rawType: type };
  }
}

/* -------------------------------------------------------------------------- */
/* Gateways                                                                    */
/* -------------------------------------------------------------------------- */

/** Stripe BillingGateway: subscription Checkout, Billing Portal and signed webhooks. */
export function createStripeGateway(options: StripeGatewayOptions): StripeBillingGateway {
  const client = createStripeClient(options);
  return {
    kind: "stripe",
    async createCheckoutSession(request: CheckoutSessionRequest): Promise<CheckoutSession> {
      const metadata = { ...(request.metadata ?? {}), organizationId: request.organizationId, planId: request.planId };
      const form: Record<string, unknown> = {
        mode: "subscription",
        line_items: [{ price: request.priceId, quantity: request.seats ?? 1 }],
        success_url: request.successUrl,
        cancel_url: request.cancelUrl,
        client_reference_id: request.organizationId,
        subscription_data: { metadata },
        metadata,
        allow_promotion_codes: true,
      };
      if (request.customerId) form.customer = request.customerId;
      else if (request.customerEmail) form.customer_email = request.customerEmail;

      const session = await client.post("/checkout/sessions", form);
      const id = asString(session.id);
      const url = asString(session.url);
      if (!id || !url) throw new Error("Stripe checkout session response is missing id or url");
      return { id, url, provider: "stripe", customerId: request.customerId ?? null };
    },
    async createPortalSession(request: PortalSessionRequest): Promise<PortalSession> {
      const session = await client.post("/billing_portal/sessions", {
        customer: request.customerId,
        return_url: request.returnUrl,
      });
      const url = asString(session.url);
      if (!url) throw new Error("Stripe billing portal session response is missing url");
      return { url, provider: "stripe" };
    },
    async parseWebhook(request: BillingWebhookRequest): Promise<BillingWebhookEvent> {
      await verifyStripeRequest(request, options);
      const event = parseStripeEvent(request.rawBody);
      return { id: event.id, provider: "stripe", event: normalizeStripeBillingEvent(event.type, event.object) };
    },
  };
}

/** Stripe CommerceGateway: one-time payment Checkout and signed checkout webhooks. */
export function createStripeCommerceGateway(options: StripeGatewayOptions): StripeCommerceGateway {
  const client = createStripeClient(options);
  return {
    kind: "stripe",
    async createCheckoutSession(request: CommerceCheckoutRequest): Promise<CommerceCheckoutSession> {
      if (!Array.isArray(request.lineItems) || request.lineItems.length === 0) {
        throw new Error("Stripe commerce checkout requires at least one line item");
      }
      const metadata = { ...(request.metadata ?? {}), orderId: request.orderId, organizationId: request.organizationId };
      const form: Record<string, unknown> = {
        mode: "payment",
        line_items: request.lineItems.map((item) => ({
          price: item.providerPriceId ?? item.priceId,
          quantity: item.quantity,
        })),
        success_url: request.successUrl,
        cancel_url: request.cancelUrl,
        client_reference_id: request.orderId,
        metadata,
      };
      if (request.customerEmail) form.customer_email = request.customerEmail;

      const session = await client.post("/checkout/sessions", form);
      const id = asString(session.id);
      const url = asString(session.url);
      if (!id || !url) throw new Error("Stripe checkout session response is missing id or url");
      return { id, url, provider: "stripe" };
    },
    async parseWebhook(request: BillingWebhookRequest): Promise<CommerceWebhookEvent> {
      await verifyStripeRequest(request, options);
      const event = parseStripeEvent(request.rawBody);
      return { id: event.id, provider: "stripe", event: normalizeStripeCommerceEvent(event.type, event.object) };
    },
  };
}
