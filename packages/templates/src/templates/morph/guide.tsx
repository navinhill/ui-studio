"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Slot, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import { BODY, ChapterRow, HERO_TITLE, LABEL, SHELL, cx } from "./chrome.tsx"
import type { MorphGuideChapter } from "./content.ts"

export function MorphGuidePage() {
  const { content } = useTemplate()
  const chapters = slotList<MorphGuideChapter>(content, "guide.chapters")
  return (
    <>
      <section className="w-full bg-background text-foreground">
        <div className={cx(SHELL, "flex flex-col gap-6 pb-12 pt-36 md:pb-16 md:pt-40 xl:pb-20 xl:pt-[200px]")}>
          <Reveal variant="rise" as="p" delay={0.05} className={cx(LABEL, "text-foreground/70")}>
            <Slot id="guide.hero.label" />
          </Reveal>
          <Reveal variant="rise" as="h1" delay={0.12} className={HERO_TITLE}>
            <Slot id="guide.hero.title" />
          </Reveal>
          <Reveal variant="rise" as="p" delay={0.24} className={cx(BODY, "w-full text-foreground/90 md:w-[46%]")}>
            <Slot id="guide.hero.body" />
          </Reveal>
        </div>
      </section>
      <div className="w-full bg-background text-foreground">
        {chapters.map((chapter) => (
          <ChapterRow
            key={chapter.id}
            id={chapter.id}
            n={chapter.n}
            title={chapter.title}
            className="md:py-14 xl:py-16"
            contentClassName="gap-5"
          >
            {chapter.blocks.map((block, blockIndex) =>
              block.kind === "list" && block.items && block.items.length > 0 ? (
                <Stagger key={blockIndex} as="ul" className="flex flex-col gap-1" stagger={0.03}>
                  {block.items.map((item) => (
                    <StaggerItem key={item} as="li" variant="fade" className={cx(BODY, "text-foreground/90")}>
                      {item}
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : block.text ? (
                <Reveal key={blockIndex} variant="up" as="p" className={cx(BODY, "text-foreground/90")}>
                  {block.text}
                </Reveal>
              ) : null,
            )}
          </ChapterRow>
        ))}
      </div>
    </>
  )
}