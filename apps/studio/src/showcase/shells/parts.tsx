import { useContext, type ReactNode } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"

import { PhosphorGlyph } from "../icons/Glyphs"
import type { PhosphorIconName, PhosphorWeight } from "../icons/phosphor-icons"
import { ShellConfigContext, defaultShellConfig, useShellConfig } from "./shell-config"

export const cx = (...values: Array<string | false | null | undefined>) => values.filter(Boolean).join(" ")

export type SoftTone = "accent" | "rose" | "sage" | "gold" | "plum" | "ocean" | "ink" | "muted"

export const softTone: Record<SoftTone, string> = {
  accent: "bg-primary/12 text-primary",
  rose: "bg-chart-1/15 text-chart-1",
  sage: "bg-chart-2/15 text-chart-2",
  gold: "bg-chart-3/18 text-chart-3",
  plum: "bg-chart-4/15 text-chart-4",
  ocean: "bg-chart-5/15 text-chart-5",
  ink: "bg-foreground/8 text-foreground",
  muted: "bg-muted text-muted-foreground",
}

export const solidTone: Record<SoftTone, string> = {
  accent: "bg-primary text-primary-foreground",
  rose: "bg-chart-1 text-background",
  sage: "bg-chart-2 text-background",
  gold: "bg-chart-3 text-background",
  plum: "bg-chart-4 text-background",
  ocean: "bg-chart-5 text-background",
  ink: "bg-foreground text-background",
  muted: "bg-secondary text-secondary-foreground",
}

export const dotTone: Record<SoftTone, string> = {
  accent: "bg-primary", rose: "bg-chart-1", sage: "bg-chart-2", gold: "bg-chart-3",
  plum: "bg-chart-4", ocean: "bg-chart-5", ink: "bg-foreground", muted: "bg-muted-foreground",
}

const progressTone: Record<SoftTone, string> = {
  accent: "[&_[data-slot=progress-indicator]]:bg-primary",
  rose: "[&_[data-slot=progress-indicator]]:bg-chart-1",
  sage: "[&_[data-slot=progress-indicator]]:bg-chart-2",
  gold: "[&_[data-slot=progress-indicator]]:bg-chart-3",
  plum: "[&_[data-slot=progress-indicator]]:bg-chart-4",
  ocean: "[&_[data-slot=progress-indicator]]:bg-chart-5",
  ink: "[&_[data-slot=progress-indicator]]:bg-foreground",
  muted: "[&_[data-slot=progress-indicator]]:bg-muted-foreground",
}

export function Glyph({ name, weight = "regular", className }: { name: PhosphorIconName; weight?: PhosphorWeight; className?: string }) {
  return <PhosphorGlyph name={name} weight={weight} className={className ?? "size-4 shrink-0"} />
}

/** Brand lockup composed from the catalog Avatar. */
export function BrandMark({ label = "Eucordia", compact = false, icon = "Heart" as PhosphorIconName, sub }: { label?: string; compact?: boolean; icon?: PhosphorIconName; sub?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar className="size-8 rounded-[var(--ui-radius-pill)] after:rounded-[var(--ui-radius-pill)]">
        <AvatarFallback className="rounded-[var(--ui-radius-pill)] bg-primary text-primary-foreground">
          <PhosphorGlyph name={icon} weight="fill" size={16} />
        </AvatarFallback>
      </Avatar>
      {compact ? null : (
        <span className="min-w-0">
          <span className="block truncate font-heading text-sm leading-tight font-semibold tracking-tight">{label}</span>
          {sub ? <span className="block truncate text-[10px] leading-tight text-muted-foreground">{sub}</span> : null}
        </span>
      )}
    </div>
  )
}

/** Initials avatar built on the catalog Avatar + AvatarFallback. */
export function Initials({ initials, tone = "muted", className }: { initials: string; tone?: SoftTone; className?: string }) {
  return (
    <Avatar size="sm" className={cx("size-7 after:hidden", className)}>
      <AvatarFallback className={cx("text-[10px] font-semibold", softTone[tone])}>{initials}</AvatarFallback>
    </Avatar>
  )
}

/** Status/count pill built on the catalog Badge. */
export function SoftBadge({ children, tone = "muted", className }: { children: ReactNode; tone?: SoftTone; className?: string }) {
  return (
    <Badge
      variant="secondary"
      className={cx("gap-1 rounded-full border-transparent px-2 py-0.5 text-[10px] leading-4 font-medium whitespace-nowrap", softTone[tone], className)}
    >
      {children}
    </Badge>
  )
}

export function StatusDot({ tone = "sage", pulse = false }: { tone?: SoftTone; pulse?: boolean }) {
  return <span className={cx("inline-block size-1.5 shrink-0 rounded-full", dotTone[tone], pulse && "animate-pulse")} />
}

/** Progress bar built on the catalog Progress primitive (Base UI). */
export function ProgressLine({ value, tone = "accent", className }: { value: number; tone?: SoftTone; className?: string }) {
  return (
    <Progress
      value={Math.max(0, Math.min(100, value))}
      className={cx("block h-1.5 gap-0", progressTone[tone], className)}
    />
  )
}

/** Panel/card built on the catalog Card. Marks itself for the shell surface dial. */
export function ShellCard({ className, children, ...props }: React.ComponentProps<typeof Card>) {
  return (
    <Card
      data-shell-card=""
      className={cx("gap-0 rounded-[var(--ui-radius-panel)] border border-border bg-card py-0 text-sm ring-0", className)}
      {...props}
    >
      {children}
    </Card>
  )
}

/** Pill filter built on the catalog Button (used by tag/category filters). */
export function FilterChip({ active, children, badge, onClick }: { active: boolean; children: ReactNode; badge?: ReactNode; onClick: () => void }) {
  return (
    <Button
      type="button"
      size="sm"
      variant={active ? "default" : "outline"}
      aria-pressed={active}
      onClick={onClick}
      className="h-8 gap-1.5 rounded-full px-3 text-xs font-medium"
    >
      {children}
      {badge != null ? (
        <span className={cx("rounded-full px-1.5 text-[10px]", active ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground")}>{badge}</span>
      ) : null}
    </Button>
  )
}

/** Renders children only while the named section is enabled in the shell config. */
export function ShellSection({ id, children }: { id: string; children: ReactNode }) {
  const config = useContext(ShellConfigContext)
  if (config && config.sections[id] === false) return null
  return <>{children}</>
}

export function TopBar({ title, subtitle, leading, children }: { title: string; subtitle?: string; leading?: ReactNode; children?: ReactNode }) {
  const config = useContext(ShellConfigContext)
  const mode = config?.header ?? "full"
  if (mode === "hidden") return null
  return (
    <header className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/70 px-4 py-2">
      <div className="flex min-w-0 items-center gap-3">
        {leading}
        <div className="min-w-0">
          <div className="truncate font-heading text-sm font-semibold tracking-tight">{title}</div>
          {subtitle ? <div className="truncate text-[11px] text-muted-foreground">{subtitle}</div> : null}
        </div>
      </div>
      {children && mode === "full" ? <div className="flex shrink-0 items-center gap-2">{children}</div> : null}
    </header>
  )
}

export interface NavEntry { label: string; icon: PhosphorIconName; badge?: string; active?: boolean }

/** Navigation rail built on catalog Button, Badge, Separator and Avatar. */
export function SideNav({ entries, brand, sub, compact = false, footer, className }: { entries: NavEntry[]; brand: string; sub?: string; compact?: boolean; footer?: ReactNode; className?: string }) {
  const config = useContext(ShellConfigContext)
  const mode = config ? config.nav : compact ? "compact" : "full"
  if (mode === "hidden") return null
  const isCompact = mode === "compact"
  return (
    <aside className={cx("flex shrink-0 flex-col border-r border-border bg-[var(--ui-rail,var(--card))]", isCompact ? "w-14 items-center px-2 py-3" : "w-52 px-3 py-3", className)}>
      <div className={cx("flex items-center", isCompact ? "justify-center" : "px-1")}>
        <BrandMark label={brand} sub={sub} compact={isCompact} />
      </div>
      <Separator className={isCompact ? "my-3 w-8" : "my-3"} />
      {isCompact ? null : <div className="px-2 workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Plan</div>}
      <nav className={cx("mt-1 flex flex-1 flex-col gap-0.5", isCompact ? "items-center" : "")}>
        {entries.map((entry) => (
          <Button
            key={entry.label}
            type="button"
            variant="ghost"
            size={isCompact ? "icon-sm" : "sm"}
            title={entry.label}
            aria-current={entry.active ? "page" : undefined}
            className={cx(
              "text-xs font-medium",
              isCompact ? "justify-center" : "w-full justify-start gap-2 px-2",
              entry.active && "bg-[var(--ui-control-active-bg)] text-primary",
            )}
          >
            <Glyph name={entry.icon} weight={entry.active ? "fill" : "regular"} />
            {isCompact ? null : <span className="flex-1 truncate text-left">{entry.label}</span>}
            {!isCompact && entry.badge ? <Badge variant="secondary" className="px-1.5 text-[10px]">{entry.badge}</Badge> : null}
          </Button>
        ))}
      </nav>
      {footer ? (
        <>
          <Separator className={isCompact ? "my-3 w-8" : "my-3"} />
          <div className={isCompact ? "flex justify-center [&_span.min-w-0]:hidden" : ""}>{footer}</div>
        </>
      ) : null}
    </aside>
  )
}

/** Toolbar action built on the catalog Button (icon-only per Studio header rules). */
export function ToolbarButton({ icon, label, primary = false }: { icon: PhosphorIconName; label: string; primary?: boolean }) {
  return (
    <Button type="button" size="icon-sm" variant={primary ? "default" : "outline"} aria-label={label} title={label}>
      <PhosphorGlyph name={icon} size={14} weight={primary ? "bold" : "regular"} />
    </Button>
  )
}

export function Ring({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("flex min-h-0 min-w-0 flex-col", className)}>{children}</div>
}

/** First font family name currently applied to a theme role CSS variable (auto-detected, not hard-coded). */
export function themeFontName(cssVar: "--font-sans" | "--font-display" | "--font-label" | "--font-mono"): string {
  if (typeof document === "undefined") return "System"
  const raw = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim()
  const first = (raw.split(",")[0] ?? "").replace(/['"]/g, "").replace(/\s*Variable$/, "").trim()
  if (!first || first.startsWith("ui-") || raw.includes("system-ui")) return "System"
  return first
}

export { useShellConfig, defaultShellConfig }
