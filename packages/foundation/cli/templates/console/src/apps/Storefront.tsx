import { useMemo, useState } from "react";

import { PROJECT } from "../generated";
import { Icon } from "../icons";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  blurb: string;
  tint: string;
}

const PRODUCTS: Product[] = [
  { id: "p1", name: "Aurora Desk Lamp", category: "Lighting", price: 148, blurb: "Warm dimmable task light with a weighted brass base.", tint: "var(--chart-1)" },
  { id: "p2", name: "Linen Throw", category: "Textiles", price: 86, blurb: "Stonewashed European linen woven in a herringbone weave.", tint: "var(--chart-2)" },
  { id: "p3", name: "Stoneware Carafe", category: "Tableware", price: 64, blurb: "Hand-thrown carafe with a matte mineral glaze.", tint: "var(--chart-3)" },
  { id: "p4", name: "Field Notebook Set", category: "Stationery", price: 28, blurb: "Three stitched notebooks with 120gsm dot-grid paper.", tint: "var(--chart-4)" },
  { id: "p5", name: "Oak Serving Board", category: "Kitchen", price: 112, blurb: "Solid white oak finished with food-safe oil.", tint: "var(--chart-5)" },
  { id: "p6", name: "Cedar Room Mist", category: "Home", price: 34, blurb: "Cedarwood, fig leaf and a dry vetiver finish.", tint: "var(--secondary)" },
];

function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function StorefrontApp() {
  const commerce = PROJECT.capabilities.find((capability) => capability.id === "commerce");
  const cartEnabled = commerce?.state !== "absent" && commerce?.activeAdapter !== "hidden";
  const [cart, setCart] = useState<Record<string, number>>({ p1: 1 });
  const lines = useMemo(
    () =>
      PRODUCTS.filter((product) => (cart[product.id] ?? 0) > 0).map((product) => ({
        product,
        quantity: cart[product.id] ?? 0,
        total: product.price * (cart[product.id] ?? 0),
      })),
    [cart],
  );
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);

  const setQuantity = (id: string, delta: number) => {
    setCart((current) => {
      const next = Math.max(0, (current[id] ?? 0) + delta);
      const copy = { ...current };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  };

  return (
    <>
      <section className="card hero" aria-label="Storefront">
        <span className="hero-eyebrow"><Icon name="store" size={13} /> {PROJECT.flavorLabel ?? "Storefront"}</span>
        <h2>Considered objects for everyday rooms</h2>
        <p className="lead">
          {commerce?.state === "staged"
            ? `Commerce is staged with ${commerce.adapterLabel}; the catalog and cart run on the local mock fallback until provider keys are configured.`
            : commerce?.state === "enabled"
              ? `Commerce is enabled with ${commerce.adapterLabel}. Checkout sessions are created through the storefront API.`
              : "Catalog preview only — install commerce with navin add commerce --staged."}
        </p>
      </section>

      <div className="grid-2" style={{ gridTemplateColumns: "minmax(0, 1fr) 300px", alignItems: "start" }}>
        <section className="store-grid" aria-label="Products">
          {PRODUCTS.map((product) => (
            <article key={product.id} className="card" style={{ overflow: "hidden" }}>
              <div className="product-art" style={{ background: `color-mix(in oklab, ${product.tint} 72%, var(--card))` }}>
                {product.name.slice(0, 1)}
              </div>
              <div className="card-pad stack-sm">
                <div className="row between">
                  <strong>{product.name}</strong>
                  <span className="badge">{product.category}</span>
                </div>
                <p className="small muted">{product.blurb}</p>
                <div className="row between" style={{ marginTop: 4 }}>
                  <strong>{money(product.price * 100)}</strong>
                  <div className="row" style={{ gap: 6 }}>
                    {(cart[product.id] ?? 0) > 0 ? (
                      <>
                        <button type="button" className="btn btn-sm btn-icon" aria-label={`Remove one ${product.name}`} onClick={() => setQuantity(product.id, -1)}>−</button>
                        <span className="small" style={{ minWidth: 14, textAlign: "center" }}>{cart[product.id]}</span>
                      </>
                    ) : null}
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => setQuantity(product.id, 1)}>
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        <aside className="card" aria-label="Cart">
          <div className="card-header">
            <span className="card-title">Cart</span>
            <span className="badge">{lines.reduce((sum, line) => sum + line.quantity, 0)} items</span>
          </div>
          {lines.length === 0 ? (
            <div className="empty">Your cart is empty.</div>
          ) : (
            lines.map((line) => (
              <div key={line.product.id} className="list-row" style={{ padding: "10px 14px" }}>
                <div className="grow">
                  <div className="small" style={{ fontWeight: 600 }}>{line.product.name}</div>
                  <div className="small muted">{line.quantity} × {money(line.product.price * 100)}</div>
                </div>
                <strong className="small">{money(line.total * 100)}</strong>
              </div>
            ))
          )}
          <div className="card-pad stack-sm" style={{ borderTop: "1px solid var(--border)" }}>
            <div className="row between">
              <span className="small muted">Subtotal</span>
              <strong>{money(subtotal * 100)}</strong>
            </div>
            {cartEnabled ? (
              <>
                <button type="button" className="btn btn-primary" disabled>
                  <Icon name="store" /> Checkout
                </button>
                <div className="small muted">
                  {commerce?.state === "enabled"
                    ? `POST /api/commerce/checkout creates a ${commerce.adapterLabel} session once the server has provider keys.`
                    : "Checkout unlocks with the provider adapter: fill keys in .env and run navin enable commerce."}
                </div>
              </>
            ) : (
              <div className="small muted">Checkout is hidden while commerce is absent.</div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}