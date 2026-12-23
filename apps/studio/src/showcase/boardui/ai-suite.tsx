import { useEffect, useId, useRef, useState, type CSSProperties } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowUp,
  ChevronDown,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Film,
  Globe,
  Paperclip,
  Plus,
  Presentation,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  X,
} from "lucide-react"

import { OptionGroup } from "./OptionGroup"
import { SocialBrandGlyph } from "./core-feedback-actions"
import type { SocialProvider } from "./social-providers"

/* ============================================================================
 * 1. AGENT THINKING (Wave, Spin, Stars, Infinity + Shimmer + Elapsed Timer)
 * ========================================================================== */

export type AgentThinkingVariant = "wave" | "spin" | "stars" | "infinity"
export type AgentThinkingTone = "subtle" | "default" | "primary" | "accent"

const DOTS_GRID = 3
const DOTS_SIZE = 4
const DOTS_GAP = 2
const DOTS_SEED = [0.55, 0.3, 0.15, 0.85, 0.55, 0.3, 1, 0.85, 0.55]

function dotScalar(variant: "wave" | "spin", col: number, row: number) {
  const m = DOTS_GRID - 1
  if (variant === "wave") return ((col + row) / (2 * m)) * (DOTS_GRID / (DOTS_GRID + 1))
  const center = m / 2
  return (Math.atan2(row - center, col - center) / (2 * Math.PI) + 1) % 1
}

function dotOpacities(variant: "wave" | "spin", phase: number) {
  return Array.from({ length: DOTS_GRID * DOTS_GRID }, (_, i) => {
    const s = dotScalar(variant, i % DOTS_GRID, Math.floor(i / DOTS_GRID))
    const behind = (phase - s + 1) % 1
    const lit = Math.max(0, 1 - behind / 0.3) ** 1.5
    return 0.12 + 0.88 * lit
  })
}

function DotsIndicator({ variant }: { variant: "wave" | "spin" }) {
  const [opacities, setOpacities] = useState<number[]>(DOTS_SEED)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let phase = 0
    const id = window.setInterval(() => {
      phase = (phase + 1 / 8) % 1
      setOpacities(dotOpacities(variant, phase))
    }, 80)
    return () => window.clearInterval(id)
  }, [variant])

  return (
    <span
      aria-hidden="true"
      className="grid shrink-0"
      style={{ gridTemplateColumns: `repeat(${DOTS_GRID}, ${DOTS_SIZE}px)`, gap: DOTS_GAP }}
    >
      {opacities.map((opacity, i) => (
        <span
          key={i}
          className="rounded-[1px] bg-current"
          style={{ width: DOTS_SIZE, height: DOTS_SIZE, opacity, transition: "opacity 220ms ease" }}
        />
      ))}
    </span>
  )
}

const STAR_LAYOUT = [
  { x: 50, y: 46, scale: 1 },
  { x: 18, y: 22, scale: 0.55 },
  { x: 82, y: 26, scale: 0.45 },
  { x: 78, y: 76, scale: 0.55 },
  { x: 22, y: 78, scale: 0.4 },
]
const STAR_PATH = "M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z"

function StarsIndicator() {
  return (
    <span aria-hidden="true" className="relative block shrink-0" style={{ width: 21, height: 21 }}>
      {STAR_LAYOUT.map((star, i) => {
        const size = 14 * star.scale
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="bui-star-twinkle absolute"
            style={{
              width: size,
              height: size,
              left: `${star.x}%`,
              top: `${star.y}%`,
              marginLeft: -size / 2,
              marginTop: -size / 2,
              animationDuration: "1.4s",
              animationDelay: `${(i * 1.4 * 0.7) / 5}s`,
            }}
          >
            <path d={STAR_PATH} fill="currentColor" />
          </svg>
        )
      })}
    </span>
  )
}

const INFINITY_PATH = "M28 14C33 5 47 5 47 14C47 23 33 23 28 14C23 5 9 5 9 14C9 23 23 23 28 14Z"

function InfinityIndicator() {
  return (
    <svg aria-hidden="true" viewBox="0 0 56 28" className="shrink-0" style={{ width: 32, height: 16, margin: "0 -4px" }}>
      <path d={INFINITY_PATH} fill="none" stroke="currentColor" strokeWidth={2.75} opacity={0.15} />
      <path
        d={INFINITY_PATH}
        pathLength={100}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.75}
        strokeLinecap="round"
        strokeDasharray="11 89"
        className="bui-comet-dash"
        style={{ animationDuration: "1.2s" }}
      />
    </svg>
  )
}

const TONE_MAP: Record<AgentThinkingTone, string> = {
  subtle: "var(--muted-foreground)",
  default: "color-mix(in oklab, var(--foreground) 72%, transparent)",
  primary: "var(--foreground)",
  accent: "var(--primary)",
}

export function AgentThinking({
  variant = "wave",
  label = "Thinking",
  tone = "default",
  shimmer = true,
  showTimer = true,
}: {
  variant?: AgentThinkingVariant
  label?: string
  tone?: AgentThinkingTone
  shimmer?: boolean
  showTimer?: boolean
}) {
  const [elapsed, setElapsed] = useState(0)
  useEffect(() => {
    if (!showTimer) return
    const started = performance.now()
    const id = window.setInterval(() => setElapsed((performance.now() - started) / 1000), 100)
    return () => window.clearInterval(id)
  }, [showTimer, variant])

  const color = TONE_MAP[tone]

  return (
    <div
      role="status"
      className="inline-flex items-center gap-2.5"
      style={{ color, "--bui-thinking-tone": color } as CSSProperties}
    >
      {(variant === "wave" || variant === "spin") ? <DotsIndicator variant={variant} /> : null}
      {variant === "stars" ? <StarsIndicator /> : null}
      {variant === "infinity" ? <InfinityIndicator /> : null}
      <span className={"text-sm font-medium " + (shimmer ? "bui-shimmer-label" : "")}>{label}</span>
      {showTimer ? (
        <span className="text-muted-foreground font-mono text-xs tabular-nums">{elapsed.toFixed(1)}s</span>
      ) : null}
    </div>
  )
}

export function BoardAgentThinkingDemo() {
  const [variant, setVariant] = useState<AgentThinkingVariant>("wave")
  const [tone, setTone] = useState<AgentThinkingTone>("accent")
  const [shimmer, setShimmer] = useState<"on" | "off">("on")
  const [timer, setTimer] = useState<"on" | "off">("on")

  const labels: Record<AgentThinkingVariant, string> = {
    wave: "Thinking",
    spin: "Analyzing repository",
    stars: "Synthesizing response",
    infinity: "Searching live sources",
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <OptionGroup
          label="Variant"
          size="xs"
          value={variant}
          onChange={setVariant}
          options={[
            { value: "wave", label: "Wave" },
            { value: "spin", label: "Spin" },
            { value: "stars", label: "Stars" },
            { value: "infinity", label: "Infinity" },
          ]}
        />
        <OptionGroup
          label="Tone"
          size="xs"
          value={tone}
          onChange={setTone}
          options={[
            { value: "accent", label: "Accent" },
            { value: "primary", label: "Primary" },
            { value: "default", label: "Neutral" },
            { value: "subtle", label: "Subtle" },
          ]}
        />
        <OptionGroup
          label="Shimmer"
          size="xs"
          value={shimmer}
          onChange={setShimmer}
          options={[
            { value: "on", label: "On" },
            { value: "off", label: "Off" },
          ]}
        />
        <OptionGroup
          label="Timer"
          size="xs"
          value={timer}
          onChange={setTimer}
          options={[
            { value: "on", label: "Shown" },
            { value: "off", label: "Hidden" },
          ]}
        />
      </div>

      <div className="border-border bg-card flex min-h-24 w-full max-w-md items-center justify-center rounded-[var(--ui-radius-panel)] border px-6 py-5 shadow-[var(--shadow-xs)]">
        <AgentThinking
          variant={variant}
          tone={tone}
          label={labels[variant]}
          shimmer={shimmer === "on"}
          showTimer={timer === "on"}
        />
      </div>
    </div>
  )
}

/* ============================================================================
 * 2. COMPOSER LOADER (Orbiting Iridescent SVG Rim Light + Bloom)
 * ========================================================================== */

const LOADER_PALETTES: Record<"prism" | "ocean" | "sunset" | "emerald", [string, string, string, string]> = {
  prism: ["#5eead4", "#46baec", "#e633a4", "#00faa7"],
  ocean: ["#38bdf8", "#6366f1", "#818cf8", "#22d3ee"],
  sunset: ["#fb923c", "#f43f5e", "#d946ef", "#fbbf24"],
  emerald: ["#34d399", "#10b981", "#2dd4bf", "#a3e635"],
}

function ComposerLoaderShell({
  active,
  colors,
  speed = 4.2,
  children,
}: {
  active: boolean
  colors: [string, string, string, string]
  speed?: number
  children: React.ReactNode
}) {
  const id = `cl-${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const ref = useRef<HTMLSpanElement>(null)
  const [box, setBox] = useState({ w: 560, h: 52 })

  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === "undefined") return
    const obs = new ResizeObserver(() => setBox({ w: Math.max(1, el.clientWidth), h: Math.max(1, el.clientHeight) }))
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const rx = box.h / 2
  const band = 34

  return (
    <div className="relative w-full">
      <span
        aria-hidden="true"
        className="border-border bg-card absolute inset-0 rounded-full border shadow-[var(--shadow-xs)]"
      />
      <span
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-full transition-opacity duration-500"
        style={{ opacity: active ? 0.85 : 0 }}
      >
        <svg width="100%" height="100%" viewBox={`0 0 ${box.w} ${box.h}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={colors[0]} />
              <stop offset="35%" stopColor={colors[1]} />
              <stop offset="70%" stopColor={colors[2]} />
              <stop offset="100%" stopColor={colors[3]} />
            </linearGradient>
            <filter id={`${id}-bloom`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
            <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          <rect
            x={0}
            y={0}
            width={box.w}
            height={box.h}
            rx={rx}
            pathLength={100}
            fill="none"
            stroke={`url(#${id})`}
            strokeWidth={24}
            strokeLinecap="round"
            strokeDasharray={`${band * 0.9} ${100 - band * 0.9}`}
            filter={`url(#${id}-bloom)`}
            style={{ opacity: 0.35, animation: `bui-composer-dash ${speed}s linear infinite` }}
          />
          <rect
            x={0}
            y={0}
            width={box.w}
            height={box.h}
            rx={rx}
            pathLength={100}
            fill="none"
            stroke={`url(#${id})`}
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={`${band * 0.95} ${100 - band * 0.95}`}
            filter={`url(#${id}-glow)`}
            style={{ opacity: 0.75, animation: `bui-composer-dash ${speed}s linear infinite` }}
          />
          <rect
            x={0}
            y={0}
            width={box.w}
            height={box.h}
            rx={rx}
            pathLength={100}
            fill="none"
            stroke={`url(#${id})`}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeDasharray={`${band} ${100 - band}`}
            style={{ opacity: 1, animation: `bui-composer-dash ${speed}s linear infinite` }}
          />
        </svg>
      </span>
      <div className="relative z-10">{children}</div>
    </div>
  )
}

export function BoardComposerLoaderDemo() {
  const [state, setState] = useState<"active" | "idle">("active")
  const [palette, setPalette] = useState<"prism" | "ocean" | "sunset" | "emerald">("prism")
  const [prompt, setPrompt] = useState("")
  const busy = state === "active"

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <OptionGroup
          label="State"
          size="xs"
          value={state}
          onChange={setState}
          options={[
            { value: "active", label: "Generating" },
            { value: "idle", label: "Idle" },
          ]}
        />
        <OptionGroup
          label="Palette"
          size="xs"
          value={palette}
          onChange={setPalette}
          options={[
            { value: "prism", label: "Prism" },
            { value: "ocean", label: "Ocean" },
            { value: "sunset", label: "Sunset" },
            { value: "emerald", label: "Emerald" },
          ]}
        />
      </div>

      <div className="flex w-full flex-col gap-2">
        <ComposerLoaderShell active={busy} colors={LOADER_PALETTES[palette]}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (prompt.trim()) {
                setState("active")
                setPrompt("")
              }
            }}
            className="flex h-[52px] w-full items-center gap-2.5 rounded-full p-2"
          >
            <button
              type="button"
              aria-label="Add attachment"
              className="bg-muted text-foreground hover:bg-muted/80 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
            >
              <Paperclip className="size-4" />
            </button>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={busy ? "Working on your request..." : "Ask anything..."}
              className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
            <span className="text-muted-foreground hidden items-center gap-1 px-2 text-xs font-medium sm:inline-flex">
              <Sparkles className="size-3.5" />
              Studio Agent
            </span>
            {busy ? (
              <button
                type="button"
                aria-label="Stop generating"
                onClick={() => setState("idle")}
                className="bg-muted text-foreground hover:bg-muted/80 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
              >
                <Square className="size-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Send message"
                className="bg-primary text-primary-foreground flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-90"
              >
                <ArrowUp className="size-4" />
              </button>
            )}
          </form>
        </ComposerLoaderShell>
      </div>
    </div>
  )
}

/* ============================================================================
 * 3. COMPOSER ATTACHMENTS (56px Tiles + Sequential Clockwise Upload Ring)
 * ========================================================================== */

type AttachmentKind = "image" | "document" | "spreadsheet" | "presentation" | "code" | "video"

interface ComposerAttachment {
  id: string
  name: string
  kind: AttachmentKind
  progress: number
  gradient?: string
}

const SAMPLE_POOL: Omit<ComposerAttachment, "id" | "progress">[] = [
  { name: "hero-shot.jpg", kind: "image", gradient: "linear-gradient(135deg, #6366f1 0%, #38bdf8 55%, #2dd4bf 100%)" },
  { name: "payroll.docx", kind: "document" },
  { name: "metrics.xlsx", kind: "spreadsheet" },
  { name: "launch.key", kind: "presentation" },
  { name: "tokens.tsx", kind: "code" },
  { name: "walkthrough.mp4", kind: "video" },
]

function KindIcon({ kind }: { kind: AttachmentKind }) {
  switch (kind) {
    case "spreadsheet":
      return <FileSpreadsheet className="size-4.5 text-emerald-500" />
    case "presentation":
      return <Presentation className="size-4.5 text-amber-500" />
    case "code":
      return <FileCode2 className="size-4.5 text-indigo-500" />
    case "video":
      return <Film className="size-4.5 text-rose-500" />
    default:
      return <FileText className="size-4.5 text-blue-500" />
  }
}

function AttachmentTile({
  item,
  onRemove,
}: {
  item: ComposerAttachment
  onRemove: (id: string) => void
}) {
  const uploading = item.progress < 100
  const perimeter = 200
  const dashOffset = perimeter * (1 - item.progress / 100)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="group border-border bg-muted/60 relative flex size-14 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border p-1.5 text-center"
      style={item.kind === "image" && item.gradient ? { backgroundImage: item.gradient } : undefined}
    >
      {item.kind !== "image" ? (
        <>
          <KindIcon kind={item.kind} />
          <span className="text-foreground/85 mt-1 w-full truncate text-[9px] font-medium leading-none">
            {item.name}
          </span>
        </>
      ) : (
        <span className="rounded bg-black/45 px-1 py-0.5 text-[8px] font-medium text-white backdrop-blur-xs">
          {item.name.split(".")[0]}
        </span>
      )}

      {uploading ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 56 56"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <rect
            x="1.5"
            y="1.5"
            width="53"
            height="53"
            rx="11"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.5"
            pathLength={perimeter}
            strokeDasharray={perimeter}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-100 ease-linear"
          />
        </svg>
      ) : null}

      <div className="absolute top-1 right-1">
        {uploading ? (
          <span className="bg-background/90 text-foreground rounded px-1 py-0.5 font-mono text-[9px] font-semibold tabular-nums shadow-xs">
            {item.progress}%
          </span>
        ) : (
          <button
            type="button"
            aria-label={`Remove ${item.name}`}
            onClick={() => onRemove(item.id)}
            className="bg-background/90 text-muted-foreground hover:text-foreground flex size-4.5 cursor-pointer items-center justify-center rounded-full shadow-xs transition-colors"
          >
            <X className="size-2.5" />
          </button>
        )}
      </div>
    </motion.div>
  )
}

export function BoardComposerAttachmentsDemo() {
  const [files, setFiles] = useState<ComposerAttachment[]>([
    { id: "a1", name: "hero-shot.jpg", kind: "image", gradient: SAMPLE_POOL[0]!.gradient, progress: 100 },
    { id: "a2", name: "payroll.docx", kind: "document", progress: 100 },
    { id: "a3", name: "metrics.xlsx", kind: "spreadsheet", progress: 100 },
  ])
  const [prompt, setPrompt] = useState("Compare Q4 margin growth across the attached files")
  const poolCursor = useRef(3)

  // Sequential upload queue: only the first file with progress < 100 advances.
  useEffect(() => {
    const activeIndex = files.findIndex((f) => f.progress < 100)
    if (activeIndex === -1) return
    const timer = window.setInterval(() => {
      setFiles((prev) => {
        const idx = prev.findIndex((f) => f.progress < 100)
        if (idx === -1) return prev
        return prev.map((f, i) => (i === idx ? { ...f, progress: Math.min(100, f.progress + 12) } : f))
      })
    }, 90)
    return () => window.clearInterval(timer)
  }, [files])

  const attachBatch = () => {
    const additions: ComposerAttachment[] = [0, 1, 2].map((offset) => {
      const sample = SAMPLE_POOL[(poolCursor.current + offset) % SAMPLE_POOL.length]!
      return { ...sample, id: `att-${Date.now()}-${offset}`, progress: 0 }
    })
    poolCursor.current += 3
    setFiles((prev) => [...prev, ...additions])
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={attachBatch}
          className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--ui-radius-control)] border px-3 text-xs font-medium shadow-[var(--shadow-xs)] transition-colors"
        >
          <Plus className="size-3.5" /> Queue 3 files
        </button>
        <span className="text-muted-foreground text-xs">
          {files.filter((f) => f.progress === 100).length} of {files.length} uploaded
        </span>
      </div>

      <div className="border-border bg-card flex flex-col gap-2.5 rounded-[var(--ui-radius-shell)] border p-3 shadow-[var(--shadow-sm)]">
        <AnimatePresence initial={false}>
          {files.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {files.map((item) => (
                <AttachmentTile
                  key={item.id}
                  item={item}
                  onRemove={(id) => setFiles((prev) => prev.filter((f) => f.id !== id))}
                />
              ))}
            </div>
          ) : null}
        </AnimatePresence>

        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            aria-label="Attach files"
            onClick={attachBatch}
            className="bg-muted text-foreground hover:bg-muted/80 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
          >
            <Paperclip className="size-4" />
          </button>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about your attachments..."
            className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          <button
            type="button"
            aria-label="Send prompt"
            className="bg-primary text-primary-foreground flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-90"
          >
            <ArrowUp className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

/* ============================================================================
 * 4. WEB SEARCH (Streaming Agent Research Trail + Overlapping Site Marks)
 * ========================================================================== */

interface SearchSource {
  title: string
  domain: string
  brand?: SocialProvider
}

interface SearchStep {
  id: string
  label: string
  query?: string
  meta?: string
  brand?: SocialProvider
  sources?: SearchSource[]
}

const SEARCH_STEPS: SearchStep[] = [
  {
    id: "s1",
    label: "Ran 3 web searches",
    meta: "Design systems & token architecture",
  },
  {
    id: "s2",
    label: "Searched Reddit for",
    query: "React design system token standards",
    meta: "7 results",
    brand: "reddit",
    sources: [
      { title: "Shipping multi-brand CSS tokens in production", domain: "reddit.com", brand: "reddit" },
      { title: "Design System Architecture Notes", domain: "github.com", brand: "github" },
      { title: "Accessible component primitives comparison", domain: "linkedin.com", brand: "linkedin" },
      { title: "Figma variable sync guide", domain: "figma.com", brand: "figma" },
      { title: "Theme ergonomics thread", domain: "x.com", brand: "x" },
      { title: "Workspace specs", domain: "notion.so", brand: "notion" },
      { title: "Developer discussion", domain: "discord.com", brand: "discord" },
    ],
  },
  {
    id: "s3",
    label: "Inspected repositories on",
    query: "shadcn registry schema",
    meta: "4 sources",
    brand: "github",
    sources: [
      { title: "shadcn/ui registry specification", domain: "github.com", brand: "github" },
      { title: "Base UI accessibility primitives", domain: "github.com", brand: "github" },
      { title: "Tailwind v4 semantic tokens", domain: "x.com", brand: "x" },
      { title: "Production UI migration guide", domain: "notion.so", brand: "notion" },
    ],
  },
]

export function BoardWebSearchDemo() {
  const [revealed, setRevealed] = useState(SEARCH_STEPS.length)
  const [expanded, setExpanded] = useState(true)
  const [hoveredSource, setHoveredSource] = useState<string | null>(null)
  const isRunning = revealed < SEARCH_STEPS.length

  useEffect(() => {
    if (!isRunning) return
    const timer = window.setTimeout(() => setRevealed((r) => Math.min(SEARCH_STEPS.length, r + 1)), 1100)
    return () => window.clearTimeout(timer)
  }, [revealed, isRunning])

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Replay live search"
          title="Replay live search"
          onClick={() => {
            setExpanded(true)
            setRevealed(0)
          }}
          className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] inline-flex size-8 cursor-pointer items-center justify-center rounded-[var(--ui-radius-control)] border shadow-[var(--shadow-xs)] transition-colors"
        >
          <RotateCcw className="size-3.5" />
        </button>
        <span className="text-muted-foreground text-xs">
          {isRunning ? "Streaming search trail..." : "Research complete · 11 sources"}
        </span>
      </div>

      <div className="border-border bg-card rounded-[var(--ui-radius-panel)] border p-4 shadow-[var(--shadow-xs)]">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-between gap-2 text-left"
        >
          <span className="flex items-center gap-2 text-sm font-medium">
            <Globe className="text-primary size-4" />
            <span>{isRunning ? "Searching the web" : "Searched 11 sources across 3 queries"}</span>
          </span>
          <ChevronDown
            className={"text-muted-foreground size-4 transition-transform duration-200 " + (expanded ? "rotate-180" : "")}
          />
        </button>

        {expanded ? (
          <div className="border-border mt-3 ml-2 flex flex-col gap-3 border-l pl-4">
            <AnimatePresence initial={false}>
              {SEARCH_STEPS.slice(0, revealed).map((step) => {
                const maxMarks = 6
                const extraCount = step.sources ? Math.max(0, step.sources.length - maxMarks) : 0
                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-2"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {step.brand ? (
                        <SocialBrandGlyph brand={step.brand} appearance="white" className="size-3.5" />
                      ) : (
                        <Search className="text-muted-foreground size-3.5" />
                      )}
                      <span className="text-foreground font-medium">{step.label}</span>
                      {step.query ? (
                        <span className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[11px]">
                          {step.query}
                        </span>
                      ) : null}
                      {step.meta ? <span className="text-muted-foreground">{step.meta}</span> : null}
                    </div>

                    {step.sources?.length ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-muted-foreground text-[11px]">Sources</span>
                        <div className="flex items-center -space-x-1.5">
                          {step.sources.slice(0, maxMarks).map((src, idx) => (
                            <span
                              key={`${step.id}-${idx}`}
                              onMouseEnter={() => setHoveredSource(`${src.title} · ${src.domain}`)}
                              onMouseLeave={() => setHoveredSource(null)}
                              title={`${src.title} · ${src.domain}`}
                              className="border-card bg-background relative flex size-6 cursor-pointer items-center justify-center rounded-full border-2 shadow-xs transition-transform hover:z-10 hover:-translate-y-0.5"
                            >
                              {src.brand ? (
                                <SocialBrandGlyph brand={src.brand} appearance="white" className="size-3" />
                              ) : (
                                <Globe className="text-muted-foreground size-3" />
                              )}
                            </span>
                          ))}
                          {extraCount > 0 ? (
                            <span className="border-card bg-muted text-muted-foreground flex size-6 items-center justify-center rounded-full border-2 font-mono text-[10px] font-semibold">
                              +{extraCount}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </motion.div>
                )
              })}
            </AnimatePresence>

            {isRunning ? (
              <div className="pt-1">
                <AgentThinking variant="infinity" tone="accent" label="Gathering sources" />
              </div>
            ) : hoveredSource ? (
              <p className="text-muted-foreground truncate pt-0.5 text-[11px]">{hoveredSource}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
