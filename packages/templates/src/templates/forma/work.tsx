"use client"

import * as React from "react"
import { HoverLift, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { FormaWorkItem } from "./content.ts"
import { FormaProjectDiagram } from "./illustrations.tsx"

const CATEGORIES = ["All", "Mobile", "Web", "Design System"] as const
type WorkFilter = (typeof CATEGORIES)[number]

export function FormaWorkPage() {
  const { content } = useTemplate()
  const works = slotList<FormaWorkItem>(content, "work.items")
  const [filter, setFilter] = React.useState<WorkFilter>("All")
  const visibleWorks = filter === "All" ? works : works.filter((item) => item.category === filter)

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <Reveal variant="up" trigger="mount" duration={0.7}>
        <div className="mb-12 flex flex-col gap-6 border-b border-border pb-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              Archive ({works.length} case studies)
            </p>
            <h1 className="font-display text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
              <Slot id="work.title" />
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              <Slot id="work.subtitle" />
            </p>
          </div>

          <div role="tablist" aria-label="Filter case studies" className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((category) => {
              const selected = filter === category
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(category)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </div>
      </Reveal>

      <Stagger className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {visibleWorks.map((work) => (
          <StaggerItem key={work.slug}>
            <HoverLift y={-4}>
              <TemplateLink
                href={`/work/${work.slug}`}
                className="group flex h-full flex-col justify-between gap-5 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 transition-colors hover:border-foreground/30"
              >
                <div className="space-y-5">
                  <FormaProjectDiagram slug={work.slug} />

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                      <span>{work.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{work.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{work.duration}</span>
                    </div>
                    <span className="rounded-full bg-highlight px-2.5 py-0.5 font-mono text-[11px] font-medium text-highlight-foreground">
                      {work.metricValue}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-display text-2xl font-medium tracking-tight text-foreground">
                      {work.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">{work.summary}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-4 text-xs">
                  <span className="text-muted-foreground">{work.role}</span>
                  <span className="font-mono font-medium text-foreground">Read case study →</span>
                </div>
              </TemplateLink>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  )
}
