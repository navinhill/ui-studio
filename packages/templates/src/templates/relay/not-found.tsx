"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { useTemplate } from "../../react.tsx"
import { slotObject, slotString } from "../../slots.ts"
import { RelayButton } from "./chrome.tsx"
import type { RelayLink } from "./content.ts"

/** Standalone 404 from the archive: paper background, pale brand panel, no nav or footer. */
export function RelayNotFoundPage() {
  const { content } = useTemplate()
  const cta = slotObject<RelayLink>(content, "notFound.cta")
  return (
    <section
      data-relay-anchor="not-found"
      className="flex flex-1 justify-center bg-background px-5 py-12 text-foreground sm:px-7 sm:py-16 lg:px-10 lg:py-20"
    >
      <div className="flex h-fit w-full max-w-[760px] flex-col items-center gap-[22px] rounded-[var(--ui-radius-panel)] bg-secondary px-5 py-16 text-center text-secondary-foreground sm:px-10 sm:py-20">
        <Reveal
          variant="rise"
          as="h1"
          className="font-heading text-[72px] font-extrabold leading-[1.1] tracking-[-0.035em] sm:text-[112px]"
        >
          {slotString(content, "notFound.code")}
        </Reveal>
        <Reveal
          variant="rise"
          as="h2"
          delay={0.08}
          className="max-w-[680px] text-balance font-heading text-[28px] font-extrabold leading-[1.1] tracking-[-0.035em] sm:text-4xl lg:text-[44px]"
        >
          {slotString(content, "notFound.title")}
        </Reveal>
        <Reveal
          variant="rise"
          as="p"
          delay={0.16}
          className="text-base font-medium leading-[1.4] text-secondary-foreground/70 sm:text-lg"
        >
          {slotString(content, "notFound.body")}
        </Reveal>
        {cta ? (
          <Reveal variant="rise" delay={0.24}>
            <RelayButton link={cta} variant="ink" arrow={false} />
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}
