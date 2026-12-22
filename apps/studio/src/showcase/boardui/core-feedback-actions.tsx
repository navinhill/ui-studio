import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  AlertCircle,
  Bell,
  BellOff,
  CheckCircle2,
  Download,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react"

import { OptionGroup } from "./OptionGroup"
import { SOCIAL_COLOR_LOGOS } from "./social-color-logos"
import { SOCIAL_PROVIDERS, type SocialProvider } from "./social-providers"

/* ============================================================================
 * 1. TOAST (BoardUI Notification Card + Countdown Bar + Full Config Controls)
 * ========================================================================== */

type ToastStatus = "neutral" | "information" | "success" | "error"
type ToastPosition = "bottom-end" | "bottom-center" | "bottom-start" | "top-end" | "top-center" | "top-start"

interface ToastRecord {
  id: number
  title: string
  description?: string
  status: ToastStatus
  duration: number
  dismissible: boolean
  actionLabel?: string
  avatarInitials?: string
}

const TOAST_STATUS_META: Record<ToastStatus, { icon: typeof Bell; badgeClass: string }> = {
  neutral: { icon: Bell, badgeClass: "bg-muted text-foreground/80" },
  information: { icon: Info, badgeClass: "bg-blue-500/15 text-blue-600 dark:text-blue-400" },
  success: { icon: CheckCircle2, badgeClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  error: { icon: AlertCircle, badgeClass: "bg-rose-500/15 text-rose-600 dark:text-rose-400" },
}

const POSITION_CLASSES: Record<ToastPosition, string> = {
  "top-start": "top-4 left-4 items-start",
  "top-center": "top-4 left-1/2 -translate-x-1/2 items-center",
  "top-end": "top-4 right-4 items-end",
  "bottom-start": "bottom-4 left-4 items-start",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 items-center",
  "bottom-end": "bottom-4 right-4 items-end",
}

function ToastCard({
  item,
  paused,
  onDismiss,
}: {
  item: ToastRecord
  paused: boolean
  onDismiss: (id: number) => void
}) {
  const [remaining, setRemaining] = useState(item.duration)
  const { icon: Icon, badgeClass } = TOAST_STATUS_META[item.status]
  const isTimed = Number.isFinite(item.duration) && item.duration > 0

  useEffect(() => {
    setRemaining(item.duration)
  }, [item.id, item.duration, item.status, item.title])

  useEffect(() => {
    if (!isTimed || paused) return
    const interval = window.setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 50
        if (next <= 0) {
          window.clearInterval(interval)
          onDismiss(item.id)
          return 0
        }
        return next
      })
    }, 50)
    return () => window.clearInterval(interval)
  }, [isTimed, paused, item.id, onDismiss])

  const progressPct = isTimed ? Math.max(0, (remaining / item.duration) * 100) : 0

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.94, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.92, filter: "blur(4px)", transition: { duration: 0.18 } }}
      className="border-border bg-card relative flex w-[340px] max-w-[calc(100vw-2rem)] items-start gap-3 overflow-hidden rounded-[var(--ui-radius-panel)] border p-3.5 pr-10 shadow-[var(--shadow-md)]"
    >
      {item.avatarInitials ? (
        <span className="bg-primary/15 text-primary flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
          {item.avatarInitials}
        </span>
      ) : (
        <span className={"flex size-9 shrink-0 items-center justify-center rounded-full " + badgeClass}>
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-foreground text-sm font-medium">{item.title}</p>
        {item.description ? (
          <p className="text-muted-foreground text-xs leading-relaxed">{item.description}</p>
        ) : null}
        {item.actionLabel ? (
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] h-7 cursor-pointer rounded-[var(--ui-radius-control)] border px-2.5 text-xs font-medium transition-colors"
            >
              {item.actionLabel}
            </button>
          </div>
        ) : null}
      </div>

      {item.dismissible ? (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={() => onDismiss(item.id)}
          className="text-muted-foreground hover:bg-muted hover:text-foreground absolute top-2.5 right-2.5 flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors"
        >
          <X className="size-3.5" />
        </button>
      ) : null}

      {isTimed ? (
        <div
          aria-hidden="true"
          className="bg-primary/80 absolute bottom-0 left-0 h-[3px] transition-[width] duration-75 ease-linear"
          style={{ width: `${progressPct}%` }}
        />
      ) : null}
    </motion.div>
  )
}

export function BoardToastDemo() {
  const [position, setPosition] = useState<ToastPosition>("bottom-end")
  const [durationKey, setDurationKey] = useState<"3000" | "5000" | "infinity">("5000")
  const [limitKey, setLimitKey] = useState<"3" | "5">("3")
  const [paused, setPaused] = useState(false)
  const [toasts, setToasts] = useState<ToastRecord[]>([
    {
      id: 1,
      title: "Changes saved",
      description: "Your workspace theme tokens are synced.",
      status: "success",
      duration: Infinity,
      dismissible: true,
    },
  ])
  const nextId = useRef(2)
  const duration = durationKey === "infinity" ? Infinity : Number(durationKey)
  const limit = Number(limitKey)

  const pushToast = (draft: Omit<ToastRecord, "id" | "duration" | "dismissible"> & { duration?: number; dismissible?: boolean }) => {
    const id = nextId.current++
    const entry: ToastRecord = {
      id,
      duration: draft.duration ?? duration,
      dismissible: draft.dismissible ?? true,
      ...draft,
    }
    setToasts((prev) => [...prev.slice(-(limit - 1)), entry])
    return id
  }

  const dismiss = (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id))
  const dismissAll = () => setToasts([])

  const runUpdateFlow = () => {
    const id = pushToast({
      title: "Exporting customers",
      description: "Preparing 1,284 records for download.",
      status: "information",
      duration: Infinity,
      dismissible: false,
    })
    window.setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                title: "Export ready",
                description: "customers.csv has finished generating.",
                status: "success",
                duration: 4000,
                dismissible: true,
                actionLabel: "Open file",
              }
            : t,
        ),
      )
    }, 1600)
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <OptionGroup
          label="Position"
          size="xs"
          value={position}
          onChange={setPosition}
          options={[
            { value: "bottom-end", label: "Bottom End" },
            { value: "bottom-center", label: "Bottom Center" },
            { value: "bottom-start", label: "Bottom Start" },
            { value: "top-end", label: "Top End" },
            { value: "top-center", label: "Top Center" },
            { value: "top-start", label: "Top Start" },
          ]}
        />
        <div className="flex flex-wrap items-center gap-3">
          <OptionGroup
            label="Duration"
            size="xs"
            value={durationKey}
            onChange={setDurationKey}
            options={[
              { value: "3000", label: "3s" },
              { value: "5000", label: "5s" },
              { value: "infinity", label: "Persistent" },
            ]}
          />
          <OptionGroup
            label="Stack"
            size="xs"
            value={limitKey}
            onChange={setLimitKey}
            options={[
              { value: "3", label: "Max 3" },
              { value: "5", label: "Max 5" },
            ]}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => pushToast({ title: "Draft saved", description: "Release notes stored locally.", status: "neutral" })}
          className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] h-8 cursor-pointer rounded-[var(--ui-radius-control)] border px-3 text-xs font-medium transition-colors"
        >
          Default
        </button>
        <button
          type="button"
          onClick={() => pushToast({ title: "Deployment complete", description: "Production build is live across all regions.", status: "success" })}
          className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] h-8 cursor-pointer rounded-[var(--ui-radius-control)] border px-3 text-xs font-medium transition-colors"
        >
          Success
        </button>
        <button
          type="button"
          onClick={() => pushToast({ title: "Project archived", description: "Acme Dashboard moved to the archive.", status: "information", actionLabel: "Undo" })}
          className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] h-8 cursor-pointer rounded-[var(--ui-radius-control)] border px-3 text-xs font-medium transition-colors"
        >
          Info & Action
        </button>
        <button
          type="button"
          onClick={() => pushToast({ title: "Upload failed", description: "The attachment exceeds the 20 MB limit.", status: "error" })}
          className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] h-8 cursor-pointer rounded-[var(--ui-radius-control)] border px-3 text-xs font-medium transition-colors"
        >
          Error
        </button>
        <button
          type="button"
          onClick={() => pushToast({ title: "Livia mentioned you", description: "Can you review the spacing tokens?", status: "neutral", avatarInitials: "LS", actionLabel: "Reply" })}
          className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] h-8 cursor-pointer rounded-[var(--ui-radius-control)] border px-3 text-xs font-medium transition-colors"
        >
          With Avatar
        </button>
        <button
          type="button"
          onClick={runUpdateFlow}
          className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--ui-radius-control)] border px-3 text-xs font-medium transition-colors"
        >
          <Download className="size-3.5" /> Update Lifecycle
        </button>
        <button
          type="button"
          onClick={dismissAll}
          disabled={toasts.length === 0}
          className="text-muted-foreground hover:text-foreground ml-auto h-8 cursor-pointer px-2.5 text-xs font-medium transition-colors disabled:opacity-40"
        >
          Dismiss all
        </button>
      </div>

      <div className="border-border bg-muted/25 relative min-h-[280px] w-full overflow-hidden rounded-[var(--ui-radius-panel)] border">
        <div
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          className={"absolute z-10 flex flex-col gap-2.5 " + POSITION_CLASSES[position]}
        >
          <AnimatePresence initial={false}>
            {toasts.map((t) => (
              <ToastCard key={t.id} item={t} paused={paused} onDismiss={dismiss} />
            ))}
          </AnimatePresence>
        </div>
        {toasts.length === 0 ? (
          <div className="text-muted-foreground flex h-[280px] items-center justify-center text-xs">
            Trigger any toast button above to preview live notifications and countdown bars.
          </div>
        ) : null}
      </div>
    </div>
  )
}

/* ============================================================================
 * 2. ANNOUNCEMENT
 * ========================================================================== */

export function BoardAnnouncementDemo() {
  const [variant, setVariant] = useState<"full" | "minimal" | "static">("full")
  const [dismissed, setDismissed] = useState(false)

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <OptionGroup
        label="Layout"
        value={variant}
        onChange={(next) => {
          setVariant(next)
          setDismissed(false)
        }}
        options={[
          { value: "full", label: "With Action" },
          { value: "minimal", label: "Title Only" },
          { value: "static", label: "Pinned" },
        ]}
      />

      <div className="flex min-h-[168px] w-full max-w-[272px] items-center justify-center">
        <AnimatePresence mode="wait">
          {!dismissed ? (
            <motion.div
              key={variant}
              initial={{ opacity: 0, y: 12, scale: 0.9, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.88, filter: "blur(6px)" }}
              transition={{ duration: 0.24 }}
              className="border-border bg-card relative flex w-full flex-col items-start gap-3 rounded-[var(--ui-radius-panel)] border p-3.5 shadow-[var(--shadow-xs)]"
            >
              <div className="flex w-full flex-col items-start gap-1.5">
                {variant === "full" ? (
                  <ShieldCheck className="text-primary size-5" aria-hidden="true" />
                ) : (
                  <Sparkles className="text-primary size-5" aria-hidden="true" />
                )}

                {variant !== "static" ? (
                  <button
                    type="button"
                    aria-label="Dismiss announcement"
                    onClick={() => setDismissed(true)}
                    className="text-muted-foreground hover:bg-muted hover:text-foreground absolute top-3 right-3 flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : null}

                <div className="flex flex-col gap-0.5 pr-6">
                  <p className="text-foreground text-sm font-medium">
                    {variant === "minimal" ? "New theme tokens available" : "Workspace protection active"}
                  </p>
                  {variant !== "minimal" ? (
                    <p className="text-muted-foreground text-xs leading-relaxed">
                      Automatic contrast checks and token snapshots are enabled for this project.
                    </p>
                  ) : null}
                </div>
              </div>

              {variant === "full" ? (
                <button
                  type="button"
                  onClick={() => setDismissed(true)}
                  className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] h-8 w-full cursor-pointer rounded-[var(--ui-radius-control)] border text-xs font-medium transition-colors"
                >
                  Review audit log
                </button>
              ) : null}
            </motion.div>
          ) : (
            <motion.button
              key="replay"
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setDismissed(false)}
              className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--ui-radius-control)] border px-3 text-xs font-medium transition-colors"
            >
              <RotateCcw className="size-3.5" /> Replay announcement
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ============================================================================
 * 3. METER (Bar & Hover-Wave Dashes)
 * ========================================================================== */

type MeterTone = "accent" | "success" | "warning" | "error"
const METER_TONE_CLASSES: Record<MeterTone, string> = {
  accent: "text-primary",
  success: "text-emerald-500",
  warning: "text-amber-500",
  error: "text-rose-500",
}

function MeterDashTrack({
  percentage,
  toneClass,
  onHoverValue,
}: {
  percentage: number
  toneClass: string
  onHoverValue: (val: number | null) => void
}) {
  const count = 32
  const lit = Math.round((percentage / 100) * count)
  const [pointerIdx, setPointerIdx] = useState<number | null>(null)

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    const idx = Math.min(count - 1, Math.floor(ratio * count))
    setPointerIdx(idx)
    onHoverValue(Math.round(((idx + 1) / count) * 100))
  }

  return (
    <div
      onPointerMove={handleMove}
      onPointerLeave={() => {
        setPointerIdx(null)
        onHoverValue(null)
      }}
      className={"flex h-7 w-full cursor-pointer items-end justify-between gap-1 pt-2 " + toneClass}
    >
      {Array.from({ length: count }, (_, i) => {
        const dist = pointerIdx === null ? 99 : Math.abs(pointerIdx - i)
        const boost = dist < 4 ? Math.cos((dist / 4) * (Math.PI / 2)) : 0
        const scaleY = 1 + boost * 0.55
        const isLit = i < lit
        return (
          <span
            key={i}
            className={
              "block h-4 w-1 rounded-full transition-transform duration-150 ease-out " +
              (isLit ? "bg-current" : "bg-border")
            }
            style={{
              transform: `scaleY(${scaleY.toFixed(2)})`,
              transformOrigin: "bottom center",
            }}
          />
        )
      })}
    </div>
  )
}

export function BoardMeterDemo() {
  const [variant, setVariant] = useState<"dashes" | "bar">("dashes")
  const [tone, setTone] = useState<MeterTone>("accent")
  const [level, setLevel] = useState(68)
  const [hovered, setHovered] = useState<number | null>(null)

  const displayed = hovered ?? level

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <OptionGroup
          label="Variant"
          value={variant}
          onChange={setVariant}
          options={[
            { value: "dashes", label: "Dashes" },
            { value: "bar", label: "Bar" },
          ]}
        />
        <OptionGroup
          label="Tone"
          value={tone}
          onChange={setTone}
          options={[
            { value: "accent", label: "Accent" },
            { value: "success", label: "Success" },
            { value: "warning", label: "Warning" },
            { value: "error", label: "Error" },
          ]}
        />
      </div>

      <div className="border-border bg-card flex w-full flex-col gap-3 rounded-[var(--ui-radius-panel)] border p-5 shadow-[var(--shadow-xs)]">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-foreground text-sm font-medium">Compute Credits</span>
          <span className="text-foreground font-mono text-sm font-semibold tabular-nums">
            {((displayed / 100) * 10).toFixed(1)} / 10.0 GB
          </span>
        </div>

        {variant === "dashes" ? (
          <MeterDashTrack
            percentage={level}
            toneClass={METER_TONE_CLASSES[tone]}
            onHoverValue={setHovered}
          />
        ) : (
          <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
            <div
              className={"h-full rounded-full bg-current transition-all duration-300 " + METER_TONE_CLASSES[tone]}
              style={{ width: `${level}%` }}
            />
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-muted-foreground text-xs">
            {variant === "dashes" ? "Hover across dashes to inspect utilization points." : "Continuous usage readout."}
          </span>
          <input
            type="range"
            aria-label="Adjust meter value"
            min={5}
            max={100}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="w-24 accent-primary"
          />
        </div>
      </div>
    </div>
  )
}

/* ============================================================================
 * 4. SOCIAL BUTTONS (24 Authentic Brands)
 * ========================================================================== */

const DARK_INVERTED_BRANDS = new Set<SocialProvider>(["apple", "github", "x", "tiktok"])

export function SocialBrandGlyph({
  brand,
  appearance,
  className = "size-4",
}: {
  brand: SocialProvider
  appearance: "white" | "colorful" | "black"
  className?: string
}) {
  const meta = SOCIAL_PROVIDERS[brand]
  const colorLogo = appearance === "white" ? SOCIAL_COLOR_LOGOS[brand] : undefined

  if (colorLogo) {
    return (
      <svg
        viewBox={colorLogo.viewBox}
        aria-hidden="true"
        className={className + " shrink-0 " + (DARK_INVERTED_BRANDS.has(brand) ? "dark:[&_path]:fill-white" : "")}
        dangerouslySetInnerHTML={{ __html: colorLogo.body }}
      />
    )
  }

  return (
    <svg
      viewBox={meta.viewBox}
      aria-hidden="true"
      className={className + " shrink-0"}
      style={appearance === "white" ? { color: meta.brand } : undefined}
    >
      <path d={meta.path} fill="currentColor" />
    </svg>
  )
}

export function SocialButton({
  brand,
  appearance = "white",
  size = "medium",
  iconOnly = false,
  fullWidth = false,
  onClick,
}: {
  brand: SocialProvider
  appearance?: "white" | "colorful" | "black"
  size?: "medium" | "small"
  iconOnly?: boolean
  fullWidth?: boolean
  onClick?: () => void
}) {
  const meta = SOCIAL_PROVIDERS[brand]
  const style: CSSProperties | undefined =
    appearance === "colorful"
      ? {
          backgroundImage: `linear-gradient(180deg, ${meta.brand}, color-mix(in oklab, ${meta.brand} 82%, black))`,
        }
      : undefined

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={iconOnly ? `Continue with ${meta.label}` : undefined}
      style={style}
      className={
        "inline-flex cursor-pointer items-center justify-center gap-2 font-medium whitespace-nowrap transition-all active:scale-[0.98] " +
        (iconOnly
          ? size === "small"
            ? "size-8 rounded-[var(--ui-radius-control)]"
            : "size-9 rounded-[var(--ui-radius-control)]"
          : (fullWidth ? "w-full " : "w-[220px] ") +
            (size === "small"
              ? "h-8 rounded-[var(--ui-radius-control)] px-3 text-xs"
              : "h-9 rounded-[var(--ui-radius-control)] px-3.5 text-xs")) +
        " " +
        (appearance === "white"
          ? "border-border bg-background text-foreground hover:bg-[var(--ui-control-hover-bg)] border shadow-[var(--shadow-xs)]"
          : appearance === "black"
            ? "bg-neutral-950 text-white shadow-[var(--shadow-xs)] hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200"
            : "text-white shadow-[var(--shadow-xs)] hover:brightness-105")
      }
    >
      <SocialBrandGlyph brand={brand} appearance={appearance} className={size === "small" ? "size-4" : "size-4.5"} />
      {iconOnly ? null : <span className="truncate">Continue with {meta.label}</span>}
    </button>
  )
}

const FEATURED_PROVIDERS: SocialProvider[] = [
  "google",
  "apple",
  "github",
  "microsoft",
  "slack",
  "discord",
  "figma",
  "x",
  "linkedin",
  "notion",
  "gitlab",
  "okta",
]

export function BoardSocialButtonsDemo() {
  const [appearance, setAppearance] = useState<"white" | "colorful" | "black">("white")
  const [layout, setLayout] = useState<"labeled" | "icon">("labeled")
  const [size, setSize] = useState<"medium" | "small">("medium")

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <OptionGroup
          label="Appearance"
          value={appearance}
          onChange={setAppearance}
          options={[
            { value: "white", label: "White" },
            { value: "colorful", label: "Colorful" },
            { value: "black", label: "Monochrome" },
          ]}
        />
        <OptionGroup
          label="Style"
          value={layout}
          onChange={setLayout}
          options={[
            { value: "labeled", label: "With Label" },
            { value: "icon", label: "Icon Only" },
          ]}
        />
        <OptionGroup
          label="Size"
          value={size}
          onChange={setSize}
          options={[
            { value: "medium", label: "Medium" },
            { value: "small", label: "Small" },
          ]}
        />
      </div>

      {layout === "icon" ? (
        <div className="flex max-w-lg flex-wrap items-center justify-center gap-2.5">
          {(Object.keys(SOCIAL_PROVIDERS) as SocialProvider[]).map((brand) => (
            <SocialButton key={brand} brand={brand} appearance={appearance} size={size} iconOnly />
          ))}
        </div>
      ) : (
        <div className="grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_PROVIDERS.map((brand) => (
            <SocialButton key={brand} brand={brand} appearance={appearance} size={size} fullWidth />
          ))}
        </div>
      )}
    </div>
  )
}

/* ============================================================================
 * 5. NOTIFICATION CENTER
 * ========================================================================== */

interface InboxNotification {
  id: string
  category: "mentions" | "system"
  title: string
  description: string
  timestamp: string
  unread: boolean
  initials?: string
  status?: ToastStatus
  actions?: string[]
}

const INBOX_ITEMS: InboxNotification[] = [
  {
    id: "n1",
    category: "mentions",
    title: "Livia mentioned you",
    description: "Can you review the updated sidebar tab spacing before release?",
    timestamp: "2m",
    unread: true,
    initials: "LS",
    actions: ["Reply", "View thread"],
  },
  {
    id: "n2",
    category: "system",
    title: "Workspace backup completed",
    description: "Automated snapshot finished with zero schema conflicts.",
    timestamp: "18m",
    unread: true,
    status: "success",
  },
  {
    id: "n3",
    category: "mentions",
    title: "Marcus shared a board",
    description: "Q4 Analytics Dashboard tokens are ready for sign-off.",
    timestamp: "1h",
    unread: false,
    initials: "MC",
  },
  {
    id: "n4",
    category: "system",
    title: "Rate limit warning",
    description: "Webhook endpoint reached 85% of hourly throughput.",
    timestamp: "3h",
    unread: false,
    status: "error",
  },
]

export function BoardNotificationCenterDemo() {
  const [tab, setTab] = useState<"all" | "mentions" | "system">("all")
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set())

  const unreadCount = INBOX_ITEMS.filter((n) => n.unread && !readIds.has(n.id)).length
  const visible = useMemo(
    () => (tab === "all" ? INBOX_ITEMS : INBOX_ITEMS.filter((n) => n.category === tab)),
    [tab],
  )

  return (
    <div className="border-border bg-card mx-auto flex w-full max-w-[420px] flex-col overflow-hidden rounded-[var(--ui-radius-shell)] border shadow-[var(--shadow-md)]">
      <div className="flex flex-col gap-3 p-4 pb-2.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="text-foreground text-sm font-semibold">Notifications</h4>
            <p className="text-muted-foreground text-xs">
              {unreadCount === 0 ? "All caught up" : `${unreadCount} unread`}
            </p>
          </div>
          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={() => setReadIds(new Set(INBOX_ITEMS.map((i) => i.id)))}
            className="text-primary hover:bg-[var(--ui-control-hover-bg)] h-7 cursor-pointer rounded-[var(--ui-radius-control)] px-2.5 text-xs font-medium transition-colors disabled:opacity-40"
          >
            Mark all read
          </button>
        </div>

        <div className="bg-muted/70 grid grid-cols-3 gap-1 rounded-[var(--ui-radius-control)] p-1">
          {(["all", "mentions", "system"] as const).map((key) => {
            const count = key === "all" ? INBOX_ITEMS.length : INBOX_ITEMS.filter((n) => n.category === key).length
            const active = tab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={
                  "flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-[calc(var(--ui-radius-control)-2px)] text-xs font-medium capitalize transition-all " +
                  (active ? "bg-background text-foreground shadow-[var(--shadow-xs)]" : "text-muted-foreground hover:text-foreground")
                }
              >
                <span>{key}</span>
                <span className="bg-muted text-muted-foreground rounded px-1 font-mono text-[10px]">{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="bg-muted/35 p-2">
        {visible.length === 0 ? (
          <div className="bg-card flex min-h-44 flex-col items-center justify-center gap-2 rounded-[var(--ui-radius-panel)] p-6 text-center">
            <BellOff className="text-muted-foreground size-5" />
            <p className="text-foreground text-xs font-medium">No activity here</p>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {visible.map((item) => {
              const unread = item.unread && !readIds.has(item.id)
              const statusMeta = TOAST_STATUS_META[item.status ?? "neutral"]
              const Icon = statusMeta.icon
              return (
                <div
                  key={item.id}
                  onClick={() => setReadIds((prev) => new Set(prev).add(item.id))}
                  className="bg-card hover:bg-[var(--ui-control-hover-bg)] relative flex cursor-pointer items-start gap-3 rounded-[var(--ui-radius-panel)] p-3 transition-colors"
                >
                  {item.initials ? (
                    <span className="bg-primary/15 text-primary flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                      {item.initials}
                    </span>
                  ) : (
                    <span className={"flex size-9 shrink-0 items-center justify-center rounded-full " + statusMeta.badgeClass}>
                      <Icon className="size-4" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-foreground truncate text-xs font-medium">{item.title}</span>
                      <span className="text-muted-foreground shrink-0 text-[11px]">{item.timestamp}</span>
                    </div>
                    <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">{item.description}</p>
                    {item.actions?.length ? (
                      <div className="mt-2 flex items-center gap-1.5">
                        {item.actions.map((label, idx) => (
                          <button
                            key={label}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setReadIds((prev) => new Set(prev).add(item.id))
                            }}
                            className={
                              "h-6.5 cursor-pointer rounded-[var(--ui-radius-control)] px-2.5 text-[11px] font-medium transition-colors " +
                              (idx === 0
                                ? "bg-primary text-primary-foreground"
                                : "border-border bg-background hover:bg-muted border")
                            }
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  {unread ? <span className="bg-primary mt-1.5 size-2 shrink-0 rounded-full" /> : null}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
