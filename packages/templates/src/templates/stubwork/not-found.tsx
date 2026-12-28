"use client"

import { Reveal } from "@navin_hill/ui-studio-motion/react"
import { Slot, TemplateLink } from "../../react.tsx"
import { StubStamp } from "./chrome.tsx"

export function StubworkNotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-[1360px] flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
      <Reveal variant="rise" trigger="mount" className="max-w-lg rounded-[var(--ui-radius-panel)] border border-border bg-card p-10 text-card-foreground">
        <div className="flex justify-center">
          <StubStamp word="Void" date="404" by="Nodd" tone="muted" />
        </div>
        <p className="mt-6 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
          <Slot id="notFound.job" />
        </p>
        <h1 className="mt-2 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          <Slot id="notFound.title" />
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          <Slot id="notFound.body" />
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <TemplateLink
            href="/"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-highlight hover:text-highlight-foreground"
          >
            <Slot id="notFound.cta" />
          </TemplateLink>
          <TemplateLink
            href="/work"
            className="rounded-full border border-border bg-secondary px-5 py-2.5 text-sm font-medium text-secondary-foreground hover:bg-card"
          >
            See all 8 projects
          </TemplateLink>
        </div>
      </Reveal>
    </section>
  )
}
