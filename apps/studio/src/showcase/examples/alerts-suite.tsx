import { useState } from "react"
import { AlertCircle, AlertTriangle, CheckCircle2, Info, Sparkles, X } from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"

type Tone = "standard" | "info" | "success" | "warning" | "error"

const TONE_META: Record<
  Tone,
  {
    label: string
    icon: typeof Info
    border: string
    bg: string
    accent: string
    title: string
    desc: string
    action: string
  }
> = {
  standard: {
    label: "Standard",
    icon: Sparkles,
    border: "border-border",
    bg: "bg-card",
    accent: "text-foreground",
    title: "Heads up — workspace synced",
    desc: "Your local ThemeParams draft has been synced across all open builder canvases.",
    action: "Review",
  },
  info: {
    label: "Info",
    icon: Info,
    border: "border-[var(--ui-status-info,var(--chart-1))]/40",
    bg: "bg-[var(--ui-status-info,var(--chart-1))]/10",
    accent: "text-[var(--ui-status-info,var(--chart-1))]",
    title: "New open-code registry build available",
    desc: "148 component payloads are ready to inspect or export to your downstream repository.",
    action: "Inspect",
  },
  success: {
    label: "Success",
    icon: CheckCircle2,
    border: "border-[var(--ui-status-success,var(--chart-2))]/40",
    bg: "bg-[var(--ui-status-success,var(--chart-2))]/10",
    accent: "text-[var(--ui-status-success,var(--chart-2))]",
    title: "Deployment verified & live",
    desc: "All 100 OKLCH theme presets passed WCAG AA contrast validation with zero errors.",
    action: "View Report",
  },
  warning: {
    label: "Warning",
    icon: AlertTriangle,
    border: "border-[var(--ui-status-warning,var(--chart-4))]/40",
    bg: "bg-[var(--ui-status-warning,var(--chart-4))]/10",
    accent: "text-[var(--ui-status-warning,var(--chart-4))]",
    title: "Approaching Cloudflare R2 quota threshold",
    desc: "Media cache reached 82% of its soft budget. Configure lifecycle cleanup or expand storage.",
    action: "Configure",
  },
  error: {
    label: "Error",
    icon: AlertCircle,
    border: "border-destructive/45",
    bg: "bg-destructive/10",
    accent: "text-destructive",
    title: "Export failed — unresolved token reference",
    desc: "One custom CSS rule referenced a removed radius token. Run auto-repair or revert to saved draft.",
    action: "Retry Export",
  },
}

function RichAlert({
  tone,
  showDesc = false,
  showAction = false,
  showEverything = false,
}: {
  tone: Tone
  showDesc?: boolean
  showAction?: boolean
  showEverything?: boolean
}) {
  const [dismissed, setDismissed] = useState(false)
  const meta = TONE_META[tone]
  const Icon = meta.icon
  if (dismissed) {
    return (
      <div className="flex items-center justify-between rounded-[var(--ui-radius-control)] border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
        <span>{meta.label} alert dismissed</span>
        <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => setDismissed(false)}>
          Restore
        </Button>
      </div>
    )
  }

  return (
    <div
      role="alert"
      className={`flex flex-wrap items-start justify-between gap-3 rounded-[var(--ui-radius-panel)] border p-4 ${meta.border} ${meta.bg}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Icon className={`mt-0.5 size-4 shrink-0 ${meta.accent}`} />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-xs font-semibold text-foreground">{meta.title}</h4>
            {showEverything ? <Badge variant="outline" className="text-[10px]">{meta.label}</Badge> : null}
          </div>
          {showDesc || showEverything ? (
            <p className="text-muted-foreground text-xs leading-relaxed">{meta.desc}</p>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {showAction || showEverything ? (
          <Button size="sm" variant={tone === "error" ? "destructive" : "outline"} className="h-7 text-xs">
            {meta.action}
          </Button>
        ) : null}
        {showEverything ? (
          <Button
            size="sm"
            variant="ghost"
            className="size-7 p-0 text-muted-foreground"
            aria-label={`Dismiss ${meta.label} alert`}
            onClick={() => setDismissed(true)}
          >
            <X className="size-3.5" />
          </Button>
        ) : null}
      </div>
    </div>
  )
}

export function AlertFeaturedExamplesDemo() {
  return (
    <div className="flex w-full flex-col gap-3">
      <RichAlert tone="info" showEverything />
      <RichAlert tone="error" showAction />
      <RichAlert tone="success" showEverything />
    </div>
  )
}

export function AlertAllFreeExamplesDemo() {
  const [tone, setTone] = useState<Tone>("info")
  const tones: Tone[] = ["standard", "info", "success", "warning", "error"]

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {tones.map((t) => (
          <Button key={t} size="sm" variant={tone === t ? "default" : "outline"} className="h-7 capitalize text-xs" onClick={() => setTone(t)}>
            {TONE_META[t].label} (5)
          </Button>
        ))}
      </div>
      <div className="grid gap-3">
        <RichAlert tone={tone} />
        <RichAlert tone={tone} showDesc />
        <RichAlert tone={tone} showAction />
        <RichAlert tone={tone} showDesc showAction />
        <RichAlert tone={tone} showEverything />
      </div>
    </div>
  )
}
