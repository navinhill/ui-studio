"use client"

import { Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { slotList, slotObject, slotString } from "../../slots.ts"
import { Media, useTemplate } from "../../react.tsx"
import {
  CaseGrid,
  MorrowCtaBand,
  PageHeader,
  ReviewsSection,
  SECTION_Y,
  SHELL,
  SectionHeading,
  cx,
} from "./chrome.tsx"
import type { MorrowCase, MorrowCaseLabels } from "./content.ts"
import { MorrowNotFoundPage } from "./company.tsx"

/* --------------------------------------------------------------- work page */

export function MorrowWorkPage() {
  const { content } = useTemplate()
  const cases = slotList<MorrowCase>(content, "cases.items")
  return (
    <>
      <PageHeader title={slotString(content, "work.hero.title")} body={slotString(content, "work.hero.body")} />
      {cases.length > 0 ? (
        <section className="bg-background pb-16 pt-2 text-foreground lg:pb-20">
          <div className={SHELL}>
            <CaseGrid items={cases} headingLevel={2} />
          </div>
        </section>
      ) : null}
      <ReviewsSection />
      <MorrowCtaBand />
    </>
  )
}

/* --------------------------------------------------------- case detail page */

export function MorrowCaseDetailPage({ slug }: { slug?: string } = {}) {
  const { content } = useTemplate()
  const cases = slotList<MorrowCase>(content, "cases.items")
  const labels = slotObject<MorrowCaseLabels>(content, "caseDetail")
  const index = slug ? cases.findIndex((item) => item.slug === slug) : 0
  const selected = index >= 0 ? cases[index] : undefined
  if (!selected || !labels) return <MorrowNotFoundPage />

  const count = cases.length
  const more = [cases[(index + 1) % count], cases[(index + 2) % count]].filter(
    (item): item is MorrowCase => item !== undefined && item.slug !== selected.slug,
  )
  const facts = [
    { label: labels.facts.industry, value: selected.industry },
    { label: labels.facts.service, value: selected.service },
    { label: labels.facts.size, value: selected.size },
    { label: labels.facts.length, value: selected.duration },
  ]
  const story = [
    { title: labels.story.challenge, paragraphs: selected.challenge },
    { title: labels.story.approach, paragraphs: selected.approach },
    { title: labels.story.result, paragraphs: selected.result },
  ].filter((row) => row.paragraphs.length > 0)

  return (
    <>
      {/* case hero plate + facts */}
      <section className="bg-background pb-10 pt-6 text-foreground lg:pb-12 lg:pt-8">
        <div className={SHELL}>
          <Reveal
            variant="rise"
            className="relative isolate overflow-hidden rounded-[var(--ui-radius-panel)] bg-foreground text-background"
          >
            <Media
              media={selected.art}
              decorative
              className="absolute inset-0 size-full object-cover opacity-20 md:inset-y-0 md:left-auto md:right-0 md:h-full md:w-[19%] md:opacity-100"
            />
            <div aria-hidden className="absolute inset-y-0 right-[19%] hidden w-24 bg-gradient-to-r from-foreground to-transparent md:block" />
            <div className="relative flex min-h-[380px] max-w-[760px] flex-col justify-end gap-4 p-7 sm:p-10 lg:min-h-[560px] lg:p-12">
              <Reveal variant="up" delay={0.1} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] leading-[1.5] text-background/75">
                <span>{selected.service}</span>
                <span aria-hidden className="size-[3px] rounded-full bg-background/60" />
                <span>{selected.year}</span>
              </Reveal>
              <Reveal
                variant="up"
                as="h1"
                delay={0.16}
                className="font-heading text-[clamp(2.5rem,4.6vw,4rem)] font-medium leading-[1.04] tracking-[-0.04em]"
              >
                {selected.brand}
              </Reveal>
              <Reveal variant="up" as="p" delay={0.22} className="max-w-[600px] text-[19px] leading-[1.55] tracking-[-0.008em] text-background/85">
                {selected.title}
              </Reveal>
            </div>
          </Reveal>

          <Reveal variant="fade" delay={0.1} className="mt-9 grid gap-x-8 gap-y-5 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label}>
                <p className="text-[15px] leading-[1.5] text-muted-foreground">{fact.label}</p>
                <p className="mt-1.5 text-[15px] font-medium leading-[1.5]">{fact.value}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* summary statement + agreed metrics */}
      <section className="bg-background pb-16 pt-8 text-foreground lg:pb-20 lg:pt-12">
        <div className={SHELL}>
          <TextReveal
            text={selected.summary}
            by="word"
            as="p"
            stagger={0.016}
            y={12}
            blur={4}
            duration={0.6}
            className="max-w-[1000px] font-heading text-[clamp(1.75rem,3.05vw,2.75rem)] font-normal leading-[1.22] tracking-[-0.026em] text-foreground"
          />
          {selected.metrics.length > 0 ? (
            <Stagger className="mt-10 grid gap-x-8 gap-y-9 border-t border-border pt-8 sm:grid-cols-3" stagger={0.09}>
              {selected.metrics.map((metric) => (
                <StaggerItem key={metric.label} variant="up">
                  <p className="font-heading text-[clamp(2.75rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.045em]">{metric.value}</p>
                  <p className="mt-4 max-w-[340px] text-[19px] leading-[1.55] tracking-[-0.008em] text-muted-foreground">{metric.label}</p>
                </StaggerItem>
              ))}
            </Stagger>
          ) : null}
        </div>
      </section>

      {/* challenge / approach / result */}
      {story.length > 0 ? (
        <section className="bg-background pb-16 text-foreground lg:pb-24">
          <div className={SHELL}>
            {story.map((row, rowIndex) => (
              <Reveal
                key={row.title}
                variant="up"
                delay={rowIndex * 0.05}
                className="grid gap-4 border-t border-border py-9 lg:grid-cols-[440px_minmax(0,1fr)] lg:gap-10"
              >
                <h2 className="font-heading text-[24px] font-medium leading-[1.25] tracking-[-0.022em]">{row.title}</h2>
                <div className="max-w-[620px] space-y-4">
                  {row.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="text-base leading-[1.65] text-muted-foreground">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* client quote band */}
      {selected.quote ? (
        <section className="bg-secondary py-16 text-secondary-foreground lg:py-24">
          <div className={SHELL}>
            <Reveal variant="up" className="max-w-[680px]">
              <blockquote>
                <p className="font-heading text-[clamp(1.5rem,2.1vw,1.875rem)] font-normal leading-[1.3] tracking-[-0.022em]">
                  {selected.quote}
                </p>
                <footer className="mt-8">
                  <p className="text-[15px] font-medium leading-[1.5]">{selected.quoteName}</p>
                  <p className="text-[15px] leading-[1.5] text-muted-foreground">{selected.quoteRole}</p>
                </footer>
              </blockquote>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* more work */}
      {more.length > 0 ? (
        <section className={cx("bg-background text-foreground", SECTION_Y)}>
          <div className={SHELL}>
            <SectionHeading title={labels.more.title} subtitle={labels.more.subtitle} action={labels.more.action} />
            <CaseGrid items={more} className="mt-12" />
          </div>
        </section>
      ) : null}

      <MorrowCtaBand />
    </>
  )
}

