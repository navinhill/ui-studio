"use client"

import * as React from "react"
import { Marquee, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type {
  MuchoFaqItem,
  MuchoLocationItem,
  MuchoMenuCategoryId,
  MuchoMenuItem,
  MuchoSocialItem,
} from "./content.ts"

export function MuchoHomePage() {
  const { content } = useTemplate()
  const tickerItems = slotList<string>(content, "home.ticker.items")
  const categories = slotList<MuchoMenuCategoryId>(content, "home.menu.categories")
  const allMenuItems = slotList<MuchoMenuItem>(content, "home.menu.items")
  const locations = slotList<MuchoLocationItem>(content, "home.locations.items")
  const faqs = slotList<MuchoFaqItem>(content, "home.faq.items")
  const socialPosts = slotList<MuchoSocialItem>(content, "home.social.items")

  const [activeCategory, setActiveCategory] = React.useState<MuchoMenuCategoryId>(categories[0] ?? "Tacos")
  const [openFaq, setOpenFaq] = React.useState<number | null>(0)

  const visibleItems = React.useMemo(
    () => allMenuItems.filter((item) => item.category === activeCategory),
    [allMenuItems, activeCategory],
  )

  return (
    <div>
      {/* Hero with bg-highlight agave band + taco platter */}
      <section className="bg-highlight text-highlight-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
          <Reveal variant="rise" trigger="mount" className="space-y-6 lg:col-span-6">
            <p className="inline-flex rounded-full border border-highlight-foreground/25 px-3.5 py-1 text-xs font-bold tracking-[0.18em] uppercase">
              <Slot id="home.hero.eyebrow" />
            </p>
            <h1 className="font-heading text-5xl font-black leading-[0.94] tracking-tight sm:text-6xl lg:text-7xl">
              <span className="block">
                <Slot id="home.hero.titleLine1" />
              </span>
              <span className="block text-highlight-foreground/90">
                <Slot id="home.hero.titleLine2" />
              </span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-highlight-foreground/85 sm:text-lg">
              <Slot id="home.hero.body" />
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <TemplateLink
                href="/#menu"
                className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 text-xs font-bold tracking-[0.14em] uppercase text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Slot id="common.orderCta" />
              </TemplateLink>
              <TemplateLink
                href="/#locations"
                className="inline-flex h-12 items-center justify-center rounded-full border border-highlight-foreground/35 px-7 text-xs font-bold tracking-[0.14em] uppercase text-highlight-foreground transition-colors hover:bg-highlight-foreground/10"
              >
                <Slot id="common.locationsCta" />
              </TemplateLink>
            </div>
          </Reveal>

          <Reveal variant="scale" trigger="mount" delay={0.1} className="lg:col-span-6">
            <div className="overflow-hidden rounded-[var(--ui-radius-container,1.5rem)] border border-highlight-foreground/15 bg-background/10 shadow-2xl">
              <Media
                id="home.hero.image"
                priority
                className="aspect-[1422/931] w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Marquee Ticker */}
      <section aria-label="Highlights" className="border-y border-border bg-primary py-3.5 text-primary-foreground">
        <Marquee speed={48} gap={28}>
          {tickerItems.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-7 font-heading text-xs font-extrabold tracking-[0.18em] uppercase sm:text-sm"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="text-primary-foreground/50">
                ✦
              </span>
            </span>
          ))}
        </Marquee>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal variant="up" className="lg:col-span-6">
            <div className="overflow-hidden rounded-[var(--ui-radius-container,1.5rem)] border border-border bg-card shadow-lg">
              <Media id="home.about.image" className="aspect-square w-full object-cover" />
            </div>
          </Reveal>
          <Reveal variant="up" delay={0.08} className="space-y-5 lg:col-span-6">
            <p className="text-xs font-bold tracking-[0.18em] uppercase text-primary">
              <Slot id="home.about.eyebrow" />
            </p>
            <h2 className="font-heading text-4xl font-black leading-[0.95] tracking-tight text-foreground sm:text-5xl">
              <Slot id="home.about.heading" />
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              <Slot id="home.about.body" />
            </p>
            <div className="pt-2">
              <TemplateLink
                href="/#menu"
                className="inline-flex h-11 items-center justify-center rounded-full bg-foreground px-6 text-xs font-bold tracking-[0.14em] uppercase text-background transition-opacity hover:opacity-90"
              >
                <Slot id="home.about.cta" />
              </TemplateLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Interactive 5-Tab Menu */}
      <section id="menu" className="border-y border-border bg-secondary/45 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal variant="up" className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="space-y-2">
              <p className="text-xs font-bold tracking-[0.18em] uppercase text-primary">
                <Slot id="home.menu.eyebrow" />
              </p>
              <h2 className="font-heading text-4xl font-black leading-none tracking-tight text-foreground sm:text-6xl">
                <Slot id="home.menu.heading" />
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Menu categories"
              className="flex flex-wrap gap-2"
            >
              {categories.map((cat) => {
                const isActive = cat === activeCategory
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat)}
                    className={
                      "h-10 rounded-full px-5 text-xs font-bold tracking-[0.12em] uppercase transition-colors " +
                      (isActive
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-foreground hover:bg-secondary")
                    }
                  >
                    {cat}
                  </button>
                )
              })}
            </div>
          </Reveal>

          <Stagger
            key={activeCategory}
            className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleItems.map((dish) => (
              <StaggerItem key={dish.id}>
                <article className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-component,1rem)] border border-border bg-card transition-transform duration-300 hover:-translate-y-1">
                  <div className="overflow-hidden bg-secondary/50">
                    <Media
                      media={dish.image}
                      className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-heading text-lg font-extrabold tracking-tight text-foreground">
                        {dish.title}
                      </h3>
                      <span className="shrink-0 font-mono text-sm font-bold text-primary">
                        {dish.price}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {dish.description}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 4 Locations */}
      <section id="locations" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <Reveal variant="up" className="space-y-2">
          <p className="text-xs font-bold tracking-[0.18em] uppercase text-primary">
            <Slot id="home.locations.eyebrow" />
          </p>
          <h2 className="font-heading text-4xl font-black leading-none tracking-tight text-foreground sm:text-6xl">
            <Slot id="home.locations.heading" />
          </h2>
        </Reveal>

        <Stagger className="mt-10 grid gap-6 md:grid-cols-2">
          {locations.map((loc) => (
            <StaggerItem key={loc.id}>
              <article className="overflow-hidden rounded-[var(--ui-radius-component,1rem)] border border-border bg-card">
                <Media media={loc.image} className="aspect-[3/2] w-full object-cover" />
                <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end">
                  <div className="space-y-1.5">
                    <h3 className="font-heading text-2xl font-black tracking-tight text-foreground">
                      {loc.name}
                    </h3>
                    <p className="text-sm font-medium text-foreground/85">{loc.address}</p>
                    <p className="font-mono text-xs text-muted-foreground">{loc.hoursWeekday}</p>
                    <p className="font-mono text-xs text-muted-foreground">{loc.hoursWeekend}</p>
                  </div>
                  <TemplateLink
                    href={loc.directionsHref}
                    className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border border-border bg-secondary px-5 text-xs font-bold tracking-[0.12em] uppercase text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <Slot id="common.directionsCta" />
                  </TemplateLink>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Taco Tuesday Feature Band */}
      <section id="taco-tuesday" className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
          <Reveal variant="up" className="space-y-5 lg:col-span-5">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary-foreground/80">
              <Slot id="home.tacoTuesday.eyebrow" />
            </p>
            <h2 className="font-heading text-5xl font-black leading-[0.92] tracking-tight sm:text-6xl">
              <Slot id="home.tacoTuesday.heading" />
            </h2>
            <p className="text-base leading-relaxed text-primary-foreground/90">
              <Slot id="home.tacoTuesday.body" />
            </p>
            <div className="pt-2">
              <TemplateLink
                href="/#locations"
                className="inline-flex h-12 items-center justify-center rounded-full bg-background px-7 text-xs font-bold tracking-[0.14em] uppercase text-foreground transition-opacity hover:opacity-90"
              >
                <Slot id="home.tacoTuesday.cta" />
              </TemplateLink>
            </div>
          </Reveal>
          <Reveal variant="scale" delay={0.08} className="lg:col-span-7">
            <div className="overflow-hidden rounded-[var(--ui-radius-container,1.5rem)] border border-primary-foreground/20 shadow-2xl">
              <Media id="home.tacoTuesday.image" className="aspect-[1774/860] w-full object-cover" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5-Item FAQ Accordion */}
      <section id="faq" className="mx-auto max-w-4xl px-5 py-20 sm:px-8 lg:py-28">
        <Reveal variant="up" className="space-y-2 text-center">
          <p className="text-xs font-bold tracking-[0.18em] uppercase text-primary">
            <Slot id="home.faq.eyebrow" />
          </p>
          <h2 className="font-heading text-4xl font-black leading-none tracking-tight text-foreground sm:text-6xl">
            <Slot id="home.faq.heading" />
          </h2>
        </Reveal>

        <div className="mt-10 divide-y divide-border rounded-[var(--ui-radius-component,1rem)] border border-border bg-card">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index
            return (
              <div key={faq.question} className="p-5 sm:p-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-heading text-lg font-bold text-foreground">{faq.question}</span>
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-base font-bold text-secondary-foreground"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen ? (
                  <p className="mt-3 pr-8 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {faq.answer}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
      </section>

      {/* Instagram Strip */}
      <section className="border-t border-border bg-secondary/40 py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal variant="up" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <p className="text-xs font-bold tracking-[0.18em] uppercase text-primary">
                <Slot id="home.social.eyebrow" />
              </p>
              <h2 className="font-heading text-3xl font-black tracking-tight text-foreground sm:text-5xl">
                <Slot id="home.social.heading" />
              </h2>
            </div>
            <TemplateLink
              href="https://instagram.com"
              className="font-mono text-sm font-semibold text-foreground underline underline-offset-4 hover:text-primary"
            >
              <Slot id="home.social.handle" />
            </TemplateLink>
          </Reveal>

          <Stagger className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {socialPosts.map((post) => (
              <StaggerItem key={post.id}>
                <figure className="group overflow-hidden rounded-[var(--ui-radius-component,1rem)] border border-border bg-card">
                  <Media
                    media={post.image}
                    className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <figcaption className="p-3 text-xs text-muted-foreground">{post.caption}</figcaption>
                </figure>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </div>
  )
}
