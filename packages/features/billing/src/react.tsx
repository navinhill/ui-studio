import { useState, type ReactNode } from "react";

import type { PlanDefinition } from "@navin_hill/contracts";
import { type BillingContext, parseEntitlementValue } from "@navin_hill/core";
import { Button } from "@navin_hill/ui-studio/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@navin_hill/ui-studio/card";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}

export function formatMoney(amount: number | null, currency = "usd"): string {
  if (amount === null) return "Custom";
  if (amount === 0) return "Free";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: amount % 100 === 0 ? 0 : 2,
    }).format(amount / 100);
  } catch {
    return `${(amount / 100).toFixed(2)} ${currency.toUpperCase()}`;
  }
}

export interface BillingPlansPanelProps {
  plans: readonly PlanDefinition[];
  context: BillingContext;
  canManage: boolean;
  onCheckout?: (input: { planId: string; interval: "month" | "year" }) => Promise<void> | void;
  onManagePortal?: () => Promise<void> | void;
  /** Optional manual plan switch (local demos / tests). */
  onSelectPlan?: (planId: string) => Promise<void> | void;
}

/** Current plan, entitlement summary and plan cards with checkout / portal actions. */
export function BillingPlansPanel({
  plans,
  context,
  canManage,
  onCheckout,
  onManagePortal,
  onSelectPlan,
}: BillingPlansPanelProps) {
  const [interval, setInterval] = useState<"month" | "year">("month");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const ordered = [...plans].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  async function run(key: string, action: () => Promise<void> | void, success?: string) {
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      await action();
      if (success) setNotice(success);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(null);
    }
  }

  const entitlementEntries = Object.entries(context.entitlements);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <CardTitle>Billing &amp; plans</CardTitle>
            <CardDescription>
              Active plan: <span className="text-foreground font-medium">{context.plan.name}</span>
              {context.subscription
                ? ` · ${context.subscription.status}${context.subscription.currentPeriodEnd ? ` · renews ${new Date(context.subscription.currentPeriodEnd).toLocaleDateString()}` : ""}`
                : " · no paid subscription"}
            </CardDescription>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="bg-muted inline-flex h-8 items-center rounded-[var(--ui-radius-control,var(--radius-md))] p-0.5">
              {(["month", "year"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setInterval(value)}
                  className={
                    interval === value
                      ? "bg-background text-foreground h-7 rounded-[var(--ui-radius-control,var(--radius-md))] px-2.5 text-xs font-medium shadow-sm"
                      : "text-muted-foreground hover:text-foreground h-7 rounded-[var(--ui-radius-control,var(--radius-md))] px-2.5 text-xs"
                  }
                >
                  {value === "month" ? "Monthly" : "Yearly"}
                </button>
              ))}
            </div>
            {canManage && onManagePortal && context.subscription?.customerId ? (
              <Button type="button" variant="outline" size="sm" disabled={busy !== null} onClick={() => run("portal", () => onManagePortal())}>
                Manage billing
              </Button>
            ) : null}
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5">
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {notice ? <p className="text-muted-foreground text-xs">{notice}</p> : null}

        <div className="flex flex-wrap gap-1.5">
          {entitlementEntries.slice(0, 10).map(([feature, value]) => {
            const parsed = parseEntitlementValue(value);
            return (
              <span key={feature} className="bg-secondary text-secondary-foreground inline-flex h-6 items-center gap-1 rounded-[var(--ui-radius-pill,999px)] px-2.5 text-xs">
                <span className="text-muted-foreground">{feature}</span>
                <span className="font-medium">{typeof parsed === "boolean" ? (parsed ? "yes" : "no") : String(parsed)}</span>
              </span>
            );
          })}
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {ordered.map((plan) => {
            const current = plan.id === context.planId;
            const price = interval === "month" ? plan.priceMonthly : plan.priceYearly;
            return (
              <article
                key={plan.id}
                className={
                  plan.popular
                    ? "border-foreground bg-background grid content-between gap-4 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-4"
                    : "border-border bg-background grid content-between gap-4 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-4"
                }
              >
                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-foreground text-sm font-semibold">{plan.name}</h3>
                    {plan.popular ? (
                      <span className="bg-primary text-primary-foreground inline-flex h-5 items-center rounded-[var(--ui-radius-pill,999px)] px-2 text-[10px] font-medium">
                        Popular
                      </span>
                    ) : null}
                  </div>
                  <p className="text-muted-foreground text-xs">{plan.description}</p>
                  <p className="text-foreground text-xl font-semibold">
                    {formatMoney(price, plan.currency)}
                    {price !== null && price > 0 ? <span className="text-muted-foreground text-xs font-normal">/{interval}</span> : null}
                  </p>
                  <ul className="text-muted-foreground grid gap-1 text-xs">
                    {(plan.limitations ?? []).map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="grid gap-1.5">
                  {current ? (
                    <Button type="button" variant="outline" size="sm" disabled>
                      Current plan
                    </Button>
                  ) : canManage && onCheckout && plan.id !== "free" ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={busy !== null}
                      onClick={() => run(plan.id, () => onCheckout({ planId: plan.id, interval }))}
                    >
                      {busy === plan.id ? "Opening…" : `Choose ${plan.name}`}
                    </Button>
                  ) : null}
                  {canManage && onSelectPlan && !current ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy !== null}
                      onClick={() => run(`manual-${plan.id}`, () => onSelectPlan(plan.id), `Switched to ${plan.name}`)}
                    >
                      {busy === `manual-${plan.id}` ? "Switching…" : `Switch to ${plan.name}`}
                    </Button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        Entitlements are evaluated server-side on every request; this panel mirrors the org context.
      </CardFooter>
    </Card>
  );
}

export interface EntitlementGateProps {
  context: Pick<BillingContext, "entitlements">;
  feature: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function EntitlementGate({ context, feature, children, fallback = null }: EntitlementGateProps) {
  const value = parseEntitlementValue(context.entitlements[feature] ?? "false");
  const enabled = typeof value === "boolean" ? value : typeof value === "number" ? value > 0 : value !== "" && value !== "false";
  return <>{enabled ? children : fallback}</>;
}
