"use client"

import { Reveal } from "@navin_hill/ui-studio-motion/react"
import { Slot, TemplateLink } from "../../react.tsx"

export function AmberNotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-[1400px] flex-col items-center justify-center px-6 py-24 text-center sm:px-10">
      <Reveal variant="rise" trigger="mount">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Frame Missing</p>
        <h1 className="mt-4 font-heading text-[clamp(5rem,18vw,13rem)] uppercase leading-[0.82] tracking-tight text-foreground">
          <Slot id="notFound.code" />
        </h1>
        <p className="mt-4 font-heading text-3xl uppercase tracking-tight text-foreground">
          <Slot id="notFound.title" />
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          <Slot id="notFound.body" />
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <TemplateLink
            href="/"
            className="rounded-sm bg-primary px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Slot id="notFound.cta" />
          </TemplateLink>
          <TemplateLink
            href="/projects"
            className="rounded-sm border border-border px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-secondary"
          >
            View Projects
          </TemplateLink>
        </div>
      </Reveal>
    </section>
  )
}
