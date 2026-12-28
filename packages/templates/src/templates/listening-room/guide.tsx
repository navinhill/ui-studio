"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { ListeningRoomGuideStep } from "./content.ts"

export function ListeningRoomGuidePage() {
  const { content } = useTemplate()
  const steps = slotList<ListeningRoomGuideStep>(content, "guide.steps")

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="mb-8">
        <TemplateLink
          href="/"
          className="inline-flex h-10 items-center rounded-full border border-border bg-card px-5 text-xs font-semibold text-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          <Slot id="common.backToRoom" />
        </TemplateLink>
      </div>

      <Reveal variant="up" trigger="mount" className="space-y-4">
        <p className="font-mono text-xs font-medium tracking-[0.16em] uppercase text-muted-foreground">
          <Slot id="guide.eyebrow" />
        </p>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          <Slot id="guide.heading" />
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          <Slot id="guide.intro" />
        </p>
      </Reveal>

      <Stagger className="mt-10 space-y-4">
        {steps.map((step) => (
          <StaggerItem key={step.number}>
            <section className="flex flex-col gap-4 rounded-[var(--ui-radius-component,1.25rem)] border border-border bg-card p-6 sm:flex-row sm:gap-5 sm:p-7">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-sm font-semibold text-primary-foreground">
                {step.number}
              </div>
              <div className="min-w-0 flex-1 space-y-2.5">
                <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
                  {step.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.intro}</p>
                <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
                  {step.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            </section>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  )
}
