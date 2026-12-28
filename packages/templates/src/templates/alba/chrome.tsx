"use client"

import * as React from "react"
import { HoverLift, Reveal } from "@navin_hill/ui-studio-motion/react"

import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import type { AlbaPageId } from "./routes.ts"

export function AlbaNav({ activePage }: { activePage: AlbaPageId }) {
  const { content } = useTemplate()
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <TemplateLink
          href="/"
          className="font-heading text-base font-medium tracking-[0.24em] uppercase text-foreground transition-colors hover:text-highlight"
        >
          <Slot id="common.brand" />
        </TemplateLink>

        <nav aria-label="Primary" className="hidden items-center gap-7 text-xs font-medium tracking-[0.14em] uppercase text-muted-foreground md:flex">
          {content.nav.map((item) => {
            const isActive =
              (item.href === "/projects" && (activePage === "projects" || activePage === "project-detail")) ||
              (item.href === "/journal" && (activePage === "journal" || activePage === "journal-detail")) ||
              (item.href === "/studio" && activePage === "studio") ||
              (item.href === "/contact" && activePage === "contact")
            return (
              <TemplateLink
                key={item.href}
                href={item.href}
                className={isActive ? "text-foreground" : "transition-colors hover:text-foreground"}
              >
                {item.label}
              </TemplateLink>
            )
          })}
        </nav>

        <TemplateLink
          href="/contact"
          className="inline-flex items-center justify-center rounded-full border border-border bg-primary px-4 py-1.5 text-xs font-medium tracking-wide text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Slot id="common.contactCta" />
        </TemplateLink>
      </div>
    </header>
  )
}

export function AlbaCtaBand() {
  return (
    <section className="border-t border-border bg-secondary/45">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 py-16 sm:px-8 sm:py-24 lg:flex-row lg:items-end">
        <Reveal variant="up" className="max-w-2xl">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">
            (<Slot id="cta.eyebrow" />)
          </p>
          <h2 className="mt-3 font-heading text-3xl font-normal tracking-tight text-foreground sm:text-5xl">
            <Slot id="cta.title" />
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            <Slot id="cta.body" />
          </p>
        </Reveal>

        <HoverLift>
          <TemplateLink
            href="/contact"
            className="inline-flex items-center justify-center rounded-full bg-primary px-7 py-3.5 text-xs font-medium tracking-[0.12em] uppercase text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Slot id="cta.button" />
          </TemplateLink>
        </HoverLift>
      </div>
    </section>
  )
}

export function AlbaFooter() {
  const { content } = useTemplate()
  return (
    <footer className="border-t border-border bg-foreground text-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="font-heading text-2xl font-normal tracking-[0.2em] uppercase">
            <Slot id="common.brandFull" />
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-background/75">
            <Slot id="footer.summary" />
          </p>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-background/60">Studio</p>
          <ul className="mt-4 space-y-2.5 text-sm text-background/80">
            {content.nav.map((item) => (
              <li key={item.href}>
                <TemplateLink href={item.href} className="transition-colors hover:text-background">
                  {item.label}
                </TemplateLink>
              </li>
            ))}
            <li>
              <TemplateLink href="/privacy" className="transition-colors hover:text-background">
                Privacy &amp; cookies
              </TemplateLink>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-background/60">Lisbon · Palma</p>
          <div className="mt-4 space-y-2 text-sm text-background/80">
            <p>Rua das Flores 28 · 1200-195 Lisbon</p>
            <p>Carrer del Sol 4 · 07001 Palma</p>
            <p className="pt-1">
              <TemplateLink href="mailto:hello@alba.studio" className="underline-offset-4 hover:underline">
                <Slot id="common.email" />
              </TemplateLink>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-background/15">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-background/60 sm:flex-row sm:px-8">
          <p>
            <Slot id="footer.copyright" />
          </p>
          <TemplateLink href="/privacy" className="hover:text-background">
            Legal notice &amp; privacy
          </TemplateLink>
        </div>
      </div>
    </footer>
  )
}
