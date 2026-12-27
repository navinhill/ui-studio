"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import type { NavItem } from "../../schema.ts"
import { slotList, slotObject, slotString } from "../../slots.ts"
import { TemplateLink, useTemplate } from "../../react.tsx"
import type { RelayCta, RelayFaq, RelayFooterColumn, RelayLink as RelayLinkValue, RelayTone } from "./content.ts"
import { Icon } from "./icons.tsx"

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ")
}

/* ---------------------------------------------------------------- tones */

/**
 * Pastel panel fills from the relay-saas preset: pale lime (secondary), sky / peach / blush (chart-3 / 2 / 4)
 * and neutral grey (muted). `text-highlight-foreground` is the dark ink that stays AA-safe on every
 * `highlight` / `chart-*` pastel in both light and dark modes; secondary pairs with secondary-foreground.
 */
export const RELAY_TONE_SURFACE: Record<RelayTone, string> = {
  brand: "bg-secondary text-secondary-foreground",
  soft: "bg-chart-3 text-highlight-foreground",
  neutral: "bg-chart-2 text-highlight-foreground",
  blush: "bg-chart-4 text-highlight-foreground",
  muted: "bg-muted text-foreground",
}

/** Compact chips, tags, avatars and pills share the pastel surface pairings. */
export const RELAY_TONE_CHIP: Record<RelayTone, string> = RELAY_TONE_SURFACE

/** Subdued body copy that keeps AA contrast on each pastel surface. */
export const RELAY_TONE_BODY: Record<RelayTone, string> = {
  brand: "text-secondary-foreground/80",
  soft: "text-highlight-foreground/80",
  neutral: "text-highlight-foreground/80",
  blush: "text-highlight-foreground/80",
  muted: "text-foreground/75",
}

/**
 * Solid fills for timeline bars: sky, blush, pale lime, peach — matching the oracle's launch timeline.
 * In dark mode secondary becomes a dark panel, so the pale-lime fill switches to the acid-lime highlight
 * (still paired with dark ink) to stay visible on muted and card tracks.
 */
export const RELAY_TONE_FILL: Record<RelayTone, string> = {
  brand: "bg-secondary dark:bg-highlight",
  soft: "bg-chart-3",
  neutral: "bg-chart-2",
  blush: "bg-chart-4",
  muted: "bg-muted-foreground/40",
}

/* ---------------------------------------------------------------- links */

export interface RelayLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string
}

/**
 * Anchor-aware wrapper around <TemplateLink>. Raw `#anchor` links are routed through the template's
 * onNavigate (so Studio's hash router is never disturbed and the section scrolls into view), while
 * page, external, mailto: and tel: links keep TemplateLink's behaviour.
 */
export function RelayLink({ href, onClick, children, ...rest }: RelayLinkProps) {
  const { onNavigate } = useTemplate()
  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (href.startsWith("#")) {
      event.preventDefault()
      onNavigate?.(href)
    }
  }
  return (
    <TemplateLink href={href} onClick={handleClick} {...rest}>
      {children}
    </TemplateLink>
  )
}

/* -------------------------------------------------------------- buttons */

export type RelayButtonVariant = "primary" | "ink" | "highlight" | "outline"
export type RelayButtonSize = "sm" | "md" | "nav"

const BUTTON_VARIANTS: Record<RelayButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  ink: "bg-foreground text-background hover:bg-foreground/90",
  highlight: "bg-highlight text-highlight-foreground hover:bg-highlight/90",
  outline: "border-2 border-border bg-card text-card-foreground hover:border-foreground/30 hover:bg-card/80",
}

const BUTTON_SIZES: Record<RelayButtonSize, string> = {
  sm: "px-3.5 py-2.5",
  md: "px-[22px] py-3.5",
  nav: "px-3.5 py-2.5 md:px-[22px] md:py-3.5",
}

export function RelayButton({
  link,
  variant = "ink",
  size = "md",
  className,
  arrow = true,
}: {
  link: RelayLinkValue
  variant?: RelayButtonVariant
  size?: RelayButtonSize
  className?: string
  arrow?: boolean
}) {
  return (
    <RelayLink
      href={link.href}
      className={cx(
        "group/btn inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full text-base font-semibold leading-[1.3] transition-[color,background-color,border-color,transform] duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
    >
      <span>{link.label}</span>
      {arrow ? (
        <Icon
          name="arrow-up-right"
          className="size-4 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
        />
      ) : null}
    </RelayLink>
  )
}

/* ---------------------------------------------------------------- brand */

/** Relay mark: acid-lime highlight tile with three rising bars + lowercase wordmark. */
export function RelayLogo({ wordmark, className }: { wordmark: string; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2", className)}>
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-sm bg-highlight text-highlight-foreground">
        <span className="flex h-[22px] items-center gap-0.5">
          <span className="h-2.5 w-1 rounded-full bg-current" />
          <span className="h-4 w-1 rounded-full bg-current" />
          <span className="h-[22px] w-1 rounded-full bg-current" />
        </span>
      </span>
      <span className="font-heading text-[28px] font-extrabold leading-none tracking-[-0.07em]">{wordmark}</span>
    </span>
  )
}

/* -------------------------------------------------------------- eyebrow */

export function RelayLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cx("flex items-center gap-2 text-sm font-semibold leading-[1.35] tracking-[-0.01em] text-foreground", className)}>
      <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-highlight" />
      <span>{children}</span>
    </p>
  )
}

/* ------------------------------------------------------------- nav bar */

export function RelayNav() {
  const { content } = useTemplate()
  const wordmark = slotString(content, "brand.name", "relay.")
  const brandHref = slotString(content, "brand.href", "#top")
  const brandLabel = slotString(content, "brand.homeLabel")
  const cta = slotObject<RelayLinkValue>(content, "nav.cta")
  const links: NavItem[] = content.nav

  return (
    <header id="top" data-relay-anchor="top" className="relative z-40 bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-3.5 sm:px-7 md:py-[18px] lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 md:flex-nowrap">
          <RelayLink
            href={brandHref}
            aria-label={brandLabel || wordmark}
            className="shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <RelayLogo wordmark={wordmark} />
          </RelayLink>

          <nav aria-label="Primary" className="order-3 w-full md:order-none md:w-auto">
            <ul className="flex items-center justify-center gap-x-5 sm:gap-x-6">
              {links.map((item) => (
                <li key={item.href}>
                  <RelayLink
                    href={item.href}
                    className="inline-flex rounded-sm px-1 py-2 text-sm font-medium leading-[1.35] text-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.label}
                  </RelayLink>
                </li>
              ))}
            </ul>
          </nav>

          {cta ? <RelayButton link={cta} variant="ink" size="nav" /> : null}
        </div>
      </div>
    </header>
  )
}

/* ----------------------------------------------------------------- faq */

export function RelayFaqList({ slotId = "home.faq.items", className }: { slotId?: string; className?: string }) {
  const { content } = useTemplate()
  const items = slotList<RelayFaq>(content, slotId)
  const [open, setOpen] = React.useState<number[]>([])

  const toggle = (index: number) => {
    setOpen((previous) => (previous.includes(index) ? previous.filter((value) => value !== index) : [...previous, index]))
  }

  if (items.length === 0) return null

  return (
    <div className={cx("flex flex-col gap-2.5", className)}>
      {items.map((item, index) => {
        const isOpen = open.includes(index)
        const buttonId = `relay-faq-question-${index}`
        const panelId = `relay-faq-answer-${index}`
        return (
          <Reveal
            key={item.q}
            variant="up"
            delay={index * 0.05}
            className={cx(
              "rounded-[var(--ui-radius-panel)] border-2 border-border bg-card text-card-foreground transition-colors",
              isOpen && "border-foreground/25",
            )}
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className="flex w-full items-center justify-between gap-4 rounded-[var(--ui-radius-panel)] px-[22px] py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="font-heading text-lg font-bold leading-[1.3] tracking-[-0.02em]">{item.q}</span>
                <Icon
                  name="chevron-down"
                  className={cx("size-5 shrink-0 text-foreground transition-transform duration-300 ease-out", isOpen && "rotate-180")}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={cx("grid transition-[grid-template-rows,opacity] duration-300 ease-out", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
            >
              <div className="overflow-hidden">
                <p className="px-[22px] pb-5 text-base font-medium leading-[1.5] text-muted-foreground">{item.a}</p>
              </div>
            </div>
          </Reveal>
        )
      })}
    </div>
  )
}

/* ----------------------------------------------------------- closing cta */

export function RelayClosingCta({ slotId = "home.cta" }: { slotId?: string }) {
  const { content } = useTemplate()
  const cta = slotObject<RelayCta>(content, slotId)
  if (!cta) return null
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-10 sm:px-7 sm:pb-12 lg:px-10 lg:pb-16">
        <Reveal variant="up" className="flex flex-col items-center gap-5 rounded-[var(--ui-radius-panel)] bg-highlight px-5 py-10 text-center text-highlight-foreground sm:px-10 lg:py-16">
          <TextReveal
            as="h2"
            text={cta.title}
            by="word"
            stagger={0.06}
            y={18}
            blur={6}
            className="max-w-[800px] font-heading text-4xl font-bold leading-[1.08] tracking-[-0.045em] sm:text-[46px] lg:text-[58px]"
          />
          {cta.body ? (
            <Reveal variant="up" delay={0.1} as="p" className="max-w-[640px] text-base font-medium leading-[1.35] text-highlight-foreground/80 lg:text-lg">
              {cta.body}
            </Reveal>
          ) : null}
          {cta.cta ? (
            <Reveal variant="up" delay={0.18}>
              <RelayButton link={cta.cta} variant="primary" />
            </Reveal>
          ) : null}
        </Reveal>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- footer */

export function RelayFooter() {
  const { content } = useTemplate()
  const wordmark = slotString(content, "brand.name", "relay.")
  const brandHref = slotString(content, "brand.href", "#top")
  const brandLabel = slotString(content, "brand.homeLabel")
  const tagline = slotString(content, "footer.tagline")
  const columns = slotList<RelayFooterColumn>(content, "footer.columns")
  const copyright = slotString(content, "footer.copyright")
  const note = slotString(content, "footer.note")

  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-7 pt-10 sm:px-7 sm:pt-12 lg:px-10 lg:pb-9">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between sm:gap-12">
          <div className="flex flex-col gap-3.5">
            <RelayLink
              href={brandHref}
              aria-label={brandLabel || wordmark}
              className="w-fit rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-foreground"
            >
              <RelayLogo wordmark={wordmark} />
            </RelayLink>
            <p className="max-w-[280px] text-base font-medium leading-[1.35] text-background/70">{tagline}</p>
          </div>

          <Stagger as="nav" aria-label="Footer" className="flex gap-10" stagger={0.06}>
            {columns.map((column) => (
              <StaggerItem key={column.title} variant="up" className="flex flex-col gap-3">
                <p className="text-sm font-bold leading-[1.35]">{column.title}</p>
                <ul className="flex flex-col gap-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <RelayLink
                        href={link.href}
                        className="rounded-sm text-sm font-medium leading-[1.35] text-background/70 transition-colors hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {link.label}
                      </RelayLink>
                    </li>
                  ))}
                </ul>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <div aria-hidden className="my-7 h-0.5 w-full bg-background/20" />

        <div className="flex flex-col gap-1.5 text-xs font-medium leading-[1.35] text-background/70 sm:flex-row sm:items-center sm:justify-between">
          <p>{copyright}</p>
          <p>{note}</p>
        </div>
      </div>
    </footer>
  )
}
