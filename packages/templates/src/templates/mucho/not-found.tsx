"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"
import { Slot, TemplateLink } from "../../react.tsx"

export function MuchoNotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
      <Reveal variant="up" trigger="mount" className="space-y-5">
        <p className="font-heading text-7xl font-black tracking-tight text-primary sm:text-8xl">
          <Slot id="notFound.code" />
        </p>
        <h1 className="font-heading text-3xl font-black tracking-tight text-foreground sm:text-4xl">
          <Slot id="notFound.heading" />
        </h1>
        <p className="mx-auto max-w-md text-base text-muted-foreground">
          <Slot id="notFound.body" />
        </p>
        <div className="pt-3">
          <TemplateLink
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-xs font-bold tracking-[0.14em] uppercase text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Slot id="common.backHome" />
          </TemplateLink>
        </div>
      </Reveal>
    </section>
  )
}
