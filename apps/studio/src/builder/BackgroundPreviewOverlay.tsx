import { useState } from "react"
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  Shuffle,
  Sparkles,
} from "lucide-react"

import type { ThemeParams } from "@navin_hill/ui-studio-theme"
import { Avatar, AvatarFallback } from "@/registry/bases/base/ui/avatar"
import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/bases/base/ui/card"
import { Input } from "@/registry/bases/base/ui/input"
import { Progress } from "@/registry/bases/base/ui/progress"
import { Separator } from "@/registry/bases/base/ui/separator"

import { NavinHillLogo } from "../components/NavinHillLogo"

export type BackgroundOverlayMode = "clean" | "hero" | "card" | "shell"
export type BackgroundPreviewBreakpoint = "lg" | "md" | "sm"

interface BackgroundPreviewOverlayProps {
  mode: BackgroundOverlayMode
  breakpoint: BackgroundPreviewBreakpoint
  name: string
  category: string
  engine: string
  shaderSpeed: number
  activeTheme: ThemeParams
  onApply: () => void
  onShuffle: () => void
}

const SHELL_NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "activity", label: "Activity", icon: Activity },
  { id: "settings", label: "Settings", icon: Settings },
] as const

type ShellNavId = (typeof SHELL_NAV)[number]["id"]

const SHELL_METRICS = [
  { label: "Active Sessions", value: "14.8k", delta: "+12.4%" },
  { label: "p95 Latency", value: "38 ms", delta: "-6 ms" },
  { label: "Uptime", value: "99.98%", delta: "Nominal" },
] as const

const SHELL_ACTIVITY = [
  { initials: "NH", title: "Theme tokens published", meta: "2m ago", status: "Live" },
  { initials: "AS", title: "Registry manifest synced", meta: "18m ago", status: "Verified" },
  { initials: "MK", title: "WCAG AA audit passed", meta: "1h ago", status: "11 / 11" },
] as const

export function BackgroundPreviewOverlay({
  mode,
  breakpoint,
  name,
  category,
  engine,
  shaderSpeed,
  activeTheme,
  onApply,
  onShuffle,
}: BackgroundPreviewOverlayProps) {
  const [activeNav, setActiveNav] = useState<ShellNavId>("overview")
  const [workspaceName, setWorkspaceName] = useState("Rosewood Atelier")

  if (mode === "clean") return null

  const isMobile = breakpoint === "sm"
  const isTablet = breakpoint === "md"
  const solidityPct = Math.round(activeTheme.shell.surfaceOpacity * 100)

  if (mode === "hero") {
    return (
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col overflow-y-auto p-3 @[560px]:p-5">
        {/* Real Studio top navigation bar */}
        <header className="border-[var(--ui-divider)] bg-[var(--ui-panel)]/85 pointer-events-auto flex h-11 shrink-0 items-center justify-between gap-3 rounded-[var(--ui-radius-shell)] border px-3.5 shadow-[var(--shadow-sm)] backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <NavinHillLogo className="h-4 w-7 shrink-0" />
            {!isMobile ? (
              <nav className="hidden items-center gap-1 @[600px]:flex" aria-label="Preview navigation">
                {["System", "Components", "Themes"].map((item) => (
                  <span
                    key={item}
                    className="text-muted-foreground hover:text-foreground cursor-default rounded-[var(--ui-radius-control)] px-2.5 py-1 text-xs font-medium"
                  >
                    {item}
                  </span>
                ))}
              </nav>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {!isMobile ? (
              <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={onShuffle}>
                <Shuffle className="size-3.5" />
              </Button>
            ) : null}
            <Button size="sm" className="h-7 px-2.5 text-xs" onClick={onApply}>
              Apply
            </Button>
          </div>
        </header>

        {/* Centered Hero Content */}
        <div className="my-auto flex flex-col items-center gap-4 py-6 text-center @[560px]:py-10">
          <Badge variant="secondary" className="bg-[var(--ui-panel)]/85 gap-1.5 backdrop-blur-md">
            <Sparkles className="text-primary size-3" />
            {category} · {engine}
          </Badge>
          <h2
            className={
              "font-heading max-w-xl font-semibold tracking-tight " +
              (isMobile ? "text-2xl" : isTablet ? "text-3xl" : "text-3xl @[760px]:text-4xl")
            }
          >
            {name}
          </h2>
          <p className="text-foreground/80 max-w-md text-xs leading-relaxed @[560px]:text-sm">
            Real surfaces, typography, and controls rendered over your live composition at {solidityPct}% panel solidity.
          </p>
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 pt-1">
            <Button size="sm" className="gap-1.5" onClick={onApply}>
              Apply to Theme <ArrowRight className="size-3.5" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="bg-[var(--ui-panel)]/80 backdrop-blur-md"
              onClick={onShuffle}
            >
              Shuffle
            </Button>
          </div>

          {/* Real Studio Metric Cards */}
          <div
            className={
              "pointer-events-auto mt-2 grid w-full max-w-2xl gap-2.5 text-left " +
              (isMobile ? "grid-cols-1" : "grid-cols-1 @[540px]:grid-cols-3")
            }
          >
            {SHELL_METRICS.map((metric) => (
              <Card key={metric.label} className="bg-[var(--ui-panel)]/85 backdrop-blur-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 px-3.5 pt-3 pb-1">
                  <CardDescription className="text-[11px]">{metric.label}</CardDescription>
                  <Badge variant="secondary" className="text-[10px]">
                    {metric.delta}
                  </Badge>
                </CardHeader>
                <CardContent className="px-3.5 pb-3">
                  <div className="font-heading text-lg font-semibold">{metric.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (mode === "card") {
    return (
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-y-auto p-3 @[560px]:p-6">
        <div
          className={
            "pointer-events-auto grid w-full items-stretch gap-3 " +
            (isMobile ? "max-w-sm grid-cols-1" : "max-w-3xl grid-cols-1 @[640px]:grid-cols-2")
          }
        >
          {/* Primary Surface & Form Card */}
          <Card className="bg-[var(--ui-panel)]/90 flex flex-col justify-between shadow-[var(--shadow-lg)] backdrop-blur-md">
            <CardHeader className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">{category}</Badge>
                <span className="text-muted-foreground font-mono text-[11px]">{solidityPct}% solid</span>
              </div>
              <CardTitle className="font-heading text-lg">{name}</CardTitle>
              <CardDescription className="text-xs">
                Inspect form controls, dividers, and foreground contrast over this live canvas.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-foreground/80 block text-xs font-medium" htmlFor="bg-preview-workspace">
                  Workspace Name
                </label>
                <Input
                  id="bg-preview-workspace"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Contrast & Legibility</span>
                  <span className="font-mono text-[11px] font-medium">WCAG AA</span>
                </div>
                <Progress value={94} className="h-1.5" />
              </div>
            </CardContent>
            <CardFooter className="justify-between gap-2 border-t border-border pt-3">
              <Button size="sm" variant="outline" onClick={onShuffle}>
                Shuffle
              </Button>
              <Button size="sm" className="gap-1.5" onClick={onApply}>
                <Check className="size-3.5" />
                Apply
              </Button>
            </CardFooter>
          </Card>

          {/* Secondary Telemetry Card (shown alongside on tablet/desktop) */}
          {!isMobile ? (
            <Card className="bg-[var(--ui-panel)]/90 hidden flex-col justify-between shadow-[var(--shadow-lg)] backdrop-blur-md @[640px]:flex">
              <CardHeader className="space-y-1">
                <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
                <CardDescription className="text-xs">
                  Motion {shaderSpeed.toFixed(2)} · {engine}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2.5">
                {SHELL_ACTIVITY.map((entry, idx) => (
                  <div key={entry.title}>
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar className="size-7 shrink-0">
                          <AvatarFallback className="text-[10px] font-medium">{entry.initials}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium">{entry.title}</div>
                          <div className="text-muted-foreground text-[11px]">{entry.meta}</div>
                        </div>
                      </div>
                      <Badge variant="outline" className="shrink-0 text-[10px]">
                        {entry.status}
                      </Badge>
                    </div>
                    {idx < SHELL_ACTIVITY.length - 1 ? <Separator className="mt-2.5" /> : null}
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    )
  }

  // mode === "shell": Responsive real Studio App Shell (Desktop sidebar / Tablet icon rail / Mobile header + bottom tabs)
  const activeNavLabel = SHELL_NAV.find((n) => n.id === activeNav)?.label ?? "Overview"

  if (isMobile) {
    return (
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col gap-2.5 p-2.5">
        {/* Mobile Top Bar */}
        <header className="border-[var(--ui-divider)] bg-[var(--ui-panel)] pointer-events-auto flex h-11 shrink-0 items-center justify-between gap-2 rounded-[var(--ui-radius-shell)] border px-3 shadow-[var(--shadow-md)]">
          <div className="flex min-w-0 items-center gap-2">
            <Menu className="text-muted-foreground size-4 shrink-0" />
            <NavinHillLogo className="h-3.5 w-6 shrink-0" />
            <span className="truncate text-xs font-semibold">{activeNavLabel}</span>
          </div>
          <Avatar className="size-6 shrink-0">
            <AvatarFallback className="text-[10px]">NH</AvatarFallback>
          </Avatar>
        </header>

        {/* Mobile Scrollable Content */}
        <div className="border-[var(--ui-divider)] bg-[var(--ui-panel)] pointer-events-auto flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto rounded-[var(--ui-radius-shell)] border p-3 shadow-[var(--shadow-md)]">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-heading truncate text-sm font-semibold">{name}</div>
              <div className="text-muted-foreground truncate text-[11px]">{engine} · {solidityPct}% solid</div>
            </div>
            <Badge variant="secondary" className="shrink-0 text-[10px]">Mobile</Badge>
          </div>

          <Separator />

          <div className="grid grid-cols-1 gap-2">
            {SHELL_METRICS.slice(0, 2).map((metric) => (
              <Card key={metric.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 px-3 pt-2.5 pb-1">
                  <CardDescription className="text-[11px]">{metric.label}</CardDescription>
                  <Badge variant="secondary" className="text-[10px]">{metric.delta}</Badge>
                </CardHeader>
                <CardContent className="px-3 pb-2.5">
                  <div className="font-heading text-base font-semibold">{metric.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader className="px-3 pt-2.5 pb-1.5">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-xs font-medium">Surface Solidity</CardTitle>
                <span className="text-muted-foreground font-mono text-[11px]">{solidityPct}%</span>
              </div>
            </CardHeader>
            <CardContent className="px-3 pb-3">
              <Progress value={solidityPct} className="h-1.5" />
            </CardContent>
          </Card>
        </div>

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label="Mobile preview navigation"
          className="border-[var(--ui-divider)] bg-[var(--ui-panel)] pointer-events-auto grid h-12 shrink-0 grid-cols-4 items-center gap-1 rounded-[var(--ui-radius-shell)] border px-1.5 shadow-[var(--shadow-md)]"
        >
          {SHELL_NAV.map((item) => {
            const Icon = item.icon
            const active = activeNav === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={
                  "flex h-9 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--ui-radius-control)] transition-colors " +
                  (active
                    ? "bg-[var(--ui-control-active-bg)] text-primary"
                    : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                }
              >
                <Icon className="size-3.5" />
                <span className="text-[9px] font-medium">{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>
    )
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex gap-3 p-3 @[720px]:p-4">
      {/* Sidebar Rail: Compact icon rail on tablet, full labeled sidebar on desktop */}
      <aside
        className={
          "border-[var(--ui-divider)] bg-[var(--ui-panel)] pointer-events-auto flex shrink-0 flex-col gap-2 rounded-[var(--ui-radius-shell)] border p-2.5 shadow-[var(--shadow-md)] " +
          (isTablet ? "w-14 items-center" : "w-14 items-center @[780px]:w-48 @[780px]:items-stretch")
        }
      >
        <div
          className={
            "flex h-8 items-center gap-2 px-1 " +
            (isTablet ? "justify-center" : "justify-center @[780px]:justify-start")
          }
        >
          <NavinHillLogo className="h-4 w-7 shrink-0" />
          {!isTablet ? <span className="hidden truncate text-xs font-semibold @[780px]:inline">Workspace</span> : null}
        </div>
        <Separator />
        <nav className="flex flex-1 flex-col gap-1" aria-label="Shell preview navigation">
          {SHELL_NAV.map((item) => {
            const Icon = item.icon
            const active = activeNav === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                title={item.label}
                aria-label={item.label}
                className={
                  "flex h-8 cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2 text-xs font-medium transition-colors " +
                  (isTablet ? "w-8 justify-center px-0" : "w-8 justify-center px-0 @[780px]:w-full @[780px]:justify-start @[780px]:px-2.5") +
                  " " +
                  (active
                    ? "bg-primary text-primary-foreground shadow-[var(--shadow-xs)]"
                    : "text-foreground/75 hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                }
              >
                <Icon className="size-3.5 shrink-0" />
                {!isTablet ? <span className="hidden truncate @[780px]:inline">{item.label}</span> : null}
              </button>
            )
          })}
        </nav>
      </aside>

      {/* Main Floating Workspace Panel */}
      <div className="border-[var(--ui-divider)] bg-[var(--ui-panel)] pointer-events-auto flex min-w-0 flex-1 flex-col overflow-hidden rounded-[var(--ui-radius-shell)] border shadow-[var(--shadow-md)]">
        <header className="border-border flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-heading truncate text-sm font-semibold">{activeNavLabel}</span>
            <Badge variant="secondary" className="hidden shrink-0 text-[10px] @[540px]:inline-flex">
              {name}
            </Badge>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="border-border bg-muted/50 hidden h-7 w-40 items-center gap-1.5 rounded-[var(--ui-radius-control)] border px-2 text-[11px] text-muted-foreground @[640px]:flex">
              <Search className="size-3 shrink-0" />
              <span className="truncate">Search workspace...</span>
            </div>
            <Avatar className="size-7 shrink-0">
              <AvatarFallback className="text-[10px] font-medium">NH</AvatarFallback>
            </Avatar>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          <div
            className={
              "grid gap-3 " +
              (isTablet ? "grid-cols-2" : "grid-cols-1 @[520px]:grid-cols-2 @[820px]:grid-cols-3")
            }
          >
            {SHELL_METRICS.map((metric) => (
              <Card key={metric.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 px-3.5 pt-3 pb-1">
                  <CardDescription className="truncate text-[11px]">{metric.label}</CardDescription>
                  <Badge variant="secondary" className="shrink-0 text-[10px]">{metric.delta}</Badge>
                </CardHeader>
                <CardContent className="px-3.5 pb-3">
                  <div className="font-heading text-lg font-semibold">{metric.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div
            className={
              "grid flex-1 gap-3 " +
              (isTablet ? "grid-cols-1" : "grid-cols-1 @[700px]:grid-cols-[1.25fr_1fr]")
            }
          >
            <Card className="flex flex-col justify-between">
              <CardHeader className="space-y-1 px-4 pt-3.5 pb-2">
                <CardTitle className="text-xs font-semibold">Theme Surface Calibration</CardTitle>
                <CardDescription className="text-[11px]">
                  {category} · {engine} · Motion {shaderSpeed.toFixed(2)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 px-4 pb-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Panel Solidity</span>
                    <span className="font-mono text-[11px] font-medium">{solidityPct}%</span>
                  </div>
                  <Progress value={solidityPct} className="h-1.5" />
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={onShuffle}>
                    Shuffle
                  </Button>
                  <Button size="sm" className="h-7 text-xs" onClick={onApply}>
                    Apply to Theme
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="flex flex-col">
              <CardHeader className="px-4 pt-3.5 pb-2">
                <CardTitle className="text-xs font-semibold">Activity</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 px-4 pb-3.5">
                {SHELL_ACTIVITY.map((entry) => (
                  <div key={entry.title} className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Avatar className="size-6 shrink-0">
                        <AvatarFallback className="text-[9px]">{entry.initials}</AvatarFallback>
                      </Avatar>
                      <span className="truncate text-xs">{entry.title}</span>
                    </div>
                    <Badge variant="outline" className="shrink-0 text-[10px]">{entry.status}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
