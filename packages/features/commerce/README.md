# @navin_hill/commerce

Commerce feature: product catalog, orders, checkout sessions, idempotent order webhooks and React storefront/admin panels.

## Overview

`@navin_hill/commerce` exposes the product and order services from `@navin_hill/core`. Products belong to an organization and carry one or more prices; orders are created from checkout sessions and settled by the commerce webhook. Payment providers are not bundled: adapters implementing `CommerceGateway` from `@navin_hill/contracts` create checkout sessions and normalize webhook events. Access follows the same organization roles and `commerce:read` / `commerce:manage` permission keys as the rest of the platform. The `./react` entry provides catalog and admin panels on `@navin_hill/ui-studio` primitives.

## Install

```sh
pnpm add @navin_hill/commerce
# for the ./react entry
pnpm add react@^19 react-dom@^19 @navin_hill/ui-studio
```

`./react` peers: `react`, `react-dom` `^19.2.8`, `@navin_hill/ui-studio`. Import tokens once:

```css
@import "@navin_hill/ui-studio-theme/tokens.css";
```

Workspace development resolves the TypeScript source (. -> ./src/index.ts, ./react -> ./src/react.tsx); published tarballs resolve compiled ESM and `.d.ts` under `./dist` (built by `tsc -p tsconfig.build.json` on `prepack`, swapped in by pnpm via `publishConfig`), so they run on plain Node as well as bundlers.

## Usage

```ts
import {
  createCommerceCheckout,
  createProduct,
  handleCommerceWebhook,
  listProducts,
  type CommerceGateway,
} from "@navin_hill/commerce";
import type { SystemsDb } from "@navin_hill/db";

export async function sellSticker(db: SystemsDb, gateway: CommerceGateway, organizationId: string, actorUserId: string) {
  const product = await createProduct(db, {
    organizationId,
    name: "Sticker pack",
    prices: [{ currency: "usd", amount: 1200, interval: "one_time" }],
    actorUserId,
  });
  const priceId = product.prices[0]!.id;
  const { order, session } = await createCommerceCheckout(db, gateway, {
    organizationId,
    items: [{ priceId, quantity: 1 }],
    customerEmail: "buyer@example.test",
    successUrl: "https://shop.example.test/success",
    cancelUrl: "https://shop.example.test/cancel",
  });
  return { catalog: await listProducts(db, organizationId), order, url: session.url };
}

export async function onCommerceWebhook(db: SystemsDb, gateway: CommerceGateway, rawBody: string, headers: Record<string, string>) {
  return handleCommerceWebhook(db, gateway, { rawBody, headers });
}
```

## API

- `.` — `listProducts(db, organizationId, { includeDrafts? })`, `getProduct`, `createProduct`, `updateProduct`, `deleteProduct`, `createCommerceCheckout`, `handleCommerceWebhook`, `markOrderPaid`, `listOrders(db, organizationId, limit?)`, `getOrder`; types `CommerceWebhookOutcome`, `CommerceGateway`, `CommerceCheckoutLineItem`, `CommerceCheckoutRequest`, `CommerceCheckoutSession`, `CommerceWebhookEvent`, `NormalizedCommerceEvent`, `ProductSummary`, `ProductPriceSummary`, `OrderSummary`, `OrderItemSummary`.
- `./react` — `ProductCatalog` (`products`, `onBuy`), `CommerceAdminPanel` (`products`, `orders`, `canManage`, `onCreate`, `onDelete`); types `ProductCatalogProps`, `CommerceAdminPanelProps`.

## Notes

- Prices are stored as integer minor units; checkout computes line totals and order money in integer minor units and expects the provider to charge exactly those prices. `createProduct` / `updateProduct` round price amounts.
- `createCommerceCheckout` creates a pending order, calls `gateway.createCheckoutSession` and returns `{ order, session }`. `handleCommerceWebhook` verifies via `gateway.parseWebhook`, marks orders paid on `order.paid`, and de-duplicates events through `processed_webhooks` under the `commerce:<gateway.kind>` provider key.
- `listOrders` clamps the limit to 1..200 (default 50). `listProducts` hides draft products unless `includeDrafts` is true.
- `ProductCatalog` renders only the products it receives and reports buy errors inline; `CommerceAdminPanel` disables creation/deletion without `canManage`. React screens use `@navin_hill/ui-studio` primitives and semantic tokens only.

## Related packages

- `@navin_hill/contracts` — `CommerceGateway` and commerce schemas.
- `@navin_hill/core` — product, order and webhook implementations.
- `@navin_hill/access` — `commerce:read` / `commerce:manage` permissions.
- `@navin_hill/billing` — subscriptions and plan entitlements.
- `@navin_hill/notifications` — order notifications and alerts.
