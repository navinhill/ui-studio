"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotObject } from "../../slots.ts"
import { HiveBarcode, HiveButton, HiveFaqsSection, HiveSectionIntro, cx } from "./chrome.tsx"
import type {
  HiveAi,
  HiveCompare,
  HiveFree,
  HiveIncluded,
  HivePlan,
  HivePlans,
} from "./content.ts"

/* ----------------------------------------------------------------- plans */

function PlanColumn({ plan, barcode }: { plan: HivePlan; barcode: Array<[number, number]> }) {
  const featured = Boolean(plan.featured)
  return (
    <StaggerItem variant="up" className="flex">
      <article
        className={cx(
          "flex w-full flex-col p-6 sm:p-8 lg:px-5",
          featured && "bg-primary text-primary-foreground lg:-my-6 lg:px-8 lg:py-12",
        )}
      >
        <div
          className={cx(
            "flex items-center justify-between gap-3 font-mono text-[13px] uppercase leading-none tracking-[0.04em]",
            featured ? "text-primary-foreground/90" : "text-muted-foreground",
          )}
        >
          <span>{plan.n}</span>
          {plan.badge ? <span>{plan.badge}</span> : null}
        </div>
        <p className="mt-5 flex items-baseline gap-1 font-heading text-[clamp(3.75rem,8.4vw,8.25rem)] font-medium leading-[1.04] tracking-[-0.065em]">
          {plan.price}
          <span
            className={cx(
              "font-heading text-[clamp(1.4rem,2.2vw,1.875rem)] font-medium leading-none tracking-[-0.04em]",
              featured ? "text-primary-foreground/80" : "text-muted-foreground",
            )}
          >
            {plan.period}
          </span>
        </p>
        <h2 className="mt-2 font-heading text-[36px] font-medium leading-tight tracking-[-0.035em]">{plan.name}</h2>
        <p
          className={cx(
            "mt-2.5 font-mono text-[13px] uppercase leading-none tracking-[0.04em]",
            featured ? "text-primary-foreground/90" : "text-muted-foreground",
          )}
        >
          {plan.briefs}
        </p>
        <ul className="mt-6">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-baseline gap-2.5 py-1.5 text-lg font-medium leading-[1.45]">
              <span aria-hidden className={featured ? "text-primary-foreground" : "text-primary"}>
                →
              </span>
              {feature}
            </li>
          ))}
        </ul>
        <div
          className={cx(
            "mt-auto flex items-center justify-between gap-4 border-t border-dashed pt-4",
            featured ? "border-primary-foreground/40" : "border-border",
          )}
        >
          <div>
            <p
              className={cx(
                "font-mono text-[13px] uppercase leading-none tracking-[0.04em]",
                featured ? "text-primary-foreground/80" : "text-muted-foreground",
              )}
            >
              {plan.billedLabel}
            </p>
            <p className="mt-2 font-heading text-[30px] font-medium leading-none tracking-[-0.035em]">{plan.billed}</p>
          </div>
          <HiveBarcode
            bars={barcode}
            className={cx("h-12 w-[124px] shrink-0 sm:w-[150px]", featured ? "text-primary-foreground" : "text-foreground")}
          />
        </div>
      </article>
    </StaggerItem>
  )
}

export function PlansSection() {
  const { content } = useTemplate()
  const data = slotObject<HivePlans>(content, "pricing.plans")
  const [billing, setBilling] = React.useState<string | null>(null)
  if (!data) return null
  const active = billing ?? data.toggle[0]?.value ?? ""
  const head = data.head
  return (
    <section id="plans" className="scroll-mt-[88px] bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-[120px] lg:px-10">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/80">
          <Reveal variant="up" as="span" distance={12}>
            {head.eyebrowLeft}
          </Reveal>
          <Reveal variant="up" as="span" distance={12} delay={0.06}>
            {head.eyebrowRight}
          </Reveal>
        </div>
        <div className="mt-6 grid gap-6 lg:mt-7 lg:grid-cols-12 lg:items-end lg:gap-8">
          <TextReveal
            text={head.title}
            as="h1"
            by="word"
            y={34}
            blur={0}
            stagger={0.035}
            duration={0.65}
            className="font-heading text-[clamp(2.5rem,7.2vw,6.5rem)] font-bold leading-[0.92] tracking-[-0.055em] text-foreground lg:col-span-7"
          />
          <div className="lg:col-span-5 lg:justify-self-end">
            {head.body ? (
              <Reveal variant="up" delay={0.1} as="p" className="max-w-[400px] text-lg font-medium leading-[1.45] text-foreground/75">
                {head.body}
              </Reveal>
            ) : null}
            <Reveal variant="up" delay={0.16} role="group" aria-label={data.toggleLabel} className="mt-6 inline-flex w-fit border border-border bg-card p-1">
              {data.toggle.map((option) => {
                const pressed = active === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => setBilling(option.value)}
                    className={cx(
                      "inline-flex h-11 items-center justify-center whitespace-nowrap px-4 font-heading text-base font-medium leading-none tracking-[-0.01em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-5",
                      pressed ? "bg-foreground text-background" : "text-foreground hover:bg-foreground/5",
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </Reveal>
          </div>
        </div>

        <Stagger as="div" className="mt-14 grid gap-x-6 gap-y-10 lg:mt-16 lg:grid-cols-3 lg:gap-x-8 lg:pb-6" stagger={0.09}>
          {data.items.map((plan) => (
            <PlanColumn key={plan.n} plan={plan} barcode={data.barcode} />
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- compare */

export function CompareSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveCompare>(content, "pricing.compare")
  if (!data) return null
  const gridCols = "grid-cols-[minmax(0,1fr)_120px_120px_120px] sm:grid-cols-[minmax(0,1fr)_150px_150px_150px] xl:grid-cols-[minmax(0,1fr)_210px_210px_210px]"
  return (
    <section id="compare" className="scroll-mt-[88px] bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[120px]">
        <HiveSectionIntro head={data.head} />
        <Reveal variant="up" className="mt-12 overflow-x-auto pb-1 lg:mt-16">
          <div className="min-w-[760px]">
            {/* column headers */}
            <div className={cx("grid items-end", gridCols)}>
              <span className="pb-2 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-muted-foreground">
                {data.perMonth}
              </span>
              {data.columns.map((column) => (
                <div
                  key={column.name}
                  className={cx(
                    "px-5 pb-4 pt-2",
                    column.featured && "bg-primary text-primary-foreground",
                  )}
                >
                  <p className="font-heading text-[36px] font-medium leading-none tracking-[-0.04em]">{column.name}</p>
                  <p
                    className={cx(
                      "mt-2 font-heading text-[22px] font-medium leading-none tracking-[-0.03em]",
                      column.featured ? "text-primary-foreground/90" : "text-foreground/80",
                    )}
                  >
                    {column.price}
                  </p>
                </div>
              ))}
            </div>
            {/* feature rows */}
            {data.rows.map((row) => (
              <div key={row.label} className={cx("grid", gridCols)}>
                <p className="border-t border-border py-4 pr-4 font-heading text-[22px] font-medium leading-tight tracking-[-0.03em]">
                  {row.label}
                </p>
                {data.columns.map((column, index) => {
                  const value = row.values[index]
                  const featured = Boolean(column.featured)
                  return (
                    <div
                      key={column.name}
                      className={cx(
                        "flex items-center border-t px-5 py-4 font-heading text-[22px] font-medium leading-none tracking-[-0.03em]",
                        featured ? "border-transparent bg-primary text-primary-foreground" : "border-border",
                      )}
                    >
                      {typeof value === "boolean" ? (
                        value ? (
                          <span
                            className={cx(
                              "inline-flex size-[18px] items-center justify-center text-[12px] font-bold leading-none",
                              featured ? "bg-foreground text-background" : "bg-primary text-primary-foreground",
                            )}
                          >
                            ✓
                          </span>
                        ) : (
                          <span className={featured ? "text-primary-foreground/80" : "text-muted-foreground"}>—</span>
                        )
                      ) : (
                        <span>{value ?? ""}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
            {/* choose buttons */}
            <div className={cx("grid", gridCols)}>
              <span aria-hidden />
              {data.columns.map((column) => {
                const featured = Boolean(column.featured)
                return (
                  <div
                    key={column.name}
                    className={cx(
                      "flex items-center justify-center px-4 pb-8 pt-6",
                      featured && "bg-primary text-primary-foreground",
                    )}
                  >
                    <HiveButton
                      link={{ label: data.ctaLabel, href: data.ctaHref }}
                      variant={featured ? "paper" : "outline"}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- included */

export function IncludedSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveIncluded>(content, "pricing.included")
  const ais = slotList<HiveAi>(content, "common.ais")
  if (!data) return null
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[126px]">
        <HiveSectionIntro head={data.head} tone="blue" />
        <Stagger
          className="mt-14 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:mt-16 lg:grid-cols-6 lg:gap-x-6"
          stagger={0.06}
        >
          {ais.map((ai) => (
            <StaggerItem key={ai.id} variant="up">
              <Media media={ai.iconBlue} decorative className="size-20 shrink-0 sm:size-[132px] xl:size-[140px]" />
              <h3 className="mt-4 font-heading text-[clamp(1.5rem,2.3vw,2.25rem)] font-medium leading-none tracking-[-0.04em]">
                {ai.name}
              </h3>
              <p className="mt-2.5 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary-foreground/90">
                {ai.role}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal
          variant="up"
          className="mt-14 flex flex-col gap-3 border-t border-primary-foreground/25 pt-7 sm:flex-row sm:items-center sm:justify-between lg:mt-16"
        >
          <p className="font-heading text-[clamp(1.35rem,2.55vw,2.25rem)] font-medium leading-tight tracking-[-0.04em] text-primary-foreground/90">
            {data.compare.diy}
          </p>
          <p className="font-heading text-[clamp(1.35rem,2.55vw,2.25rem)] font-medium leading-tight tracking-[-0.04em] text-primary-foreground">
            {data.compare.hive}
          </p>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- free start */

export function FreeStartSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveFree>(content, "pricing.free")
  const ais = slotList<HiveAi>(content, "common.ais")
  if (!data) return null
  const { ticket } = data
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[126px]">
        <HiveSectionIntro head={data.head} tone="blue" />
        <Reveal variant="up" delay={0.1} className="mt-12 lg:mt-16">
          <div className="grid gap-8 border-y border-primary-foreground/25 py-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-0 lg:py-4">
            <div className="lg:pl-[180px] xl:pl-[210px]">
              <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/70">{ticket.meta}</p>
              <p className="mt-1 font-heading text-[clamp(3.75rem,9.2vw,8.25rem)] font-medium leading-[1.04] tracking-[-0.065em] text-foreground">
                {ticket.title}
              </p>
              <p className="mt-3 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/70">
                {ticket.note}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-1.5">
                {ais.map((ai) => (
                  <Media key={ai.id} media={ai.iconCream} decorative className="size-8 brightness-0 sm:size-9" />
                ))}
              </div>
            </div>
            <div className="border-t border-dashed border-primary-foreground/30 pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0 xl:pl-12">
              <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/70">
                {ticket.claimLabel}
              </p>
              <HiveBarcode bars={ticket.barcode} className="mt-5 h-16 w-[190px] text-foreground sm:w-[220px]" />
              <div className="mt-12">
                <TemplateLink
                  href={ticket.cta.href}
                  className="inline-flex items-center font-heading text-base font-medium leading-none tracking-[-0.01em] text-primary-foreground underline-offset-4 transition-opacity hover:underline hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {ticket.cta.label}
                </TemplateLink>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ page */

export function HivePricingPage() {
  return (
    <>
      <PlansSection />
      <CompareSection />
      <IncludedSection />
      <HiveFaqsSection slotId="pricing.faqs" />
      <FreeStartSection />
    </>
  )
}
