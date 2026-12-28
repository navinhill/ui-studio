"use client"

/**
 * @navin_hill/ui-studio-motion/react — curated motion components for ui-studio templates and blocks.
 * Every component honours `prefers-reduced-motion` and renders plain markup when motion is reduced.
 * Eases / durations mirror the Framer motion audit in `catalog.ts`.
 */
import * as React from "react"
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, type TargetAndTransition, type Transition, type Variants } from "motion/react"

/* ------------------------------------------------------------------ tokens */

export const MOTION_EASES = {
  outExpo: [0.16, 1, 0.3, 1],
  outQuint: [0.22, 1, 0.36, 1],
  outQuad: [0.2, 0.85, 0.28, 1],
  standard: [0.2, 0, 0, 1],
  inOut: [0.44, 0, 0.56, 1],
  inOutSine: [0.45, 0, 0.55, 1],
} as const

export type MotionEaseName = keyof typeof MOTION_EASES
export type EaseInput = MotionEaseName | readonly number[]

type EaseTuple = [number, number, number, number]
function easeOf(easing: EaseInput | undefined): EaseTuple {
  if (Array.isArray(easing)) return [easing[0] ?? 0, easing[1] ?? 0, easing[2] ?? 1, easing[3] ?? 1]
  const named = MOTION_EASES[(easing as MotionEaseName | undefined) ?? "outQuint"] ?? MOTION_EASES.outQuint
  return [named[0], named[1], named[2], named[3]]
}

/* --------------------------------------------------------------- utilities */

const MOTION_TAGS = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  header: motion.header,
  footer: motion.footer,
  nav: motion.nav,
  span: motion.span,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  figure: motion.figure,
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  h4: motion.h4,
  blockquote: motion.blockquote,
} as const

export type MotionTag = keyof typeof MOTION_TAGS

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x
      if (Math.abs(err) < 1e-5) break
      const d = sampleDX(t)
      if (Math.abs(d) < 1e-6) break
      t -= err / d
    }
    t = Math.min(1, Math.max(0, t))
    return sampleY(t)
  }
}

/* ----------------------------------------------------------------- Reveal */

export type RevealVariant = "up" | "fade" | "scale" | "left" | "right" | "blur" | "rise"

export interface RevealProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Visual recipe: rise (inView), mount entrance, fade, scale, left/right slide, blur. */
  variant?: RevealVariant
  trigger?: "inView" | "mount"
  /** Seconds. */
  delay?: number
  /** Seconds. Defaults: 0.9 (inView), 1.5 (mount rise). */
  duration?: number
  /** Pixels for slide/rise variants. */
  distance?: number
  /** Starting scale for the `scale` variant. */
  scale?: number
  easing?: EaseInput
  /** Viewport amount required before revealing (0–1 or px). */
  amount?: number
  once?: boolean
  as?: MotionTag
  children?: React.ReactNode
}

function revealFrom(variant: RevealVariant, distance: number, scale: number): TargetAndTransition {
  switch (variant) {
    case "fade": return { opacity: 0 }
    case "scale": return { opacity: 0, scale }
    case "left": return { opacity: 0, x: -distance }
    case "right": return { opacity: 0, x: distance }
    case "blur": return { opacity: 0, y: Math.min(distance, 16), filter: "blur(10px)" }
    case "rise": return { opacity: 0, y: distance }
    case "up":
    default: return { opacity: 0, y: distance }
  }
}

function revealedTo(from: object): TargetAndTransition {
  const to: Record<string, unknown> = { opacity: 1 }
  if ("x" in from) to.x = 0
  if ("y" in from) to.y = 0
  if ("scale" in from) to.scale = 1
  if ("filter" in from) to.filter = "blur(0px)"
  return to as TargetAndTransition
}

export function Reveal({
  variant = "up",
  trigger = "inView",
  delay = 0,
  duration,
  distance = 20,
  scale = 0.94,
  easing = "outQuint",
  amount = 0.25,
  once = true,
  as = "div",
  children,
  ...rest
}: RevealProps) {
  const reduce = useReducedMotion()
  const Tag = (MOTION_TAGS[as] ?? MOTION_TAGS.div) as typeof motion.div
  const from = revealFrom(variant, distance, scale)
  const to = revealedTo(from)
  if (reduce) return React.createElement(as, rest as React.HTMLAttributes<HTMLElement>, children)
  if (trigger === "mount") {
    const transition: Transition =
      variant === "rise"
        ? { type: "spring", duration: duration ?? 1.5, bounce: 0, delay }
        : { duration: duration ?? 0.9, ease: easeOf(easing), delay }
    return (
      <Tag {...(rest as React.ComponentProps<typeof motion.div>)} initial={from} animate={to} transition={transition}>
        {children}
      </Tag>
    )
  }
  const transition: Transition = { duration: duration ?? 0.9, ease: easeOf(easing), delay }
  return (
    <Tag {...(rest as React.ComponentProps<typeof motion.div>)} initial={from} whileInView={to} viewport={{ once, amount }} transition={transition}>
      {children}
    </Tag>
  )
}

/* ---------------------------------------------------------------- Stagger */

export interface StaggerProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Seconds between children. */
  stagger?: number
  delay?: number
  amount?: number
  once?: boolean
  as?: MotionTag
  children?: React.ReactNode
}

export function Stagger({ stagger = 0.08, delay = 0, amount = 0.2, once = true, as = "div", children, ...rest }: StaggerProps) {
  const reduce = useReducedMotion()
  if (reduce) return React.createElement(as, rest as React.HTMLAttributes<HTMLElement>, children)
  const Tag = (MOTION_TAGS[as] ?? MOTION_TAGS.div) as typeof motion.div
  return (
    <Tag
      {...(rest as React.ComponentProps<typeof motion.div>)}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {children}
    </Tag>
  )
}

export interface StaggerItemProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  variant?: RevealVariant
  distance?: number
  scale?: number
  duration?: number
  easing?: EaseInput
  as?: MotionTag
  children?: React.ReactNode
}

export function StaggerItem({ variant = "up", distance = 20, scale = 0.94, duration = 0.7, easing = "outQuint", as = "div", children, ...rest }: StaggerItemProps) {
  const reduce = useReducedMotion()
  if (reduce) return React.createElement(as, rest as React.HTMLAttributes<HTMLElement>, children)
  const Tag = (MOTION_TAGS[as] ?? MOTION_TAGS.div) as typeof motion.div
  const from = revealFrom(variant, distance, scale)
  const to = revealedTo(from)
  return (
    <Tag
      {...(rest as React.ComponentProps<typeof motion.div>)}
      variants={{ hidden: from, show: { ...to, transition: { duration, ease: easeOf(easing) } } }}
    >
      {children}
    </Tag>
  )
}

/* -------------------------------------------------------------- TextReveal */

export interface TextRevealProps {
  text: string
  /** Token granularity. */
  by?: "word" | "char" | "line"
  as?: MotionTag
  trigger?: "inView" | "mount"
  /** Seconds before the first token. */
  delay?: number
  /** Seconds between tokens. */
  stagger?: number
  /** Starting y offset (px). */
  y?: number
  /** Starting blur (px). */
  blur?: number
  /** Seconds per token. */
  duration?: number
  easing?: EaseInput
  once?: boolean
  amount?: number
  className?: string
  style?: React.CSSProperties
}

export function TextReveal({
  text,
  by = "word",
  as = "span",
  trigger = "inView",
  delay = 0,
  stagger = 0.06,
  y = 14,
  blur = 6,
  duration = 0.7,
  easing = "outQuint",
  once = true,
  amount = 0.3,
  className,
  style,
}: TextRevealProps) {
  const reduce = useReducedMotion()
  if (reduce) return React.createElement(as, { className, style }, text)
  const Tag = (MOTION_TAGS[as] ?? MOTION_TAGS.span) as typeof motion.span
  const lines = text.split("\n")
  const itemVariants: Variants = {
    hidden: { opacity: 0, y, filter: `blur(${blur}px)` },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration, ease: easeOf(easing) } },
  }
  const nodes: React.ReactNode[] = []
  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) nodes.push(<br key={`br-${lineIndex}`} />)
    if (by === "line") {
      nodes.push(
        <motion.span key={`line-${lineIndex}`} variants={itemVariants} style={{ display: "block" }}>
          {line}
        </motion.span>,
      )
      return
    }
    if (by === "char") {
      Array.from(line).forEach((ch, i) => {
        nodes.push(
          <motion.span key={`c-${lineIndex}-${i}`} variants={itemVariants} style={{ display: "inline-block", whiteSpace: "pre" }}>
            {ch === " " ? "\u00A0" : ch}
          </motion.span>,
        )
      })
      return
    }
    const words = line.split(" ").filter((w) => w.length > 0)
    words.forEach((word, i) => {
      if (i > 0) nodes.push(" ")
      nodes.push(
        <motion.span key={`w-${lineIndex}-${i}`} variants={itemVariants} style={{ display: "inline-block", whiteSpace: "pre" }}>
          {word}
        </motion.span>,
      )
    })
  })
  const container: Variants = { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }
  const motionProps = trigger === "mount"
    ? { initial: "hidden" as const, animate: "show" as const }
    : { initial: "hidden" as const, whileInView: "show" as const, viewport: { once, amount } }
  return (
    <Tag {...(motionProps as React.ComponentProps<typeof motion.span>)} variants={container} className={className} style={style}>
      {nodes}
    </Tag>
  )
}

/* ----------------------------------------------------------------- Marquee */

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Scroll speed in pixels per second. */
  speed?: number
  direction?: "left" | "right"
  pauseOnHover?: boolean
  /** Gap between items and between repetitions (px). */
  gap?: number
  children?: React.ReactNode
}

export function Marquee({ children, speed = 45, direction = "left", pauseOnHover = true, gap = 32, className, style, ...rest }: MarqueeProps) {
  const reduce = useReducedMotion()
  const outerRef = React.useRef<HTMLDivElement>(null)
  const trackRef = React.useRef<HTMLDivElement>(null)
  const unitRef = React.useRef<HTMLDivElement>(null)
  const [copies, setCopies] = React.useState(2)
  const speedRef = React.useRef(1)
  const hoverRef = React.useRef(false)
  const offsetRef = React.useRef(0)

  React.useLayoutEffect(() => {
    const outer = outerRef.current
    const unit = unitRef.current
    if (!outer || !unit) return
    const measure = () => {
      const unitWidth = unit.getBoundingClientRect().width
      if (unitWidth > 0) setCopies(Math.max(2, Math.ceil(outer.clientWidth / unitWidth) + 1))
    }
    measure()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(measure)
    ro.observe(outer)
    ro.observe(unit)
    return () => ro.disconnect()
  }, [children, gap])

  React.useEffect(() => {
    if (reduce) return
    const track = trackRef.current
    const unit = unitRef.current
    if (!track || !unit) return
    let raf = 0
    let last = 0
    const tick = (now: number) => {
      if (!last) last = now
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      const target = pauseOnHover && hoverRef.current ? 0 : 1
      speedRef.current += (target - speedRef.current) * (1 - Math.exp(-dt / 0.18))
      const distance = unit.getBoundingClientRect().width
      if (distance > 0) {
        offsetRef.current = (offsetRef.current + dt * speed * speedRef.current) % distance
        const x = direction === "right" ? offsetRef.current - distance : -offsetRef.current
        track.style.transform = `translate3d(${x}px,0,0)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduce, speed, direction, gap, pauseOnHover, copies])

  const unitStyle: React.CSSProperties = { display: "flex", alignItems: "center", gap: `${gap}px`, paddingRight: `${gap}px`, flex: "none" }
  return (
    <div
      ref={outerRef}
      {...rest}
      className={className}
      style={{ overflow: "hidden", ...style }}
      onMouseEnter={(event) => {
        hoverRef.current = true
        rest.onMouseEnter?.(event)
      }}
      onMouseLeave={(event) => {
        hoverRef.current = false
        rest.onMouseLeave?.(event)
      }}
    >
      <div ref={trackRef} style={{ display: "flex", width: "max-content", willChange: "transform" }}>
        {Array.from({ length: copies }).map((_, index) => (
          <div key={index} ref={index === 0 ? unitRef : undefined} aria-hidden={index > 0 ? true : undefined} style={unitStyle}>
            {children}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ CircularText */

export interface CircularTextProps {
  text: string
  /** How many times the text repeats around the ring. */
  repeat?: number
  uppercase?: boolean
  fontSize?: number
  fontWeight?: number | string
  fontFamily?: string
  letterSpacing?: number
  color?: string
  /** Seconds per full turn. */
  duration?: number
  direction?: "clockwise" | "counter"
  pauseOnHover?: boolean
  /** Seconds to ease down/up when hovering. */
  easeTime?: number
  className?: string
  style?: React.CSSProperties
  /** Content rendered in the centre of the ring. */
  children?: React.ReactNode
}

export function CircularText({
  text,
  repeat = 2,
  uppercase = true,
  fontSize = 20,
  fontWeight = 500,
  fontFamily,
  letterSpacing = 0,
  color = "currentColor",
  duration = 18,
  direction = "clockwise",
  pauseOnHover = true,
  easeTime = 0.6,
  className,
  style,
  children,
}: CircularTextProps) {
  const reactId = React.useId()
  const uid = reactId.replace(/:/g, "")
  const innerRef = React.useRef<HTMLDivElement>(null)
  const spinRef = React.useRef<HTMLDivElement>(null)
  const textRef = React.useRef<SVGTextElement>(null)
  const hoverRef = React.useRef(false)
  const angleRef = React.useRef(0)
  const speedRef = React.useRef(1)
  const extraRef = React.useRef(0)
  const [size, setSize] = React.useState(160)
  const [extra, setExtra] = React.useState(0)
  const reduce = useReducedMotion()

  const unit = text.trim()
  const content = Array.from({ length: Math.max(1, Math.round(repeat)) }, () => unit).join(" ")
  const label = uppercase ? content.toUpperCase() : content

  React.useLayoutEffect(() => {
    const el = innerRef.current
    if (!el) return
    const measure = () => {
      const rect = el.getBoundingClientRect()
      const next = Math.min(el.offsetWidth || rect.width, el.offsetHeight || rect.height)
      if (next > 0) setSize((prev) => (Math.abs(prev - next) > 0.5 ? next : prev))
    }
    measure()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const radius = Math.max(10, size / 2 - fontSize * 0.9)
  const circumference = 2 * Math.PI * radius
  const path = `M ${size / 2} ${size / 2 - radius} a ${radius} ${radius} 0 1 1 0 ${radius * 2} a ${radius} ${radius} 0 1 1 0 ${-radius * 2}`

  React.useLayoutEffect(() => {
    const el = textRef.current
    if (!el || !label.length) return
    let cancelled = false
    const fit = () => {
      if (cancelled || !textRef.current) return
      try {
        const measured = textRef.current.getComputedTextLength()
        if (!measured) return
        const natural = measured - extraRef.current * label.length
        const next = (circumference - natural) / label.length
        if (Number.isFinite(next) && Math.abs(next - extraRef.current) > 0.01) {
          extraRef.current = next
          setExtra(next)
        }
      } catch {
        /* getComputedTextLength is unavailable in some test renderers */
      }
    }
    fit()
    const fonts = typeof document !== "undefined" ? document.fonts : undefined
    if (fonts?.ready) fonts.ready.then(fit).catch(() => {})
    return () => {
      cancelled = true
    }
  }, [label, circumference, fontSize, letterSpacing, fontFamily, fontWeight])

  React.useEffect(() => {
    const spin = spinRef.current
    if (!spin) return
    if (reduce || duration <= 0) {
      spin.style.transform = "rotate(0deg)"
      return
    }
    const sign = direction === "counter" ? -1 : 1
    let raf = 0
    let last = 0
    const tick = (now: number) => {
      if (!last) last = now
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      const target = pauseOnHover && hoverRef.current ? 0 : 1
      const tau = Math.max(0.01, easeTime / 3)
      speedRef.current += (target - speedRef.current) * (1 - Math.exp(-dt / tau))
      if (Math.abs(speedRef.current - target) < 0.001) speedRef.current = target
      angleRef.current = (angleRef.current + sign * speedRef.current * dt * (360 / duration)) % 360
      spin.style.transform = `rotate(${angleRef.current}deg)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduce, duration, direction, pauseOnHover, easeTime])

  return (
    <div
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", boxSizing: "border-box", ...style }}
      onMouseEnter={() => {
        hoverRef.current = true
      }}
      onMouseLeave={() => {
        hoverRef.current = false
      }}
    >
      <div ref={innerRef} style={{ position: "relative", width: "100%", height: "100%" }}>
        <div
          ref={spinRef}
          style={{
            position: "absolute",
            width: size,
            height: size,
            left: "50%",
            top: "50%",
            marginLeft: -size / 2,
            marginTop: -size / 2,
            transformOrigin: "50% 50%",
            willChange: "transform",
          }}
        >
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block", overflow: "visible" }} role="img" aria-label={content}>
            <defs>
              <path id={`ring-${uid}`} d={path} fill="none" />
            </defs>
            <text
              ref={textRef}
              fill={color}
              style={{
                fontFamily,
                fontSize,
                fontWeight,
                letterSpacing: letterSpacing + extra,
                whiteSpace: "pre",
                lineHeight: 1,
              }}
            >
              <textPath href={`#ring-${uid}`} startOffset="0">
                {label}
              </textPath>
            </text>
          </svg>
        </div>
        {children ? (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>{children}</div>
        ) : null}
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- Counter */

export interface CounterProps {
  value: number
  from?: number
  /** Seconds. */
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  /** Thousands separator. */
  separator?: boolean
  trigger?: "inView" | "mount"
  easing?: EaseInput
  className?: string
  style?: React.CSSProperties
}

export function Counter({
  value,
  from = 0,
  duration = 1.6,
  decimals = 0,
  prefix = "",
  suffix = "",
  separator = true,
  trigger = "inView",
  easing = "outExpo",
  className,
  style,
}: CounterProps) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const [display, setDisplay] = React.useState<number>(reduce ? value : from)
  const startedRef = React.useRef(false)

  React.useEffect(() => {
    if (reduce) {
      setDisplay(value)
      return
    }
    if (startedRef.current) return
    if (trigger === "inView" && !inView) return
    startedRef.current = true
    const curve = bezier(...(easeOf(easing) as [number, number, number, number]))
    let raf = 0
    let startTime = 0
    const tick = (now: number) => {
      if (!startTime) startTime = now
      const progress = Math.min(1, (now - startTime) / 1000 / Math.max(0.001, duration))
      setDisplay(from + (value - from) * curve(progress))
      if (progress < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, reduce, value, from, duration, easing, trigger])

  const format = (n: number) => {
    const fixed = n.toFixed(decimals)
    const [integer = "0", fraction] = fixed.split(".")
    const grouped = separator ? integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : integer
    return `${prefix}${grouped}${fraction ? "." + fraction : ""}${suffix}`
  }

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums", ...style }} aria-label={format(value)}>
      {format(display)}
    </span>
  )
}

/* ---------------------------------------------------------- ScrollProgress */

export interface ScrollProgressProps {
  className?: string
  style?: React.CSSProperties
}

export function ScrollProgress({ className, style }: ScrollProgressProps) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden
      className={className}
      style={{
        position: "fixed",
        insetInline: 0,
        top: 0,
        height: 3,
        transformOrigin: "0% 50%",
        scaleX,
        background: "var(--primary)",
        zIndex: 60,
        ...style,
      }}
    />
  )
}

/* --------------------------------------------------------------- Parallax */

export interface ParallaxProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Positive values drift slower than scroll, larger values drift more. */
  speed?: number
  children?: React.ReactNode
}

export function Parallax({ speed = 0.2, children, className, style, ...rest }: ParallaxProps) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const range = speed * 160
  const y = useTransform(scrollYProgress, [0, 1], [range, -range])
  if (reduce) {
    return (
      <div ref={ref} {...rest} className={className} style={style}>
        {children}
      </div>
    )
  }
  return (
    <motion.div ref={ref} {...(rest as React.ComponentProps<typeof motion.div>)} className={className} style={{ ...style, y }}>
      {children}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ Float */

export interface FloatProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Peak travel in px (archive default: 8px upward). */
  amplitude?: number
  /** Seconds for one leg of the mirrored loop (one direction). */
  duration?: number
  /** Optional gentle rotation in degrees at the peak. */
  rotate?: number
  children?: React.ReactNode
}

/** Ambient mirrored loop — ported from the archive's dominant loopEffect (y -8px mirror, 2.4s in-out-sine). */
export function Float({ amplitude = 8, duration = 2.4, rotate = 0, children, className, style, ...rest }: FloatProps) {
  const reduce = useReducedMotion()
  if (reduce) {
    return (
      <div {...rest} className={className} style={style}>
        {children}
      </div>
    )
  }
  return (
    <motion.div
      {...(rest as React.ComponentProps<typeof motion.div>)}
      className={className}
      style={style}
      animate={{ y: [0, -Math.abs(amplitude), 0], ...(rotate ? { rotate: [0, rotate, 0] } : {}) }}
      transition={{ duration: Math.max(0.4, duration) * 2, ease: [0.45, 0, 0.55, 1], repeat: Infinity }}
    >
      {children}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ Grain */

export interface GrainProps extends Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>, "children"> {
  /** Overlay opacity (0–1). */
  opacity?: number
  /** Share of dark pixels per noise tile (0–1). */
  density?: number
  /** Tile swaps per second while animating. */
  fps?: number
  /** Pixel scale of the noise (1–4). */
  scale?: number
  /** Number of noise tiles cycled through. */
  frames?: number
  /** Blend mode against the page. */
  blend?: React.CSSProperties["mixBlendMode"]
  /** Pin to the viewport (`fixed`) instead of the positioned parent (`absolute`). */
  fixed?: boolean
}

/**
 * Ambient film grain — animated noise tiles over the page at low opacity (Morph `GrainOverlay`).
 * Draws one static frame and stops when the user prefers reduced motion.
 */
export function Grain({ opacity = 0.05, density = 0.14, fps = 12, scale = 1.4, frames = 6, blend = "multiply", fixed = false, className, style, ...rest }: GrainProps) {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    let patterns: CanvasPattern[] = []
    let frame = 0
    let timer = 0
    let resizeTimer = 0
    const tileSize = 256
    const build = () => {
      patterns = []
      const count = Math.max(1, Math.min(12, Math.round(frames)))
      for (let f = 0; f < count; f++) {
        const tile = document.createElement("canvas")
        tile.width = tile.height = tileSize
        const tctx = tile.getContext("2d")
        if (!tctx) continue
        const img = tctx.createImageData(tileSize, tileSize)
        const px = new Uint32Array(img.data.buffer)
        px.fill(0xffffffff)
        for (let i = 0; i < px.length; i++) {
          if (Math.random() < density) px[i] = 0xff000000
          else if (Math.random() < density * 0.25) px[i] = 0xff888888
        }
        tctx.putImageData(img, 0, 0)
        const pattern = ctx.createPattern(tile, "repeat")
        if (pattern) patterns.push(pattern)
      }
    }
    const draw = () => {
      if (!patterns.length) return
      ctx.save()
      ctx.scale(scale, scale)
      ctx.fillStyle = patterns[frame % patterns.length]!
      ctx.fillRect(0, 0, canvas.width / scale, canvas.height / scale)
      ctx.restore()
      if (reduce) return
      frame += 1
      timer = window.setTimeout(draw, 1000 / Math.max(1, fps))
    }
    const resize = () => {
      window.clearTimeout(timer)
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      build()
      draw()
    }
    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(resize, 160)
    }
    const onVisibility = () => {
      window.clearTimeout(timer)
      if (document.visibilityState !== "hidden") draw()
    }
    resize()
    window.addEventListener("resize", onResize)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(resizeTimer)
      window.removeEventListener("resize", onResize)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [density, fps, scale, frames, reduce])
  return (
    <canvas
      ref={ref}
      aria-hidden
      {...rest}
      className={className}
      style={{
        position: fixed ? "fixed" : "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity,
        mixBlendMode: blend,
        ...style,
      }}
    />
  )
}

/* -------------------------------------------------------------- PixelWipe */

type PixelWipePhase = "idle" | "opening" | "covered" | "closing"

export interface PixelWipeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** When true the cells cover the viewport; flip to false to clear them. */
  active: boolean
  /** Column count; rows follow the viewport aspect ratio. */
  cols?: number
  /** Seconds for the bottom-to-top sweep. */
  spread?: number
  /** Seconds to wait after the sweep before signalling `onCovered`. */
  hold?: number
  /** Cell colour (CSS colour or theme token, e.g. `var(--highlight)`). */
  color?: string
  /** Fires once the viewport is fully covered. */
  onCovered?: () => void
  /** Fires once the overlay has fully cleared. */
  onCleared?: () => void
  /** Stacking order of the fixed overlay. */
  zIndex?: number
}

/**
 * Pixel-block page-transition curtain (Morph `PixelWipe`): cells fill bottom-to-top with jitter, hold while the
 * host navigates, then clear. Controlled through `active`; skipped entirely under reduced motion.
 */
export function PixelWipe({ active, cols = 14, spread = 0.6, hold = 0.05, color = "var(--highlight)", onCovered, onCleared, zIndex = 80, className, style, ...rest }: PixelWipeProps) {
  const reduce = useReducedMotion()
  const [rows, setRows] = React.useState(8)
  const [phase, setPhase] = React.useState<PixelWipePhase>("idle")
  const [shown, setShown] = React.useState(false)
  const coveredRef = React.useRef(onCovered)
  const clearedRef = React.useRef(onCleared)
  coveredRef.current = onCovered
  clearedRef.current = onCleared

  React.useEffect(() => {
    const measure = () => setRows(Math.max(3, Math.round((window.innerHeight / Math.max(1, window.innerWidth)) * cols)))
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [cols])

  const delays = React.useMemo(() => {
    const out: number[] = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const fromBottom = (rows - 1 - r) / Math.max(rows - 1, 1)
        const jitter = (((r + 1) * 29 + (c + 1) * 13) % 10) / 10
        out.push(fromBottom * spread * 0.75 + jitter * spread * 0.25)
      }
    }
    return out
  }, [rows, cols, spread])
  const clearDelays = React.useMemo(() => {
    const out: number[] = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const fromTop = r / Math.max(rows - 1, 1)
        const jitter = (((r + 3) * 17 + (c + 1) * 11) % 10) / 10
        out.push(fromTop * spread * 0.75 + jitter * spread * 0.25)
      }
    }
    return out
  }, [rows, cols, spread])

  React.useEffect(() => {
    if (reduce) {
      setPhase("idle")
      if (active) coveredRef.current?.()
      return
    }
    if (active) {
      setPhase("opening")
      setShown(false)
      const raf = requestAnimationFrame(() => setShown(true))
      const coveredTimer = window.setTimeout(() => {
        setPhase("covered")
        coveredRef.current?.()
      }, (spread + hold) * 1000 + 60)
      return () => {
        cancelAnimationFrame(raf)
        window.clearTimeout(coveredTimer)
      }
    }
    if (phase === "idle") return
    setPhase("closing")
    setShown(false)
    const clearedTimer = window.setTimeout(() => {
      setPhase("idle")
      clearedRef.current?.()
    }, spread * 1000 + 80)
    return () => window.clearTimeout(clearedTimer)
    // `phase` is intentionally read at the moment `active` changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reduce, spread, hold])

  if (reduce || phase === "idle") return null
  return (
    <div
      aria-hidden
      {...rest}
      className={className}
      style={{ position: "fixed", inset: 0, zIndex, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, pointerEvents: "none", ...style }}
    >
      {Array.from({ length: rows * cols }).map((_, index) => (
        <span
          key={index}
          style={{
            display: "block",
            background: color,
            opacity: shown ? 1 : 0,
            transform: shown ? "scale(1)" : "scale(0.72)",
            transition: `opacity 200ms linear, transform 260ms cubic-bezier(0.16, 1, 0.3, 1)`,
            transitionDelay: `${(shown ? delays[index] : clearDelays[index]) ?? 0}s`,
          }}
        />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------- Handwriting */

export interface HandwritingProps extends Omit<React.SVGAttributes<SVGSVGElement>, "d"> {
  /** Single SVG path `d` string or array of strokes drawn sequentially. */
  d: string | readonly string[]
  viewBox?: string
  duration?: number
  delay?: number
  strokeWidth?: number
  color?: string
  easing?: EaseInput
  once?: boolean
  label?: string
}

/**
 * SVG path stroke-draw reveal harvested from Framer `Handwriting.tsx` (`wedding`).
 * Renders static strokes immediately when `prefers-reduced-motion` is enabled.
 */
export function Handwriting({
  d,
  viewBox = "0 0 320 96",
  duration = 1.4,
  delay = 0,
  strokeWidth = 2,
  color = "currentColor",
  easing = "outQuint",
  once = true,
  label,
  className,
  style,
  ...rest
}: HandwritingProps) {
  const reduce = useReducedMotion()
  const paths = Array.isArray(d) ? d : [d]
  const ease = easeOf(easing)
  const perStroke = duration / Math.max(1, paths.length)

  return (
    <svg
      viewBox={viewBox}
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={style}
      {...rest}
    >
      {paths.map((segment, index) =>
        reduce ? (
          <path
            key={index}
            d={segment}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <motion.path
            key={index}
            d={segment}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0.25 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once, amount: 0.25 }}
            transition={{
              duration: perStroke,
              delay: delay + index * perStroke * 0.72,
              ease: [...ease],
            }}
          />
        ),
      )}
    </svg>
  )
}

/* ------------------------------------------------------------ ImageCurtain */

export interface ImageCurtainProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: "up" | "down" | "left" | "right"
  color?: string
  duration?: number
  delay?: number
  easing?: EaseInput
  once?: boolean
  children?: React.ReactNode
}

/**
 * Masked curtain wipe that unveils media smoothly on scroll.
 * Harvested from `Alba` ScrollReveal + Framer archive `TwoStyleReveal` / `PhotoCurtain`.
 */
export function ImageCurtain({
  direction = "up",
  color = "var(--background)",
  duration = 0.85,
  delay = 0,
  easing = "outExpo",
  once = true,
  className,
  style,
  children,
  ...rest
}: ImageCurtainProps) {
  const reduce = useReducedMotion()
  const ease = easeOf(easing)

  if (reduce) {
    return (
      <div className={className} style={{ position: "relative", overflow: "hidden", ...style }} {...rest}>
        {children}
      </div>
    )
  }

  const origin =
    direction === "up"
      ? "top center"
      : direction === "down"
        ? "bottom center"
        : direction === "left"
          ? "left center"
          : "right center"
  const axis = direction === "up" || direction === "down" ? { scaleY: 0 } : { scaleX: 0 }

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", ...style }} {...rest}>
      {children}
      <motion.div
        aria-hidden
        initial={direction === "up" || direction === "down" ? { scaleY: 1 } : { scaleX: 1 }}
        whileInView={axis}
        viewport={{ once, amount: 0.2 }}
        transition={{ duration, delay, ease: [...ease] }}
        style={{
          position: "absolute",
          inset: 0,
          background: color,
          transformOrigin: origin,
          pointerEvents: "none",
        }}
      />
    </div>
  )
}

/* --------------------------------------------------------------- HoverLift */

export interface HoverLiftProps extends React.HTMLAttributes<HTMLDivElement> {
  y?: number
  scale?: number
  tapScale?: number
  duration?: number
  easing?: EaseInput
  children?: React.ReactNode
}

/**
 * Subtle lift & scale micro-interaction covering the 1,979 hoverEffect + 519 tapEffect
 * signatures audited in the 57-project Framer archive.
 */
export function HoverLift({
  y = -4,
  scale = 1.01,
  tapScale = 0.99,
  duration = 0.24,
  easing = "outQuad",
  className,
  style,
  children,
  ...rest
}: HoverLiftProps) {
  const reduce = useReducedMotion()
  if (reduce) {
    return (
      <div className={className} style={style} {...rest}>
        {children}
      </div>
    )
  }
  const ease = easeOf(easing)
  return (
    <motion.div
      whileHover={{ y, scale }}
      whileTap={{ scale: tapScale }}
      transition={{ duration, ease: [...ease] }}
      className={className}
      style={style}
      {...(rest as React.ComponentPropsWithoutRef<typeof motion.div>)}
    >
      {children}
    </motion.div>
  )
}
