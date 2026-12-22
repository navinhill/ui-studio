import { useMemo } from "react"
import {
  ArrowRight,
  Bot,
  Boxes,
  ChartColumn,
  ClipboardList,
  Component as ComponentIcon,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Palette,
  PanelTop,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Wand2,
} from "lucide-react"

import { applyPreset, FONT_OPTIONS, THEME_PRESETS, THEME_STYLES, type ThemeParams } from "@navin_hill/ui-studio-theme"
import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"

import { NavinHillLogo } from "../components/NavinHillLogo"
import type { StudioGroup } from "./modules"

interface LandingPageProps {
  groups: StudioGroup[]
  theme: ThemeParams
  dark: boolean
  onOpenWorkbench: () => void
  onSelectPreset: (id: string) => void
  onToggleDark: () => void
}

const FEATURED_PRESET_IDS = [
  "rosewood-manor",
  "atelier-linen",
  "obsidian-noir",
  "nordic-slate",
  "forest-canopy",
  "cobalt-studio",
]

const GROUP_META: Record<string, { icon: typeof LayoutGrid; badge: string }> = {
  builders: { icon: LayoutGrid, badge: "Visual" },
  components: { icon: ComponentIcon, badge: "Primitives" },
  tables: { icon: Table2, badge: "Data Grids" },
  charts: { icon: ChartColumn, badge: "3 Engines" },
  ai: { icon: Bot, badge: "AI Suite" },
  motion: { icon: Sparkles, badge: "Motion" },
  backgrounds: { icon: Wand2, badge: "Shaders" },
  forms: { icon: ClipboardList, badge: "Forms & Hooks" },
  blocks: { icon: Boxes, badge: "Composed" },
  shells: { icon: PanelTop, badge: "Layouts" },
  apps: { icon: LayoutTemplate, badge: "Templates" },
  icons: { icon: Shapes, badge: "Open Source" },
}

export function LandingPage({
  groups,
  theme,
  dark,
  onOpenWorkbench,
  onSelectPreset,
  onToggleDark,
}: LandingPageProps) {
  const stats = useMemo(() => {
    const countItems = (g: StudioGroup) =>
      g.id === "charts" ? g.items.filter((i) => i.name !== "all").length
        : g.id === "icons" ? g.items.filter((i) => i.name !== "all-icons").length
          : g.items.length
    const totalItems = groups.reduce((acc, g) => acc + countItems(g), 0)
    const chartsCount = countItems(groups.find((g) => g.id === "charts")!)
    return { totalItems, chartsCount }
  }, [groups])

  const featuredPresets = useMemo(() => {
    const picked = FEATURED_PRESET_IDS
      .map((id) => THEME_PRESETS.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
    return picked.length >= 4 ? picked : THEME_PRESETS.slice(0, 6)
  }, [])

  return (
    <article className="studio-content mx-auto flex flex-col gap-12 px-6 py-10 md:px-10 md:py-14">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[var(--ui-radius-shell)] border border-border bg-card/85 p-8 shadow-[var(--shadow-sm)] backdrop-blur-md md:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/4 size-80 rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--chart-2) 0%, transparent 70%)" }}
        />

        <div className="relative flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <NavinHillLogo className="h-8 w-[54px] text-foreground" />
            <Badge variant="outline" className="rounded-[var(--ui-radius-pill)] px-3 py-1 font-mono text-[11px]">
              Design System · Visual Studio · Open-Code Registry
            </Badge>
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="studio-page-title font-heading text-3xl font-semibold tracking-tight md:text-5xl">
              Compose, theme, and ship interfaces from one parametric system.
            </h1>
            <p className="text-muted-foreground max-w-2xl text-base leading-relaxed md:text-lg">
              Base UI primitives, visual App &amp; Bento builders, multi-engine charts across shadcn, EvilCharts, and
              TanStack, interactive data grids, AI interfaces, motion primitives, and procedural backgrounds — all driven
              live by a single parametric OKLCH theme engine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button nativeButton={false} render={<a href="#/builders/app-builder" />} className="gap-2">
              <LayoutGrid className="size-4" />
              Open App Builder
              <ArrowRight className="size-3.5" />
            </Button>
            <Button nativeButton={false} variant="outline" render={<a href="#/builders/bento-builder" />} className="gap-2">
              <Layers className="size-4" />
              Bento Builder
            </Button>
            <Button variant="secondary" onClick={onOpenWorkbench} className="gap-2">
              <SlidersHorizontal className="size-4" />
              Theme Workbench
            </Button>
            <Button variant="ghost" onClick={onToggleDark} className="gap-2 text-muted-foreground">
              <Palette className="size-4" />
              {dark ? "Switch to Light" : "Switch to Dark"}
            </Button>
          </div>

          {/* Key numbers */}
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/70 pt-6 sm:grid-cols-4">
            <div className="rounded-[var(--ui-radius-panel)] border border-border/60 bg-background/60 p-3.5">
              <div className="font-heading text-2xl font-semibold tabular-nums">{stats.totalItems}</div>
              <div className="text-muted-foreground text-xs">Catalog Items</div>
            </div>
            <div className="rounded-[var(--ui-radius-panel)] border border-border/60 bg-background/60 p-3.5">
              <div className="font-heading text-2xl font-semibold tabular-nums">{stats.chartsCount}</div>
              <div className="text-muted-foreground text-xs">Interactive Charts</div>
            </div>
            <div className="rounded-[var(--ui-radius-panel)] border border-border/60 bg-background/60 p-3.5">
              <div className="font-heading text-2xl font-semibold tabular-nums">{THEME_PRESETS.length}</div>
              <div className="text-muted-foreground text-xs">OKLCH Presets · {THEME_STYLES.length} Styles</div>
            </div>
            <div className="rounded-[var(--ui-radius-panel)] border border-border/60 bg-background/60 p-3.5">
              <div className="font-heading text-2xl font-semibold tabular-nums">{FONT_OPTIONS.length}</div>
              <div className="text-muted-foreground text-xs">Bundled Local Fonts</div>
            </div>
          </div>
        </div>
      </section>

      {/* Builders Spotlight (Priority First) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="workbench-label text-muted-foreground">Visual Composition First</p>
            <h2 className="font-heading text-xl font-semibold tracking-tight md:text-2xl">Studio Builders</h2>
          </div>
          <a href="#/builders/app-builder" className="text-primary inline-flex items-center gap-1 text-xs font-medium hover:underline">
            Launch workspace <ArrowRight className="size-3.5" />
          </a>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <a
            href="#/builders/app-builder"
            className="group flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-[var(--shadow-md)]"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex size-9 items-center justify-center rounded-[var(--ui-radius-control)] bg-primary/10 text-primary">
                  <LayoutGrid className="size-4" />
                </span>
                <Badge variant="secondary">5 Export Targets</Badge>
              </div>
              <h3 className="font-heading text-lg font-semibold group-hover:text-primary">App Builder</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Assemble multi-screen applications with live shell switching across Sidebar, Inset, Dual-Rail, Top Nav,
                Hybrid, and Workstation layouts, inspector controls, undo history, and clean code export.
              </p>
            </div>
            <span className="text-primary inline-flex items-center gap-1.5 text-xs font-medium">
              Open App Builder <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>

          <a
            href="#/builders/bento-builder"
            className="group flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-[var(--shadow-md)]"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex size-9 items-center justify-center rounded-[var(--ui-radius-control)] bg-primary/10 text-primary">
                  <Layers className="size-4" />
                </span>
                <Badge variant="secondary">12-Column Grid</Badge>
              </div>
              <h3 className="font-heading text-lg font-semibold group-hover:text-primary">Bento Builder</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Responsive 12-column Bento layout canvas with drag-to-reorder tiles, corner-drag span resizing, smart
                presets, shuffle layouts, live token preview, and instant production code export.
              </p>
            </div>
            <span className="text-primary inline-flex items-center gap-1.5 text-xs font-medium">
              Open Bento Builder <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        </div>
      </section>

      {/* Live Theme Preset Strip */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="workbench-label text-muted-foreground">Parametric Theme Engine</p>
            <h2 className="font-heading text-xl font-semibold tracking-tight md:text-2xl">
              Try Live OKLCH Presets
            </h2>
          </div>
          <Button size="sm" variant="outline" onClick={onOpenWorkbench} className="gap-1.5">
            <SlidersHorizontal className="size-3.5" />
            Customize all {THEME_PRESETS.length} presets
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featuredPresets.map((preset) => {
            const active = theme.library.preset === preset.id
            const resolved = applyPreset(preset.id).colors[dark ? "dark" : "light"]
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={
                  "flex items-center justify-between gap-3 rounded-[var(--ui-radius-panel)] border p-3.5 text-left transition-all " +
                  (active
                    ? "border-primary bg-[var(--ui-control-active-bg)] shadow-[var(--shadow-sm)]"
                    : "border-border bg-card hover:bg-[var(--ui-control-hover-bg)]")
                }
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{preset.title}</div>
                  <div className="text-muted-foreground truncate text-xs">{preset.badge ?? "Curated Preset"}</div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {[resolved.background, resolved.accent, resolved.secondary].map((c, i) => (
                    <span
                      key={i}
                      className="size-4 rounded-full border border-border/60"
                      style={{ backgroundColor: `oklch(${c.lightness} ${c.chroma} ${c.hue})` }}
                    />
                  ))}
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Catalog Map */}
      <section className="space-y-4">
        <div>
          <p className="workbench-label text-muted-foreground">Complete Architecture</p>
          <h2 className="font-heading text-xl font-semibold tracking-tight md:text-2xl">
            Explore the Catalog
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => {
            const meta = GROUP_META[g.id] ?? { icon: LayoutTemplate, badge: "Catalog" }
            const Icon = meta.icon
            const firstItem = g.items[0]
            const href = firstItem ? `#/${g.id}/${firstItem.name}` : "#/"
            const displayCount =
              g.id === "charts" ? g.items.filter((i) => i.name !== "all").length
                : g.id === "icons" ? g.items.filter((i) => i.name !== "all-icons").length
                  : g.items.length
            return (
              <a
                key={g.id}
                href={href}
                className="group flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 transition-all hover:border-primary/45 hover:shadow-[var(--shadow-sm)]"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex size-8 items-center justify-center rounded-[var(--ui-radius-control)] border border-border bg-background text-foreground">
                      <Icon className="size-4" />
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {meta.badge} · {displayCount}
                    </Badge>
                  </div>
                  <h3 className="font-heading text-base font-semibold group-hover:text-primary">{g.title}</h3>
                  <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">{g.description}</p>
                </div>
                <div className="text-muted-foreground flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                  <span className="truncate">{firstItem?.title ?? "Browse"}</span>
                  <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
              </a>
            )
          })}
        </div>
      </section>
    </article>
  )
}
