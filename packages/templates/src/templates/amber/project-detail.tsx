"use client"

import { HoverLift, ImageCurtain, Parallax, Reveal } from "@navin_hill/ui-studio-motion/react"

import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { AmberProject } from "./content.ts"

export function AmberProjectDetailPage({ project }: { project: AmberProject }) {
  const { content } = useTemplate()
  const all = slotList<AmberProject>(content, "projects.items")
  const more = all.filter((p) => p.slug !== project.slug).slice(0, 3)

  return (
    <div>
      {/* Header & Hero Still */}
      <section className="mx-auto max-w-[1400px] px-6 pb-16 pt-12 sm:px-10 sm:pt-16">
        <Reveal variant="rise" trigger="mount">
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
            <TemplateLink href="/projects" className="hover:text-foreground">
              ← Back to Projects
            </TemplateLink>
            <div className="flex items-center gap-4">
              {project.watchLinks.map((link) => (
                <TemplateLink
                  key={link.label}
                  href={link.href}
                  className="text-foreground underline underline-offset-4 hover:opacity-70"
                >
                  {link.label} ↗
                </TemplateLink>
              ))}
            </div>
          </div>

          <h1 className="mt-6 font-heading text-[clamp(3.2rem,9vw,7.5rem)] uppercase leading-[0.88] tracking-tight text-foreground">
            {project.title}
          </h1>

          <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-border py-5 sm:grid-cols-4">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Category</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{project.category}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Client</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{project.client}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Year</dt>
              <dd className="mt-1 font-mono text-sm text-foreground">{project.year}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Format</dt>
              <dd className="mt-1 font-mono text-sm text-foreground">{project.runtime}</dd>
            </div>
          </dl>
        </Reveal>

        <div className="mt-10 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <ImageCurtain direction="up" className="aspect-[16/9] w-full overflow-hidden">
            <Parallax speed={0.12} className="size-full scale-105">
              <Media media={project.cover} priority className="size-full object-cover" />
            </Parallax>
          </ImageCurtain>
        </div>
      </section>

      {/* Overview & Credits */}
      <section className="border-t border-border">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-20 sm:px-10 md:grid-cols-12">
          <Reveal variant="up" className="md:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Overview</p>
            <p className="mt-4 text-2xl font-normal leading-snug text-foreground sm:text-3xl">{project.summary}</p>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">{project.overview}</p>
          </Reveal>

          <Reveal variant="up" delay={0.08} className="md:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Credits</p>
            <dl className="mt-4 divide-y divide-border border-y border-border">
              {project.credits.map((credit) => (
                <div key={`${credit.role}-${credit.name}`} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <dt className="text-muted-foreground">{credit.role}</dt>
                  <dd className="font-medium text-foreground">{credit.name}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Secondary Still when present */}
      {project.secondaryStill ? (
        <section className="mx-auto max-w-[1400px] px-6 pb-20 sm:px-10">
          <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
            <ImageCurtain direction="up" className="aspect-[16/9] w-full overflow-hidden">
              <Media media={project.secondaryStill} className="size-full object-cover" />
            </ImageCurtain>
          </div>
        </section>
      ) : null}

      {/* More Projects */}
      <section className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-[1400px] px-6 py-20 sm:px-10">
          <div className="flex items-end justify-between border-b border-border pb-6">
            <h2 className="font-heading text-4xl uppercase tracking-tight text-foreground sm:text-5xl">
              More Projects
            </h2>
            <TemplateLink
              href="/projects"
              className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground"
            >
              View All →
            </TemplateLink>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {more.map((item) => (
              <HoverLift key={item.slug} y={-5}>
                <TemplateLink href={`/projects/${item.slug}`} className="group block">
                  <div className="overflow-hidden rounded-[var(--ui-radius-card)] border border-border bg-card">
                    <Media
                      media={item.cover}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <h3 className="font-heading text-2xl uppercase tracking-tight text-foreground">{item.title}</h3>
                    <span className="font-mono text-xs text-muted-foreground">{item.year}</span>
                  </div>
                </TemplateLink>
              </HoverLift>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
