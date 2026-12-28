"use client"

import * as React from "react"
import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotString } from "../../slots.ts"
import type { StubworkSocialLink } from "./content.ts"

export function StubStamp({
  word = "Shipped",
  date,
  by = "Nodd",
  tone = "highlight",
}: {
  word?: string
  date: string
  by?: string
  tone?: "highlight" | "muted"
}) {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center rounded-full border-2 border-dashed px-4 py-2 text-center ${
        tone === "highlight"
          ? "border-highlight text-foreground"
          : "border-border text-muted-foreground"
      }`}
    >
      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em]">{word}</span>
      <span className="font-heading text-xl font-medium leading-none tracking-tight">{date}</span>
      <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">{by}</span>
    </div>
  )
}

export function StubworkNav({ activePage }: { activePage: string }) {
  const { content } = useTemplate()
  const [open, setOpen] = React.useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-5 sm:px-8">
        <TemplateLink href="/" className="inline-flex items-center gap-2 font-heading text-2xl font-medium tracking-tight text-foreground">
          <Slot id="brand.wordmark" fallback="nodd" />
          <span className="inline-block size-2 rounded-full bg-highlight" aria-hidden="true" />
        </TemplateLink>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-border bg-secondary p-1 md:flex"
        >
          {content.nav.map((item) => {
            const isActive =
              (item.href === "/" && activePage === "home") ||
              (item.href === "/work" && (activePage === "work" || activePage === "work-detail")) ||
              (item.href === "/studio" && activePage === "studio") ||
              (item.href === "/design-system" && activePage === "design-system")
            return (
              <TemplateLink
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-secondary-foreground hover:bg-card"
                }`}
              >
                {item.label}
              </TemplateLink>
            )
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <TemplateLink
            href="/studio"
            className="rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-highlight hover:text-highlight-foreground"
          >
            Start a project
          </TemplateLink>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle menu"
          className="rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-medium text-secondary-foreground md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border bg-background px-5 py-6 md:hidden">
          <nav className="flex flex-col gap-3">
            {content.nav.map((item) => (
              <TemplateLink
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="font-heading text-3xl font-medium tracking-tight text-foreground"
              >
                {item.label}
              </TemplateLink>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  )
}

export function StubworkFooter() {
  const { content } = useTemplate()
  const socials = slotList<StubworkSocialLink>(content, "brand.socials")
  const email = slotString(content, "brand.email")

  return (
    <footer className="border-t border-border bg-foreground text-background">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-20">
        {/* Bottom CTA strip */}
        <div className="flex flex-col justify-between gap-6 border-b border-background/15 pb-12 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-background/60">Start a project</p>
            <p className="mt-2 max-w-xl font-heading text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
              Scrolled all the way down? Then this is where it starts. What would you like to do next?
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <TemplateLink
              href="/studio"
              className="rounded-full bg-highlight px-5 py-2.5 text-sm font-medium text-highlight-foreground transition-opacity hover:opacity-90"
            >
              Start a project
            </TemplateLink>
            <TemplateLink
              href="/work"
              className="rounded-full border border-background/25 px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-background/10"
            >
              See the work
            </TemplateLink>
            <TemplateLink
              href="/studio"
              className="rounded-full border border-background/25 px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-background/10"
            >
              Meet the studio
            </TemplateLink>
          </div>
        </div>

        {/* Columns */}
        <div className="mt-12 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="inline-flex items-baseline gap-2 font-heading text-[clamp(3.5rem,9vw,7rem)] font-medium leading-[0.88] tracking-tight">
              <Slot id="brand.wordmark" fallback="nodd" />
              <span className="inline-block size-3 rounded-full bg-highlight" aria-hidden="true" />
            </p>
            <p className="mt-4 max-w-xs text-sm text-background/70">
              <Slot id="brand.tagline" />
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-background/55">Pages</p>
            <ul className="mt-4 space-y-2 text-sm">
              {content.nav.map((item) => (
                <li key={item.href}>
                  <TemplateLink href={item.href} className="text-background/85 hover:text-background">
                    {item.label}
                  </TemplateLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-background/55">Contact</p>
            <div className="mt-4 space-y-1.5 text-sm text-background/85">
              <p className="font-medium text-background">Nodd Studio</p>
              <p><Slot id="brand.address" /></p>
              <p><Slot id="brand.phone" /></p>
              {email ? (
                <p>
                  <a href={`mailto:${email}`} className="underline underline-offset-4 hover:text-background">
                    {email}
                  </a>
                </p>
              ) : null}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-background/70">
              {socials.map((s) => (
                <TemplateLink key={s.label} href={s.href} className="hover:text-background">
                  {s.label}
                </TemplateLink>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-background/15 pt-6 font-mono text-xs text-background/55 sm:flex-row">
          <Slot id="brand.copyright" />
          <span>Rotterdam · Since 2014</span>
        </div>
      </div>
    </footer>
  )
}
