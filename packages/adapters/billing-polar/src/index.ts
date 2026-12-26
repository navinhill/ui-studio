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

export type PolarFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export interface PolarGatewayOptions {
  accessToken: string;
  webhookSecret: string;
  /** Polar API base (default "https://api.polar.sh/v1"). */
  apiBase?: string;
  /** Custom fetch implementation (tests, proxies). Defaults to globalThis.fetch. */
  fetch?: PolarFetch;
  /** Clock used for webhook timestamp tolerance checks (defaults to Date.now). */
  now?: () => number;
}

export interface PolarBillingGateway extends BillingGateway {
  readonly kind: "polar";
}

export interface PolarCommerceGateway extends CommerceGateway {
  readonly kind: "polar";
}

const DEFAULT_API_BASE = "https://api.polar.sh/v1";
const SIGNATURE_TOLERANCE_SECONDS = 300;
const encoder = new TextEncoder();

type JsonRecord = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* Standard Webhooks signature verification (Web Crypto HMAC-SHA256)          */
/* -------------------------------------------------------------------------- */

function decodeBase64(value: string): Uint8Array<ArrayBuffer> | null {
  const normalized = value.trim().replace(/-/g, "+").replace(/_/g, "/");
  if (!normalized) return null;
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(padded)) return null;
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  } catch {
    return null;
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= (a[index] ?? 0) ^ (b[index] ?? 0);
  }
  return diff === 0;
}

const SECRET_PREFIXES = ["polar_whs_", "whsec_"] as const;

/**
 * Standard Webhooks secrets are base64-encoded after their provider prefix
 * ("polar_whs_..." / "whsec_..."); unprefixed secrets are used as raw UTF-8.
 */
export function resolvePolarWebhookSecret(webhookSecret: string): Uint8Array<ArrayBuffer> {
  for (const prefix of SECRET_PREFIXES) {
    if (webhookSecret.startsWith(prefix)) {
      const decoded = decodeBase64(webhookSecret.slice(prefix.length));
      if (!decoded || decoded.length === 0) {
        throw new Error("Invalid Polar webhook secret: expected base64 after prefix");
      }
      return decoded;
    }
  }
  if (webhookSecret.length === 0) throw new Error("Invalid Polar webhook secret: empty secret");
  return new Uint8Array(encoder.encode(webhookSecret));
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
export function getPolarHeader(headers: BillingWebhookRequest["headers"], name: string): string | null {
  return readHeader(headers, name);
}

export interface VerifyPolarSignatureOptions {
  rawBody: string;
  webhookId: string | null;
  webhookTimestamp: string | null;
  webhookSignature: string | null;
  webhookSecret: string;
  toleranceSeconds?: number;
  nowMs?: number;
}

/**
 * Verifies Standard Webhooks headers (webhook-id, webhook-timestamp, webhook-signature).
 * Signed content is "${webhook-id}.${webhook-timestamp}.${rawBody}", HMAC-SHA256 base64.
 * The signature header is a space-separated list of "v1,<base64>" entries.
 * Throws an Error whose message contains "signature" when missing, invalid or expired.
 */
export async function verifyPolarWebhookSignature(options: VerifyPolarSignatureOptions): Promise<void> {
  const webhookId = options.webhookId?.trim();
  const timestampRaw = options.webhookTimestamp?.trim();
  const signatureHeader = options.webhookSignature?.trim();
  if (!webhookId || !timestampRaw || !signatureHeader) {
    throw new Error("Missing Polar webhook signature headers");
  }
  if (!/^\d+$/.test(timestampRaw)) throw new Error("Invalid Polar webhook signature timestamp");
  const timestamp = Number(timestampRaw);
  if (!Number.isFinite(timestamp)) throw new Error("Invalid Polar webhook signature timestamp");

  const candidates: string[] = [];
  for (const part of signatureHeader.split(/\s+/)) {
    const separator = part.indexOf(",");
    if (separator <= 0) continue;
    const version = part.slice(0, separator).trim();
    const signature = part.slice(separator + 1).trim();
    if (version === "v1" && signature) candidates.push(signature);
  }
  if (candidates.length === 0) throw new Error("Invalid Polar webhook signature header");

  const keyBytes = resolvePolarWebhookSecret(options.webhookSecret);
  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const expected = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(`${webhookId}.${timestampRaw}.${options.rawBody}`)),
  );
  let matched = false;
  for (const candidate of candidates) {
    const decoded = decodeBase64(candidate);
    if (decoded && constantTimeEqual(decoded, expected)) {
      matched = true;
      break;
    }
  }
  if (!matched) throw new Error("Invalid Polar webhook signature");

  const tolerance = options.toleranceSeconds ?? SIGNATURE_TOLERANCE_SECONDS;
  const nowSeconds = Math.floor((options.nowMs ?? Date.now()) / 1000);
  if (Math.abs(nowSeconds - timestamp) > tolerance) {
    throw new Error("Polar webhook signature timestamp is outside the allowed tolerance (expired)");
  }
}

/** Exposed for tests/tools: signs a payload as Standard Webhooks v1 signature header value. */
export async function signPolarWebhookPayload(
  params: { webhookId: string; timestampSeconds?: number; rawBody: string; webhookSecret: string },
): Promise<string> {
  const timestamp = String(params.timestampSeconds ?? Math.floor(Date.now() / 1000));
  const key = await crypto.subtle.importKey(
    "raw",
    resolvePolarWebhookSecret(params.webhookSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(`${params.webhookId}.${timestamp}.${params.rawBody}`)),
  );
  return `v1,${bytesToBase64(signature)}`;
}

/* -------------------------------------------------------------------------- */
/* Normalization helpers                                                       */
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

interface PolarEventEnvelope {
  id: string | null;
  type: string;
  data: JsonRecord;
}

function parsePolarEvent(rawBody: string): PolarEventEnvelope {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    throw new Error("Invalid Polar webhook payload: body is not valid JSON");
  }
  const envelope = asRecord(parsed);
  if (!envelope) throw new Error("Invalid Polar webhook payload");
  return {
    id: asString(envelope.id),
    type: asString(envelope.type) ?? "",
    data: asRecord(envelope.data) ?? {},
  };
}

/** Maps a raw Polar subscription object to the platform's SubscriptionSnapshot. */
export function normalizePolarSubscription(data: JsonRecord): SubscriptionSnapshot {
  const metadata = stringRecord(data.metadata);
  const product = asRecord(data.product);
  const productMetadata = stringRecord(product?.metadata);
  const customer = asRecord(data.customer);
  return {
    provider: "polar",
    customerId: asString(data.customer_id) ?? asString(customer?.id) ?? "",
    subscriptionId: asString(data.id) ?? "",
    priceId: asString(data.product_price_id) ?? asString(data.price_id) ?? null,
    planId: metadata.planId ?? productMetadata.planId ?? null,
    status: asString(data.status) ?? "unknown",
    seats: asNumber(data.seats) ?? null,
    currentPeriodEnd: toIsoDate(data.current_period_end ?? data.ends_at ?? null),
    cancelAtPeriodEnd: data.cancel_at_period_end === true,
    organizationId: metadata.organizationId ?? null,
    metadata,
  };
}

/** Maps a raw Polar billing event + data object to NormalizedBillingEvent. */
export function normalizePolarBillingEvent(type: string, data: JsonRecord): NormalizedBillingEvent {
  switch (type) {
    case "subscription.created":
      return { type: "subscription.created", subscription: normalizePolarSubscription(data), rawType: type };
    case "subscription.updated":
      return { type: "subscription.updated", subscription: normalizePolarSubscription(data), rawType: type };
    case "subscription.revoked":
    case "subscription.canceled":
    case "subscription.cancelled":
      return { type: "subscription.deleted", subscription: normalizePolarSubscription(data), rawType: type };
    case "order.paid": {
      // Billing checkout completion arrives as order.paid; only meaningful when the
      // checkout metadata identifies a plan (subscription lifecycle then arrives via
      // subscription.* events). Otherwise it is a commerce order and is ignored here.
      const metadata = stringRecord(data.metadata);
      const planId = metadata.planId ?? stringRecord(asRecord(data.product)?.metadata).planId ?? null;
      if (!planId) return { type: "ignored", rawType: type };
      return {
        type: "checkout.completed",
        organizationId: metadata.organizationId ?? null,
        customerId: asString(data.customer_id) ?? asString(asRecord(data.customer)?.id) ?? null,
        planId,
        rawType: type,
      };
    }
    default:
      return { type: "ignored", rawType: type };
  }
}

/** Maps a raw Polar order event + data object to NormalizedCommerceEvent. */
export function normalizePolarCommerceEvent(type: string, data: JsonRecord): NormalizedCommerceEvent {
  const metadata = stringRecord(data.metadata);
  switch (type) {
    case "order.paid":
      return {
        type: "order.paid",
        orderId: metadata.orderId ?? null,
        providerOrderId: asString(data.id),
        providerCheckoutId: asString(data.checkout_id),
        rawType: type,
      };
    case "order.failed":
      return {
        type: "order.failed",
        orderId: metadata.orderId ?? null,
        providerOrderId: asString(data.id),
        providerCheckoutId: asString(data.checkout_id),
        rawType: type,
      };
    default:
      return { type: "ignored", rawType: type };
  }
}

/* -------------------------------------------------------------------------- */
/* Polar REST client                                                           */
/* -------------------------------------------------------------------------- */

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

function createPolarClient(options: PolarGatewayOptions) {
  const apiBase = (options.apiBase ?? DEFAULT_API_BASE).replace(/\/+$/, "");
  const fetchImpl: PolarFetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));

  async function post(path: string, body: Record<string, unknown>): Promise<JsonRecord> {
    let response: Response;
    try {
      response = await fetchImpl(`${apiBase}${path}`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${options.accessToken}`,
          accept: "application/json",
          "content-type": "application/json",
        },
        body: JSON.stringify(body),
      });
    } catch (error) {
      throw new Error(
        `Polar API request failed: ${error instanceof Error ? error.message : String(error)}`,
        { cause: error },
      );
    }
    const { text, payload } = await readResponseBody(response);
    if (!response.ok) {
      const record = asRecord(payload);
      const message =
        asString(record?.detail) ??
        asString(record?.message) ??
        asString(record?.error) ??
        (text.trim() || response.statusText || "Unknown error");
      throw new Error(`Polar API error (${response.status}): ${message}`);
    }
    const record = asRecord(payload);
    if (!record) throw new Error("Polar API returned an invalid JSON response");
    return record;
  }

  return { post };
}

async function verifyPolarRequest(request: BillingWebhookRequest, options: PolarGatewayOptions): Promise<string> {
  const webhookId = readHeader(request.headers, "webhook-id");
  await verifyPolarWebhookSignature({
    rawBody: request.rawBody,
    webhookId,
    webhookTimestamp: readHeader(request.headers, "webhook-timestamp"),
    webhookSignature: readHeader(request.headers, "webhook-signature"),
    webhookSecret: options.webhookSecret,
    nowMs: options.now?.(),
  });
  return webhookId?.trim() ?? "";
}

/* -------------------------------------------------------------------------- */
/* Gateways                                                                    */
/* -------------------------------------------------------------------------- */

/** Polar BillingGateway: subscription checkout, customer portal and Standard Webhooks parsing. */
export function createPolarGateway(options: PolarGatewayOptions): PolarBillingGateway {
  const client = createPolarClient(options);
  return {
    kind: "polar",
    async createCheckoutSession(request: CheckoutSessionRequest): Promise<CheckoutSession> {
      const body: Record<string, unknown> = {
        products: [request.priceId],
        success_url: request.successUrl,
        return_url: request.cancelUrl,
        metadata: { ...(request.metadata ?? {}), organizationId: request.organizationId, planId: request.planId },
      };
      if (request.customerEmail) body.customer_email = request.customerEmail;
      if (request.customerId) body.customer_id = request.customerId;

      const checkout = await client.post("/checkouts/", body);
      const id = asString(checkout.id);
      const url = asString(checkout.url);
      if (!id || !url) throw new Error("Polar checkout session response is missing id or url");
      return {
        id,
        url,
        provider: "polar",
        customerId: asString(checkout.customer_id) ?? request.customerId ?? null,
      };
    },
    async createPortalSession(request: PortalSessionRequest): Promise<PortalSession> {
      const session = await client.post("/customer-sessions/", {
        customer_id: request.customerId,
        return_url: request.returnUrl,
      });
      const url = asString(session.customer_portal_url) ?? asString(session.url);
      if (!url) throw new Error("Polar customer session response is missing customer_portal_url");
      return { url, provider: "polar" };
    },
    async parseWebhook(request: BillingWebhookRequest): Promise<BillingWebhookEvent> {
      const webhookId = await verifyPolarRequest(request, options);
      const event = parsePolarEvent(request.rawBody);
      return {
        id: webhookId || event.id || "",
        provider: "polar",
        event: normalizePolarBillingEvent(event.type, event.data),
      };
    },
  };
}

/** Polar CommerceGateway: one-time order checkout and order webhooks. */
export function createPolarCommerceGateway(options: PolarGatewayOptions): PolarCommerceGateway {
  const client = createPolarClient(options);
  return {
    kind: "polar",
    async createCheckoutSession(request: CommerceCheckoutRequest): Promise<CommerceCheckoutSession> {
      if (!Array.isArray(request.lineItems) || request.lineItems.length === 0) {
        throw new Error("Polar commerce checkout requires at least one line item");
      }
      const body: Record<string, unknown> = {
        products: request.lineItems.map((item) => item.providerPriceId ?? item.priceId),
        success_url: request.successUrl,
        return_url: request.cancelUrl,
        metadata: { ...(request.metadata ?? {}), orderId: request.orderId, organizationId: request.organizationId },
      };
      if (request.customerEmail) body.customer_email = request.customerEmail;

      const checkout = await client.post("/checkouts/", body);
      const id = asString(checkout.id);
      const url = asString(checkout.url);
      if (!id || !url) throw new Error("Polar checkout session response is missing id or url");
      return { id, url, provider: "polar" };
    },
    async parseWebhook(request: BillingWebhookRequest): Promise<CommerceWebhookEvent> {
      const webhookId = await verifyPolarRequest(request, options);
      const event = parsePolarEvent(request.rawBody);
      return {
        id: webhookId || event.id || "",
        provider: "polar",
        event: normalizePolarCommerceEvent(event.type, event.data),
      };
    },
  };
}
