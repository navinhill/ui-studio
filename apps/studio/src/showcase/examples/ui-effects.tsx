import { useRef, useState } from "react"
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react"
import { ArrowLeft, ArrowRight, Bot, Cpu, Database, Globe, Layers, RefreshCw, Sparkles, Terminal } from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"

// 1. Card 3D
export function Card3DDemo() {
  const ref = useRef<HTMLDivElement | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [14, -14]), { stiffness: 220, damping: 20 })
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-14, 14]), { stiffness: 220, damping: 20 })

  return (
    <div className="flex justify-center py-4" style={{ perspective: 1000 }}>
      <motion.div
        ref={ref}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        onMouseMove={(e) => {
          const r = ref.current?.getBoundingClientRect()
          if (!r) return
          x.set((e.clientX - r.left) / r.width - 0.5)
          y.set((e.clientY - r.top) / r.height - 0.5)
        }}
        onMouseLeave={() => { x.set(0); y.set(0) }}
        className="w-full max-w-sm rounded-[var(--ui-radius-shell)] border border-border bg-card p-6 shadow-[var(--shadow-md)]"
      >
        <div style={{ transform: "translateZ(30px)" }} className="space-y-2">
          <Badge variant="secondary">3D Perspective Card</Badge>
          <h3 className="font-heading text-lg font-semibold">Layered Depth Surface</h3>
          <p className="text-muted-foreground text-xs leading-relaxed">
            Each child elevates along the Z axis as you orbit your cursor across the card.
          </p>
        </div>
        <div
          style={{ transform: "translateZ(50px)" }}
          className="mt-4 flex h-28 items-center justify-center rounded-[var(--ui-radius-panel)] border border-border/60 bg-gradient-to-br from-primary/20 via-background to-chart-2/25 font-mono text-xs font-semibold"
        >
          translateZ(50px)
        </div>
        <div style={{ transform: "translateZ(24px)" }} className="mt-4 flex justify-end">
          <Button size="sm">Inspect Layer</Button>
        </div>
      </motion.div>
    </div>
  )
}

// 2. Marquee 3D
export function Marquee3DDemo() {
  const cols = [
    ["Tokens", "Base UI", "Charts", "Data Grids", "AI Chat"],
    ["OKLCH", "Bento", "Motion", "Shaders", "Hooks"],
    ["TableCN", "ECharts", "TanStack", "EvilCharts", "Shells"],
  ]
  return (
    <div className="relative h-64 w-full overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card" style={{ perspective: 700 }}>
      <div
        className="grid h-full grid-cols-3 gap-3 p-4"
        style={{ transform: "rotateX(22deg) rotateY(-12deg) rotateZ(8deg) scale(1.1)" }}
      >
        {cols.map((items, cIdx) => (
          <motion.div
            key={cIdx}
            animate={{ y: cIdx % 2 === 0 ? ["0%", "-35%"] : ["-35%", "0%"] }}
            transition={{ duration: 10 + cIdx * 2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            className="flex flex-col gap-2.5"
          >
            {[...items, ...items].map((label, idx) => (
              <div
                key={idx}
                className="rounded-[var(--ui-radius-control)] border border-border bg-background/90 px-3 py-3 text-center text-xs font-semibold shadow-[var(--shadow-sm)]"
              >
                {label}
              </div>
            ))}
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// 3. Pin 3D
export function Pin3DDemo() {
  const [hovered, setHovered] = useState(false)
  return (
    <div className="flex h-64 items-center justify-center" style={{ perspective: 900 }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative flex flex-col items-center cursor-pointer"
      >
        <motion.div
          animate={{ opacity: hovered ? 1 : 0, y: hovered ? -18 : 0 }}
          className="pointer-events-none absolute -top-12 z-20 flex flex-col items-center"
        >
          <span className="rounded-[var(--ui-radius-pill)] border border-primary/50 bg-primary px-3 py-1 font-mono text-[10px] font-semibold text-primary-foreground shadow-[var(--shadow-sm)]">
            media.navinhill.com
          </span>
          <span className="h-10 w-px bg-gradient-to-b from-primary to-transparent" />
        </motion.div>
        <motion.div
          animate={{ rotateX: hovered ? 38 : 0, scale: hovered ? 0.94 : 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 20 }}
          className="w-72 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 shadow-[var(--shadow-md)]"
        >
          <Badge variant="outline" className="mb-2">3D Pin</Badge>
          <h4 className="font-heading text-sm font-semibold">Cloudflare Edge Media</h4>
          <p className="text-muted-foreground mt-1 text-xs">Hover to tilt card and raise location beacon.</p>
        </motion.div>
      </div>
    </div>
  )
}

// 4. Animated Beam
export function AnimatedBeamDemo() {
  const left = [
    { label: "Tokens", icon: Sparkles },
    { label: "Data", icon: Database },
    { label: "CLI", icon: Terminal },
  ]
  const right = [
    { label: "React", icon: Layers },
    { label: "AI", icon: Bot },
    { label: "Web", icon: Globe },
  ]

  return (
    <div className="relative flex h-64 w-full items-center justify-between overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card px-8 py-6">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 600 240" preserveAspectRatio="none">
        {[48, 120, 192].map((y, idx) => (
          <g key={y}>
            <path d={`M 88 ${y} C 190 ${y}, 210 120, 300 120`} fill="none" stroke="var(--border)" strokeWidth={1.5} />
            <motion.path
              d={`M 88 ${y} C 190 ${y}, 210 120, 300 120`}
              fill="none"
              stroke="var(--primary)"
              strokeWidth={2.2}
              strokeDasharray="36 220"
              animate={{ strokeDashoffset: [256, 0] }}
              transition={{ duration: 2.2 + idx * 0.35, repeat: Infinity, ease: "linear" }}
            />
            <path d={`M 300 120 C 390 120, 410 ${y}, 512 ${y}`} fill="none" stroke="var(--border)" strokeWidth={1.5} />
            <motion.path
              d={`M 300 120 C 390 120, 410 ${y}, 512 ${y}`}
              fill="none"
              stroke="var(--chart-2)"
              strokeWidth={2.2}
              strokeDasharray="36 220"
              animate={{ strokeDashoffset: [256, 0] }}
              transition={{ duration: 2.2 + idx * 0.35, delay: 0.4, repeat: Infinity, ease: "linear" }}
            />
          </g>
        ))}
      </svg>

      <div className="relative z-10 flex flex-col gap-5">
        {left.map((n) => {
          const Icon = n.icon
          return (
            <div key={n.label} className="flex size-11 items-center justify-center rounded-full border border-border bg-background shadow-[var(--shadow-sm)]" title={n.label}>
              <Icon className="size-4 text-primary" />
            </div>
          )
        })}
      </div>

      <div className="relative z-10 flex size-16 items-center justify-center rounded-full border-2 border-primary bg-background shadow-[var(--shadow-md)]">
        <Cpu className="size-6 text-primary" />
      </div>

      <div className="relative z-10 flex flex-col gap-5">
        {right.map((n) => {
          const Icon = n.icon
          return (
            <div key={n.label} className="flex size-11 items-center justify-center rounded-full border border-border bg-background shadow-[var(--shadow-sm)]" title={n.label}>
              <Icon className="size-4 text-foreground" />
            </div>
          )
        })}
      </div>
    </div>
  )
}

// 5. Animated Testimonials
export function AnimatedTestimonialsDemo() {
  const quotes = [
    { name: "Elena Vance", role: "Design Systems Lead", quote: "Having one OKLCH theme model drive Base UI, TanStack Charts, EvilCharts, and tablecn cut our styling work in half." },
    { name: "Marcus Reid", role: "Principal Frontend Engineer", quote: "The visual App Builder exports clean React TSX without locking us into a runtime framework." },
    { name: "Priya Nair", role: "AI Product Architect", quote: "Grouping all 45 AI conversation, reasoning, and sandbox primitives together made prototyping agentic UIs effortless." },
  ]
  const [idx, setIdx] = useState(0)
  const active = quotes[idx]!

  return (
    <div className="flex w-full flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 md:flex-row md:items-center">
      <div className="relative flex h-36 w-full shrink-0 items-center justify-center md:w-44">
        {quotes.map((q, i) => {
          const isCurrent = i === idx
          return (
            <motion.div
              key={q.name}
              animate={{
                scale: isCurrent ? 1 : 0.92,
                rotate: isCurrent ? 0 : (i - idx) * 6,
                opacity: isCurrent ? 1 : 0.45,
                zIndex: isCurrent ? 20 : 10 - i,
              }}
              className="absolute flex size-28 items-center justify-center rounded-[var(--ui-radius-shell)] border border-border bg-gradient-to-br from-primary/25 to-chart-2/25 font-heading text-2xl font-semibold shadow-[var(--shadow-sm)]"
            >
              {q.name.split(" ").map((w) => w[0]).join("")}
            </motion.div>
          )
        })}
      </div>
      <div className="flex flex-1 flex-col gap-3">
        <AnimatePresence mode="wait">
          <motion.div key={active.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-2">
            <p className="text-sm leading-relaxed">“{active.quote}”</p>
            <div className="text-xs">
              <span className="font-semibold">{active.name}</span> · <span className="text-muted-foreground">{active.role}</span>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="flex gap-1.5">
          <Button size="sm" variant="outline" className="size-8 p-0" onClick={() => setIdx((i) => (i + quotes.length - 1) % quotes.length)}>
            <ArrowLeft className="size-3.5" />
          </Button>
          <Button size="sm" variant="outline" className="size-8 p-0" onClick={() => setIdx((i) => (i + 1) % quotes.length)}>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// 6. Animated Cursor + Animated Tooltip + Hello Effect + Motion Highlight
export function AnimatedMicroEffectsDemo() {
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number; inside: boolean }>({ x: 80, y: 50, inside: false })
  const [hoveredAvatar, setHoveredAvatar] = useState<number | null>(null)
  const [helloKey, setHelloKey] = useState(0)
  const [highlightId, setHighlightId] = useState("design")

  const people = [
    { name: "James Hill", role: "Founder", initials: "JH" },
    { name: "Elena Vance", role: "Systems", initials: "EV" },
    { name: "Marcus Reid", role: "Data Grid", initials: "MR" },
    { name: "Sora T.", role: "Motion", initials: "ST" },
  ]

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {/* Animated Cursor */}
      <div
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setCursorPos({ x: e.clientX - r.left, y: e.clientY - r.top, inside: true })
        }}
        onMouseLeave={() => setCursorPos((p) => ({ ...p, inside: false }))}
        className="relative flex h-44 cursor-none flex-col items-center justify-center overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 text-center"
      >
        <Badge variant="outline">AnimatedCursor</Badge>
        <p className="text-muted-foreground mt-2 text-xs">Move pointer across this surface</p>
        {cursorPos.inside ? (
          <motion.div
            animate={{ x: cursorPos.x - 10, y: cursorPos.y - 10 }}
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            className="pointer-events-none absolute top-0 left-0 z-20 flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold text-primary-foreground shadow-[var(--shadow-sm)]"
          >
            n_h cursor
          </motion.div>
        ) : null}
      </div>

      {/* Animated Tooltip */}
      <div className="flex h-44 flex-col items-center justify-center gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline">AnimatedTooltip</Badge>
        <div className="flex items-center -space-x-2">
          {people.map((p, i) => (
            <div
              key={p.name}
              onMouseEnter={() => setHoveredAvatar(i)}
              onMouseLeave={() => setHoveredAvatar(null)}
              className="relative"
            >
              <AnimatePresence>
                {hoveredAvatar === i ? (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: -4, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.9 }}
                    className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-[var(--ui-radius-control)] border border-border bg-popover px-2.5 py-1 text-center text-[11px] shadow-[var(--shadow-md)]"
                  >
                    <div className="font-semibold text-popover-foreground">{p.name}</div>
                    <div className="text-muted-foreground text-[10px]">{p.role}</div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
              <button
                type="button"
                className="flex size-10 items-center justify-center rounded-full border-2 border-background bg-primary/15 text-xs font-semibold text-primary transition-transform hover:z-10 hover:scale-110"
              >
                {p.initials}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Hello Effect */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex w-full items-center justify-between">
          <Badge variant="outline">HelloEffect</Badge>
          <Button size="icon-xs" variant="ghost" aria-label="Replay" title="Replay" onClick={() => setHelloKey((k) => k + 1)}>
            <RefreshCw className="size-3.5" />
          </Button>
        </div>
        <svg key={helloKey} viewBox="0 0 320 90" className="h-20 w-full max-w-[280px]">
          <motion.path
            d="M 22 68 C 28 32, 34 14, 38 14 C 42 14, 34 52, 32 68 C 44 46, 56 42, 60 54 C 63 64, 72 68, 86 58 C 98 48, 92 38, 82 44 C 74 50, 78 68, 96 66 C 114 64, 126 16, 122 14 C 116 12, 110 66, 128 66 C 146 66, 158 16, 154 14 C 148 12, 142 66, 162 66 C 178 66, 186 42, 200 44 C 212 46, 212 66, 196 66 C 184 66, 184 46, 198 44 C 216 42, 232 58, 250 56"
            fill="none"
            stroke="var(--primary)"
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0.3 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
          />
        </svg>
      </div>

      {/* Motion Highlight */}
      <div className="flex flex-col justify-between gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="w-fit">MotionHighlight</Badge>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: "design", label: "Design", sub: "OKLCH tokens" },
            { id: "build", label: "Build", sub: "Visual canvas" },
            { id: "ship", label: "Ship", sub: "Clean export" },
          ].map((card) => {
            const active = highlightId === card.id
            return (
              <button
                key={card.id}
                type="button"
                onMouseEnter={() => setHighlightId(card.id)}
                onClick={() => setHighlightId(card.id)}
                className="relative rounded-[var(--ui-radius-control)] border border-border/70 p-3 text-left"
              >
                {active ? (
                  <motion.span
                    layoutId="studio-motion-highlight"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-[var(--ui-radius-control)] bg-[var(--ui-control-active-bg)] ring-1 ring-primary/40"
                  />
                ) : null}
                <div className="relative z-10">
                  <div className="text-xs font-semibold">{card.label}</div>
                  <div className="text-muted-foreground text-[10px]">{card.sub}</div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
