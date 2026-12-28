"use client"

import * as React from "react"
import { HoverLift, ImageCurtain, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import { DentaoAppointmentBanner } from "./chrome.tsx"
import type { DentaoPost, DentaoService } from "./content.ts"

export function DentaoHomePage() {
  const { content } = useTemplate()
  const highlights = slotList<string>(content, "home.hero.highlights")
  const services = slotList<DentaoService>(content, "services.items")
  const posts = slotList<DentaoPost>(content, "blog.posts").slice(0, 3)

  return (
    <div className="flex flex-col">
      {/* 01 · Hero */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal variant="rise">
            <p className="inline-flex items-center gap-2 rounded-full bg-highlight/20 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-foreground">
              <span className="size-1.5 rounded-full bg-highlight" />
              <Slot id="home.hero.eyebrow" />
            </p>
            <h1 className="mt-5 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.04]">
              <Slot id="home.hero.title" />
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              <Slot id="home.hero.lead" />
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <HoverLift>
                <TemplateLink
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <Slot id="home.hero.primaryCta" />
                </TemplateLink>
              </HoverLift>
              <TemplateLink
                href="/services"
                className="inline-flex items-center justify-center rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                <Slot id="home.hero.secondaryCta" />
              </TemplateLink>
            </div>
          </Reveal>

          <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card shadow-sm">
            <Media id="home.hero.image" priority className="aspect-[4/3] w-full object-cover" />
          </ImageCurtain>
        </div>

        {/* Highlights strip */}
        <div className="border-t border-border bg-secondary/40">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-5 py-5 sm:px-8 md:grid-cols-4">
            {highlights.map((item, idx) => (
              <div key={item} className="flex items-center gap-2.5 text-xs font-medium text-foreground sm:text-sm">
                <span className="font-mono text-[11px] text-primary">0{idx + 1}/</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · Why Dentao Editorial Split */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <Reveal variant="up">
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
              <Slot id="home.story.eyebrow" />
            </p>
            <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              <Slot id="home.story.title" />
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              <Slot id="home.story.body" />
            </p>
            <div className="mt-7">
              <TemplateLink
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                Meet our doctors &amp; clinic tour →
              </TemplateLink>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
              <Media id="home.story.imagePrimary" className="aspect-[4/5] w-full object-cover" />
            </ImageCurtain>
            <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card sm:mt-8">
              <Media id="home.story.imageSecondary" className="aspect-[4/5] w-full object-cover" />
            </ImageCurtain>
          </div>
        </div>
      </section>

      {/* 03 · Services Grid */}
      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <Reveal variant="up">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
                <Slot id="home.services.eyebrow" />
              </p>
              <h2 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                <Slot id="home.services.title" />
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                <Slot id="home.services.lead" />
              </p>
            </Reveal>
            <TemplateLink
              href="/services"
              className="text-sm font-medium text-primary hover:underline"
            >
              <Slot id="home.services.viewAll" /> →
            </TemplateLink>
          </div>

          <Stagger className="mt-10 grid gap-6 md:grid-cols-2">
            {services.map((service) => (
              <StaggerItem key={service.slug}>
                <HoverLift>
                  <TemplateLink
                    href={`/services/${service.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card transition-colors hover:border-primary/50"
                  >
                    <div className="overflow-hidden bg-secondary/40">
                      <Media
                        media={service.image}
                        className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <span className="font-mono text-xs text-primary">{service.index} /</span>
                      <h3 className="mt-2 font-heading text-xl font-medium text-foreground">{service.title}</h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{service.summary}</p>
                      <span className="mt-4 inline-flex items-center text-xs font-medium text-primary">
                        View details →
                      </span>
                    </div>
                  </TemplateLink>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 04 · Patient Guides */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <Reveal variant="up">
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
              <Slot id="home.guides.eyebrow" />
            </p>
            <h2 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              <Slot id="home.guides.title" />
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              <Slot id="home.guides.lead" />
            </p>
          </Reveal>
          <TemplateLink href="/blog" className="text-sm font-medium text-primary hover:underline">
            <Slot id="home.guides.viewAll" /> →
          </TemplateLink>
        </div>

        <Stagger className="mt-10 grid gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <StaggerItem key={post.slug}>
              <HoverLift>
                <TemplateLink
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card transition-colors hover:border-primary/50"
                >
                  <div className="overflow-hidden bg-secondary/40">
                    <Media
                      media={post.image}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase text-muted-foreground">
                      <span className="text-primary">{post.category}</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="mt-2.5 font-heading text-lg font-medium leading-snug text-foreground group-hover:text-primary">
                      {post.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                  </div>
                </TemplateLink>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <DentaoAppointmentBanner />
    </div>
  )
}
