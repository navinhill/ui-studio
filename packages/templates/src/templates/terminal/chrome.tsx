"use client"

import * as React from "react"
import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotString } from "../../slots.ts"
import type { TerminalPageId } from "./routes.ts"

export function TerminalMenuBar({ activePage }: { activePage: TerminalPageId }) {
  const { content } = useTemplate()
  const status = slotString(content, "brand.status", "Building Visual Explorer")
  const location = slotString(content, "brand.location", "Utah & Las Vegas")

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex h-11 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <TemplateLink
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-tight text-foreground transition-opacity hover:opacity-75"
          >
            <span aria-hidden="true" className="inline-block size-2 rounded-full bg-highlight" />
            <Slot id="brand.handle" fallback="zac@terminal" />
          </TemplateLink>

          <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex">
            {content.nav.map((item) => {
              const isActive =
                (item.href === "/" && activePage === "home") ||
                (item.href === "/writing" && (activePage === "writing" || activePage === "article"))
              return (
                <TemplateLink
                  key={item.href}
                  href={item.href}
                  className={`rounded-[var(--ui-radius-control)] px-2.5 py-1 text-xs transition-colors ${
                    isActive
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  {item.label}
                </TemplateLink>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
          <span className="hidden items-center gap-1.5 md:inline-flex">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-highlight" />
            {status}
          </span>
          <span className="hidden text-border md:inline">|</span>
          <span>{location}</span>
        </div>
      </div>
    </header>
  )
}

export function TerminalFooter() {
  const { content } = useTemplate()
  const email = slotString(content, "brand.email", "hello@zacnielson.com")

  return (
    <footer className="border-t border-border bg-card/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted-foreground">
          <span className="font-medium text-foreground">
            <Slot id="brand.name" fallback="Zac Nielson" />
          </span>
          <span aria-hidden="true" className="text-border">·</span>
          <Slot id="brand.role" fallback="Designer & Founder" />
          <span aria-hidden="true" className="text-border">·</span>
          <Slot id="brand.copyright" fallback="© 2026 Zac Nielson" />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <TemplateLink href="/" className="transition-colors hover:text-foreground">
            Desktop
          </TemplateLink>
          <TemplateLink href="/writing" className="transition-colors hover:text-foreground">
            Writing
          </TemplateLink>
          <TemplateLink href="/404" className="font-mono transition-colors hover:text-foreground">
            /404
          </TemplateLink>
          <TemplateLink
            href={`mailto:${email}`}
            className="rounded-[var(--ui-radius-control)] border border-border bg-background px-2.5 py-1 font-mono text-foreground transition-colors hover:bg-muted"
          >
            {email}
          </TemplateLink>
        </div>
      </div>
    </footer>
  )
}
