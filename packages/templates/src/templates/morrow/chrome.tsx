"use client"

import * as React from "react"
import { Marquee, Parallax, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import type { MediaRef, NavItem } from "../../schema.ts"
import { slotList, slotMedia, slotObject, slotString } from "../../slots.ts"
import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import type {
  MorrowBlock,
  MorrowCase,
  MorrowClient,
  MorrowCta,
  MorrowFaqHeader,
  MorrowLink,
  MorrowNavMenu,
  MorrowPlan,
  MorrowPlanSwitch,
  MorrowPost,
  MorrowProcess,
  MorrowQuestion,
  MorrowReview,
  MorrowReviewsHeader,
  MorrowStep,
  MorrowTeamMember,
} from "./content.ts"

/* --------------------------------------------------------------- layout */

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ")
}

/** Standard content column (1060px of content on a 1440px canvas, matching the rebuilt oracle). */
export const SHELL = "mx-auto w-full max-w-[1100px] px-5"
export const SECTION_Y = "py-20 lg:py-28"
export const H2_CLASS = "font-heading text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.036em]"
export const LEAD_CLASS = "text-[19px] leading-[1.55] tracking-[-0.008em] text-muted-foreground"

/* ---------------------------------------------------------------- icons */

export function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="10" cy="10" r="7.25" />
      <path d="M2.9 10h14.2M10 2.75c2.1 2 3.1 4.5 3.1 7.25s-1 5.25-3.1 7.25c-2.1-2-3.1-4.5-3.1-7.25s1-5.25 3.1-7.25Z" />
    </svg>
  )
}

export function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6l4 4 4-4" />
    </svg>
  )
}

export function MenuIcon({ open, className }: { open?: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
    </svg>
  )
}

export function SearchIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="9" cy="9" r="5.25" />
      <path d="M13 13l3.5 3.5" />
    </svg>
  )
}

export function LogoMark({ className }: { className?: string }) {
  return <span aria-hidden className={cx("block shrink-0 bg-primary", className ?? "size-[22px]")} />
}

/** Inner square used as the arrow / affordance glyph on buttons, links and rows. */
export function SquareGlyph({ className }: { className?: string }) {
  return <span aria-hidden className={cx("block shrink-0 bg-current", className ?? "size-2.5")} />
}

/* -------------------------------------------------------------- buttons */

export type MorrowButtonVariant = "primary" | "secondary" | "ink" | "inverse"

const BUTTON_FACE: Record<MorrowButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground ring-1 ring-inset ring-primary-foreground/10 hover:bg-primary/90",
  secondary: "border border-border bg-transparent text-foreground hover:bg-secondary",
  ink: "border border-background/20 bg-foreground text-background",
  inverse: "border border-background/25 bg-background/10 text-background",
}

/**
 * Morrow button. Dark faces carry the token-gradient hover rim that replaces the archive ChromaRing code component.
 */
export function MorrowButton({
  link,
  variant = "primary",
  className,
  chroma,
  square = true,
  onClick,
}: {
  link: MorrowLink
  variant?: MorrowButtonVariant
  className?: string
  chroma?: boolean
  square?: boolean
  onClick?: () => void
}) {
  const ring = chroma ?? (variant === "primary" || variant === "ink")
  return (
    <TemplateLink
      href={link.href}
      onClick={onClick}
      className={cx(
        "group/btn relative inline-flex h-[46px] shrink-0 rounded-sm p-px text-[15px] font-medium leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      {ring ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-r from-primary via-accent to-primary opacity-0 transition-opacity duration-300 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100"
        />
      ) : null}
      <span
        className={cx(
          "relative inline-flex h-full w-full items-center justify-center gap-2.5 overflow-hidden rounded-[calc(var(--ui-radius-control)-1px)] px-5 transition-colors",
          BUTTON_FACE[variant],
        )}
      >
        {variant === "ink" || variant === "inverse" ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-background/10 opacity-0 transition-opacity duration-200 group-hover/btn:opacity-100 group-focus-visible/btn:opacity-100"
          />
        ) : null}
        <span className="relative">{link.label}</span>
        {square ? <SquareGlyph className="relative size-2.5" /> : null}
      </span>
    </TemplateLink>
  )
}

/** Underlined text link with the square glyph — the site's secondary action pattern. */
export function MorrowTextLink({
  link,
  className,
  squareFirst = false,
  onClick,
}: {
  link: MorrowLink
  className?: string
  squareFirst?: boolean
  onClick?: () => void
}) {
  return (
    <TemplateLink
      href={link.href}
      onClick={onClick}
      className={cx(
        "group/link inline-flex items-center gap-2.5 border-b border-foreground/25 pb-1.5 text-[15px] font-medium leading-none text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className,
      )}
    >
      {squareFirst ? <SquareGlyph /> : null}
      <span>{link.label}</span>
      {squareFirst ? null : <SquareGlyph className="size-2.5 transition-transform duration-200 group-hover/link:scale-125" />}
    </TemplateLink>
  )
}

/* -------------------------------------------------------------- headings */

/** Shared section heading: h2 + optional subtitle on the left, underlined action on the right. */
export function SectionHeading({
  title,
  subtitle,
  action,
  className,
  titleClassName,
}: {
  title: string
  subtitle?: string
  action?: MorrowLink
  className?: string
  titleClassName?: string
}) {
  if (!title) return null
  return (
    <div className={cx("flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between sm:gap-10", className)}>
      <Reveal variant="up" className="min-w-0 max-w-[780px]">
        <h2 className={cx(H2_CLASS, titleClassName)}>{title}</h2>
        {subtitle ? <p className={cx("mt-4 max-w-[600px]", LEAD_CLASS)}>{subtitle}</p> : null}
      </Reveal>
      {action ? (
        <Reveal variant="up" delay={0.1} className="shrink-0 sm:pb-1.5">
          <MorrowTextLink link={action} />
        </Reveal>
      ) : null}
    </div>
  )
}

/** Small status line with the square marker, used in heroes ("Taking on two new clients…"). */
export function StatusLine({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cx("inline-flex items-center gap-2.5 text-[15px] leading-[1.5] text-muted-foreground", className)}>
      <span aria-hidden className="size-2.5 shrink-0 bg-primary" />
      <span>{children}</span>
    </p>
  )
}

/**
 * Static page header: 64px display title, lead paragraph, optional status line and button pair.
 */
export function PageHeader({
  title,
  body,
  primary,
  secondary,
  status,
}: {
  title: string
  body: string
  primary?: MorrowLink
  secondary?: MorrowLink
  status?: string
}) {
  return (
    <section className="bg-background pb-12 pt-14 text-foreground lg:pb-[72px] lg:pt-[100px]">
      <div className={SHELL}>
        <Reveal
          variant="rise"
          as="h1"
          className="max-w-[920px] font-heading text-[clamp(2.4rem,4.6vw,4rem)] font-medium leading-[1.04] tracking-[-0.04em]"
        >
          {title}
        </Reveal>
        {body ? (
          <Reveal variant="rise" as="p" delay={0.12} className={cx("mt-6 max-w-[620px]", LEAD_CLASS)}>
            {body}
          </Reveal>
        ) : null}
        {primary || secondary ? (
          <Reveal variant="rise" delay={0.2} className="mt-9 flex flex-wrap items-center gap-3">
            {primary ? <MorrowButton link={primary} variant="primary" /> : null}
            {secondary ? <MorrowButton link={secondary} variant="secondary" chroma={false} /> : null}
          </Reveal>
        ) : null}
        {status ? (
          <Reveal variant="rise" delay={primary || secondary ? 0.26 : 0.2} className="mt-8">
            <StatusLine>{status}</StatusLine>
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}

/** Detail-page header: back link, display title, lead and a facts row. */
export function DetailHeader({
  back,
  title,
  body,
  facts,
  columns = 4,
}: {
  back?: MorrowLink
  title: string
  body: string
  facts: Array<{ label: string; value: string }>
  columns?: 3 | 4
}) {
  return (
    <section className="bg-background pb-10 pt-12 text-foreground lg:pb-12 lg:pt-[88px]">
      <div className={SHELL}>
        {back ? (
          <Reveal variant="rise">
            <MorrowTextLink link={back} squareFirst />
          </Reveal>
        ) : null}
        <Reveal
          variant="rise"
          as="h1"
          delay={0.06}
          className="mt-8 max-w-[900px] font-heading text-[clamp(2.4rem,4.6vw,4rem)] font-medium leading-[1.04] tracking-[-0.04em]"
        >
          {title}
        </Reveal>
        <Reveal variant="rise" as="p" delay={0.14} className={cx("mt-5 max-w-[620px]", LEAD_CLASS)}>
          {body}
        </Reveal>
        {facts.length > 0 ? (
          <Reveal
            variant="fade"
            delay={0.2}
            className={cx(
              "mt-10 grid gap-x-8 gap-y-5 border-t border-border pt-6 sm:grid-cols-2",
              columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4",
            )}
          >
            {facts.map((fact) => (
              <div key={fact.label}>
                <p className="text-[15px] leading-[1.5] text-muted-foreground">{fact.label}</p>
                <p className="mt-1.5 text-[15px] font-medium leading-[1.5]">{fact.value}</p>
              </div>
            ))}
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}

/** Rich-text block renderer for CMS bodies (paragraphs, h2 sections, bullet lists). */
export function RichText({ blocks, className }: { blocks: MorrowBlock[]; className?: string }) {
  return (
    <div className={cx("space-y-5", className)}>
      {blocks.map((block, index) => {
        if (block.kind === "h2") {
          return (
            <h2 key={index} className="pt-3 font-heading text-[24px] font-medium leading-[1.3] tracking-[-0.022em] text-foreground">
              {block.text}
            </h2>
          )
        }
        if (block.kind === "ul") {
          return (
            <ul key={index} className="space-y-2.5">
              {block.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-base leading-[1.65] text-muted-foreground">
                  <span aria-hidden className="mt-[9px] size-2 shrink-0 bg-foreground" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )
        }
        return (
          <p key={index} className="text-base leading-[1.65] text-muted-foreground">
            {block.text}
          </p>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------- nav */

const PAGE_NAV_HREF: Partial<Record<string, string>> = {
  "service-detail": "/services",
  "case-detail": "/work",
  "post-detail": "/insights",
  "role-detail": "/careers",
}

export function MorrowNav({ activePage }: { activePage?: string }) {
  const { content } = useTemplate()
  const brand = slotString(content, "brand.name", "Morrow")
  const locale = slotString(content, "nav.locale")
  const localeIconLabel = slotString(content, "nav.localeIconLabel")
  const menuLabel = slotString(content, "nav.menuLabel")
  const pagesLabel = slotString(content, "nav.pagesLabel")
  const cta = slotObject<MorrowLink>(content, "nav.cta")
  const menu = slotObject<MorrowNavMenu>(content, "nav.menu")
  const links: NavItem[] = content.nav
  const activeHref = activePage ? (PAGE_NAV_HREF[activePage] ?? (activePage === "home" ? "/" : "/" + activePage)) : undefined

  const [pagesOpen, setPagesOpen] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const pagesRef = React.useRef<HTMLLIElement>(null)

  React.useEffect(() => {
    if (!pagesOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (pagesRef.current && !pagesRef.current.contains(event.target as Node)) setPagesOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPagesOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [pagesOpen])

  const closeAll = React.useCallback(() => {
    setPagesOpen(false)
    setMobileOpen(false)
  }, [])

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 text-foreground backdrop-blur-md">
      <div className="mx-auto flex h-[72px] w-full max-w-[1300px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-[70px]">
        <TemplateLink
          href="/"
          onClick={closeAll}
          className="inline-flex shrink-0 items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <LogoMark />
          <span className="font-heading text-[21px] font-semibold leading-none tracking-[-0.03em]">{brand}</span>
        </TemplateLink>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {links.map((item) => {
              const active = activeHref === item.href
              return (
                <li key={item.href}>
                  <TemplateLink
                    href={item.href}
                    onClick={closeAll}
                    aria-current={active ? "page" : undefined}
                    className={cx(
                      "inline-flex h-9 items-center rounded-sm px-3.5 text-[15px] font-medium leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "text-foreground underline decoration-2 underline-offset-[10px]" : "text-foreground/75 hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </TemplateLink>
                </li>
              )
            })}
            {menu ? (
              <li ref={pagesRef} className="relative">
                <button
                  type="button"
                  aria-expanded={pagesOpen}
                  aria-controls="morrow-pages-menu"
                  aria-haspopup="true"
                  onClick={() => setPagesOpen((value) => !value)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-sm px-3.5 text-[15px] font-medium leading-none text-foreground/75 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {pagesLabel}
                  <ChevronDownIcon className={cx("size-3.5 transition-transform duration-200", pagesOpen && "rotate-180")} />
                </button>
                {pagesOpen ? (
                  <div
                    id="morrow-pages-menu"
                    className="absolute left-1/2 top-[calc(100%+18px)] w-[1060px] max-w-[calc(100vw-40px)] -translate-x-1/2 rounded-[var(--ui-radius-panel)] border border-border bg-background p-6 text-foreground shadow-2xl"
                  >
                    <div className="grid gap-8 lg:grid-cols-[1fr_1fr_1fr_260px]">
                      {menu.groups.map((group) => (
                        <div key={group.title}>
                          <p className="text-[15px] leading-[1.5] text-muted-foreground">{group.title}</p>
                          <ul className="mt-3 space-y-0.5">
                            {group.items.map((item) => (
                              <li key={item.href}>
                                <TemplateLink
                                  href={item.href}
                                  onClick={closeAll}
                                  className="block rounded-sm px-2 py-1.5 text-[15px] font-medium leading-snug transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  {item.label}
                                </TemplateLink>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      <TemplateLink
                        href={menu.featured.cta.href}
                        onClick={closeAll}
                        className="group/feat relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[var(--ui-radius-panel)] bg-foreground p-5 text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Media
                          media={menu.featured.art}
                          decorative
                          className="absolute inset-0 size-full object-cover opacity-70 transition-transform duration-700 group-hover/feat:scale-105"
                        />
                        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/80 to-foreground/15" />
                        <div className="relative">
                          <p className="text-[15px] leading-[1.5] text-background/75">{menu.featured.eyebrow}</p>
                          <p className="mt-1 text-[15px] font-medium leading-[1.4]">{menu.featured.name}</p>
                          <p className="mt-3 font-heading text-[26px] font-medium leading-none tracking-[-0.03em]">{menu.featured.metric}</p>
                          <p className="mt-1.5 text-[13px] leading-[1.4] text-background/80">{menu.featured.label}</p>
                          <p className="mt-4 inline-flex items-center gap-2 text-[15px] font-medium leading-none underline-offset-4 group-hover/feat:underline">
                            {menu.featured.cta.label}
                            <SquareGlyph />
                          </p>
                        </div>
                      </TemplateLink>
                    </div>
                  </div>
                ) : null}
              </li>
            ) : null}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          <span
            title={localeIconLabel || undefined}
            className="hidden items-center gap-1.5 text-[15px] font-medium leading-none text-foreground/80 md:inline-flex"
          >
            <GlobeIcon className="size-4" />
            <span>{locale}</span>
            <ChevronDownIcon className="size-3.5" />
          </span>
          {cta ? (
            <span className="hidden sm:block">
              <MorrowButton link={cta} variant="primary" square={false} />
            </span>
          ) : null}
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="morrow-mobile-menu"
            aria-label={menuLabel || undefined}
            onClick={() => setMobileOpen((value) => !value)}
            className="inline-flex size-11 items-center justify-center rounded-sm border border-border text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            <MenuIcon open={mobileOpen} className="size-5" />
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div id="morrow-mobile-menu" className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-border bg-background lg:hidden">
          <div className="mx-auto w-full max-w-[1300px] px-5 py-6 sm:px-8">
            <nav aria-label="Mobile">
              <ul className="divide-y divide-border border-b border-border">
                {links.map((item) => (
                  <li key={item.href}>
                    <TemplateLink
                      href={item.href}
                      onClick={closeAll}
                      aria-current={activeHref === item.href ? "page" : undefined}
                      className="flex items-center justify-between py-3.5 font-heading text-[22px] font-medium leading-none tracking-[-0.02em]"
                    >
                      {item.label}
                      <SquareGlyph className={cx("size-2.5", activeHref === item.href ? "opacity-100" : "opacity-30")} />
                    </TemplateLink>
                  </li>
                ))}
              </ul>
            </nav>
            {menu ? (
              <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
                {menu.groups.map((group) => (
                  <div key={group.title}>
                    <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-muted-foreground">{group.title}</p>
                    <ul className="mt-2 space-y-1">
                      {group.items.map((item) => (
                        <li key={item.href}>
                          <TemplateLink href={item.href} onClick={closeAll} className="block py-1 text-[15px] font-medium">
                            {item.label}
                          </TemplateLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : null}
            {cta ? (
              <div className="mt-7">
                <MorrowButton link={cta} variant="primary" className="w-full" onClick={closeAll} />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  )
}

/* ---------------------------------------------------------------- footer */

export const SOCIAL_PATHS: Record<string, string> = {
  LinkedIn:
    "M6.94 8.5H3.56V19h3.38V8.5ZM5.25 3.5a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94ZM19.5 13.1c0-3.05-1.63-4.47-3.8-4.47-1.75 0-2.54.96-2.98 1.64V8.5H9.34V19h3.38v-5.2c0-1.37.26-2.7 1.96-2.7 1.67 0 1.7 1.56 1.7 2.79V19h3.12v-5.9Z",
  X: "M4 4l6.2 8.3L4.4 20h2.4l4.6-5.9L15.6 20H20l-6.5-8.7L19.3 4h-2.4l-4.2 5.4L8.4 4H4Z",
  Instagram:
    "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Zm4 5.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM17.5 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
}

export function MorrowFooter() {
  const { content } = useTemplate()
  const brand = slotString(content, "brand.name", "Morrow")
  const tagline = slotString(content, "footer.tagline")
  const newsletter = slotObject<{ title: string; label: string; placeholder: string; cta: string }>(content, "footer.newsletter")
  const companyTitle = slotString(content, "footer.companyTitle")
  const company = slotList<MorrowLink>(content, "footer.company")
  const servicesTitle = slotString(content, "footer.servicesTitle")
  const services = slotList<MorrowLink>(content, "footer.services")
  const contactTitle = slotString(content, "footer.contactTitle")
  const contact = slotObject<{ email: string; phone: string; office: string; hours: string; labels: { email: string; phone: string; office: string; hours: string } }>(content, "common.contact")
  const socials = slotList<MorrowLink>(content, "footer.socials")
  const legal = slotList<MorrowLink>(content, "footer.legal")
  const copyright = slotString(content, "footer.copyright")

  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className={cx(SHELL, "pb-8 pt-14 lg:pt-16")}>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[420px_minmax(0,1fr)] lg:gap-16">
          <div>
            <TemplateLink href="/" className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <LogoMark />
              <span className="font-heading text-[21px] font-semibold leading-none tracking-[-0.03em]">{brand}</span>
            </TemplateLink>
            <p className="mt-4 max-w-[310px] text-base leading-[1.6] text-muted-foreground">{tagline}</p>
            {newsletter ? (
              <>
                <p className="mt-7 text-[15px] font-medium leading-[1.4]">{newsletter.title}</p>
                <form className="mt-3 flex w-full max-w-[420px]" onSubmit={(event) => event.preventDefault()}>
                  <label className="sr-only" htmlFor="morrow-newsletter">
                    {newsletter.label}
                  </label>
                  <input
                    id="morrow-newsletter"
                    name="Email"
                    type="email"
                    placeholder={newsletter.placeholder}
                    className="h-12 min-w-0 flex-1 rounded-l-sm border border-r-0 border-border bg-background px-4 text-[15px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button
                    type="submit"
                    className="h-12 shrink-0 rounded-r-sm bg-primary px-5 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {newsletter.cta}
                  </button>
                </form>
              </>
            ) : null}
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-3">
            <nav aria-label={companyTitle || undefined}>
              <p className="text-[15px] font-medium leading-[1.5] text-muted-foreground">{companyTitle}</p>
              <ul className="mt-3 space-y-1">
                {company.map((item) => (
                  <li key={item.href}>
                    <TemplateLink href={item.href} className="inline-block py-1 text-[15px] font-medium leading-[1.5] transition-colors hover:text-muted-foreground">
                      {item.label}
                    </TemplateLink>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label={servicesTitle || undefined}>
              <p className="text-[15px] font-medium leading-[1.5] text-muted-foreground">{servicesTitle}</p>
              <ul className="mt-3 space-y-1">
                {services.map((item) => (
                  <li key={item.label + item.href}>
                    <TemplateLink href={item.href} className="inline-block py-1 text-[15px] font-medium leading-[1.5] transition-colors hover:text-muted-foreground">
                      {item.label}
                    </TemplateLink>
                  </li>
                ))}
              </ul>
            </nav>
            {contact ? (
              <div>
                <p className="text-[15px] font-medium leading-[1.5] text-muted-foreground">{contactTitle}</p>
                <ul className="mt-3 space-y-1 text-[15px] font-medium leading-[1.5]">
                  <li>
                    <TemplateLink href={"mailto:" + contact.email} className="inline-block py-1 transition-colors hover:text-muted-foreground">
                      {contact.email}
                    </TemplateLink>
                  </li>
                  <li>
                    <TemplateLink href={"tel:" + contact.phone.replace(/[^+\d]/g, "")} className="inline-block py-1 transition-colors hover:text-muted-foreground">
                      {contact.phone}
                    </TemplateLink>
                  </li>
                  <li className="pt-1 font-normal text-muted-foreground">{contact.office}</li>
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-border pt-5 text-[13px] leading-[1.4] text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>{copyright}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="flex items-center gap-5">
              {legal.map((item) => (
                <TemplateLink key={item.href} href={item.href} className="text-[15px] font-medium text-foreground transition-colors hover:text-muted-foreground">
                  {item.label}
                </TemplateLink>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {socials.map((social) => (
                <TemplateLink
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="inline-flex size-[38px] items-center justify-center rounded-sm border border-border text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="currentColor">
                    <path d={SOCIAL_PATHS[social.label] ?? SOCIAL_PATHS.X ?? ""} />
                  </svg>
                </TemplateLink>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

/* -------------------------------------------------------------- CTA band */

const SPECTRUM_ROWS: Array<{ top: number; via: string }> = [
  { top: 6, via: "via-background/25" },
  { top: 16, via: "via-background/40" },
  { top: 27, via: "via-background/20" },
  { top: 38, via: "via-background/45" },
  { top: 49, via: "via-background/25" },
  { top: 60, via: "via-background/50" },
  { top: 71, via: "via-background/30" },
  { top: 82, via: "via-background/40" },
  { top: 93, via: "via-background/25" },
]

/**
 * Token-only recreation of the archive SpectrumLines code component: thin horizontal hairlines under a veil that lift
 * on hover of the CTA plate. Pure CSS transitions — no keyframes.
 */
export function SpectrumBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-x-0 bottom-0 top-[18%]">
        {SPECTRUM_ROWS.map((line, index) => (
          <span
            key={line.top}
            style={{ top: line.top + "%" }}
            className={cx(
              "absolute h-px bg-gradient-to-r from-transparent to-transparent opacity-40 transition-opacity duration-500 group-hover/cta:opacity-100",
              line.via,
              index % 3 === 0 ? "inset-x-[4%]" : index % 3 === 1 ? "inset-x-[14%]" : "inset-x-[8%]",
            )}
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-foreground/60" />
    </div>
  )
}

/** Closing CTA plate: dark inverse panel with avatar row, 80px display line and button pair. */
export function MorrowCtaBand({ slotId = "common.cta" }: { slotId?: string }) {
  const { content } = useTemplate()
  const cta = slotObject<MorrowCta>(content, slotId)
  if (!cta) return null
  return (
    <section className="bg-background pb-20 pt-2 text-foreground lg:pb-24">
      <div className={SHELL}>
        <Reveal
          variant="up"
          className="group/cta relative isolate overflow-hidden rounded-[var(--ui-radius-panel)] bg-foreground px-6 py-16 text-center text-background sm:px-10 sm:py-20 lg:py-[84px]"
        >
          <SpectrumBackdrop />
          <div className="relative">
            <Reveal variant="up" className="flex flex-wrap items-center justify-center gap-3.5">
              <span className="flex shrink-0 items-center">
                {cta.avatars.map((avatar) => (
                  <Media key={avatar.src} media={avatar} className="size-10 object-cover" />
                ))}
              </span>
              <span className="text-[15px] leading-[1.5] text-background/80">{cta.eyebrow}</span>
            </Reveal>
            <Reveal
              variant="rise"
              as="h2"
              delay={0.08}
              className="mx-auto mt-5 max-w-[940px] font-heading text-[clamp(2.5rem,5.6vw,5rem)] font-medium leading-[1.0] tracking-[-0.045em]"
            >
              {cta.title}
            </Reveal>
            <Reveal variant="rise" as="p" delay={0.18} className="mx-auto mt-6 max-w-[520px] text-[19px] leading-[1.55] tracking-[-0.008em] text-background/80">
              {cta.body}
            </Reveal>
            <Reveal variant="rise" delay={0.26} className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <MorrowButton link={cta.primary} variant="ink" />
              <MorrowButton link={cta.secondary} variant="inverse" />
            </Reveal>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- FAQ */

function useQuestions(slugs: string[]): MorrowQuestion[] {
  const { content } = useTemplate()
  const all = slotList<MorrowQuestion>(content, "common.questions")
  if (slugs.length === 0) return []
  return slugs.map((slug) => all.find((item) => item.slug === slug)).filter((item): item is MorrowQuestion => Boolean(item))
}

export function FaqAccordion({ items }: { items: MorrowQuestion[] }) {
  const baseId = React.useId()
  const [open, setOpen] = React.useState<number | null>(null)
  if (items.length === 0) return null
  return (
    <div className="border-t border-border">
      {items.map((item, index) => {
        const isOpen = open === index
        const panelId = baseId + "-panel-" + index
        const buttonId = baseId + "-button-" + index
        return (
          <Reveal key={item.slug} variant="fade" delay={Math.min(index, 5) * 0.04} className="border-b border-border">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span className="text-[18px] font-medium leading-snug tracking-[-0.012em] text-foreground">{item.question}</span>
                <span
                  aria-hidden
                  className={cx(
                    "inline-flex size-[46px] shrink-0 items-center justify-center rounded-sm border transition-colors",
                    isOpen ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground",
                  )}
                >
                  <SquareGlyph className={cx("size-2.5 transition-transform duration-300", isOpen && "rotate-45")} />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!isOpen}
              className={cx(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <p className="max-w-[820px] pb-6 pr-12 text-base leading-[1.65] text-muted-foreground">{item.answer}</p>
              </div>
            </div>
          </Reveal>
        )
      })}
    </div>
  )
}

/** FAQ section driven by a header slot (`*.faq`) and a list of question slugs from `common.questions`. */
export function FaqSection({ slotId }: { slotId: string }) {
  const { content } = useTemplate()
  const header = slotObject<MorrowFaqHeader>(content, slotId)
  const items = useQuestions(header?.slugs ?? [])
  if (!header || items.length === 0) return null
  return (
    <section className={cx("bg-background text-foreground", SECTION_Y)}>
      <div className={SHELL}>
        <SectionHeading title={header.title} subtitle={header.subtitle} action={header.action} />
        <div className="mt-12">
          <FaqAccordion items={items} />
        </div>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- services */

/** Service index rows (home "Six ways…", Services page, service detail "Other services"). */
export function ServiceRows({
  services,
  headingLevel = 3,
}: {
  services: Array<{ slug: string; name: string; summary: string; duration: string; from: string }>
  headingLevel?: 2 | 3
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3"
  return (
    <Stagger className="border-t border-border" stagger={0.07} as="div">
      {services.map((service) => (
        <StaggerItem key={service.slug} variant="up">
          <TemplateLink
            href={"/services/" + service.slug}
            className="group grid grid-cols-1 items-start gap-x-10 gap-y-3 border-b border-border py-8 transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring lg:grid-cols-[362px_minmax(0,1fr)_170px_46px] lg:items-center"
          >
            <Heading className="font-heading text-[clamp(1.65rem,2.8vw,2.5rem)] font-medium leading-[1.06] tracking-[-0.034em]">{service.name}</Heading>
            <p className="max-w-[360px] text-base leading-[1.6] text-muted-foreground">{service.summary}</p>
            <div className="text-[15px] leading-[1.5]">
              <span className="block text-muted-foreground">{service.duration}</span>
              <span className="block font-medium text-foreground">{service.from}</span>
            </div>
            <span
              aria-hidden
              className="hidden size-[46px] items-center justify-center rounded-sm border border-border transition-colors group-hover:border-primary group-hover:bg-primary lg:inline-flex"
            >
              <SquareGlyph className="size-2.5 bg-foreground transition-colors group-hover:bg-primary-foreground" />
            </span>
          </TemplateLink>
        </StaggerItem>
      ))}
    </Stagger>
  )
}

/* ------------------------------------------------------------------ cases */

/** Case-study card: colour swatch, service · year, brand + metric. Hovering washes the card with the case artwork. */
export function CaseCard({ item, headingLevel = 3 }: { item: MorrowCase; headingLevel?: 2 | 3 }) {
  const metric = item.metrics[0]
  const Heading = headingLevel === 2 ? "h2" : "h3"
  return (
    <TemplateLink
      href={"/work/" + item.slug}
      className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 text-card-foreground transition-colors hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:min-h-[300px] sm:p-8"
    >
      <Media
        media={item.art}
        decorative
        className="pointer-events-none absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-25"
      />
      <Media
        media={item.photo}
        decorative
        className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[44%] scale-[1.04] object-cover opacity-0 transition-[opacity,transform] duration-700 group-hover:scale-100 group-hover:opacity-100 md:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-card via-card/90 to-card/70 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="relative flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <Media media={item.art} decorative className="size-10 shrink-0 rounded-sm object-cover" />
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] leading-[1.4] text-muted-foreground">
            <span>{item.service}</span>
            <span aria-hidden className="size-[3px] shrink-0 rounded-full bg-muted-foreground" />
            <span>{item.year}</span>
          </p>
        </div>
        <span
          aria-hidden
          className="inline-flex size-[46px] shrink-0 items-center justify-center rounded-sm border border-border bg-card transition-colors group-hover:border-primary group-hover:bg-primary"
        >
          <SquareGlyph className="size-2.5 bg-foreground transition-colors group-hover:bg-primary-foreground" />
        </span>
      </div>
      <div className="relative mt-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="min-w-0 max-w-[540px]">
          <Heading className="font-heading text-[clamp(1.75rem,2.8vw,2.5rem)] font-medium leading-[1.06] tracking-[-0.034em]">{item.brand}</Heading>
          <p className="mt-2.5 max-w-[460px] text-base leading-[1.6] text-muted-foreground">{item.title}</p>
        </div>
        {metric ? (
          <div className="shrink-0 sm:max-w-[300px] sm:text-right">
            <p className="font-heading text-[clamp(2.6rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.045em]">{metric.value}</p>
            <p className="mt-2.5 text-[15px] leading-[1.5] text-muted-foreground">{metric.label}</p>
          </div>
        ) : null}
      </div>
    </TemplateLink>
  )
}

/** Case cards grid with staggered reveals. */
export function CaseGrid({ items, className, headingLevel = 3 }: { items: MorrowCase[]; className?: string; headingLevel?: 2 | 3 }) {
  return (
    <Stagger className={cx("grid gap-3.5", className)} stagger={0.07}>
      {items.map((item) => (
        <StaggerItem key={item.slug} variant="up">
          <CaseCard item={item} headingLevel={headingLevel} />
        </StaggerItem>
      ))}
    </Stagger>
  )
}

/* ---------------------------------------------------------------- reviews */

function ReviewCard({ review }: { review: MorrowReview }) {
  return (
    <article className="flex h-full w-[340px] shrink-0 flex-col rounded-[var(--ui-radius-panel)] bg-secondary p-6 text-secondary-foreground sm:w-[392px] sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-heading text-[24px] font-medium leading-[1.25] tracking-[-0.022em]">{review.result}</h3>
        <Media media={review.logo} className="mt-1 h-4 w-auto max-w-[96px] shrink-0 object-contain opacity-60" />
      </div>
      <p className="mt-1.5 min-h-[45px] text-[15px] leading-[1.5] text-muted-foreground">{review.resultLabel}</p>
      <div aria-hidden className="mt-5 border-t border-border" />
      <p className="mt-5 text-base leading-[1.6]">{review.quote}</p>
      <div className="mt-auto flex items-center gap-3 pt-7">
        <Media media={review.avatar} className="size-10 shrink-0 rounded-sm object-cover" />
        <div className="min-w-0">
          <p className="text-[15px] font-medium leading-[1.4]">{review.name}</p>
          <p className="text-[15px] leading-[1.4] text-muted-foreground">{review.role}</p>
        </div>
      </div>
    </article>
  )
}

/**
 * Clients' words: two counter-scrolling marquee rows of review cards around the featured review plate (portrait photo,
 * logo, large quote and the agreed result/client ledger).
 */
export function ReviewsSection() {
  const { content } = useTemplate()
  const header = slotObject<MorrowReviewsHeader>(content, "common.reviews")
  const reviews = slotList<MorrowReview>(content, "reviews.items")
  if (!header || reviews.length === 0) return null
  const featured = reviews.find((review) => review.featured) ?? reviews[0]
  if (!featured) return null
  return (
    <section className={cx("overflow-hidden bg-background text-foreground", SECTION_Y)}>
      <div className={SHELL}>
        <SectionHeading title={header.title} subtitle={header.subtitle} action={header.action} />
      </div>
      <div className="mt-12 space-y-4">
        <Marquee speed={26} gap={16} className="w-full">
          {reviews.map((review) => (
            <ReviewCard key={review.slug} review={review} />
          ))}
        </Marquee>

        <div className={SHELL}>
          <Reveal variant="up" className="grid overflow-hidden rounded-[var(--ui-radius-panel)] bg-secondary text-secondary-foreground lg:grid-cols-[440px_minmax(0,1fr)]">
            <div className="relative h-64 overflow-hidden bg-muted sm:h-80 lg:h-auto lg:min-h-[528px]">
              <Media media={featured.portrait} className="absolute inset-0 size-full object-cover object-top" />
            </div>
            <div className="flex flex-col gap-7 p-7 sm:p-10 lg:px-[52px] lg:py-11">
              <Media media={featured.logo} className="h-7 w-auto max-w-[140px] self-start object-contain opacity-70" />
              <p className="max-w-[520px] text-[clamp(1.5rem,2.2vw,1.875rem)] font-normal leading-[1.3] tracking-[-0.022em]">{featured.quote}</p>
              <div className="flex items-center gap-3.5">
                <Media media={featured.avatar} className="size-12 shrink-0 rounded-sm object-cover" />
                <div>
                  <p className="text-[15px] font-medium leading-[1.5]">{featured.name}</p>
                  <p className="text-[15px] leading-[1.5] text-muted-foreground">{featured.role}</p>
                </div>
              </div>
              <dl className="mt-auto text-[15px] leading-[1.5]">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-border py-4">
                  <dt className="text-muted-foreground">{header.labels.result}</dt>
                  <dd className="text-right">
                    <span className="font-medium">{featured.result}</span> <span className="text-muted-foreground">{featured.resultLabel}</span>
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-border py-4">
                  <dt className="text-muted-foreground">{header.labels.client}</dt>
                  <dd>
                    <TemplateLink
                      href={"/work/" + featured.caseSlug}
                      className="font-medium underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {featured.company}
                    </TemplateLink>
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>

        <Marquee speed={26} direction="right" gap={16} className="w-full">
          {[...reviews].reverse().map((review) => (
            <ReviewCard key={review.slug} review={review} />
          ))}
        </Marquee>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- team */

/** Team cards with the ColourOnHover behaviour: greyscale on hover-capable devices, colour on hover/focus. */
export function TeamGrid({ members }: { members: MorrowTeamMember[] }) {
  return (
    <Stagger className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4" stagger={0.06}>
      {members.map((member) => (
        <StaggerItem key={member.slug} variant="up">
          <article className="group/team">
            <div className="overflow-hidden rounded-[var(--ui-radius-panel)] bg-secondary">
              <Media
                media={member.photo}
                className="aspect-[4/5] w-full object-cover grayscale transition-[filter,transform] duration-500 group-hover/team:scale-[1.02] group-hover/team:grayscale-0 group-focus-within/team:grayscale-0 [@media(hover:none)]:grayscale-0"
              />
            </div>
            <h3 className="mt-4 text-[18px] font-medium leading-[1.35] tracking-[-0.012em]">{member.name}</h3>
            <p className="mt-0.5 text-[15px] leading-[1.5] text-muted-foreground">{member.role}</p>
          </article>
        </StaggerItem>
      ))}
    </Stagger>
  )
}

/** Wide editorial photo with a gentle Parallax drift inside a fixed aspect frame. */
export function WidePhoto({ media, aspectClass, delay = 0 }: { media: MediaRef; aspectClass: string; delay?: number }) {
  return (
    <Reveal variant="scale" delay={delay} className="overflow-hidden rounded-[var(--ui-radius-panel)] bg-secondary">
      <Parallax speed={0.08}>
        <Media media={media} className={cx("w-full scale-[1.12] object-cover", aspectClass)} />
      </Parallax>
    </Reveal>
  )
}

/* ---------------------------------------------------------------- process */

/** Process timeline with DrawLine-style step dots and staggered phase columns. */
export function ProcessSection({ tone = "plain" }: { tone?: "plain" | "muted" }) {
  const { content } = useTemplate()
  const process = slotObject<MorrowProcess>(content, "common.process")
  if (!process) return null
  return (
    <section
      className={cx(
        tone === "muted" ? "bg-secondary text-secondary-foreground" : "bg-background text-foreground",
        SECTION_Y,
      )}
    >
      <div className={SHELL}>
        <SectionHeading title={process.title} subtitle={process.subtitle} />
        <div className="mt-12">
          <div aria-hidden className="relative hidden h-2.5 lg:block">
            <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-gradient-to-r from-primary/25 via-primary/70 to-primary/25" />
            <Stagger className="relative grid h-full grid-cols-4" stagger={0.14}>
              {process.steps.map((step) => (
                <StaggerItem key={step.title} variant="scale" className="flex items-center">
                  <span className="size-2.5 rounded-full border-2 border-primary bg-background" />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <Stagger as="ol" className="mt-0 grid gap-8 sm:grid-cols-2 lg:mt-7 lg:grid-cols-4" stagger={0.08}>
            {process.steps.map((step) => (
              <StaggerItem key={step.title} as="li" variant="up" className="border-t border-border pt-5 lg:border-t-0 lg:pt-0">
                <p className="text-[15px] leading-[1.5] text-muted-foreground">{step.meta}</p>
                <h3 className="mt-2.5 text-[24px] font-medium leading-[1.25] tracking-[-0.022em]">{step.title}</h3>
                <p className="mt-3 max-w-[280px] text-base leading-[1.6] text-muted-foreground">{step.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ plans */

/** Company-size segmented control (TierSwitch): an accessible radiogroup with arrow-key support. */
export function TierSwitch({
  config,
  value,
  onChange,
}: {
  config: MorrowPlanSwitch
  value: number
  onChange: (index: number) => void
}) {
  const leadId = React.useId()
  const buttonsRef = React.useRef<Array<HTMLButtonElement | null>>([])
  const count = config.options.length
  if (count === 0) return null

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown"
    const next = forward ? (value + 1) % count : (value + count - 1) % count
    onChange(next)
    buttonsRef.current[next]?.focus()
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
      <span id={leadId} className="text-[15px] leading-[1.4] text-foreground">
        {config.lead}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={leadId}
        onKeyDown={onKeyDown}
        className="inline-flex rounded-full bg-secondary p-1 ring-1 ring-inset ring-border"
      >
        {config.options.map((label, index) => {
          const active = index === value
          return (
            <button
              key={label}
              ref={(node) => {
                buttonsRef.current[index] = node
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(index)}
              className={cx(
                "h-10 whitespace-nowrap rounded-full px-4 text-[15px] font-medium leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "bg-background text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function PlanCard({ plan, price, art, headingLevel = 3 }: { plan: MorrowPlan; price: string; art?: MediaRef; headingLevel?: 2 | 3 }) {
  const featured = plan.featured
  const Heading = headingLevel === 2 ? "h2" : "h3"
  return (
    <article
      className={cx(
        "relative flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] p-6 sm:p-8",
        featured ? "bg-primary text-primary-foreground lg:p-10" : "bg-secondary text-secondary-foreground",
      )}
    >
      {featured && art ? (
        <>
          <Media media={art} decorative className="pointer-events-none absolute inset-0 size-full object-cover opacity-90" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-primary/40" />
        </>
      ) : null}
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <Heading className="font-heading text-[24px] font-medium leading-[1.25] tracking-[-0.022em]">{plan.name}</Heading>
          <p className={cx("mt-2.5 max-w-[270px] text-[15px] leading-[1.5]", featured ? "text-primary-foreground/80" : "text-secondary-foreground/75")}>
            {plan.tagline}
          </p>
        </div>
        {plan.badge ? (
          <span className="shrink-0 rounded-sm border border-primary-foreground/30 bg-primary-foreground/10 px-3 py-2 text-[15px] leading-none">
            {plan.badge}
          </span>
        ) : null}
      </div>
      <div className="relative mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-heading text-[clamp(2rem,3.2vw,2.5rem)] font-medium leading-none tracking-[-0.04em] tabular-nums">
          <Reveal key={price} variant="up" trigger="mount" distance={8} duration={0.35} as="span" className="inline-block">
            {price}
          </Reveal>
        </span>
        <span className={cx("text-[15px] leading-[1.5]", featured ? "text-primary-foreground/80" : "text-secondary-foreground/75")}>{plan.unit}</span>
      </div>
      <div className="relative mt-7">
        <div className="flex items-baseline justify-between gap-4 text-[15px] leading-[1.5]">
          <span className={featured ? "text-primary-foreground/80" : "text-secondary-foreground/75"}>{plan.lengthLabel}</span>
          <span className="font-medium">{plan.length}</span>
        </div>
        <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-current/15">
          <div className="h-full rounded-full bg-current" style={{ width: plan.lengthPercent + "%" }} />
        </div>
      </div>
      <div aria-hidden className="relative my-7 border-t border-current/15" />
      <ul className="relative space-y-3.5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-3 text-[15px] leading-[1.5]">
            <span aria-hidden className={cx("mt-1 size-2.5 shrink-0", featured ? "bg-primary-foreground" : "bg-foreground")} />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <div className="relative mt-auto pt-8">
        <MorrowButton link={plan.cta} variant={featured ? "primary" : "secondary"} chroma={featured} className="w-full" />
      </div>
    </article>
  )
}

/**
 * Pricing section: optional section heading (`headingPrefix` slots), company-size TierSwitch, three plan cards with
 * rolling prices and the Diagnostic credit note.
 */
export function PlansSection({ headingPrefix }: { headingPrefix?: string }) {
  const { content } = useTemplate()
  const items = slotList<MorrowPlan>(content, "plans.items")
  const switchConfig = slotObject<MorrowPlanSwitch>(content, "plans.switch")
  const art = slotMedia(content, "plans.art")
  const footnote = slotString(content, "plans.footnote")
  const [tier, setTier] = React.useState(0)
  if (items.length === 0 || !switchConfig) return null
  const heading = headingPrefix
    ? {
        title: slotString(content, headingPrefix + ".title"),
        subtitle: slotString(content, headingPrefix + ".subtitle"),
        action: slotObject<MorrowLink>(content, headingPrefix + ".action"),
      }
    : undefined
  return (
    <section className={cx("bg-background text-foreground", heading ? SECTION_Y : "pb-20 pt-4 lg:pb-24 lg:pt-6")}>
      <div className={SHELL}>
        {heading ? (
          <SectionHeading title={heading.title} subtitle={heading.subtitle} action={heading.action} />
        ) : null}
        <Reveal variant="up" className={cx("flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", heading ? "mt-12" : "")}>
          <TierSwitch config={switchConfig} value={tier} onChange={setTier} />
          <p className="text-[15px] leading-[1.5] text-muted-foreground">{switchConfig.note}</p>
        </Reveal>
        <Stagger className="mt-8 grid items-stretch gap-4 lg:grid-cols-[1fr_1.29fr_1fr]" stagger={0.08}>
          {items.map((plan) => (
            <StaggerItem key={plan.name} variant="up" className="h-full">
              <PlanCard plan={plan} price={plan.prices[tier] ?? plan.prices[0] ?? ""} art={art} headingLevel={heading ? 3 : 2} />
            </StaggerItem>
          ))}
        </Stagger>
        {footnote ? (
          <Reveal variant="up" className="mt-5 flex items-start gap-3 rounded-sm border border-border px-5 py-4 text-[15px] leading-[1.5]">
            <SquareGlyph className="mt-[7px] size-2.5 bg-foreground" />
            <span>{footnote}</span>
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- post cards */

/** Post card: cover image (zooms on hover), date · read time, title and excerpt. */
export function PostCard({ post, headingLevel = 3 }: { post: MorrowPost; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3"
  return (
    <TemplateLink
      href={"/insights/" + post.slug}
      className="group/post flex h-full flex-col rounded-[var(--ui-radius-panel)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <div className="overflow-hidden rounded-[var(--ui-radius-panel)] bg-secondary">
        <Media
          media={post.cover}
          className="aspect-[353/272] w-full object-cover transition-transform duration-700 ease-out group-hover/post:scale-[1.04]"
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] leading-[1.5] text-muted-foreground">
        <span>{post.date}</span>
        <span aria-hidden className="size-1 rounded-full bg-muted-foreground" />
        <span>{post.readTime}</span>
      </div>
      <Heading className="mt-2.5 text-[24px] font-medium leading-[1.25] tracking-[-0.022em] text-foreground underline-offset-4 group-hover/post:underline">
        {post.title}
      </Heading>
      <p className="mt-3 line-clamp-3 text-[15px] leading-[1.5] text-muted-foreground">{post.excerpt}</p>
    </TemplateLink>
  )
}

/** Client logo ticker (home hero proof line). */
export function ClientTicker({ clients }: { clients: MorrowClient[] }) {
  return (
    <Marquee speed={26} gap={64} className="w-full py-1">
      {clients.map((client) => (
        <Media key={client.slug} media={client.logo} className="h-8 w-[150px] shrink-0 object-contain opacity-60" />
      ))}
    </Marquee>
  )
}

export type { MorrowStep }
