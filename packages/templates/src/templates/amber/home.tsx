"use client"

import { HoverLift, ImageCurtain, Parallax, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { AmberProject } from "./content.ts"

export function AmberHomePage() {
  const { content } = useTemplate()
  const projects = slotList<AmberProject>(content, "projects.items")
  const featured = projects.slice(0, 6)
  const services = slotList<string>(content, "home.services.items")

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-[1400px] px-6 pb-16 pt-12 sm:px-10 sm:pt-16">
        <Reveal variant="rise" trigger="mount" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
            <Slot id="home.hero.eyebrow" />
            <Slot id="home.hero.location" />
          </div>
          <h1 className="font-heading text-[clamp(4rem,13vw,11rem)] font-medium uppercase leading-[0.86] tracking-[-0.02em] text-foreground">
            <Slot id="home.hero.title" />
          </h1>
        </Reveal>

        <div className="mt-10 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <ImageCurtain direction="up" className="aspect-[16/9] w-full overflow-hidden">
            <Parallax speed={0.14} className="size-full scale-105">
              <Media
                id="home.hero.reel"
                priority
                className="size-full object-cover"
              />
            </Parallax>
          </ImageCurtain>
        </div>
      </section>

      {/* Studio Manifesto */}
      <section className="border-t border-border">
        <div className="mx-auto grid max-w-[1400px] gap-8 px-6 py-20 sm:px-10 md:grid-cols-12 md:py-28">
          <div className="md:col-span-4">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
              01 / Studio
            </p>
          </div>
          <Reveal variant="up" className="md:col-span-8">
            <p className="text-2xl font-normal leading-[1.4] tracking-tight text-foreground sm:text-3xl md:text-4xl">
              <Slot id="home.manifesto.text" />
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <TemplateLink
                href="/projects"
                className="inline-flex items-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90"
              >
                Explore Filmography
              </TemplateLink>
              <TemplateLink
                href="/about"
                className="inline-flex items-center gap-2 rounded-sm border border-border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-foreground transition-colors hover:bg-secondary"
              >
                About Amber
              </TemplateLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Selected Films */}
      <section className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-[1400px] px-6 py-20 sm:px-10 sm:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">02 / Filmography</p>
              <h2 className="mt-2 font-heading text-4xl uppercase tracking-tight text-foreground sm:text-6xl">
                <Slot id="home.featured.heading" />
              </h2>
            </div>
            <TemplateLink
              href="/projects"
              className="font-mono text-xs uppercase tracking-[0.16em] text-foreground underline underline-offset-8 transition-opacity hover:opacity-70"
            >
              <Slot id="home.featured.cta" /> ({projects.length})
            </TemplateLink>
          </div>

          <Stagger className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2">
            {featured.map((project, index) => (
              <StaggerItem key={project.slug}>
                <HoverLift y={-6}>
                  <TemplateLink href={`/projects/${project.slug}`} className="group block">
                    <div className="overflow-hidden rounded-[var(--ui-radius-card)] border border-border bg-card">
                      <ImageCurtain direction="up" className="aspect-[16/10] w-full overflow-hidden">
                        <Media
                          media={project.cover}
                          className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      </ImageCurtain>
                    </div>
                    <div className="mt-4 flex items-baseline justify-between gap-4">
                      <div>
                        <h3 className="font-heading text-3xl uppercase tracking-tight text-foreground transition-colors group-hover:text-muted-foreground">
                          {project.title}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">{project.client}</p>
                      </div>
                      <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                        <span>{project.category}</span>
                        <span className="text-border">·</span>
                        <span>{project.year}</span>
                        <span className="text-border">·</span>
                        <span className="tabular-nums">0{index + 1}</span>
                      </div>
                    </div>
                  </TemplateLink>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Services */}
      <section className="border-t border-border">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-20 sm:px-10 md:grid-cols-12 md:py-28">
          <div className="md:col-span-4">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">03 / Capabilities</p>
            <h2 className="mt-2 font-heading text-4xl uppercase tracking-tight text-foreground sm:text-5xl">
              <Slot id="home.services.heading" />
            </h2>
          </div>
          <div className="md:col-span-8">
            <ul className="divide-y divide-border border-y border-border">
              {services.map((service, i) => (
                <li key={service} className="flex items-center justify-between py-4 text-lg sm:text-xl">
                  <span className="text-foreground">{service}</span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border bg-foreground text-background">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-8 px-6 py-20 sm:px-10 md:flex-row md:items-end md:py-28">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-background/60">
              Bookings & Commissions
            </p>
            <h2 className="mt-3 max-w-2xl font-heading text-5xl uppercase leading-[0.92] tracking-tight sm:text-7xl">
              <Slot id="home.cta.heading" />
            </h2>
          </div>
          <TemplateLink
            href="/contact"
            className="inline-flex items-center gap-2 rounded-sm bg-highlight px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-highlight-foreground transition-opacity hover:opacity-90"
          >
            <Slot id="home.cta.cta" />
          </TemplateLink>
        </div>
      </section>
    </div>
  )
}
