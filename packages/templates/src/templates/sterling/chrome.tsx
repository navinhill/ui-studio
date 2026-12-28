"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { TemplateLink, useTemplate } from "../../react.tsx"
import { slotObject, slotString } from "../../slots.ts"
import type { SterlingLink } from "./content.ts"
import type { SterlingPageId } from "./routes.ts"

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ")
}

export const STERLING_SHELL = "mx-auto w-full max-w-[1200px] px-5 sm:px-8"

export function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className ?? "size-4"} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 8h9M8.5 4l4 4-4 4" />
    </svg>
  )
}

export function SterlingMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cx("inline-flex size-7 items-center justify-center rounded-sm bg-primary text-xs font-bold tracking-tight text-primary-foreground", className)}
    >
      S
    </span>
  )
}

export function SterlingButton({
  link,
  variant = "primary",
  className,
  onClick,
}: {
  link: SterlingLink
  variant?: "primary" | "highlight" | "secondary" | "inverse"
  className?: string
  onClick?: () => void
}) {
  const styles: Record<string, string> = {
    primary: "bg-primary text-primary-foreground hover:opacity-90",
    highlight: "bg-highlight text-highlight-foreground hover:opacity-90",
    secondary: "border border-border bg-card text-foreground hover:bg-secondary",
    inverse: "bg-background text-foreground hover:bg-secondary",
  }
  return (
    <TemplateLink
      href={link.href}
      onClick={onClick}
      className={cx(
        "inline-flex h-11 items-center justify-center gap-2 rounded-sm px-5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        styles[variant],
        className,
      )}
    >
      <span>{link.label}</span>
      <ArrowRightIcon className="size-3.5" />
    </TemplateLink>
  )
}

const ACTIVE_MAP: Partial<Record<SterlingPageId, string>> = {
  "case-study-detail": "/case-studies",
  "blog-detail": "/blogs",
}

export function SterlingNav({ activePage }: { activePage: SterlingPageId }) {
  const { content } = useTemplate()
  const brand = slotString(content, "brand.name", "Sterling")
  const cta = slotObject<SterlingLink>(content, "nav.cta")
  const menuLabel = slotString(content, "nav.menuLabel", "Toggle menu")
  const [open, setOpen] = React.useState(false)
  const activeHref = ACTIVE_MAP[activePage] ?? (activePage === "home" ? "/" : `/${activePage}`)

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className={cx(STERLING_SHELL, "flex h-[72px] items-center justify-between gap-4")}>
        <TemplateLink href="/" onClick={() => setOpen(false)} className="inline-flex items-center gap-2.5">
          <SterlingMark />
          <span className="font-heading text-lg font-semibold tracking-tight text-foreground">{brand}</span>
        </TemplateLink>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {content.nav.map((item) => {
            const active = activeHref === item.href
            return (
              <TemplateLink
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "rounded-sm px-3.5 py-2 text-sm font-medium transition-colors",
                  active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </TemplateLink>
            )
          })}
        </nav>

        <div className="flex items-center gap-3">
          {cta ? <SterlingButton link={cta} variant="primary" className="hidden sm:inline-flex" /> : null}
          <button
            type="button"
            aria-expanded={open}
            aria-label={menuLabel}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-10 items-center justify-center rounded-sm border border-border text-foreground hover:bg-secondary md:hidden"
          >
            <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
            </svg>
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-background px-5 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {content.nav.map((item) => (
              <TemplateLink
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-sm px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
              >
                {item.label}
              </TemplateLink>
            ))}
          </nav>
          {cta ? <SterlingButton link={cta} variant="primary" className="mt-3 w-full" onClick={() => setOpen(false)} /> : null}
        </div>
      ) : null}
    </header>
  )
}

export function SterlingPageHeader({
  eyebrow,
  title,
  body,
}: {
  eyebrow?: string
  title: string
  body?: string
}) {
  return (
    <section className="border-b border-border bg-background py-16 lg:py-24">
      <div className={STERLING_SHELL}>
        {eyebrow ? (
          <Reveal variant="fade">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</p>
          </Reveal>
        ) : null}
        <Reveal variant="rise" as="h1" className="mt-3 max-w-4xl font-heading text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-foreground">
          {title}
        </Reveal>
        {body ? (
          <Reveal variant="up" delay={0.08} as="p" className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {body}
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}

export function SterlingCtaBand() {
  const { content } = useTemplate()
  const eyebrow = slotString(content, "cta.eyebrow")
  const title = slotString(content, "cta.title")
  const body = slotString(content, "cta.body")
  const primary = slotObject<SterlingLink>(content, "cta.primary")
  const secondary = slotObject<SterlingLink>(content, "cta.secondary")

  return (
    <section className="py-16 lg:py-24">
      <div className={STERLING_SHELL}>
        <Reveal variant="up">
          <div className="rounded-[var(--ui-radius-panel)] bg-foreground px-7 py-14 text-background sm:px-12 lg:flex lg:items-end lg:justify-between lg:gap-12 lg:py-16">
            <div className="max-w-2xl">
              {eyebrow ? (
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-background/70">{eyebrow}</p>
              ) : null}
              <h2 className="mt-3 font-heading text-[clamp(1.9rem,3.5vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
                {title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-background/80">{body}</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
              {primary ? <SterlingButton link={primary} variant="highlight" /> : null}
              {secondary ? <SterlingButton link={secondary} variant="inverse" /> : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export function SterlingFooter() {
  const { content } = useTemplate()
  const brand = slotString(content, "brand.name", "Sterling")
  const tagline = slotString(content, "brand.tagline")
  const newsletterTitle = slotString(content, "footer.newsletterTitle")
  const newsletterNote = slotString(content, "footer.newsletterNote")
  const copyright = slotString(content, "footer.copyright")
  const address = slotString(content, "footer.address")
  const email = slotString(content, "footer.email")
  const [subscribed, setSubscribed] = React.useState(false)

  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className={cx(STERLING_SHELL, "py-14 lg:py-16")}>
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr_1fr]">
          <div>
            <TemplateLink href="/" className="inline-flex items-center gap-2.5">
              <SterlingMark />
              <span className="font-heading text-lg font-semibold tracking-tight">{brand}</span>
            </TemplateLink>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">{tagline}</p>
            <p className="mt-4 text-xs text-muted-foreground">{address}</p>
            <TemplateLink href={`mailto:${email}`} className="mt-1 inline-block text-sm font-medium text-foreground hover:underline">
              {email}
            </TemplateLink>
          </div>

          <nav aria-label="Footer navigation">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Navigation</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <TemplateLink href="/" className="text-sm text-foreground hover:text-muted-foreground">
                  Home
                </TemplateLink>
              </li>
              {content.nav.map((item) => (
                <li key={item.href}>
                  <TemplateLink href={item.href} className="text-sm text-foreground hover:text-muted-foreground">
                    {item.label}
                  </TemplateLink>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Briefings</p>
            <p className="mt-3 text-sm leading-relaxed text-foreground">{newsletterTitle}</p>
            <form
              className="mt-4 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                setSubscribed(true)
              }}
            >
              <label htmlFor="sterling-newsletter" className="sr-only">
                Work email
              </label>
              <input
                id="sterling-newsletter"
                type="email"
                required
                placeholder="name@company.com"
                className="h-10 min-w-0 flex-1 rounded-sm border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="submit"
                className="h-10 shrink-0 rounded-sm bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </button>
            </form>
            <p className="mt-2 text-xs text-muted-foreground">{newsletterNote}</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{copyright}</p>
          <p className="font-mono">Miami · New York · London</p>
        </div>
      </div>
    </footer>
  )
}
