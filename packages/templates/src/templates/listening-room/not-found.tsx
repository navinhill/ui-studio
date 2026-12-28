"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"
import { Slot, TemplateLink } from "../../react.tsx"

export function ListeningRoomNotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
      <Reveal variant="up" trigger="mount" className="space-y-4">
        <p className="font-mono text-xs font-medium tracking-[0.2em] uppercase text-highlight">
          <Slot id="notFound.eyebrow" />
        </p>
        <h1 className="font-heading text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
          <Slot id="notFound.heading" />
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          <Slot id="notFound.body" />
        </p>
        <div className="pt-3">
          <TemplateLink
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-7 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Slot id="notFound.cta" />
          </TemplateLink>
        </div>
      </Reveal>
    </section>
  )
}
