"use client"

import * as React from "react"
import { HoverLift, Reveal } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import type { DentaoPageId } from "./routes.ts"

export function DentaoNav({ activePage }: { activePage: DentaoPageId }) {
  const { content } = useTemplate()
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <TemplateLink href="/" className="flex items-center gap-2.5 text-foreground transition-colors hover:text-primary">
          <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            D
          </span>
          <span className="font-heading text-lg font-medium tracking-tight">
            <Slot id="common.brand" />
          </span>
        </TemplateLink>

        <nav aria-label="Primary" className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          {content.nav.map((item) => {
            const isActive =
              (item.href === "/" && activePage === "home") ||
              (item.href === "/about" && activePage === "about") ||
              (item.href === "/services" && (activePage === "services" || activePage === "service-detail")) ||
              (item.href === "/blog" && (activePage === "blog" || activePage === "post-detail")) ||
              (item.href === "/contact" && activePage === "contact")
            return (
              <TemplateLink
                key={item.href}
                href={item.href}
                className={
                  isActive
                    ? "font-medium text-foreground"
                    : "transition-colors hover:text-foreground"
                }
              >
                {item.label}
              </TemplateLink>
            )
          })}
        </nav>

        <TemplateLink
          href="/contact"
          className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Slot id="common.bookCta" />
        </TemplateLink>
      </div>
    </header>
  )
}

export function DentaoAppointmentBanner() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <Reveal variant="up">
        <div className="grid overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card shadow-sm lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
              <Slot id="cta.eyebrow" />
            </p>
            <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              <Slot id="cta.title" />
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              <Slot id="cta.body" />
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <HoverLift>
                <TemplateLink
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <Slot id="cta.primary" />
                </TemplateLink>
              </HoverLift>
              <TemplateLink
                href="tel:+15097012523"
                className="inline-flex items-center justify-center rounded-full border border-border bg-secondary px-6 py-3 text-sm font-medium text-secondary-foreground transition-colors hover:bg-background"
              >
                <Slot id="cta.secondary" />
              </TemplateLink>
            </div>
          </div>
          <div className="relative min-h-[260px] bg-secondary/40">
            <Media id="cta.image" className="size-full object-cover" />
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export function DentaoFooter() {
  const { content } = useTemplate()
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-heading text-xl font-medium text-foreground">
            <Slot id="common.brand" />
          </p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            <Slot id="common.address" />
          </p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            <Slot id="common.hours" />
          </p>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-muted-foreground">Navigation</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {content.nav.map((item) => (
              <li key={item.href}>
                <TemplateLink href={item.href} className="transition-colors hover:text-foreground">
                  {item.label}
                </TemplateLink>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-muted-foreground">Direct Desk</p>
          <div className="mt-3 space-y-2 text-sm text-muted-foreground">
            <p>
              <TemplateLink href="tel:+15097012523" className="transition-colors hover:text-foreground">
                <Slot id="common.phone" />
              </TemplateLink>
            </p>
            <p>
              <TemplateLink href="mailto:hello@dentao.com" className="transition-colors hover:text-foreground">
                <Slot id="common.email" />
              </TemplateLink>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border/80">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:px-8">
          <p>
            <Slot id="footer.note" />
          </p>
          <TemplateLink href="/contact" className="font-medium text-primary hover:underline">
            <Slot id="common.bookCta" />
          </TemplateLink>
        </div>
      </div>
    </footer>
  )
}
