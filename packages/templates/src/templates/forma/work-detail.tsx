"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotString } from "../../slots.ts"
import type { FormaProcessStep, FormaWorkItem } from "./content.ts"
import { FormaProjectDiagram } from "./illustrations.tsx"

export function FormaWorkDetailPage({ work }: { work: FormaWorkItem }) {
  const { content } = useTemplate()
  const works = slotList<FormaWorkItem>(content, "work.items")
  const processSteps = slotList<FormaProcessStep>(content, "work.process")
  const reflection = slotString(
    content,
    "work.reflection",
    "The biggest gains came from subtraction. Every removed decision made the remaining experience feel faster, calmer and more trustworthy.",
  )

  const index = works.findIndex((item) => item.slug === work.slug)
  const prev = index > 0 ? works[index - 1] : works[works.length - 1]
  const next = index >= 0 && index < works.length - 1 ? works[index + 1] : works[0]

  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <Reveal variant="up" trigger="mount" duration={0.7}>
        <div className="space-y-8 border-b border-border pb-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <TemplateLink
              href="/work"
              className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              ← All work
            </TemplateLink>
            <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span>{work.category}</span>
              <span aria-hidden="true">·</span>
              <span>{work.year}</span>
            </div>
          </div>

          <div className="max-w-3xl space-y-4">
            <h1 className="font-display text-4xl font-medium tracking-tight text-foreground sm:text-6xl">
              {work.title}
            </h1>
            <p className="text-lg leading-relaxed text-muted-foreground sm:text-xl">{work.summary}</p>
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 sm:grid-cols-5">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Role</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{work.role}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Team</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{work.team}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Duration</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{work.duration}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Tools</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{work.tools}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Year</dt>
              <dd className="mt-1 font-mono text-sm font-medium text-foreground">{work.year}</dd>
            </div>
          </dl>

          <FormaProjectDiagram slug={work.slug} className="min-h-[280px]" />
        </div>
      </Reveal>

      {/* Overview */}
      <section className="grid grid-cols-1 gap-10 border-b border-border py-14 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Overview</p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            Context, goal and outcome.
          </h2>
          <div className="inline-flex flex-col rounded-[var(--ui-radius-panel)] bg-highlight px-5 py-4 text-highlight-foreground">
            <span className="font-display text-4xl font-medium tracking-tight">{work.metricValue}</span>
            <span className="font-mono text-xs opacity-90">{work.metricLabel}</span>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <p className="text-base leading-relaxed text-foreground">{work.problem}</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[var(--ui-radius-control)] border border-border bg-card p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Context</div>
              <p className="mt-2 text-xs leading-relaxed text-foreground/90">{work.context}</p>
            </div>
            <div className="rounded-[var(--ui-radius-control)] border border-border bg-card p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Goal</div>
              <p className="mt-2 text-xs leading-relaxed text-foreground/90">{work.goal}</p>
            </div>
            <div className="rounded-[var(--ui-radius-control)] border border-border bg-card p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Outcome</div>
              <p className="mt-2 text-xs leading-relaxed text-foreground/90">{work.outcome}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Research Learnings */}
      <section className="grid grid-cols-1 gap-8 border-b border-border py-14 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Research</p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            What we heard from people.
          </h2>
        </div>
        <ul className="space-y-3 lg:col-span-7">
          {work.learnings.map((learning, idx) => (
            <li
              key={idx}
              className="flex gap-3 rounded-[var(--ui-radius-control)] border border-border bg-card p-4 text-sm leading-relaxed text-foreground/90"
            >
              <span className="font-mono text-xs text-muted-foreground">0{idx + 1}</span>
              <span>{learning}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Six-Step UX Process */}
      <section className="space-y-8 border-b border-border py-14">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Process</p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            From definition to usability test.
          </h2>
        </div>

        <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {processSteps.map((step) => (
            <StaggerItem key={step.number}>
              <div className="flex h-full flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">{step.number}</span>
                  <span className="size-1.5 rounded-full bg-highlight" />
                </div>
                <h3 className="font-display text-lg font-medium text-foreground">{step.title}</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{step.description}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Reflection & Quote */}
      <section className="grid grid-cols-1 gap-8 border-b border-border py-14 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">What I learned</p>
          <p className="text-base leading-relaxed text-foreground/90">{reflection}</p>
        </div>
        <blockquote className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 lg:col-span-6">
          <p className="font-display text-xl font-medium leading-snug text-foreground">“{work.quote}”</p>
          <footer className="font-mono text-xs text-muted-foreground">— {work.quoteAuthor}</footer>
        </blockquote>
      </section>

      {/* Case Study Pagination */}
      <nav aria-label="Case study pagination" className="grid grid-cols-1 gap-4 pt-10 sm:grid-cols-2">
        {prev && prev.slug !== work.slug ? (
          <TemplateLink
            href={`/work/${prev.slug}`}
            className="flex flex-col gap-1 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 transition-colors hover:bg-muted"
          >
            <span className="font-mono text-xs text-muted-foreground">← Previous</span>
            <span className="font-display text-lg font-medium text-foreground">{prev.title}</span>
          </TemplateLink>
        ) : null}
        {next && next.slug !== work.slug ? (
          <TemplateLink
            href={`/work/${next.slug}`}
            className="flex flex-col gap-1 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 text-left transition-colors hover:bg-muted sm:text-right"
          >
            <span className="font-mono text-xs text-muted-foreground">Next →</span>
            <span className="font-display text-lg font-medium text-foreground">{next.title}</span>
          </TemplateLink>
        ) : null}
      </nav>
    </article>
  )
}
