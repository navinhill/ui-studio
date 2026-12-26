import assert from "node:assert/strict";
import { test } from "node:test";

import {
  createStripeCommerceGateway,
  createStripeGateway,
  encodeStripeForm,
  type StripeFetch,
} from "./index.ts";

const encoder = new TextEncoder();
const SECRET_KEY = "sk_test_123";
const WEBHOOK_SECRET = "whsec_test_secret";

interface RecordedCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
}

function mockFetch(responder: (call: RecordedCall) => Response | Promise<Response>) {
  const calls: RecordedCall[] = [];
  const fn: StripeFetch = async (input, init) => {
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

async function hmacHex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payload)));
  return Array.from(signature, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function signatureHeader(rawBody: string, timestamp: number, secret = WEBHOOK_SECRET): Promise<string> {
  return `t=${timestamp},v1=${await hmacHex(secret, `${timestamp}.${rawBody}`)}`;
}

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

test("encodeStripeForm encodes nested objects, arrays, booleans and skips nullish values", () => {
  const encoded = encodeStripeForm({
    mode: "subscription",
    line_items: [{ price: "price_1", quantity: 2 }],
    subscription_data: { metadata: { organizationId: "org 1", planId: "pro" } },
    allow_promotion_codes: true,
    customer: undefined,
    trial: null,
  });
  assert.equal(
    encoded,
    "mode=subscription&line_items[0][price]=price_1&line_items[0][quantity]=2&subscription_data[metadata][organizationId]=org%201&subscription_data[metadata][planId]=pro&allow_promotion_codes=true",
  );
  const parsed = new URLSearchParams(encoded);
  assert.equal(parsed.get("line_items[0][price]"), "price_1");
  assert.equal(parsed.get("subscription_data[metadata][organizationId]"), "org 1");
  assert.equal(parsed.get("allow_promotion_codes"), "true");
});

test("billing checkout session posts bracket-encoded form with auth header", async () => {
  const fetchMock = mockFetch(() =>
    jsonResponse({ id: "cs_test_123", url: "https://checkout.stripe.com/c/pay/cs_test_123" }),
  );
  const gateway = createStripeGateway({
    secretKey: SECRET_KEY,
    webhookSecret: WEBHOOK_SECRET,
    fetch: fetchMock.fn,
  });
  assert.equal(gateway.kind, "stripe");

  const session = await gateway.createCheckoutSession({
    organizationId: "org_1",
    planId: "pro",
    priceId: "price_pro_month",
    successUrl: "https://app.test/billing/success",
    cancelUrl: "https://app.test/billing/cancel",
    customerEmail: "owner@acme.test",
    seats: 4,
    metadata: { source: "upgrade" },
  });

  assert.deepEqual(session, {
    id: "cs_test_123",
    url: "https://checkout.stripe.com/c/pay/cs_test_123",
    provider: "stripe",
    customerId: null,
  });
  assert.equal(fetchMock.calls.length, 1);
  const call = fetchMock.calls[0];
  assert.ok(call);
  assert.equal(call.url, "https://api.stripe.com/v1/checkout/sessions");
  assert.equal(call.method, "POST");
  assert.equal(call.headers.authorization, `Bearer ${SECRET_KEY}`);
  assert.equal(call.headers["content-type"], "application/x-www-form-urlencoded");

  const form = new URLSearchParams(call.body);
  assert.equal(form.get("mode"), "subscription");
  assert.equal(form.get("line_items[0][price]"), "price_pro_month");
  assert.equal(form.get("line_items[0][quantity]"), "4");
  assert.equal(form.get("success_url"), "https://app.test/billing/success");
  assert.equal(form.get("cancel_url"), "https://app.test/billing/cancel");
  assert.equal(form.get("customer_email"), "owner@acme.test");
  assert.equal(form.get("customer"), null);
  assert.equal(form.get("client_reference_id"), "org_1");
  assert.equal(form.get("subscription_data[metadata][organizationId]"), "org_1");
  assert.equal(form.get("subscription_data[metadata][planId]"), "pro");
  assert.equal(form.get("subscription_data[metadata][source]"), "upgrade");
  assert.equal(form.get("metadata[organizationId]"), "org_1");
  assert.equal(form.get("metadata[planId]"), "pro");
  assert.equal(form.get("metadata[source]"), "upgrade");
  assert.equal(form.get("allow_promotion_codes"), "true");
});

test("billing checkout uses existing customer id and defaults seats to 1", async () => {
  const fetchMock = mockFetch(() => jsonResponse({ id: "cs_2", url: "https://checkout.stripe.com/cs_2" }));
  const gateway = createStripeGateway({
    secretKey: SECRET_KEY,
    webhookSecret: WEBHOOK_SECRET,
    apiBase: "https://stripe.proxy.test/v1/",
    fetch: fetchMock.fn,
  });

  const session = await gateway.createCheckoutSession({
    organizationId: "org_2",
    planId: "starter",
    priceId: "price_starter",
    successUrl: "https://app.test/ok",
    cancelUrl: "https://app.test/cancel",
    customerId: "cus_123",
    customerEmail: "ignored@acme.test",
  });
  assert.equal(session.customerId, "cus_123");
  const call = fetchMock.calls[0];
  assert.ok(call);
  assert.equal(call.url, "https://stripe.proxy.test/v1/checkout/sessions");
  const form = new URLSearchParams(call.body);
  assert.equal(form.get("customer"), "cus_123");
  assert.equal(form.get("customer_email"), null);
  assert.equal(form.get("line_items[0][quantity]"), "1");
});

test("billing portal session posts customer and return_url", async () => {
  const fetchMock = mockFetch(() => jsonResponse({ id: "bps_1", url: "https://billing.stripe.com/session/1" }));
  const gateway = createStripeGateway({
    secretKey: SECRET_KEY,
    webhookSecret: WEBHOOK_SECRET,
    fetch: fetchMock.fn,
  });

  const portal = await gateway.createPortalSession({
    organizationId: "org_1",
    customerId: "cus_123",
    returnUrl: "https://app.test/settings/billing",
  });
  assert.deepEqual(portal, { url: "https://billing.stripe.com/session/1", provider: "stripe" });
  const call = fetchMock.calls[0];
  assert.ok(call);
  assert.equal(call.url, "https://api.stripe.com/v1/billing_portal/sessions");
  assert.equal(call.headers.authorization, `Bearer ${SECRET_KEY}`);
  const form = new URLSearchParams(call.body);
  assert.equal(form.get("customer"), "cus_123");
  assert.equal(form.get("return_url"), "https://app.test/settings/billing");
});

test("Stripe API errors surface status and message", async () => {
  const fetchMock = mockFetch(() =>
    jsonResponse({ error: { type: "invalid_request_error", message: "No such price: price_bad" } }, 400),
  );
  const gateway = createStripeGateway({
    secretKey: SECRET_KEY,
    webhookSecret: WEBHOOK_SECRET,
    fetch: fetchMock.fn,
  });
  await assert.rejects(
    () =>
      gateway.createCheckoutSession({
        organizationId: "org_1",
        planId: "pro",
        priceId: "price_bad",
        successUrl: "https://app.test/ok",
        cancelUrl: "https://app.test/cancel",
      }),
    /400.*No such price: price_bad/,
  );
});

/* -------------------------------------------------------------------------- */
/* Webhook signature + normalization                                           */
/* -------------------------------------------------------------------------- */

test("parseWebhook accepts a valid Stripe signature (Headers and plain maps, multiple v1)", async () => {
  const rawBody = JSON.stringify({
    id: "evt_sub_created",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_1",
        customer: "cus_1",
        client_reference_id: "org_1",
        metadata: { planId: "pro" },
      },
    },
  });
  const timestamp = nowSeconds();
  const valid = await signatureHeader(rawBody, timestamp);
  const stale = await signatureHeader(rawBody, timestamp - 10, "whsec_other");
  const gateway = createStripeGateway({ secretKey: SECRET_KEY, webhookSecret: WEBHOOK_SECRET, fetch: mockFetch(() => jsonResponse({})).fn });

  // Headers instance, valid v1 second in list, uppercase hex tolerated.
  const event = await gateway.parseWebhook({
    rawBody,
    headers: new Headers({ "Stripe-Signature": `t=${timestamp},v1=${stale.split("v1=")[1]},v1=${valid.split("v1=")[1]?.toUpperCase()}` }),
  });
  assert.equal(event.id, "evt_sub_created");
  assert.equal(event.provider, "stripe");
  assert.deepEqual(event.event, {
    type: "checkout.completed",
    organizationId: "org_1",
    customerId: "cus_1",
    planId: "pro",
    rawType: "checkout.session.completed",
  });

  // Plain record with different casing also works.
  const viaRecord = await gateway.parseWebhook({
    rawBody,
    headers: { "STRIPE-SIGNATURE": valid },
  });
  assert.equal(viaRecord.event.type, "checkout.completed");
});

test("parseWebhook rejects missing, malformed, invalid and expired signatures", async () => {
  const rawBody = JSON.stringify({ id: "evt_1", type: "customer.subscription.created", data: { object: {} } });
  const gateway = createStripeGateway({ secretKey: SECRET_KEY, webhookSecret: WEBHOOK_SECRET, fetch: mockFetch(() => jsonResponse({})).fn });

  await assert.rejects(() => gateway.parseWebhook({ rawBody, headers: {} }), /signature/i);
  await assert.rejects(() => gateway.parseWebhook({ rawBody, headers: { "stripe-signature": "garbage" } }), /signature/i);
  await assert.rejects(
    () => gateway.parseWebhook({ rawBody, headers: { "stripe-signature": `t=${nowSeconds()},v1=deadbeef` } }),
    /signature/i,
  );
  await assert.rejects(
    () =>
      gateway.parseWebhook({
        rawBody,
        headers: { "stripe-signature": `t=${nowSeconds()},v1=${"0".repeat(64)}` },
      }),
    /signature/i,
  );

  // Tampered body with a signature for the original body.
  const timestamp = nowSeconds();
  const signature = await signatureHeader(rawBody, timestamp);
  await assert.rejects(
    () => gateway.parseWebhook({ rawBody: `${rawBody} `, headers: { "stripe-signature": signature } }),
    /signature/i,
  );

  // Expired (>300s old) but cryptographically valid.
  const oldTimestamp = nowSeconds() - 301;
  const expired = await signatureHeader(rawBody, oldTimestamp);
  await assert.rejects(
    () => gateway.parseWebhook({ rawBody, headers: { "stripe-signature": expired } }),
    /signature/i,
  );

  // Wrong secret.
  const wrongSecret = await signatureHeader(rawBody, timestamp, "whsec_wrong");
  await assert.rejects(
    () => gateway.parseWebhook({ rawBody, headers: { "stripe-signature": wrongSecret } }),
    /signature/i,
  );
});

test("customer.subscription.* events normalize to subscription snapshots", async () => {
  const gateway = createStripeGateway({ secretKey: SECRET_KEY, webhookSecret: WEBHOOK_SECRET, fetch: mockFetch(() => jsonResponse({})).fn });

  const buildBody = (id: string, type: string, extra: Record<string, unknown> = {}) =>
    JSON.stringify({
      id,
      type,
      data: {
        object: {
          id: "sub_123",
          customer: "cus_123",
          status: "active",
          current_period_end: 1_800_000_000,
          cancel_at_period_end: true,
          metadata: { organizationId: "org_1", planId: "pro", seatsNote: "team" },
          items: { data: [{ quantity: 7, price: { id: "price_pro_month" } }] },
          ...extra,
        },
      },
    });

  const cases: Array<[string, string, "subscription.created" | "subscription.updated" | "subscription.deleted"]> = [
    ["evt_1", "customer.subscription.created", "subscription.created"],
    ["evt_2", "customer.subscription.updated", "subscription.updated"],
    ["evt_3", "customer.subscription.deleted", "subscription.deleted"],
  ];
  for (const [id, rawType, normalizedType] of cases) {
    const rawBody = buildBody(id, rawType);
    const ts = nowSeconds();
    const result = await gateway.parseWebhook({
      rawBody,
      headers: { "stripe-signature": await signatureHeader(rawBody, ts) },
    });
    assert.equal(result.id, id);
    assert.equal(result.provider, "stripe");
    assert.equal(result.event.type, normalizedType);
    assert.equal(result.event.rawType, rawType);
    assert.deepEqual(result.event.subscription, {
      provider: "stripe",
      customerId: "cus_123",
      subscriptionId: "sub_123",
      priceId: "price_pro_month",
      planId: "pro",
      status: "active",
      seats: 7,
      currentPeriodEnd: new Date(1_800_000_000 * 1000).toISOString(),
      cancelAtPeriodEnd: true,
      organizationId: "org_1",
      metadata: { organizationId: "org_1", planId: "pro", seatsNote: "team" },
    });
  }

  // Missing metadata / items falls back safely.
  const rawBody = JSON.stringify({
    id: "evt_sparse",
    type: "customer.subscription.updated",
    data: { object: { id: "sub_sparse", customer: "cus_sparse", status: "past_due", client_reference_id: "org_ref" } },
  });
  const sparse = await gateway.parseWebhook({
    rawBody,
    headers: { "stripe-signature": await signatureHeader(rawBody, nowSeconds()) },
  });
  assert.deepEqual(sparse.event.subscription, {
    provider: "stripe",
    customerId: "cus_sparse",
    subscriptionId: "sub_sparse",
    priceId: null,
    planId: null,
    status: "past_due",
    seats: null,
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    organizationId: "org_ref",
    metadata: {},
  });
});

test("invoice.payment_failed extracts organizationId from subscription_details or line metadata; unknown events are ignored", async () => {
  const gateway = createStripeGateway({ secretKey: SECRET_KEY, webhookSecret: WEBHOOK_SECRET, fetch: mockFetch(() => jsonResponse({})).fn });
  const parse = async (body: unknown) => {
    const rawBody = JSON.stringify(body);
    return gateway.parseWebhook({
      rawBody,
      headers: { "stripe-signature": await signatureHeader(rawBody, nowSeconds()) },
    });
  };

  const fromSubscriptionDetails = await parse({
    id: "evt_inv_1",
    type: "invoice.payment_failed",
    data: {
      object: {
        id: "in_1",
        customer: "cus_9",
        subscription_details: { metadata: { organizationId: "org_sub", planId: "pro" } },
      },
    },
  });
  assert.deepEqual(fromSubscriptionDetails.event, {
    type: "payment.failed",
    organizationId: "org_sub",
    customerId: "cus_9",
    planId: "pro",
    rawType: "invoice.payment_failed",
  });

  const fromLineMetadata = await parse({
    id: "evt_inv_2",
    type: "invoice.payment_failed",
    data: {
      object: {
        id: "in_2",
        customer: { id: "cus_10" },
        lines: { data: [{ metadata: { organizationId: "org_line" } }] },
      },
    },
  });
  assert.equal(fromLineMetadata.event.type, "payment.failed");
  assert.equal(fromLineMetadata.event.organizationId, "org_line");
  assert.equal(fromLineMetadata.event.customerId, "cus_10");

  const ignored = await parse({ id: "evt_unknown", type: "customer.created", data: { object: { id: "cus_1" } } });
  assert.deepEqual(ignored.event, { type: "ignored", rawType: "customer.created" });
});

/* -------------------------------------------------------------------------- */
/* Commerce                                                                    */
/* -------------------------------------------------------------------------- */

test("commerce checkout session posts one-time payment form with mapped price ids", async () => {
  const fetchMock = mockFetch(() => jsonResponse({ id: "cs_shop_1", url: "https://checkout.stripe.com/shop/1" }));
  const gateway = createStripeCommerceGateway({
    secretKey: SECRET_KEY,
    webhookSecret: WEBHOOK_SECRET,
    fetch: fetchMock.fn,
  });
  assert.equal(gateway.kind, "stripe");

  const session = await gateway.createCheckoutSession({
    organizationId: "org_shop",
    orderId: "ord_1",
    customerEmail: "buyer@acme.test",
    successUrl: "https://shop.test/success",
    cancelUrl: "https://shop.test/cancel",
    currency: "usd",
    metadata: { cart: "c_1" },
    lineItems: [
      {
        priceId: "price_local_1",
        providerPriceId: "price_stripe_1",
        productId: "prod_1",
        name: "Sticker pack",
        quantity: 2,
        unitAmount: 500,
        currency: "usd",
      },
      {
        priceId: "price_local_2",
        providerPriceId: null,
        productId: "prod_2",
        name: "T-shirt",
        quantity: 1,
        unitAmount: 2500,
        currency: "usd",
      },
    ],
  });

  assert.deepEqual(session, { id: "cs_shop_1", url: "https://checkout.stripe.com/shop/1", provider: "stripe" });
  const call = fetchMock.calls[0];
  assert.ok(call);
  assert.equal(call.url, "https://api.stripe.com/v1/checkout/sessions");
  assert.equal(call.headers.authorization, `Bearer ${SECRET_KEY}`);
  const form = new URLSearchParams(call.body);
  assert.equal(form.get("mode"), "payment");
  assert.equal(form.get("line_items[0][price]"), "price_stripe_1");
  assert.equal(form.get("line_items[0][quantity]"), "2");
  assert.equal(form.get("line_items[1][price]"), "price_local_2");
  assert.equal(form.get("line_items[1][quantity]"), "1");
  assert.equal(form.get("customer_email"), "buyer@acme.test");
  assert.equal(form.get("client_reference_id"), "ord_1");
  assert.equal(form.get("metadata[orderId]"), "ord_1");
  assert.equal(form.get("metadata[organizationId]"), "org_shop");
  assert.equal(form.get("metadata[cart]"), "c_1");
  assert.equal(form.get("success_url"), "https://shop.test/success");
  assert.equal(form.get("cancel_url"), "https://shop.test/cancel");
});

test("commerce parseWebhook normalizes order.paid, order.failed and ignored events", async () => {
  const gateway = createStripeCommerceGateway({
    secretKey: SECRET_KEY,
    webhookSecret: WEBHOOK_SECRET,
    fetch: mockFetch(() => jsonResponse({})).fn,
  });
  const parse = async (body: unknown) => {
    const rawBody = JSON.stringify(body);
    return gateway.parseWebhook({
      rawBody,
      headers: { "stripe-signature": await signatureHeader(rawBody, nowSeconds()) },
    });
  };

  const paid = await parse({
    id: "evt_paid",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_shop_1",
        client_reference_id: "ord_1",
        payment_intent: "pi_123",
        metadata: { orderId: "ord_1" },
      },
    },
  });
  assert.equal(paid.provider, "stripe");
  assert.deepEqual(paid.event, {
    type: "order.paid",
    orderId: "ord_1",
    providerOrderId: "pi_123",
    providerCheckoutId: "cs_shop_1",
    rawType: "checkout.session.completed",
  });

  const asyncPaid = await parse({
    id: "evt_async_paid",
    type: "checkout.session.async_payment_succeeded",
    data: { object: { id: "cs_shop_2", metadata: { orderId: "ord_2" }, payment_intent: { id: "pi_456" } } },
  });
  assert.equal(asyncPaid.event.type, "order.paid");
  assert.equal(asyncPaid.event.orderId, "ord_2");
  assert.equal(asyncPaid.event.providerOrderId, "pi_456");
  assert.equal(asyncPaid.event.providerCheckoutId, "cs_shop_2");

  const failed = await parse({
    id: "evt_failed",
    type: "checkout.session.async_payment_failed",
    data: { object: { id: "cs_shop_3", client_reference_id: "ord_3", payment_intent: null } },
  });
  assert.deepEqual(failed.event, {
    type: "order.failed",
    orderId: "ord_3",
    providerOrderId: null,
    providerCheckoutId: "cs_shop_3",
    rawType: "checkout.session.async_payment_failed",
  });

  const expired = await parse({
    id: "evt_expired",
    type: "checkout.session.expired",
    data: { object: { id: "cs_shop_4", metadata: { orderId: "ord_4" } } },
  });
  assert.equal(expired.event.type, "order.failed");
  assert.equal(expired.event.orderId, "ord_4");

  const ignored = await parse({ id: "evt_other", type: "payment_intent.created", data: { object: { id: "pi_1" } } });
  assert.deepEqual(ignored.event, { type: "ignored", rawType: "payment_intent.created" });

  // Commerce gateway also rejects invalid signatures.
  await assert.rejects(
    () => gateway.parseWebhook({ rawBody: "{}", headers: { "stripe-signature": "t=1,v1=00" } }),
    /signature/i,
  );
});
