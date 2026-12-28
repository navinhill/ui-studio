"use client"

import * as React from "react"
import { HoverLift, ImageCurtain, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { AmberProject } from "./content.ts"

export function AmberProjectsPage() {
  const { content } = useTemplate()
  const projects = slotList<AmberProject>(content, "projects.items")
  const categories = React.useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects],
  )
  const [selected, setSelected] = React.useState("All")

  const visible = selected === "All" ? projects : projects.filter((p) => p.category === selected)

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-16 sm:px-10 sm:py-24">
      <Reveal variant="rise" trigger="mount" className="border-b border-border pb-10">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
          Archive · {projects.length} Commissions
        </p>
        <h1 className="mt-3 font-heading text-6xl uppercase leading-[0.9] tracking-tight text-foreground sm:text-8xl">
          <Slot id="projects.header.title" />
        </h1>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">
          <Slot id="projects.header.subtitle" />
        </p>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by category">
          {categories.map((cat) => {
            const active = selected === cat
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(cat)}
                className={`rounded-sm px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      </Reveal>

      <Stagger key={selected} className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((project) => (
          <StaggerItem key={project.slug}>
            <HoverLift y={-5}>
              <TemplateLink href={`/projects/${project.slug}`} className="group block">
                <div className="overflow-hidden rounded-[var(--ui-radius-card)] border border-border bg-card">
                  <ImageCurtain direction="up" className="aspect-[16/10] w-full overflow-hidden">
                    <Media
                      media={project.cover}
                      className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </ImageCurtain>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    <span>{project.category}</span>
                    <span>{project.year}</span>
                  </div>
                  <h2 className="mt-1 font-heading text-3xl uppercase tracking-tight text-foreground transition-colors group-hover:text-muted-foreground">
                    {project.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{project.summary}</p>
                </div>
              </TemplateLink>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  )
}
