"use client"

import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { slotList, slotObject, slotString } from "../../slots.ts"
import { useTemplate } from "../../react.tsx"
import {
  CaseGrid,
  DetailHeader,
  FaqSection,
  MorrowButton,
  MorrowCtaBand,
  PageHeader,
  PlansSection,
  ProcessSection,
  RichText,
  SECTION_Y,
  SHELL,
  SectionHeading,
  ServiceRows,
  WidePhoto,
  cx,
} from "./chrome.tsx"
import type { MorrowCase, MorrowLink, MorrowService, MorrowServiceLabels } from "./content.ts"
import { MorrowNotFoundPage } from "./company.tsx"

/* ----------------------------------------------------------- services page */

export function MorrowServicesPage() {
  const { content } = useTemplate()
  const services = slotList<MorrowService>(content, "services.items")
  return (
    <>
      <PageHeader
        title={slotString(content, "services.hero.title")}
        body={slotString(content, "services.hero.body")}
        primary={slotObject<MorrowLink>(content, "services.hero.primary")}
        secondary={slotObject<MorrowLink>(content, "services.hero.secondary")}
      />
      {services.length > 0 ? (
        <section className="bg-background pb-20 text-foreground lg:pb-24">
          <div className={SHELL}>
            <ServiceRows services={services} headingLevel={2} />
          </div>
        </section>
      ) : null}
      <ProcessSection tone="muted" />
      <PlansSection headingPrefix="home.plans" />
      <FaqSection slotId="services.faq" />
      <MorrowCtaBand />
    </>
  )
}

/* ------------------------------------------------------ service detail page */

export function MorrowServiceDetailPage({ slug }: { slug?: string } = {}) {
  const { content } = useTemplate()
  const services = slotList<MorrowService>(content, "services.items")
  const cases = slotList<MorrowCase>(content, "cases.items")
  const labels = slotObject<MorrowServiceLabels>(content, "serviceDetail")
  const selected = slug ? services.find((item) => item.slug === slug) : services[0]
  if (!selected || !labels) return <MorrowNotFoundPage />

  const related = cases.filter((item) => item.serviceSlug === selected.slug || item.service === selected.name)
  const others = services.filter((item) => item.slug !== selected.slug)
  const facts = [
    { label: labels.facts.duration, value: selected.duration },
    { label: labels.facts.from, value: selected.from },
    { label: labels.facts.audience, value: selected.audience },
  ]

  return (
    <>
      <DetailHeader back={labels.back} title={selected.name} body={selected.summary} facts={facts} columns={3} />

      <section className="bg-background pb-4 text-foreground">
        <div className={SHELL}>
          <WidePhoto media={selected.art} aspectClass="aspect-[16/10] sm:aspect-[21/10]" />
        </div>
      </section>

      <section className="bg-background py-16 text-foreground lg:py-20">
        <div className={cx(SHELL, "grid gap-12 lg:grid-cols-[minmax(0,580px)_minmax(0,400px)] lg:justify-between lg:gap-16")}>
          <Reveal variant="up">
            <RichText blocks={selected.body} />
          </Reveal>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Reveal variant="up" delay={0.1} className="rounded-[var(--ui-radius-panel)] bg-secondary p-7 text-secondary-foreground sm:p-8">
              <h2 className="font-heading text-[24px] font-medium leading-[1.25] tracking-[-0.022em]">{labels.includedTitle}</h2>
              <p className="mt-5 text-base leading-[1.65]">{selected.deliverables.join(" · ")}</p>
              <div aria-hidden className="my-6 border-t border-border" />
              <p className="text-[15px] leading-[1.55] text-muted-foreground">{labels.includedNote}</p>
              <MorrowButton link={labels.cta} variant="ink" className="mt-6 w-full" />
            </Reveal>
          </aside>
        </div>
      </section>

      {related.length > 0 ? (
        <section className={cx("bg-background text-foreground", SECTION_Y)}>
          <div className={SHELL}>
            <SectionHeading title={labels.related.title} subtitle={labels.related.subtitle} action={labels.related.action} />
            <CaseGrid items={related} className="mt-12" />
          </div>
        </section>
      ) : null}

      {others.length > 0 ? (
        <section className={cx("bg-secondary text-secondary-foreground", SECTION_Y)}>
          <div className={SHELL}>
            <SectionHeading title={labels.other.title} subtitle={labels.other.subtitle} action={labels.other.action} />
            <div className="mt-12">
              <ServiceRows services={others} />
            </div>
          </div>
        </section>
      ) : null}

      <MorrowCtaBand />
    </>
  )
}
