# `@navin_hill/billing-polar`

Polar billing and commerce gateway adapter (merchant of record) with Standard Webhooks signature verification.

## Overview

Implements the `BillingGateway` and `CommerceGateway` ports from `@navin_hill/contracts` against Polar's REST API. Use it when Polar is your merchant of record: `createPolarGateway` covers subscription checkout, customer portal sessions and subscription webhooks; `createPolarCommerceGateway` covers one-time order checkout and order webhooks. It uses `fetch` and Web Crypto only, so it runs on Node, Cloudflare Workers and other edge runtimes.

## Install

```sh
pnpm add @navin_hill/billing-polar
```

Depends on `@navin_hill/contracts`. No environment variables are read; pass credentials explicitly. Workspace development resolves the TypeScript source; published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import { createPolarCommerceGateway, createPolarGateway } from "@navin_hill/billing-polar";

const config = { accessToken: "polar_oat_...", webhookSecret: "polar_whs_..." };
const billing = createPolarGateway(config);

const checkout = await billing.createCheckoutSession({
  organizationId: "org_1",
  planId: "pro",
  priceId: "polar_product_id",
  successUrl: "https://app.example/billing/success",
  cancelUrl: "https://app.example/billing",
  customerEmail: "ada@example.com",
});

const webhook = await billing.parseWebhook({ rawBody, headers: request.headers });

const commerce = createPolarCommerceGateway(config);
const orderCheckout = await commerce.createCheckoutSession({
  organizationId: "org_1",
  orderId: "order_1",
  currency: "usd",
  successUrl: "https://shop.example/success",
  cancelUrl: "https://shop.example/cancel",
  lineItems: [
    { priceId: "local_1", providerPriceId: "polar_product_id", productId: "prod_1", name: "Sticker pack", quantity: 1, unitAmount: 500, currency: "usd" },
  ],
});
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `accessToken` | `string` | required | Polar API bearer token. |
| `webhookSecret` | `string` | required | Standard Webhooks secret; `polar_whs_` / `whsec_` prefixes are base64-decoded, unprefixed values are raw UTF-8. |
| `apiBase` | `string` | `https://api.polar.sh/v1` | Polar API base URL. |
| `fetch` | `PolarFetch` | `globalThis.fetch` | Custom fetch (tests, proxies). |
| `now` | `() => number` | `Date.now` | Clock for webhook timestamp tolerance. |

`PolarGatewayOptions` is shared by both factories. Other exports: `verifyPolarWebhookSignature`, `signPolarWebhookPayload`, `resolvePolarWebhookSecret`, `getPolarHeader`, `normalizePolarSubscription`, `normalizePolarBillingEvent`, `normalizePolarCommerceEvent`, and types `PolarBillingGateway`, `PolarCommerceGateway`, `PolarFetch`, `VerifyPolarSignatureOptions`.

## Notes

- Endpoints: `POST /checkouts/` for checkout sessions and `POST /customer-sessions/` for portal sessions (`customer_portal_url` is preferred over `url`).
- Checkout bodies send `products`: `[priceId]` for billing and `providerPriceId ?? priceId` per item for commerce. Polar expects product IDs there; line item `quantity`, `currency` and `name` and billing `seats` are not forwarded. `metadata` is merged with `organizationId` plus `planId` (billing) or `orderId` (commerce).
- Webhooks verify `webhook-id`, `webhook-timestamp` and `webhook-signature` (`v1,<base64>` candidates): HMAC-SHA256 over `${id}.${timestamp}.${rawBody}` with a 300-second default tolerance. Missing, invalid or expired signatures throw.
- Billing events: `subscription.created`, `subscription.updated`, `subscription.revoked` / `canceled` / `cancelled` (-> `subscription.deleted`), and `order.paid` -> `checkout.completed` only when `metadata.planId` or `product.metadata.planId` exists. Everything else is `ignored` with `rawType` preserved.
- Subscription snapshots read `planId` from `metadata.planId` then `product.metadata.planId`, `priceId` from `product_price_id` then `price_id`, and `currentPeriodEnd` from `current_period_end` then `ends_at`.
- Commerce events: `order.paid` and `order.failed`; `orderId` from `metadata.orderId`, `providerOrderId` from `data.id`, `providerCheckoutId` from `data.checkout_id`. Others are `ignored`.
- Event `id` prefers the `webhook-id` header and falls back to the payload `id`.

## Related packages

- `@navin_hill/billing-stripe`
- `@navin_hill/billing`
- `@navin_hill/commerce`
- `@navin_hill/contracts`
