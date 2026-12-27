"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { Slot, useTemplate } from "../../react.tsx"
import { slotList, slotObject, slotString } from "../../slots.ts"
import {
  BODY,
  GlassAccent,
  LABEL,
  MorphButton,
  MorphHero,
  SHELL,
  STATEMENT,
  TITLE,
  cx,
} from "./chrome.tsx"
import type { MorphExperienceRow, MorphLink, MorphStep } from "./content.ts"

/* ---------------------------------------------------------------- intro */

export function AboutIntroSection() {
  const { content } = useTemplate()
  const statement = slotString(content, "about.intro.statement")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <GlassAccent shapeSlot="about.intro.shape" className="right-[4%] top-1/2 hidden aspect-square w-[22%] -translate-y-1/2 md:block" />
      <div className={cx(SHELL, "relative flex flex-col gap-7 py-24 md:py-[7.5rem] xl:py-40")}>
        <Reveal variant="up" as="p" className={cx(LABEL, "text-foreground/70")}>
          <Slot id="about.intro.label" />
        </Reveal>
        <TextReveal
          as="h2"
          text={statement}
          by="word"
          stagger={0.05}
          y={18}
          blur={8}
          duration={0.8}
          className={cx(STATEMENT, "relative w-full text-highlight md:w-[58%]")}
        />
        <Reveal variant="up" delay={0.1} as="p" className={cx(BODY, "relative w-full text-foreground/90 md:w-[46%]")}>
          <Slot id="about.intro.body" />
        </Reveal>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------- principles */

export function AboutPrinciplesSection() {
  const { content } = useTemplate()
  const steps = slotList<MorphStep>(content, "about.principles.steps")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <GlassAccent shapeSlot="about.principles.shape" className="right-[2%] top-[4%] hidden aspect-square w-[13%] md:block" />
      <div className={cx(SHELL, "relative flex flex-col gap-8 py-24 md:py-[7.5rem] xl:py-40")}>
        <Reveal variant="up" as="p" className={cx(LABEL, "text-foreground/70")}>
          <Slot id="about.principles.label" />
        </Reveal>
        <TextReveal
          as="h2"
          text={slotString(content, "about.principles.title")}
          by="word"
          stagger={0.05}
          y={18}
          blur={8}
          duration={0.8}
          className={cx(STATEMENT, "w-full md:w-[80%]")}
        />
        <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2" stagger={0.07}>
          {steps.map((step) => (
            <StaggerItem key={step.n} variant="up" className="flex h-full flex-col gap-4 border border-border p-6 md:p-8">
              <span className={cx(LABEL, "text-foreground/70")}>{step.n}</span>
              <h3 className={TITLE}>{step.title}</h3>
              <p className={cx(BODY, "text-foreground/85")}>{step.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------- experience */

export function AboutExperienceSection() {
  const { content } = useTemplate()
  const rows = slotList<MorphExperienceRow>(content, "about.experience.rows")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <GlassAccent shapeSlot="about.experience.shape" className="right-[2%] top-[4%] hidden aspect-square w-[13%] md:block" />
      <div className={cx(SHELL, "relative flex flex-col gap-8 py-24 md:py-[7.5rem] xl:py-40")}>
        <Reveal variant="up" as="p" className={cx(LABEL, "text-foreground/70")}>
          <Slot id="about.experience.label" />
        </Reveal>
        <TextReveal
          as="h2"
          text={slotString(content, "about.experience.title")}
          by="word"
          stagger={0.05}
          y={18}
          blur={8}
          duration={0.8}
          className={cx(STATEMENT, "w-full md:w-[80%]")}
        />
        <Stagger as="ol" className="flex w-full flex-col border-b border-border" stagger={0.08}>
          {rows.map((row) => (
            <StaggerItem
              key={row.title}
              as="li"
              variant="up"
              className="flex flex-col gap-2 border-t border-border py-7 md:flex-row md:items-center md:gap-6"
            >
              <span className={cx(LABEL, "shrink-0 text-foreground/70 md:w-[220px]")}>{row.period}</span>
              <h3 className={cx(TITLE, "md:flex-1")}>{row.title}</h3>
              <p className={cx(BODY, "text-foreground/75 md:shrink-0")}>{row.detail}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- toolkit */

export function AboutToolkitSection() {
  const { content } = useTemplate()
  const cta = slotObject<MorphLink>(content, "about.toolkit.cta")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <div className={cx(SHELL, "relative flex min-h-svh flex-col justify-center gap-8 py-24 md:py-[7.5rem]")}>
        <GlassAccent shapeSlot="about.toolkit.shape" className="right-[4%] top-[10%] hidden aspect-square w-[16%] lg:block" />
        <Reveal variant="up" as="p" className={cx(LABEL, "relative text-foreground/70")}>
          <Slot id="about.toolkit.label" />
        </Reveal>
        <TextReveal
          as="h2"
          text={slotString(content, "about.toolkit.title")}
          by="word"
          stagger={0.035}
          y={18}
          blur={8}
          duration={0.8}
          className={cx(STATEMENT, "relative w-full md:w-[80%]")}
        />
        {cta ? (
          <Reveal variant="up" delay={0.12} className="relative">
            <MorphButton link={cta} />
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- page */

export function MorphAboutPage() {
  return (
    <>
      <MorphHero titleSlot="about.hero.titleLines" shapeSlot="about.hero.shape" />
      <AboutIntroSection />
      <AboutPrinciplesSection />
      <AboutExperienceSection />
      <AboutToolkitSection />
    </>
  )
}