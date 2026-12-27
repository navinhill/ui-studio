"use client"

import * as React from "react"
import { Reveal, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { Slot, useTemplate } from "../../react.tsx"
import { slotList, slotObject, slotString } from "../../slots.ts"
import {
  BODY,
  GlassAccent,
  HERO_TITLE,
  LABEL,
  MorphHero,
  ProjectShowcase,
  SHELL,
  STATEMENT,
  cx,
} from "./chrome.tsx"
import type { MorphLink, MorphWork } from "./content.ts"

/* ------------------------------------------------------- statement band */

export function HomeAboutSection() {
  const { content } = useTemplate()
  const statement = slotString(content, "home.about.statement")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <GlassAccent shapeSlot="home.about.shape" className="right-[4%] top-1/2 hidden aspect-square w-[24%] -translate-y-1/2 md:block" />
      <div className={cx(SHELL, "relative flex flex-col gap-7 py-24 md:py-[7.5rem] xl:py-40")}>
        <Reveal variant="up" as="p" className={cx(LABEL, "text-foreground/70")}>
          <Slot id="home.about.label" />
        </Reveal>
        <TextReveal
          as="h2"
          text={statement}
          by="word"
          stagger={0.045}
          y={18}
          blur={8}
          duration={0.8}
          className={cx(STATEMENT, "relative w-full text-highlight md:w-[58%]")}
        />
      </div>
    </section>
  )
}

/* ----------------------------------------------------------- manifesto */

const TRAIL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

export function HomeManifestoSection() {
  const { content } = useTemplate()
  const quote = slotString(content, "home.manifesto.quote")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <GlassAccent shapeSlot="home.manifesto.shape" className="right-[3%] top-[6%] hidden aspect-square w-[15%] md:block" />
      <div className={cx(SHELL, "group relative flex flex-col items-center justify-center gap-6 py-[6.875rem] text-center md:py-[8.75rem] xl:py-[11.25rem]")}>
        <Reveal variant="up" as="p" className={cx(LABEL, "text-foreground/70")}>
          <Slot id="home.manifesto.label" />
        </Reveal>
        <Reveal variant="up" delay={0.08}>
          <p className={cx(STATEMENT, "max-w-[900px]")}>{quote}</p>
        </Reveal>
        <span aria-hidden className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-1.5 md:bottom-12">
          {TRAIL.map((cell) => (
            <span
              key={cell}
              style={{ transitionDelay: cell * 35 + "ms" }}
              className="size-2.5 scale-0 bg-secondary opacity-0 transition-[transform,opacity] duration-300 ease-out group-hover:scale-100 group-hover:opacity-100"
            />
          ))}
        </span>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- control */

export function HomeControlSection() {
  const { content } = useTemplate()
  const title = slotString(content, "home.control.title")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <div className={cx(SHELL, "relative flex min-h-svh flex-col justify-center gap-7 py-24 md:py-[7.5rem]")}>
        <GlassAccent shapeSlot="home.control.shape" className="right-[4%] top-[10%] hidden aspect-square w-[17%] lg:block" />
        <Reveal variant="up" as="p" className={cx(LABEL, "relative text-foreground/70")}>
          <Slot id="home.control.label" />
        </Reveal>
        <TextReveal
          as="h2"
          text={title}
          by="word"
          delay={0.05}
          stagger={0.06}
          y={20}
          blur={8}
          duration={0.9}
          className={cx(HERO_TITLE, "relative w-full")}
        />
        <Reveal variant="up" delay={0.1} as="p" className={cx(BODY, "relative w-full text-foreground/85 md:w-[46%]")}>
          <Slot id="home.control.body" />
        </Reveal>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- page */

export function MorphHomePage() {
  const { content } = useTemplate()
  const works = slotList<MorphWork>(content, "work.items")
  const cta = slotObject<MorphLink>(content, "home.work.cta")
  return (
    <>
      <MorphHero titleSlot="home.hero.titleLines" shapeSlot="home.hero.shape" />
      <HomeAboutSection />
      <ProjectShowcase
        items={works}
        label={slotString(content, "home.work.label")}
        cta={cta}
        trackClassName="h-[400vh]"
        accentSlot="home.work.shape"
      />
      <HomeManifestoSection />
      <HomeControlSection />
    </>
  )
}