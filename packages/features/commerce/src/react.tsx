import { useState, type FormEvent } from "react";

import type { OrderSummary, ProductSummary } from "@navin_hill/contracts";
import { Button } from "@navin_hill/ui-studio/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@navin_hill/ui-studio/card";
import { Input } from "@navin_hill/ui-studio/input";
import { Label } from "@navin_hill/ui-studio/label";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}

function formatPrice(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(amount / 100);
  } catch {
    return `${(amount / 100).toFixed(2)} ${currency.toUpperCase()}`;
  }
}

export interface ProductCatalogProps {
  products: ProductSummary[];
  onBuy?: (input: { priceId: string; product: ProductSummary }) => Promise<void> | void;
}

/** Public storefront catalog: active products with their prices and a buy button. */
export function ProductCatalog({ products, onBuy }: ProductCatalogProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function buy(priceId: string, product: ProductSummary) {
    if (!onBuy) return;
    setBusy(priceId);
    setError(null);
    try {
      await onBuy({ priceId, product });
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Store</CardTitle>
        <CardDescription>One-time products and digital goods with provider-hosted checkout.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {products.length === 0 ? (
          <p className="text-muted-foreground text-xs">No products published yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {products.map((product) => (
              <article key={product.id} className="border-border bg-background grid content-between gap-3 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-4">
                <div className="grid gap-1">
                  <h3 className="text-foreground text-sm font-semibold">{product.name}</h3>
                  <p className="text-muted-foreground text-xs">{product.description ?? "No description."}</p>
                </div>
                <ul className="grid gap-1.5">
                  {product.prices
                    .filter((price) => price.active)
                    .map((price) => (
                      <li key={price.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-foreground font-medium">
                          {formatPrice(price.amount, price.currency)}
                          {price.interval !== "one_time" ? <span className="text-muted-foreground font-normal">/{price.interval}</span> : null}
                        </span>
                        {onBuy ? (
                          <Button type="button" size="sm" variant="outline" disabled={busy !== null} onClick={() => void buy(price.id, product)}>
                            {busy === price.id ? "Opening…" : "Buy"}
                          </Button>
                        ) : null}
                      </li>
                    ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export interface CommerceAdminPanelProps {
  products: ProductSummary[];
  orders: OrderSummary[];
  canManage: boolean;
  onCreate?: (input: {
    name: string;
    description?: string;
    prices: Array<{ currency: string; amount: number; interval: "one_time" | "month" | "year" }>;
  }) => Promise<void> | void;
  onDelete?: (productId: string) => Promise<void> | void;
}

/** Organization store management: create products, view orders. */
export function CommerceAdminPanel({ products, orders, canManage, onCreate, onDelete }: CommerceAdminPanelProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("1900");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(task: () => Promise<void> | void) {
    setBusy(true);
    setError(null);
    try {
      await task();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setBusy(false);
    }
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !onCreate) return;
    const amount = Math.round(Number(price));
    if (!Number.isFinite(amount) || amount < 0) {
      setError("Price must be a non-negative number in cents");
      return;
    }
    void run(async () => {
      await onCreate({
        name: name.trim(),
        description: description.trim() || undefined,
        prices: [{ currency: "usd", amount, interval: "one_time" }],
      });
      setName("");
      setDescription("");
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Store products &amp; orders</CardTitle>
        <CardDescription>
          Catalog lives in your database; checkout and webhooks go through the configured commerce gateway.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        {error ? (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        ) : null}
        {canManage && onCreate ? (
          <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-2">
            <div className="grid min-w-40 flex-1 gap-1.5">
              <Label htmlFor="navin-product-name">Product</Label>
              <Input id="navin-product-name" placeholder="Design tokens pack" value={name} onChange={(event) => setName(event.target.value)} disabled={busy} />
            </div>
            <div className="grid min-w-40 flex-1 gap-1.5">
              <Label htmlFor="navin-product-description">Description</Label>
              <Input id="navin-product-description" value={description} onChange={(event) => setDescription(event.target.value)} disabled={busy} />
            </div>
            <div className="grid w-28 gap-1.5">
              <Label htmlFor="navin-product-price">Price (cents)</Label>
              <Input id="navin-product-price" inputMode="numeric" value={price} onChange={(event) => setPrice(event.target.value)} disabled={busy} />
            </div>
            <Button type="submit" variant="outline" disabled={busy || !name.trim()}>
              Add product
            </Button>
          </form>
        ) : null}
        {products.length === 0 ? (
          <p className="text-muted-foreground text-xs">No products yet.</p>
        ) : (
          <ul className="divide-border divide-y">
            {products.map((product) => (
              <li key={product.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="grid gap-0.5">
                  <span className="text-foreground text-sm font-medium">
                    {product.name} <span className="text-muted-foreground font-normal">/{product.slug}</span>
                  </span>
                  <span className="text-muted-foreground text-[11px]">
                    {product.status} ·{" "}
                    {product.prices
                      .filter((item) => item.active)
                      .map((item) => formatPrice(item.amount, item.currency))
                      .join(", ") || "no active price"}
                  </span>
                </div>
                {canManage && onDelete ? (
                  <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => run(() => onDelete(product.id))}>
                    Delete
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        <div className="grid gap-2">
          <h3 className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Orders</h3>
          {orders.length === 0 ? (
            <p className="text-muted-foreground text-xs">No orders yet.</p>
          ) : (
            <ul className="divide-border divide-y">
              {orders.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs">
                  <span className="text-foreground font-mono text-[11px]">{order.id.slice(0, 8)}</span>
                  <span className="text-muted-foreground">{order.customerEmail ?? "guest"}</span>
                  <span className="text-foreground font-medium">{formatPrice(order.total, order.currency)}</span>
                  <span className="bg-secondary text-secondary-foreground inline-flex h-5 items-center rounded-[var(--ui-radius-pill,999px)] px-2 text-[10px]">
                    {order.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
      <CardFooter className="text-muted-foreground border-t pt-4 text-xs">
        {products.length} products · {orders.length} orders
      </CardFooter>
    </Card>
  );
}
