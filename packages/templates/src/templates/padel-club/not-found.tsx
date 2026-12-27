"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { Media, useTemplate } from "../../react.tsx"
import { slotMedia, slotObject, slotString } from "../../slots.ts"
import { PadelButton } from "./chrome.tsx"
import type { PadelLink } from "./content.ts"

export function PadelNotFoundPage() {
  const { content } = useTemplate()
  const primary = slotObject<PadelLink>(content, "notFound.primary")
  const secondary = slotObject<PadelLink>(content, "notFound.secondary")
  const image = slotMedia(content, "notFound.image")
  return (
    <section className="relative flex min-h-[560px] items-center overflow-hidden bg-primary text-primary-foreground">
      <Media id="common.texture" decorative className="absolute inset-0 size-full object-cover opacity-90" />
      <div aria-hidden className="absolute inset-0 bg-primary/55" />
      {image ? <Media media={image} decorative className="absolute inset-y-0 right-0 hidden h-full w-1/3 object-cover opacity-70 lg:block" /> : null}
      <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-primary via-primary/70 to-transparent lg:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-3 inset-y-3 z-10 hidden border-x-[6px] border-primary-foreground/80 lg:block" />
      <div className="relative mx-auto flex w-full max-w-[1200px] flex-col items-center px-5 py-20 text-center lg:px-8 lg:py-28">
        <Reveal variant="rise">
          <h1 aria-label="404 — out of bounds" className="font-heading uppercase leading-[0.82] tracking-tight">
            <span aria-hidden className="block text-[clamp(5rem,13vw,9rem)]">
              {slotString(content, "notFound.code", "404")}
            </span>
            <span aria-hidden className="block text-[clamp(2.5rem,5.6vw,4.25rem)] text-highlight">
              {slotString(content, "notFound.titleAccent")}
            </span>
            <span aria-hidden className="mt-1 block text-[clamp(1.75rem,3.2vw,2.75rem)]">
              {slotString(content, "notFound.titleTop")}
            </span>
          </h1>
        </Reveal>
        <Reveal variant="rise" as="p" delay={0.2} className="mt-6 max-w-md text-base leading-relaxed text-primary-foreground/80 sm:text-lg">
          {slotString(content, "notFound.body")}
        </Reveal>
        <Reveal variant="rise" delay={0.3} className="mt-8 flex flex-wrap justify-center gap-3">
          {primary ? <PadelButton link={primary} variant="primary" size="lg" /> : null}
          {secondary ? <PadelButton link={secondary} variant="cream" size="lg" /> : null}
        </Reveal>
      </div>
    </section>
  )
}