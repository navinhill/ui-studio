"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import type { MediaRef, NavItem, TemplateContent } from "../../schema.ts"
import { slotList, slotObject, slotString } from "../../slots.ts"
import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import type { PadelCta, PadelFaqs, PadelLink } from "./content.ts"

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ")
}

/* --------------------------------------------------------------- buttons */

export type PadelButtonVariant = "primary" | "ink" | "lime" | "cream" | "ghost"
export type PadelButtonSize = "md" | "lg"

const BUTTON_VARIANTS: Record<PadelButtonVariant, string> = {
  primary: "border-2 border-primary-foreground/75 bg-primary text-primary-foreground hover:bg-primary/90",
  ink: "border-2 border-transparent bg-foreground text-background hover:bg-foreground/90",
  lime: "border-2 border-highlight-foreground/10 bg-highlight text-highlight-foreground hover:bg-highlight/85",
  cream: "border-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/85",
  ghost: "border-2 border-current bg-transparent text-current hover:bg-current/10",
}

const BUTTON_SIZES: Record<PadelButtonSize, string> = {
  md: "h-12 px-5 text-sm",
  lg: "h-14 px-7 text-[15px]",
}

export function PadelButton({
  link,
  variant = "primary",
  size = "md",
  className,
  arrow = true,
}: {
  link: PadelLink
  variant?: PadelButtonVariant
  size?: PadelButtonSize
  className?: string
  arrow?: boolean
}) {
  return (
    <TemplateLink
      href={link.href}
      className={cx(
        "group/btn inline-flex shrink-0 items-center justify-center gap-3 rounded-sm font-semibold leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
    >
      <span>{link.label}</span>
      {arrow ? (
        <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 8h11M9 4l4 4-4 4" />
        </svg>
      ) : null}
    </TemplateLink>
  )
}

/* ------------------------------------------------------------ headings */

export function DisplayTitle({
  top,
  accent,
  as = "h2",
  className,
  accentClassName,
}: {
  top: string
  accent?: string
  as?: "h1" | "h2" | "h3"
  className?: string
  accentClassName?: string
}) {
  const Tag = as
  return (
    <Tag className={cx("font-heading uppercase leading-[0.9] tracking-tight", className)}>
      <span className="block">{top}</span>
      {accent ? <span className={cx("block", accentClassName ?? "text-highlight")}>{accent}</span> : null}
    </Tag>
  )
}

/* ------------------------------------------------------------- nav bar */

export function PadelNav() {
  const { content } = useTemplate()
  const brand = slotString(content, "brand.name", "Padel Club")
  const menuLabel = slotString(content, "nav.menu", "Menu")
  const cta = slotObject<PadelLink>(content, "nav.cta") ?? { label: "Book a court", href: "/visit#book" }
  const links: NavItem[] = content.nav
  const [open, setOpen] = React.useState(false)

  return (
    <header className="relative z-40 bg-primary text-primary-foreground">
      <div className="mx-auto flex h-20 w-full max-w-[1200px] items-center justify-between px-5 lg:h-[100px] lg:px-8">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="padel-menu"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-12 items-center gap-3 rounded-sm border-2 border-primary-foreground/80 bg-primary px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-primary-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-highlight"
        >
          <span aria-hidden className="grid grid-cols-3 gap-[3px]">
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={index} className="size-[3px] rounded-full bg-primary-foreground" />
            ))}
          </span>
          {menuLabel}
        </button>
        <PadelButton link={cta} variant="primary" size="md" />
      </div>
      {open ? (
        <div id="padel-menu" className="absolute inset-x-0 top-full border-t border-primary-foreground/20 bg-primary text-primary-foreground shadow-2xl">
          <div className="mx-auto w-full max-w-[1200px] px-5 py-8 lg:px-8">
            <p className="font-heading text-3xl uppercase tracking-tight">{brand}</p>
            <ul className="mt-6 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
              {links.map((item) => (
                <li key={item.href}>
                  <TemplateLink
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="group flex items-center justify-between border-b border-primary-foreground/15 py-3 font-heading text-2xl uppercase tracking-tight transition-colors hover:text-highlight"
                  >
                    {item.label}
                    <span aria-hidden className="text-sm opacity-0 transition-opacity group-hover:opacity-100">→</span>
                  </TemplateLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </header>
  )
}

/* ---------------------------------------------------------------- faqs */

export function PadelFaqs({ slotId = "common.faqs" }: { slotId?: string }) {
  const { content } = useTemplate()
  const faqs = slotObject<PadelFaqs>(content, slotId) ?? { title: "FAQs", items: [] }
  const [open, setOpen] = React.useState<number | null>(0)
  if (faqs.items.length === 0) return null
  return (
    <section className="bg-background py-20 text-foreground lg:py-28">
      <div className="mx-auto w-full max-w-[1200px] px-5 lg:px-8">
        <Reveal variant="up" as="h2" className="text-center font-heading text-4xl uppercase tracking-tight sm:text-5xl lg:text-6xl">
          {faqs.title}
        </Reveal>
        <div className="mx-auto mt-10 grid max-w-5xl gap-3 lg:grid-cols-2">
          {faqs.items.map((item, index) => {
            const isOpen = open === index
            return (
              <Reveal
                key={item.q}
                variant="up"
                delay={index * 0.05}
                className={cx(
                  "rounded-[var(--ui-radius-panel)] border border-border transition-colors",
                  isOpen ? "bg-card text-card-foreground" : "bg-secondary text-secondary-foreground",
                )}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`padel-faq-${index}`}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className="flex w-full items-start justify-between gap-4 rounded-[var(--ui-radius-panel)] p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="font-heading text-lg leading-snug">{item.q}</span>
                    <span
                      aria-hidden
                      className={cx(
                        "inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-lg font-bold leading-none",
                        isOpen ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary",
                      )}
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h3>
                <div
                  id={`padel-faq-${index}`}
                  className={cx("grid transition-[grid-template-rows,opacity] duration-300 ease-out", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------- CTA band */

export function PadelCtaBand({ slotId = "home.cta", bgSlotId }: { slotId?: string; bgSlotId?: string }) {
  const { content } = useTemplate()
  const cta = slotObject<PadelCta>(content, slotId)
  if (!cta) return null
  return (
    <section className="relative overflow-hidden bg-highlight text-highlight-foreground">
      {bgSlotId ? <Media id={bgSlotId} decorative className="absolute inset-0 size-full object-cover opacity-15" /> : null}
      <div className="relative mx-auto w-full max-w-[1200px] px-5 py-20 lg:px-8 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end">
          <Reveal variant="up">
            <DisplayTitle top={cta.titleTop} accent={cta.titleAccent} className="text-5xl sm:text-6xl lg:text-7xl" />
            {cta.body ? <p className="mt-5 max-w-md text-base leading-relaxed opacity-80">{cta.body}</p> : null}
          </Reveal>
          <Reveal variant="up" delay={0.1} className="flex flex-wrap gap-3 lg:justify-end">
            {cta.secondary ? <PadelButton link={cta.secondary} variant="ink" /> : null}
            <PadelButton link={cta.primary} variant="primary" />
          </Reveal>
        </div>
        {cta.steps && cta.steps.length > 0 ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {cta.steps.map((step, index) => (
              <Reveal key={step.n} variant="up" delay={0.15 + index * 0.08} className="border-t-2 border-highlight-foreground/25 pt-4">
                <span className="text-xs font-semibold tracking-[0.2em] opacity-70">{step.n}</span>
                <p className="mt-1 font-heading text-2xl uppercase leading-tight">{step.title}</p>
                <p className="mt-1 text-sm opacity-80">{step.body}</p>
              </Reveal>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- footer */

export const SOCIAL_PATHS: Record<string, string> = {
  Facebook: "M14 8h3V4.5h-3c-2.5 0-4.5 2-4.5 4.5V11H7v3.5h2.5V20H13v-5.5h2.6l.4-3.5h-3V9c0-.6.4-1 1-1Z",
  Instagram: "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Zm4 5.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM17.5 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
  X: "M4 4l6.2 8.3L4.4 20h2.4l4.6-5.9L15.6 20H20l-6.5-8.7L19.3 4h-2.4l-4.2 5.4L8.4 4H4Z",
  YouTube: "M21 8.2c-.2-1.6-.9-2.4-2.4-2.6C16.7 5.3 14.4 5.2 12 5.2s-4.7.1-6.6.4C3.9 5.8 3.2 6.6 3 8.2c-.2 1.3-.2 2.5-.2 3.8s0 2.5.2 3.8c.2 1.6.9 2.4 2.4 2.6 1.9.3 4.2.4 6.6.4s4.7-.1 6.6-.4c1.5-.2 2.2-1 2.4-2.6.2-1.3.2-2.5.2-3.8s0-2.5-.2-3.8ZM10 15V9l5.2 3L10 15Z",
}

export function PadelFooter() {
  const { content } = useTemplate()
  const nav = content.nav
  const tagline = slotString(content, "footer.tagline", "")
  const newsletter = slotObject<{ placeholder: string; cta: string }>(content, "footer.newsletter") ?? { placeholder: "Enter your email", cta: "Sign up" }
  const exploreTitle = slotString(content, "footer.exploreTitle", "Explore")
  const addressTitle = slotString(content, "footer.addressTitle", "Address")
  const address = slotList<string>(content, "footer.address")
  const hours = slotString(content, "footer.hours", "")
  const phone = slotString(content, "footer.phone", "")
  const email = slotString(content, "footer.email", "")
  const socials = slotList<PadelLink>(content, "footer.socials")
  const legal = slotList<PadelLink>(content, "footer.legal")
  const credit = slotString(content, "footer.credit", "")
  const wordmark = slotString(content, "footer.wordmark", "Padel Club")
  const balls = slotObject<MediaRef>(content, "home.hero.ball")

  return (
    <footer className="relative overflow-hidden bg-primary text-primary-foreground">
      <Media id="home.hero.bg" decorative className="absolute inset-0 size-full object-cover opacity-50" />
      <div className="relative mx-auto w-full max-w-[1200px] px-5 pt-16 lg:px-8">
        <Reveal variant="up" className="rounded-[var(--ui-radius-panel)] bg-secondary p-6 text-secondary-foreground sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr_1fr]">
            <div>
              <p className="max-w-xs font-heading text-2xl uppercase leading-tight">{tagline}</p>
              <form className="mt-4 flex max-w-sm" onSubmit={(event) => event.preventDefault()}>
                <label className="sr-only" htmlFor="padel-newsletter">
                  Email
                </label>
                <input
                  id="padel-newsletter"
                  type="email"
                  placeholder={newsletter.placeholder}
                  className="h-12 min-w-0 flex-1 rounded-l-sm border-2 border-secondary-foreground/70 bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <button
                  type="submit"
                  className="h-12 shrink-0 rounded-r-sm bg-highlight px-5 text-sm font-semibold text-highlight-foreground transition-colors hover:bg-highlight/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {newsletter.cta}
                </button>
              </form>
            </div>
            <nav aria-label={exploreTitle}>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{exploreTitle}</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                {nav.map((item) => (
                  <li key={item.href}>
                    <TemplateLink href={item.href} className="underline-offset-4 hover:underline">
                      {item.label}
                    </TemplateLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{addressTitle}</p>
              <address className="mt-3 space-y-2 text-sm not-italic">
                <p>
                  {address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
                <p className="text-muted-foreground">{hours}</p>
                <p>
                  <TemplateLink href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="underline underline-offset-4">
                    {phone}
                  </TemplateLink>
                </p>
                <p>
                  <TemplateLink href={`mailto:${email}`} className="underline underline-offset-4">
                    {email}
                  </TemplateLink>
                </p>
              </address>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-4 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {socials.map((social) => (
                <TemplateLink key={social.label} href={social.href} aria-label={social.label} className="inline-flex size-8 items-center justify-center rounded-sm bg-secondary-foreground text-secondary transition-colors hover:bg-primary hover:text-primary-foreground">
                  <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="currentColor">
                    <path d={SOCIAL_PATHS[social.label] ?? SOCIAL_PATHS.X ?? ""} />
                  </svg>
                </TemplateLink>
              ))}
            </div>
            <p>{credit}</p>
            <div className="flex items-center gap-4">
              {legal.map((item) => (
                <TemplateLink key={item.href} href={item.href} className="underline underline-offset-4 hover:text-foreground">
                  {item.label}
                </TemplateLink>
              ))}
            </div>
          </div>
        </Reveal>
        <div className="mt-8 overflow-hidden pb-6">
          <p className="font-heading text-[19vw] uppercase leading-[0.78] tracking-tight text-primary-foreground/70 lg:text-[13.5rem]">{wordmark}</p>
          <div className="mt-6 flex items-center gap-4">
            {Array.from({ length: 12 }).map((_, index) =>
              balls ? (
                <Media key={index} media={balls} decorative className="size-10 shrink-0 object-contain sm:size-12" />
              ) : null,
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ------------------------------------------------------- event helpers */

export function PadelEventCard({ event, href, delay = 0 }: { event: { category: string; date: string; title: string; summary: string; time: string; price: string; image: MediaRef }; href: string; delay?: number }) {
  return (
    <Reveal variant="up" delay={delay} className="h-full">
      <TemplateLink
        href={href}
        className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-highlight text-highlight-foreground transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-primary">
          <Media media={event.image} className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em]">
            <span>{event.category}</span>
            <span aria-hidden className="h-px w-6 bg-current/40" />
            <span className="font-medium normal-case tracking-normal opacity-80">{event.date}</span>
          </p>
          <h3 className="font-heading text-2xl uppercase leading-tight">{event.title}</h3>
          <p className="text-sm leading-relaxed opacity-80">{event.summary}</p>
          <p className="mt-auto pt-4 text-xs font-semibold uppercase tracking-wide">
            {event.time} <span aria-hidden className="mx-1 opacity-50">|</span> {event.price}
          </p>
        </div>
      </TemplateLink>
    </Reveal>
  )
}

/* ------------------------------------------------------ page hero shell */

export type PadelTone = "primary" | "ink" | "accent" | "card" | "secondary"

/** Panel classes per tone — every value maps to semantic theme tokens. */
export const PADEL_TONE_PANEL: Record<PadelTone, string> = {
  primary: "border-primary bg-primary text-primary-foreground",
  ink: "border-foreground bg-foreground text-background",
  accent: "border-highlight bg-highlight text-highlight-foreground",
  card: "border-border bg-card text-card-foreground",
  secondary: "border-border bg-secondary text-secondary-foreground",
}

/** Button variant paired with each panel tone. */
export const PADEL_TONE_BUTTON: Record<PadelTone, PadelButtonVariant> = {
  primary: "cream",
  ink: "cream",
  accent: "ink",
  card: "primary",
  secondary: "primary",
}

export function PadelHero({
  kicker,
  titleTop,
  titleAccent,
  body,
  primary,
  secondary,
  titleSize = "lg",
  align = "left",
  media,
  mediaSide = "right",
  strip,
  footer,
  children,
}: {
  kicker?: string
  titleTop: string
  titleAccent?: string
  body?: string
  primary?: PadelLink
  secondary?: PadelLink
  titleSize?: "md" | "lg" | "xl"
  align?: "left" | "center"
  media?: MediaRef
  mediaSide?: "left" | "right"
  strip?: MediaRef
  footer?: React.ReactNode
  children?: React.ReactNode
}) {
  const sizes: Record<"md" | "lg" | "xl", { top: string; accent: string }> = {
    md: { top: "text-[clamp(2rem,4.5vw,4rem)]", accent: "text-[clamp(2rem,4.5vw,4rem)]" },
    lg: { top: "text-[clamp(2.25rem,6vw,5.75rem)]", accent: "text-[clamp(2.25rem,6vw,5.75rem)]" },
    xl: { top: "text-[clamp(2.75rem,8.5vw,8rem)]", accent: "text-[clamp(2.4rem,7.2vw,6.75rem)]" },
  }
  const text = (
    <div className={cx(align === "center" && "mx-auto max-w-4xl text-center")}>
      {kicker ? (
        <Reveal variant="rise" as="p" className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-foreground/80">
          {kicker}
        </Reveal>
      ) : null}
      <h1 className="mt-4 font-heading uppercase leading-[0.9] tracking-tight">
        <Reveal variant="rise" as="span" delay={0.05} className={cx("block", sizes[titleSize].top)}>
          {titleTop}
        </Reveal>
        {titleAccent ? (
          <Reveal variant="rise" as="span" delay={0.18} className={cx("block text-highlight", sizes[titleSize].accent)}>
            {titleAccent}
          </Reveal>
        ) : null}
      </h1>
      {body ? (
        <Reveal variant="rise" as="p" delay={0.28} className={cx("mt-6 max-w-xl text-base leading-relaxed text-primary-foreground/80 sm:text-lg", align === "center" && "mx-auto")}>
          {body}
        </Reveal>
      ) : null}
      {primary || secondary ? (
        <Reveal variant="rise" delay={0.36} className={cx("mt-8 flex flex-wrap gap-3", align === "center" && "justify-center")}>
          {primary ? <PadelButton link={primary} variant="primary" size="lg" /> : null}
          {secondary ? <PadelButton link={secondary} variant="cream" size="lg" /> : null}
        </Reveal>
      ) : null}
    </div>
  )
  const mediaCol = media ? (
    <Reveal variant="scale" className="overflow-hidden rounded-[var(--ui-radius-panel)] border-4 border-primary-foreground/15 shadow-2xl">
      <Media media={media} className="aspect-square w-full object-cover" />
    </Reveal>
  ) : null
  const aside = media && mediaSide === "right" ? mediaCol : children ? <div>{children}</div> : null
  const hasAside = Boolean(mediaSide === "right" ? media || children : media || children)
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <Media id="common.texture" decorative className="absolute inset-0 size-full object-cover opacity-90" />
      <div aria-hidden className="absolute inset-0 bg-primary/40" />
      {strip ? <Media media={strip} decorative className="absolute inset-y-0 right-0 hidden h-full w-44 object-cover opacity-80 xl:block" /> : null}
      <div aria-hidden className="pointer-events-none absolute inset-x-3 inset-y-3 z-10 hidden border-x-[6px] border-primary-foreground/80 lg:block" />
      <div className={cx("relative mx-auto w-full max-w-[1200px] px-5 py-16 lg:px-8 lg:py-20", align === "center" && "flex flex-col items-center")}>
        {hasAside && align !== "center" ? (
          <div className={cx("grid items-center gap-10", mediaSide === "left" ? "lg:grid-cols-[0.95fr_1.05fr]" : "lg:grid-cols-[1.05fr_0.95fr]")}>
            {mediaSide === "left" ? mediaCol : null}
            {text}
            {mediaSide === "right" ? aside : null}
          </div>
        ) : (
          <>
            {text}
            {children ? <div className="relative mt-12 w-full">{children}</div> : null}
          </>
        )}
        {footer ? <div className="relative mt-12 w-full">{footer}</div> : null}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------- dark CTA band */

export function PadelCtaDark({ slotId, titleSize = "xl" }: { slotId: string; titleSize?: "lg" | "xl" }) {
  const { content } = useTemplate()
  const cta = slotObject<PadelCta>(content, slotId)
  if (!cta) return null
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <Media id="common.texture" decorative className="absolute inset-0 size-full object-cover opacity-90" />
      <div aria-hidden className="absolute inset-0 bg-primary/45" />
      <div className="relative mx-auto w-full max-w-[1200px] px-5 pt-20 text-center lg:px-8 lg:pt-24">
        <Reveal variant="up">
          <DisplayTitle
            top={cta.titleTop}
            accent={cta.titleAccent}
            className={cx(titleSize === "xl" ? "text-[clamp(2.75rem,8vw,8.75rem)]" : "text-[clamp(2.5rem,6.5vw,6.5rem)]")}
            accentClassName="text-highlight"
          />
        </Reveal>
        {cta.body ? (
          <Reveal variant="up" delay={0.1} as="p" className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-primary-foreground/80">
            {cta.body}
          </Reveal>
        ) : null}
        <Reveal variant="up" delay={0.15} className="mt-8 flex flex-wrap justify-center gap-3">
          <PadelButton link={cta.primary} variant="primary" size="lg" />
          {cta.secondary ? <PadelButton link={cta.secondary} variant="cream" size="lg" /> : null}
        </Reveal>
      </div>
      {cta.photo ? (
        <div className="relative mt-12 h-40 overflow-hidden sm:h-56">
          <Media media={cta.photo} decorative className="size-full object-cover object-center" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-primary/70 via-primary/10 to-primary/60" />
        </div>
      ) : (
        <div className="h-16" />
      )}
    </section>
  )
}

export type { TemplateContent }