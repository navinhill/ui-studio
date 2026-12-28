"use client"

/**
 * HeroGallery & StoreCartDrawer — editorial multi-slide storefront hero and slide-over cart drawer
 * harvested from Framer archive `Kalmo [tTlSDQSfEmnlWzwDmVAy]/code/Site/HeroGallery.tsx` & `Cart.tsx`.
 * Adapted to ui-studio semantic OKLCH tokens, `motion/react`, keyboard accessibility, and `prefers-reduced-motion`.
 */
import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface HeroGallerySlide {
  id: string
  headline: string
  room?: string
  name?: string
  price?: string
  imageSrc?: string
  imageAlt?: string
  href?: string
}

export interface HeroGalleryProps {
  slides: readonly HeroGallerySlide[]
  autoplay?: boolean
  intervalSec?: number
  onSelectSlide?: (slide: HeroGallerySlide) => void
  className?: string
}

export function HeroGallery({
  slides,
  autoplay = true,
  intervalSec = 6,
  onSelectSlide,
  className = "",
}: HeroGalleryProps) {
  const reduce = useReducedMotion()
  const [index, setIndex] = React.useState(0)
  const [hidden, setHidden] = React.useState(false)
  const count = slides.length

  const go = React.useCallback(
    (step: number) => {
      if (count < 2) return
      setIndex((cur) => (cur + step + count) % count)
    },
    [count],
  )

  React.useEffect(() => {
    if (typeof document === "undefined") return
    const onVis = () => setHidden(document.hidden)
    document.addEventListener("visibilitychange", onVis)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [])

  React.useEffect(() => {
    if (!autoplay || reduce || hidden || count < 2) return
    const timer = window.setInterval(() => go(1), Math.max(3, intervalSec) * 1000)
    return () => window.clearInterval(timer)
  }, [autoplay, reduce, hidden, count, intervalSec, go])

  if (count === 0) return null
  const active = slides[index % count]!

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured gallery"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); go(1) }
        else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1) }
      }}
      className={`relative overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card text-card-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <div className="relative min-h-[300px] sm:min-h-[360px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={reduce ? false : { opacity: 0.25, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0.25 }}
            transition={reduce ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex flex-col justify-between p-6"
          >
            {active.imageSrc ? (
              <img
                src={active.imageSrc}
                alt={active.imageAlt ?? active.name ?? active.headline}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full object-cover opacity-30"
              />
            ) : null}
            <div className="relative flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="font-mono uppercase tracking-wider">{active.room ?? "Featured"}</span>
              <span className="font-mono tabular-nums">
                {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
            </div>
            <div className="relative mt-auto flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-lg">
                <h3 className="font-heading text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                  {active.headline}
                </h3>
                {(active.name || active.price) ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {active.name}
                    {active.name && active.price ? " · " : ""}
                    {active.price ? <span className="font-mono text-foreground">{active.price}</span> : null}
                  </p>
                ) : null}
              </div>
              {onSelectSlide ? (
                <button
                  type="button"
                  onClick={() => onSelectSlide(active)}
                  className="rounded-full bg-highlight px-4 py-2 text-xs font-medium text-highlight-foreground transition-opacity hover:opacity-90"
                >
                  Inspect piece
                </button>
              ) : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {count > 1 ? (
        <div className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-2.5">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Select slide">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === index}
                aria-label={`Slide ${idx + 1}: ${slide.name ?? slide.headline}`}
                onClick={() => setIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === index ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous slide"
              title="Previous slide"
              className="flex size-8 items-center justify-center rounded-sm border border-border bg-background text-foreground hover:bg-muted"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                <path d="M10 3.5 5.5 8 10 12.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next slide"
              title="Next slide"
              className="flex size-8 items-center justify-center rounded-sm border border-border bg-background text-foreground hover:bg-muted"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                <path d="M6 3.5 10.5 8 6 12.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export interface CartLineItem {
  id: string
  name: string
  detail?: string
  price: number
  qty: number
  imageSrc?: string
}

export interface StoreCartDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: readonly CartLineItem[]
  onUpdateQty: (id: string, qty: number) => void
  onRemove: (id: string) => void
  onCheckout?: () => void
  currencySymbol?: string
  heading?: string
  emptyTitle?: string
  emptyText?: string
  checkoutLabel?: string
  /** Render inline inside a container instead of a fixed viewport overlay (ideal for embedded demos). */
  inline?: boolean
  className?: string
}

export function StoreCartDrawer({
  open,
  onOpenChange,
  items,
  onUpdateQty,
  onRemove,
  onCheckout,
  currencySymbol = "$",
  heading = "Cart",
  emptyTitle = "Your cart is empty",
  emptyText = "Add pieces from the catalog to build an order.",
  checkoutLabel = "Checkout",
  inline = false,
  className = "",
}: StoreCartDrawerProps) {
  const reduce = useReducedMotion()

  React.useEffect(() => {
    if (!open || inline || typeof window === "undefined") return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, inline, onOpenChange])

  const totalCount = items.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)

  const panel = (
    <div
      role={inline ? "region" : "dialog"}
      aria-modal={inline ? undefined : true}
      aria-label={heading}
      className={`flex h-full flex-col border border-border bg-card text-card-foreground ${
        inline ? "rounded-[var(--ui-radius-panel)]" : "ml-auto w-full max-w-md border-y-0 border-r-0 shadow-2xl"
      } ${className}`}
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h3 className="font-heading text-lg font-semibold tracking-tight">
          {heading}
          <span className="ml-2 font-mono text-sm font-normal tabular-nums text-muted-foreground">{totalCount}</span>
        </h3>
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="Close cart"
          title="Close cart"
          className="flex size-8 items-center justify-center rounded-sm border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {items.length === 0 ? (
          <div className="flex min-h-[160px] flex-col items-center justify-center text-center">
            <p className="text-sm font-medium">{emptyTitle}</p>
            <p className="mt-1 text-xs text-muted-foreground">{emptyText}</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex min-w-0 items-start gap-3">
                  {item.imageSrc ? (
                    <img
                      src={item.imageSrc}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="size-12 shrink-0 rounded-sm border border-border object-cover"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    {item.detail ? <p className="truncate text-xs text-muted-foreground">{item.detail}</p> : null}
                    <div className="mt-2 inline-flex items-center gap-1 rounded-sm border border-border">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => onUpdateQty(item.id, item.qty - 1)}
                        className="px-2 py-0.5 text-xs hover:bg-muted"
                      >
                        -
                      </button>
                      <span className="min-w-5 text-center font-mono text-xs tabular-nums">{item.qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => onUpdateQty(item.id, item.qty + 1)}
                        className="px-2 py-0.5 text-xs hover:bg-muted"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className="font-mono text-sm tabular-nums">
                    {currencySymbol}{(item.price * item.qty).toLocaleString("en-US")}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="text-xs text-muted-foreground hover:text-destructive"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-border bg-muted/30 px-5 py-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-mono font-semibold tabular-nums">
            {currencySymbol}{subtotal.toLocaleString("en-US")}
          </span>
        </div>
        <button
          type="button"
          disabled={items.length === 0}
          onClick={onCheckout}
          className="mt-3 w-full rounded-sm bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-45"
        >
          {checkoutLabel}
        </button>
      </div>
    </div>
  )

  if (inline) return open ? panel : null

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex">
          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => onOpenChange(false)}
            className="absolute inset-0 bg-background/70 backdrop-blur-xs"
          />
          <motion.div
            initial={reduce ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={reduce ? undefined : { x: "100%" }}
            transition={reduce ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 ml-auto h-full w-full max-w-md"
          >
            {panel}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  )
}
