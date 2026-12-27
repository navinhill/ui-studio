"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, useTemplate } from "../../react.tsx"
import { slotList, slotMedia, slotObject, slotString } from "../../slots.ts"
import {
  DisplayTitle,
  PADEL_TONE_BUTTON,
  PADEL_TONE_PANEL,
  PadelButton,
  PadelCtaDark,
  PadelFaqs,
  PadelHero,
  cx,
  type PadelTone,
} from "./chrome.tsx"
import { PadelCoachCard } from "./coaching.tsx"
import type {
  PadelCoachProfile,
  PadelCompareRow,
  PadelGroupCallout,
  PadelHeroStat,
  PadelLegalBlock,
  PadelLegalDoc,
  PadelLink,
  PadelMilestone,
  PadelPlanCard,
  PadelStep,
  PadelValueCard,
} from "./content.ts"

/* --------------------------------------------------------- memberships */

const HERO_STAT_TONES = [
  "border-border bg-card text-card-foreground [&_.value]:text-foreground",
  "border-primary bg-primary text-primary-foreground [&_.value]:text-highlight",
  "border-border bg-card text-card-foreground [&_.value]:text-primary",
]

export function PadelMembershipsPage() {
  const { content } = useTemplate()
  const heroStats = slotList<PadelHeroStat>(content, "memberships.hero.stats")
  const tiers = slotList<PadelPlanCard>(content, "memberships.plans.tiers")
  const columns = slotList<string>(content, "memberships.compare.columns")
  const rows = slotList<PadelCompareRow>(content, "memberships.compare.rows")
  const group = slotObject<PadelGroupCallout>(content, "memberships.compare.group")
  const stepsCta = slotObject<PadelLink>(content, "memberships.steps.cta")
  const steps = slotList<PadelStep>(content, "memberships.steps.items")

  return (
    <>
      <PadelHero
        titleTop={slotString(content, "memberships.hero.titleTop")}
        titleAccent={slotString(content, "memberships.hero.titleAccent")}
        titleSize="xl"
        align="center"
      >
        <Stagger className="grid gap-4 sm:grid-cols-3" stagger={0.08}>
          {heroStats.map((stat, index) => (
            <StaggerItem key={stat.label} variant="up" className="h-full">
              <div className={cx("flex h-full flex-col rounded-[var(--ui-radius-panel)] border p-6 text-left", HERO_STAT_TONES[index % HERO_STAT_TONES.length])}>
                <p className="value font-heading text-3xl uppercase leading-none sm:text-4xl">{stat.value}</p>
                <p className="mt-3 text-sm opacity-75">{stat.label}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </PadelHero>

      {/* plans */}
      <section id="plans" className="scroll-mt-6 bg-background py-20 text-foreground lg:py-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <Reveal variant="up">
            <DisplayTitle
              top={slotString(content, "memberships.plans.titleTop")}
              accent={slotString(content, "memberships.plans.titleAccent")}
              className="text-center text-5xl sm:text-6xl lg:text-7xl"
              accentClassName="text-primary"
            />
          </Reveal>
          <Reveal variant="up" delay={0.08} as="p" className="mx-auto mt-5 max-w-lg text-center text-base leading-relaxed text-muted-foreground">
            {slotString(content, "memberships.plans.body")}
          </Reveal>
          <Stagger className="mt-14 grid items-stretch gap-5 lg:grid-cols-3" stagger={0.09}>
            {tiers.map((tier) => {
              const tone: PadelTone = tier.tone ?? (tier.featured ? "primary" : "card")
              return (
                <StaggerItem key={tier.name} variant="up" className="h-full">
                  <article className={cx("flex h-full flex-col rounded-[var(--ui-radius-panel)] border p-7", PADEL_TONE_PANEL[tone], tier.featured && "shadow-xl lg:-my-4 lg:py-11")}>
                    <p className="text-sm font-medium opacity-80">{tier.name}</p>
                    <p className="mt-5 flex items-baseline gap-1 font-heading text-6xl uppercase leading-none tracking-tight">
                      {tier.price}
                      <span className="font-sans text-sm font-medium normal-case tracking-normal opacity-70">{tier.period}</span>
                    </p>
                    <ul className="mt-7 space-y-3 border-t border-current/15 pt-6 text-sm">
                      {tier.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3">
                          <span aria-hidden className="mt-1 inline-block size-3.5 shrink-0 rounded-[2px] bg-current opacity-90" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-8">
                      <PadelButton link={tier.cta} variant={PADEL_TONE_BUTTON[tone]} className="w-full" />
                    </div>
                  </article>
                </StaggerItem>
              )
            })}
          </Stagger>
        </div>
      </section>

      {/* comparison */}
      <section className="bg-secondary py-20 text-secondary-foreground lg:py-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <Reveal variant="up">
            <DisplayTitle
              top={slotString(content, "memberships.compare.titleTop")}
              accent={slotString(content, "memberships.compare.titleAccent")}
              className="text-center text-5xl sm:text-6xl lg:text-7xl"
              accentClassName="text-primary"
            />
          </Reveal>
          <Reveal variant="up" delay={0.08} className="mt-12 overflow-x-auto rounded-[var(--ui-radius-panel)] border border-border bg-card text-card-foreground">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-primary text-primary-foreground">
                  <th scope="col" className="w-[26%] px-5 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground/70">
                    Plan
                  </th>
                  {columns.map((column, index) => (
                    <th key={column} scope="col" className={cx("px-5 py-4 font-heading text-xl uppercase leading-none", index === 1 && "text-highlight")}>
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => (
                  <tr key={row.label} className={cx("border-t border-border", rowIndex === rows.length - 1 && "bg-secondary font-semibold")}>
                    <th scope="row" className="px-5 py-4 font-semibold">
                      {row.label}
                    </th>
                    {columns.map((column, index) => (
                      <td key={`${row.label}-${column}`} className={cx("px-5 py-4", index === 1 && "font-medium text-primary")}>
                        {row.values[index] ?? "–"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
          {group ? (
            <Reveal variant="up" delay={0.1} className="mt-6 flex flex-col gap-4 rounded-[var(--ui-radius-panel)] bg-highlight p-6 text-highlight-foreground sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="font-heading text-2xl uppercase leading-tight">{group.title}</p>
                <p className="mt-1 text-sm opacity-80">{group.body}</p>
              </div>
              <PadelButton link={group.cta} variant="ink" />
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* steps */}
      <section className="bg-background py-20 text-foreground lg:py-24">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <div className="relative overflow-hidden rounded-[var(--ui-radius-panel)] bg-primary px-6 py-12 text-primary-foreground sm:px-10 lg:px-12 lg:py-16">
            <Media id="common.texture" decorative className="absolute inset-0 size-full object-cover opacity-70" />
            <div aria-hidden className="absolute inset-0 bg-primary/65" />
            <div className="relative">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <Reveal variant="up">
                  <DisplayTitle
                    top={slotString(content, "memberships.steps.titleTop")}
                    accent={slotString(content, "memberships.steps.titleAccent")}
                    className="text-5xl sm:text-6xl"
                    accentClassName="text-highlight"
                  />
                </Reveal>
                {stepsCta ? <PadelButton link={stepsCta} variant="ink" /> : null}
              </div>
              <Stagger className="mt-12 grid gap-8 sm:grid-cols-3" stagger={0.08}>
                {steps.map((step) => (
                  <StaggerItem key={step.n} variant="up" className="border-t border-primary-foreground/20 pt-5">
                    <span className="inline-flex size-8 items-center justify-center rounded-full bg-highlight text-xs font-bold text-highlight-foreground">{step.n}</span>
                    <p className="mt-4 font-heading text-2xl uppercase leading-tight">{step.title}</p>
                    <p className="mt-2 text-sm leading-relaxed text-primary-foreground/70">{step.body}</p>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </div>
        </div>
      </section>

      <PadelFaqs slotId="memberships.faqs" />
      <PadelCtaDark slotId="memberships.cta" />
    </>
  )
}

/* ----------------------------------------------------------------- about */

const MILESTONE_TONES: Record<PadelMilestone["tone"], { card: string; year: string; body: string }> = {
  card: { card: "border-border bg-secondary text-secondary-foreground", year: "text-primary", body: "text-secondary-foreground/70" },
  primary: { card: "border-primary-foreground/20 bg-primary/60 text-primary-foreground backdrop-blur", year: "text-highlight", body: "text-primary-foreground/70" },
  ink: { card: "border-foreground bg-foreground text-background", year: "text-background", body: "text-background/75" },
  accent: { card: "border-highlight bg-highlight text-highlight-foreground", year: "text-primary", body: "text-highlight-foreground/80" },
}

export function PadelAboutPage() {
  const { content } = useTemplate()
  const coaches = slotList<PadelCoachProfile>(content, "coachDetail.coaches")
  const memberSlugs = slotList<string>(content, "about.team.memberSlugs")
  const members = memberSlugs.map((slug) => coaches.find((coach) => coach.slug === slug)).filter((coach): coach is PadelCoachProfile => Boolean(coach))
  const stats = slotList<PadelHeroStat>(content, "about.story.stats")
  const values = slotList<PadelValueCard>(content, "about.values.items")
  const milestones = slotList<PadelMilestone>(content, "about.timeline.items")
  const storyImage = slotMedia(content, "about.story.image")
  const teamCta = slotObject<PadelLink>(content, "about.team.cta")

  return (
    <>
      <PadelHero
        titleTop={slotString(content, "about.hero.titleTop")}
        titleAccent={slotString(content, "about.hero.titleAccent")}
        primary={slotObject<PadelLink>(content, "about.hero.primaryCta")}
        titleSize="lg"
        media={slotMedia(content, "about.hero.image")}
        mediaSide="left"
      />

      {/* story */}
      <section className="bg-background py-20 text-foreground lg:py-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <Reveal variant="up">
            <p className="mx-auto max-w-4xl text-center font-heading text-3xl uppercase leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {slotString(content, "about.story.statement")}
            </p>
          </Reveal>
          <Reveal variant="up" delay={0.08} as="p" className="mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed text-muted-foreground">
            {slotString(content, "about.story.body")}
          </Reveal>
          <Stagger className="mx-auto mt-10 grid max-w-3xl gap-6 sm:grid-cols-3" stagger={0.08}>
            {stats.map((stat) => (
              <StaggerItem key={stat.label} variant="up" className="text-center">
                <p className="font-heading text-3xl uppercase leading-none text-primary sm:text-4xl">{stat.value}</p>
                <p className="mt-2 text-sm text-muted-foreground">{stat.label}</p>
              </StaggerItem>
            ))}
          </Stagger>
          {storyImage ? (
            <Reveal variant="scale" delay={0.1} className="mt-12 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
              <Media media={storyImage} className="aspect-[16/10] w-full object-cover" />
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* values */}
      <section className="bg-background pb-20 text-foreground lg:pb-28">
        <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 lg:grid-cols-[0.75fr_1.25fr] lg:px-8">
          <div className="lg:sticky lg:top-8 lg:self-start">
            <Reveal variant="up">
              <DisplayTitle
                top={slotString(content, "about.values.titleTop")}
                accent={slotString(content, "about.values.titleAccent")}
                className="text-5xl sm:text-6xl"
                accentClassName="text-primary"
              />
            </Reveal>
            <Reveal variant="up" delay={0.08} as="p" className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground">
              {slotString(content, "about.values.body")}
            </Reveal>
          </div>
          <Stagger className="grid gap-x-8 gap-y-10 sm:grid-cols-2" stagger={0.07}>
            {values.map((value) => (
              <StaggerItem key={value.n} variant="up" className="border-t border-border pt-5">
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-highlight text-xs font-bold text-highlight-foreground">{value.n}</span>
                <p className="mt-4 text-lg font-semibold text-primary">{value.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{value.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* timeline */}
      <section className="bg-background pb-20 text-foreground lg:pb-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <div className="relative overflow-hidden rounded-[var(--ui-radius-panel)] bg-primary px-6 py-12 text-primary-foreground sm:px-10 lg:px-12 lg:py-16">
            <Media id="common.texture" decorative className="absolute inset-0 size-full object-cover opacity-90" />
            <div aria-hidden className="absolute inset-0 bg-primary/50" />
            <div className="relative">
              <Reveal variant="up">
                <DisplayTitle
                  top={slotString(content, "about.timeline.titleTop")}
                  accent={slotString(content, "about.timeline.titleAccent")}
                  className="text-center text-5xl sm:text-6xl"
                  accentClassName="text-highlight"
                />
              </Reveal>
              <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
                {milestones.map((item) => {
                  const tone = MILESTONE_TONES[item.tone]
                  return (
                    <StaggerItem key={item.year} variant="up" className="h-full">
                      <article className={cx("flex h-full flex-col rounded-[var(--ui-radius-panel)] border p-6", tone.card)}>
                        <p className={cx("font-heading text-3xl uppercase leading-none", tone.year)}>{item.year}</p>
                        <p className="mt-5 font-heading text-xl uppercase leading-tight">{item.title}</p>
                        <p className={cx("mt-2 text-sm leading-relaxed", tone.body)}>{item.body}</p>
                      </article>
                    </StaggerItem>
                  )
                })}
              </Stagger>
            </div>
          </div>
        </div>
      </section>

      {/* team */}
      <section className="bg-background pb-20 text-foreground lg:pb-28">
        <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal variant="up">
              <DisplayTitle
                top={slotString(content, "about.team.titleTop")}
                accent={slotString(content, "about.team.titleAccent")}
                className="text-5xl sm:text-6xl"
                accentClassName="text-primary"
              />
            </Reveal>
            <div className="max-w-sm">
              <Reveal variant="up" as="p" delay={0.08} className="text-base leading-relaxed text-muted-foreground">
                {slotString(content, "about.team.body")}
              </Reveal>
              {teamCta ? (
                <div className="mt-4">
                  <PadelButton link={teamCta} variant="ink" />
                </div>
              ) : null}
            </div>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((coach, index) => (
              <PadelCoachCard key={coach.slug} coach={coach} href={`/coach/${coach.slug}`} delay={index * 0.06} />
            ))}
          </div>
        </div>
      </section>

      <PadelCtaDark slotId="about.cta" />
    </>
  )
}

/* ----------------------------------------------------------------- legal */

function LegalBlocks({ blocks }: { blocks: PadelLegalBlock[] }) {
  if (blocks.length === 0) {
    return <p className="text-base leading-relaxed text-muted-foreground">This document has no content yet.</p>
  }
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        if (block.kind === "h2") {
          return (
            <h2 key={`${block.text}-${index}`} className="pt-3 font-heading text-2xl leading-tight tracking-tight text-foreground">
              {block.text}
            </h2>
          )
        }
        if (block.kind === "ul") {
          return (
            <ul key={`list-${index}`} className="list-disc space-y-1 pl-6 text-base leading-relaxed text-muted-foreground">
              {(block.items ?? []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )
        }
        return (
          <p key={`${index}-${(block.text ?? "").slice(0, 24)}`} className="text-base leading-relaxed text-muted-foreground">
            {block.text}
          </p>
        )
      })}
    </div>
  )
}

export function PadelLegalPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const documents = slotList<PadelLegalDoc>(content, "legal.documents")
  const fallback = slotObject<PadelLegalDoc>(content, "legal.fallback") ?? { slug: "legal", title: "Legal", updated: "", blocks: [] }
  const doc = documents.find((item) => item.slug === slug) ?? fallback
  return (
    <>
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <Media id="common.texture" decorative className="absolute inset-0 size-full object-cover opacity-90" />
        <div aria-hidden className="absolute inset-0 bg-primary/40" />
        <div aria-hidden className="pointer-events-none absolute inset-x-3 inset-y-3 z-10 hidden border-x-[6px] border-primary-foreground/80 lg:block" />
        <div className="relative mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 py-16 text-center lg:px-8 lg:py-20">
          <Reveal variant="rise" as="p" className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-foreground/80">
            {slotString(content, "legal.hero.kicker", "Legal")}
          </Reveal>
          <Reveal variant="rise" as="h1" delay={0.06} className="mt-3 font-heading text-[clamp(2.75rem,6vw,4.5rem)] uppercase leading-[0.95] tracking-tight">
            {doc.title}
          </Reveal>
          {doc.updated ? (
            <Reveal variant="rise" as="p" delay={0.16} className="mt-4 text-sm text-primary-foreground/70">
              Last updated: {doc.updated}
            </Reveal>
          ) : null}
        </div>
      </section>
      <section className="bg-background py-16 text-foreground lg:py-24">
        <Reveal variant="up" className="mx-auto w-full max-w-[760px] px-5 lg:px-0">
          <LegalBlocks blocks={doc.blocks} />
        </Reveal>
      </section>
    </>
  )
}