"use client"

import * as React from "react"
import { HoverLift, ImageCurtain, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import { AlbaCtaBand } from "./chrome.tsx"
import type { AlbaProject } from "./content.ts"

const TYPES = ["All", "Residential", "Hospitality", "Public", "Restoration"] as const

export function AlbaProjectsPage() {
  const { content } = useTemplate()
  const projects = slotList<AlbaProject>(content, "projects.items")
  const [filter, setFilter] = React.useState<(typeof TYPES)[number]>("All")

  const filtered = filter === "All" ? projects : projects.filter((p) => p.type === filter)
  const featured = filtered[0]

  return (
    <div className="flex flex-col">
      <section className="mx-auto w-full max-w-6xl px-5 pt-14 pb-10 sm:px-8 sm:pt-20">
        <Reveal variant="rise" className="max-w-3xl">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">
            (<Slot id="projects.hero.eyebrow" />)
          </p>
          <h1 className="mt-3 font-heading text-4xl font-normal tracking-tight text-foreground sm:text-6xl">
            <Slot id="projects.hero.title" />
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            <Slot id="projects.hero.lead" />
          </p>
        </Reveal>

        <div className="mt-8 flex flex-wrap gap-2">
          {TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilter(type)}
              className={
                filter === type
                  ? "rounded-full bg-primary px-4 py-1.5 text-xs font-medium tracking-wide text-primary-foreground"
                  : "rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {type}
            </button>
          ))}
        </div>
      </section>

      {featured ? (
        <section className="mx-auto w-full max-w-6xl px-5 pb-14 sm:px-8">
          <Reveal variant="up">
            <TemplateLink
              href={`/projects/${featured.slug}`}
              className="group grid overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card lg:grid-cols-[1.2fr_0.8fr]"
            >
              <div className="overflow-hidden">
                <Media
                  media={featured.cover}
                  priority
                  className="aspect-[16/10] size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col justify-between p-8 sm:p-10">
                <div>
                  <p className="font-mono text-[11px] uppercase text-highlight">(Featured project)</p>
                  <p className="mt-4 font-mono text-xs text-muted-foreground">
                    {featured.location} · {featured.year}
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-normal text-foreground group-hover:text-highlight">
                    {featured.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{featured.tagline}</p>
                </div>
                <span className="mt-8 inline-flex text-xs font-medium tracking-[0.14em] uppercase text-foreground">
                  View project →
                </span>
              </div>
            </TemplateLink>
          </Reveal>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
        <Stagger className="grid gap-8 md:grid-cols-2">
          {filtered.slice(1).map((project) => (
            <StaggerItem key={project.slug}>
              <HoverLift>
                <TemplateLink href={`/projects/${project.slug}`} className="group block">
                  <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
                    <Media
                      media={project.cover}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase text-muted-foreground">
                        {project.location} · {project.year}
                      </p>
                      <h3 className="mt-1 font-heading text-2xl font-normal text-foreground group-hover:text-highlight">
                        {project.title}
                      </h3>
                    </div>
                    <span className="font-mono text-[11px] uppercase text-muted-foreground">{project.area}</span>
                  </div>
                </TemplateLink>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Archive Index Table */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">(Archive)</p>
          <h2 className="mt-2 font-heading text-2xl font-normal text-foreground">Project index</h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            {projects.map((project) => (
              <TemplateLink
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="grid grid-cols-[44px_1fr_auto] items-center gap-4 py-4 text-sm transition-colors hover:bg-secondary/40 sm:grid-cols-[56px_1.2fr_1fr_110px_70px_90px] sm:px-3"
              >
                <span className="font-mono text-xs text-muted-foreground">{project.index}</span>
                <span className="font-heading text-base text-foreground">{project.title}</span>
                <span className="hidden text-muted-foreground sm:inline">{project.location}</span>
                <span className="hidden font-mono text-xs text-muted-foreground sm:inline">{project.type}</span>
                <span className="hidden font-mono text-xs text-muted-foreground sm:inline">{project.year}</span>
                <span className="font-mono text-xs text-right text-muted-foreground">{project.area}</span>
              </TemplateLink>
            ))}
          </div>
        </div>
      </section>

      <AlbaCtaBand />
    </div>
  )
}

export function AlbaProjectDetailPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const projects = slotList<AlbaProject>(content, "projects.items")
  const index = Math.max(0, projects.findIndex((p) => p.slug === slug))
  const project = projects[index] ?? projects[0]
  if (!project) return null
  const nextProject = projects[(index + 1) % projects.length]

  return (
    <div className="flex flex-col">
      <section className="mx-auto w-full max-w-6xl px-5 pt-12 pb-10 sm:px-8 sm:pt-16">
        <TemplateLink href="/projects" className="font-mono text-xs uppercase text-muted-foreground hover:text-foreground">
          ← All projects
        </TemplateLink>

        <Reveal variant="rise" className="mt-6">
          <h1 className="font-heading text-4xl font-normal tracking-tight text-foreground sm:text-6xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{project.tagline}</p>
        </Reveal>

        {/* Project specs bar */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-y border-border py-5 text-xs sm:grid-cols-5">
          <div>
            <p className="font-mono uppercase text-muted-foreground">Location</p>
            <p className="mt-1 font-medium text-foreground">{project.location}</p>
          </div>
          <div>
            <p className="font-mono uppercase text-muted-foreground">Year</p>
            <p className="mt-1 font-medium text-foreground">{project.year}</p>
          </div>
          <div>
            <p className="font-mono uppercase text-muted-foreground">Type</p>
            <p className="mt-1 font-medium text-foreground">{project.type}</p>
          </div>
          <div>
            <p className="font-mono uppercase text-muted-foreground">Area</p>
            <p className="mt-1 font-medium text-foreground">{project.area}</p>
          </div>
          <div>
            <p className="font-mono uppercase text-muted-foreground">Status</p>
            <p className="mt-1 font-medium text-foreground">{project.status}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
        <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <Media media={project.cover} priority className="aspect-[16/9] w-full object-cover" />
        </ImageCurtain>

        <div className="mt-14 grid gap-10 md:grid-cols-2">
          <div>
            <p className="font-mono text-[11px] uppercase text-highlight">(The brief)</p>
            <p className="mt-3 text-base leading-relaxed text-foreground">{project.brief}</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase text-highlight">(The approach)</p>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{project.approach}</p>
          </div>
        </div>

        <ImageCurtain className="mt-12 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <Media media={project.secondaryImage} className="aspect-[16/10] w-full object-cover" />
        </ImageCurtain>

        {/* Client quote */}
        <blockquote className="my-14 rounded-[var(--ui-radius-panel)] border border-border bg-secondary/40 p-8 sm:p-12">
          <p className="font-mono text-[11px] uppercase text-highlight">(In their words)</p>
          <p className="mt-4 font-heading text-2xl font-normal leading-snug text-foreground sm:text-3xl">
            &ldquo;{project.quote}&rdquo;
          </p>
          <footer className="mt-4 font-mono text-xs text-muted-foreground">{project.quoteAuthor}</footer>
        </blockquote>

        {/* Materials & Team */}
        <div className="grid gap-8 border-t border-border pt-10 md:grid-cols-2">
          <div>
            <p className="font-mono text-[11px] uppercase text-highlight">(Materials)</p>
            <ul className="mt-4 space-y-2 text-sm text-foreground">
              {project.materials.map((material) => (
                <li key={material} className="border-b border-border/70 pb-2">
                  {material}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase text-highlight">(Team)</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {project.team.map((member) => (
                <li key={member} className="border-b border-border/70 pb-2">
                  {member}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {nextProject && nextProject.slug !== project.slug ? (
          <div className="mt-14 border-t border-border pt-10">
            <p className="font-mono text-[11px] uppercase text-muted-foreground">Next project</p>
            <TemplateLink
              href={`/projects/${nextProject.slug}`}
              className="mt-2 inline-flex items-baseline gap-4 font-heading text-3xl font-normal text-foreground hover:text-highlight"
            >
              <span>{nextProject.title}</span>
              <span className="font-mono text-xs text-muted-foreground">{nextProject.location} →</span>
            </TemplateLink>
          </div>
        ) : null}
      </section>

      <AlbaCtaBand />
    </div>
  )
}
