"use client"

import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { CaseStack, TileField } from "../../harvested/index.ts"
import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { assetUrl, slotList } from "../../slots.ts"
import { StubStamp } from "./chrome.tsx"
import type { StubworkJob } from "./content.ts"

const SWATCHES = [
  { name: "Paper (background)", token: "--background", boxClass: "bg-background text-foreground border-border" },
  { name: "Card (surface)", token: "--card", boxClass: "bg-card text-card-foreground border-border" },
  { name: "Pill (secondary)", token: "--secondary", boxClass: "bg-secondary text-secondary-foreground border-border" },
  { name: "Ink (primary)", token: "--primary", boxClass: "bg-primary text-primary-foreground border-primary" },
  { name: "Vermilion (highlight)", token: "--highlight", boxClass: "bg-highlight text-highlight-foreground border-highlight" },
  { name: "Night (foreground)", token: "--foreground", boxClass: "bg-foreground text-background border-foreground" },
]

export function StubworkDesignSystemPage() {
  const { content, assetBase, onNavigate } = useTemplate()
  const jobs = slotList<StubworkJob>(content, "work.items")
  const sampleItems = jobs.slice(0, 3).map((job) => ({
    id: job.slug,
    title: job.title,
    subtitle: job.summary,
    meta: job.jobCode,
    imageSrc: assetUrl(assetBase, job.cover.src),
  }))

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 sm:py-20">
      <Reveal variant="rise" trigger="mount" className="border-b border-border pb-10">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Specimen</p>
        <h1 className="mt-2 font-heading text-5xl font-medium tracking-tight text-foreground sm:text-7xl">
          <Slot id="designSystem.title" />
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground">
          <Slot id="designSystem.subtitle" />
        </p>
      </Reveal>

      {/* Semantic Colour Tokens */}
      <section className="mt-14">
        <h2 className="font-heading text-3xl font-medium tracking-tight text-foreground">Colour styles</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SWATCHES.map((swatch) => (
            <div key={swatch.name} className={`rounded-[var(--ui-radius-card)] border p-6 ${swatch.boxClass}`}>
              <p className="font-heading text-xl font-medium">{swatch.name}</p>
              <p className="mt-1 font-mono text-xs opacity-75">var({swatch.token})</p>
            </div>
          ))}
        </div>
      </section>

      {/* Typography Scale */}
      <section className="mt-16 border-t border-border pt-14">
        <h2 className="font-heading text-3xl font-medium tracking-tight text-foreground">Text styles</h2>
        <div className="mt-6 divide-y divide-border border-y border-border">
          <div className="flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-baseline">
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Wordmark · Funnel Display</span>
            <span className="font-heading text-6xl font-medium tracking-tight text-foreground">nodd</span>
          </div>
          <div className="flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-baseline">
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Title · Funnel Display</span>
            <span className="font-heading text-4xl font-medium tracking-tight text-foreground">Brine, Harbour Baths</span>
          </div>
          <div className="flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-baseline">
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Body · Funnel Sans</span>
            <span className="max-w-xl text-base text-foreground">
              Name, wordmark, colour and type, and the few rules that keep them together on every surface.
            </span>
          </div>
          <div className="flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-baseline">
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Label · JetBrains Mono</span>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
              JOB 26-014 · SHIPPED 03.26 · NODD
            </span>
          </div>
        </div>
      </section>

      {/* Components */}
      <section className="mt-16 border-t border-border pt-14">
        <h2 className="font-heading text-3xl font-medium tracking-tight text-foreground">Components</h2>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-6 rounded-[var(--ui-radius-card)] border border-border bg-card p-6">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Buttons, Pills & Stamps</p>
            <div className="flex flex-wrap items-center gap-3">
              <TemplateLink href="/work" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
                See the work
              </TemplateLink>
              <TemplateLink href="/studio" className="rounded-full bg-highlight px-5 py-2.5 text-sm font-medium text-highlight-foreground">
                Start a project
              </TemplateLink>
              <TemplateLink href="/studio" className="rounded-full border border-border bg-secondary px-5 py-2.5 text-sm font-medium text-secondary-foreground">
                Meet the studio
              </TemplateLink>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <StubStamp word="Shipped" date="03.26" />
              <StubStamp word="Void" date="404" tone="muted" />
            </div>
            <TileField cols={8} rows={3} className="h-36">
              <span className="rounded-full border border-border bg-background/95 px-3 py-1 font-mono text-xs text-foreground">
                Interactive TileField
              </span>
            </TileField>
          </div>

          <div className="rounded-[var(--ui-radius-card)] border border-border bg-card p-6">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Interactive CaseStack</p>
            <CaseStack items={sampleItems} onSelect={(item) => onNavigate?.(`/work/${item.id}`)} />
          </div>
        </div>
      </section>
    </div>
  )
}
