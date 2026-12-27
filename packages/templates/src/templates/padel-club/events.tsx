"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotObject, slotString } from "../../slots.ts"
import { PadelButton, PadelCtaBand, PadelEventCard, PadelFaqs, SOCIAL_PATHS, cx } from "./chrome.tsx"
import type { PadelEvent, PadelEventDetail, PadelLink } from "./content.ts"
import { PadelNotFoundPage } from "./not-found.tsx"

/* -------------------------------------------------------------- page hero */

export function PageHero({
  kicker,
  title,
  body,
  meta,
  titleClassName,
}: {
  kicker?: string
  title: string
  body?: string
  meta?: string[]
  titleClassName?: string
}) {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <Media id="home.hero.bg" decorative className="absolute inset-0 size-full object-cover opacity-60" />
      <div aria-hidden className="absolute inset-0 bg-primary/55" />
      <div aria-hidden className="pointer-events-none absolute inset-x-3 inset-y-3 z-10 hidden border-x-[6px] border-primary-foreground/80 lg:block" />
      <div className="relative mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 py-20 text-center lg:px-8 lg:py-24">
        {kicker ? (
          <Reveal variant="rise" as="p" className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-foreground/80">
            {kicker}
          </Reveal>
        ) : null}
        <h1 className="mt-3 font-heading uppercase leading-[0.9] tracking-tight">
          <Reveal variant="rise" as="span" delay={0.05} className={cx("block text-[clamp(3rem,7.5vw,6.5rem)]", titleClassName)}>
            {title}
          </Reveal>
        </h1>
        {body ? (
          <Reveal variant="rise" as="p" delay={0.2} className="mt-6 max-w-xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
            {body}
          </Reveal>
        ) : null}
        {meta && meta.length > 0 ? (
          <Reveal variant="rise" delay={0.3} className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold">
            {meta.filter(Boolean).map((item) => (
              <span key={item} className="flex items-center gap-2">
                <span aria-hidden className="size-1.5 rounded-full bg-highlight" />
                {item}
              </span>
            ))}
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- events list */

export function PadelEventsPage() {
  const { content } = useTemplate()
  const events = slotList<PadelEvent>(content, "events.items")
  return (
    <>
      <PageHero
        kicker={slotString(content, "events.hero.kicker")}
        title={slotString(content, "events.hero.title")}
        body={slotString(content, "events.hero.body")}
        titleClassName="text-highlight"
      />
      <section className="bg-background py-16 text-foreground lg:py-24">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event, index) => (
              <PadelEventCard key={event.slug} event={event} href={`/event/${event.slug}`} delay={(index % 3) * 0.06} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/* ----------------------------------------------------------- event detail */

export function PadelEventDetailPage({ slug }: { slug?: string } = {}) {
  const { content } = useTemplate()
  const stored = slotObject<PadelEventDetail>(content, "eventDetail.event")
  const events = slotList<PadelEvent>(content, "events.items")
  const moreCta = slotObject<PadelLink>(content, "eventDetail.moreCta")
  if (!stored) return null
  // The featured event uses its full editorial detail; other CMS events reuse the layout with their own facts.
  const selected = slug ? events.find((event) => event.slug === slug) : undefined
  if (slug && slug !== stored.slug && !selected) return <PadelNotFoundPage />
  const detail: PadelEventDetail = selected && selected.slug !== stored.slug
    ? {
        ...stored,
        slug: selected.slug,
        category: selected.category,
        title: selected.title,
        date: selected.date,
        time: selected.time,
        price: selected.price,
        intro: selected.summary,
        image: selected.image,
        facts: [
          { label: "Date", value: selected.date },
          { label: "Time", value: selected.time },
          { label: "Price", value: selected.price },
          ...(selected.skill ? [{ label: "Skill level", value: selected.skill }] : []),
          ...(selected.format ? [{ label: "Format", value: selected.format }] : []),
          ...(selected.location ? [{ label: "Location", value: selected.location }] : []),
        ],
      }
    : stored
  const more = events
    .filter((event) => event.slug !== detail.slug)
    .slice(0, 3)
  const emailHref = `mailto:${detail.email}`
  const phoneHref = `tel:${detail.phone.replace(/[^+\d]/g, "")}`
  return (
    <>
      <PageHero
        kicker={detail.category}
        title={detail.title}
        meta={[detail.date, detail.time]}
        titleClassName="text-highlight"
      />
      <section className="bg-background py-16 text-foreground lg:py-24">
        <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 lg:grid-cols-[1.3fr_1fr] lg:items-start lg:px-8">
          <div className="space-y-10">
            <Reveal variant="up" as="p" className="max-w-2xl text-xl leading-relaxed sm:text-2xl">
              {detail.intro}
            </Reveal>
            <Reveal variant="up" as="div">
              <h2 className="font-heading text-3xl uppercase tracking-tight">{detail.howItWorksTitle}</h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{detail.howItWorksBody}</p>
            </Reveal>
            <Reveal variant="up" as="div">
              <h2 className="font-heading text-3xl uppercase tracking-tight">{detail.includedTitle}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {detail.included.map((item) => (
                  <li key={item} className="flex items-start gap-3 rounded-sm bg-secondary px-4 py-3 text-sm text-secondary-foreground">
                    <span aria-hidden className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal variant="up" as="div">
              <h2 className="font-heading text-3xl uppercase tracking-tight">{detail.goodToKnowTitle}</h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{detail.goodToKnow}</p>
            </Reveal>
            <Reveal variant="up" as="div" className="rounded-[var(--ui-radius-panel)] border border-border bg-secondary p-6 text-secondary-foreground sm:p-7">
              <h2 className="font-heading text-2xl uppercase tracking-tight">{detail.questionsTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed">{detail.questions}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <TemplateLink href={emailHref} className="inline-flex h-11 items-center rounded-sm border-2 border-current px-4 text-sm font-semibold transition-colors hover:bg-current/10">
                  {detail.email}
                </TemplateLink>
                <TemplateLink href={phoneHref} className="inline-flex h-11 items-center rounded-sm border-2 border-current px-4 text-sm font-semibold transition-colors hover:bg-current/10">
                  {detail.phone}
                </TemplateLink>
              </div>
            </Reveal>
          </div>
          <aside className="lg:sticky lg:top-6">
            <Reveal variant="up" className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card text-card-foreground">
              <Media media={detail.image} className="aspect-[4/3] w-full object-cover" />
              <dl className="divide-y divide-border px-5 pt-2">
                {detail.facts.map((fact) => (
                  <div key={fact.label} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                    <dt className="text-muted-foreground">{fact.label}</dt>
                    <dd className="text-right font-semibold">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-3 border-t border-border p-5">
                <PadelButton link={detail.primary} variant="primary" />
                <PadelButton link={detail.secondary} variant="ghost" />
              </div>
            </Reveal>
          </aside>
        </div>
      </section>
      {more.length > 0 ? (
        <section className="bg-secondary py-16 text-secondary-foreground lg:py-24">
          <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Reveal variant="up" as="h2" className="font-heading text-4xl uppercase tracking-tight sm:text-5xl">
                <Slot id="eventDetail.moreTitle" />
              </Reveal>
              {moreCta ? <PadelButton link={moreCta} variant="primary" /> : null}
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {more.map((event, index) => (
                <PadelEventCard key={event.slug} event={event} href={`/event/${event.slug}`} delay={index * 0.06} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <PadelCtaBand slotId="eventDetail.cta" bgSlotId="eventDetail.ctaBg" />
    </>
  )
}

/* ------------------------------------------------------------------- visit */

interface VisitInfo {
  addressTitle: string
  address: string[]
  hoursTitle: string
  hours: string
  contactTitle: string
  phone: string
  email: string
  directions: PadelLink
}

interface VisitForm {
  title: string
  name: string
  namePlaceholder: string
  email: string
  emailPlaceholder: string
  message: string
  messagePlaceholder: string
  submit: string
}

const FIELD_CLASS =
  "mt-2 w-full rounded-sm border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function PadelVisitPage() {
  const { content } = useTemplate()
  const info = slotObject<VisitInfo>(content, "visit.info")
  const form = slotObject<VisitForm>(content, "visit.form")
  const socials = slotList<PadelLink>(content, "footer.socials")
  return (
    <>
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <Media id="home.hero.bg" decorative className="absolute inset-0 size-full object-cover opacity-60" />
        <div aria-hidden className="absolute inset-0 bg-primary/55" />
        <div aria-hidden className="pointer-events-none absolute inset-x-3 inset-y-3 z-10 hidden border-x-[6px] border-primary-foreground/80 lg:block" />
        <div className="relative mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 py-20 text-center lg:px-8 lg:py-24">
          <Reveal variant="rise" as="p" className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-foreground/80">
            <Slot id="visit.hero.eyebrow" />
          </Reveal>
          <h1 className="mt-4 font-heading uppercase leading-[0.9] tracking-tight">
            <Reveal variant="rise" as="span" delay={0.05} className="block text-[clamp(3rem,8vw,7rem)]">
              <Slot id="visit.hero.titleTop" />
            </Reveal>
            <Reveal variant="rise" as="span" delay={0.2} className="block text-[clamp(3rem,8vw,7rem)] text-highlight">
              <Slot id="visit.hero.titleAccent" />
            </Reveal>
          </h1>
          <Reveal variant="rise" as="p" delay={0.3} className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
            <Slot id="visit.hero.body" />
          </Reveal>
        </div>
      </section>
      <section id="book" className="scroll-mt-6 bg-background py-16 text-foreground lg:py-24">
        <div className="mx-auto grid w-full max-w-[1200px] gap-6 px-5 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          {info ? (
            <Reveal variant="left" className="flex flex-col gap-6 rounded-[var(--ui-radius-panel)] bg-primary p-7 text-primary-foreground sm:p-9">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground/70">{info.addressTitle}</p>
                <p className="mt-2 text-lg leading-snug underline decoration-primary-foreground/40 underline-offset-4">{info.address.join(", ")}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground/70">{info.hoursTitle}</p>
                <p className="mt-2 text-lg">{info.hours}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground/70">{info.contactTitle}</p>
                <p className="mt-2 text-lg">
                  <TemplateLink href={`tel:${info.phone.replace(/[^+\d]/g, "")}`} className="underline decoration-primary-foreground/40 underline-offset-4">
                    {info.phone}
                  </TemplateLink>
                </p>
                <p className="text-lg">
                  <TemplateLink href={`mailto:${info.email}`} className="underline decoration-primary-foreground/40 underline-offset-4">
                    {info.email}
                  </TemplateLink>
                </p>
              </div>
              <div className="flex items-center gap-3">
                {socials.map((social) => (
                  <TemplateLink
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="inline-flex size-9 items-center justify-center rounded-sm bg-primary-foreground text-primary transition-colors hover:bg-highlight hover:text-highlight-foreground"
                  >
                    <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="currentColor">
                      <path d={SOCIAL_PATHS[social.label] ?? SOCIAL_PATHS.X ?? ""} />
                    </svg>
                  </TemplateLink>
                ))}
              </div>
              <div className="mt-auto pt-4">
                <PadelButton link={info.directions} variant="cream" />
              </div>
            </Reveal>
          ) : null}
          {form ? (
            <Reveal variant="right" delay={0.08} className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-7 text-card-foreground sm:p-9">
              <h2 className="font-heading text-3xl uppercase tracking-tight">{form.title}</h2>
              <form className="mt-6 grid gap-5" onSubmit={(event) => event.preventDefault()}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium">{form.name}</span>
                    <input required type="text" name="name" placeholder={form.namePlaceholder} className={cx(FIELD_CLASS, "h-12")} />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium">{form.email}</span>
                    <input required type="email" name="email" placeholder={form.emailPlaceholder} className={cx(FIELD_CLASS, "h-12")} />
                  </label>
                </div>
                <label className="block">
                  <span className="text-sm font-medium">{form.message}</span>
                  <textarea name="message" rows={5} placeholder={form.messagePlaceholder} className={cx(FIELD_CLASS, "py-3")} />
                </label>
                <div>
                  <button
                    type="submit"
                    className="inline-flex h-12 items-center justify-center rounded-sm bg-foreground px-6 text-sm font-semibold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {form.submit}
                  </button>
                </div>
              </form>
            </Reveal>
          ) : null}
        </div>
      </section>
      <PadelFaqs />
      <PadelCtaBand slotId="visit.cta" bgSlotId="visit.ctaPhoto" />
    </>
  )
}