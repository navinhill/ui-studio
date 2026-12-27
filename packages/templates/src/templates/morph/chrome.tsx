"use client"

import * as React from "react"
import { Counter, Float, Marquee, Parallax, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import type { NavItem } from "../../schema.ts"
import { slotList, slotObject, slotString } from "../../slots.ts"
import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import type {
  MorphClock,
  MorphFooterColumn,
  MorphLink,
  MorphPile,
  MorphShape,
  MorphSticker,
  MorphStickerIcon,
  MorphStickerTone,
  MorphWork,
} from "./content.ts"

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ")
}

/* ------------------------------------------------------------ typography */

export const DISPLAY = "font-heading uppercase leading-none tracking-[-0.02em]"
export const HERO_TITLE = "font-heading uppercase leading-none tracking-[-0.02em] text-[1.75rem] md:text-[3.75rem] xl:text-[5.75rem]"
export const STATEMENT = "font-heading uppercase leading-[1.08] tracking-[-0.02em] text-[1.5rem] md:text-[2.25rem] xl:text-[2.875rem]"
export const TITLE = "font-heading uppercase leading-[1.1] tracking-[-0.01em] text-[1.125rem] md:text-[1.3125rem] xl:text-[1.5rem]"
export const BODY = "font-sans leading-[1.6] tracking-[-0.02em] text-[0.9375rem] md:text-base xl:text-[1.125rem]"
export const LABEL = "font-sans text-xs leading-[1.5] tracking-[0.02em]"
export const MICRO = "font-sans text-xs uppercase leading-[1.5] tracking-[0.02em]"
export const SHELL = "mx-auto w-full max-w-[1200px] px-4 md:px-6"

/* --------------------------------------------------------------- scroll */

/** Nearest scrollable ancestor (Studio scrolls `.studio-workspace-main`, a standalone page scrolls the window). */
export function findScrollParent(node: HTMLElement | null): HTMLElement | Window {
  let current = node?.parentElement ?? null
  while (current && current !== document.body && current !== document.documentElement) {
    const style = window.getComputedStyle(current)
    if (/(auto|scroll|overlay)/.test(style.overflowY) && current.scrollHeight > current.clientHeight) return current
    current = current.parentElement
  }
  return window
}

export function scrollToTop(from: HTMLElement | null, behavior: ScrollBehavior = "smooth") {
  const target = findScrollParent(from)
  target.scrollTo({ top: 0, behavior })
}

/* --------------------------------------------------------------- buttons */

export function MorphButton({ link, className }: { link: MorphLink; className?: string }) {
  return (
    <TemplateLink
      href={link.href}
      className={cx(
        "inline-flex shrink-0 items-center justify-center bg-highlight px-6 py-4 text-center font-heading uppercase leading-[1.1] tracking-[-0.01em] text-highlight-foreground transition-colors duration-200 hover:bg-highlight/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:px-8 md:py-5",
        TITLE,
        className,
      )}
    >
      {link.label}
    </TemplateLink>
  )
}

/* ----------------------------------------------------------- live clock */

function timeInZone(timeZone: string, date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(date)
  } catch {
    return "--:--"
  }
}

/** "Time in: Bengaluru 17:35" — cycles through the configured cities on an interval. */
export function MorphLiveClock() {
  const { content } = useTemplate()
  const clock = slotObject<MorphClock>(content, "common.clock")
  const [index, setIndex] = React.useState(0)
  const [now, setNow] = React.useState<Date | null>(null)
  const locations = clock?.locations ?? []
  const interval = Math.max(1, clock?.intervalSeconds ?? 3)
  React.useEffect(() => {
    if (locations.length < 1) return
    setNow(new Date())
    const tick = window.setInterval(() => setNow(new Date()), 15000)
    const cycle = locations.length > 1 ? window.setInterval(() => setIndex((value) => (value + 1) % locations.length), interval * 1000) : 0
    return () => {
      window.clearInterval(tick)
      if (cycle) window.clearInterval(cycle)
    }
  }, [locations.length, interval])
  if (!clock || locations.length === 0) return null
  const location = locations[index % locations.length]
  if (!location) return null
  return (
    <p className="flex items-baseline gap-5 whitespace-nowrap font-mono text-xs uppercase leading-[1.2] text-foreground md:text-sm xl:text-base">
      <span>{clock.prefix}</span>
      <span aria-live="off">
        {location.label} {now ? timeInZone(location.timeZone, now) : "--:--"}
      </span>
    </p>
  )
}

/* ---------------------------------------------------------- glass shapes */

const GLASS_PATHS: Record<Exclude<MorphShape, "question" | "asterisk" | "key" | "toggle">, React.ReactNode> = {
  bubble: (
    <>
      <circle cx="100" cy="100" r="66" />
      <path d="M52 82 A63 63 0 0 1 94 39" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-background" opacity="0.85" />
    </>
  ),
  cursor: (
    <>
      <path d="M74 36 L74 150 L102 124 L119 162 L136 154 L119 116 L152 112 Z" />
      <path d="M84 58 L84 118" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-background" opacity="0.8" />
    </>
  ),
  folder: (
    <>
      <path d="M30 68 a14 14 0 0 1 14 -14 h38 l16 18 h58 a14 14 0 0 1 14 14 v58 a14 14 0 0 1 -14 14 h-112 a14 14 0 0 1 -14 -14 z" />
      <path d="M42 74 h116" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-background" opacity="0.8" />
    </>
  ),
}

/** Decorative glass-like sculpture that follows the scroll-driven stages of the Framer GlassStory component. */
export function MorphGlassShape({ shape, label, className }: { shape: MorphShape; label?: string; className?: string }) {
  const rawId = React.useId()
  const gid = "morph-glass-" + rawId.replace(/[^a-zA-Z0-9]/g, "")
  const keyLegend = shape === "key" ? label : undefined
  return (
    <div aria-hidden className={cx("pointer-events-none select-none", className)}>
      <Parallax speed={0.12} className="size-full">
        <Float amplitude={9} duration={2.4} className="size-full">
          <Reveal variant="blur" duration={1.2} className="relative size-full">
            <div className="absolute inset-[16%] rounded-full bg-highlight/35 blur-3xl" />
            <div className="absolute inset-[26%] rounded-full bg-secondary/45 blur-2xl" />
            <svg viewBox="0 0 200 200" className="relative size-full text-foreground drop-shadow-2xl">
              <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.26" />
                  <stop offset="48%" stopColor="currentColor" stopOpacity="0.04" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0.14" />
                </linearGradient>
              </defs>
              <g fill={"url(#" + gid + ")"} stroke="currentColor" strokeOpacity="0.5" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
                {shape === "question" ? (
                  <>
                    <text x="100" y="152" textAnchor="middle" fontSize="168" className="fill-current font-heading" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="2">
                      ?
                    </text>
                    <path d="M62 72 A46 46 0 0 1 100 44" fill="none" strokeWidth="7" className="stroke-background" opacity="0.8" />
                  </>
                ) : null}
                {shape === "asterisk" ? (
                  <>
                    <rect x="90" y="26" width="20" height="148" rx="10" transform="rotate(0 100 100)" />
                    <rect x="90" y="26" width="20" height="148" rx="10" transform="rotate(60 100 100)" />
                    <rect x="90" y="26" width="20" height="148" rx="10" transform="rotate(120 100 100)" />
                    <circle cx="100" cy="100" r="16" className="fill-background" stroke="none" />
                  </>
                ) : null}
                {shape === "toggle" ? (
                  <>
                    <rect x="26" y="68" width="148" height="64" rx="32" />
                    <circle cx="142" cy="100" r="21" className="fill-highlight" stroke="currentColor" strokeOpacity="0.75" />
                    <path d="M48 82 h44" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-background" opacity="0.8" />
                  </>
                ) : null}
                {shape === "key" ? (
                  <>
                    <rect x="32" y="40" width="136" height="120" rx="26" />
                    <rect x="54" y="60" width="92" height="66" rx="16" className="fill-background/40" stroke="currentColor" strokeOpacity="0.35" />
                    {keyLegend ? (
                      <text x="100" y="101" textAnchor="middle" fontSize="20" className="fill-current font-mono" fill="currentColor" stroke="none">
                        {keyLegend}
                      </text>
                    ) : null}
                  </>
                ) : null}
                {shape === "bubble" || shape === "cursor" || shape === "folder" ? GLASS_PATHS[shape] : null}
              </g>
            </svg>
          </Reveal>
        </Float>
      </Parallax>
    </div>
  )
}

/** Absolutely positioned glass accent for a section (reads its shape from a content slot). */
export function GlassAccent({ shapeSlot, className }: { shapeSlot: string; className?: string }) {
  const { content } = useTemplate()
  const shape = (slotString(content, shapeSlot, "bubble") || "bubble") as MorphShape
  return (
    <div aria-hidden className={cx("pointer-events-none absolute", className)}>
      <MorphGlassShape shape={shape} label={slotString(content, "brand.name")} className="size-full" />
    </div>
  )
}

/* ------------------------------------------------------------------ nav */

const PIXEL_STEPS = [0, 1, 2, 3, 4, 5]

function NavLink({ item, square }: { item: NavItem; square?: boolean }) {
  return (
    <TemplateLink
      href={item.href}
      className="group relative inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs font-medium uppercase leading-none text-foreground transition-colors duration-200 hover:text-highlight focus-visible:text-highlight focus-visible:outline-none"
    >
      <span className="relative">
        {item.label}
        <span aria-hidden className="absolute inset-x-0 -bottom-1.5 flex h-[3px] gap-[2px]">
          {PIXEL_STEPS.map((step) => (
            <span
              key={step}
              style={{ transitionDelay: step * 40 + "ms" }}
              className="h-full flex-1 origin-left scale-x-0 bg-highlight transition-transform duration-150 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
            />
          ))}
        </span>
      </span>
      {square ? <span aria-hidden className="size-2.5 bg-highlight" /> : null}
    </TemplateLink>
  )
}

export function MorphNav() {
  const { content } = useTemplate()
  const brand = slotString(content, "brand.name", "SKN®")
  const brandHref = slotString(content, "brand.href", "/")
  const squareHref = slotString(content, "nav.squareHref", "")
  const themeLabel = slotString(content, "nav.themeLabel", "")
  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3 px-4 py-5 md:px-6">
        <TemplateLink
          href={brandHref}
          className="shrink-0 font-heading text-[18px] leading-none tracking-[-0.02em] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {brand}
        </TemplateLink>
        <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-6 md:gap-7">
          {content.nav.map((item) => (
            <NavLink key={item.href} item={item} square={item.href === squareHref} />
          ))}
          <span
            aria-hidden
            title={themeLabel}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground md:size-9"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden>
              <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="currentColor" />
            </svg>
          </span>
        </nav>
      </div>
    </header>
  )
}

/* ----------------------------------------------------------------- hero */

export function MorphHero({ titleSlot, shapeSlot, showClock = true }: { titleSlot: string; shapeSlot: string; showClock?: boolean }) {
  const { content } = useTemplate()
  const lines = slotList<string>(content, titleSlot)
  const shape = (slotString(content, shapeSlot, "bubble") || "bubble") as MorphShape
  return (
    <section className="relative w-full bg-background text-foreground">
      <div className="relative mx-auto flex min-h-svh w-full max-w-[1200px] flex-col justify-end overflow-hidden px-4 pb-5 pt-28 md:px-6 md:pb-6">
        <MorphGlassShape
          shape={shape}
          label={slotString(content, "brand.name")}
          className="absolute right-[-14%] top-[7%] aspect-square w-[72%] max-w-[560px] opacity-90 md:right-[2%] md:top-[7%] md:w-[50%]"
        />
        <div className="relative flex flex-col gap-4">
          {showClock ? (
            <Reveal variant="rise" delay={0.08}>
              <MorphLiveClock />
            </Reveal>
          ) : null}
          <h1 className={HERO_TITLE}>
            {lines.map((line, index) => (
              <Reveal key={line} variant="rise" as="span" delay={0.16 + index * 0.12} className="block">
                {line}
              </Reveal>
            ))}
          </h1>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------- value count */

/** Renders copy that contains a number (e.g. "100%", "4 weeks") with a count-up on first view. */
export function AnimatedValue({ value, className }: { value: string; className?: string }) {
  const match = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(value)
  if (!match) return <span className={className}>{value}</span>
  const prefix = match[1] ?? ""
  const digits = match[2] ?? "0"
  const suffix = match[3] ?? ""
  const decimals = digits.includes(".") ? (digits.split(".")[1]?.length ?? 0) : 0
  return (
    <span className={className}>
      {prefix}
      <Counter value={Number(digits)} decimals={decimals} separator={false} duration={1.4} />
      {suffix}
    </span>
  )
}

/* -------------------------------------------------- scroll project cycler */

export function ProjectShowcase({
  items,
  label,
  cta,
  segments,
  trackClassName = "h-[300vh]",
  accentSlot,
}: {
  items: MorphWork[]
  label?: string
  cta?: MorphLink
  /** Scroll segments across the track (defaults to the number of items). */
  segments?: number
  trackClassName?: string
  /** Optional slot id of a glass shape floating beside the cycler. */
  accentSlot?: string
}) {
  const count = items.length
  const steps = segments ?? count
  const animated = count > 1 && steps > 0
  const trackRef = React.useRef<HTMLElement>(null)
  const [active, setActive] = React.useState(0)
  const safeActive = Math.min(active, Math.max(0, count - 1))
  const current = items[safeActive]

  React.useEffect(() => {
    if (!animated) return
    const el = trackRef.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const rect = el.getBoundingClientRect()
      const viewport = window.innerHeight || 1
      const total = Math.max(el.offsetHeight - viewport, 1)
      const progress = Math.min(Math.max(-rect.top / total, 0), 0.999999)
      const next = Math.min(count - 1, Math.floor(progress * steps))
      setActive((value) => (value === next ? value : next))
    }
    const request = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", request, { passive: true })
    document.addEventListener("scroll", request, { capture: true, passive: true })
    window.addEventListener("resize", request)
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener("scroll", request)
      document.removeEventListener("scroll", request, true)
      window.removeEventListener("resize", request)
    }
  }, [animated, count, steps])

  if (count === 0) return null

  return (
    <section ref={trackRef} className={cx("relative w-full bg-background text-foreground", animated ? trackClassName : "min-h-svh")}>
      <div className="sticky top-0 flex h-svh w-full flex-col overflow-hidden px-4 py-5 md:px-6 md:py-6">
        {accentSlot ? <GlassAccent shapeSlot={accentSlot} className="right-[6%] top-[16%] hidden aspect-square w-[24%] md:block" /> : null}
        <div className="relative mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 flex-col gap-4">
          {label ? (
            <Reveal variant="up" as="p" className={cx(LABEL, "shrink-0 text-foreground/70")}>
              {label}
            </Reveal>
          ) : null}
          <div className="relative min-h-0 w-full flex-1 overflow-hidden bg-secondary md:w-[62%]">
            {items.map((item, index) => (
              <TemplateLink
                key={item.slug}
                href={"/work/" + item.slug}
                aria-label={item.title}
                aria-hidden={index !== safeActive ? true : undefined}
                tabIndex={index !== safeActive ? -1 : undefined}
                className={cx(
                  "group absolute inset-0 block bg-secondary transition-[opacity,transform] duration-700 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  index === safeActive ? "scale-100 opacity-100" : "pointer-events-none scale-[1.03] opacity-0",
                )}
              >
                <Media media={item.cover} alt={index === safeActive ? item.cover.alt : ""} className="size-full object-cover" />
              </TemplateLink>
            ))}
            {current ? (
              <div aria-hidden className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-4 font-mono text-xs leading-[1.25] text-foreground">
                <span className="bg-background px-2.5 py-2 tabular-nums">{String(safeActive + 1).padStart(2, "0")}</span>
                <span className="max-w-[62%] bg-background px-2.5 py-2 text-right uppercase">
                  {current.title} ↗
                  <br />
                  {current.services}
                </span>
              </div>
            ) : null}
          </div>
          {cta ? (
            <Reveal variant="up" delay={0.08} className="shrink-0">
              <MorphButton link={cta} />
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------- chapter layout */

/** Two-column editorial chapter: sticky index (number marker + title) and a content column. */
export function ChapterRow({
  id,
  n,
  title,
  children,
  className,
  contentClassName,
}: {
  id?: string
  n: string
  title: string
  children: React.ReactNode
  className?: string
  contentClassName?: string
}) {
  return (
    <section
      id={id}
      className={cx("mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-4 py-12 md:flex-row md:gap-12 md:px-6", className ?? "md:py-16 xl:py-[7.5rem]")}
    >
      <div className="w-full shrink-0 md:sticky md:top-0 md:w-[30%] md:self-start">
        <Reveal variant="up" className="flex flex-col gap-4 border-t border-border pt-5">
          <div className="flex items-center gap-3">
            <span aria-hidden className="size-3 shrink-0 bg-highlight" />
            <span className={cx(LABEL, "text-foreground/70")}>{n}</span>
          </div>
          <h2 className={TITLE}>{title}</h2>
        </Reveal>
      </div>
      <Reveal variant="up" delay={0.06} className={cx("flex min-w-0 flex-1 flex-col border-t border-border pt-5", contentClassName ?? "gap-10")}>
        {children}
      </Reveal>
    </section>
  )
}

/* ----------------------------------------------------- pixel stair edge */

/** Stepped pixel edge that builds up into the footer, row by row from the bottom. */
export function PixelStairEdge({ pattern }: { pattern: string[] }) {
  const rows = pattern.filter((row) => row.length > 0)
  const width = rows.reduce((max, row) => Math.max(max, row.length), 0)
  if (rows.length === 0 || width === 0) return null
  return (
    <div aria-hidden className="w-full">
      {rows.map((row, rowIndex) => {
        const padded = row.padEnd(width, "0")
        const delay = 0.07 * (rows.length - 1 - rowIndex)
        return (
          <Reveal key={rowIndex} variant="fade" delay={delay} duration={0.6} className="grid">
            {Array.from(padded).map((cell, colIndex) => (
              <span
                key={colIndex}
                style={{ gridColumn: colIndex + 1, gridRow: 1 }}
                className={cx("aspect-square", cell === "1" ? "bg-highlight" : "bg-transparent")}
              />
            ))}
          </Reveal>
        )
      })}
    </div>
  )
}

/* ---------------------------------------------------------- sticker pile */

const PILL_TONES: Record<MorphStickerTone, string> = {
  cream: "border-foreground bg-background text-foreground",
  mint: "border-secondary-foreground bg-secondary text-secondary-foreground",
  ink: "border-foreground bg-foreground text-background",
}

const PILL_SIZES = {
  sm: "px-3.5 py-2 text-[0.8125rem] shadow-[3px_3px_0_0_var(--foreground)]",
  lg: "px-4 py-2.5 text-[0.9375rem] shadow-[3px_4px_0_0_var(--foreground)] md:px-5 md:text-[1.0625rem] md:shadow-[4px_5px_0_0_var(--foreground)] xl:px-6 xl:py-3 xl:text-[1.25rem]",
}

const BADGE_SIZES = {
  sm: "size-[92px] sm:size-[116px]",
  lg: "size-[104px] md:size-[124px] xl:size-[146px]",
}

function StickerPill({ sticker, size, className }: { sticker: MorphSticker; size: keyof typeof PILL_SIZES; className?: string }) {
  const classes = cx(
    "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border-2 font-heading uppercase leading-none tracking-[-0.01em]",
    PILL_TONES[sticker.tone],
    PILL_SIZES[size],
    className,
  )
  if (sticker.href) {
    return (
      <TemplateLink href={sticker.href} className={cx(classes, "transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}>
        {sticker.label}
      </TemplateLink>
    )
  }
  return <span className={classes}>{sticker.label}</span>
}

function scallopedPath(kind: "sun" | "wave" | "circle"): string {
  const center = 100
  if (kind === "circle") return "M100 8a92 92 0 1 0 0.01 0Z"
  let d = ""
  if (kind === "sun") {
    const points = 18
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? 96 : 82
      const angle = (Math.PI * i) / points - Math.PI / 2
      d += (i === 0 ? "M" : "L") + (center + radius * Math.cos(angle)).toFixed(1) + " " + (center + radius * Math.sin(angle)).toFixed(1)
    }
    return d + "Z"
  }
  for (let i = 0; i <= 96; i++) {
    const angle = (2 * Math.PI * i) / 96
    const radius = 89 + 6 * Math.cos(12 * angle)
    d += (i === 0 ? "M" : "L") + (center + radius * Math.cos(angle)).toFixed(1) + " " + (center + radius * Math.sin(angle)).toFixed(1)
  }
  return d + "Z"
}

const BADGE_SHAPES: Record<number, "sun" | "wave" | "circle"> = { 0: "wave", 1: "wave", 2: "circle", 3: "sun" }

function StickerBadgeIcon({ icon, label }: { icon?: MorphStickerIcon; label: string }) {
  if (icon === "question") {
    return (
      <text x="100" y="128" textAnchor="middle" fontSize="88" fill="currentColor" className="font-heading">
        ?
      </text>
    )
  }
  if (icon === "cursor") {
    return <path d="M86 64 L86 138 L104 121 L115 145 L128 139 L117 116 L140 113 Z" fill="currentColor" className="fill-highlight" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
  }
  if (icon === "key") {
    const legend = label.split(/\s+/).slice(-1)[0] ?? label
    return (
      <>
        <rect x="72" y="74" width="56" height="48" rx="11" className="fill-highlight" stroke="currentColor" strokeWidth="4.5" />
        <text x="100" y="104" textAnchor="middle" fontSize="16" fontWeight={700} fill="currentColor" className="font-mono">
          {legend}
        </text>
      </>
    )
  }
  if (icon === "brain") {
    return (
      <>
        <path
          d="M98 70c-6-8-20-6-22 4-12 0-18 14-10 24-6 10 0 24 12 24 2 10 16 12 20 4Zm4 0c6-8 20-6 22 4 12 0 18 14 10 24 6 10 0 24-12 24-2 10-16 12-20 4Z"
          className="fill-highlight"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M100 72v56M84 88c5 3 7 7 4 12M116 88c-5 3-7 7-4 12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </>
    )
  }
  return <path d="M100 64c4 20 8 24 28 28-20 4-24 8-28 28-4-20-8-24-28-28 20-4 24-8 28-28Z" fill="currentColor" className="fill-highlight" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
}

function StickerBadge({ sticker, index, size, className }: { sticker: MorphSticker; index: number; size: keyof typeof BADGE_SIZES; className?: string }) {
  const rawId = React.useId()
  const pathId = "badge-ring-" + rawId.replace(/[^a-zA-Z0-9]/g, "")
  const ring = (sticker.label + " ✦ ").repeat(2).toUpperCase()
  const shape = BADGE_SHAPES[index % 4] ?? "wave"
  const blobClass = sticker.tone === "ink" ? "fill-foreground" : sticker.tone === "mint" ? "fill-secondary" : "fill-background"
  const inkClass = sticker.tone === "ink" ? "text-background" : "text-foreground"
  return (
    <div className={cx("shrink-0", BADGE_SIZES[size], inkClass, className)} aria-hidden>
      <svg viewBox="0 0 200 200" className="size-full drop-shadow-[3px_4px_0_var(--foreground)]">
        <path d={scallopedPath(shape)} className={cx(blobClass, "stroke-current")} strokeWidth="3.5" strokeLinejoin="round" />
        <defs>
          <path id={pathId} d="M100 100 m-66 0 a66 66 0 1 1 132 0 a66 66 0 1 1 -132 0" fill="none" />
        </defs>
        <text className="fill-current font-mono" fontSize="12.5" letterSpacing="2.4">
          <textPath href={"#" + pathId} startOffset="0">
            {ring}
          </textPath>
        </text>
        <g transform="translate(100 100) scale(0.9) translate(-100 -100)">
          <StickerBadgeIcon icon={sticker.icon} label={sticker.label} />
        </g>
      </svg>
    </div>
  )
}

const PILE_ROTATIONS = [
  "-rotate-[10deg]",
  "rotate-[3deg]",
  "-rotate-[2deg]",
  "-rotate-[5deg]",
  "rotate-[4deg]",
  "rotate-[4deg]",
  "-rotate-[4deg]",
  "rotate-[4deg]",
  "-rotate-[8deg]",
  "rotate-[3deg]",
  "-rotate-[5deg]",
  "rotate-[5deg]",
]

const BADGE_ROTATIONS = ["rotate-[3deg]", "-rotate-[4deg]", "rotate-0", "rotate-[5deg]"]

/** The footer's pile of sticker pills and badges (the resting state of the GravityPlayground component). */
export function MorphStickerPile({ pile }: { pile: MorphPile }) {
  const pills = pile.stickers.filter((sticker) => sticker.kind === "pill")
  const badges = pile.stickers.filter((sticker) => sticker.kind === "badge")
  return (
    <div className="relative w-full">
      <Reveal variant="up" as="p" className={cx(MICRO, "text-highlight-foreground/80")}>
        {pile.hint}
      </Reveal>
      {badges.length > 0 ? (
        <Reveal variant="fade" delay={0.08} className="mt-4 flex flex-wrap items-start justify-center gap-x-4 gap-y-2 md:gap-x-8 xl:gap-x-12">
          {badges.map((sticker, index) => (
            <StickerBadge
              key={sticker.label}
              sticker={sticker}
              index={index}
              size="lg"
              className={cx("my-1", BADGE_ROTATIONS[index % BADGE_ROTATIONS.length])}
            />
          ))}
        </Reveal>
      ) : null}
      {pills.length > 0 ? (
        <Stagger
          className="mx-auto mt-3 flex w-full max-w-[1080px] flex-wrap items-center justify-center gap-x-2 px-1 md:mt-4"
          stagger={0.035}
        >
          {pills.map((sticker, index) => (
            <StaggerItem
              key={sticker.label}
              variant="scale"
              className={cx("my-2 md:my-2.5", PILE_ROTATIONS[index % PILE_ROTATIONS.length])}
            >
              <StickerPill sticker={sticker} size="lg" />
            </StaggerItem>
          ))}
        </Stagger>
      ) : null}
    </div>
  )
}
/* --------------------------------------------------------------- footer */

function FooterColumn({ column }: { column: MorphFooterColumn }) {
  return (
    <div className="flex flex-col gap-2">
      <p className={cx(MICRO, "text-highlight-foreground/70")}>{column.title}</p>
      {column.body ? <p className={MICRO}>{column.body}</p> : null}
      {column.links && column.links.length > 0 ? (
        <p className={cx(MICRO, "flex flex-wrap items-center gap-x-1.5 gap-y-1")}>
          {column.links.map((link, index) => (
            <span key={link.href} className="inline-flex items-center gap-1.5">
              {index > 0 ? <span aria-hidden>·</span> : null}
              <TemplateLink
                href={link.href}
                className="underline decoration-1 underline-offset-2 transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </TemplateLink>
            </span>
          ))}
        </p>
      ) : null}
    </div>
  )
}

export function MorphFooter() {
  const { content } = useTemplate()
  const marquee = slotList<string>(content, "footer.marquee")
  const columns = slotList<MorphFooterColumn>(content, "footer.columns")
  const pile = slotObject<MorphPile>(content, "footer.pile")
  const contact = slotObject<MorphLink>(content, "footer.contact")
  const backToTop = slotString(content, "footer.backToTop", "Back to top ↑")
  const credit = slotString(content, "footer.credit", "© 2026 SKN®")
  const stairPattern = slotList<string>(content, "footer.stairPattern")
  return (
    <footer className="relative w-full bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1200px]">
        <PixelStairEdge pattern={stairPattern} />
        <div className="relative flex flex-col items-center gap-7 overflow-hidden bg-highlight pb-8 pt-8 text-highlight-foreground md:gap-10 md:pb-10 md:pt-12">
          <Reveal variant="up" className="w-full">
            <Marquee speed={42} gap={48} className="w-full pb-2 md:pb-5">
              {marquee.map((text, index) => (
                <span
                  key={index}
                  className="whitespace-nowrap font-heading uppercase leading-[1.1] tracking-[-0.02em] text-[2.625rem] md:text-[4.5rem] xl:text-[6.5rem]"
                >
                  {text}
                </span>
              ))}
            </Marquee>
          </Reveal>
          <div className="flex w-full max-w-[1440px] flex-col gap-7 px-4 md:gap-8 md:px-6">
            <div aria-hidden className="h-px w-full bg-highlight-foreground" />
            <Stagger className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4" stagger={0.05}>
              {columns.map((column) => (
                <StaggerItem key={column.title} variant="up">
                  <FooterColumn column={column} />
                </StaggerItem>
              ))}
            </Stagger>
            {pile ? <MorphStickerPile pile={pile} /> : null}
            {contact ? (
              <Reveal variant="up" className="w-full">
                <TemplateLink
                  href={contact.href}
                  className="group inline-flex max-w-full font-heading text-[1.3125rem] leading-[1.1] tracking-[-0.02em] text-highlight-foreground underline decoration-[2px] underline-offset-[0.16em] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-[2.75rem] md:decoration-[3px] xl:text-[4rem]"
                >
                  {contact.label}
                </TemplateLink>
              </Reveal>
            ) : null}
            <div className={cx(MICRO, "flex w-full items-center justify-between gap-4")}>
              <p>{credit}</p>
              <button
                type="button"
                onClick={(event) => scrollToTop(event.currentTarget, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth")}
                className="uppercase underline-offset-4 transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {backToTop}
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}