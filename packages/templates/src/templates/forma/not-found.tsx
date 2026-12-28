"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { Slot, TemplateLink } from "../../react.tsx"

export function FormaNotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[68vh] max-w-3xl items-center px-4 py-16 sm:px-6">
      <Reveal variant="up" trigger="mount" duration={0.65} className="space-y-6">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
          <Slot id="notFound.code" fallback="404" />
        </p>
        <h1 className="font-display text-4xl font-medium tracking-tight text-foreground sm:text-6xl">
          <Slot id="notFound.title" fallback="This page wandered off." />
        </h1>
        <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
          <Slot
            id="notFound.body"
            fallback="The page you are looking for does not exist, or it moved while nobody was looking."
          />
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <TemplateLink
            href="/"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Slot id="notFound.primaryCta" fallback="Back home" />
          </TemplateLink>
          <TemplateLink
            href="/work"
            className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Slot id="notFound.secondaryCta" fallback="View work" />
          </TemplateLink>
        </div>
      </Reveal>
    </div>
  )
}
