"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotObject, slotString } from "../../slots.ts"
import type {
  HiveAi,
  HiveBriefPart,
  HiveCta,
  HiveFaqs,
  HiveFooterColumn,
  HiveLink,
  HiveSectionHead,
} from "./content.ts"

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ")
}

/* ---------------------------------------------------------------- brand */

/** The Hive logomark: a square with a horizontal slit (slit colour flips with the band it sits on). */
export function HiveMark({ tone = "ink", className }: { tone?: "ink" | "cream"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx("relative inline-block size-5 shrink-0", tone === "cream" ? "bg-background" : "bg-foreground", className)}
    >
      <span
        className={cx(
          "absolute left-[25%] right-[25%] top-[42%] h-[16%]",
          tone === "cream" ? "bg-primary" : "bg-background",
        )}
      />
    </span>
  )
}

export function HiveBrand({ tone = "ink" }: { tone?: "ink" | "cream" }) {
  return (
    <TemplateLink
      href="/"
      className={cx(
        "inline-flex items-center gap-2.5 font-heading text-[22px] font-medium leading-none tracking-[-0.03em] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        tone === "cream" ? "text-primary-foreground" : "text-foreground",
      )}
    >
      <HiveMark tone={tone} />
      <Slot id="brand.name" />
    </TemplateLink>
  )
}

/* --------------------------------------------------------------- button */

export type HiveButtonVariant = "primary" | "paper" | "ink" | "outline" | "ghost"
export type HiveButtonSize = "sm" | "md" | "lg"

const BUTTON_VARIANTS: Record<HiveButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  paper: "bg-background text-foreground hover:bg-background/90",
  ink: "bg-foreground text-background hover:bg-foreground/90",
  outline: "border border-foreground/80 bg-transparent text-foreground hover:bg-foreground hover:text-background",
  ghost: "bg-transparent text-current hover:bg-current/10",
}

const BUTTON_SIZES: Record<HiveButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-base",
  lg: "h-[46px] px-6 text-base",
}

export function HiveButton({
  link,
  variant = "primary",
  size = "md",
  className,
  onClick,
}: {
  link: HiveLink
  variant?: HiveButtonVariant
  size?: HiveButtonSize
  className?: string
  onClick?: () => void
}) {
  return (
    <TemplateLink
      href={link.href}
      onClick={onClick}
      className={cx(
        "inline-flex shrink-0 items-center justify-center whitespace-nowrap font-heading font-medium leading-none tracking-[-0.01em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className,
      )}
    >
      {link.label}
    </TemplateLink>
  )
}

/* ------------------------------------------------------------ ai helpers */

export function findAi(ais: HiveAi[], name: string): HiveAi | undefined {
  return ais.find((ai) => ai.name === name)
}

/** Small cobalt tag that sits beside a highlighted part of a brief. */
export function HiveAiPill({ name }: { name: string }) {
  return (
    <span className="mx-1 inline-block translate-y-[-0.35em] bg-primary px-1.5 py-1 align-middle font-mono text-[11px] font-medium uppercase leading-none tracking-[0.04em] text-primary-foreground sm:text-[13px]">
      {name}
    </span>
  )
}

/** Brief copy with highlighted, AI-tagged parts. Parts render from content slots. */
export function HiveBrief({ parts, merged = true }: { parts: HiveBriefPart[]; merged?: boolean }) {
  void merged
  return (
    <>
      {parts.map((part, index) =>
        part.ai ? (
          <span key={index} className="inline-block whitespace-nowrap">
            <span className="border-b-2 border-primary bg-primary/10 px-0.5">{part.text}</span>
            <HiveAiPill name={part.ai} />
          </span>
        ) : (
          <React.Fragment key={index}>{part.text}</React.Fragment>
        ),
      )}
    </>
  )
}

/** Token-coloured barcode built from bar/gap widths (no hard-coded ink in the media store). */
export function HiveBarcode({ bars, className }: { bars: Array<[number, number]>; className?: string }) {
  return (
    <div aria-hidden className={cx("flex items-stretch", className)}>
      {bars.map(([bar, gap], index) => (
        <React.Fragment key={index}>
          <span className="block h-full bg-current" style={{ flexGrow: bar, flexBasis: 0 }} />
          {gap > 0 ? <span className="block h-full" style={{ flexGrow: gap, flexBasis: 0 }} /> : null}
        </React.Fragment>
      ))}
    </div>
  )
}

/** Two-bar pause glyph used in the brief panels (decorative — these demos are stills). */
export function PauseGlyph({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cx("inline-flex items-center gap-[3px]", className)}>
      <span className="h-3.5 w-[3px] bg-current" />
      <span className="h-3.5 w-[3px] bg-current" />
    </span>
  )
}

/* ------------------------------------------------------ section heading */

/**
 * The repeating editorial header: mono eyebrows on the edges, a two-line display title on the left
 * and an optional short paragraph aligned to the bottom right. Blue bands turn the eyebrows into
 * cream chips with cobalt text, matching the source site.
 */
export function HiveSectionIntro({
  head,
  tone = "cream",
  className,
  as = "h2",
}: {
  head: HiveSectionHead
  tone?: "cream" | "blue"
  className?: string
  /** Heading level for the title; page heroes pass "h1". */
  as?: "h1" | "h2"
}) {
  const blue = tone === "blue"
  const chip = cx("inline-flex items-center px-2 py-1.5 font-mono text-[13px] uppercase leading-none tracking-[0.04em]", blue ? "bg-background text-primary" : "text-foreground/80")
  return (
    <div className={className}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <Reveal variant="up" as="span" distance={12} className={chip}>
          {head.eyebrowLeft}
        </Reveal>
        <Reveal variant="up" as="span" distance={12} delay={0.06} className={chip}>
          {head.eyebrowRight}
        </Reveal>
      </div>
      <div className="mt-6 grid gap-5 lg:mt-7 lg:grid-cols-12 lg:items-end lg:gap-8">
        <TextReveal
          text={head.title}
          as={as}
          by="word"
          y={34}
          blur={0}
          stagger={0.035}
          duration={0.65}
          className={cx(
            "font-heading text-[clamp(2.5rem,7.2vw,6.5rem)] font-bold leading-[0.92] tracking-[-0.055em] lg:col-span-8",
            blue ? "text-primary-foreground" : "text-foreground",
          )}
        />
        {head.body ? (
          <Reveal
            variant="up"
            delay={0.12}
            as="p"
            className={cx(
              "max-w-[400px] text-lg font-medium leading-[1.45] lg:col-span-4 lg:justify-self-end lg:pb-1",
              blue ? "text-primary-foreground/90" : "text-foreground/75",
            )}
          >
            {head.body}
          </Reveal>
        ) : null}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ nav */

/** Fixed top bar. Blue on Home and 404, cream elsewhere; the drawer carries `content.nav`. */
export function HiveNav({ tone = "blue" }: { tone?: "blue" | "cream" }) {
  const { content } = useTemplate()
  const cta = slotObject<HiveLink>(content, "nav.cta")
  const menuLabel = slotString(content, "nav.menu", "Menu")
  const closeLabel = slotString(content, "nav.close", "Close")
  const links = content.nav
  const [open, setOpen] = React.useState(false)
  const blue = tone === "blue"

  // Close the drawer on Escape.
  React.useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-40",
        blue ? "bg-primary text-primary-foreground" : "bg-background text-foreground",
      )}
    >
      <div className="mx-auto flex h-[88px] w-full max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-10">
        <HiveBrand tone={blue ? "cream" : "ink"} />
        <div className="flex items-center gap-2">
          {cta ? <HiveButton link={cta} variant={blue ? "paper" : "primary"} size="md" /> : null}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="hive-menu"
            aria-label={open ? closeLabel : menuLabel}
            onClick={() => setOpen((value) => !value)}
            className={cx(
              "inline-flex size-11 items-center justify-center border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden",
              blue ? "border-primary-foreground/40 hover:bg-primary-foreground/10" : "border-border hover:bg-foreground/5",
            )}
          >
            <span aria-hidden className="flex w-4 flex-col gap-[4px]">
              <span className={cx("h-[2px] w-full bg-current transition-transform", open && "translate-y-[6px] rotate-45")} />
              <span className={cx("h-[2px] w-full bg-current transition-opacity", open && "opacity-0")} />
              <span className={cx("h-[2px] w-full bg-current transition-transform", open && "-translate-y-[6px] -rotate-45")} />
            </span>
          </button>
        </div>
      </div>
      {open ? (
        <div
          id="hive-menu"
          className={cx(
            "absolute inset-x-0 top-full max-h-[calc(100vh-88px)] overflow-y-auto border-t shadow-2xl lg:hidden",
            blue ? "border-primary-foreground/20 bg-primary text-primary-foreground" : "border-border bg-background text-foreground",
          )}
        >
          <nav aria-label={menuLabel} className="mx-auto w-full max-w-[1440px] px-5 py-6 lg:px-10">
            <ul className="grid gap-1 sm:grid-cols-2 sm:gap-x-8">
              {links.map((item) => (
                <li key={item.href}>
                  <TemplateLink
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cx(
                      "flex items-center justify-between border-b border-current/15 py-3 font-heading text-2xl font-medium uppercase tracking-[-0.03em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      blue ? "hover:text-background" : "hover:text-primary",
                    )}
                  >
                    {item.label}
                    <span aria-hidden>→</span>
                  </TemplateLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      ) : null}
    </header>
  )
}

/* ------------------------------------------------------------------ faqs */

export function HiveFaqsSection({ slotId = "home.faqs", id }: { slotId?: string; id?: string }) {
  const { content } = useTemplate()
  const data = slotObject<HiveFaqs>(content, slotId)
  const [open, setOpen] = React.useState<number | null>(0)
  if (!data) return null
  return (
    <section id={id} className="scroll-mt-[88px] bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-20 pt-24 lg:px-10 lg:pb-28 lg:pt-[120px]">
        <HiveSectionIntro head={data} />
        <Stagger as="ul" className="mt-12 border-t border-foreground/70" stagger={0.05}>
          {data.items.map((item, index) => {
            const isOpen = open === index
            const panelId = `hive-faq-${slotId.replace(/[^a-z0-9]/gi, "-")}-${index}`
            return (
              <StaggerItem key={item.q} as="li" variant="up" className="border-b border-border">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className="grid w-full grid-cols-[36px_minmax(0,1fr)_40px] items-start gap-3 rounded-none py-6 text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:grid-cols-[64px_minmax(0,1fr)_40px]"
                  >
                    <span className="pt-2 font-mono text-xs leading-none tracking-[0.04em] text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-heading text-xl font-medium leading-[1.08] tracking-[-0.03em] sm:text-[36px]">
                      {item.q}
                    </span>
                    <span
                      aria-hidden
                      className={cx(
                        "inline-flex size-8 items-center justify-center justify-self-end font-heading text-2xl font-medium leading-none",
                        isOpen ? "bg-primary text-primary-foreground" : "bg-transparent text-foreground",
                      )}
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  className={cx(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[780px] px-0 pb-8 text-base font-medium leading-[1.45] text-foreground/75 sm:pl-[76px] sm:text-lg">
                      {item.a}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}

/* -------------------------------------------------------- shared CTA band */

/** Closing band repeated on every page: type a brief, watch it split, see three results. */
export function HiveCtaSection() {
  const { content } = useTemplate()
  const cta = slotObject<HiveCta>(content, "common.cta")
  const ais = slotList<HiveAi>(content, "common.ais")
  if (!cta) return null
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-16 pt-24 lg:px-10 lg:pb-20 lg:pt-[120px]">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/80">
          <Reveal variant="up" as="span" distance={12}>
            {cta.eyebrowLeft}
          </Reveal>
          <Reveal variant="up" as="span" distance={12} delay={0.06}>
            {cta.eyebrowRight}
          </Reveal>
        </div>
        <div className="mt-6 grid gap-5 lg:mt-7 lg:grid-cols-12 lg:items-end lg:gap-8">
          <TextReveal
            text={cta.title}
            as="h2"
            by="word"
            y={34}
            blur={0}
            stagger={0.035}
            duration={0.65}
            className="font-heading text-[clamp(2.5rem,7.2vw,6.5rem)] font-bold leading-[0.92] tracking-[-0.055em] text-foreground lg:col-span-8"
          />
          <Reveal
            variant="up"
            delay={0.12}
            as="p"
            className="max-w-[400px] text-lg font-medium leading-[1.45] text-foreground/75 lg:col-span-4 lg:justify-self-end lg:pb-1"
          >
            {cta.body}
          </Reveal>
        </div>

        <Reveal
          variant="up"
          delay={0.1}
          className="mt-12 border border-border bg-card p-6 text-card-foreground sm:p-8 lg:px-10 lg:py-12"
        >
          <div id="hive-split-brief" className="scroll-mt-[100px]">
            <div className="flex items-center justify-between font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/80">
              <span>{cta.briefLabel}</span>
              <PauseGlyph />
            </div>
            <p className="mt-6 max-w-[1180px] font-heading text-[clamp(1.5rem,3.15vw,2.875rem)] font-medium leading-[1.45] tracking-[-0.03em] text-card-foreground">
              <HiveBrief parts={cta.briefParts} />
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <span className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-muted-foreground">
                {cta.briefStatus}
              </span>
              <HiveButton link={cta.button} variant="primary" />
            </div>
          </div>
        </Reveal>

        <Stagger className="mt-12 grid gap-8 sm:grid-cols-3" stagger={0.08}>
          {cta.results.map((result) => {
            const ai = findAi(ais, result.ai)
            return (
              <StaggerItem key={result.ai} variant="up" className="flex items-center gap-4 border-t border-border pt-6">
                {ai ? <Media media={ai.iconCream} decorative className="size-12 shrink-0" /> : null}
                <div>
                  <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary">{result.label}</p>
                  <p className="mt-2 font-heading text-2xl font-medium leading-tight tracking-[-0.03em] text-foreground sm:text-[30px]">
                    {result.text}
                  </p>
                </div>
              </StaggerItem>
            )
          })}
        </Stagger>

        <Reveal variant="fade" delay={0.1} as="p" className="mt-12 font-mono text-xs uppercase leading-none tracking-[0.04em] text-muted-foreground">
          {cta.note}
        </Reveal>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- footer */

export function HiveFooter() {
  const { content } = useTemplate()
  const ais = slotList<HiveAi>(content, "common.ais")
  const tagline = slotString(content, "footer.tagline")
  const columns = slotList<HiveFooterColumn>(content, "footer.columns")
  const copyright = slotString(content, "footer.copyright")
  const madeBy = slotString(content, "footer.madeBy")
  const credit = slotObject<HiveLink>(content, "footer.credit")
  const watched = slotString(content, "footer.watched")
  const backToTopLabel = slotString(content, "footer.backToTop")
  const wordmark = slotString(content, "footer.wordmark")

  const linksFor = (column: HiveFooterColumn): HiveLink[] => {
    if (column.links && column.links.length > 0) return column.links
    return (column.hrefs ?? []).map((href) => content.nav.find((item) => item.href === href) ?? { label: href, href })
  }

  const scrollToTop = () => {
    const root = document.getElementById("hive-top")
    if (root) root.scrollIntoView({ behavior: "smooth", block: "start" })
    else window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <footer className="relative overflow-hidden bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-16 lg:px-10 lg:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_596px] lg:gap-12">
          <Reveal
            variant="up"
            as="p"
            className="max-w-[380px] whitespace-pre-line font-heading text-[clamp(2rem,3.2vw,2.875rem)] font-medium leading-[1.08] tracking-[-0.045em]"
          >
            {tagline}
          </Reveal>
          <Reveal variant="up" delay={0.08} className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3">
            {columns.map((column) => (
              <nav key={column.id} aria-label={column.title}>
                <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-muted-foreground">
                  {column.title}
                </p>
                <ul className="mt-5 space-y-4">
                  {linksFor(column).map((link) => (
                    <li key={link.href + link.label}>
                      <TemplateLink
                        href={link.href}
                        className="font-heading text-lg font-medium leading-none tracking-[-0.03em] underline decoration-1 underline-offset-[6px] transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {link.label}
                      </TemplateLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </Reveal>
        </div>

        <div className="mt-14 border-t border-border pt-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <p className="font-mono text-xs uppercase leading-none tracking-[0.04em] text-muted-foreground">{copyright}</p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase leading-none tracking-[0.04em] text-muted-foreground">
              <span>{madeBy}</span>
              {credit ? (
                <TemplateLink
                  href={credit.href}
                  className="text-primary underline underline-offset-2 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {credit.label}
                </TemplateLink>
              ) : null}
              <span>{watched}</span>
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex h-11 shrink-0 items-center justify-center self-start border border-border px-4 font-mono text-xs uppercase leading-none tracking-[0.04em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:self-auto"
            >
              {backToTopLabel}
            </button>
          </div>
        </div>

        <div className="relative mt-10 h-[260px] overflow-hidden sm:h-[351px]">
          <div
            aria-hidden
            className="pointer-events-none absolute left-[6%] top-0 w-[120px] overflow-hidden font-heading text-[clamp(10rem,30vw,31.25rem)] font-medium leading-[0.8] tracking-[-0.08em] text-primary sm:left-[23%] sm:w-[200px]"
          >
            {wordmark.split("").map((character, index) => (
              <span key={index} className="block h-[0.8em]">
                {character}
              </span>
            ))}
          </div>
          <div className="absolute right-0 top-[92px] flex max-w-[220px] flex-wrap justify-end sm:top-[140px] sm:max-w-none sm:flex-nowrap">
            {ais.map((ai) => (
              <Media key={ai.id} media={ai.iconCream} decorative className="size-9 sm:size-[72px]" />
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
