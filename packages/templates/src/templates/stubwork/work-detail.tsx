"use client"

import { HoverLift, Reveal } from "@navin_hill/ui-studio-motion/react"

import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import { StubStamp } from "./chrome.tsx"
import type { StubworkJob } from "./content.ts"

export function StubworkWorkDetailPage({ job }: { job: StubworkJob }) {
  const { content } = useTemplate()
  const all = slotList<StubworkJob>(content, "work.items")
  const more = all.filter((item) => item.slug !== job.slug).slice(0, 2)

  return (
    <div>
      {/* Ticket Header */}
      <section className="mx-auto max-w-[1360px] px-5 pb-12 pt-10 sm:px-8 sm:pt-14">
        <Reveal variant="rise" trigger="mount">
          <TemplateLink
            href="/work"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
          >
            ← Back to the board
          </TemplateLink>

          <div className="mt-6 flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">{job.jobCode}</p>
              <h1 className="mt-2 font-heading text-[clamp(3rem,8vw,6rem)] font-medium leading-[0.92] tracking-tight text-foreground">
                {job.title}
              </h1>
              <p className="mt-4 text-xl leading-snug text-muted-foreground sm:text-2xl">{job.summary}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {job.services.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <StubStamp word="Shipped" date={job.shipped} />
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-border py-5 sm:grid-cols-4">
            <div>
              <dt className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Client</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{job.client}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Year</dt>
              <dd className="mt-1 font-mono text-sm text-foreground">{job.year}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Services</dt>
              <dd className="mt-1 text-sm text-foreground">{job.services.join(", ")}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Job</dt>
              <dd className="mt-1 font-mono text-sm text-foreground">{job.jobCode}</dd>
            </div>
          </dl>
        </Reveal>

        <div className="mt-10 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <Media media={job.cover} priority className="aspect-[16/9] w-full object-cover" />
        </div>
      </section>

      {/* 01 Brief & 02 Answer */}
      <section className="border-t border-border">
        <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-16 sm:px-8 md:grid-cols-2">
          <Reveal variant="up" className="rounded-[var(--ui-radius-card)] border border-border bg-card p-8">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">01 The brief</p>
            <p className="mt-4 text-lg leading-relaxed text-foreground">{job.brief}</p>
          </Reveal>
          <Reveal variant="up" delay={0.08} className="rounded-[var(--ui-radius-card)] border border-border bg-card p-8">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">02 Our answer</p>
            <p className="mt-4 text-lg leading-relaxed text-foreground">{job.answer}</p>
          </Reveal>
        </div>
      </section>

      {/* 03 What changed */}
      <section className="border-t border-border bg-secondary/45">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">03 What changed</p>
          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            {job.outcomes.map((outcome) => (
              <div
                key={outcome.label}
                className="rounded-[var(--ui-radius-card)] border border-border bg-card p-6 text-card-foreground"
              >
                <dt className="font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
                  {outcome.value}
                </dt>
                <dd className="mt-2 text-sm text-muted-foreground">{outcome.label}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
            <Media media={job.secondary} className="aspect-[16/9] w-full object-cover" />
          </div>

          <blockquote className="mt-10 rounded-[var(--ui-radius-panel)] border border-border bg-foreground p-8 text-background sm:p-12">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-background/60">What changed</p>
            <p className="mt-4 font-heading text-2xl font-normal leading-snug sm:text-4xl">“{job.quote}”</p>
            <footer className="mt-5 font-mono text-xs uppercase tracking-[0.14em] text-background/70">
              — {job.quoteAuthor}
            </footer>
          </blockquote>
        </div>
      </section>

      {/* More Jobs */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8">
          <div className="flex items-end justify-between border-b border-border pb-5">
            <h2 className="font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">More jobs</h2>
            <TemplateLink href="/work" className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground">
              All 8 jobs →
            </TemplateLink>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {more.map((item) => (
              <HoverLift key={item.slug} y={-4}>
                <TemplateLink
                  href={`/work/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-[var(--ui-radius-card)] border border-border bg-card"
                >
                  <div className="aspect-[16/10] overflow-hidden border-b border-border bg-secondary">
                    <Media
                      media={item.cover}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{item.jobCode}</p>
                    <h3 className="mt-1 font-heading text-2xl font-medium text-foreground">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.summary}</p>
                  </div>
                </TemplateLink>
              </HoverLift>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
