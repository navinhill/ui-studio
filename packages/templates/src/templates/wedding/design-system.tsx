"use client"

import { Reveal } from "@navin_hill/ui-studio-motion/react"
import { Slot, TemplateLink } from "../../react.tsx"

const TOKEN_SWATCHES = [
  { label: "Background", cls: "bg-background text-foreground" },
  { label: "Card", cls: "bg-card text-card-foreground" },
  { label: "Secondary", cls: "bg-secondary text-secondary-foreground" },
  { label: "Primary", cls: "bg-primary text-primary-foreground" },
  { label: "Highlight", cls: "bg-highlight text-highlight-foreground" },
  { label: "Foreground", cls: "bg-foreground text-background" },
]

export function WeddingDesignSystemPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
      <Reveal variant="up">
        <TemplateLink href="/" className="font-mono text-xs tracking-wider uppercase text-muted-foreground hover:text-foreground">
          ← Back to home
        </TemplateLink>
        <p className="mt-6 text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
          <Slot id="designSystem.eyebrow" />
        </p>
        <h1 className="mt-2 font-heading text-5xl font-normal tracking-tight sm:text-6xl">
          <Slot id="designSystem.heading" />
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground">
          <Slot id="designSystem.body" />
        </p>
      </Reveal>

      <section className="mt-14 space-y-4">
        <h2 className="font-mono text-xs tracking-[0.2em] uppercase text-muted-foreground">01 · Semantic Palette</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {TOKEN_SWATCHES.map((s) => (
            <div key={s.label} className={`flex h-28 items-end rounded-[var(--ui-radius-control)] border border-border p-3 text-xs font-medium ${s.cls}`}>
              {s.label}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 space-y-6 rounded-[var(--ui-radius-panel)] border border-border bg-card p-8">
        <h2 className="font-mono text-xs tracking-[0.2em] uppercase text-muted-foreground">02 · Typography</h2>
        <div className="space-y-4">
          <p className="font-heading text-6xl font-normal">Olivia &amp; James</p>
          <p className="font-heading text-3xl font-normal">Order of the day</p>
          <p className="font-heading text-2xl italic text-muted-foreground">“It started over coffee in Brooklyn, 2021.”</p>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            Join us beside the lake for a relaxed weekend of ceremony, dinner, and dancing.
          </p>
        </div>
      </section>
    </div>
  )
}
