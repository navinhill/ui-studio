# @navin_hill/billing

Billing feature: plans and entitlements, checkout/portal flows, usage limits, idempotent webhooks and React plan UI.

## Overview

`@navin_hill/billing` exposes the subscription and entitlement services from `@navin_hill/core`. A `BillingContext` combines the organization's stored subscription with a plan definition (`DEFAULT_PLANS` ships `free`, `pro` and `enterprise`) and effective entitlements; seat limits, entitlements and usage limits are available as `Policy` objects for the policy engine, and permissions still flow from the single registry. Provider SDKs are not bundled: `@navin_hill/billing-stripe` and `@navin_hill/billing-polar` implement the `BillingGateway` contract from `@navin_hill/contracts`. The `./react` entry adds plan and entitlement UI on `@navin_hill/ui-studio` primitives.

## Install

```sh
pnpm add @navin_hill/billing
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
  DEFAULT_PLANS,
  getBillingContext,
  hasEntitlement,
  startCheckout,
  type BillingGateway,
} from "@navin_hill/billing";
import type { SystemsDb } from "@navin_hill/db";

const plans = DEFAULT_PLANS.map((plan) =>
  plan.id === "pro" ? { ...plan, priceIds: { month: "price_pro_month", year: "price_pro_year" } } : plan,
);

export async function upgrade(db: SystemsDb, gateway: BillingGateway, organizationId: string) {
  const context = await getBillingContext(db, organizationId, plans);
  const agentsEnabled = await hasEntitlement(db, organizationId, "agents", plans);
  const session = await startCheckout(db, gateway, {
    organizationId,
    planId: "pro",
    interval: "month",
    successUrl: "https://app.example.test/billing/success",
    cancelUrl: "https://app.example.test/billing/cancel",
    plans,
  });
  return { context, agentsEnabled, url: session.url };
}
```

## API

- `.` — `DEFAULT_PLANS`, `getStoredSubscription`, `getBillingContext`, `hasEntitlement`, `getEntitlementNumber`, `requireEntitlement`, `checkSeatLimit`, `startCheckout`, `openBillingPortal`, `applySubscriptionSnapshot`, `handleBillingWebhook`, `recordUsage`, `getUsageSummary`, `listUsage`, `entitlementPolicy`, `usageLimitPolicy`, `findPlan`, `resolvePlanForPrice`, `planEntitlements`, `parseEntitlementValue`, `entitlementValueToString`; types `BillingContext`, `BillingWebhookOutcome`, `BillingGateway`, `PlanDefinition`, `CheckoutSessionRequest`, `CheckoutSession`, `PortalSessionRequest`, `SubscriptionSnapshot`, `NormalizedBillingEvent`.
- `./react` — `BillingPlansPanel` (`plans`, `context`, `canManage`, `onCheckout`, `onManagePortal`, `onSelectPlan`), `EntitlementGate` (`context`, `feature`, `children`, `fallback`), `formatMoney(amount, currency)`; types `BillingPlansPanelProps`, `EntitlementGateProps`.

## Notes

- `DEFAULT_PLANS` features: `free` (3 seats, 3 projects, 50 tasks, 0 agents, SSO off, 7-day audit retention), `pro` (25 seats, 100 projects, 5000 tasks, 10 agents, 90-day audit retention), `enterprise` (100k seats, 100k projects, 1M tasks, 1000 agents, SSO on, 3650-day audit retention). The built-in plans define no `priceIds`; `startCheckout` rejects `free` and requires the target plan to have `priceIds.month` / `priceIds.year`.
- `handleBillingWebhook(db, gateway, request, { plans? })` verifies the signature through `gateway.parseWebhook`, applies the subscription snapshot and is idempotent through `processed_webhooks`. `openBillingPortal` needs a stored provider `customerId` (otherwise a validation error).
- Entitlement values are stored/compared as strings and parsed to boolean/number by `parseEntitlementValue`; `requireEntitlement` throws `forbidden` with the missing feature name. Usage is recorded per UTC calendar month (`recordUsage`, `getUsageSummary`).
- `BillingPlansPanel` sorts by `plan.order`, shows the current plan/entitlements and toggles monthly/yearly intervals; `EntitlementGate` renders children only when `context.entitlements[feature]` parses as enabled. React screens use `@navin_hill/ui-studio` primitives and semantic tokens only.

## Related packages

- `@navin_hill/contracts` — `BillingGateway`, `PlanDefinition`, `SubscriptionSnapshot`.
- `@navin_hill/core` — billing, usage and webhook implementations.
- `@navin_hill/access` — `billing:read` / `billing:manage` permission keys.
- `@navin_hill/notifications` — alerts and email for billing events.
- `@navin_hill/billing-stripe`, `@navin_hill/billing-polar` — gateway adapters.
