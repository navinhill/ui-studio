"use client"

import * as React from "react"
import { HoverLift, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { StubworkJob } from "./content.ts"

export function StubworkWorkPage() {
  const { content } = useTemplate()
  const jobs = slotList<StubworkJob>(content, "work.items")
  const clients = slotList<string>(content, "work.clients")

  const tags = React.useMemo(
    () => ["All", ...Array.from(new Set(jobs.flatMap((j) => j.services)))],
    [jobs],
  )
  const [selected, setSelected] = React.useState("All")

  const visible = selected === "All" ? jobs : jobs.filter((j) => j.services.includes(selected))

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 sm:py-20">
      <Reveal variant="rise" trigger="mount" className="border-b border-border pb-10">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Job Board</p>
        <h1 className="mt-2 font-heading text-6xl font-medium leading-[0.94] tracking-tight text-foreground sm:text-8xl">
          <Slot id="work.header.title" />
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          <Slot id="work.header.subtitle" />
        </p>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter jobs by service">
          {tags.map((tag) => {
            const active = selected === tag
            return (
              <button
                key={tag}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(tag)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-secondary text-secondary-foreground hover:bg-card"
                }`}
              >
                {tag}
              </button>
            )
          })}
        </div>
      </Reveal>

      <Stagger key={selected} className="mt-10 grid gap-6 md:grid-cols-2">
        {visible.map((job) => (
          <StaggerItem key={job.slug}>
            <HoverLift y={-4}>
              <TemplateLink
                href={`/work/${job.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-card)] border border-border bg-card text-card-foreground transition-colors hover:border-foreground/40"
              >
                <div className="aspect-[16/10] overflow-hidden border-b border-border bg-secondary">
                  <Media
                    media={job.cover}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      <span>{job.jobCode}</span>
                      <span>Shipped {job.shipped}</span>
                    </div>
                    <h2 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground">
                      {job.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{job.summary}</p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {job.services.map((service) => (
                      <span
                        key={service}
                        className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              </TemplateLink>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>

      {/* Clients */}
      <section className="mt-20 border-t border-border pt-12">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Clients</p>
        <p className="mt-4 font-heading text-2xl font-normal leading-snug text-foreground sm:text-3xl">
          {clients.join(", ")}.
        </p>
      </section>
    </div>
  )
}
