"use client"

import * as React from "react"
import { Counter, Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { slotList, slotObject, slotString } from "../../slots.ts"
import { useTemplate } from "../../react.tsx"
import {
  CaseGrid,
  ClientTicker,
  FaqSection,
  MorrowButton,
  MorrowCtaBand,
  PlansSection,
  PostCard,
  ProcessSection,
  ReviewsSection,
  SECTION_Y,
  SHELL,
  SectionHeading,
  ServiceRows,
  StatusLine,
  TeamGrid,
  cx,
} from "./chrome.tsx"
import type {
  MorrowCase,
  MorrowClient,
  MorrowCountStat,
  MorrowLink,
  MorrowPost,
  MorrowService,
  MorrowTeamMember,
  MorrowTimeline,
} from "./content.ts"

/* ------------------------------------------------------ results timeline */

/** Weekly growth after kickoff: almost flat during the project, a small lift while changes go in, then compounding. */
function makeSeries(n: number, weeks: number, result: number, liveAt: number, seed: number): number[] {
  let state = Math.max(1, Math.round(seed) || 7)
  const rnd = () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
  const tB = Math.min(0.85, Math.max(0.05, liveAt / weeks))
  let values = Array.from({ length: n }, (_, i) => {
    const t = n > 1 ? i / (n - 1) : 1
    const shape = t < tB ? 0.06 * Math.pow(t / tB, 1.6) : 0.06 + 0.94 * Math.pow((t - tB) / (1 - tB), 1.12)
    return result * (shape + (rnd() - 0.5) * 0.08 * Math.min(1, t * 3))
  })
  for (let pass = 0; pass < 2; pass++) {
    const prev = values
    values = prev.map((x, i) => ((prev[Math.max(0, i - 1)] ?? 0) + 2 * x + (prev[Math.min(n - 1, i + 1)] ?? 0)) / 4)
  }
  values = values.map((x) => Math.max(0, x))
  values[n - 1] = result
  values[n - 2] = Math.min(values[n - 2] ?? result, result)
  return values
}

/**
 * Token-only recreation of the archive ResultsTimeline code component: 52 weekly growth bars that stagger in, a
 * Counter readout pinned to week 52 and a pointer readout that lights the bars near the cursor and names that week and
 * phase. Runs on the Stagger / Counter motion recipes — no hand-written keyframes.
 */
export function ResultsTimeline({ timeline }: { timeline: MorrowTimeline }) {
  const weeks = Math.max(12, Math.round(timeline.weeks) || 52)
  const projectWeeks = Math.max(3, Math.round(timeline.projectWeeks) || 9)
  const installWeeks = Math.max(1, Math.round(timeline.installWeeks) || 13)
  const result = Math.max(0.5, timeline.result || 1)
  const l1 = Math.max(1, Math.round(projectWeeks * 0.2))
  const l2 = Math.max(1, Math.round(projectWeeks * 0.45))
  const l3 = Math.max(1, projectWeeks - l1 - l2)
  const live = Math.min(weeks - 4, l1 + l2 + l3 + installWeeks)
  const bounds = React.useMemo(() => [0, l1, l1 + l2, l1 + l2 + l3, live, weeks], [l1, l2, l3, live, weeks])
  const series = React.useMemo(() => makeSeries(weeks, weeks, result, live, 7), [weeks, result, live])
  const [active, setActive] = React.useState<number | null>(null)

  const phaseIndex = (weekIndex: number) => {
    for (let k = 0; k < 5; k++) if (weekIndex < (bounds[k + 1] ?? weeks)) return k
    return 4
  }
  const rangeLabel = (a: number, b: number) =>
    b <= a + 1
      ? timeline.oneText.replace("{a}", String(a + 1))
      : timeline.rangeText.replace("{a}", String(a + 1)).replace("{b}", String(b))

  const activeWeekIndex = active === null ? weeks - 1 : Math.min(weeks - 1, active)
  const activeValue = active === null ? result : (series[activeWeekIndex] ?? 0)
  const phaseTitle = timeline.phases[phaseIndex(activeWeekIndex)]?.title ?? ""
  const alignEnd = active === null || activeWeekIndex >= weeks * 0.7
  const pointPercent = ((activeWeekIndex + 0.5) / weeks) * 100

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width <= 0) return
    const ratio = Math.min(0.9999, Math.max(0, (event.clientX - rect.left) / rect.width))
    setActive(Math.floor(ratio * weeks))
  }

  return (
    <div className="relative mx-auto w-full max-w-[1060px] select-none text-foreground" role="img" aria-label={timeline.ariaLabel}>
      <div className="relative h-[62px]">
        <div
          className={cx("absolute bottom-1", alignEnd ? "text-right" : "text-left")}
          style={alignEnd ? { right: "max(0px, " + (100 - pointPercent).toFixed(2) + "%)" } : { left: pointPercent.toFixed(2) + "%" }}
        >
          <p className="whitespace-nowrap font-heading text-[26px] font-medium leading-none tracking-[-0.03em] tabular-nums">
            {active === null ? (
              <Counter value={result} prefix={timeline.prefix} suffix={timeline.suffix} separator={false} duration={1.8} trigger="inView" />
            ) : (
              timeline.prefix + Math.round(activeValue) + timeline.suffix
            )}
          </p>
          <p className="mt-2 whitespace-nowrap text-[13px] leading-[1.2] text-muted-foreground">
            {timeline.weekWord + " " + (activeWeekIndex + 1) + " · " + phaseTitle}
          </p>
        </div>
      </div>

      <div
        className="relative h-[150px] cursor-crosshair touch-pan-y sm:h-[170px] lg:h-[180px]"
        onPointerMove={onPointerMove}
        onPointerLeave={() => setActive(null)}
      >
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full text-foreground/40">
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            points={series
              .map((value, index) => {
                const x = ((index + 0.5) / weeks) * 100
                const y = 100 - Math.max(2.5, (value / result) * 100)
                return x.toFixed(2) + "," + y.toFixed(2)
              })
              .join(" ")}
          />
        </svg>
        <Stagger className="relative flex h-full items-end justify-between" stagger={0.014} amount={0.3}>
          {series.map((value, index) => {
            const height = Math.max(3, (value / result) * 100)
            const near = active !== null && Math.abs(index - activeWeekIndex) <= 5
            const isActive = active !== null && index === activeWeekIndex
            return (
              <StaggerItem key={index} variant="fade" duration={0.45} className="flex h-full flex-1 items-end justify-center">
                <span
                  style={{ height: height.toFixed(2) + "%" }}
                  className={cx(
                    "block w-[3px] rounded-full transition-colors duration-200",
                    isActive ? "bg-primary" : near ? "bg-primary/60" : "bg-foreground/20",
                  )}
                />
              </StaggerItem>
            )
          })}
        </Stagger>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-foreground/15" />
      </div>

      <div className="relative mt-3 h-[46px] text-[13px] leading-[1.35]">
        {timeline.phases.map((phase, k) => {
          if (k === 0 || k >= bounds.length - 1) return null
          const start = bounds[k] ?? 0
          const end = bounds[k + 1] ?? weeks
          const wide = end - start >= 8
          return (
            <div
              key={phase.title}
              className={cx("absolute top-0", wide ? "" : "hidden sm:block")}
              style={{ left: ((start / weeks) * 100).toFixed(2) + "%" }}
            >
              <p className={cx("whitespace-nowrap", wide ? "font-medium text-foreground" : "text-foreground/80")}>{phase.title}</p>
              {wide ? <p className="mt-1 whitespace-nowrap text-[12px] leading-[1.2] text-muted-foreground">{rangeLabel(start, end)}</p> : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------- hero */

export function HomeHero() {
  const { content } = useTemplate()
  const title = slotString(content, "home.hero.title")
  const body = slotString(content, "home.hero.body")
  const status = slotString(content, "home.hero.status")
  const proof = slotString(content, "home.hero.proof")
  const primary = slotObject<MorrowLink>(content, "home.hero.primary")
  const secondary = slotObject<MorrowLink>(content, "home.hero.secondary")
  const timeline = slotObject<MorrowTimeline>(content, "home.hero.timeline")
  const clients = slotList<MorrowClient>(content, "clients.items")
  return (
    <section className="bg-background pb-14 pt-12 text-foreground lg:pb-16 lg:pt-[54px]">
      <div className={SHELL}>
        <div className="flex flex-col items-center text-center">
          {status ? (
            <Reveal variant="rise">
              <StatusLine>{status}</StatusLine>
            </Reveal>
          ) : null}
          <Reveal
            variant="rise"
            as="h1"
            delay={0.08}
            className="mt-6 max-w-[1060px] font-heading text-[clamp(2.5rem,5.4vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.042em]"
          >
            {title}
          </Reveal>
          {body ? (
            <Reveal
              variant="rise"
              as="p"
              delay={0.2}
              className="mt-6 max-w-[580px] text-[19px] leading-[1.55] tracking-[-0.008em] text-muted-foreground"
            >
              {body}
            </Reveal>
          ) : null}
          {primary || secondary ? (
            <Reveal variant="rise" delay={0.3} className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
              {primary ? <MorrowButton link={primary} variant="primary" /> : null}
              {secondary ? <MorrowButton link={secondary} variant="secondary" chroma={false} /> : null}
            </Reveal>
          ) : null}
        </div>

        {timeline ? (
          <Reveal variant="up" delay={0.36} className="mt-10">
            <ResultsTimeline timeline={timeline} />
          </Reveal>
        ) : null}

        {proof ? (
          <Reveal variant="up" className="mt-10 text-center">
            <p className="text-[15px] leading-[1.5] text-muted-foreground">{proof}</p>
          </Reveal>
        ) : null}
      </div>
      {clients.length > 0 ? (
        <Reveal variant="fade" delay={0.1} className="mt-5">
          <ClientTicker clients={clients} />
        </Reveal>
      ) : null}
    </section>
  )
}

/* ------------------------------------------------------------------ intro */

export function HomeIntro() {
  const { content } = useTemplate()
  const statement = slotString(content, "home.intro.statement")
  const stats = slotList<MorrowCountStat>(content, "home.intro.stats")
  return (
    <section className="bg-background pb-16 pt-14 text-foreground lg:pb-24 lg:pt-[92px]">
      <div className={SHELL}>
        {statement ? (
          <TextReveal
            text={statement}
            by="word"
            as="p"
            stagger={0.018}
            y={12}
            blur={4}
            duration={0.6}
            amount={0.3}
            className="max-w-[960px] font-heading text-[clamp(1.75rem,3.05vw,2.75rem)] font-normal leading-[1.2] tracking-[-0.026em] text-foreground"
          />
        ) : null}
        {stats.length > 0 ? (
          <Stagger className="mt-14 grid gap-x-8 gap-y-10 border-t border-border pt-8 sm:grid-cols-3" stagger={0.1}>
            {stats.map((stat) => (
              <StaggerItem key={stat.label} variant="up">
                <p className="font-heading text-[clamp(3rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.045em] tabular-nums">
                  <Counter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} duration={1.6} trigger="inView" separator={false} />
                </p>
                <p className="mt-5 max-w-[340px] text-[19px] leading-[1.55] tracking-[-0.008em] text-muted-foreground">{stat.label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        ) : null}
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- services */

export function HomeServicesSection() {
  const { content } = useTemplate()
  const services = slotList<MorrowService>(content, "services.items")
  if (services.length === 0) return null
  return (
    <section className={cx("bg-background text-foreground", SECTION_Y)}>
      <div className={SHELL}>
        <SectionHeading
          title={slotString(content, "home.services.title")}
          subtitle={slotString(content, "home.services.subtitle")}
          action={slotObject<MorrowLink>(content, "home.services.action")}
        />
        <div className="mt-12">
          <ServiceRows services={services} />
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- work */

export function HomeWorkSection() {
  const { content } = useTemplate()
  const cases = slotList<MorrowCase>(content, "cases.items")
  const featured = cases.filter((item) => item.featured)
  const items = (featured.length > 0 ? featured : cases).slice(0, 4)
  if (items.length === 0) return null
  return (
    <section className={cx("bg-background text-foreground", SECTION_Y)}>
      <div className={SHELL}>
        <SectionHeading
          title={slotString(content, "home.work.title")}
          subtitle={slotString(content, "home.work.subtitle")}
          action={slotObject<MorrowLink>(content, "home.work.action")}
        />
        <CaseGrid items={items} className="mt-12" />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- team */

export function HomeTeamSection() {
  const { content } = useTemplate()
  const team = slotList<MorrowTeamMember>(content, "team.items").slice(0, 4)
  if (team.length === 0) return null
  return (
    <section className={cx("bg-background text-foreground", SECTION_Y)}>
      <div className={SHELL}>
        <SectionHeading
          title={slotString(content, "home.team.title")}
          subtitle={slotString(content, "home.team.subtitle")}
          action={slotObject<MorrowLink>(content, "home.team.action")}
        />
        <div className="mt-12">
          <TeamGrid members={team} />
        </div>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- insights */

export function HomeInsightsSection() {
  const { content } = useTemplate()
  const posts = slotList<MorrowPost>(content, "posts.items").slice(0, 3)
  if (posts.length === 0) return null
  return (
    <section className={cx("bg-background text-foreground", SECTION_Y)}>
      <div className={SHELL}>
        <SectionHeading
          title={slotString(content, "home.insights.title")}
          subtitle={slotString(content, "home.insights.subtitle")}
          action={slotObject<MorrowLink>(content, "home.insights.action")}
        />
        <Stagger className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
          {posts.map((post) => (
            <StaggerItem key={post.slug} variant="up" className="h-full">
              <PostCard post={post} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- home page */

export function MorrowHomePage() {
  return (
    <>
      <HomeHero />
      <HomeIntro />
      <HomeServicesSection />
      <HomeWorkSection />
      <ProcessSection tone="plain" />
      <PlansSection headingPrefix="home.plans" />
      <ReviewsSection />
      <HomeTeamSection />
      <HomeInsightsSection />
      <FaqSection slotId="home.faq" />
      <MorrowCtaBand />
    </>
  )
}
