"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { StoreCartDrawer, type CartLineItem } from "../../harvested/index.ts"
import { TemplateLink, useTemplate } from "../../react.tsx"
import { assetUrl, slotList, slotString } from "../../slots.ts"
import type { KalmoInfoDoc, KalmoProduct } from "./content.ts"
import type { KalmoPageId } from "./routes.ts"

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ")
}

export const KALMO_SHELL = "mx-auto w-full max-w-[1260px] px-5 sm:px-8"

/* ----------------------------------------------------------- Cart State */

export interface KalmoCartContextValue {
  items: CartLineItem[]
  open: boolean
  setOpen: (open: boolean) => void
  totalCount: number
  addProduct: (product: KalmoProduct, finish?: string) => void
  updateQty: (id: string, qty: number) => void
  removeItem: (id: string) => void
  clearCart: () => void
  checkoutNotice: string | null
  dismissNotice: () => void
}

const KalmoCartContext = React.createContext<KalmoCartContextValue | null>(null)

export function KalmoCartProvider({ children }: { children: React.ReactNode }) {
  const { content, assetBase } = useTemplate()
  const initialProduct = slotList<KalmoProduct>(content, "products.items")[0]
  const [items, setItems] = React.useState<CartLineItem[]>(() =>
    initialProduct
      ? [
          {
            id: `${initialProduct.slug}::${initialProduct.finishes[0] ?? "Standard"}`,
            name: initialProduct.name,
            detail: initialProduct.finishes[0] ?? initialProduct.roomLabel,
            price: initialProduct.price,
            qty: 1,
            imageSrc: assetUrl(assetBase, initialProduct.image.src),
          },
        ]
      : [],
  )
  const [open, setOpen] = React.useState(false)
  const [checkoutNotice, setCheckoutNotice] = React.useState<string | null>(null)

  const addProduct = React.useCallback(
    (product: KalmoProduct, finish?: string) => {
      const selectedFinish = finish ?? product.finishes[0] ?? product.roomLabel
      const lineId = `${product.slug}::${selectedFinish}`
      setCheckoutNotice(null)
      setItems((prev) => {
        const existing = prev.find((it) => it.id === lineId)
        if (existing) {
          return prev.map((it) => (it.id === lineId ? { ...it, qty: it.qty + 1 } : it))
        }
        return [
          ...prev,
          {
            id: lineId,
            name: product.name,
            detail: selectedFinish,
            price: product.price,
            qty: 1,
            imageSrc: assetUrl(assetBase, product.image.src),
          },
        ]
      })
      setOpen(true)
    },
    [assetBase],
  )

  const updateQty = React.useCallback((id: string, qty: number) => {
    setItems((prev) => (qty <= 0 ? prev.filter((it) => it.id !== id) : prev.map((it) => (it.id === id ? { ...it, qty } : it))))
  }, [])

  const removeItem = React.useCallback((id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id))
  }, [])

  const clearCart = React.useCallback(() => {
    setItems([])
  }, [])

  const handleCheckout = React.useCallback(() => {
    const count = items.reduce((s, i) => s + i.qty, 0)
    setCheckoutNotice(`Order request received for ${count} made-to-order piece${count === 1 ? "" : "s"}. Our Porto desk will confirm swatches within 24 hours.`)
    setItems([])
    setOpen(false)
  }, [items])

  const totalCount = React.useMemo(() => items.reduce((sum, item) => sum + item.qty, 0), [items])

  const value = React.useMemo<KalmoCartContextValue>(
    () => ({
      items,
      open,
      setOpen,
      totalCount,
      addProduct,
      updateQty,
      removeItem,
      clearCart,
      checkoutNotice,
      dismissNotice: () => setCheckoutNotice(null),
    }),
    [items, open, totalCount, addProduct, updateQty, removeItem, clearCart, checkoutNotice],
  )

  return (
    <KalmoCartContext.Provider value={value}>
      {children}
      <StoreCartDrawer
        open={open}
        onOpenChange={setOpen}
        items={items}
        onUpdateQty={updateQty}
        onRemove={removeItem}
        onCheckout={handleCheckout}
        currencySymbol="$"
        heading="Your Order"
        emptyTitle="Your cart is empty"
        emptyText="Explore our made-to-order oak and wool pieces to start an order."
        checkoutLabel="Request made-to-order quote"
      />
    </KalmoCartContext.Provider>
  )
}

export function useKalmoCart(): KalmoCartContextValue {
  const ctx = React.useContext(KalmoCartContext)
  if (!ctx) throw new Error("useKalmoCart must be used within KalmoCartProvider")
  return ctx
}

/* ------------------------------------------------------------------- Nav */

const ACTIVE_MAP: Partial<Record<KalmoPageId, string>> = {
  "product-detail": "/shop",
  "journal-detail": "/journal",
}

export function KalmoNav({ activePage }: { activePage: KalmoPageId }) {
  const { content } = useTemplate()
  const { totalCount, setOpen, checkoutNotice, dismissNotice } = useKalmoCart()
  const brand = slotString(content, "brand.name", "Kalmo")
  const announcement = slotString(content, "brand.announcement")
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const activeHref = ACTIVE_MAP[activePage] ?? (activePage === "home" ? "/" : `/${activePage}`)

  return (
    <>
      {announcement ? (
        <div className="border-b border-border bg-secondary px-4 py-2 text-center text-xs text-secondary-foreground">
          {announcement}
        </div>
      ) : null}

      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className={cx(KALMO_SHELL, "flex h-[68px] items-center justify-between gap-4")}>
          <TemplateLink href="/" onClick={() => setMobileOpen(false)} className="font-heading text-xl font-semibold tracking-[-0.03em] text-foreground">
            {brand}
          </TemplateLink>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {content.nav.map((item) => {
              const active = activeHref === item.href
              return (
                <TemplateLink
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "rounded-sm px-3.5 py-2 text-sm transition-colors",
                    active ? "bg-secondary font-medium text-secondary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                </TemplateLink>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={`Open cart with ${totalCount} items`}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <span>Cart</span>
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-highlight px-1.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-highlight-foreground">
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex size-10 items-center justify-center rounded-sm border border-border text-foreground hover:bg-secondary md:hidden"
            >
              <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                {mobileOpen ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
              </svg>
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div className="border-t border-border bg-background px-5 py-4 md:hidden">
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {content.nav.map((item) => (
                <TemplateLink
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-sm px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  {item.label}
                </TemplateLink>
              ))}
            </nav>
          </div>
        ) : null}
      </header>

      {checkoutNotice ? (
        <div className="border-b border-border bg-highlight px-5 py-3 text-highlight-foreground">
          <div className={cx(KALMO_SHELL, "flex items-center justify-between gap-4 text-sm font-medium")}>
            <p>{checkoutNotice}</p>
            <button type="button" onClick={dismissNotice} className="shrink-0 underline">
              Dismiss
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}

export function KalmoPageHeader({ eyebrow, title, body }: { eyebrow?: string; title: string; body?: string }) {
  return (
    <section className="border-b border-border py-14 lg:py-20">
      <div className={KALMO_SHELL}>
        {eyebrow ? (
          <Reveal variant="fade">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">{eyebrow}</p>
          </Reveal>
        ) : null}
        <Reveal variant="rise" as="h1" className="mt-3 max-w-4xl font-heading text-[clamp(2.1rem,4.4vw,3.6rem)] font-medium leading-[1.06] tracking-[-0.03em] text-foreground">
          {title}
        </Reveal>
        {body ? (
          <Reveal variant="up" delay={0.08} as="p" className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {body}
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- Footer */

export function KalmoFooter() {
  const { content } = useTemplate()
  const brand = slotString(content, "brand.name", "Kalmo")
  const tagline = slotString(content, "brand.tagline")
  const copyright = slotString(content, "footer.copyright")
  const infoDocs = slotList<KalmoInfoDoc>(content, "info.docs")

  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className={cx(KALMO_SHELL, "py-14 lg:py-16")}>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <TemplateLink href="/" className="font-heading text-xl font-semibold tracking-[-0.03em] text-foreground">
              {brand}
            </TemplateLink>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">{tagline}</p>
            <p className="mt-4 font-mono text-xs text-muted-foreground">hello@kalmo.studio · +351 220 418 600</p>
          </div>

          <nav aria-label="Shop">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Store</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <TemplateLink href="/shop" className="hover:text-muted-foreground">
                  All furniture
                </TemplateLink>
              </li>
              <li>
                <TemplateLink href="/rooms" className="hover:text-muted-foreground">
                  Shop by room
                </TemplateLink>
              </li>
              <li>
                <TemplateLink href="/journal" className="hover:text-muted-foreground">
                  Journal
                </TemplateLink>
              </li>
            </ul>
          </nav>

          <nav aria-label="Studio">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Studio</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <TemplateLink href="/about" className="hover:text-muted-foreground">
                  About Kalmo
                </TemplateLink>
              </li>
              <li>
                <TemplateLink href="/contact" className="hover:text-muted-foreground">
                  Contact & swatches
                </TemplateLink>
              </li>
            </ul>
          </nav>

          <nav aria-label="Information">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Information</p>
            <ul className="mt-3 space-y-2 text-sm">
              {infoDocs.map((doc) => (
                <li key={doc.slug}>
                  <TemplateLink href={`/info/${doc.slug}`} className="hover:text-muted-foreground">
                    {doc.title}
                  </TemplateLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{copyright}</p>
          <p className="font-mono">Prices in USD · Made to order</p>
        </div>
      </div>
    </footer>
  )
}
