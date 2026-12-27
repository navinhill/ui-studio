import { Component, lazy, Suspense, useEffect, useState, type ComponentType, type CSSProperties, type ReactNode } from "react"
import { Image as ImageIcon } from "lucide-react"

import { isPiece, type AsciiColorMode, type PieceName } from "@navin_hill/ascii"
import type { FontName } from "@navin_hill/ascii/banner"
import { Ascii, Banner } from "@navin_hill/ascii/react"
import type { ActionBinding, NavSlotItem } from "@navin_hill/ui-studio-builder"
import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/bases/base/ui/card"
import { Checkbox } from "@/registry/bases/base/ui/checkbox"
import { Input } from "@/registry/bases/base/ui/input"
import { Label } from "@/registry/bases/base/ui/label"
import { Progress } from "@/registry/bases/base/ui/progress"
import { Separator } from "@/registry/bases/base/ui/separator"
import { Slider } from "@/registry/bases/base/ui/slider"
import { Switch } from "@/registry/bases/base/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/bases/base/ui/table"

import { getCachedDemoComponent, loadDemoComponent } from "../showcase/modules"
import { getShell } from "../showcase/shells"
import { defaultShellConfig, ShellConfigProvider } from "../showcase/shells/shell-config"
import { BuilderIcon } from "./icon-map"

const EvilRechartsArea = lazy(() =>
  import("../showcase/charts/evilcharts-recharts").then((m) => ({ default: m.EvilRechartsAreaDemo })),
)
const EvilEChartsArea = lazy(() =>
  import("../showcase/charts/evilcharts-echarts").then((m) => ({ default: m.EvilEChartsAreaDemo })),
)
const TanStackGroupedBar = lazy(() =>
  import("../showcase/charts/tanstack-charts").then((m) => ({ default: m.TanStackGroupedBarDemo })),
)
const TanStackArea = lazy(() =>
  import("../showcase/charts/tanstack-charts").then((m) => ({ default: m.TanStackAreaDemo })),
)
const TanStackHorizontalBar = lazy(() =>
  import("../showcase/charts/tanstack-charts").then((m) => ({ default: m.TanStackHorizontalBarDemo })),
)
const TanStackHistogram = lazy(() =>
  import("../showcase/charts/tanstack-charts").then((m) => ({ default: m.TanStackHistogramDemo })),
)

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback)
const num = (v: unknown, fallback = 0) => (typeof v === "number" && Number.isFinite(v) ? v : fallback)
const bool = (v: unknown, fallback = false) => (typeof v === "boolean" ? v : fallback)

function ChartFallback() {
  return <div className="bg-muted/40 h-[220px] w-full animate-pulse rounded-md" />
}

class PartErrorBoundary extends Component<{ title: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="text-muted-foreground flex h-full min-h-20 items-center justify-center p-4 text-xs">
          Unable to preview {this.props.title}
        </div>
      )
    }
    return this.props.children
  }
}

function CatalogPartRenderer({
  demoFile,
  shellName,
  partId,
  title,
  subtitle,
  showFrame,
}: {
  demoFile: string
  shellName: string
  partId: string
  title: string
  subtitle: string
  showFrame: boolean
}) {
  const [Loaded, setLoaded] = useState<ComponentType | null>(() =>
    demoFile ? (getCachedDemoComponent(demoFile) ?? null) : null,
  )
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!demoFile) {
      setLoaded(null)
      setError(false)
      return
    }
    const syncCached = getCachedDemoComponent(demoFile)
    if (syncCached) {
      setLoaded(() => syncCached)
      setError(false)
      return
    }
    let alive = true
    setError(false)
    loadDemoComponent(demoFile)
      .then((comp) => {
        if (alive) setLoaded(() => comp)
      })
      .catch(() => {
        if (alive) setError(true)
      })
    return () => {
      alive = false
    }
  }, [demoFile])

  const isSidebarPart = partId.includes("sidebar")
  const ShellComponent = shellName ? getShell(shellName) : undefined

  const inner = ShellComponent ? (
    <ShellConfigProvider config={defaultShellConfig(shellName)}>
      <div className="w-full overflow-hidden rounded-[var(--ui-radius-panel)]">
        <Suspense fallback={<div className="bg-muted/30 h-44 w-full animate-pulse rounded-md" />}>
          <ShellComponent />
        </Suspense>
      </div>
    </ShellConfigProvider>
  ) : error ? (
    <div className="text-muted-foreground flex min-h-20 items-center justify-center text-xs">
      Preview unavailable for {title}
    </div>
  ) : Loaded ? (
    <div
      data-preview-frame={isSidebarPart ? "viewport" : undefined}
      style={isSidebarPart && !showFrame ? { height: "100%" } : undefined}
      className={
        isSidebarPart
          ? "h-full w-full"
          : partId.startsWith("charts/")
            ? "flex h-full w-full flex-col [&>*]:h-full [&>*]:w-full [&>*]:flex-1"
            : "flex h-full min-h-full w-full flex-col items-stretch justify-center p-2 [&>[data-slot=card]]:h-full [&>[data-slot=card]]:w-full"
      }
    >
      <Loaded />
    </div>
  ) : (
    <div className="bg-muted/35 h-28 w-full animate-pulse rounded-md" />
  )

  if (!showFrame) {
    return (
      <PartErrorBoundary title={title}>
        <div className="h-full w-full overflow-hidden">{inner}</div>
      </PartErrorBoundary>
    )
  }

  return (
    <PartErrorBoundary title={title}>
      <Card className="flex h-full flex-col overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {subtitle ? <CardDescription className="text-xs">{subtitle}</CardDescription> : null}
        </CardHeader>
        <CardContent className="min-h-0 flex-1 overflow-auto pt-1">{inner}</CardContent>
      </Card>
    </PartErrorBoundary>
  )
}

function connectedCornerStyle(
  pos?: "solo" | "first" | "middle" | "last",
  axis?: "horizontal" | "vertical",
  outer = "var(--ui-radius-control)",
): CSSProperties | undefined {
  if (!pos || pos === "solo" || !axis) return undefined
  const inner = "4px"
  if (axis === "horizontal") {
    if (pos === "first") return { borderRadius: `${outer} ${inner} ${inner} ${outer}` }
    if (pos === "last") return { borderRadius: `${inner} ${outer} ${outer} ${inner}` }
    return { borderRadius: inner }
  }
  if (pos === "first") return { borderRadius: `${outer} ${outer} ${inner} ${inner}` }
  if (pos === "last") return { borderRadius: `${inner} ${inner} ${outer} ${outer}` }
  return { borderRadius: inner }
}

export interface BlockRenderContext {
  nodeId?: string
  actions?: Record<string, ActionBinding>
  isPreview?: boolean
  toggleState?: Record<string, boolean>
  onTrigger?: (action: ActionBinding, nodeId: string, slot: string) => void
  onUpdateLocalState?: (key: string, value: unknown) => void
  connectedPos?: "solo" | "first" | "middle" | "last"
  connectedAxis?: "horizontal" | "vertical"
}

export function BlockRenderer({
  blockType,
  props,
  nodeId,
  actions,
  isPreview = false,
  toggleState,
  onTrigger,
  connectedPos,
  connectedAxis,
}: {
  blockType: string
  props: Record<string, unknown>
} & BlockRenderContext) {
  const [localIndex, setLocalIndex] = useState<number | null>(null)
  const [localChecked, setLocalChecked] = useState<boolean | null>(null)
  const [localSlider, setLocalSlider] = useState<number | null>(null)
  const [localRailOpen, setLocalRailOpen] = useState<boolean | null>(null)

  const flowAttr = (slot: string) => {
    const act = actions?.[slot]
    if (!nodeId || !act || (act.kind !== "navigate" && act.kind !== "open-overlay")) return undefined
    return `${nodeId}|${slot}`
  }

  const fire = (slot: string, e?: React.MouseEvent) => {
    if (!isPreview || !nodeId) return
    const act = actions?.[slot]
    if (act && onTrigger) {
      e?.stopPropagation()
      onTrigger(act, nodeId, slot)
    }
  }

  switch (blockType) {
    // -----------------------------------------------------------------------
    // Docked Chrome Primitives
    // -----------------------------------------------------------------------
    case "top-bar": {
      const size = str(props.size, "md")
      const leading = str(props.leadingIcon, "")
      const trailing = str(props.trailingIcon, "")
      const bordered = bool(props.bordered, true)
      const hCls = size === "lg" ? "min-h-20 flex-col items-start justify-end py-3" : size === "sm" ? "h-11" : "h-13"
      return (
        <header
          className={
            `bg-background/95 flex w-full shrink-0 items-center justify-between gap-2 px-3.5 ${hCls} ` +
            (bordered ? "border-border border-b" : "")
          }
        >
          <div className="flex min-w-0 items-center gap-2">
            {leading ? (
              <button
                type="button"
                data-flow-source={flowAttr("leading")}
                onClick={(e) => fire("leading", e)}
                className="text-foreground/80 hover:bg-muted inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--ui-radius-control)] transition-colors"
              >
                <BuilderIcon name={leading} className="size-4" />
              </button>
            ) : null}
            <span className="truncate text-body-semibold">{str(props.title, "Home")}</span>
          </div>
          {trailing ? (
            <button
              type="button"
              data-flow-source={flowAttr("trailing")}
              onClick={(e) => fire("trailing", e)}
              className="text-foreground/80 hover:bg-muted inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--ui-radius-control)] transition-colors"
            >
              <BuilderIcon name={trailing} className="size-4" />
            </button>
          ) : null}
        </header>
      )
    }

    case "nav-rail": {
      const items = Array.isArray(props.items) ? (props.items as NavSlotItem[]) : []
      const selected = localIndex ?? num(props.selectedIndex, 0)
      const railState = str(props.railState, "collapsed")
      const expanded = localRailOpen ?? railState === "expanded"
      const showToggle = bool(props.showHeaderToggle, true)
      return (
        <aside
          className={
            "border-border bg-[var(--ui-rail,var(--sidebar,var(--card)))] flex h-full shrink-0 flex-col gap-1 border-r p-2 transition-all " +
            (expanded ? "w-48" : "w-16 items-center")
          }
        >
          {showToggle ? (
            <button
              type="button"
              onClick={(e) => {
                if (!isPreview) return
                e.stopPropagation()
                setLocalRailOpen((v) => !(v ?? railState === "expanded"))
              }}
              className={
                "text-muted-foreground hover:bg-muted hover:text-foreground mb-1 inline-flex size-9 items-center justify-center rounded-[var(--ui-radius-control)] " +
                (expanded ? "self-start" : "")
              }
              title="Toggle rail"
            >
              <BuilderIcon name="menu" className="size-4" />
            </button>
          ) : null}
          {items.map((item, idx) => {
            const active = idx === selected
            const slot = `item:${idx}`
            return (
              <button
                key={item.id || idx}
                type="button"
                data-flow-source={flowAttr(slot)}
                onClick={(e) => {
                  if (isPreview) setLocalIndex(idx)
                  fire(slot, e)
                }}
                className={
                  "flex items-center rounded-[var(--ui-radius-control)] transition-colors " +
                  (expanded ? "w-full gap-2.5 px-3 py-2 text-left" : "w-12 flex-col justify-center gap-0.5 py-1.5") +
                  (active
                    ? " bg-primary/14 text-primary font-medium"
                    : " text-muted-foreground hover:bg-muted hover:text-foreground")
                }
              >
                <span
                  className={
                    "inline-flex items-center justify-center rounded-full " +
                    (active && !expanded ? "bg-primary/15 px-2.5 py-0.5" : "")
                  }
                >
                  <BuilderIcon name={item.icon || "home"} className="size-4 shrink-0" />
                </span>
                <span className={expanded ? "truncate text-xs" : "max-w-full truncate text-[10px]"}>{item.label}</span>
              </button>
            )
          })}
        </aside>
      )
    }

    case "bottom-nav": {
      const items = Array.isArray(props.items) ? (props.items as NavSlotItem[]) : []
      const selected = localIndex ?? num(props.selectedIndex, 0)
      return (
        <nav className="border-border bg-background/95 flex w-full shrink-0 items-center justify-around border-t px-2 py-1.5">
          {items.map((item, idx) => {
            const active = idx === selected
            const slot = `item:${idx}`
            return (
              <button
                key={item.id || idx}
                type="button"
                data-flow-source={flowAttr(slot)}
                onClick={(e) => {
                  if (isPreview) setLocalIndex(idx)
                  fire(slot, e)
                }}
                className={
                  "flex flex-1 flex-col items-center justify-center gap-0.5 rounded-[var(--ui-radius-control)] py-1 text-[10px] transition-colors " +
                  (active ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground")
                }
              >
                <span className={"inline-flex items-center justify-center rounded-full px-3 py-0.5 " + (active ? "bg-primary/15" : "")}>
                  <BuilderIcon name={item.icon || "home"} className="size-4" />
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </nav>
      )
    }

    case "floating-toolbar": {
      const items = Array.isArray(props.items) ? (props.items as NavSlotItem[]) : []
      const vibrant = str(props.variant, "standard") === "vibrant"
      return (
        <div
          className={
            "mx-auto inline-flex items-center gap-1 rounded-full border px-2 py-1.5 shadow-[var(--shadow-md)] " +
            (vibrant ? "border-primary/20 bg-primary text-primary-foreground" : "border-border bg-card text-foreground")
          }
        >
          {items.map((item, idx) => {
            const slot = `item:${idx}`
            return (
              <button
                key={item.id || idx}
                type="button"
                data-flow-source={flowAttr(slot)}
                onClick={(e) => fire(slot, e)}
                className={
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-80"
                }
              >
                {item.icon ? <BuilderIcon name={item.icon} className="size-3.5" /> : null}
                {item.label ? <span>{item.label}</span> : null}
              </button>
            )
          })}
        </div>
      )
    }

    // -----------------------------------------------------------------------
    // First-Class Composable Base UI Primitives
    // -----------------------------------------------------------------------
    case "ui-button": {
      const toggleAct = actions?.click?.kind === "toggle-state" ? actions.click : null
      const stateKey = toggleAct?.key || nodeId || "btn"
      const isToggled = Boolean(isPreview && toggleAct && toggleState?.[stateKey])
      const label = isToggled && toggleAct?.label ? toggleAct.label : str(props.label, "Action")
      const icon = isToggled && toggleAct?.icon ? toggleAct.icon : str(props.icon, "")
      const pill = bool(props.pill, false)
      const fullWidth = bool(props.fullWidth, false)
      const variant = (isToggled ? "secondary" : str(props.variant, "default")) as
        | "default"
        | "secondary"
        | "outline"
        | "ghost"
        | "destructive"
      const size = str(props.size, "default") as "xs" | "sm" | "default" | "lg"
      const cornerStyle = connectedCornerStyle(connectedPos, connectedAxis, pill ? "999px" : "var(--ui-radius-control)")
      return (
        <Button
          type="button"
          variant={variant}
          size={size}
          data-flow-source={flowAttr("click")}
          style={cornerStyle}
          onClick={(e) => fire("click", e)}
          className={
            "gap-1.5 " +
            (fullWidth ? "w-full " : "") +
            (pill && !cornerStyle ? "rounded-full " : "")
          }
        >
          {icon ? <BuilderIcon name={icon} className="size-3.5 shrink-0" /> : null}
          <span>{label}</span>
        </Button>
      )
    }

    case "ui-icon-button": {
      const pill = bool(props.pill, true)
      const variant = str(props.variant, "secondary") as "default" | "secondary" | "outline" | "ghost" | "destructive"
      const size = str(props.size, "default")
      const sizeCls = size === "sm" ? "size-8" : size === "lg" ? "size-11" : "size-9"
      const cornerStyle = connectedCornerStyle(connectedPos, connectedAxis, pill ? "999px" : "var(--ui-radius-control)")
      return (
        <Button
          type="button"
          variant={variant}
          size="icon"
          aria-label={str(props.ariaLabel, "Action")}
          data-flow-source={flowAttr("click")}
          style={cornerStyle}
          onClick={(e) => fire("click", e)}
          className={`${sizeCls} ${pill && !cornerStyle ? "rounded-full" : ""}`}
        >
          <BuilderIcon name={str(props.icon, "plus")} className="size-4" />
        </Button>
      )
    }

    case "ui-badge": {
      const checked = localChecked ?? bool(props.checked, false)
      const variant = (checked ? "default" : str(props.variant, "secondary")) as "default" | "secondary" | "outline" | "destructive"
      const icon = str(props.icon, "")
      return (
        <button
          type="button"
          data-flow-source={flowAttr("click")}
          onClick={(e) => {
            if (isPreview) setLocalChecked((v) => !(v ?? bool(props.checked, false)))
            fire("click", e)
          }}
          className="inline-flex"
        >
          <Badge variant={variant} className="gap-1.5 px-2.5 py-1 text-xs">
            {icon ? <BuilderIcon name={icon} className="size-3" /> : null}
            {str(props.label, "Badge")}
          </Badge>
        </button>
      )
    }

    case "ui-text": {
      const role = str(props.role, "heading")
      const align = str(props.align, "left")
      const muted = bool(props.muted, false)
      const roleCls =
        role === "display"
          ? "font-heading text-2xl font-semibold tracking-tight"
          : role === "heading"
            ? "font-heading text-lg font-semibold tracking-tight"
            : role === "title"
              ? "text-sm font-semibold"
              : role === "caption"
                ? "text-xs"
                : "text-sm leading-relaxed"
      const alignCls = align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left"
      return (
        <div className={`w-full ${roleCls} ${alignCls} ${muted ? "text-muted-foreground" : "text-foreground"}`}>
          {str(props.text, "Section Heading")}
        </div>
      )
    }

    case "ui-list-item": {
      const leading = str(props.leadingIcon, "")
      const trailing = str(props.trailingIcon, "chevron-right")
      const showSwitch = bool(props.showSwitch, false)
      const checked = localChecked ?? bool(props.checked, false)
      const surface = str(props.surface, "subtle")
      const cornerStyle = connectedCornerStyle(connectedPos, connectedAxis, "var(--ui-radius-panel)")
      const surfaceCls =
        surface === "card"
          ? "border border-border bg-card"
          : surface === "transparent"
            ? "bg-transparent hover:bg-muted/50"
            : "bg-muted/45 hover:bg-muted/70"
      return (
        <div
          role="button"
          tabIndex={0}
          data-flow-source={flowAttr("click")}
          style={cornerStyle}
          onClick={(e) => {
            if (isPreview && showSwitch) setLocalChecked((v) => !(v ?? bool(props.checked, false)))
            fire("click", e)
          }}
          className={`flex w-full items-center justify-between gap-3 rounded-[var(--ui-radius-panel)] px-3.5 py-2.5 text-left transition-colors ${surfaceCls}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            {leading ? (
              <span className="bg-primary/10 text-primary inline-flex size-8 shrink-0 items-center justify-center rounded-full">
                <BuilderIcon name={leading} className="size-4" />
              </span>
            ) : null}
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{str(props.title, "List Item")}</div>
              {str(props.supporting) ? (
                <div className="text-muted-foreground truncate text-xs">{str(props.supporting)}</div>
              ) : null}
            </div>
          </div>
          {showSwitch ? (
            <Switch
              checked={checked}
              onCheckedChange={(v) => {
                if (isPreview) setLocalChecked(Boolean(v))
              }}
            />
          ) : trailing ? (
            <BuilderIcon name={trailing} className="text-muted-foreground size-4 shrink-0" />
          ) : null}
        </div>
      )
    }

    case "ui-input":
      return (
        <div className="flex w-full flex-col gap-1.5">
          {str(props.label) ? <Label className="text-xs font-medium">{str(props.label)}</Label> : null}
          <Input
            type={str(props.inputType, "text")}
            placeholder={str(props.placeholder, "Type here...")}
            readOnly={!isPreview}
            className="h-9 text-sm"
          />
          {str(props.helper) ? <span className="text-muted-foreground text-[11px]">{str(props.helper)}</span> : null}
        </div>
      )

    case "ui-select": {
      const options = str(props.options, "Option A, Option B")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
      return (
        <div className="flex w-full flex-col gap-1.5">
          {str(props.label) ? <Label className="text-xs font-medium">{str(props.label)}</Label> : null}
          <select
            defaultValue={str(props.selected, options[0] ?? "")}
            disabled={!isPreview}
            className="border-input bg-background text-foreground h-9 w-full rounded-[var(--ui-radius-control)] border px-3 text-sm"
          >
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      )
    }

    case "ui-switch": {
      const checked = localChecked ?? bool(props.checked, true)
      return (
        <div
          data-flow-source={flowAttr("click")}
          className="flex w-full items-center justify-between gap-3 py-0.5"
        >
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">{str(props.label, "Toggle")}</div>
            {str(props.description) ? (
              <div className="text-muted-foreground truncate text-xs">{str(props.description)}</div>
            ) : null}
          </div>
          <Switch
            checked={checked}
            onCheckedChange={(v) => {
              if (isPreview) setLocalChecked(Boolean(v))
              fire("click")
            }}
          />
        </div>
      )
    }

    case "ui-checkbox": {
      const checked = localChecked ?? bool(props.checked, false)
      return (
        <label
          data-flow-source={flowAttr("click")}
          className="flex items-center gap-2.5 py-0.5 text-sm"
        >
          <Checkbox
            checked={checked}
            onCheckedChange={(v) => {
              if (isPreview) setLocalChecked(Boolean(v))
              fire("click")
            }}
          />
          <span>{str(props.label, "Checkbox")}</span>
        </label>
      )
    }

    case "ui-slider": {
      const val = localSlider ?? num(props.value, 64)
      const min = num(props.min, 0)
      const max = num(props.max, 100)
      return (
        <div className="flex w-full flex-col gap-2 py-0.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">{str(props.label, "Slider")}</span>
            <span className="text-muted-foreground font-mono tabular-nums">{val}</span>
          </div>
          <Slider
            value={[val]}
            min={min}
            max={max}
            onValueChange={(next) => {
              if (!isPreview) return
              const v = Array.isArray(next) ? next[0] : next
              if (typeof v === "number") setLocalSlider(v)
            }}
          />
        </div>
      )
    }

    case "ui-tabs": {
      const items = Array.isArray(props.items) ? (props.items as NavSlotItem[]) : []
      const selected = localIndex ?? num(props.selectedIndex, 0)
      const line = str(props.variant, "pill") === "line"
      return (
        <div
          className={
            line
              ? "border-border flex w-full items-center gap-4 border-b"
              : "bg-muted inline-flex items-center gap-1 rounded-[var(--ui-radius-control)] p-1"
          }
        >
          {items.map((item, idx) => {
            const active = idx === selected
            const slot = `item:${idx}`
            return (
              <button
                key={item.id || idx}
                type="button"
                data-flow-source={flowAttr(slot)}
                onClick={(e) => {
                  if (isPreview) setLocalIndex(idx)
                  fire(slot, e)
                }}
                className={
                  line
                    ? "border-b-2 pb-2 text-xs font-medium transition-colors " +
                      (active ? "border-primary text-foreground" : "text-muted-foreground border-transparent hover:text-foreground")
                    : "rounded-[calc(var(--ui-radius-control)-2px)] px-3 py-1 text-xs font-medium transition-colors " +
                      (active ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")
                }
              >
                {item.label}
              </button>
            )
          })}
        </div>
      )
    }

    case "ui-progress": {
      const pct = Math.max(0, Math.min(100, num(props.value, 68)))
      return (
        <div className="flex w-full flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">{str(props.label, "Progress")}</span>
            {bool(props.showValue, true) ? <span className="text-muted-foreground font-mono tabular-nums">{pct}%</span> : null}
          </div>
          <Progress value={pct} />
        </div>
      )
    }

    case "ui-divider": {
      const label = str(props.label, "")
      return label ? (
        <div className="flex w-full items-center gap-3 py-1">
          <Separator className="flex-1" />
          <span className="text-muted-foreground text-[11px]">{label}</span>
          <Separator className="flex-1" />
        </div>
      ) : (
        <Separator className="my-1 w-full" />
      )
    }

    case "ui-image": {
      const src = str(props.src, "")
      const alt = str(props.alt, "Media frame")
      const height = Math.max(60, Math.min(640, num(props.height, 180)))
      const fit = str(props.fit, "cover")
      return src ? (
        <img
          src={src}
          alt={alt}
          data-flow-source={flowAttr("click")}
          onClick={(e) => fire("click", e)}
          style={{ height }}
          className={`w-full rounded-[var(--ui-radius-panel)] ${fit === "contain" ? "object-contain" : "object-cover"}`}
        />
      ) : (
        <div
          data-flow-source={flowAttr("click")}
          onClick={(e) => fire("click", e)}
          style={{ height }}
          className="border-border bg-muted/40 text-muted-foreground flex w-full flex-col items-center justify-center gap-1.5 rounded-[var(--ui-radius-panel)] border border-dashed text-xs"
        >
          <ImageIcon className="size-5 opacity-60" />
          <span>{alt}</span>
        </div>
      )
    }

    // -----------------------------------------------------------------------
    // Existing App Metrics, Charts, Data, Workspace & Marketing Blocks
    // -----------------------------------------------------------------------
    case "kpi-card": {
      const positive = bool(props.positive, true)
      return (
        <Card data-flow-source={flowAttr("click")} onClick={(e) => fire("click", e)} className="flex h-full flex-col justify-between">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-muted-foreground text-xs font-medium">{str(props.label, "Metric")}</CardTitle>
            <Badge variant={positive ? "secondary" : "destructive"}>{str(props.delta, "+0%")}</Badge>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="font-heading text-2xl font-semibold tracking-tight">{str(props.value, "0")}</div>
            <p className="text-muted-foreground mt-1 text-xs">{str(props.note)}</p>
          </CardContent>
        </Card>
      )
    }

    case "stat-progress": {
      const percent = Math.max(0, Math.min(100, num(props.percent, 75)))
      return (
        <Card className="flex h-full flex-col justify-between">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium">{str(props.title, "Progress")}</CardTitle>
              <span className="text-muted-foreground font-mono text-xs">{percent}%</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 pt-0">
            <Progress value={percent} />
            <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
              <span>{str(props.current)}</span>
              <span>{str(props.hint)}</span>
            </div>
          </CardContent>
        </Card>
      )
    }

    case "chart-evil-area": {
      const engine = str(props.engine, "recharts")
      return (
        <Card className="flex h-full flex-col overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium">{str(props.title, "Area Chart")}</CardTitle>
              <Badge variant="outline" className="text-[10px]">
                {engine === "echarts" ? "ECharts" : "Recharts"}
              </Badge>
            </div>
            <CardDescription className="text-xs">{str(props.subtitle)}</CardDescription>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-hidden pt-1">
            <Suspense fallback={<ChartFallback />}>
              <div className="h-full w-full [&>*]:border-0 [&>*]:p-0 [&>*]:shadow-none">
                {engine === "echarts" ? <EvilEChartsArea /> : <EvilRechartsArea />}
              </div>
            </Suspense>
          </CardContent>
        </Card>
      )
    }

    case "chart-tanstack-series": {
      const variant = str(props.variant, "grouped-bar")
      return (
        <Card className="flex h-full flex-col overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium">{str(props.title, "TanStack Chart")}</CardTitle>
              <Badge variant="outline" className="text-[10px]">TanStack</Badge>
            </div>
            <CardDescription className="text-xs">{str(props.subtitle)}</CardDescription>
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-hidden pt-1">
            <Suspense fallback={<ChartFallback />}>
              <div className="h-full w-full [&>*]:border-0 [&>*]:p-0 [&>*]:shadow-none">
                {variant === "area" ? (
                  <TanStackArea />
                ) : variant === "horizontal-bar" ? (
                  <TanStackHorizontalBar />
                ) : variant === "histogram" ? (
                  <TanStackHistogram />
                ) : (
                  <TanStackGroupedBar />
                )}
              </div>
            </Suspense>
          </CardContent>
        </Card>
      )
    }

    case "data-table-card": {
      const showSearch = bool(props.showSearch, true)
      return (
        <Card className="flex h-full flex-col overflow-hidden">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-sm font-medium">{str(props.title, "Data Table")}</CardTitle>
              <CardDescription className="text-xs">{str(props.subtitle)}</CardDescription>
            </div>
            {showSearch ? <Input placeholder={`Filter ${str(props.resource, "records")}...`} className="h-8 w-44 text-xs" readOnly={!isPreview} /> : null}
          </CardHeader>
          <CardContent className="min-h-0 flex-1 overflow-auto pt-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Workspace</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Rosewood Atelier</TableCell>
                  <TableCell>Enterprise</TableCell>
                  <TableCell className="text-right"><Badge variant="secondary">Active</Badge></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Eucordia Events</TableCell>
                  <TableCell>Pro</TableCell>
                  <TableCell className="text-right"><Badge variant="secondary">Active</Badge></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Northstar Ops</TableCell>
                  <TableCell>Team</TableCell>
                  <TableCell className="text-right"><Badge variant="outline">Trial</Badge></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )
    }

    case "activity-feed": {
      const dense = bool(props.dense, false)
      return (
        <Card className="flex h-full flex-col">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{str(props.title, "Recent Activity")}</CardTitle>
            <CardDescription className="text-xs">{str(props.subtitle)}</CardDescription>
          </CardHeader>
          <CardContent className={`flex-1 ${dense ? "space-y-2" : "space-y-3"} pt-1 text-xs`}>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-medium">Published theme tokens</span>
              <span className="text-muted-foreground shrink-0">2m ago</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-medium">Synced open-code registry</span>
              <span className="text-muted-foreground shrink-0">14m ago</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-medium">Updated workspace flows</span>
              <span className="text-muted-foreground shrink-0">1h ago</span>
            </div>
          </CardContent>
        </Card>
      )
    }

    case "ai-chat-card":
      return (
        <Card className="flex h-full flex-col">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">{str(props.title, "Assistant")}</CardTitle>
            <Badge variant="outline" className="font-mono text-[10px]">{str(props.modelLabel, "ctx.chat")}</Badge>
          </CardHeader>
          <CardContent className="flex-1 space-y-2 pt-1 text-xs">
            <div className="bg-muted text-muted-foreground rounded-md p-3">
              Ready to inspect workspace records, charts, or views.
            </div>
          </CardContent>
          <CardFooter className="gap-2 pt-0">
            <Input placeholder={str(props.placeholder, "Type a message...")} className="h-8 text-xs" readOnly={!isPreview} />
            <Button size="icon-sm" type="button" aria-label="Send" title="Send" className="shrink-0">
              <BuilderIcon name="send" className="size-3.5" />
            </Button>
          </CardFooter>
        </Card>
      )

    case "form-card":
      return (
        <Card className="flex h-full flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">{str(props.title, "Quick Capture")}</CardTitle>
            <CardDescription className="text-xs">{str(props.description)}</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-3 pt-0">
            <div className="space-y-1">
              <Label className="text-xs">Name</Label>
              <Input placeholder="Workspace name" className="h-8 text-xs" readOnly={!isPreview} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Email</Label>
              <Input type="email" placeholder="team@studio.com" className="h-8 text-xs" readOnly={!isPreview} />
            </div>
          </CardContent>
          <CardFooter className="justify-end pt-0">
            <Button size="sm" type="button" data-flow-source={flowAttr("click")} onClick={(e) => fire("click", e)}>
              {str(props.submitLabel, "Save Record")}
            </Button>
          </CardFooter>
        </Card>
      )

    case "bento-feature-card":
      return (
        <Card className="flex h-full flex-col justify-between">
          <CardHeader className="space-y-2 pb-2">
            <Badge variant="secondary" className="w-fit">{str(props.eyebrow, "Feature")}</Badge>
            <CardTitle className="font-heading text-lg leading-snug">{str(props.title, "Spotlight")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-muted-foreground text-xs leading-relaxed">{str(props.body)}</p>
          </CardContent>
          <CardFooter className="pt-0">
            <Button size="sm" variant="outline" type="button" data-flow-source={flowAttr("click")} onClick={(e) => fire("click", e)}>
              {str(props.ctaLabel, "Learn More")}
            </Button>
          </CardFooter>
        </Card>
      )

    case "hero-split":
      return (
        <section className="border-border bg-card flex h-full flex-col items-start justify-center gap-3 rounded-[var(--ui-radius-panel)] border p-6 md:p-8">
          <Badge variant="secondary">{str(props.eyebrow)}</Badge>
          <h1 className="font-heading max-w-2xl text-2xl font-semibold tracking-tight md:text-3xl">{str(props.headline)}</h1>
          <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">{str(props.subcopy)}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button size="sm" type="button" data-flow-source={flowAttr("click")} onClick={(e) => fire("click", e)}>
              {str(props.primaryCta, "Get Started")}
            </Button>
            <Button size="sm" variant="outline" type="button">
              {str(props.secondaryCta, "Inspect Code")}
            </Button>
          </div>
        </section>
      )

    case "pricing-tiers": {
      const highlight = str(props.highlightTier, "Studio")
      return (
        <section className="border-border bg-card flex h-full flex-col gap-4 rounded-[var(--ui-radius-panel)] border p-6">
          <div>
            <h2 className="font-heading text-lg font-semibold">{str(props.heading, "Pricing")}</h2>
            <p className="text-muted-foreground text-xs">{str(props.subheading)}</p>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              { name: "Starter", price: "$0", note: "Open-source core + theme tokens", featured: false },
              { name: highlight, price: "$29", note: "Full builders, charts & registry", featured: true },
              { name: "Enterprise", price: "Custom", note: "Dedicated design systems", featured: false },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`flex flex-col justify-between gap-3 rounded-[var(--ui-radius-control)] border p-4 ${tier.featured ? "border-primary bg-accent/20" : "border-border"}`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{tier.name}</span>
                    {tier.featured ? <Badge>Popular</Badge> : null}
                  </div>
                  <div className="font-heading text-2xl font-semibold">{tier.price}</div>
                  <p className="text-muted-foreground text-xs">{tier.note}</p>
                </div>
                <Button size="sm" type="button" variant={tier.featured ? "default" : "outline"} className="w-full">
                  Choose {tier.name}
                </Button>
              </div>
            ))}
          </div>
        </section>
      )
    }

    case "cta-banner":
      return (
        <section className="border-border bg-card flex h-full flex-col items-start justify-between gap-3 rounded-[var(--ui-radius-panel)] border p-5 md:flex-row md:items-center">
          <div>
            <h3 className="font-heading text-base font-semibold">{str(props.title)}</h3>
            <p className="text-muted-foreground text-xs">{str(props.description)}</p>
          </div>
          <Button size="sm" type="button" data-flow-source={flowAttr("click")} onClick={(e) => fire("click", e)}>
            {str(props.ctaLabel, "Export Project")}
          </Button>
        </section>
      )

    case "ascii-surface": {
      const mode = str(props.mode, "piece")
      const colorMode = (str(props.colorMode, "native") as AsciiColorMode) || "native"
      const paused = !bool(props.playing, true)
      const title = str(props.title)
      const pieceRaw = str(props.piece, "tokyo-rain")
      const pieceName: PieceName = isPiece(pieceRaw) ? pieceRaw : "tokyo-rain"
      const bannerFont = (str(props.bannerFont, "bold") as FontName) || "bold"
      return (
        <Card className="flex h-full flex-col overflow-hidden">
          <CardContent className="flex h-full flex-col items-center justify-center gap-2 p-4">
            {title ? <div className="text-muted-foreground self-start text-xs font-medium">{title}</div> : null}
            {mode === "banner" ? (
              <Banner
                text={str(props.bannerText, "NAVIN")}
                font={bannerFont}
                colorMode={colorMode}
                paused={paused}
                className="max-w-full overflow-hidden font-mono text-[10px] leading-[1.12]"
              />
            ) : (
              <Ascii
                piece={pieceName}
                colorMode={colorMode}
                paused={paused}
                className="max-h-60 w-full max-w-full overflow-hidden font-mono text-[10px] leading-[1.12]"
              />
            )}
          </CardContent>
        </Card>
      )
    }

    case "catalog-part":
      return (
        <CatalogPartRenderer
          demoFile={str(props.demoFile)}
          shellName={str(props.shellName)}
          partId={str(props.partId)}
          title={str(props.title, "Studio Part")}
          subtitle={str(props.subtitle)}
          showFrame={bool(props.showFrame, true)}
        />
      )

    default:
      return (
        <Card className="flex h-full items-center justify-center p-4 text-xs text-muted-foreground">
          Unknown block: {blockType}
        </Card>
      )
  }
}
