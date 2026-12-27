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