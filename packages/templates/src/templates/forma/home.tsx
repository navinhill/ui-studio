"use client"

import * as React from "react"
import { HoverLift, Marquee, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotString } from "../../slots.ts"
import type { FormaExperienceItem, FormaWorkItem } from "./content.ts"
import { FormaProjectDiagram } from "./illustrations.tsx"

const CATEGORIES = ["All", "Mobile", "Web", "Design System"] as const
type WorkFilter = (typeof CATEGORIES)[number]

export function FormaHomePage() {
  const { content } = useTemplate()
  const skills = slotList<string>(content, "home.marquee.items")
  const experience = slotList<FormaExperienceItem>(content, "home.experience.items")
  const works = slotList<FormaWorkItem>(content, "work.items")
  const email = slotString(content, "brand.email", "hello@alexmorgan.design")

  const [filter, setFilter] = React.useState<WorkFilter>("All")
  const visibleWorks = filter === "All" ? works : works.filter((w) => w.category === filter)

  return (
    <div className="flex flex-col">
      {/* Editorial Hero */}
      <section aria-labelledby="forma-hero-heading" className="mx-auto w-full max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
          <Reveal variant="up" trigger="mount" duration={0.75} className="space-y-8 lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs text-muted-foreground">
              <span aria-hidden="true" className="size-2 rounded-full bg-highlight" />
              <Slot id="home.hero.availability" />
            </div>

            <h1
              id="forma-hero-heading"
              className="font-display text-5xl font-medium leading-[1.02] tracking-tight text-foreground sm:text-7xl"
            >
              <span className="block text-muted-foreground">
                <Slot id="home.hero.greeting" />
              </span>
              <Slot id="home.hero.name" />
            </h1>

            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              <Slot id="home.hero.lead" />
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <TemplateLink
                href="/work"
                className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Slot id="home.hero.ctaPrimary" fallback="View work" />
              </TemplateLink>
              <TemplateLink
                href="/#contact"
                className="rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <Slot id="home.hero.ctaSecondary" fallback="Let's talk" />
              </TemplateLink>
              <span className="pl-2 font-mono text-xs text-muted-foreground">
                <Slot id="home.hero.location" />
              </span>
            </div>
          </Reveal>

          <Reveal variant="fade" trigger="mount" delay={0.12} duration={0.8} className="lg:col-span-4">
            <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
              <Media
                id="home.about.portrait"
                priority
                sizes="(max-width: 1024px) 100vw, 360px"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Capabilities Marquee */}
      <section aria-label="Core disciplines" className="border-y border-border bg-card/50 py-5">
        <Marquee speed={38} gap={28} pauseOnHover>
          {skills.map((skill) => (
            <div key={skill} className="inline-flex items-center gap-7 whitespace-nowrap">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">{skill}</span>
              <span aria-hidden="true" className="size-1.5 rounded-full bg-highlight" />
            </div>
          ))}
        </Marquee>
      </section>

      {/* Selected Work */}
      <section aria-labelledby="forma-work-heading" className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Case studies</p>
            <h2 id="forma-work-heading" className="font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              <Slot id="work.title" />
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              <Slot id="work.subtitle" />
            </p>
          </div>

          <div role="tablist" aria-label="Filter case studies" className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((category) => {
              const selected = filter === category
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(category)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </div>

        <Stagger className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {visibleWorks.map((work) => (
            <StaggerItem key={work.slug}>
              <HoverLift y={-4}>
                <TemplateLink
                  href={`/work/${work.slug}`}
                  className="group flex h-full flex-col justify-between gap-5 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 transition-colors hover:border-foreground/30 sm:p-6"
                >
                  <div className="space-y-5">
                    <FormaProjectDiagram slug={work.slug} />

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                        <span>{work.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{work.year}</span>
                      </div>
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-secondary-foreground">
                        {work.metricValue} {work.metricLabel}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-2xl font-medium tracking-tight text-foreground">
                        {work.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{work.summary}</p>
                    </div>
                  </div>

                  <span className="font-mono text-xs font-medium text-foreground">Read case study →</span>
                </TemplateLink>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Experience Timeline */}
      <section id="experience" aria-labelledby="forma-experience-heading" className="scroll-mt-20 border-y border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Reveal variant="up">
            <div className="mb-10 max-w-xl space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Experience</p>
              <h2 id="forma-experience-heading" className="font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                <Slot id="home.experience.title" />
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                <Slot id="home.experience.subtitle" />
              </p>
            </div>
          </Reveal>

          <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {experience.map((item) => (
              <StaggerItem key={`${item.company}-${item.period}`}>
                <div className="flex h-full flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
                  <div className="space-y-1">
                    <div className="font-mono text-xs text-muted-foreground">{item.period}</div>
                    <h3 className="font-display text-lg font-medium text-foreground">{item.company}</h3>
                    <div className="text-xs font-medium text-foreground/80">{item.role}</div>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">{item.focus}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* About */}
      <section id="about" aria-labelledby="forma-about-heading" className="scroll-mt-20 mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <Reveal variant="up">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">About</p>
              <h2 id="forma-about-heading" className="font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                <Slot id="home.about.title" />
              </h2>
            </div>

            <div className="space-y-5 lg:col-span-7">
              <p className="text-base leading-relaxed text-foreground/90 sm:text-lg">
                <Slot id="home.about.paragraphOne" />
              </p>
              <p className="text-base leading-relaxed text-muted-foreground">
                <Slot id="home.about.paragraphTwo" />
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-border bg-secondary px-3 py-1 font-mono text-xs text-secondary-foreground"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Contact Band */}
      <section id="contact" aria-labelledby="forma-contact-heading" className="scroll-mt-20 border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-20 sm:px-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Contact</p>
            <h2 id="forma-contact-heading" className="font-display text-3xl font-medium tracking-tight text-foreground sm:text-5xl">
              <Slot id="home.contact.title" />
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              <Slot id="home.contact.body" />
            </p>
          </div>
          <TemplateLink
            href={`mailto:${email}`}
            className="inline-flex items-center gap-2 rounded-full bg-highlight px-6 py-3.5 font-mono text-sm font-medium text-highlight-foreground transition-opacity hover:opacity-90"
          >
            {email} →
          </TemplateLink>
        </div>
      </section>
    </div>
  )
}
