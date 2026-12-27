"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { Media, useTemplate } from "../../react.tsx"
import { slotList, slotObject } from "../../slots.ts"
import { HiveButton, HiveSectionIntro, cx } from "./chrome.tsx"
import type {
  HiveAboutHero,
  HiveAi,
  HiveBeliefs,
  HiveMilestone,
  HivePeople,
  HiveSectionHead,
  HiveVoices,
  HiveWhy,
} from "./content.ts"

/* ------------------------------------------------------------------ hero */

export function AboutHeroSection() {
  const { content } = useTemplate()
  const hero = slotObject<HiveAboutHero>(content, "about.hero")
  const ais = slotList<HiveAi>(content, "common.ais")
  if (!hero) return null
  const { panel } = hero
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-[120px] lg:px-10">
        <HiveSectionIntro head={hero} as="h1" />
        <Reveal variant="up" delay={0.1} className="relative mt-12 bg-primary px-6 py-8 text-primary-foreground sm:px-10 sm:py-12 lg:mt-16 lg:px-12 lg:py-14">
          <span className="inline-flex items-center bg-background px-2 py-1.5 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary">
            {panel.tag}
          </span>
          <TextReveal
            text={panel.statement}
            as="p"
            by="word"
            y={26}
            blur={0}
            stagger={0.03}
            duration={0.6}
            className="mt-7 max-w-[1010px] font-heading text-[clamp(1.85rem,4.35vw,3.875rem)] font-medium leading-[1.16] tracking-[-0.05em] text-primary-foreground"
          />
          <div className="mt-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-8">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-4 sm:gap-x-7 lg:gap-x-10">
              {ais.map((ai) => (
                <Media key={ai.id} media={ai.iconBlue} decorative className="size-14 sm:size-[72px] lg:size-[84px]" />
              ))}
            </div>
            <HiveButton link={panel.cta} variant="paper" />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ why we exist */

export function WhyWeExistSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveWhy>(content, "about.why")
  const ais = slotList<HiveAi>(content, "common.ais")
  if (!data) return null
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[126px]">
        <HiveSectionIntro head={data.head} tone="blue" />
        <TextReveal
          text={data.statement}
          as="p"
          by="word"
          y={22}
          blur={0}
          stagger={0.022}
          duration={0.6}
          className="mt-12 max-w-[1090px] font-heading text-[clamp(1.85rem,4.35vw,3.875rem)] font-medium leading-[1.16] tracking-[-0.05em] text-primary-foreground lg:mt-16"
        />
        <Stagger className="mt-14 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:mt-16 lg:grid-cols-6 lg:gap-x-6" stagger={0.06}>
          {ais.map((ai) => (
            <StaggerItem key={ai.id} variant="up" className="group">
              <Media
                media={ai.iconBlue}
                decorative
                className="size-16 shrink-0 transition-transform duration-300 group-hover:-translate-y-1 sm:size-[84px]"
              />
              <h3 className="mt-5 font-heading text-[26px] font-medium leading-none tracking-[-0.035em] sm:text-[30px]">
                {ai.name}
              </h3>
              <p className="mt-2.5 font-mono text-[12px] uppercase leading-none tracking-[0.04em] text-primary-foreground/90">
                {ai.role}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- our story */

export function OurStorySection() {
  const { content } = useTemplate()
  const data = slotObject<{ head: HiveSectionHead; milestones: HiveMilestone[] }>(content, "about.story")
  if (!data) return null
  const { milestones } = data
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[120px]">
        <HiveSectionIntro head={data.head} />
        <div className="relative mt-12 lg:mt-16">
          <div aria-hidden className="absolute inset-x-0 top-[7px] hidden h-[2px] bg-foreground lg:block" />
          <Stagger as="ol" className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
            {milestones.map((item, index) => {
              const current = index === milestones.length - 1
              return (
                <StaggerItem key={item.when} as="li" variant="up" className="relative">
                  <span
                    aria-hidden
                    className={cx(
                      "relative z-10 block size-4 border-2",
                      current ? "border-primary bg-primary" : "border-foreground bg-background",
                    )}
                  />
                  <p
                    className={cx(
                      "mt-7 font-mono text-[13px] uppercase leading-none tracking-[0.04em]",
                      current ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {item.when}
                  </p>
                  <h3
                    className={cx(
                      "mt-4 font-heading text-[clamp(1.75rem,2.6vw,2.25rem)] font-medium leading-tight tracking-[-0.04em]",
                      current ? "text-primary" : "text-foreground",
                    )}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-4 max-w-[308px] text-lg font-medium leading-[1.45] text-foreground/75">{item.body}</p>
                </StaggerItem>
              )
            })}
          </Stagger>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ what we believe */

export function BeliefsSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveBeliefs>(content, "about.beliefs")
  if (!data) return null
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[120px]">
        <HiveSectionIntro head={data.head} />
        <Stagger
          className="mt-12 grid gap-x-8 gap-y-12 border-t border-border pt-8 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:pt-12"
          stagger={0.09}
        >
          {data.rules.map((rule) => (
            <StaggerItem key={rule.n} variant="up">
              <p className="font-heading text-[clamp(4.75rem,17vw,16.25rem)] font-medium leading-[0.8] tracking-[-0.07em] text-primary">
                {rule.n}
              </p>
              <h3 className="mt-8 font-heading text-[clamp(1.75rem,2.6vw,2.25rem)] font-medium leading-tight tracking-[-0.04em]">
                {rule.title}
              </h3>
              <p className="mt-3 max-w-[453px] text-lg font-medium leading-[1.45] text-foreground/75">{rule.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- the people */

export function PeopleSection() {
  const { content } = useTemplate()
  const data = slotObject<HivePeople>(content, "about.people")
  if (!data) return null
  const { team, hiring } = data
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[126px]">
        <HiveSectionIntro head={data.head} tone="blue" />
        <Stagger
          className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:mt-16 lg:grid-cols-4"
          stagger={0.08}
        >
          {team.map((person) => (
            <StaggerItem key={person.name} variant="up" className="bg-card p-4 text-card-foreground sm:p-5">
              <p className="font-mono text-[12px] leading-none tracking-[0.02em] text-muted-foreground">{person.n}</p>
              <Media
                media={person.image}
                className="mt-3 aspect-[306/281] w-full bg-background object-cover"
              />
              <h3 className="mt-5 font-heading text-[clamp(1.75rem,2.6vw,2.25rem)] font-medium leading-none tracking-[-0.04em]">
                {person.name}
              </h3>
              <p className="mt-3 font-mono text-[12px] uppercase leading-none tracking-[0.02em] text-muted-foreground">
                {person.role}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal
          variant="up"
          className="mt-12 flex flex-col gap-6 border-t border-primary-foreground/25 pt-8 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="font-heading text-[clamp(1.6rem,2.6vw,2.25rem)] font-medium leading-tight tracking-[-0.04em]">
            {hiring.question}
          </p>
          <HiveButton link={hiring.cta} variant="paper" />
        </Reveal>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------- in their words */

export function VoicesSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveVoices>(content, "about.voices")
  if (!data) return null
  const { featured, more } = data
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 lg:px-10 lg:py-[120px]">
        <HiveSectionIntro head={data.head} />

        <div className="mt-12 grid gap-4 lg:mt-16 lg:grid-cols-[160px_minmax(0,1fr)] lg:gap-0">
          <Reveal
            variant="fade"
            as="span"
            aria-hidden
            className="hidden select-none font-heading text-[clamp(6rem,18vw,16.25rem)] font-medium leading-[0.74] tracking-[-0.07em] text-primary lg:block"
          >
            “
          </Reveal>
          <figure>
            <TextReveal
              text={featured.quote}
              as="blockquote"
              by="word"
              y={20}
              blur={0}
              stagger={0.018}
              duration={0.5}
              className="max-w-[1160px] font-heading text-[clamp(1.75rem,4.3vw,3.875rem)] font-medium leading-[1.17] tracking-[-0.05em] text-foreground"
            />
            <figcaption className="mt-8">
              <p className="font-heading text-[30px] font-medium leading-none tracking-[-0.035em] text-primary">
                {featured.name}
              </p>
              <p className="mt-3 font-mono text-[12px] uppercase leading-none tracking-[0.02em] text-muted-foreground">
                {featured.role}
              </p>
            </figcaption>
          </figure>
        </div>

        <Stagger
          className="mt-10 grid gap-x-10 gap-y-10 border-t border-border pt-10 sm:grid-cols-2 lg:pl-[160px]"
          stagger={0.08}
        >
          {more.map((item) => (
            <StaggerItem key={item.name} variant="up" className="max-w-[580px]">
              <p className="font-heading text-[22px] font-medium leading-[1.16] tracking-[-0.03em] text-foreground">{item.quote}</p>
              <p className="mt-5 font-heading text-lg font-medium leading-none tracking-[-0.02em] text-foreground">{item.name}</p>
              <p className="mt-2.5 font-mono text-[12px] uppercase leading-none tracking-[0.02em] text-muted-foreground">
                {item.role}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ page */

export function HiveAboutPage() {
  return (
    <>
      <AboutHeroSection />
      <WhyWeExistSection />
      <OurStorySection />
      <BeliefsSection />
      <PeopleSection />
      <VoicesSection />
    </>
  )
}
