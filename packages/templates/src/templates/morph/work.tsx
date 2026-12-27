"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotObject, slotString } from "../../slots.ts"
import {
  BODY,
  GlassAccent,
  LABEL,
  MorphHero,
  ProjectShowcase,
  SHELL,
  STATEMENT,
  TITLE,
  cx,
} from "./chrome.tsx"
import type { MorphStep, MorphWork, MorphYoursNext } from "./content.ts"

/* ---------------------------------------------------------- project card */

function WorkCard({ item, index }: { item: MorphWork; index: number }) {
  return (
    <StaggerItem variant="up" className="h-full">
      <TemplateLink
        href={"/work/" + item.slug}
        className="group flex h-full flex-col gap-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-[48/35] w-full overflow-hidden bg-secondary">
          <Media media={item.cover} className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
        </div>
        <div className={cx("flex flex-col gap-4 md:py-1", index % 2 === 0 ? "md:pr-6" : "md:pl-6")}>
          <div className="flex items-center gap-4">
            <h2 className={cx(TITLE, "min-w-0 flex-1 transition-colors duration-200 group-hover:text-highlight")}>{item.title}</h2>
            <span className={cx(LABEL, "shrink-0 text-foreground/70")}>{item.year}</span>
          </div>
          <p className={cx(LABEL, "text-foreground/70")}>{item.services}</p>
          <p className={cx(BODY, "text-foreground/90")}>{item.summary}</p>
        </div>
      </TemplateLink>
    </StaggerItem>
  )
}

function YoursNextCard({ item }: { item: MorphYoursNext }) {
  return (
    <StaggerItem variant="up" className="h-full">
      <TemplateLink
        href={item.href}
        className="group flex h-full min-h-[320px] flex-col justify-end gap-4 bg-highlight p-6 text-highlight-foreground transition-colors duration-200 hover:bg-highlight/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:min-h-[420px] md:p-8"
      >
        <p className={LABEL}>{item.label}</p>
        <p className={STATEMENT}>{item.title}</p>
        <p className={cx(BODY, "transition-transform duration-200 group-hover:translate-x-1")}>{item.body}</p>
      </TemplateLink>
    </StaggerItem>
  )
}

/* --------------------------------------------------------- project grid */

export function WorkProjectsSection() {
  const { content } = useTemplate()
  const items = slotList<MorphWork>(content, "work.items")
  const yours = slotObject<MorphYoursNext>(content, "work.projects.yours")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <GlassAccent shapeSlot="work.projects.shape" className="right-[3%] top-6 hidden aspect-square w-[14%] md:block" />
      <div className={cx(SHELL, "relative flex flex-col gap-8 py-24 md:py-[7.5rem] xl:py-40")}>
        <Reveal variant="up" as="p" className={cx(LABEL, "text-foreground/70")}>
          <Slot id="work.projects.label" />
        </Reveal>
        <Stagger className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-0" stagger={0.07}>
          {items.map((item, index) => (
            <WorkCard key={item.slug} item={item} index={index} />
          ))}
          {yours ? <YoursNextCard item={yours} /> : null}
        </Stagger>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- process */

export function WorkProcessSection() {
  const { content } = useTemplate()
  const title = slotString(content, "work.process.title")
  const steps = slotList<MorphStep>(content, "work.process.steps")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <GlassAccent shapeSlot="work.process.shape" className="right-[2%] top-[4%] hidden aspect-square w-[13%] md:block" />
      <div className={cx(SHELL, "relative flex flex-col gap-8 py-24 md:py-[7.5rem] xl:py-40")}>
        <Reveal variant="up" as="p" className={cx(LABEL, "text-foreground/70")}>
          <Slot id="work.process.label" />
        </Reveal>
        <TextReveal
          as="h2"
          text={title}
          by="word"
          stagger={0.045}
          y={18}
          blur={8}
          duration={0.8}
          className={cx(STATEMENT, "w-full md:w-[80%]")}
        />
        <Stagger className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-4" stagger={0.07}>
          {steps.map((step) => (
            <StaggerItem key={step.n} variant="up" className="flex h-full flex-col gap-4 border-t border-foreground pt-7">
              <span className={cx(LABEL, "text-foreground/70")}>{step.n}</span>
              <h3 className={TITLE}>{step.title}</h3>
              <p className={cx(BODY, "text-foreground/80")}>{step.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- page */

export function MorphWorkPage() {
  const { content } = useTemplate()
  const works = slotList<MorphWork>(content, "work.items")
  return (
    <>
      <MorphHero titleSlot="work.hero.titleLines" shapeSlot="work.hero.shape" />
      <WorkProjectsSection />
      <ProjectShowcase
        items={works}
        label={slotString(content, "work.reel.label")}
        segments={Math.max(1, works.length - 1)}
        trackClassName="h-[300vh]"
        accentSlot="work.reel.shape"
      />
      <WorkProcessSection />
    </>
  )
}