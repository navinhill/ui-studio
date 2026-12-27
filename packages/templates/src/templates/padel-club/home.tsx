"use client"

import * as React from "react"
import { CircularText, Counter, Marquee, Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, useTemplate } from "../../react.tsx"
import { slotList, slotObject, slotString } from "../../slots.ts"
import { DisplayTitle, PadelButton, PadelCtaBand, PadelFaqs, cx } from "./chrome.tsx"
import type {
  PadelClubCard,
  PadelCoach,
  PadelDay,
  PadelLesson,
  PadelLink,
  PadelProgram,
  PadelRule,
  PadelStat,
  PadelTestimonial,
  PadelTier,
  PadelWayCard,
} from "./content.ts"

/* ------------------------------------------------------------------ hero */

export function HeroSection() {
  const { content } = useTemplate()
  const quick = slotObject<{ title: string; note: string; rows: Array<{ label: string; detail: string; price: string }>; cta: PadelLink; ctaNote: string }>(content, "home.hero.quick")
  const primary = slotObject<PadelLink>(content, "home.hero.primaryCta") ?? { label: "Book a Court", href: "/visit#book" }
  const secondary = slotObject<PadelLink>(content, "home.hero.secondaryCta") ?? { label: "Try a lesson", href: "/coaching" }
  const ticker = slotString(content, "home.hero.ticker", "Book · Play · Repeat ·")
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <Media id="home.hero.bg" decorative className="absolute inset-0 size-full object-cover" />
      <div aria-hidden className="absolute inset-0 bg-primary/50" />
      <div aria-hidden className="pointer-events-none absolute inset-x-3 inset-y-3 z-10 hidden border-x-[6px] border-primary-foreground/80 lg:block" />
      <div className="relative mx-auto w-full max-w-[1200px] px-5 pb-16 pt-16 lg:px-8 lg:pb-24 lg:pt-24">
        <div className="text-center">
          <h1 className="font-heading uppercase leading-[0.88] tracking-tight">
            <Reveal variant="rise" as="span" delay={0.05} className="block text-[clamp(3rem,9vw,8.25rem)]">
              <Slot id="home.hero.titleTop" />
            </Reveal>
            <Reveal variant="rise" as="span" delay={0.2} className="block text-[clamp(3rem,9vw,8.25rem)] text-highlight">
              <Slot id="home.hero.titleAccent" />
            </Reveal>
          </h1>
          <Reveal variant="rise" as="p" delay={0.3} className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
            <Slot id="home.hero.body" />
          </Reveal>
          <Reveal variant="rise" delay={0.4} className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <PadelButton link={primary} variant="ink" size="lg" />
            <PadelButton link={secondary} variant="cream" size="lg" />
          </Reveal>
        </div>
        {quick ? (
          <div className="mt-14 grid items-end gap-8 lg:mt-20 lg:grid-cols-[1fr_minmax(360px,500px)]">
            <Reveal variant="scale" delay={0.5} className="mx-auto lg:mx-0">
              <CircularText text={ticker} repeat={2} duration={18} fontSize={17} fontWeight={700} color="currentColor" className="size-40">
                <Media id="home.hero.ball" decorative className="size-12 object-contain" />
              </CircularText>
            </Reveal>
            <Reveal variant="up" delay={0.45} className="rounded-[var(--ui-radius-panel)] bg-secondary p-6 text-secondary-foreground shadow-2xl sm:p-7">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-heading text-2xl uppercase">{quick.title}</h2>
                <span className="text-xs text-muted-foreground">{quick.note}</span>
              </div>
              <ul className="mt-5 divide-y divide-border border-y border-border">
                {quick.rows.map((row) => (
                  <li key={row.label} className="flex items-center justify-between gap-4 py-3">
                    <div>
                      <p className="font-semibold">{row.label}</p>
                      <p className="text-xs text-muted-foreground">{row.detail}</p>
                    </div>
                    <span className="whitespace-nowrap font-heading text-lg uppercase">{row.price}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <PadelButton link={quick.cta} variant="lime" size="md" />
                <span className="text-xs text-muted-foreground">{quick.ctaNote}</span>
              </div>
            </Reveal>
          </div>
        ) : null}
      </div>
    </section>
  )
}

/* ------------------------------------------------------- ways / tickets */

export function WaysSection() {
  const { content } = useTemplate()
  const cards = slotList<PadelWayCard>(content, "home.ways.cards")
  const stats = slotList<PadelStat>(content, "home.ways.stats")
  return (
    <section className="bg-background py-20 text-foreground lg:py-28">
      <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
        <Reveal variant="up">
          <DisplayTitle top={slotString(content, "home.ways.title")} className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl" accentClassName="text-primary" />
        </Reveal>
        <Reveal variant="up" delay={0.1} as="p" className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
          <Slot id="home.ways.body" />
        </Reveal>
        <Stagger className="mt-12 grid gap-5 lg:grid-cols-3" stagger={0.08}>
          {cards.map((card, index) => (
            <StaggerItem key={card.eyebrow} variant="up" className="flex h-full flex-col">
              <article className={cx("flex flex-1 flex-col rounded-t-[var(--ui-radius-panel)] border border-b-0 border-border p-6", index === 1 ? "bg-primary text-primary-foreground" : "bg-card text-card-foreground")}>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] opacity-70">{card.eyebrow}</p>
                <h3 className="mt-3 font-heading text-3xl uppercase leading-[0.95]">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed opacity-80">{card.body}</p>
                <div className="mt-6">
                  <PadelButton link={card.cta} variant={index === 1 ? "lime" : "primary"} />
                </div>
              </article>
              <div className={cx("grid grid-cols-3 gap-2 rounded-b-[var(--ui-radius-panel)] border border-dashed p-4 text-[11px] font-semibold uppercase tracking-[0.12em]", index === 1 ? "border-primary bg-primary/5 text-primary" : "border-border bg-secondary text-secondary-foreground")}>
                {card.ticket.map((cell) => (
                  <span key={cell} className="truncate">
                    {cell}
                  </span>
                ))}
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <div className="mt-12 grid gap-6 border-t border-border pt-8 sm:grid-cols-3">
          {stats.map((stat, index) => (
            <Reveal key={stat.label} variant="up" delay={index * 0.08} className="flex items-baseline gap-3">
              <span className="whitespace-nowrap font-heading text-5xl uppercase leading-none tracking-tight">
                {stat.prefix ?? ""}
                <Counter value={stat.value} duration={1.6} />
                {stat.suffix ?? ""}
              </span>
              <span>
                <span className="block font-semibold">{stat.label}</span>
                <span className="block text-xs text-muted-foreground">{stat.detail}</span>
              </span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ club */

export function ClubSection() {
  const { content } = useTemplate()
  const words = slotList<string>(content, "home.club.words")
  const amenities = slotList<string>(content, "home.club.amenities")
  const cards = slotList<PadelClubCard>(content, "home.club.cards")
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <Media id="home.club.bg" decorative className="absolute inset-0 size-full object-cover opacity-25" />
      <Marquee speed={45} gap={28} className="relative border-y border-primary-foreground/20 bg-primary py-4">
        {words.map((word) => (
          <span key={word} className="flex items-center gap-6 font-heading text-3xl uppercase tracking-tight sm:text-4xl">
            {word}
            <Media id="home.club.tickerIcon" decorative className="size-7 object-contain sm:size-8" />
          </span>
        ))}
      </Marquee>
      <div className="relative mx-auto w-full max-w-[1200px] px-5 py-20 lg:px-8 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <Reveal variant="up">
            <DisplayTitle top={slotString(content, "home.club.titleTop")} accent={slotString(content, "home.club.titleAccent")} className="text-5xl sm:text-6xl lg:text-7xl" accentClassName="text-highlight" />
          </Reveal>
          <Stagger className="grid grid-cols-2 gap-x-6 gap-y-3" stagger={0.05}>
            {amenities.map((item) => (
              <StaggerItem key={item} variant="up" className="flex items-center gap-3 border-b border-primary-foreground/20 pb-3 text-sm">
                <span aria-hidden className="size-2 shrink-0 rounded-full bg-highlight" />
                {item}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
          {cards.map((card) => (
            <StaggerItem key={card.name} variant="up" className="group overflow-hidden rounded-[var(--ui-radius-panel)] border border-primary-foreground/20 bg-primary/70 backdrop-blur">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Media media={card.image} className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
              </div>
              <div className="p-5">
                <p className="font-heading text-xl uppercase leading-tight">{card.name}</p>
                <p className="mt-1 text-sm text-primary-foreground/75">{card.detail}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ new to padel */

export function LearnSection() {
  const { content } = useTemplate()
  const timeline = slotList<string>(content, "home.learn.timeline")
  const rules = slotList<PadelRule>(content, "home.learn.rules")
  const bring = slotList<string>(content, "home.learn.bring")
  const lesson = slotObject<PadelLesson>(content, "home.learn.lesson")
  const band = slotString(content, "home.learn.band", "See how it's played ·")
  return (
    <section className="bg-background py-20 text-foreground lg:py-28">
      <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
        <Reveal variant="up">
          <DisplayTitle top={slotString(content, "home.learn.title")} className="text-5xl sm:text-6xl lg:text-7xl" accentClassName="text-primary" />
        </Reveal>
        <Reveal variant="fade" delay={0.1} className="mt-8 grid gap-3 sm:grid-cols-3">
          {timeline.map((mark) => (
            <div key={mark} className="flex items-center gap-4 rounded-sm border border-border bg-secondary px-5 py-4 text-secondary-foreground">
              <span className="font-heading text-4xl uppercase leading-none">{mark}</span>
              <span aria-hidden className="h-px flex-1 bg-secondary-foreground/25" />
              <span aria-hidden className="size-2.5 rounded-full bg-primary" />
            </div>
          ))}
        </Reveal>
        <div className="mt-14 grid gap-12 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <Reveal variant="up" as="h3" className="font-heading text-2xl uppercase tracking-tight sm:text-3xl">
              <Slot id="home.learn.rulesTitle" />
            </Reveal>
            <Stagger className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2" stagger={0.07}>
              {rules.map((rule) => (
                <StaggerItem key={rule.n} variant="up" className="border-t border-border pt-4">
                  <span className="text-xs font-semibold tracking-[0.2em] text-primary">{rule.n}</span>
                  <p className="mt-1 font-heading text-xl uppercase leading-tight">{rule.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{rule.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <div>
            <Reveal variant="up" as="h3" className="font-heading text-2xl uppercase tracking-tight sm:text-3xl">
              <Slot id="home.learn.bringTitle" />
            </Reveal>
            <Stagger as="ul" className="mt-6 space-y-3" stagger={0.06}>
              {bring.map((item) => (
                <StaggerItem key={item} as="li" variant="left" distance={16} className="flex items-center gap-3 rounded-sm bg-secondary px-4 py-3 text-sm text-secondary-foreground">
                  <span aria-hidden className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                    ✓
                  </span>
                  {item}
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </div>
      <div className="mt-16">
        <Marquee speed={55} gap={20} className="border-y border-highlight-foreground/15 bg-highlight py-4 text-highlight-foreground">
          {Array.from({ length: 4 }).map((_, index) => (
            <span key={index} className="flex items-center gap-6 font-heading text-3xl uppercase tracking-tight sm:text-4xl">
              {band}
              <span aria-hidden>✦</span>
            </span>
          ))}
        </Marquee>
      </div>
      {lesson ? (
        <div className="mx-auto mt-16 w-full max-w-[1200px] px-5 lg:px-8">
          <Reveal variant="up" className="grid gap-6 rounded-[var(--ui-radius-panel)] border border-border bg-secondary p-6 text-secondary-foreground sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{lesson.label}</p>
              <p className="mt-2 font-heading text-3xl uppercase leading-tight sm:text-4xl">{lesson.detail}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-heading text-4xl uppercase leading-none">{lesson.price}</span>
              <PadelButton link={lesson.primary} variant="primary" />
              <PadelButton link={lesson.secondary} variant="ghost" />
            </div>
          </Reveal>
        </div>
      ) : null}
    </section>
  )
}

/* -------------------------------------------------------------- coaching */

export function CoachingSection() {
  const { content } = useTemplate()
  const lead = slotObject<PadelCoach>(content, "home.coaching.leadCoach")
  const second = slotObject<PadelCoach>(content, "home.coaching.secondCoach")
  const programs = slotList<PadelProgram>(content, "home.coaching.programs")
  const primary = slotObject<PadelLink>(content, "home.coaching.primaryCta") ?? { label: "Book a lesson", href: "/visit#book" }
  const secondary = slotObject<PadelLink>(content, "home.coaching.secondaryCta") ?? { label: "Meet all coaches", href: "/coach" }
  return (
    <section className="bg-secondary py-20 text-secondary-foreground lg:py-28">
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 lg:grid-cols-[0.95fr_1.1fr] lg:items-center lg:px-8">
        <div className="relative">
          {lead ? (
            <Reveal variant="scale" className="overflow-hidden rounded-[var(--ui-radius-panel)] bg-primary text-primary-foreground">
              <Media media={lead.image} className="aspect-[4/5] w-full object-cover" />
              <div className="p-5">
                <p className="font-heading text-3xl uppercase leading-none">{lead.name}</p>
                <p className="mt-1 text-sm text-primary-foreground/75">{lead.role}</p>
              </div>
            </Reveal>
          ) : null}
          {second ? (
            <Reveal variant="up" delay={0.15} className="mt-4 flex items-center gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 text-card-foreground sm:absolute sm:-right-6 sm:bottom-24 sm:mt-0 sm:w-72 sm:shadow-xl">
              <Media media={second.image} className="size-16 shrink-0 rounded-sm object-cover" />
              <div>
                <p className="font-heading text-lg uppercase leading-tight">{second.name}</p>
                <p className="text-xs text-muted-foreground">{second.role}</p>
              </div>
            </Reveal>
          ) : null}
        </div>
        <div>
          <Reveal variant="up">
            <DisplayTitle top={slotString(content, "home.coaching.titleTop")} accent={slotString(content, "home.coaching.titleAccent")} className="text-5xl sm:text-6xl lg:text-7xl" accentClassName="text-primary" />
          </Reveal>
          <Stagger className="mt-8 divide-y divide-border border-y border-border" stagger={0.07}>
            {programs.map((program) => (
              <StaggerItem key={program.name} variant="up" className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{program.when}</p>
                  <p className="font-heading text-2xl uppercase leading-tight">{program.name}</p>
                  <p className="text-sm text-muted-foreground">{program.detail}</p>
                </div>
                <span className="font-heading text-2xl">{program.price}</span>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal variant="up" delay={0.1} className="mt-8 flex flex-wrap gap-3">
            <PadelButton link={primary} variant="primary" />
            <PadelButton link={secondary} variant="ghost" />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- this week */

export function WeekSection() {
  const { content } = useTemplate()
  const days = slotList<PadelDay>(content, "home.week.days")
  const cta = slotObject<PadelLink>(content, "home.week.cta")
  return (
    <section className="relative overflow-hidden bg-foreground text-background">
      <Media id="home.week.bg" decorative className="absolute inset-0 size-full object-cover opacity-25" />
      <div className="relative mx-auto w-full max-w-[1200px] px-5 py-20 lg:px-8 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal variant="up">
            <DisplayTitle top={slotString(content, "home.week.titleTop")} accent={slotString(content, "home.week.titleAccent")} className="text-5xl sm:text-6xl lg:text-7xl" accentClassName="text-highlight" />
          </Reveal>
          {cta ? <PadelButton link={cta} variant="lime" /> : null}
        </div>
        <Stagger as="ol" className="mt-10 divide-y divide-background/15 border-y border-background/15" stagger={0.04}>
          {days.map((day) => (
            <StaggerItem key={day.day} as="li" variant="left" distance={16} className="grid grid-cols-[64px_1fr] items-baseline gap-4 py-4 sm:grid-cols-[96px_1fr]">
              <span className="font-heading text-2xl uppercase text-highlight">{day.day}</span>
              <div className="flex flex-wrap gap-x-8 gap-y-1">
                {day.items.map((item) => (
                  <span key={item.name} className="flex items-baseline gap-2 text-sm">
                    <span className="font-semibold">{item.name}</span>
                    <span className="text-background/65">{item.time}</span>
                  </span>
                ))}
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ membership */

export function MembershipSection() {
  const { content } = useTemplate()
  const tiers = slotList<PadelTier>(content, "home.membership.tiers")
  const marquee = slotString(content, "home.membership.marquee", "Memberships")
  return (
    <section className="bg-background text-foreground">
      <Marquee speed={60} gap={24} className="border-y border-border bg-highlight py-5 text-highlight-foreground">
        {Array.from({ length: 6 }).map((_, index) => (
          <span key={index} className="flex items-center gap-6 font-heading text-4xl uppercase tracking-tight sm:text-5xl">
            {marquee}
            <span aria-hidden>✦</span>
          </span>
        ))}
      </Marquee>
      <div className="mx-auto w-full max-w-[1200px] px-5 py-20 lg:px-8 lg:py-24">
        <Stagger className="grid gap-5 lg:grid-cols-3" stagger={0.09}>
          {tiers.map((tier) => (
            <StaggerItem key={tier.name} variant="up" className="h-full">
              <article className={cx("flex h-full flex-col rounded-[var(--ui-radius-panel)] border p-7", tier.featured ? "border-primary bg-primary text-primary-foreground shadow-xl lg:-my-4 lg:py-11" : "border-border bg-card text-card-foreground")}>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] opacity-70">{tier.name}</p>
                <p className="mt-4 flex items-baseline gap-1 font-heading text-6xl uppercase leading-none tracking-tight">
                  {tier.price}
                  <span className="font-sans text-sm font-medium normal-case tracking-normal opacity-70">{tier.period}</span>
                </p>
                <ul className="mt-7 space-y-3 border-t border-current/15 pt-6 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <span aria-hidden className={cx("mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold", tier.featured ? "bg-highlight text-highlight-foreground" : "bg-primary text-primary-foreground")}>
                        ✓
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 pt-2">
                  <PadelButton link={tier.cta} variant={tier.featured ? "lime" : "primary"} className="w-full" />
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------- testimonials */

export function TestimonialsSection() {
  const { content } = useTemplate()
  const items = slotList<PadelTestimonial>(content, "home.testimonials.items")
  const [first, ...rest] = items
  return (
    <section className="bg-background py-20 text-foreground lg:py-28">
      <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
        <Reveal variant="up" as="h2" className="font-heading text-4xl uppercase tracking-tight sm:text-5xl lg:text-6xl">
          <Slot id="home.testimonials.title" />
        </Reveal>
        {first ? (
          <div className="mt-10 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
            <Reveal variant="up" className="flex h-full flex-col justify-between rounded-[var(--ui-radius-panel)] bg-primary p-8 text-primary-foreground sm:p-10">
              <span aria-hidden className="font-heading text-7xl leading-none text-highlight">
                “
              </span>
              <TextReveal text={first.quote} as="p" by="word" y={12} blur={4} stagger={0.02} duration={0.5} className="mt-4 font-heading text-2xl uppercase leading-tight sm:text-3xl" />
              <div className="mt-8 flex items-center gap-3">
                <Media media={first.avatar} decorative className="size-11 rounded-full object-cover" />
                <div>
                  <p className="font-semibold">{first.name}</p>
                  <p className="text-xs text-primary-foreground/70">{first.role}</p>
                </div>
              </div>
            </Reveal>
            <Stagger className="grid gap-5" stagger={0.08}>
              {rest.map((item) => (
                <StaggerItem key={item.name} variant="up" className="flex h-full flex-col justify-between rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 text-card-foreground">
                  <p className="text-base leading-relaxed">{item.quote}</p>
                  <div className="mt-5 flex items-center gap-3">
                    <Media media={item.avatar} decorative className="size-10 rounded-full object-cover" />
                    <div>
                      <p className="text-sm font-semibold">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.role}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        ) : null}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ page */

export function PadelHomePage() {
  return (
    <>
      <HeroSection />
      <WaysSection />
      <ClubSection />
      <LearnSection />
      <CoachingSection />
      <WeekSection />
      <MembershipSection />
      <TestimonialsSection />
      <PadelCtaBand slotId="home.cta" />
      <PadelFaqs />
    </>
  )
}