"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { Slot, useTemplate } from "../../react.tsx"
import { slotObject } from "../../slots.ts"
import { BODY, GlassAccent, HERO_TITLE, LABEL, MorphButton, cx } from "./chrome.tsx"
import type { MorphLink } from "./content.ts"

export function MorphNotFoundPage() {
  const { content } = useTemplate()
  const primary = slotObject<MorphLink>(content, "notFound.primary")
  const secondary = slotObject<MorphLink>(content, "notFound.secondary")
  return (
    <section className="relative w-full overflow-hidden bg-background text-foreground">
      <div className="relative mx-auto flex min-h-svh w-full max-w-[1200px] flex-col justify-end gap-6 overflow-hidden px-4 pb-5 pt-28 md:px-6 md:pb-6">
        <GlassAccent
          shapeSlot="notFound.shape"
          className="right-[-14%] top-[7%] aspect-square w-[72%] max-w-[560px] opacity-90 md:right-[2%] md:top-[7%] md:w-[50%]"
        />
        <Reveal variant="rise" as="p" className={cx(LABEL, "relative text-foreground/70")}>
          <Slot id="notFound.label" />
        </Reveal>
        <Reveal variant="rise" as="h1" delay={0.12} className={cx(HERO_TITLE, "relative")}>
          <Slot id="notFound.title" />
        </Reveal>
        <Reveal variant="rise" as="p" delay={0.24} className={cx(BODY, "relative w-full text-foreground/90 md:w-[46%]")}>
          <Slot id="notFound.body" />
        </Reveal>
        <Reveal variant="rise" delay={0.34} className="relative flex flex-wrap items-start gap-3">
          {primary ? <MorphButton link={primary} /> : null}
          {secondary ? <MorphButton link={secondary} /> : null}
        </Reveal>
      </div>
    </section>
  )
}