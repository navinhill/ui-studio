import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react"
import { ArrowLeft, ArrowRight, Bell, Compass, Home, Layers, RefreshCw, Search, Settings, Sparkles, Terminal, User, X } from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Input } from "@/registry/bases/base/ui/input"

// ---------------------------------------------------------------------------
// Reusable Motion Primitives (robust, simple defaults)
// ---------------------------------------------------------------------------

export function TextEffect({
  children,
  per = "word",
  className = "",
}: {
  children: string
  per?: "word" | "char"
  className?: string
}) {
  const segments = per === "char" ? children.split("") : children.split(" ")
  return (
    <span className={"inline-flex flex-wrap " + (per === "word" ? "gap-x-1.5 " : "") + className}>
      {segments.map((seg, i) => (
        <motion.span
          key={`${seg}-${i}`}
          initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.35, delay: i * (per === "char" ? 0.025 : 0.06), ease: "easeOut" }}
          className="inline-block"
        >
          {seg === " " ? "\u00A0" : seg}
        </motion.span>
      ))}
    </span>
  )
}

export function TextLoop({ items, interval = 2200 }: { items: string[]; interval?: number }) {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % items.length), interval)
    return () => window.clearInterval(id)
  }, [items.length, interval])

  return (
    <span className="relative inline-flex h-[1.35em] overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={items[index]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.32, ease: "easeInOut" }}
          className="inline-block text-primary"
        >
          {items[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export function TextScramble({ text, triggerKey = 0 }: { text: string; triggerKey?: number }) {
  const [display, setDisplay] = useState(text)
  useEffect(() => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_#"
    let step = 0
    const id = window.setInterval(() => {
      step += 1
      const resolved = Math.floor(step / 2)
      const next = text
        .split("")
        .map((ch, idx) => (ch === " " || idx < resolved ? ch : chars[(idx * 7 + step * 13) % chars.length]))
        .join("")
      setDisplay(next)
      if (resolved >= text.length) window.clearInterval(id)
    }, 30)
    return () => window.clearInterval(id)
  }, [text, triggerKey])

  return <span className="font-mono">{display}</span>
}

export function SlidingNumber({ value }: { value: number }) {
  const digits = String(Math.round(value)).split("")
  return (
    <span className="inline-flex overflow-hidden font-mono tabular-nums">
      {digits.map((d, i) => (
        <span key={i} className="relative inline-flex h-[1.2em] w-[0.68em] justify-center overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={`${i}-${d}`}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              className="absolute"
            >
              {d}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}

export function Magnetic({ children, strength = 0.25 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 18 })
  const sy = useSpring(y, { stiffness: 260, damping: 18 })

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect()
        if (!rect) return
        x.set((e.clientX - (rect.left + rect.width / 2)) * strength)
        y.set((e.clientY - (rect.top + rect.height / 2)) * strength)
      }}
      onMouseLeave={() => {
        x.set(0)
        y.set(0)
      }}
      className="inline-block"
    >
      {children}
    </motion.div>
  )
}

export function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 260, damping: 22 })
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 260, damping: 22 })

  return (
    <div style={{ perspective: 900 }}>
      <motion.div
        ref={ref}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={(e) => {
          const rect = ref.current?.getBoundingClientRect()
          if (!rect) return
          mx.set((e.clientX - rect.left) / rect.width - 0.5)
          my.set((e.clientY - rect.top) / rect.height - 0.5)
        }}
        onMouseLeave={() => {
          mx.set(0)
          my.set(0)
        }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Showcase Demos
// ---------------------------------------------------------------------------

export function MotionTextEffectsDemo() {
  const [replay, setReplay] = useState(0)
  const [morphed, setMorphed] = useState(false)
  const [scrambleKey, setScrambleKey] = useState(0)

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">TextEffect</Badge>
          <Button size="icon-xs" variant="ghost" aria-label="Replay" title="Replay" onClick={() => setReplay((k) => k + 1)}>
            <RefreshCw className="size-3.5" />
          </Button>
        </div>
        <div key={replay} className="font-heading text-xl font-semibold">
          <TextEffect per="word">Parametric motion with crisp spring physics.</TextEffect>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="w-fit">TextLoop</Badge>
        <div className="font-heading text-xl font-semibold">
          Build faster for{" "}
          <TextLoop items={["design systems", "visual builders", "AI workspaces", "data grids"]} />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">TextScramble</Badge>
          <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs" onClick={() => setScrambleKey((k) => k + 1)}>
            <RefreshCw className="size-3" /> Scramble
          </Button>
        </div>
        <div className="text-lg font-semibold">
          <TextScramble text="NAVIN_HILL // STUDIO v2" triggerKey={scrambleKey} />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">TextMorph &amp; Shimmer</Badge>
          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setMorphed((m) => !m)}>
            Toggle
          </Button>
        </div>
        <motion.div
          key={morphed ? "b" : "a"}
          initial={{ opacity: 0, filter: "blur(4px)", y: 4 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          className="bg-gradient-to-r from-foreground via-primary to-foreground bg-[length:200%_100%] bg-clip-text font-heading text-xl font-semibold text-transparent animate-[pulse_2.4s_ease-in-out_infinite]"
        >
          {morphed ? "Published to Open Registry" : "Ready to Export Bundle"}
        </motion.div>
      </div>
    </div>
  )
}

export function MotionNumbersSpinningDemo() {
  const [val, setVal] = useState(1284)
  const chars = "NAVIN HILL • UI STUDIO • ".split("")
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="w-fit">SlidingNumber &amp; AnimatedNumber</Badge>
        <div className="flex items-baseline gap-2 text-4xl font-semibold">
          <span>$</span>
          <SlidingNumber value={val} />
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setVal((v) => Math.max(0, v - 137))}>-137</Button>
          <Button size="sm" onClick={() => setVal((v) => v + 245)}>+245</Button>
          <Button size="sm" variant="secondary" onClick={() => setVal(Math.floor(1000 + Math.random() * 8900))}>Random</Button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="self-start">SpinningText</Badge>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
          className="relative size-28"
        >
          {chars.map((ch, idx) => (
            <span
              key={idx}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) rotate(${(idx / chars.length) * 360}deg) translateY(-44px)`,
              }}
              className="font-mono text-[10px] font-semibold tracking-widest text-muted-foreground"
            >
              {ch}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

export function MotionInteractiveSurfacesDemo() {
  const [activeTab, setActiveTab] = useState("Overview")
  const [spot, setSpot] = useState({ x: 140, y: 80 })
  const [dockHover, setDockHover] = useState<number | null>(null)
  const dockIcons = [Home, Compass, Layers, Terminal, Bell, Settings]

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {/* AnimatedBackground Tabs */}
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="w-fit">AnimatedBackground</Badge>
        <div className="inline-flex w-fit rounded-[var(--ui-radius-control)] border border-border bg-muted/40 p-1">
          {["Overview", "Tokens", "Motion", "Export"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTab(t)}
              className="relative px-3 py-1.5 text-xs font-medium"
            >
              {activeTab === t ? (
                <motion.span
                  layoutId="mp-animated-bg-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-[var(--ui-radius-control)] bg-primary"
                />
              ) : null}
              <span className={"relative z-10 " + (activeTab === t ? "text-primary-foreground" : "text-muted-foreground")}>
                {t}
              </span>
            </button>
          ))}
        </div>
        <p className="text-muted-foreground text-xs">Active section: <strong className="text-foreground">{activeTab}</strong></p>
      </div>

      {/* Spotlight + BorderTrail */}
      <div
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setSpot({ x: e.clientX - r.left, y: e.clientY - r.top })
        }}
        className="relative overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card p-5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity"
          style={{
            background: `radial-gradient(220px circle at ${spot.x}px ${spot.y}px, color-mix(in oklab, var(--primary) 22%, transparent), transparent 72%)`,
          }}
        />
        <div className="relative space-y-2">
          <Badge variant="outline">Spotlight &amp; GlowEffect</Badge>
          <h4 className="font-heading text-base font-semibold">Move pointer to illuminate</h4>
          <p className="text-muted-foreground text-xs">
            Tracks cursor coordinates with theme-derived primary radial tint.
          </p>
        </div>
      </div>

      {/* Magnetic + Tilt */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">Tilt &amp; Magnetic</Badge>
        <TiltCard className="w-full rounded-[var(--ui-radius-panel)] border border-border bg-background p-4 shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">3D Spring Tilt Card</div>
              <div className="text-muted-foreground text-xs">Hover to tilt in perspective</div>
            </div>
            <Magnetic>
              <Button size="sm" className="gap-1.5">
                <Sparkles className="size-3.5" /> Magnetic
              </Button>
            </Magnetic>
          </div>
        </TiltCard>
      </div>

      {/* Dock */}
      <div className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="w-fit">Dock</Badge>
        <div className="mx-auto flex items-end gap-2 rounded-[var(--ui-radius-shell)] border border-border bg-background/80 px-3 py-2 shadow-[var(--shadow-sm)]">
          {dockIcons.map((Icon, i) => {
            const dist = dockHover === null ? 3 : Math.abs(dockHover - i)
            const scale = dist === 0 ? 1.38 : dist === 1 ? 1.16 : 1
            return (
              <motion.button
                key={i}
                type="button"
                aria-label={`Dock item ${i + 1}`}
                onMouseEnter={() => setDockHover(i)}
                onMouseLeave={() => setDockHover(null)}
                animate={{ scale, y: dist === 0 ? -6 : dist === 1 ? -2 : 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
                className="flex size-9 items-center justify-center rounded-[var(--ui-radius-control)] border border-border bg-card text-foreground"
              >
                <Icon className="size-4" />
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function MotionLayoutPrimitivesDemo() {
  const [step, setStep] = useState(0)
  const [openDialog, setOpenDialog] = useState(false)
  const [toolbarExpanded, setToolbarExpanded] = useState(false)
  const [split, setSplit] = useState(50)
  const [disclosureOpen, setDisclosureOpen] = useState(false)

  const panels = [
    { title: "1. Design Tokens", body: "Edit OKLCH palette, semantic radii, and local typography live." },
    { title: "2. Visual Layout", body: "Drag shells, bento tiles, charts, and data grids into screens." },
    { title: "3. Ship Clean Code", body: "Export zero-lock-in React TSX, static HTML+CSS, or registry JSON." },
  ]

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {/* TransitionPanel */}
      <div className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="w-fit">TransitionPanel</Badge>
        <div className="min-h-[76px] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 18, filter: "blur(4px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: -18, filter: "blur(4px)" }}
              transition={{ duration: 0.24 }}
              className="space-y-1"
            >
              <div className="font-heading text-base font-semibold">{panels[step]!.title}</div>
              <p className="text-muted-foreground text-xs leading-relaxed">{panels[step]!.body}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex items-center justify-between">
          <Button size="icon-xs" variant="outline" aria-label="Previous" title="Previous" onClick={() => setStep((s) => (s + panels.length - 1) % panels.length)}>
            <ArrowLeft className="size-3.5" />
          </Button>
          <span className="font-mono text-[11px] text-muted-foreground">{step + 1} / {panels.length}</span>
          <Button size="icon-xs" variant="outline" aria-label="Next" title="Next" onClick={() => setStep((s) => (s + 1) % panels.length)}>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* ToolbarDynamic + Disclosure */}
      <div className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="w-fit">ToolbarDynamic &amp; Disclosure</Badge>
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="flex items-center gap-2 rounded-[var(--ui-radius-control)] border border-border bg-background p-1.5"
        >
          {toolbarExpanded ? (
            <>
              <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => setToolbarExpanded(false)}>
                <ArrowLeft className="size-3.5" />
              </Button>
              <Input autoFocus placeholder="Search components, hooks..." className="h-7 border-0 bg-transparent text-xs shadow-none focus-visible:ring-0" />
            </>
          ) : (
            <>
              <Button size="icon-xs" variant="ghost" aria-label="Profile" title="Profile" onClick={() => setDisclosureOpen((v) => !v)}>
                <User className="size-3.5" />
              </Button>
              <Button size="icon-xs" variant="ghost" aria-label="Search" title="Search" onClick={() => setToolbarExpanded(true)}>
                <Search className="size-3.5" />
              </Button>
            </>
          )}
        </motion.div>
        <AnimatePresence>
          {disclosureOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden rounded-[var(--ui-radius-control)] border border-border/70 bg-muted/30 px-3 py-2 text-xs text-muted-foreground"
            >
              Spring-animated disclosure content bound to layout height.
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* ImageComparison */}
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">ImageComparison</Badge>
          <span className="font-mono text-[11px] text-muted-foreground">{split}%</span>
        </div>
        <div className="relative h-36 overflow-hidden rounded-[var(--ui-radius-control)] border border-border">
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/25 via-background to-chart-2/30 text-xs font-semibold">
            After: Parametric OKLCH Theme
          </div>
          <div
            className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-primary bg-muted"
            style={{ width: `${split}%` }}
          >
            <div className="flex h-full w-72 items-center justify-center text-xs font-semibold text-muted-foreground">
              Before: Unstyled Wireframe
            </div>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            value={split}
            aria-label="Comparison split"
            onChange={(e) => setSplit(Number(e.target.value))}
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>
      </div>

      {/* MorphingDialog */}
      <div className="flex flex-col justify-between gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="w-fit">MorphingDialog &amp; InfiniteSlider</Badge>
        <motion.button
          layoutId="mp-morph-card"
          type="button"
          onClick={() => setOpenDialog(true)}
          className="rounded-[var(--ui-radius-control)] border border-border bg-background p-3.5 text-left transition-colors hover:bg-[var(--ui-control-hover-bg)]"
        >
          <div className="text-sm font-semibold">Open Morphing Card</div>
          <div className="text-muted-foreground text-xs">Shared-element spring transition</div>
        </motion.button>
        <div className="overflow-hidden rounded-[var(--ui-radius-control)] border border-border/60 py-1.5">
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            className="flex w-max gap-3 px-3 text-xs font-mono text-muted-foreground"
          >
            {["Base UI", "Tailwind v4", "OKLCH", "TanStack", "EvilCharts", "tablecn", "Base UI", "Tailwind v4", "OKLCH", "TanStack", "EvilCharts", "tablecn"].map((tag, idx) => (
              <span key={idx} className="rounded bg-muted px-2 py-0.5">{tag}</span>
            ))}
          </motion.div>
        </div>

        <AnimatePresence>
          {openDialog ? (
            <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs" onClick={() => setOpenDialog(false)}>
              <motion.div
                layoutId="mp-morph-card"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 shadow-[var(--shadow-lg)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-heading text-lg font-semibold">Morphing Dialog</h4>
                    <p className="text-muted-foreground text-xs">Continuously morphed from its source card via Framer Motion layoutId.</p>
                  </div>
                  <Button size="sm" variant="ghost" className="size-7 p-0" onClick={() => setOpenDialog(false)}>
                    <X className="size-4" />
                  </Button>
                </div>
                <p className="mt-4 text-sm text-foreground/85">
                  Robust, accessible defaults that automatically respect reduced-motion preferences and ThemeParams tokens.
                </p>
              </motion.div>
            </div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  )
}
