"use client"

import * as React from "react"
import { Counter, Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { Media, useTemplate } from "../../react.tsx"
import { slotList, slotObject } from "../../slots.ts"
import {
  HiveBarcode,
  HiveBrief,
  HiveButton,
  HiveFaqsSection,
  HiveMark,
  HiveSectionIntro,
  PauseGlyph,
  cx,
  findAi,
} from "./chrome.tsx"
import type {
  HiveAi,
  HiveHero,
  HiveHow,
  HiveNumbers,
  HiveOverview,
  HiveOverviewDash,
  HivePricingSlider,
  HiveProblem,
  HiveRecord,
  HiveSay,
  HiveSectionHead,
} from "./content.ts"

/* ------------------------------------------------------------------ hero */

export function HeroSection() {
  const { content } = useTemplate()
  const hero = slotObject<HiveHero>(content, "home.hero")
  const ais = slotList<HiveAi>(content, "common.ais")
  if (!hero) return null
  const briefAis = ais.filter((ai) => hero.briefParts.some((part) => part.ai === ai.name))
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-16 pt-[120px] lg:px-10 lg:pb-[72px]">
        <Reveal variant="scale" scale={0.985} className="border border-primary-foreground/15 bg-card p-5 text-card-foreground sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[13px] uppercase leading-none tracking-[0.04em]">
            <span className="text-foreground/75">{hero.briefLabel}</span>
            <span className="flex items-center gap-4 text-primary">
              {hero.briefHint}
              <PauseGlyph className="text-foreground/80" />
            </span>
          </div>
          <p className="mt-7 max-w-[1180px] font-heading text-[clamp(1.65rem,4.3vw,3.875rem)] font-medium leading-[1.45] tracking-[-0.04em] text-card-foreground lg:mt-8">
            <HiveBrief parts={hero.briefParts} />
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-5 border-t border-border pt-6 lg:mt-12">
            <ul className="flex flex-wrap items-center gap-x-7 gap-y-3">
              {briefAis.map((ai) => (
                <li
                  key={ai.id}
                  className="flex items-center gap-2.5 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/80"
                >
                  <Media media={ai.iconCream} decorative className="size-9 shrink-0" />
                  {ai.name}
                </li>
              ))}
            </ul>
            <HiveButton link={hero.briefSend} variant="primary" />
          </div>
        </Reveal>

        <div className="mt-5 grid gap-6 lg:mt-7 lg:grid-cols-[minmax(0,1fr)_328px] lg:items-end lg:gap-8">
          <TextReveal
            text={hero.brandLine}
            as="h1"
            by="word"
            trigger="mount"
            y={28}
            blur={0}
            stagger={0.09}
            duration={0.9}
            className="font-heading text-[clamp(4rem,16.7vw,15rem)] font-bold leading-[0.84] tracking-[-0.06em] text-primary-foreground"
          />
          <Reveal variant="rise" trigger="mount" delay={0.2} className="max-w-[348px] lg:justify-self-end lg:pb-2">
            <p className="text-lg font-medium leading-[1.42] text-primary-foreground/90">{hero.body}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <HiveButton link={hero.primaryCta} variant="paper" />
              <HiveButton
                link={hero.secondaryCta}
                variant="ghost"
                className="border border-primary-foreground/40 hover:bg-primary-foreground/10"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- overview */

const JOB_PROGRESS = [0.78, 1, 0.62, 0.46, 0.34]

function HiveDashboard({
  dashboard: d,
  step,
  ais,
}: {
  dashboard: HiveOverviewDash
  step: number
  ais: HiveAi[]
}) {
  const showBrief = step >= 1
  const showJobs = step >= 2
  const showWork = step >= 3
  const showResults = step >= 4
  const region = step <= 1 ? "task" : step <= 3 ? "jobs" : "results"
  const statusLabel = step === 0 ? d.phases.new : step === 1 ? d.phases.draft : step === 2 ? d.phases.sent : step === 3 ? d.jobStates.running : d.statusDone

  const columnHead = (label: string, active: boolean, right: React.ReactNode) => (
    <div className="flex items-center justify-between gap-3 font-mono text-[13px] uppercase leading-none tracking-[0.04em]">
      <span className={cx("flex items-center gap-2", active ? "text-primary" : "text-muted-foreground")}>
        {active ? <span aria-hidden className="size-1.5 bg-primary" /> : null}
        {label}
      </span>
      <span className={cx("text-[12px] tracking-[0.02em]", active ? "text-primary" : "text-muted-foreground")}>{right}</span>
    </div>
  )

  return (
    <div className="relative overflow-hidden border border-border bg-card text-card-foreground">
      {/* top bar */}
      <div className="flex h-14 items-center justify-between gap-3 border-b border-border px-4 sm:px-5">
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-2 font-heading text-xl font-medium leading-none tracking-[-0.03em] text-card-foreground">
            <HiveMark tone="ink" />
            {d.brand}
          </span>
          <span className="hidden font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-muted-foreground sm:inline">
            {d.project}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 font-mono text-[12px] uppercase leading-none tracking-[0.04em] text-primary sm:text-[13px]">
            <span aria-hidden className="size-1.5 bg-primary" />
            {statusLabel}
          </span>
          <span className="hidden size-8 items-center justify-center bg-foreground font-mono text-[11px] uppercase text-background sm:inline-flex">
            {d.initials}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[0.98fr_1.12fr_0.9fr]">
        {/* task + brief */}
        <div className="border-b border-border p-4 sm:p-5 lg:border-b-0 lg:border-r lg:p-6">
          {columnHead(d.taskLabel, region === "task", <span className={step >= 2 ? "text-primary" : "text-muted-foreground"}>{step >= 2 ? d.dueLabel : ""}</span>)}
          <h3 className="mt-4 font-heading text-[clamp(1.35rem,2.3vw,2.25rem)] font-medium leading-[1.06] tracking-[-0.035em]">
            {d.taskTitle}
          </h3>
          <p className="mt-6 font-mono text-[12px] uppercase leading-none tracking-[0.04em] text-muted-foreground">{d.briefLabel}</p>
          {showBrief ? (
            <div className="mt-2 border border-border bg-background p-4 font-heading text-[15px] font-medium leading-[1.6] tracking-[-0.01em] text-foreground sm:text-[17px]">
              <HiveBrief parts={d.brief} />
            </div>
          ) : (
            <div aria-hidden className="mt-2 border border-dashed border-border/80 p-4">
              <span className="block h-[74px]" />
            </div>
          )}
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-4">
            {d.stats.map((stat) => {
              const value = showBrief ? stat.hive : stat.hand
              const strike = showBrief && stat.strike
              return (
                <div key={stat.label}>
                  <p className="font-mono text-[11px] uppercase leading-none tracking-[0.04em] text-muted-foreground">{stat.label}</p>
                  <p
                    className={cx(
                      "mt-2 whitespace-nowrap font-heading text-[clamp(1.05rem,1.6vw,1.5rem)] font-medium leading-none tracking-[-0.04em]",
                      strike ? "text-muted-foreground line-through" : "text-card-foreground",
                    )}
                  >
                    {value}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* jobs + crew */}
        <div className="border-b border-border p-4 sm:p-5 lg:border-b-0 lg:border-r lg:p-6">
          {columnHead(d.jobsLabel, region === "jobs", step >= 2 ? d.jobsCount : "–")}
          <ul className="mt-4">
            {d.jobs.map((job, index) => {
              const ai = findAi(ais, job.ai)
              const fraction = step >= 4 ? 1 : (JOB_PROGRESS[index] ?? 0.5)
              const state = step >= 4 ? d.jobStates.done : step === 3 ? d.jobStates.running : d.jobStates.queued
              return (
                <li key={job.title} className="flex min-h-[58px] items-center gap-3 border-t border-border py-2.5 first:border-t-0">
                  {showJobs ? (
                    <>
                      {ai ? (
                        <Media
                          media={ai.iconCream}
                          decorative
                          className="size-7 shrink-0 transition-opacity duration-300"
                          style={{ opacity: showWork ? 1 : 0.55 }}
                        />
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="font-heading text-[15px] font-medium leading-tight tracking-[-0.01em] sm:text-[17px]">{job.title}</span>
                          <span className="font-mono text-[11px] uppercase leading-none tracking-[0.02em] text-muted-foreground">
                            {job.ai}
                          </span>
                        </div>
                        {showWork ? (
                          <span aria-hidden className="mt-2 block h-[3px] w-full max-w-[180px] bg-border">
                            <span
                              className="block h-full bg-primary transition-[width] duration-700 ease-out"
                              style={{ width: `${Math.round(fraction * 100)}%` }}
                            />
                          </span>
                        ) : null}
                      </div>
                      <span
                        className={cx(
                          "shrink-0 whitespace-nowrap font-mono text-[11px] uppercase leading-none tracking-[0.02em]",
                          step >= 4 ? "text-foreground/70" : "text-primary",
                        )}
                      >
                        {state}
                      </span>
                    </>
                  ) : (
                    <span aria-hidden className="block h-[38px] w-full border border-dashed border-border/80" />
                  )}
                </li>
              )
            })}
          </ul>
          <div className="mt-2 border-t border-border pt-4">
            <p className="font-mono text-[12px] uppercase leading-none tracking-[0.04em] text-muted-foreground">{d.crewLabel}</p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {ais.map((ai) => (
                <Media key={ai.id} media={ai.iconCream} decorative className="size-8 shrink-0 sm:size-9" />
              ))}
            </div>
            <p className="mt-3 font-mono text-[11px] uppercase leading-[1.4] tracking-[0.02em] text-muted-foreground">{d.crewNote}</p>
          </div>
        </div>

        {/* results */}
        <div className="p-4 sm:p-5 lg:p-6">
          {columnHead(d.resultsLabel, region === "results", showResults ? d.resultsCount : d.resultsEmpty)}
          {showResults ? (
            <ul className="mt-4">
              {d.jobs.map((job, index) => {
                const ai = findAi(ais, job.ai) ?? ais[index % Math.max(1, ais.length)]
                return (
                  <li key={job.result} className="flex items-center gap-3 border-t border-border py-3 first:border-t-0">
                    {ai ? <Media media={ai.iconCream} decorative className="size-7 shrink-0" /> : null}
                    <span className="font-heading text-[15px] font-medium leading-snug tracking-[-0.01em] sm:text-[17px]">
                      {job.result}
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div aria-hidden className="mt-4 space-y-2.5">
              {d.jobs.map((job) => (
                <span key={job.title} className="block h-[42px] w-full border border-dashed border-border/80" />
              ))}
            </div>
          )}
          <p className={cx("mt-4 font-mono text-[12px] uppercase leading-none tracking-[0.04em] text-primary transition-opacity duration-300", showResults ? "opacity-100" : "opacity-0")}>
            {d.statusDone}
          </p>
        </div>
      </div>
    </div>
  )
}

export function OverviewSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveOverview>(content, "home.overview")
  const ais = slotList<HiveAi>(content, "common.ais")
  const [step, setStep] = React.useState(0)
  const runwayRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const update = () => {
      const runway = runwayRef.current
      if (!runway) return
      if (typeof window === "undefined" || !window.matchMedia("(min-width: 1024px)").matches) {
        setStep(0)
        return
      }
      const rect = runway.getBoundingClientRect()
      const viewport = window.innerHeight
      const span = rect.height - viewport + 88
      if (span <= 0) return
      const progress = Math.min(0.9999, Math.max(0, (88 - rect.top) / span))
      const next = (data?.steps.length ?? 1) - 1
      setStep(Math.min(next, Math.floor(progress * (next + 1))))
    }
    let frame = 0
    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        update()
      })
    }
    update()
    window.addEventListener("scroll", schedule, true)
    window.addEventListener("resize", schedule)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule, true)
      window.removeEventListener("resize", schedule)
    }
  }, [data])

  if (!data) return null
  const active = data.steps[step] ?? data.steps[0]
  if (!active) return null

  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-24 lg:px-10 lg:pt-[120px]">
        <HiveSectionIntro head={data} />
      </div>

      {/* Desktop: tall scroll runway with a sticky step player. */}
      <div ref={runwayRef} className="relative mt-12 hidden lg:block lg:h-[430vh]">
        <div className="sticky top-[88px] flex h-[calc(100vh-88px)] items-center">
          <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[320px_minmax(0,1fr)] items-center gap-10 px-10">
            <div>
              <div aria-hidden className="relative h-[272px]">
                {data.steps.map((item, index) => (
                  <div
                    key={item.n}
                    className={cx(
                      "absolute inset-0 transition-[opacity,transform] duration-500 ease-out",
                      index === step ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
                    )}
                  >
                    <p className="font-heading text-[104px] font-medium leading-[0.9] tracking-[-0.07em] text-primary xl:text-[132px]">
                      {item.n}
                    </p>
                    <h3 className="mt-4 font-heading text-[38px] font-medium leading-[1.06] tracking-[-0.045em] xl:text-[46px]">
                      {item.name}
                    </h3>
                    <p className="mt-3 max-w-[300px] text-lg font-medium leading-[1.45] text-foreground/75">{item.body}</p>
                  </div>
                ))}
              </div>
              <div aria-hidden className="mt-8 flex items-center gap-2">
                {data.steps.map((item, index) => (
                  <span
                    key={item.n}
                    className={cx(
                      "h-1.5 flex-1 transition-colors duration-300",
                      index <= step ? "bg-primary" : "bg-border",
                    )}
                  />
                ))}
              </div>
              <p aria-live="polite" className="sr-only">
                {active.n} {active.name}
              </p>
            </div>
            <Reveal variant="up" delay={0.1} className="min-w-0">
              <HiveDashboard dashboard={data.dashboard} step={step} ais={ais} />
            </Reveal>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: steps as a list and the full dashboard as a still. */}
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-20 pt-10 lg:hidden">
        <Stagger as="ol" className="grid gap-px border border-border bg-border sm:grid-cols-2" stagger={0.06}>
          {data.steps.map((item) => (
            <StaggerItem key={item.n} as="li" variant="up" className="flex gap-4 bg-card p-5 text-card-foreground">
              <span className="font-heading text-4xl font-medium leading-none tracking-[-0.05em] text-primary">{item.n}</span>
              <div>
                <h3 className="font-heading text-xl font-medium leading-tight tracking-[-0.03em]">{item.name}</h3>
                <p className="mt-1.5 text-base font-medium leading-[1.45] text-foreground/75">{item.body}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal variant="up" className="mt-6">
          <HiveDashboard dashboard={data.dashboard} step={4} ais={ais} />
        </Reveal>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- problem */

export function ProblemSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveProblem>(content, "home.problem")
  if (!data) return null
  const { manual, hive } = data
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[120px]">
        <HiveSectionIntro head={data.head} />
        <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-2">
          <Reveal variant="up" className="flex min-h-[440px] flex-col border border-border bg-card p-6 text-card-foreground sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/75">
              <span>{manual.label}</span>
              <span className="flex items-center gap-4">
                {manual.note}
                <PauseGlyph className="text-foreground/75" />
              </span>
            </div>
            <ul className="mt-6">
              {manual.rows.map((row) => (
                <li
                  key={row.n}
                  className="flex items-baseline gap-3 py-2.5 font-heading text-lg font-medium leading-tight tracking-[-0.02em] sm:gap-4 sm:text-xl"
                >
                  <span className="w-6 shrink-0 font-normal text-foreground/70 sm:w-7">{row.n}</span>
                  <span className="shrink-0">{row.label}</span>
                  <span aria-hidden className="min-w-4 flex-1 border-b border-dotted border-foreground/40" />
                  <span className="shrink-0 tabular-nums">{row.time}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex items-baseline justify-between border-t border-foreground/70 pt-5 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-medium leading-none tracking-[-0.035em]">
              <span>{manual.totalLabel}</span>
              <Counter value={manual.totalValue} suffix={manual.totalSuffix} duration={1.4} />
            </div>
          </Reveal>
          <Reveal variant="up" delay={0.1} className="flex min-h-[440px] flex-col bg-primary p-6 text-primary-foreground sm:p-8 lg:p-10">
            <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary-foreground/90">{hive.label}</p>
            <p className="mt-4 font-heading text-[clamp(2.75rem,5.2vw,3.875rem)] font-medium leading-[1.04] tracking-[-0.05em]">
              {hive.value}
            </p>
            <p className="mt-4 max-w-[430px] text-lg font-medium leading-[1.45] text-primary-foreground/90">{hive.body}</p>
            <div className="mt-auto pt-10">
              <HiveButton link={hive.cta} variant="paper" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ how it works */

export function HowItWorksSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveHow>(content, "home.how")
  const ais = slotList<HiveAi>(content, "common.ais")
  if (!data) return null
  const { brief, jobs, results, steps } = data
  return (
    <section id="how-it-works" className="scroll-mt-[88px] bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[120px]">
        <HiveSectionIntro head={data.head} />

        <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1fr)_minmax(0,0.94fr)] lg:items-stretch lg:gap-8 xl:gap-14">
          {/* brief card */}
          <Reveal variant="up" className="flex flex-col border border-border bg-card p-6 text-card-foreground sm:p-8">
            <div className="flex items-center justify-between font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/75">
              <span>{brief.label}</span>
              <PauseGlyph />
            </div>
            <p className="mt-6 font-heading text-[26px] font-medium leading-[1.15] tracking-[-0.035em] sm:text-[30px]">
              {brief.text}
            </p>
            <dl className="mt-auto space-y-2 pt-10 font-mono text-[12px] tracking-[0.02em]">
              {brief.fields.map((field) => (
                <div key={field.label} className="flex items-center justify-between gap-4 border-b border-border pb-2">
                  <dt className="text-muted-foreground">{field.label}</dt>
                  <dd className="text-foreground">{field.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 font-mono text-[12px] tracking-[0.02em] text-muted-foreground">{brief.sent}</p>
          </Reveal>

          {/* jobs flow */}
          <Stagger as="ol" className="flex flex-col justify-center" stagger={0.07}>
            {jobs.map((job, index) => {
              const ai = findAi(ais, job.ai)
              const dot = index % 2 === 0
              return (
                <StaggerItem
                  key={job.n}
                  as="li"
                  variant="left"
                  distance={16}
                  className={cx(
                    "relative flex items-center gap-4 py-3.5 pl-6 sm:pl-7",
                    index < jobs.length - 1 && "border-b border-border",
                  )}
                >
                  <span aria-hidden className="absolute left-0 top-0 h-1/2 w-px bg-border" />
                  <span aria-hidden className={cx("absolute left-0 bottom-0 h-1/2 w-px", index < jobs.length - 1 ? "bg-border" : "bg-transparent")} />
                  {dot ? <span aria-hidden className="absolute -left-[3.5px] top-1/2 size-2 -translate-y-1/2 rounded-full bg-primary" /> : null}
                  {ai ? <Media media={ai.iconCream} decorative className="size-8 shrink-0 sm:size-9" /> : null}
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-[24px] font-medium leading-tight tracking-[-0.035em] sm:text-[30px]">{job.title}</p>
                    <p className="mt-1 font-mono text-[12px] leading-none tracking-[0.02em] text-muted-foreground">{job.to}</p>
                  </div>
                  <div className="shrink-0 text-right font-mono text-[12px] leading-none tracking-[0.02em]">
                    <p className="text-primary">{job.n}</p>
                    <p className="mt-2 text-foreground/80">{job.time}</p>
                  </div>
                </StaggerItem>
              )
            })}
          </Stagger>

          {/* results card */}
          <Reveal variant="up" delay={0.12} className="flex flex-col border border-border bg-card p-6 text-card-foreground sm:p-8">
            <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/75">{results.label}</p>
            <ul className="mt-5">
              {results.items.map((item) => (
                <li
                  key={item}
                  className="flex min-h-[50px] items-center border-b border-border font-heading text-lg font-medium leading-tight tracking-[-0.02em] last:border-b-0"
                >
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-3 font-mono text-[12px] uppercase leading-none tracking-[0.02em] text-primary">{results.footer}</p>
          </Reveal>
        </div>

        <Stagger className="mt-14 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4" stagger={0.07}>
          {steps.map((item, index) => (
            <StaggerItem
              key={item.label}
              variant="up"
              className={cx("border-t-2 pt-5", index === 1 ? "border-primary" : "border-foreground/70")}
            >
              <p className={cx("font-mono text-[13px] uppercase leading-none tracking-[0.04em]", index === 1 ? "text-primary" : "text-foreground/75")}>
                {item.label}
              </p>
              <h3 className="mt-3 font-heading text-[22px] font-medium leading-[1.1] tracking-[-0.03em]">{item.title}</h3>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- the ais */

export function TheAisSection({ slotId = "home.ais.head" }: { slotId?: string }) {
  const { content } = useTemplate()
  const head = slotObject<HiveSectionHead>(content, slotId)
  const ais = slotList<HiveAi>(content, "common.ais")
  if (!head) return null
  return (
    <section id="ais" className="scroll-mt-[88px] bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[126px]">
        <HiveSectionIntro head={head} tone="blue" />
        <Stagger className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:mt-16 lg:grid-cols-3" stagger={0.07}>
          {ais.map((ai) => (
            <StaggerItem
              key={ai.id}
              variant="up"
              className="group flex min-h-[248px] flex-col justify-between bg-card p-6 text-card-foreground sm:p-7 lg:min-h-[300px] lg:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-muted-foreground">{ai.tag}</span>
                <Media
                  media={ai.iconCream}
                  decorative
                  className="size-[72px] shrink-0 transition-transform duration-300 group-hover:-translate-y-1 sm:size-[84px]"
                />
              </div>
              <div className="mt-10">
                <h3 className="font-heading text-[clamp(2.1rem,3.4vw,2.875rem)] font-medium leading-[1.04] tracking-[-0.045em]">
                  {ai.name}
                </h3>
                <p className="mt-3 text-lg font-medium leading-[1.45] text-foreground/75">{ai.blurb}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- record */

export function RecordSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveRecord>(content, "home.record")
  if (!data) return null
  const { points, receipt } = data
  const left = points.slice(0, 2)
  const right = points.slice(2)

  const point = (item: { label: string; body: string }) => (
    <div key={item.label}>
      <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary">{item.label}</p>
      <p className="mt-2 max-w-[290px] text-lg font-medium leading-[1.45] text-foreground/75">{item.body}</p>
    </div>
  )

  return (
    <section id="record" className="scroll-mt-[88px] bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[120px]">
        <HiveSectionIntro head={data.head} />
        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,372px)_minmax(0,0.95fr)] lg:gap-10 xl:gap-16">
          <div className="hidden flex-col gap-24 lg:flex lg:pt-[200px]">{left.map(point)}</div>

          <Reveal variant="scale" scale={0.96} className="mx-auto w-full max-w-[372px]">
            <article className="border border-border bg-card px-6 pb-6 pt-8 text-card-foreground sm:px-8">
              <div className="flex items-center justify-center gap-2">
                <HiveMark tone="ink" />
                <span className="font-heading text-[22px] font-medium leading-none tracking-[-0.03em]">{receipt.brand}</span>
              </div>
              <p className="mt-3 text-center font-mono text-[12px] leading-none tracking-[0.02em] text-muted-foreground">{receipt.meta}</p>
              <div aria-hidden className="my-4 border-t border-dashed border-border" />
              <h3 className="font-heading text-[22px] font-medium leading-tight tracking-[-0.03em]">{receipt.title}</h3>
              <p className="mt-1.5 font-mono text-[12px] leading-none tracking-[0.02em] text-muted-foreground">{receipt.sub}</p>
              <div aria-hidden className="my-4 border-t border-dashed border-border" />
              <ul className="font-mono text-[14px] leading-[1.75]">
                {receipt.lines.map((line) => (
                  <li key={line.label} className="flex items-baseline gap-2">
                    <span aria-hidden className={cx("size-1.5 shrink-0 translate-y-[-1px]", line.dot ? "rounded-full bg-primary" : "bg-transparent")} />
                    <span className="shrink-0">{line.label}</span>
                    <span aria-hidden className="min-w-3 flex-1 translate-y-[-4px] border-b border-dotted border-foreground/35" />
                    <span className="shrink-0 tabular-nums">{line.value}</span>
                  </li>
                ))}
              </ul>
              <div aria-hidden className="my-4 border-t border-dashed border-border" />
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-mono text-[14px] leading-none tracking-[0.02em] text-foreground/80">{receipt.savedLabel}</span>
                <span className="font-heading text-[22px] font-medium leading-none tracking-[-0.03em] text-primary">{receipt.savedValue}</span>
              </div>
              <div className="relative mt-5">
                <HiveBarcode bars={receipt.barcode} className="h-[52px] w-full text-foreground" />
                <span className="absolute left-5 top-1/2 -translate-y-1/2 -rotate-[9deg] border-2 border-primary bg-background px-2.5 py-1.5 font-mono text-sm font-medium uppercase leading-none tracking-[0.08em] text-primary">
                  {receipt.stamp}
                </span>
              </div>
              <p className="mt-5 text-center font-mono text-[12px] leading-none tracking-[0.02em] text-muted-foreground">{receipt.foot}</p>
            </article>
          </Reveal>

          <div className="hidden flex-col gap-24 lg:flex lg:pt-[200px]">{right.map(point)}</div>

          <div className="grid gap-8 sm:grid-cols-2 lg:hidden">{points.map(point)}</div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- your say */

export function YourSaySection() {
  const { content } = useTemplate()
  const data = slotObject<HiveSay>(content, "home.say")
  if (!data) return null
  const { auto, waits } = data
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[120px]">
        <HiveSectionIntro head={data.head} />
        <div className="mt-12 grid gap-8 lg:mt-16 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-12">
          <div className="self-center">
            <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/80">{auto.label}</p>
            <Stagger as="ol" className="mt-5 border-t border-border" stagger={0.05}>
              {auto.items.map((item) => (
                <StaggerItem
                  key={item.n}
                  as="li"
                  variant="left"
                  distance={14}
                  className="grid grid-cols-[36px_minmax(0,1fr)] items-baseline gap-3 border-b border-border py-4 sm:grid-cols-[48px_minmax(0,1fr)]"
                >
                  <span className="font-mono text-[12px] leading-none tracking-[0.02em] text-muted-foreground">{item.n}</span>
                  <span className="font-heading text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium leading-[1.08] tracking-[-0.04em]">
                    {item.text}
                  </span>
                </StaggerItem>
              ))}
            </Stagger>
            <p className="mt-6 font-mono text-[12px] uppercase leading-[1.5] tracking-[0.02em] text-foreground/80">{auto.note}</p>
          </div>

          <Reveal variant="up" delay={0.1} className="bg-primary p-6 text-primary-foreground sm:p-10">
            <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary-foreground/90">{waits.label}</p>
            <ul className="mt-4">
              {waits.items.map((item) => (
                <li
                  key={item}
                  className="font-heading text-[clamp(1.85rem,3.3vw,2.875rem)] font-medium leading-[1.22] tracking-[-0.045em]"
                >
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 bg-card p-5 text-card-foreground sm:p-7 lg:ml-6">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono text-[13px] uppercase leading-none tracking-[0.04em]">
                <span className="text-foreground/75">{waits.card.job}</span>
                <span className="flex items-center gap-3 text-primary">
                  {waits.card.status}
                  <PauseGlyph className="text-muted-foreground" />
                </span>
              </div>
              <p className="mt-4 font-heading text-[clamp(1.4rem,2.3vw,1.875rem)] font-medium leading-tight tracking-[-0.035em]">
                {waits.card.question}
              </p>
              <p className="mt-2.5 max-w-[560px] text-lg font-medium leading-[1.45] text-foreground/75">{waits.card.body}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  className="inline-flex h-11 items-center justify-center whitespace-nowrap bg-primary px-5 font-heading text-base font-medium leading-none tracking-[-0.01em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {waits.card.approve}
                </button>
                <button
                  type="button"
                  className="inline-flex h-11 items-center justify-center whitespace-nowrap border border-foreground/80 bg-transparent px-5 font-heading text-base font-medium leading-none tracking-[-0.01em] text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {waits.card.keep}
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ in numbers */

export function InNumbersSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveNumbers>(content, "home.numbers")
  if (!data) return null
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[126px]">
        <HiveSectionIntro head={data.head} tone="blue" />
        <Reveal variant="up" delay={0.1} className="mt-10 border-y border-primary-foreground/25 py-1 lg:mt-14">
          <Counter
            value={data.count}
            duration={2.2}
            className="block whitespace-nowrap text-center font-heading text-[clamp(3.1rem,14.4vw,13rem)] font-medium leading-none tracking-[-0.06em] text-primary-foreground"
          />
        </Reveal>
        <Stagger className="mt-10 grid gap-8 sm:grid-cols-3 lg:mt-12" stagger={0.08}>
          {data.stats.map((stat) => (
            <StaggerItem key={stat.label} variant="up">
              <p className="font-heading text-[clamp(2rem,3.2vw,2.875rem)] font-medium leading-none tracking-[-0.045em]">
                {stat.value}
              </p>
              <p className="mt-3 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary-foreground/90">
                {stat.label}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* --------------------------------------------------------- pricing slider */

function priceAt(points: Array<[number, number]>, briefs: number): number {
  const first = points[0]
  if (!first) return 0
  if (briefs <= first[0]) return first[1]
  let previous = first
  for (let index = 1; index < points.length; index++) {
    const point = points[index]
    if (!point) continue
    if (briefs <= point[0]) {
      const span = Math.max(1, point[0] - previous[0])
      return Math.round(previous[1] + ((briefs - previous[0]) / span) * (point[1] - previous[1]))
    }
    previous = point
  }
  return previous[1]
}

export function PricingSliderSection() {
  const { content } = useTemplate()
  const data = slotObject<HivePricingSlider>(content, "home.pricing")
  const [briefs, setBriefs] = React.useState<number | null>(null)
  if (!data) return null
  const { min, max, perRow, points, ticks, initial } = data
  const value = Math.min(max, Math.max(min, briefs ?? initial))
  const range = Math.max(1, max - min)
  const percent = ((value - min) / range) * 100
  const price = priceAt(points, value)
  const unit = value === 1 ? data.unitSingular : data.unitPlural
  const cta = { label: data.ctaTemplate.replace("{n}", String(value)), href: data.ctaHref }
  const totalSquares = perRow * 6
  const tickCount = 30

  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-24 pt-12 lg:px-10 lg:pb-[120px] lg:pt-6">
        <HiveSectionIntro head={data.head} />
        <div className="mt-12 grid gap-10 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:items-center lg:gap-16">
          <div>
            <div
              aria-hidden
              className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1 sm:gap-1.5 lg:grid-cols-[repeat(26,minmax(0,1fr))]"
            >
              {Array.from({ length: totalSquares }).map((_, index) => (
                <span
                  key={index}
                  className={cx(
                    "aspect-square border transition-colors duration-150",
                    index < value ? "border-primary bg-primary" : "border-border bg-card",
                  )}
                />
              ))}
            </div>

            <div className="relative mt-10">
              <input
                type="range"
                min={min}
                max={max}
                step={1}
                value={value}
                onChange={(event) => setBriefs(Number(event.target.value))}
                aria-label={data.sliderLabel}
                aria-valuetext={`${value} ${unit}`}
                className="peer absolute inset-0 z-10 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0"
              />
              <div className="pointer-events-none relative h-14 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-4">
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-foreground/70" />
                <div aria-hidden className="absolute inset-x-0 bottom-0 flex h-12 items-end justify-between">
                  {Array.from({ length: tickCount + 1 }).map((_, index) => {
                    const tickValue = min + (index * range) / tickCount
                    const major = ticks.some((tick) => tick.value === tickValue)
                    return (
                      <span
                        key={index}
                        className={cx(
                          "w-px shrink-0 transition-colors",
                          major ? "h-11" : "h-5",
                          tickValue <= value ? "bg-primary" : "bg-foreground/30",
                        )}
                      />
                    )
                  })}
                </div>
                <span
                  aria-hidden
                  className="absolute bottom-[-10px] size-11 -translate-x-1/2 bg-primary"
                  style={{ left: `${percent}%` }}
                >
                  <span className="absolute inset-0 m-auto size-3 bg-background" />
                </span>
              </div>
              <div aria-hidden className="relative mt-5 h-5 font-mono text-xs tracking-[0.02em] text-muted-foreground">
                {ticks.map((tick) => (
                  <span
                    key={tick.value}
                    className="absolute -translate-x-1/2"
                    style={{ left: `${((tick.value - min) / range) * 100}%` }}
                  >
                    {tick.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/80">
              {value} {unit}
            </p>
            <p className="mt-3 font-heading text-[clamp(4rem,9.1vw,8.25rem)] font-medium leading-[1.04] tracking-[-0.065em] text-primary">
              {data.pricePrefix}
              {price}
            </p>
            <p className="mt-2 font-heading text-[22px] font-medium leading-tight tracking-[-0.03em]">{data.priceNote}</p>
            <div className="mt-8">
              <HiveButton link={cta} variant="primary" />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[640px] text-lg font-medium leading-[1.45] text-foreground/75">{data.footNote}</p>
          <HiveButton link={data.footCta} variant="primary" />
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ page */

export function HiveHomePage() {
  return (
    <>
      <HeroSection />
      <OverviewSection />
      <ProblemSection />
      <HowItWorksSection />
      <TheAisSection />
      <RecordSection />
      <YourSaySection />
      <InNumbersSection />
      <PricingSliderSection />
      <HiveFaqsSection slotId="home.faqs" id="questions" />
    </>
  )
}
