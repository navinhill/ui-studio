"use client"

import * as React from "react"
import { HoverLift, ImageCurtain, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import { DentaoAppointmentBanner } from "./chrome.tsx"
import type { DentaoService } from "./content.ts"

export function DentaoServicesPage() {
  const { content } = useTemplate()
  const services = slotList<DentaoService>(content, "services.items")

  return (
    <div className="flex flex-col">
      <section className="mx-auto w-full max-w-6xl px-5 pt-14 pb-10 sm:px-8 sm:pt-20">
        <Reveal variant="rise" className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
            <Slot id="services.hero.eyebrow" />
          </p>
          <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
            <Slot id="services.hero.title" />
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            <Slot id="services.hero.lead" />
          </p>
        </Reveal>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pb-12 sm:px-8">
        <Stagger className="grid gap-8 md:grid-cols-2">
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
                  <div className="flex flex-1 flex-col p-7">
                    <span className="font-mono text-xs text-primary">{service.index} / TREATMENT</span>
                    <h2 className="mt-2 font-heading text-2xl font-medium text-foreground">{service.title}</h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{service.summary}</p>
                    <span className="mt-6 inline-flex items-center text-sm font-medium text-primary">
                      View Details →
                    </span>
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

export function DentaoServiceDetailPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const services = slotList<DentaoService>(content, "services.items")
  const service = services.find((item) => item.slug === slug) ?? services[0]
  if (!service) return null
  const others = services.filter((item) => item.slug !== service.slug)

  return (
    <div className="flex flex-col">
      <section className="border-b border-border bg-secondary/30">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <TemplateLink href="/services" className="font-mono text-xs text-primary hover:underline">
            ← All Services
          </TemplateLink>
          <Reveal variant="rise" className="mt-4 max-w-3xl">
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-muted-foreground">
              {service.index} · Dentao Care
            </p>
            <h1 className="mt-2 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
              {service.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{service.summary}</p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[220px_1fr]">
        {/* Sticky section outline */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-2 border-l border-border pl-4 font-mono text-xs text-muted-foreground">
            <p className="mb-3 text-[10px] tracking-[0.2em] uppercase text-foreground">On this page</p>
            <p>01 · Overview</p>
            <p>02 · What&apos;s included</p>
            <p>03 · How your visit works</p>
            <p>04 · Who it&apos;s for</p>
          </div>
        </aside>

        <div className="space-y-14">
          <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
            <Media media={service.image} priority className="aspect-[16/9] w-full object-cover" />
          </ImageCurtain>

          <div>
            <p className="font-mono text-xs text-primary">01 / OVERVIEW</p>
            <h2 className="mt-2 font-heading text-2xl font-medium text-foreground sm:text-3xl">{service.tagline}</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">{service.overview}</p>
          </div>

          <div>
            <p className="font-mono text-xs text-primary">02 / WHAT&apos;S INCLUDED</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {service.included.map((item) => (
                <div key={item.title} className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
                  <h3 className="font-heading text-base font-medium text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid items-center gap-8 md:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="font-mono text-xs text-primary">03 / HOW YOUR VISIT WORKS</p>
              <ol className="mt-5 space-y-4">
                {service.visitSteps.map((step, i) => (
                  <li key={step} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                    <span className="font-mono text-xs font-medium text-primary">0{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
              <Media media={service.detailImage} className="aspect-[4/3] w-full object-cover" />
            </ImageCurtain>
          </div>

          <div>
            <p className="font-mono text-xs text-primary">04 / WHO IT&apos;S FOR</p>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
              {service.whoItsFor.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-highlight" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Other services */}
          <div className="border-t border-border pt-10">
            <p className="font-mono text-xs uppercase text-muted-foreground">Other Treatments</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {others.map((other) => (
                <TemplateLink
                  key={other.slug}
                  href={`/services/${other.slug}`}
                  className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 transition-colors hover:border-primary/50"
                >
                  <p className="font-mono text-[11px] text-primary">{other.index}</p>
                  <p className="mt-1 font-heading text-base font-medium text-foreground">{other.title}</p>
                </TemplateLink>
              ))}
            </div>
          </div>
        </div>
      </section>

      <DentaoAppointmentBanner />
    </div>
  )
}
