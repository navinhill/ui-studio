"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import { slotObject } from "../../slots.ts"
import {
  AnimatedValue,
  BODY,
  ChapterRow,
  GlassAccent,
  HERO_TITLE,
  LABEL,
  SHELL,
  STATEMENT,
  TITLE,
  cx,
} from "./chrome.tsx"
import type { MorphDetailLabels, MorphWork } from "./content.ts"

const CHAPTER_IDS = ["problem", "process", "wireframes", "workshops", "story", "results", "learnings"]

export function MorphWorkDetailPage({ work }: { work: MorphWork }) {
  const { content } = useTemplate()
  const labels = slotObject<MorphDetailLabels>(content, "workDetail.labels")
  const chapters = labels?.chapters ?? []
  const chapter = (index: number) => chapters[index] ?? { n: String(index + 1).padStart(2, "0"), title: "" }
  const facts = [
    { label: labels?.facts.client ?? "", value: work.client },
    { label: labels?.facts.role ?? "", value: work.role },
    { label: labels?.facts.timeline ?? "", value: work.timeline },
    { label: labels?.facts.year ?? "", value: work.year },
  ].filter((fact) => fact.label && fact.value)

  return (
    <>
      <section className="relative w-full overflow-hidden bg-background text-foreground">
        <div className="relative mx-auto flex min-h-svh w-full max-w-[1200px] flex-col justify-end gap-6 overflow-hidden px-4 pb-5 pt-28 md:px-6 md:pb-6">
          <GlassAccent
            shapeSlot="workDetail.hero.shape"
            className="right-[-14%] top-[7%] aspect-square w-[70%] max-w-[540px] opacity-90 md:right-[2%] md:top-[8%] md:w-[46%]"
          />
          <Reveal variant="rise" as="p" className={cx(LABEL, "relative text-foreground/70")}>
            {work.services}
          </Reveal>
          <h1 className={cx(HERO_TITLE, "relative")}>
            <Reveal variant="rise" as="span" delay={0.12} className="block">
              {work.title}
            </Reveal>
          </h1>
          <Reveal variant="rise" as="p" delay={0.24} className={cx(BODY, "relative w-full text-foreground/90 md:w-[46%]")}>
            {work.summary}
          </Reveal>
        </div>
      </section>

      <section className="bg-background text-foreground">
        <div className={cx(SHELL, "flex flex-col gap-12")}>
          <Reveal variant="scale" className="relative h-[300px] w-full overflow-hidden bg-secondary md:h-[480px] xl:h-[680px]">
            <Media media={work.cover} className="size-full object-cover" />
          </Reveal>
          <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4" stagger={0.06}>
            {facts.map((fact) => (
              <StaggerItem key={fact.label} variant="up" className="flex flex-col gap-2 border-t border-foreground pt-5">
                <p className={cx(LABEL, "text-foreground/70")}>{fact.label}</p>
                <p className={BODY}>{fact.value}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 01 — problem and goal */}
      <ChapterRow id={CHAPTER_IDS[0]} n={chapter(0).n} title={chapter(0).title}>
        <div className="flex flex-col gap-4">
          <Reveal variant="up" as="p" className={cx(LABEL, "text-foreground/70")}>
            {labels?.problem}
          </Reveal>
          <Reveal variant="up" delay={0.05} as="p" className={TITLE}>
            {work.problem}
          </Reveal>
        </div>
        <div className="flex flex-col gap-4">
          <Reveal variant="up" as="p" className={cx(LABEL, "text-foreground/70")}>
            {labels?.goal}
          </Reveal>
          <Reveal variant="up" delay={0.05} as="p" className={cx(BODY, "text-foreground/85")}>
            {work.goal}
          </Reveal>
        </div>
      </ChapterRow>

      {/* 02 — process */}
      <ChapterRow id={CHAPTER_IDS[1]} n={chapter(1).n} title={chapter(1).title}>
        <Stagger className="grid grid-cols-1 gap-x-0 gap-y-8 md:grid-cols-2" stagger={0.07}>
          {work.process.map((step) => (
            <StaggerItem key={step.phase + step.title} variant="up" className="flex h-full flex-col gap-2.5 border-t border-border pt-5">
              <p className={cx(LABEL, "text-foreground/70")}>{step.phase}</p>
              <h3 className={TITLE}>{step.title}</h3>
              <p className={cx(BODY, "text-foreground/85")}>{step.detail}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </ChapterRow>

      {/* 03 — wireframes */}
      <ChapterRow id={CHAPTER_IDS[2]} n={chapter(2).n} title={chapter(2).title}>
        <div className="flex w-full flex-col gap-10">
          {work.wireframes.map((frame, index) => (
            <Reveal key={frame.image.src} variant="scale" delay={index * 0.06} className="flex w-full flex-col gap-3">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-border bg-secondary">
                <Media media={frame.image} className="size-full object-cover" />
              </div>
              <p className={cx(LABEL, "text-foreground/70")}>{frame.caption}</p>
            </Reveal>
          ))}
        </div>
      </ChapterRow>

      {/* 04 — workshops */}
      <ChapterRow id={CHAPTER_IDS[3]} n={chapter(3).n} title={chapter(3).title}>
        <Reveal variant="up" as="p" className={cx(BODY, "text-foreground/85")}>
          {work.workshops}
        </Reveal>
        <Stagger className="grid w-full grid-cols-1 gap-8 md:grid-cols-2" stagger={0.07}>
          {work.workshopPhotos.map((photo) => (
            <StaggerItem key={photo.image.src} variant="up" className="flex flex-col gap-3">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
                <Media media={photo.image} className="size-full object-cover" />
              </div>
              <p className={cx(LABEL, "text-foreground/70")}>{photo.caption}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </ChapterRow>

      {/* 05 — final design */}
      <ChapterRow id={CHAPTER_IDS[4]} n={chapter(4).n} title={chapter(4).title}>
        <div className="flex w-full flex-col gap-7">
          {work.caseStudy.map((block, index) => (
            <Reveal key={block.heading} variant="up" delay={index * 0.04} className="flex flex-col gap-3">
              <h3 className={TITLE}>{block.heading}</h3>
              <p className={cx(BODY, "text-foreground/85")}>{block.body}</p>
            </Reveal>
          ))}
        </div>
        <Reveal variant="scale" className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
          <Media media={work.featureImage} className="size-full object-cover" />
        </Reveal>
        <Stagger className="grid w-full grid-cols-1 gap-4 md:grid-cols-2" stagger={0.07}>
          {work.gallery.map((image) => (
            <StaggerItem key={image.src} variant="scale" className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
              <Media media={image} className="size-full object-cover" />
            </StaggerItem>
          ))}
        </Stagger>
      </ChapterRow>

      {/* 06 — results */}
      <ChapterRow id={CHAPTER_IDS[5]} n={chapter(5).n} title={chapter(5).title}>
        <Reveal variant="up" as="p" className={TITLE}>
          {work.outcome}
        </Reveal>
        <Stagger className="flex w-full flex-col gap-7 md:grid md:grid-cols-3 md:gap-6" stagger={0.08}>
          {work.results.map((result) => (
            <StaggerItem key={result.label} variant="up" className="flex flex-col gap-3 border-t border-foreground pt-7">
              <AnimatedValue value={result.value} className={STATEMENT} />
              <p className={cx(BODY, "text-foreground/85")}>{result.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </ChapterRow>

      {/* 07 — what I learned */}
      <ChapterRow id={CHAPTER_IDS[6]} n={chapter(6).n} title={chapter(6).title}>
        <Reveal variant="up" as="p" className={cx(STATEMENT, "w-full")}>
          {work.learnings}
        </Reveal>
      </ChapterRow>

      <section className="bg-background text-foreground">
        <div className={cx(SHELL, "pb-24 md:pb-[7.5rem]")}>
          <Reveal variant="up">
            <TemplateLink
              href="/work"
              className="group flex flex-col gap-3 rounded-sm border-t border-foreground py-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:flex-row md:items-center md:justify-between"
            >
              <span className={cx(LABEL, "text-foreground/70")}>{labels?.back}</span>
              <span className={cx(STATEMENT, "transition-transform duration-200 group-hover:-translate-x-1")}>{labels?.allWork}</span>
            </TemplateLink>
          </Reveal>
        </div>
      </section>
    </>
  )
}