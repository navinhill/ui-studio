"use client"

import * as React from "react"
import { HoverLift, ImageCurtain, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import { AlbaCtaBand } from "./chrome.tsx"
import type { AlbaEssay, AlbaPrinciple, AlbaProject } from "./content.ts"

export function AlbaHomePage() {
  const { content } = useTemplate()
  const projects = slotList<AlbaProject>(content, "projects.items").slice(0, 4)
  const essays = slotList<AlbaEssay>(content, "journal.essays").slice(0, 3)
  const beliefs = slotList<AlbaPrinciple>(content, "studio.beliefs")

  return (
    <div className="flex flex-col">
      {/* 01 · Hero */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-24">
        <Reveal variant="rise" className="max-w-4xl">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
            <Slot id="home.hero.eyebrow" />
          </p>
          <h1 className="mt-4 font-heading text-5xl font-normal tracking-tight text-foreground sm:text-7xl lg:text-[5.25rem] lg:leading-[0.98]">
            <Slot id="home.hero.title" />
          </h1>
          <div className="mt-8 grid gap-6 border-t border-border pt-6 sm:grid-cols-[1.2fr_0.8fr] sm:items-end">
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              <Slot id="home.hero.lead" />
            </p>
            <div className="flex sm:justify-end">
              <HoverLift>
                <TemplateLink
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-xs font-medium tracking-[0.12em] uppercase text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <Slot id="home.hero.cta" />
                </TemplateLink>
              </HoverLift>
            </div>
          </div>
        </Reveal>

        <ImageCurtain className="mt-10 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <Media id="home.hero.image" priority className="aspect-[16/9] w-full object-cover" />
        </ImageCurtain>
      </section>

      {/* 02 · Who We Are */}
      <section className="border-y border-border bg-secondary/35">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal variant="up">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">
              (<Slot id="home.intro.eyebrow" />)
            </p>
            <h2 className="mt-4 font-heading text-3xl font-normal leading-snug tracking-tight text-foreground sm:text-4xl">
              <Slot id="home.intro.title" />
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">
              <Slot id="home.intro.body" />
            </p>
            <div className="mt-8">
              <TemplateLink
                href="/studio"
                className="inline-flex items-center gap-2 border-b border-foreground pb-1 text-xs font-medium tracking-[0.14em] uppercase text-foreground transition-colors hover:border-highlight hover:text-highlight"
              >
                <Slot id="home.intro.cta" /> →
              </TemplateLink>
            </div>
          </Reveal>

          <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
            <Media id="home.intro.image" className="aspect-[4/3] w-full object-cover" />
          </ImageCurtain>
        </div>
      </section>

      {/* 03 · Selected Projects */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <Reveal variant="up">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">
              (<Slot id="home.projects.eyebrow" />)
            </p>
            <h2 className="mt-3 font-heading text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
              <Slot id="home.projects.title" />
            </h2>
          </Reveal>
          <TemplateLink
            href="/projects"
            className="text-xs font-medium tracking-[0.14em] uppercase text-foreground hover:text-highlight"
          >
            <Slot id="home.projects.viewAll" /> →
          </TemplateLink>
        </div>

        <Stagger className="mt-10 grid gap-8 md:grid-cols-2">
          {projects.map((project) => (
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
                    <span className="font-mono text-[11px] uppercase text-muted-foreground">{project.type}</span>
                  </div>
                </TemplateLink>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* 04 · Approach Strip */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">(Our Approach)</p>
          <Stagger className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {beliefs.map((item) => (
              <StaggerItem key={item.number}>
                <div className="border-t border-border pt-5">
                  <p className="font-mono text-xs text-highlight">{item.number}</p>
                  <h3 className="mt-3 font-heading text-lg font-normal text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 05 · Journal Preview */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <Reveal variant="up">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">
              (<Slot id="home.journal.eyebrow" />)
            </p>
            <h2 className="mt-3 font-heading text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
              <Slot id="home.journal.title" />
            </h2>
          </Reveal>
          <TemplateLink
            href="/journal"
            className="text-xs font-medium tracking-[0.14em] uppercase text-foreground hover:text-highlight"
          >
            <Slot id="home.journal.viewAll" /> →
          </TemplateLink>
        </div>

        <Stagger className="mt-10 grid gap-8 md:grid-cols-3">
          {essays.map((essay) => (
            <StaggerItem key={essay.slug}>
              <HoverLift>
                <TemplateLink href={`/journal/${essay.slug}`} className="group flex h-full flex-col">
                  <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
                    <Media
                      media={essay.image}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4 flex flex-1 flex-col">
                    <p className="font-mono text-[11px] uppercase text-muted-foreground">
                      {essay.category} · {essay.published}
                    </p>
                    <h3 className="mt-2 font-heading text-xl font-normal text-foreground group-hover:text-highlight">
                      {essay.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{essay.excerpt}</p>
                  </div>
                </TemplateLink>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <AlbaCtaBand />
    </div>
  )
}
