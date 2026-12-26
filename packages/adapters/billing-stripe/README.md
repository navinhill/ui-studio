# `@navin_hill/billing-stripe`

Stripe billing and commerce gateway adapter (Checkout, Billing Portal, signed webhooks) over the Stripe REST API.

## Overview

Implements the `BillingGateway` and `CommerceGateway` ports from `@navin_hill/contracts` directly against Stripe's REST API using `fetch` and form-encoded requests (no Stripe SDK). Use `createStripeGateway` for subscription Checkout, the Billing Portal and subscription/invoice webhooks, and `createStripeCommerceGateway` for one-time payment Checkout and checkout webhooks. Works on any runtime with `fetch` and Web Crypto.

## Install

```sh
pnpm add @navin_hill/billing-stripe
```

Depends on `@navin_hill/contracts`. No environment variables are read; pass credentials explicitly. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createStripeCommerceGateway, createStripeGateway } from "@navin_hill/billing-stripe";

const config = { secretKey: "sk_test_...", webhookSecret: "whsec_..." };
const billing = createStripeGateway(config);

const checkout = await billing.createCheckoutSession({
  organizationId: "org_1",
  planId: "pro",
  priceId: "price_...",
  seats: 5,
  successUrl: "https://app.example/billing/success",
  cancelUrl: "https://app.example/billing",
  customerEmail: "ada@example.com",
});

const webhook = await billing.parseWebhook({ rawBody, headers: request.headers });

const commerce = createStripeCommerceGateway(config);
const orderCheckout = await commerce.createCheckoutSession({
  organizationId: "org_1",
  orderId: "order_1",
  currency: "usd",
  successUrl: "https://shop.example/success",
  cancelUrl: "https://shop.example/cancel",
  lineItems: [
    { priceId: "local_1", providerPriceId: "price_...", productId: "prod_1", name: "Sticker pack", quantity: 1, unitAmount: 500, currency: "usd" },
  ],
});
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `secretKey` | `string` | required | Stripe secret API key (sent as `Authorization: Bearer`). |
| `webhookSecret` | `string` | required | Stripe webhook signing secret (`whsec_...`). |
| `apiBase` | `string` | `https://api.stripe.com/v1` | Stripe REST API base URL. |
| `fetch` | `StripeFetch` | `globalThis.fetch` | Custom fetch (tests, proxies). |
| `now` | `() => number` | `Date.now` | Clock for webhook timestamp tolerance. |

`StripeGatewayOptions` is shared by both factories. Other exports: `verifyStripeWebhookSignature`, `signStripeWebhookPayload`, `encodeStripeForm`, `getStripeHeader`, `normalizeStripeBillingEvent`, `normalizeStripeCommerceEvent`, and types `StripeBillingGateway`, `StripeCommerceGateway`, `StripeFetch`, `VerifyStripeSignatureOptions`.

## Notes

- Requests use `application/x-www-form-urlencoded` with Stripe bracket notation (`encodeStripeForm`): `null`/`undefined` are omitted, `Date` becomes ISO, booleans become `"true"`/`"false"`.
- Billing Checkout (`POST /checkout/sessions`, `mode=subscription`): `line_items[0][price]` with `quantity = seats ?? 1`, `allow_promotion_codes=true`, `client_reference_id = organizationId`, and `metadata` / `subscription_data.metadata` containing `organizationId` and `planId`. Sends `customer` when `customerId` is set, else `customer_email`. The returned `customerId` is `request.customerId ?? null`, not read from the Stripe response.
- Portal sessions (`POST /billing_portal/sessions`) send `customer` and `return_url`; `organizationId` is not sent.
- Webhook verification parses `Stripe-Signature: t=<unix>,v1=<hex>[,v1=...]`, checks HMAC-SHA256(`webhookSecret`, `${t}.${rawBody}`) against any `v1` candidate in constant time, and enforces a 300-second default tolerance. Missing, malformed, invalid or expired headers throw an error mentioning "signature".
- Billing events: `customer.subscription.created` / `.updated` / `.deleted` map to the matching subscription events; `checkout.session.completed` -> `checkout.completed` (`organizationId` from `client_reference_id` then `metadata.organizationId`, `planId` from `metadata.planId`); `invoice.payment_failed` -> `payment.failed`, merging metadata from `subscription_details`, `parent.subscription_details`, the invoice and its line items. Everything else is `ignored`.
- Subscription snapshots take `priceId` from the first line item's `price.id`, `seats` from its `quantity`, `planId` from `subscription.metadata.planId`, and `organizationId` from `metadata.organizationId` then `client_reference_id`.
- Commerce Checkout (`mode=payment`) maps each item to `price = providerPriceId ?? priceId` with its `quantity`, sets `client_reference_id = orderId`, and supports only `customerEmail` (no customer id). Commerce webhooks: `checkout.session.completed` and `checkout.session.async_payment_succeeded` -> `order.paid`; `checkout.session.async_payment_failed` and `checkout.session.expired` -> `order.failed`. `orderId` is `client_reference_id ?? metadata.orderId`, `providerOrderId` is the `payment_intent` id, `providerCheckoutId` is the session id.

## Related packages

- `@navin_hill/billing-polar`
- `@navin_hill/billing`
- `@navin_hill/commerce`
- `@navin_hill/contracts`
