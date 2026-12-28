"use client"

import {
  Counter,
  HoverLift,
  Marquee,
  Reveal,
  Stagger,
  StaggerItem,
} from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type {
  FinFeatureCard,
  FinFounder,
  FinHighlight,
  FinImpactRow,
  FinInfraStat,
  FinMetric,
  FinTestimonial,
} from "./content.ts"

export function FinHomePage() {
  const { content } = useTemplate()
  const highlights = slotList<FinHighlight>(content, "home.hero.highlights")
  const logos = slotList<string>(content, "home.logos.items")
  const infraStats = slotList<FinInfraStat>(content, "home.infra.stats")
  const features = slotList<FinFeatureCard>(content, "home.features.cards")
  const founders = slotList<FinFounder>(content, "home.founders.people")
  const metrics = slotList<FinMetric>(content, "home.testimonials.metrics")
  const testimonials = slotList<FinTestimonial>(content, "home.testimonials.items")
  const tools = slotList<string>(content, "home.integrations.tools")
  const numbers = slotList<FinImpactRow>(content, "home.numbers.rows")

  return (
    <div className="flex flex-col">
      {/* 01 · Framed Dark Inverse Hero Card */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-8 pb-6 sm:px-8">
        <div className="relative overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-foreground px-6 py-16 text-background sm:px-14 sm:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "56px 56px",
            }}
          />
          <div className="relative max-w-2xl">
            <Reveal variant="fade">
              <span className="inline-flex items-center gap-2 rounded-sm border border-background/20 bg-background/10 px-3 py-1 text-xs font-medium text-background/85">
                <span className="size-1.5 rounded-full bg-highlight" aria-hidden="true" />
                <Slot id="home.hero.eyebrow" />
              </span>
            </Reveal>
            <Reveal variant="rise" delay={0.05}>
              <h1 className="mt-6 font-heading text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
                <Slot id="home.hero.titleLead" />{" "}
                <span className="text-highlight">
                  <Slot id="home.hero.titleAccent" />
                </span>
              </h1>
            </Reveal>
            <Reveal variant="up" delay={0.12}>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-background/75">
                <Slot id="home.hero.body" />
              </p>
              <div className="mt-8">
                <TemplateLink
                  href="/#cta"
                  className="inline-flex h-11 items-center rounded-sm bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <Slot id="home.hero.cta" />
                </TemplateLink>
              </div>
            </Reveal>
          </div>

          <div className="relative mt-14 grid gap-6 border-t border-background/15 pt-8 sm:grid-cols-3">
            {highlights.map((item) => (
              <div key={item.label} className="border-l border-background/15 pl-4 first:border-l-0 first:pl-0">
                <p className="text-sm font-semibold text-background">{item.label}</p>
                <p className="mt-1 text-xs text-background/65">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · Logo Marquee */}
      <section className="border-b border-border py-8">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Marquee speed={26} gap={48}>
            {logos.map((logo) => (
              <span key={logo} className="font-heading text-base font-semibold tracking-tight text-muted-foreground/80">
                {logo}
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      {/* 03 · Connected Systems Infrastructure */}
      <section id="infrastructure" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <Reveal variant="up" className="space-y-4">
            <p className="font-mono text-xs tracking-widest uppercase text-primary">
              <Slot id="home.infra.eyebrow" />
            </p>
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-5xl">
              <Slot id="home.infra.heading" />
            </h2>
            <p className="text-base text-muted-foreground">
              <Slot id="home.infra.body" />
            </p>
            <TemplateLink
              href="/#cta"
              className="mt-2 inline-flex h-10 items-center rounded-sm bg-primary px-5 text-xs font-medium text-primary-foreground"
            >
              <Slot id="home.infra.cta" />
            </TemplateLink>
          </Reveal>

          <Stagger className="grid gap-4 sm:grid-cols-2">
            <StaggerItem className="rounded-[var(--ui-radius-panel)] border border-border bg-secondary/50 p-6 sm:col-span-2">
              <p className="font-heading text-xl font-semibold text-foreground">
                <Slot id="home.infra.storyTitle" />
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                <Slot id="home.infra.storyBody" />
              </p>
            </StaggerItem>
            {infraStats.map((stat, idx) => (
              <StaggerItem
                key={stat.title}
                className={`rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 ${idx === 2 ? "sm:col-span-2" : ""}`}
              >
                <p className="font-heading text-lg font-semibold text-foreground">{stat.title}</p>
                <p className="mt-1.5 text-xs text-muted-foreground">{stat.detail}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 04 · Features */}
      <section id="features" className="border-y border-border bg-secondary/35 py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal variant="up" className="max-w-2xl">
            <p className="font-mono text-xs tracking-widest uppercase text-primary">
              <Slot id="home.features.eyebrow" />
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-5xl">
              <Slot id="home.features.heading" />
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              <Slot id="home.features.body" />
            </p>
          </Reveal>

          <Stagger className="mt-12 grid gap-6 lg:grid-cols-3">
            {features.map((card) => (
              <StaggerItem key={card.title}>
                <HoverLift className="flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
                  <div className="border-b border-border bg-muted/40 p-4">
                    <Media media={card.image} className="aspect-[16/10] w-full rounded-sm object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-heading text-xl font-semibold text-foreground">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.description}</p>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card px-6 py-5">
            <p className="text-sm font-medium text-foreground">
              <Slot id="home.features.banner" />
            </p>
            <TemplateLink
              href="/#cta"
              className="inline-flex h-9 items-center rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground"
            >
              <Slot id="home.features.cta" />
            </TemplateLink>
          </div>
        </div>
      </section>

      {/* 05 · Founders */}
      <section id="founders" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8">
        <Reveal variant="up" className="mb-10">
          <p className="font-mono text-xs tracking-widest uppercase text-primary">
            <Slot id="home.founders.eyebrow" />
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-5xl">
            <Slot id="home.founders.heading" />
          </h2>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-2">
          {founders.map((person) => (
            <HoverLift
              key={person.name}
              className="grid items-center gap-5 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 sm:grid-cols-[140px_1fr]"
            >
              <Media media={person.image} className="aspect-square w-full rounded-[var(--ui-radius-control)] object-cover" />
              <div>
                <h3 className="font-heading text-2xl font-semibold text-foreground">{person.name}</h3>
                <p className="font-mono text-xs text-primary">{person.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{person.bio}</p>
              </div>
            </HoverLift>
          ))}
        </div>
      </section>

      {/* 06 · Testimonials & Success Metrics */}
      <section id="testimonials" className="border-y border-border bg-secondary/35 py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-widest uppercase text-primary">
                <Slot id="home.testimonials.eyebrow" />
              </p>
              <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-5xl">
                <Slot id="home.testimonials.heading" />
              </h2>
            </div>
            <TemplateLink
              href="/#cta"
              className="inline-flex h-10 items-center rounded-sm bg-primary px-5 text-xs font-medium text-primary-foreground"
            >
              <Slot id="home.testimonials.cta" />
            </TemplateLink>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {metrics.map((m) => (
              <div key={m.label} className="rounded-[var(--ui-radius-control)] border border-border bg-card p-5">
                <p className="font-heading text-3xl font-bold tabular-nums text-primary">
                  <Counter value={m.value} prefix={m.prefix} suffix={m.suffix} decimals={m.decimals ?? 0} />
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">{m.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {testimonials.map((t) => (
              <blockquote
                key={t.author}
                className="flex flex-col justify-between gap-5 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6"
              >
                <p className="text-sm leading-relaxed text-foreground">“{t.quote}”</p>
                <div className="flex items-center gap-3">
                  <Media media={t.avatar} className="size-10 rounded-full border border-border object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t.author}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 07 · Integrations */}
      <section id="integrations" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-primary">
              <Slot id="home.integrations.eyebrow" />
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-5xl">
              <Slot id="home.integrations.heading" />
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              <Slot id="home.integrations.body" />
            </p>
            <TemplateLink
              href="/#cta"
              className="mt-6 inline-flex h-10 items-center rounded-sm bg-primary px-5 text-xs font-medium text-primary-foreground"
            >
              <Slot id="home.integrations.cta" />
            </TemplateLink>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {tools.map((tool) => (
              <div
                key={tool}
                className="flex h-20 items-center justify-center rounded-[var(--ui-radius-control)] border border-border bg-card font-mono text-xs font-medium text-foreground"
              >
                {tool}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 08 · By the Numbers */}
      <section className="border-t border-border bg-secondary/35 py-20">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <Reveal variant="up" className="mb-10">
            <p className="font-mono text-xs tracking-widest uppercase text-primary">
              <Slot id="home.numbers.eyebrow" />
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-5xl">
              <Slot id="home.numbers.heading" />
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              <Slot id="home.numbers.body" />
            </p>
          </Reveal>
          <div className="divide-y divide-border rounded-[var(--ui-radius-panel)] border border-border bg-card">
            {numbers.map((row) => (
              <div key={row.rank} className="grid items-center gap-3 px-6 py-5 sm:grid-cols-[64px_220px_1fr]">
                <span className="font-mono text-xs text-primary">{row.rank}</span>
                <span className="font-heading text-2xl font-bold text-foreground">{row.metric}</span>
                <span className="text-sm text-muted-foreground">{row.detail}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 09 · Closing CTA */}
      <section id="cta" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[var(--ui-radius-panel)] bg-foreground px-8 py-12 text-background sm:flex-row sm:items-center sm:px-12">
          <div>
            <h2 className="font-heading text-3xl font-bold tracking-tight">
              <Slot id="home.cta.heading" />
            </h2>
            <p className="mt-2 text-sm text-background/75">
              <Slot id="home.cta.body" />
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <TemplateLink
              href="/#features"
              className="inline-flex h-10 items-center rounded-sm bg-highlight px-5 text-xs font-medium text-highlight-foreground"
            >
              <Slot id="home.cta.primary" />
            </TemplateLink>
            <TemplateLink
              href="/#founders"
              className="inline-flex h-10 items-center rounded-sm border border-background/25 px-5 text-xs font-medium text-background"
            >
              <Slot id="home.cta.secondary" />
            </TemplateLink>
          </div>
        </div>
      </section>
    </div>
  )
}
