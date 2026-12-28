"use client"

import { useState } from "react"
import { BookOpen, Disc3, Home, Layers, Mail } from "lucide-react"
import {
  CaseStack,
  HARVESTED_COMPONENTS_CATALOG,
  HeroGallery,
  InteractiveBook,
  MenuDock,
  NotFoundTerminal,
  PreviewPlayer,
  SectionVideo,
  StoreCartDrawer,
  TileField,
  WindowFrame,
  type CartLineItem,
} from "@navin_hill/ui-studio-templates/components"

const SAMPLE_BOOK_PAGES = [
  { title: "Field Notes", caption: "Vol. 01 · Interactive Spread" },
  { title: "Chapter One", caption: "Semantic OKLCH tokens across every surface." },
  { title: "Chapter Two", caption: "3D perspective flips with keyboard navigation." },
  { title: "Colophon", caption: "Reduced motion safe and framework agnostic." },
]

const SAMPLE_CASES = [
  { id: "c1", title: "Northwind Identity", subtitle: "Design system and multi-brand storefront.", meta: "Brand · 2026" },
  { id: "c2", title: "Kestrel Diagnostics", subtitle: "Clinical telemetry workstation and mobile triage.", meta: "Product · 2026" },
  { id: "c3", title: "Vesper Audio", subtitle: "Spatial listening room and hardware companion.", meta: "Audio · 2026" },
]

const SAMPLE_SLIDES = [
  {
    id: "s1",
    headline: "Quiet oak silhouettes for sunlit rooms",
    room: "Living Room",
    name: "Lina Lounge Chair",
    price: "$1,480",
  },
  {
    id: "s2",
    headline: "Warm stone dining tables built to gather",
    room: "Dining",
    name: "Sora Travertine Table",
    price: "$3,290",
  },
  {
    id: "s3",
    headline: "Soft architectural lighting in brushed brass",
    room: "Lighting",
    name: "Kuro Pendant Lamp",
    price: "$640",
  },
]

const INITIAL_CART: CartLineItem[] = [
  { id: "lina", name: "Lina Lounge Chair", detail: "Natural Oak · Boucle", price: 1480, qty: 1 },
  { id: "kuro", name: "Kuro Pendant Lamp", detail: "Brushed Brass", price: 640, qty: 2 },
]

function ComponentCard({
  slug,
  children,
}: {
  slug: string
  children: React.ReactNode
}) {
  const meta = HARVESTED_COMPONENTS_CATALOG.find((item) => item.slug === slug)
  return (
    <section className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 text-card-foreground">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-heading text-base font-semibold tracking-tight">{meta?.name ?? slug}</h3>
        <span className="font-mono text-xs text-muted-foreground">{meta?.exports.join(", ")}</span>
      </div>
      <div>{children}</div>
      {meta ? (
        <p className="text-xs text-muted-foreground">
          Source: {meta.sourceTemplate}
          {meta.originalOwner ? ` (${meta.originalOwner})` : ""}. {meta.notice}
        </p>
      ) : null}
    </section>
  )
}

export function HarvestedComponentsDemo() {
  const [dockActive, setDockActive] = useState("home")
  const [cartOpen, setCartOpen] = useState(true)
  const [cartItems, setCartItems] = useState<CartLineItem[]>(INITIAL_CART)
  const [terminalNote, setTerminalNote] = useState<string>("")

  const updateQty = (id: string, qty: number) => {
    setCartItems((prev) => (qty < 1 ? prev.filter((item) => item.id !== id) : prev.map((item) => (item.id === id ? { ...item, qty } : item))))
  }
  const removeItem = (id: string) => setCartItems((prev) => prev.filter((item) => item.id !== id))

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <ComponentCard slug="interactive-book">
          <div className="flex justify-center overflow-x-auto py-2">
            <InteractiveBook pages={SAMPLE_BOOK_PAGES} width={200} height={260} />
          </div>
        </ComponentCard>

        <ComponentCard slug="case-stack">
          <CaseStack items={SAMPLE_CASES} />
        </ComponentCard>

        <ComponentCard slug="preview-player">
          <PreviewPlayer
            track={{
              id: "t1",
              title: "Midnight in Kyoto",
              artist: "Studio Session · Preview",
              durationLabel: "0:30",
              durationSec: 30,
            }}
          />
        </ComponentCard>

        <ComponentCard slug="menu-dock">
          <div className="flex min-h-[96px] items-center justify-center rounded-[var(--ui-radius-control)] border border-border bg-muted/30 p-4">
            <MenuDock
              activeId={dockActive}
              onSelect={(id) => setDockActive(id)}
              items={[
                { id: "home", label: "Home", icon: <Home className="size-3.5" /> },
                { id: "rooms", label: "Rooms", icon: <Disc3 className="size-3.5" /> },
                { id: "archive", label: "Archive", icon: <BookOpen className="size-3.5" /> },
                { id: "notes", label: "Notes", icon: <Layers className="size-3.5" /> },
                { id: "contact", label: "Contact", icon: <Mail className="size-3.5" /> },
              ]}
            />
          </div>
        </ComponentCard>

        <ComponentCard slug="tile-field">
          <TileField cols={10} rows={4} className="h-52">
            <div className="rounded-[var(--ui-radius-control)] border border-border bg-background/90 px-4 py-2 text-xs font-medium shadow-sm backdrop-blur-xs">
              Move pointer across the grid
            </div>
          </TileField>
        </ComponentCard>

        <ComponentCard slug="section-video">
          <SectionVideo aspectClass="aspect-video" />
        </ComponentCard>
      </div>

      <ComponentCard slug="terminal-window">
        <div className="grid gap-4 lg:grid-cols-2">
          <WindowFrame title="notes — markdown">
            <div className="space-y-2 p-5 text-sm">
              <p className="font-heading font-semibold">Workspace Notes</p>
              <p className="text-muted-foreground">
                Tokenized window chrome ready for docs, changelogs, or desktop-inspired portfolios.
              </p>
            </div>
          </WindowFrame>
          <div className="flex flex-col gap-2">
            <NotFoundTerminal
              prompt="navin@ui-studio ~ % "
              path="/archive/404"
              onNavigate={(href) => setTerminalNote(`Navigated to ${href}`)}
            />
            {terminalNote ? <p className="font-mono text-xs text-muted-foreground">{terminalNote}</p> : null}
          </div>
        </div>
      </ComponentCard>

      <ComponentCard slug="store-cart-gallery">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <HeroGallery
            slides={SAMPLE_SLIDES}
            autoplay={false}
            onSelectSlide={(slide) => {
              setCartOpen(true)
              setCartItems((prev) => {
                const existing = prev.find((item) => item.id === slide.id)
                if (existing) return prev.map((item) => (item.id === slide.id ? { ...item, qty: item.qty + 1 } : item))
                const priceNum = Number((slide.price ?? "950").replace(/[^0-9.]/g, "")) || 950
                return [...prev, { id: slide.id, name: slide.name ?? slide.headline, detail: slide.room, price: priceNum, qty: 1 }]
              })
            }}
          />
          {cartOpen ? (
            <StoreCartDrawer
              inline
              open={cartOpen}
              onOpenChange={setCartOpen}
              items={cartItems}
              onUpdateQty={updateQty}
              onRemove={removeItem}
              onCheckout={() => setCartItems([])}
            />
          ) : (
            <div className="flex items-center justify-center rounded-[var(--ui-radius-panel)] border border-border bg-muted/20 p-6">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="rounded-sm border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                Reopen cart ({cartItems.reduce((sum, i) => sum + i.qty, 0)})
              </button>
            </div>
          )}
        </div>
      </ComponentCard>
    </div>
  )
}

export default HarvestedComponentsDemo
