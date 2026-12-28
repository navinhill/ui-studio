"use client"

import * as React from "react"
import { Slot, TemplateLink, useTemplate } from "../../react.tsx"

export function ListeningRoomNav() {
  const { content } = useTemplate()
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <TemplateLink href="/" className="flex items-center gap-2.5 text-foreground hover:text-highlight">
          <span
            aria-hidden="true"
            className="inline-flex size-5 items-center justify-center rounded-full border-2 border-foreground bg-highlight"
          >
            <span className="size-1.5 rounded-full bg-background" />
          </span>
          <span className="font-heading text-sm font-semibold tracking-tight sm:text-base">
            <Slot id="common.eyebrow" />
          </span>
        </TemplateLink>

        <nav
          aria-label="Primary"
          className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground sm:gap-6"
        >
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

export function ListeningRoomFooter() {
  const { content } = useTemplate()
  return (
    <footer className="border-t border-border bg-secondary/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-10 text-center sm:flex-row sm:px-8 sm:text-left">
        <div>
          <p className="font-heading text-sm font-semibold text-foreground">
            <Slot id="common.eyebrow" />
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            <Slot id="footer.note" />
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground">
          {content.nav.map((item) => (
            <TemplateLink key={item.href} href={item.href} className="transition-colors hover:text-foreground">
              {item.label}
            </TemplateLink>
          ))}
          <TemplateLink
            href="https://alimusa.co"
            className="font-medium text-foreground underline underline-offset-4 hover:text-highlight"
          >
            <Slot id="footer.credit" />
          </TemplateLink>
        </div>
      </div>
    </footer>
  )
}
