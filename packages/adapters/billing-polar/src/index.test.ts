import assert from "node:assert/strict";
import { test } from "node:test";

import {
  createPolarCommerceGateway,
  createPolarGateway,
  type PolarFetch,
  resolvePolarWebhookSecret,
} from "./index.ts";

const encoder = new TextEncoder();
const ACCESS_TOKEN = "polar_oat_test";
const RAW_SECRET = "polar-test-webhook-secret-raw-utf8";
// Standard Webhooks style key: base64 bytes behind the polar_whs_ prefix.
const KEY_BYTES = new Uint8Array(Array.from({ length: 32 }, (_, index) => (index * 7 + 3) % 256));
const PREFIXED_SECRET = `polar_whs_${Buffer.from(KEY_BYTES).toString("base64")}`;

interface RecordedCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
}

function mockFetch(responder: (call: RecordedCall) => Response | Promise<Response>) {
  const calls: RecordedCall[] = [];
  const fn: PolarFetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const headers: Record<string, string> = {};
    new Headers(init?.headers).forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });
    const call: RecordedCall = {
      url,
      method: init?.method ?? "GET",
      headers,
      body: typeof init?.body === "string" ? init.body : "",
    };
    calls.push(call);
    return responder(call);
  };
  return { fn, calls };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

function toBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

/** Independent Standard Webhooks signer: returns headers for the given body. */
async function signPolar(
  rawBody: string,
  options: { id?: string; timestamp?: number; secret?: string; keyBytes?: Uint8Array<ArrayBuffer> } = {},
): Promise<Record<string, string>> {
  const id = options.id ?? "msg_1";
  const timestamp = String(options.timestamp ?? nowSeconds());
  const keyBytes: Uint8Array<ArrayBuffer> = options.keyBytes ?? new Uint8Array(encoder.encode(options.secret ?? RAW_SECRET));
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(`${id}.${timestamp}.${rawBody}`)),
  );
  return {
    "webhook-id": id,
    "webhook-timestamp": timestamp,
    "webhook-signature": `v1,${toBase64(signature)}`,
  };
}

test("resolvePolarWebhookSecret decodes base64 after prefix and keeps raw UTF-8 otherwise", () => {
  assert.deepEqual(resolvePolarWebhookSecret(PREFIXED_SECRET), KEY_BYTES);
  assert.deepEqual(resolvePolarWebhookSecret(RAW_SECRET), encoder.encode(RAW_SECRET));
  assert.throws(() => resolvePolarWebhookSecret("polar_whs_%%%not-base64%%%"), /secret/i);
  assert.throws(() => resolvePolarWebhookSecret(""), /secret/i);
});

test("billing checkout session posts JSON to /checkouts/ with bearer auth and metadata", async () => {
  const fetchMock = mockFetch(() =>
    jsonResponse({ id: "chk_123", url: "https://polar.sh/checkout/chk_123", customer_id: "cus_polar_1" }),
  );
  const gateway = createPolarGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: PREFIXED_SECRET,
    fetch: fetchMock.fn,
  });
  assert.equal(gateway.kind, "polar");

  const session = await gateway.createCheckoutSession({
    organizationId: "org_1",
    planId: "pro",
    priceId: "prod_price_1",
    successUrl: "https://app.test/billing/success",
    cancelUrl: "https://app.test/billing/cancel",
    customerEmail: "owner@acme.test",
    customerId: null,
    metadata: { source: "upgrade" },
  });

  assert.deepEqual(session, {
    id: "chk_123",
    url: "https://polar.sh/checkout/chk_123",
    provider: "polar",
    customerId: "cus_polar_1",
  });
  const call = fetchMock.calls[0];
  assert.ok(call);
  assert.equal(call.url, "https://api.polar.sh/v1/checkouts/");
  assert.equal(call.method, "POST");
  assert.equal(call.headers.authorization, `Bearer ${ACCESS_TOKEN}`);
  assert.equal(call.headers.accept, "application/json");
  assert.equal(call.headers["content-type"], "application/json");
  assert.deepEqual(JSON.parse(call.body), {
    products: ["prod_price_1"],
    success_url: "https://app.test/billing/success",
    return_url: "https://app.test/billing/cancel",
    metadata: { source: "upgrade", organizationId: "org_1", planId: "pro" },
    customer_email: "owner@acme.test",
  });
});

test("billing checkout passes customer_id, honours apiBase and returns request customer fallback", async () => {
  const fetchMock = mockFetch(() => jsonResponse({ id: "chk_2", url: "https://polar.sh/checkout/chk_2" }));
  const gateway = createPolarGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: PREFIXED_SECRET,
    apiBase: "https://polar.proxy.test/v1/",
    fetch: fetchMock.fn,
  });

  const session = await gateway.createCheckoutSession({
    organizationId: "org_2",
    planId: "starter",
    priceId: "prod_price_2",
    successUrl: "https://app.test/ok",
    cancelUrl: "https://app.test/cancel",
    customerId: "cus_existing",
  });
  assert.equal(session.customerId, "cus_existing");
  const call = fetchMock.calls[0];
  assert.ok(call);
  assert.equal(call.url, "https://polar.proxy.test/v1/checkouts/");
  const body = JSON.parse(call.body);
  assert.equal(body.customer_id, "cus_existing");
  assert.equal(body.customer_email, undefined);
});

test("billing portal session posts customer_id + return_url and prefers customer_portal_url", async () => {
  const fetchMock = mockFetch(() =>
    jsonResponse({ id: "cs_1", customer_portal_url: "https://polar.sh/portal/abc", url: "https://ignored.test" }),
  );
  const gateway = createPolarGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: PREFIXED_SECRET,
    fetch: fetchMock.fn,
  });

  const portal = await gateway.createPortalSession({
    organizationId: "org_1",
    customerId: "cus_polar_1",
    returnUrl: "https://app.test/settings/billing",
  });
  assert.deepEqual(portal, { url: "https://polar.sh/portal/abc", provider: "polar" });
  const call = fetchMock.calls[0];
  assert.ok(call);
  assert.equal(call.url, "https://api.polar.sh/v1/customer-sessions/");
  assert.equal(call.headers.authorization, `Bearer ${ACCESS_TOKEN}`);
  assert.deepEqual(JSON.parse(call.body), {
    customer_id: "cus_polar_1",
    return_url: "https://app.test/settings/billing",
  });

  // Falls back to "url" when customer_portal_url is absent.
  const fallbackFetch = mockFetch(() => jsonResponse({ id: "cs_2", url: "https://polar.sh/portal/fallback" }));
  const fallbackGateway = createPolarGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: PREFIXED_SECRET,
    fetch: fallbackFetch.fn,
  });
  const fallback = await fallbackGateway.createPortalSession({
    organizationId: "org_1",
    customerId: "cus_polar_1",
    returnUrl: "https://app.test/settings/billing",
  });
  assert.equal(fallback.url, "https://polar.sh/portal/fallback");
});

test("Polar API errors surface status and detail", async () => {
  const fetchMock = mockFetch(() => jsonResponse({ error: "invalid_request", detail: "Product not found" }, 404));
  const gateway = createPolarGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: PREFIXED_SECRET,
    fetch: fetchMock.fn,
  });
  await assert.rejects(
    () =>
      gateway.createCheckoutSession({
        organizationId: "org_1",
        planId: "pro",
        priceId: "missing",
        successUrl: "https://app.test/ok",
        cancelUrl: "https://app.test/cancel",
      }),
    /404.*Product not found/,
  );
});

test("parseWebhook verifies Standard Webhooks signatures (prefixed secret, multiple signatures)", async () => {
  const gateway = createPolarGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: PREFIXED_SECRET,
    fetch: mockFetch(() => jsonResponse({})).fn,
  });
  const rawBody = JSON.stringify({
    type: "subscription.created",
    data: {
      id: "sub_1",
      customer_id: "cus_1",
      product_price_id: "prod_price_1",
      status: "active",
      metadata: { organizationId: "org_1", planId: "pro" },
    },
  });
  const headers = await signPolar(rawBody, { id: "msg_abc", keyBytes: KEY_BYTES });

  // Second signature candidate matches; first is bogus. Include an unrelated version too.
  const event = await gateway.parseWebhook({
    rawBody,
    headers: new Headers({
      "Webhook-Id": headers["webhook-id"] ?? "",
      "Webhook-Timestamp": headers["webhook-timestamp"] ?? "",
      "Webhook-Signature": `v1,${toBase64(new Uint8Array(32))} v2,ignored ${headers["webhook-signature"]}`,
    }),
  });
  assert.equal(event.id, "msg_abc");
  assert.equal(event.provider, "polar");
  assert.equal(event.event.type, "subscription.created");
  assert.equal(event.event.rawType, "subscription.created");
  assert.deepEqual(event.event.subscription, {
    provider: "polar",
    customerId: "cus_1",
    subscriptionId: "sub_1",
    priceId: "prod_price_1",
    planId: "pro",
    status: "active",
    seats: null,
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    organizationId: "org_1",
    metadata: { organizationId: "org_1", planId: "pro" },
  });
});

test("parseWebhook accepts raw (unprefixed) secrets and rejects missing/invalid/expired signatures", async () => {
  const gateway = createPolarGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: RAW_SECRET,
    fetch: mockFetch(() => jsonResponse({})).fn,
  });
  const rawBody = JSON.stringify({
    type: "subscription.created",
    data: { id: "sub_raw", customer_id: "cus_raw", status: "active", metadata: {} },
  });
  const validHeaders = await signPolar(rawBody, { id: "msg_raw", secret: RAW_SECRET });
  const ok = await gateway.parseWebhook({ rawBody, headers: validHeaders });
  assert.equal(ok.id, "msg_raw");
  assert.equal(ok.event.type, "subscription.created");

  // Missing headers.
  await assert.rejects(() => gateway.parseWebhook({ rawBody, headers: {} }), /signature/i);
  await assert.rejects(
    () => gateway.parseWebhook({ rawBody, headers: { ...validHeaders, "webhook-signature": "" } }),
    /signature/i,
  );
  // Invalid signature.
  await assert.rejects(
    () => gateway.parseWebhook({ rawBody, headers: { ...validHeaders, "webhook-signature": `v1,${toBase64(new Uint8Array(32))}` } }),
    /signature/i,
  );
  // Tampered body.
  await assert.rejects(
    () => gateway.parseWebhook({ rawBody: `${rawBody} `, headers: validHeaders }),
    /signature/i,
  );
  // Signed with the wrong key.
  const wrongKey = await signPolar(rawBody, { id: "msg_raw", keyBytes: new Uint8Array(32).fill(9) });
  await assert.rejects(() => gateway.parseWebhook({ rawBody, headers: wrongKey }), /signature/i);
  // Expired timestamp (>300s) but valid HMAC.
  const expired = await signPolar(rawBody, { id: "msg_raw", secret: RAW_SECRET, timestamp: nowSeconds() - 301 });
  await assert.rejects(() => gateway.parseWebhook({ rawBody, headers: expired }), /signature/i);
});

test("subscription.updated and revoked/canceled normalize with product metadata fallback", async () => {
  const gateway = createPolarGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: RAW_SECRET,
    fetch: mockFetch(() => jsonResponse({})).fn,
  });
  const parse = async (body: unknown) => {
    const rawBody = JSON.stringify(body);
    return gateway.parseWebhook({ rawBody, headers: await signPolar(rawBody) });
  };

  const updated = await parse({
    type: "subscription.updated",
    data: {
      id: "sub_2",
      customer_id: "cus_2",
      price_id: "prod_price_2",
      status: "past_due",
      seats: 12,
      current_period_end: "2026-12-31T00:00:00.000Z",
      cancel_at_period_end: true,
      metadata: { organizationId: "org_2" },
      product: { metadata: { planId: "enterprise" } },
    },
  });
  assert.equal(updated.event.type, "subscription.updated");
  assert.deepEqual(updated.event.subscription, {
    provider: "polar",
    customerId: "cus_2",
    subscriptionId: "sub_2",
    priceId: "prod_price_2",
    planId: "enterprise",
    status: "past_due",
    seats: 12,
    currentPeriodEnd: "2026-12-31T00:00:00.000Z",
    cancelAtPeriodEnd: true,
    organizationId: "org_2",
    metadata: { organizationId: "org_2" },
  });
  assert.equal(updated.id, "msg_1"); // webhook-id header fallback id

  for (const rawType of ["subscription.revoked", "subscription.canceled"]) {
    const deleted = await parse({
      type: rawType,
      data: {
        id: "sub_3",
        customer_id: "cus_3",
        product_price_id: "prod_price_3",
        status: "canceled",
        ends_at: "2026-11-30T12:00:00.000Z",
        metadata: { organizationId: "org_3", planId: "pro" },
      },
    });
    assert.equal(deleted.event.type, "subscription.deleted");
    assert.equal(deleted.event.rawType, rawType);
    assert.equal(deleted.event.subscription?.currentPeriodEnd, "2026-11-30T12:00:00.000Z");
    assert.equal(deleted.event.subscription?.cancelAtPeriodEnd, false);
    assert.equal(deleted.event.subscription?.planId, "pro");
  }
});

test("billing parseWebhook maps order.paid with planId metadata to checkout.completed, otherwise ignored", async () => {
  const gateway = createPolarGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: RAW_SECRET,
    fetch: mockFetch(() => jsonResponse({})).fn,
  });
  const parse = async (body: unknown) => {
    const rawBody = JSON.stringify(body);
    return gateway.parseWebhook({ rawBody, headers: await signPolar(rawBody) });
  };

  const billingOrder = await parse({
    type: "order.paid",
    data: { id: "ord_1", customer_id: "cus_1", metadata: { organizationId: "org_1", planId: "pro" } },
  });
  assert.deepEqual(billingOrder.event, {
    type: "checkout.completed",
    organizationId: "org_1",
    customerId: "cus_1",
    planId: "pro",
    rawType: "order.paid",
  });

  const commerceOrder = await parse({
    type: "order.paid",
    data: { id: "ord_2", customer_id: "cus_1", metadata: { orderId: "order_local_2" } },
  });
  assert.deepEqual(commerceOrder.event, { type: "ignored", rawType: "order.paid" });

  const other = await parse({ type: "customer.created", data: { id: "cus_new" } });
  assert.deepEqual(other.event, { type: "ignored", rawType: "customer.created" });
});

test("commerce checkout posts products array from providerPriceId ?? priceId and order metadata", async () => {
  const fetchMock = mockFetch(() => jsonResponse({ id: "chk_shop_1", url: "https://polar.sh/checkout/chk_shop_1" }));
  const gateway = createPolarCommerceGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: RAW_SECRET,
    fetch: fetchMock.fn,
  });
  assert.equal(gateway.kind, "polar");

  const session = await gateway.createCheckoutSession({
    organizationId: "org_shop",
    orderId: "order_1",
    customerEmail: "buyer@acme.test",
    successUrl: "https://shop.test/success",
    cancelUrl: "https://shop.test/cancel",
    currency: "usd",
    metadata: { cart: "c_1" },
    lineItems: [
      {
        priceId: "local_1",
        providerPriceId: "prod_1",
        productId: "p1",
        name: "Sticker pack",
        quantity: 1,
        unitAmount: 500,
        currency: "usd",
      },
      {
        priceId: "local_2",
        providerPriceId: null,
        productId: "p2",
        name: "T-shirt",
        quantity: 2,
        unitAmount: 2500,
        currency: "usd",
      },
    ],
  });

  assert.deepEqual(session, { id: "chk_shop_1", url: "https://polar.sh/checkout/chk_shop_1", provider: "polar" });
  const call = fetchMock.calls[0];
  assert.ok(call);
  assert.equal(call.url, "https://api.polar.sh/v1/checkouts/");
  assert.equal(call.headers.authorization, `Bearer ${ACCESS_TOKEN}`);
  assert.deepEqual(JSON.parse(call.body), {
    products: ["prod_1", "local_2"],
    success_url: "https://shop.test/success",
    return_url: "https://shop.test/cancel",
    metadata: { cart: "c_1", orderId: "order_1", organizationId: "org_shop" },
    customer_email: "buyer@acme.test",
  });
});

test("commerce parseWebhook maps order.paid and order.failed, ignores the rest", async () => {
  const gateway = createPolarCommerceGateway({
    accessToken: ACCESS_TOKEN,
    webhookSecret: PREFIXED_SECRET,
    fetch: mockFetch(() => jsonResponse({})).fn,
  });
  const parse = async (body: unknown) => {
    const rawBody = JSON.stringify(body);
    const headers = await signPolar(rawBody, { id: "msg_commerce", keyBytes: KEY_BYTES });
    return gateway.parseWebhook({ rawBody, headers });
  };

  const paid = await parse({
    type: "order.paid",
    data: { id: "ord_1", checkout_id: "chk_1", metadata: { orderId: "order_1" } },
  });
  assert.equal(paid.id, "msg_commerce");
  assert.equal(paid.provider, "polar");
  assert.deepEqual(paid.event, {
    type: "order.paid",
    orderId: "order_1",
    providerOrderId: "ord_1",
    providerCheckoutId: "chk_1",
    rawType: "order.paid",
  });

  const failed = await parse({
    type: "order.failed",
    data: { id: "ord_2", metadata: { orderId: "order_2" } },
  });
  assert.deepEqual(failed.event, {
    type: "order.failed",
    orderId: "order_2",
    providerOrderId: "ord_2",
    providerCheckoutId: null,
    rawType: "order.failed",
  });

  for (const rawType of ["order.created", "order.refunded", "subscription.created"]) {
    const ignored = await parse({ type: rawType, data: { id: "x", metadata: { orderId: "order_x" } } });
    assert.deepEqual(ignored.event, { type: "ignored", rawType });
  }

  // Signature verification also applies to the commerce gateway.
  await assert.rejects(
    () => gateway.parseWebhook({ rawBody: "{}", headers: { "webhook-id": "msg_1", "webhook-timestamp": String(nowSeconds()), "webhook-signature": "v1,AAAA" } }),
    /signature/i,
  );
});
