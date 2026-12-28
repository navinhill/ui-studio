"use client"

import * as React from "react"
import { Parallax, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { HeroGallery, type HeroGallerySlide } from "../../harvested/index.ts"
import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import { assetUrl, slotList, slotMedia, slotObject, slotString } from "../../slots.ts"
import { KALMO_SHELL, KalmoPageHeader, cx, useKalmoCart } from "./chrome.tsx"
import type {
  KalmoHeroSlide,
  KalmoInfoDoc,
  KalmoJournalArticle,
  KalmoLink,
  KalmoProduct,
  KalmoRoom,
  KalmoRule,
  KalmoWorkshop,
} from "./content.ts"

/* ----------------------------------------------------------- Product Card */

function KalmoProductCard({ product }: { product: KalmoProduct }) {
  const { addProduct } = useKalmoCart()

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
      <TemplateLink href={`/products/${product.slug}`} className="relative block overflow-hidden bg-secondary/40">
        <Media
          media={product.image}
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-sm bg-background/90 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground">
          {product.number} · {product.badge}
        </span>
      </TemplateLink>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{product.roomLabel}</span>
          <span className="font-mono">
            ★ {product.rating} ({product.reviews})
          </span>
        </div>

        <TemplateLink href={`/products/${product.slug}`} className="mt-2 font-heading text-lg font-medium text-foreground hover:underline">
          {product.name}
        </TemplateLink>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{product.description}</p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="font-mono text-base font-semibold tabular-nums text-foreground">
            ${product.price.toLocaleString("en-US")}
          </span>
          <button
            type="button"
            onClick={() => addProduct(product)}
            className="rounded-sm bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Add to cart
          </button>
        </div>
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------ Home */

export function KalmoHomePage() {
  const { content, assetBase, onNavigate } = useTemplate()
  const rawSlides = slotList<KalmoHeroSlide>(content, "home.hero.slides")
  const gallerySlides = React.useMemo<HeroGallerySlide[]>(
    () =>
      rawSlides.map((slide) => ({
        id: slide.id,
        headline: slide.headline,
        room: slide.room,
        name: slide.name,
        price: slide.price,
        href: slide.href,
        imageSrc: assetUrl(assetBase, slide.image.src),
        imageAlt: slide.image.alt,
      })),
    [rawSlides, assetBase],
  )

  const rooms = slotList<KalmoRoom>(content, "rooms.items")
  const featured = slotList<KalmoProduct>(content, "products.items").slice(0, 6)
  const craftImage = slotMedia(content, "home.craft.image")
  const craftCta = slotObject<KalmoLink>(content, "home.craft.cta")
  const roomsCta = slotObject<KalmoLink>(content, "home.rooms.cta")
  const featuredCta = slotObject<KalmoLink>(content, "home.featured.cta")
  const journalCta = slotObject<KalmoLink>(content, "home.journal.cta")
  const articles = slotList<KalmoJournalArticle>(content, "journal.items").slice(0, 3)

  return (
    <>
      <section className="border-b border-border py-8 lg:py-12">
        <div className={KALMO_SHELL}>
          <HeroGallery
            slides={gallerySlides}
            autoplay
            intervalSec={6}
            onSelectSlide={(slide) => {
              if (slide.href && onNavigate) onNavigate(slide.href)
            }}
          />
        </div>
      </section>

      <section className="border-b border-border py-16 lg:py-24">
        <div className={KALMO_SHELL}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                {slotString(content, "home.rooms.eyebrow")}
              </p>
              <Reveal variant="up" as="h2" className="mt-2 font-heading text-[clamp(1.8rem,3.4vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em]">
                {slotString(content, "home.rooms.title")}
              </Reveal>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{slotString(content, "home.rooms.body")}</p>
            </div>
            {roomsCta ? (
              <TemplateLink href={roomsCta.href} className="shrink-0 text-sm font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground">
                {roomsCta.label}
              </TemplateLink>
            ) : null}
          </div>

          <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rooms.map((room) => (
              <StaggerItem key={room.slug}>
                <TemplateLink
                  href={`/rooms/${room.slug}`}
                  className="group block overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card"
                >
                  <div className="overflow-hidden">
                    <Media
                      media={room.image}
                      className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-heading text-base font-medium text-foreground group-hover:underline">{room.name}</span>
                      <span className="font-mono">{room.pieceCount}</span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{room.headline}</p>
                  </div>
                </TemplateLink>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="border-b border-border bg-secondary/30 py-16 lg:py-24">
        <div className={KALMO_SHELL}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                {slotString(content, "home.featured.eyebrow")}
              </p>
              <h2 className="mt-2 font-heading text-[clamp(1.8rem,3.4vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em]">
                {slotString(content, "home.featured.title")}
              </h2>
            </div>
            {featuredCta ? (
              <TemplateLink
                href={featuredCta.href}
                className="inline-flex h-10 shrink-0 items-center rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                {featuredCta.label}
              </TemplateLink>
            ) : null}
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <KalmoProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border py-16 lg:py-24">
        <div className={KALMO_SHELL}>
          <div className="grid items-center gap-10 lg:grid-cols-2">
            {craftImage ? (
              <Parallax speed={0.14}>
                <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                  <Media media={craftImage} className="aspect-[16/11] w-full object-cover" />
                </div>
              </Parallax>
            ) : null}
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                {slotString(content, "home.craft.eyebrow")}
              </p>
              <h2 className="mt-3 font-heading text-[clamp(1.8rem,3.2vw,2.6rem)] font-medium leading-[1.1] tracking-[-0.03em]">
                {slotString(content, "home.craft.title")}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">{slotString(content, "home.craft.body")}</p>
              {craftCta ? (
                <TemplateLink
                  href={craftCta.href}
                  className="mt-7 inline-flex h-10 items-center rounded-full bg-highlight px-5 text-xs font-semibold text-highlight-foreground hover:opacity-90"
                >
                  {craftCta.label}
                </TemplateLink>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className={KALMO_SHELL}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                {slotString(content, "home.journal.eyebrow")}
              </p>
              <h2 className="mt-2 font-heading text-[clamp(1.7rem,3vw,2.4rem)] font-medium tracking-[-0.03em]">
                {slotString(content, "home.journal.title")}
              </h2>
            </div>
            {journalCta ? (
              <TemplateLink href={journalCta.href} className="text-sm font-medium text-foreground underline underline-offset-4">
                {journalCta.label}
              </TemplateLink>
            ) : null}
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {articles.map((article) => (
              <TemplateLink
                key={article.slug}
                href={`/journal/${article.slug}`}
                className="group flex flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card"
              >
                <div className="overflow-hidden">
                  <Media media={article.image} className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-5">
                  <p className="font-mono text-xs text-muted-foreground">
                    {article.category} · {article.readTime}
                  </p>
                  <h3 className="mt-2 font-heading text-lg font-medium leading-snug text-foreground group-hover:underline">
                    {article.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{article.excerpt}</p>
                </div>
              </TemplateLink>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------ Shop */

export function KalmoShopPage() {
  const { content } = useTemplate()
  const products = slotList<KalmoProduct>(content, "products.items")
  const [category, setCategory] = React.useState("All")
  const categories = React.useMemo(() => ["All", ...Array.from(new Set(products.map((p) => p.category)))], [products])
  const filtered = category === "All" ? products : products.filter((p) => p.category === category)

  return (
    <>
      <KalmoPageHeader
        eyebrow={slotString(content, "shop.header.eyebrow")}
        title={slotString(content, "shop.header.title")}
        body={slotString(content, "shop.header.body")}
      />

      <section className="py-12 lg:py-20">
        <div className={KALMO_SHELL}>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cx(
                    "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
                    category === cat
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {filtered.length} piece{filtered.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <KalmoProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/* -------------------------------------------------------- Product Detail */

export function KalmoProductDetailPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const { addProduct } = useKalmoCart()
  const products = slotList<KalmoProduct>(content, "products.items")
  const product = products.find((p) => p.slug === slug) ?? products[0]
  const [selectedFinish, setSelectedFinish] = React.useState<string>("")

  React.useEffect(() => {
    if (product) setSelectedFinish(product.finishes[0] ?? "")
  }, [product])

  if (!product) return null
  const related = products.filter((p) => p.slug !== product.slug && (p.room === product.room || p.category === product.category)).slice(0, 3)

  return (
    <section className="py-12 lg:py-16">
      <div className={KALMO_SHELL}>
        <TemplateLink href="/shop" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to shop
        </TemplateLink>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
            <Media media={product.image} priority className="aspect-[4/3] w-full object-cover" />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
              <span className="rounded-sm bg-secondary px-2 py-0.5 font-mono text-secondary-foreground">{product.roomLabel}</span>
              <span className="rounded-sm bg-highlight px-2 py-0.5 font-mono font-medium text-highlight-foreground">{product.badge}</span>
              <span className="font-mono">
                ★ {product.rating} ({product.reviews})
              </span>
            </div>

            <h1 className="mt-4 font-heading text-3xl font-medium tracking-[-0.03em] text-foreground sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground">
              ${product.price.toLocaleString("en-US")}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{product.description}</p>

            <div className="mt-6">
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">Timber & upholstery</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.finishes.map((finish) => (
                  <button
                    key={finish}
                    type="button"
                    onClick={() => setSelectedFinish(finish)}
                    className={cx(
                      "rounded-sm border px-3 py-2 text-xs font-medium transition-colors",
                      selectedFinish === finish
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-secondary",
                    )}
                  >
                    {finish}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => addProduct(product, selectedFinish || product.finishes[0])}
                className="inline-flex h-12 flex-1 items-center justify-center rounded-sm bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Add to cart — ${product.price.toLocaleString("en-US")}
              </button>
              <TemplateLink
                href="/contact"
                className="inline-flex h-12 items-center justify-center rounded-sm border border-border bg-card px-5 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Request swatches
              </TemplateLink>
            </div>

            <dl className="mt-8 space-y-3 border-t border-border pt-6 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Lead time</dt>
                <dd className="font-mono text-foreground">{product.leadTime}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Dimensions</dt>
                <dd className="font-mono text-right text-foreground">{product.dimensions}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Materials</dt>
                <dd className="text-right text-foreground">{product.materials}</dd>
              </div>
            </dl>
          </div>
        </div>

        {related.length > 0 ? (
          <div className="mt-20 border-t border-border pt-12">
            <h2 className="font-heading text-2xl font-medium text-foreground">Pairs well with</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <KalmoProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- Rooms */

export function KalmoRoomsPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const rooms = slotList<KalmoRoom>(content, "rooms.items")
  const products = slotList<KalmoProduct>(content, "products.items")
  const [activeRoom, setActiveRoom] = React.useState<string>(slug || "all")

  React.useEffect(() => {
    setActiveRoom(slug || "all")
  }, [slug])

  const visibleRooms = activeRoom === "all" ? rooms : rooms.filter((r) => r.slug === activeRoom)

  return (
    <>
      <KalmoPageHeader
        eyebrow={slotString(content, "rooms.header.eyebrow")}
        title={slotString(content, "rooms.header.title")}
        body={slotString(content, "rooms.header.body")}
      />

      <section className="py-12 lg:py-20">
        <div className={KALMO_SHELL}>
          <div className="mb-10 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveRoom("all")}
              className={cx(
                "rounded-full border px-4 py-1.5 text-xs font-medium",
                activeRoom === "all" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground",
              )}
            >
              All rooms
            </button>
            {rooms.map((room) => (
              <button
                key={room.slug}
                type="button"
                onClick={() => setActiveRoom(room.slug)}
                className={cx(
                  "rounded-full border px-4 py-1.5 text-xs font-medium",
                  activeRoom === room.slug ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground",
                )}
              >
                {room.name}
              </button>
            ))}
          </div>

          <div className="space-y-16">
            {visibleRooms.map((room) => {
              const roomProducts = products.filter((p) => p.room === room.slug)
              return (
                <div key={room.slug} className="space-y-8 border-b border-border pb-14 last:border-b-0">
                  <div className="grid items-center gap-8 lg:grid-cols-2">
                    <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                      <Media media={room.image} className="aspect-[16/10] w-full object-cover" />
                    </div>
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                        {room.name} · {room.pieceCount}
                      </p>
                      <h2 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground">{room.headline}</h2>
                      <p className="mt-3 text-base leading-relaxed text-muted-foreground">{room.summary}</p>
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {roomProducts.map((product) => (
                      <KalmoProductCard key={product.slug} product={product} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}

/* --------------------------------------------------------------- Journal */

export function KalmoJournalPage() {
  const { content } = useTemplate()
  const articles = slotList<KalmoJournalArticle>(content, "journal.items")

  return (
    <>
      <KalmoPageHeader
        eyebrow={slotString(content, "journal.header.eyebrow")}
        title={slotString(content, "journal.header.title")}
        body={slotString(content, "journal.header.body")}
      />

      <section className="py-12 lg:py-20">
        <div className={KALMO_SHELL}>
          <div className="grid gap-8 md:grid-cols-2">
            {articles.map((article) => (
              <TemplateLink
                key={article.slug}
                href={`/journal/${article.slug}`}
                className="group flex flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card"
              >
                <div className="overflow-hidden">
                  <Media media={article.image} className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="font-mono text-xs text-muted-foreground">
                    {article.category} · {article.readTime} · {article.date}
                  </p>
                  <h2 className="mt-2.5 font-heading text-2xl font-medium leading-snug text-foreground group-hover:underline">
                    {article.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>
                  <p className="mt-auto pt-4 text-xs font-medium text-foreground">By {article.author}</p>
                </div>
              </TemplateLink>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function KalmoJournalDetailPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const articles = slotList<KalmoJournalArticle>(content, "journal.items")
  const article = articles.find((a) => a.slug === slug) ?? articles[0]
  if (!article) return null
  const more = articles.filter((a) => a.slug !== article.slug).slice(0, 2)

  return (
    <article className="py-12 lg:py-20">
      <div className="mx-auto w-full max-w-[820px] px-5 sm:px-8">
        <TemplateLink href="/journal" className="text-sm text-muted-foreground hover:text-foreground">
          ← All journal stories
        </TemplateLink>
        <p className="mt-6 font-mono text-xs text-muted-foreground">
          {article.category} · {article.readTime} · {article.date}
        </p>
        <h1 className="mt-3 font-heading text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.03em] text-foreground">
          {article.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>
        <p className="mt-3 text-xs font-medium text-foreground">Words by {article.author}</p>

        <div className="mt-8 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
          <Media media={article.image} priority className="aspect-[16/10] w-full object-cover" />
        </div>

        <div className="mt-10 space-y-6">
          {article.paragraphs.map((para, idx) => (
            <p key={idx} className="text-base leading-relaxed text-muted-foreground">
              {para}
            </p>
          ))}
        </div>

        {more.length > 0 ? (
          <div className="mt-16 border-t border-border pt-10">
            <h2 className="font-heading text-xl font-medium text-foreground">More from the journal</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {more.map((rel) => (
                <TemplateLink key={rel.slug} href={`/journal/${rel.slug}`} className="group rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
                  <p className="font-mono text-xs text-muted-foreground">{rel.category}</p>
                  <h3 className="mt-2 font-heading text-base font-medium text-foreground group-hover:underline">{rel.title}</h3>
                </TemplateLink>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </article>
  )
}

/* ----------------------------------------------------------------- About */

export function KalmoAboutPage() {
  const { content } = useTemplate()
  const storyImage = slotMedia(content, "about.story.image")
  const secondaryImage = slotMedia(content, "about.story.secondaryImage")
  const rules = slotList<KalmoRule>(content, "about.rules")
  const workshops = slotList<KalmoWorkshop>(content, "about.workshops")

  return (
    <>
      <KalmoPageHeader
        eyebrow={slotString(content, "about.header.eyebrow")}
        title={slotString(content, "about.header.title")}
        body={slotString(content, "about.header.body")}
      />

      <section className="border-b border-border py-14 lg:py-20">
        <div className={KALMO_SHELL}>
          <div className="grid items-center gap-10 lg:grid-cols-2">
            {storyImage ? (
              <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                <Media media={storyImage} className="aspect-[16/11] w-full object-cover" />
              </div>
            ) : null}
            <div>
              <h2 className="font-heading text-3xl font-medium tracking-tight text-foreground">
                {slotString(content, "about.story.title")}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">{slotString(content, "about.story.body")}</p>
              {secondaryImage ? (
                <div className="mt-7 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                  <Media media={secondaryImage} className="aspect-[16/9] w-full object-cover" />
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {rules.map((rule) => (
              <div key={rule.index} className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
                <span className="font-mono text-xs text-muted-foreground">{rule.index}</span>
                <h3 className="mt-3 font-heading text-xl font-medium text-foreground">{rule.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{rule.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className={KALMO_SHELL}>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Workshops & showrooms</p>
          <h2 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground">Three towns, one bench standard.</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {workshops.map((ws) => (
              <div key={ws.city} className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-xl font-medium text-foreground">{ws.city}</h3>
                  <span className="rounded-sm bg-highlight px-2 py-0.5 font-mono text-xs font-medium text-highlight-foreground">
                    {ws.makers}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{ws.role}</p>
                <p className="mt-4 text-sm text-foreground">{ws.address}</p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">{ws.hours}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/* --------------------------------------------------------------- Contact */

export function KalmoContactPage() {
  const { content } = useTemplate()
  const desks = slotList<{ label: string; value: string; href: string }>(content, "contact.desks")
  const [sent, setSent] = React.useState(false)

  return (
    <>
      <KalmoPageHeader
        eyebrow={slotString(content, "contact.header.eyebrow")}
        title={slotString(content, "contact.header.title")}
        body={slotString(content, "contact.header.body")}
      />

      <section className="py-14 lg:py-20">
        <div className={KALMO_SHELL}>
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-4">
              {desks.map((desk) => (
                <div key={desk.label} className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
                  <p className="font-mono text-xs uppercase text-muted-foreground">{desk.label}</p>
                  <TemplateLink href={desk.href} className="mt-1 inline-block text-base font-medium text-foreground hover:underline">
                    {desk.value}
                  </TemplateLink>
                </div>
              ))}
            </div>

            <div className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 sm:p-8">
              <h2 className="font-heading text-2xl font-medium text-foreground">Send us a message</h2>
              {sent ? (
                <div className="mt-6 rounded-sm border border-border bg-secondary p-5">
                  <p className="text-sm font-medium text-foreground">Message received by our Porto team.</p>
                  <p className="mt-1 text-xs text-muted-foreground">We reply within one working day.</p>
                  <button type="button" onClick={() => setSent(false)} className="mt-3 text-xs font-medium underline">
                    Write another message
                  </button>
                </div>
              ) : (
                <form
                  className="mt-6 space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault()
                    setSent(true)
                  }}
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm">
                      <span className="font-medium text-foreground">Name</span>
                      <input type="text" required className="mt-1.5 h-11 w-full rounded-sm border border-border bg-background px-3 text-sm" />
                    </label>
                    <label className="block text-sm">
                      <span className="font-medium text-foreground">Email</span>
                      <input type="email" required className="mt-1.5 h-11 w-full rounded-sm border border-border bg-background px-3 text-sm" />
                    </label>
                  </div>
                  <label className="block text-sm">
                    <span className="font-medium text-foreground">Topic</span>
                    <select className="mt-1.5 h-11 w-full rounded-sm border border-border bg-background px-3 text-sm">
                      <option>Question about a piece</option>
                      <option>Order or delivery</option>
                      <option>Free timber & fabric swatches</option>
                      <option>Showroom visit</option>
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="font-medium text-foreground">Message</span>
                    <textarea rows={4} required className="mt-1.5 w-full rounded-sm border border-border bg-background p-3 text-sm" />
                  </label>
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center rounded-sm bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90"
                  >
                    Send message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------ Info */

export function KalmoInfoPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const docs = slotList<KalmoInfoDoc>(content, "info.docs")
  const doc = docs.find((d) => d.slug === slug) ?? docs[0]
  if (!doc) return null

  return (
    <section className="py-14 lg:py-20">
      <div className={KALMO_SHELL}>
        <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
          <nav aria-label="Information pages" className="space-y-1">
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Information</p>
            {docs.map((item) => (
              <TemplateLink
                key={item.slug}
                href={`/info/${item.slug}`}
                className={cx(
                  "block rounded-sm px-3 py-2 text-sm transition-colors",
                  item.slug === doc.slug
                    ? "bg-secondary font-medium text-secondary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.title}
              </TemplateLink>
            ))}
          </nav>

          <div className="max-w-2xl">
            <p className="font-mono text-xs text-muted-foreground">{doc.updated}</p>
            <h1 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">{doc.title}</h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">{doc.summary}</p>
            <div className="mt-10 space-y-8 border-t border-border pt-8">
              {doc.sections.map((section) => (
                <div key={section.heading}>
                  <h2 className="font-heading text-xl font-medium text-foreground">{section.heading}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{section.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- Not Found */

export function KalmoNotFoundPage() {
  const { content } = useTemplate()
  const cta = slotObject<KalmoLink>(content, "notFound.cta")

  return (
    <section className="py-24 lg:py-32">
      <div className={cx(KALMO_SHELL, "text-center")}>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{slotString(content, "notFound.code", "404")}</p>
        <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-foreground">{slotString(content, "notFound.title")}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">{slotString(content, "notFound.body")}</p>
        {cta ? (
          <div className="mt-7">
            <TemplateLink
              href={cta.href}
              className="inline-flex h-11 items-center rounded-sm bg-primary px-6 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              {cta.label}
            </TemplateLink>
          </div>
        ) : null}
      </div>
    </section>
  )
}
