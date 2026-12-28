"use client"

import { HoverLift, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { CaseStack, TileField, type CaseStackItem } from "../../harvested/index.ts"
import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { assetUrl, slotList } from "../../slots.ts"
import { StubStamp } from "./chrome.tsx"
import type { StubworkJob, StubworkMetric, StubworkService } from "./content.ts"

export function StubworkHomePage() {
  const { content, assetBase, onNavigate } = useTemplate()
  const jobs = slotList<StubworkJob>(content, "work.items")
  const metrics = slotList<StubworkMetric>(content, "home.metrics")
  const services = slotList<StubworkService>(content, "home.services.items")

  const stackItems: CaseStackItem[] = jobs.slice(0, 5).map((job) => ({
    id: job.slug,
    title: job.title,
    subtitle: job.summary,
    meta: `${job.jobCode} · Shipped ${job.shipped}`,
    imageSrc: assetUrl(assetBase, job.cover.src),
  }))

  const boardJobs = jobs.slice(5, 8)

  return (
    <div>
      {/* Hero with Harvested TileField */}
      <section className="mx-auto max-w-[1360px] px-5 pb-12 pt-8 sm:px-8 sm:pt-12">
        <TileField cols={12} rows={5} className="min-h-[340px] sm:min-h-[420px]">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/95 px-3.5 py-1 font-mono text-xs text-foreground shadow-sm">
              <span className="inline-block size-2 rounded-full bg-highlight" aria-hidden="true" />
              <Slot id="home.hero.booking" />
            </span>
            <h1 className="mt-5 inline-flex items-baseline gap-2 font-heading text-[clamp(4.5rem,14vw,10.5rem)] font-medium leading-[0.86] tracking-[-0.03em] text-foreground">
              <Slot id="home.hero.wordmark" />
              <span className="inline-block size-4 rounded-full bg-highlight sm:size-6" aria-hidden="true" />
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              <Slot id="home.hero.tagline" />
            </p>
          </div>
        </TileField>
      </section>

      {/* Studio Intro + Metrics */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
          <Reveal variant="up" className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="font-heading text-3xl font-normal leading-[1.2] tracking-tight text-foreground sm:text-4xl">
                <Slot id="home.intro.lead" />
              </p>
            </div>
            <div className="flex flex-col justify-between gap-6 md:col-span-4">
              <p className="text-base leading-relaxed text-muted-foreground">
                <Slot id="home.intro.body" />
              </p>
              <div>
                <TemplateLink
                  href="/studio"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-5 py-2.5 text-sm font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  About the studio →
                </TemplateLink>
              </div>
            </div>
          </Reveal>

          <dl className="mt-14 grid gap-4 sm:grid-cols-3">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-[var(--ui-radius-card)] border border-border bg-card p-6 text-card-foreground"
              >
                <dt className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">{metric.label}</dt>
                <dd className="mt-3 font-heading text-5xl font-medium tracking-tight text-foreground sm:text-6xl">
                  {metric.value}
                </dd>
                <p className="mt-3 text-sm text-muted-foreground">{metric.caption}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Cases Deck — Harvested CaseStack */}
      <section className="border-t border-border bg-secondary/45">
        <div className="mx-auto grid max-w-[1360px] items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-12 md:py-24">
          <Reveal variant="up" className="md:col-span-5">
            <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              <Slot id="home.cases.eyebrow" />
            </span>
            <h2 className="mt-5 font-heading text-3xl font-medium leading-[1.12] tracking-tight text-foreground sm:text-4xl">
              <Slot id="home.cases.heading" />
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              <Slot id="home.cases.body" />
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <TemplateLink
                href="/work"
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-highlight hover:text-highlight-foreground"
              >
                <Slot id="home.board.cta" />
              </TemplateLink>
            </div>
          </Reveal>

          <div className="md:col-span-7">
            <CaseStack
              items={stackItems}
              onSelect={(item) => onNavigate?.(`/work/${item.id}`)}
            />
          </div>
        </div>
      </section>

      {/* Every job on the board */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Work</p>
              <h2 className="mt-2 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
                <Slot id="home.board.heading" />
              </h2>
            </div>
            <TemplateLink
              href="/work"
              className="rounded-full border border-border bg-secondary px-4 py-2 text-xs font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <Slot id="home.board.cta" /> →
            </TemplateLink>
          </div>

          <Stagger className="mt-10 grid gap-6 md:grid-cols-3">
            {boardJobs.map((job) => (
              <StaggerItem key={job.slug}>
                <HoverLift y={-4}>
                  <TemplateLink
                    href={`/work/${job.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-card)] border border-border bg-card text-card-foreground transition-colors hover:border-foreground/40"
                  >
                    <div className="aspect-[16/10] overflow-hidden border-b border-border bg-secondary">
                      <Media
                        media={job.cover}
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                          <span>{job.jobCode}</span>
                          <span>{job.year}</span>
                        </div>
                        <h3 className="mt-2 font-heading text-2xl font-medium tracking-tight text-foreground">
                          {job.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-muted-foreground">{job.summary}</p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {job.services.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </TemplateLink>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Why Nodd / Why You */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-[1360px] divide-y divide-border px-5 sm:px-8 md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="py-14 md:pr-12">
            <h2 className="font-heading text-3xl font-medium tracking-tight text-foreground">
              <Slot id="home.whyNodd.heading" />
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              <Slot id="home.whyNodd.body" />
            </p>
            <div className="mt-6">
              <TemplateLink
                href="/studio"
                className="inline-flex rounded-full border border-border bg-secondary px-5 py-2.5 text-sm font-medium text-secondary-foreground hover:bg-primary hover:text-primary-foreground"
              >
                Meet the studio
              </TemplateLink>
            </div>
          </div>

          <div className="py-14 md:pl-12">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-heading text-3xl font-medium tracking-tight text-foreground">
                <Slot id="home.whyYou.heading" />
              </h2>
              <StubStamp word="Open" date="03.27" />
            </div>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              <Slot id="home.whyYou.body" />
            </p>
            <div className="mt-6">
              <TemplateLink
                href="/studio"
                className="inline-flex rounded-full bg-highlight px-5 py-2.5 text-sm font-medium text-highlight-foreground hover:opacity-90"
              >
                Start a project
              </TemplateLink>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Capabilities</p>
            <h2 className="mt-2 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
              <Slot id="home.services.heading" />
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              <Slot id="home.services.subtitle" />
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <div
                key={service.title}
                className="flex flex-col overflow-hidden rounded-[var(--ui-radius-card)] border border-border bg-card text-card-foreground"
              >
                <div className="aspect-[4/3] overflow-hidden border-b border-border bg-secondary">
                  <Media media={service.image} className="size-full object-cover" />
                </div>
                <div className="p-5">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    {service.kicker}
                  </span>
                  <h3 className="mt-1 font-heading text-2xl font-medium tracking-tight text-foreground">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
