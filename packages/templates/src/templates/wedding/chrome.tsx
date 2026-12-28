"use client"

import * as React from "react"
import { Slot, TemplateLink, useTemplate } from "../../react.tsx"

export function WeddingNav() {
  const { content } = useTemplate()
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <TemplateLink
          href="/"
          className="font-heading text-xl font-medium tracking-widest text-foreground hover:text-primary"
        >
          <Slot id="common.monogram" />
        </TemplateLink>
        <nav aria-label="Primary" className="flex flex-wrap items-center gap-5 text-[11px] font-medium tracking-[0.18em] uppercase text-muted-foreground">
          {content.nav.map((item) => (
            <TemplateLink key={item.href} href={item.href} className="transition-colors hover:text-foreground">
              {item.label}
            </TemplateLink>
          ))}
        </nav>
      </div>
    </header>
  )
}

export function WeddingFooter() {
  const { content } = useTemplate()
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-12 text-center sm:flex-row sm:px-8 sm:text-left">
        <div>
          <p className="font-heading text-2xl font-medium text-foreground">
            <Slot id="common.coupleNames" />
          </p>
          <p className="mt-1 text-xs tracking-wider text-muted-foreground">
            <Slot id="footer.note" />
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-5 text-[11px] tracking-[0.16em] uppercase text-muted-foreground">
          {content.nav.map((item) => (
            <TemplateLink key={item.href} href={item.href} className="hover:text-foreground">
              {item.label}
            </TemplateLink>
          ))}
        </div>
      </div>
    </footer>
  )
}
