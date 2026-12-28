"use client"

import * as React from "react"
import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotString } from "../../slots.ts"
import type { FormaPageId } from "./routes.ts"

export function FormaNav({ activePage }: { activePage: FormaPageId }) {
  const { content } = useTemplate()

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <TemplateLink href="/" className="flex flex-col leading-tight transition-opacity hover:opacity-75">
          <span className="text-sm font-medium tracking-tight text-foreground">
            <Slot id="brand.name" fallback="Alex Morgan" />
          </span>
          <span className="text-xs text-muted-foreground">
            <Slot id="brand.role" fallback="UX/UI Designer" />
          </span>
        </TemplateLink>

        <nav aria-label="Primary" className="hidden items-center gap-6 sm:flex">
          {content.nav.map((item) => {
            const isActive =
              item.href === "/work" && (activePage === "work" || activePage === "work-detail")
            return (
              <TemplateLink
                key={item.href}
                href={item.href}
                className={`text-sm transition-colors ${
                  isActive ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </TemplateLink>
            )
          })}
        </nav>

        <TemplateLink
          href="/#contact"
          className="rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Slot id="home.hero.ctaSecondary" fallback="Let's talk" />
        </TemplateLink>
      </div>
    </header>
  )
}

export function FormaFooter() {
  const { content } = useTemplate()
  const email = slotString(content, "brand.email", "hello@alexmorgan.design")

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-sm space-y-2">
          <div className="text-sm font-medium text-foreground">
            <Slot id="brand.name" fallback="Alex Morgan" />
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            <Slot id="brand.tagline" />
          </p>
          <TemplateLink
            href={`mailto:${email}`}
            className="inline-block pt-1 font-mono text-xs text-foreground underline underline-offset-4 transition-opacity hover:opacity-75"
          >
            {email}
          </TemplateLink>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
          <span>
            <Slot id="brand.copyright" />
          </span>
          <a
            href="#forma-top"
            className="rounded-full border border-border px-3 py-1 font-mono text-foreground transition-colors hover:bg-muted"
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  )
}
