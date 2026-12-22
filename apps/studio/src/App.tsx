import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react"
import { Popover } from "@base-ui/react/popover"
import {
  Bot,
  Boxes,
  ChartColumn,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Component as ComponentIcon,
  LayoutGrid,
  LayoutTemplate,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelTop,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Table2,
  Wand2,
  type LucideIcon,
} from "lucide-react"
import type { PanelImperativeHandle } from "react-resizable-panels"

import {
  applyPreset,
  applyStyle,
  applyTheme,
  autoInkColor,
  CONTROL_RANGES,
  detectFontPairing,
  SHADER_BACKGROUND_VARIANTS,
  SHELL_REGIONS,
  type ThemeParams,
} from "@navin_hill/ui-studio-theme"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/registry/bases/base/ui/resizable"

import { BuilderWorkspace } from "./builder/BuilderWorkspace"
import type { CatalogItem, CatalogSubgroup } from "./catalog/types"
import { EdgeResize } from "./components/EdgeResize"
import { NavinHillLogo } from "./components/NavinHillLogo"
import { ComponentPage } from "./showcase/ComponentPage"
import { IconPage } from "./showcase/icons/IconPage"
import { LandingPage } from "./showcase/LandingPage"
import { findSubgroupPath, groups, preloadDemos } from "./showcase/modules"
import { ShellPage } from "./showcase/ShellPage"
import { cloneTheme, loadModeSync, loadWorkspace, persistModeSync, persistWorkspace } from "./workbench/storage"
import { Workbench } from "./workbench/Workbench"

const ShaderBackground = lazy(() => import("./styles/ShaderBackground"))

const MODE_KEY = "ui-studio-mode"
const SIDEBAR_COLLAPSED_KEY = "ui-studio-sidebar-collapsed"
const GROUP_ICONS: Record<string, LucideIcon> = {
  builders: LayoutGrid,
  components: ComponentIcon,
  tables: Table2,
  charts: ChartColumn,
  ai: Bot,
  motion: Sparkles,
  backgrounds: Wand2,
  forms: ClipboardList,
  blocks: Boxes,
  shells: PanelTop,
  apps: LayoutTemplate,
  icons: Shapes,
}
const MODES = ["light", "dark"] as const

function readHash() {
  const cleaned = window.location.hash.replace(/^#\/?/, "")
  if (!cleaned) return { group: "", name: "" }
  const [pathOnly] = cleaned.split("?")
  const [group, name] = (pathOnly ?? "").split("/")
  return { group: group ?? "", name: name ?? "" }
}

function subgroupContainsItem(subgroup: CatalogSubgroup, itemName: string): boolean {
  if (subgroup.items?.some((entry) => entry.name === itemName)) return true
  if (subgroup.subgroups?.some((sub) => subgroupContainsItem(sub, itemName))) return true
  return false
}

function countSubgroupItems(subgroup: CatalogSubgroup): number {
  const own = subgroup.items?.length ?? 0
  const nested = subgroup.subgroups?.reduce((sum, sub) => sum + countSubgroupItems(sub), 0) ?? 0
  return own + nested
}

interface SidebarSubgroupTreeProps {
  groupId: string
  subgroups: CatalogSubgroup[]
  depth: number
  activeItem: CatalogItem | undefined
  expandedKeys: Set<string>
  onToggle: (key: string) => void
  onNavigate?: () => void
  compact?: boolean
}

function SidebarSubgroupTree({
  groupId,
  subgroups,
  depth,
  activeItem,
  expandedKeys,
  onToggle,
  onNavigate,
  compact = false,
}: SidebarSubgroupTreeProps) {
  return (
    <>
      {subgroups.map((sub) => {
        const key = `${groupId}::${sub.id}`
        const isOpen = expandedKeys.has(key)
        const total = countSubgroupItems(sub)
        const hasActive = Boolean(activeItem && subgroupContainsItem(sub, activeItem.name))
        const padLeft = compact ? 10 + depth * 12 : 16 + depth * 12

        return (
          <div key={key} className="my-0.5">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => onToggle(key)}
              style={{ paddingLeft: `${padLeft}px` }}
              className={
                "flex min-h-8 w-full items-center justify-between gap-2 pr-3 py-1 text-left transition-colors hover:bg-[var(--ui-control-hover-bg)] " +
                (compact ? "rounded-[var(--ui-radius-control)] " : "") +
                (hasActive ? "text-primary" : "text-foreground/85")
              }
            >
              <span className="flex min-w-0 items-center gap-1.5 truncate text-xs font-medium">
                <span className="truncate">{sub.title}</span>
                <span className="text-muted-foreground/70 shrink-0 font-mono text-[10px]">{total}</span>
              </span>
              {isOpen ? (
                <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronRight className="size-3 shrink-0 text-muted-foreground" />
              )}
            </button>

            {isOpen ? (
              <div>
                {sub.items?.map((entry) => (
                  <a
                    key={entry.name}
                    href={"#/" + groupId + "/" + entry.name}
                    aria-current={entry === activeItem ? "page" : undefined}
                    onClick={onNavigate}
                    style={{ paddingLeft: `${padLeft + 12}px` }}
                    className={
                      "block pr-3 py-1 text-sm transition-colors " +
                      (compact ? "rounded-[var(--ui-radius-control)] " : "") +
                      (entry === activeItem
                        ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                        : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")
                    }
                  >
                    {entry.title}
                  </a>
                ))}
                {sub.subgroups?.length ? (
                  <SidebarSubgroupTree
                    groupId={groupId}
                    subgroups={sub.subgroups}
                    depth={depth + 1}
                    activeItem={activeItem}
                    expandedKeys={expandedKeys}
                    onToggle={onToggle}
                    onNavigate={onNavigate}
                    compact={compact}
                  />
                ) : null}
              </div>
            ) : null}
          </div>
        )
      })}
    </>
  )
}

export default function App() {
  const [route, setRoute] = useState(readHash)
  const [dark, setDark] = useState(() => localStorage.getItem(MODE_KEY) === "dark")
  const [syncModes, setSyncModes] = useState(loadModeSync)
  const [workspace, setWorkspace] = useState(loadWorkspace)
  const savedTheme = workspace.themes.find((item) => item.id === workspace.activeId) ?? workspace.themes[0]!
  const [theme, setTheme] = useState<ThemeParams>(() => cloneTheme(savedTheme.theme))
  const [workbenchOpen, setWorkbenchOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "on")
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => new Set())
  const [flyoutGroup, setFlyoutGroup] = useState<string | null>(null)
  const [topMenuGroup, setTopMenuGroup] = useState<string | null>(null)
  const workbenchPanelRef = useRef<PanelImperativeHandle | null>(null)
  const previousUtilityWidth = useRef(theme.shell.utilityWidth)

  useEffect(() => {
    const onHashChange = () => setRoute(readHash())
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    document.documentElement.style.colorScheme = dark ? "dark" : "light"
    localStorage.setItem(MODE_KEY, dark ? "dark" : "light")
  }, [dark])

  useEffect(() => { applyTheme(theme) }, [theme])
  useEffect(() => { persistWorkspace(workspace) }, [workspace])
  useEffect(() => { persistModeSync(syncModes) }, [syncModes])
  useEffect(() => { localStorage.setItem(SIDEBAR_COLLAPSED_KEY, sidebarCollapsed ? "on" : "off") }, [sidebarCollapsed])

  const shell = theme.shell
  const anyFloating = SHELL_REGIONS.some((region) => shell.surfaces[region] === "floating")

  // Mirror the layout and surface choices onto <html> as well, so consumers and
  // exported CSS can style shell regions the same way the studio does.
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute("data-nav-placement", shell.navPlacement)
    root.setAttribute("data-siderail-collapse", shell.siderailCollapse)
    root.setAttribute("data-overlay-mode", shell.overlayMode)
    root.setAttribute("data-sheet-layout", shell.sheetLayout)
    root.setAttribute("data-resize-sidebar", shell.resizing.sidebar ? "true" : "false")
    root.setAttribute("data-resize-footer", shell.resizing.footer ? "true" : "false")
    root.setAttribute("data-resize-panel", shell.resizing.panel ? "true" : "false")
    for (const region of SHELL_REGIONS) root.setAttribute("data-surface-" + region, shell.surfaces[region])
    root.setAttribute("data-shell-floating", anyFloating ? "true" : "false")
    root.setAttribute("data-scrollbar", shell.scrollbar.visible ? "visible" : "hidden")
    root.setAttribute("data-select-chevrons", shell.selectChevrons ? "true" : "false")
  }, [shell, anyFloating])

  // The Shell tab's Utility Dock Width drives the mounted workbench panel live; the drag handle can override it afterwards.
  useEffect(() => {
    if (previousUtilityWidth.current === theme.shell.utilityWidth) return
    previousUtilityWidth.current = theme.shell.utilityWidth
    if (workbenchOpen) workbenchPanelRef.current?.resize(Math.round(theme.shell.utilityWidth))
  }, [theme.shell.utilityWidth, workbenchOpen])

  const isLandingPage = route.group === "" || route.group === "home"
  const group = isLandingPage ? undefined : (groups.find((g) => g.id === route.group) ?? groups[0])
  const item = isLandingPage ? undefined : (group?.items.find((i) => i.name === route.name) ?? group?.items[0])
  const isBuilderPage = Boolean(item && group?.kind === "builders")

  useEffect(() => {
    document.title = isLandingPage ? "n_h" : `${item?.title ?? "Studio"} · n_h`
  }, [isLandingPage, item?.title])

  // Warm the current page's demo modules while idle so deferred demos and revisits are instant.
  useEffect(() => {
    if (!item) return
    preloadDemos(item.demos.filter((demo) => demo.mountable && !demo.rtl).map((demo) => demo.file))
  }, [item])

  // Collapse the flyout / top-nav menus whenever the rail changes shape.
  useEffect(() => { setFlyoutGroup(null); setTopMenuGroup(null) }, [shell.navPlacement, shell.siderailCollapse, sidebarCollapsed])

  const dirty = useMemo(() => JSON.stringify(theme) !== JSON.stringify(savedTheme.theme), [theme, savedTheme.theme])
  const updateTheme = (updater: (theme: ThemeParams) => ThemeParams) => setTheme((current) => {
    const next = updater(current)
    const result = { ...next, library: { preset: null, style: null } }
    const coloursChanged = JSON.stringify(next.colors) !== JSON.stringify(current.colors)
    const typographyChanged = JSON.stringify(next.typography) !== JSON.stringify(current.typography)

    // Automatic font color: when page/surface colors change, flip ink dark/light
    // for the strongest contrast unless the user is editing Ink itself.
    let finalResult = result
    if (next.accessibility?.autoInk !== false) {
      const inkChanged = MODES.some((m) => JSON.stringify(next.colors[m].ink) !== JSON.stringify(current.colors[m].ink))
      const changedLayers = (m: (typeof MODES)[number]) => {
        const layers = []
        if (JSON.stringify(next.colors[m].background) !== JSON.stringify(current.colors[m].background)) layers.push(next.colors[m].background)
        for (const surfaceKey of ["shell", "rail", "panel", "surface"] as const) {
          if (JSON.stringify(next.colors[m].surfaces[surfaceKey]) !== JSON.stringify(current.colors[m].surfaces[surfaceKey])) layers.push(next.colors[m].surfaces[surfaceKey])
        }
        return layers
      }
      if (!inkChanged && MODES.some((m) => changedLayers(m).length > 0)) {
        const colors = { ...finalResult.colors }
        for (const m of MODES) {
          const focus = changedLayers(m)
          if (focus.length) colors[m] = { ...colors[m], ink: autoInkColor(colors[m], focus) }
        }
        finalResult = { ...finalResult, colors }
      }
    }

    // Auto font pairing: a colour edit (and not a typography edit) re-detects
    // the pairing that fits the new palette and switches the four role fonts.
    if (coloursChanged && !typographyChanged && finalResult.typography.autoPairing !== false) {
      const detected = detectFontPairing(finalResult.colors[dark ? "dark" : "light"])
      return {
        ...finalResult,
        typography: { ...finalResult.typography, ui: detected.ui, display: detected.display, label: detected.label, mono: detected.mono },
      }
    }
    return finalResult
  })
  const saveTheme = (rawName: string) => {
    const name = rawName.trim()
    if (!name) return
    const existing = workspace.themes.find((item) => item.name.toLowerCase() === name.toLowerCase())
    const named = { id: existing?.id ?? crypto.randomUUID(), name, theme: cloneTheme(theme) }
    setWorkspace({
      ...workspace,
      activeId: named.id,
      themes: [...workspace.themes.filter((item) => item.id !== named.id), named],
    })
    setTheme(cloneTheme(named.theme))
  }

  const workbench = workbenchOpen ? (
    <Workbench
      theme={theme}
      savedTheme={savedTheme.theme}
      activeName={savedTheme.name}
      mode={dark ? "dark" : "light"}
      syncModes={syncModes}
      placement="right"
      dirty={dirty}
      updateTheme={updateTheme}
      onSave={saveTheme}
      onRevert={() => setTheme(cloneTheme(savedTheme.theme))}
      onPreset={(id) => {
        if (id) setTheme(applyPreset(id))
        else setTheme((current) => ({ ...current, library: { ...current.library, preset: null } }))
      }}
      onPreviewPreset={(id) => { if (id) setTheme(applyPreset(id)) }}
      onRestoreTheme={(next) => setTheme(cloneTheme(next))}
      onStyle={(id) => {
        if (id) setTheme((current) => applyStyle(current, id))
        else setTheme((current) => ({ ...current, library: { ...current.library, style: null } }))
      }}
      onSyncModes={setSyncModes}
      onToggleMode={() => setDark((value) => !value)}
      onClose={() => setWorkbenchOpen(false)}
    />
  ) : null

  const workbenchOverlay = workbenchOpen && (shell.overlayMode === "dialogue" || shell.sheetLayout === "overlay")
  const workbenchPanel = workbench && !workbenchOverlay ? (
    <ResizablePanel
      id="workbench"
      panelRef={workbenchPanelRef}
      defaultSize={Math.round(theme.shell.utilityWidth)}
      minSize={260}
      maxSize={720}
      groupResizeBehavior="preserve-pixel-size"
      className="studio-workspace-panel studio-workspace-workbench"
    >
      {workbench}
    </ResizablePanel>
  ) : null

  const activeColors = theme.colors[dark ? "dark" : "light"]
  const shaderActive = (SHADER_BACKGROUND_VARIANTS as readonly string[]).includes(activeColors.background.variant)
  const sideNav = shell.navPlacement === "side"
  const railCollapsed = sideNav && sidebarCollapsed && shell.siderailCollapse === "icons"
  const sidebarHidden = sideNav && sidebarCollapsed && shell.siderailCollapse === "hidden"
  const flyout = railCollapsed && flyoutGroup ? groups.find((g) => g.id === flyoutGroup) ?? null : null
  const brandLink = (
    <a
      href="#/"
      aria-label="n_h home"
      title="n_h"
      className="inline-flex shrink-0 items-center gap-2 rounded-[var(--ui-radius-control)] py-1 text-foreground transition-opacity hover:opacity-80"
    >
      <NavinHillLogo className="h-[18px] w-[31px]" />
    </a>
  )
  const toggleSidebarGroup = (id: string) => setExpandedGroups((current) => {
    const next = new Set(current)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })
  const sidebarResize = shell.resizing.sidebar && sideNav && !railCollapsed && !sidebarHidden ? (
    <EdgeResize
      axis="vertical"
      label="Resize sidebar"
      value={theme.shell.sidebarWidth}
      min={CONTROL_RANGES.shell.sidebarWidth.min}
      max={CONTROL_RANGES.shell.sidebarWidth.max}
      onChange={(sidebarWidth) => updateTheme((current) => ({ ...current, shell: { ...current.shell, sidebarWidth } }))}
    />
  ) : null

  // Direct items of a group that are NOT inside any subgroup
  const directItemsOf = (g: (typeof groups)[number]) => {
    if (!g.subgroups?.length) return g.items
    const inSub = new Set<string>()
    const collect = (subs: CatalogSubgroup[]) => {
      for (const s of subs) {
        for (const it of s.items ?? []) inSub.add(it.name)
        if (s.subgroups) collect(s.subgroups)
      }
    }
    collect(g.subgroups)
    return g.items.filter((it) => !inSub.has(it.name))
  }

  // When the workbench is open its own header carries the theme and panel icons
  // (same order and right-edge placement); otherwise they float over the page top-right
  // (side navigation) or sit at the right end of the top rail (top navigation).
  const headerActions = (
    <div className="studio-main-actions flex shrink-0 items-center gap-1.5">
      {workbenchOpen ? null : (
        <>
          <button
            type="button"
            onClick={() => setDark((value) => !value)}
            aria-pressed={dark}
            aria-label={dark ? "Use light mode" : "Use dark mode"}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="studio-icon-button"
          >
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => setWorkbenchOpen((open) => !open)}
            aria-label="Open workbench"
            aria-pressed={false}
            title="Theme workbench"
            className="studio-icon-button"
          >
            <SlidersHorizontal className="size-4" />
          </button>
        </>
      )}
    </div>
  )

  return (
    <div
      className="studio-shell text-foreground"
      data-theme-mode={dark ? "dark" : "light"}
      data-nav-placement={shell.navPlacement}
      data-siderail-collapse={shell.siderailCollapse}
      data-sidebar-collapsed={sidebarCollapsed ? "true" : "false"}
      data-sidebar-hidden={sidebarHidden ? "true" : "false"}
      data-overlay-mode={shell.overlayMode}
      data-sheet-layout={shell.sheetLayout}
      data-workbench-open={workbenchOpen ? "true" : "false"}
      data-surface-nav={shell.surfaces.nav}
      data-surface-utility={shell.surfaces.utility}
      data-surface-content={shell.surfaces.content}
      data-shell-floating={anyFloating ? "true" : "false"}
      data-scrollbar={shell.scrollbar.visible ? "visible" : "hidden"}
      data-select-chevrons={shell.selectChevrons ? "true" : "false"}
      data-builder-page={isBuilderPage ? "true" : "false"}
    >
      {shaderActive ? (
        <Suspense fallback={null}>
          <ShaderBackground colors={activeColors} />
        </Suspense>
      ) : null}
      {shell.navPlacement === "top" ? (
        <header className="studio-toprail">
          {brandLink}
          <nav aria-label="Component catalog" className="studio-toprail-nav">
            {groups.map((g) => {
              const Icon = GROUP_ICONS[g.id] ?? LayoutTemplate
              if (!g.items.length) {
                return (
                  <span key={g.id} className="studio-toprail-link" aria-disabled="true">
                    <Icon className="size-3.5 shrink-0" />
                    {g.title}
                  </span>
                )
              }
              const directItems = directItemsOf(g)
              return (
                <Popover.Root key={g.id} open={topMenuGroup === g.id} onOpenChange={(next) => setTopMenuGroup(next ? g.id : null)}>
                  <Popover.Trigger
                    type="button"
                    aria-current={g === group ? "page" : undefined}
                    className="studio-toprail-link"
                  >
                    <Icon className="size-3.5 shrink-0" />
                    {g.title}
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Positioner side="bottom" align="start" sideOffset={6} className="isolate z-[70]">
                      <Popover.Popup
                        aria-label={g.title + " menu"}
                        className="max-h-[min(32rem,var(--available-height))] w-72 overflow-y-auto rounded-[var(--ui-radius-panel)] border border-border bg-[var(--popover)] p-1 text-popover-foreground shadow-[var(--shadow-md)] outline-none"
                      >
                        <div className="workbench-label px-2.5 pt-2 pb-1 text-[10px] text-muted-foreground">{g.title}</div>
                        <nav className="grid gap-0.5" aria-label={g.title + " items"}>
                          {directItems.map((entry) => (
                            <a
                              key={entry.name}
                              href={"#/" + g.id + "/" + entry.name}
                              aria-current={entry === item ? "page" : undefined}
                              onClick={() => setTopMenuGroup(null)}
                              className={"block rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-sm " + (entry === item ? "bg-[var(--ui-control-active-bg)] font-medium text-primary" : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")}
                            >
                              {entry.title}
                            </a>
                          ))}
                          {g.subgroups?.length ? (
                            <SidebarSubgroupTree
                              groupId={g.id}
                              subgroups={g.subgroups}
                              depth={0}
                              activeItem={item}
                              expandedKeys={expandedGroups}
                              onToggle={toggleSidebarGroup}
                              onNavigate={() => setTopMenuGroup(null)}
                              compact
                            />
                          ) : null}
                        </nav>
                      </Popover.Popup>
                    </Popover.Positioner>
                  </Popover.Portal>
                </Popover.Root>
              )
            })}
          </nav>
          {headerActions}
        </header>
      ) : null}
      <div className="studio-shell-body">
        {railCollapsed ? (
          <aside className="studio-catalog" data-collapsed="true">
            <div className="studio-catalog-toolbar studio-catalog-toolbar--rail">
              <button
                type="button"
                onClick={() => { setSidebarCollapsed(false); setFlyoutGroup(null) }}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="studio-icon-button"
              >
                <PanelLeftOpen className="size-4" />
              </button>
            </div>
            <nav className="studio-catalog-rail" aria-label="Component catalog">
              <a
                href="#/"
                title="n_h"
                aria-label="n_h home"
                aria-current={isLandingPage ? "page" : undefined}
                onClick={() => setFlyoutGroup(null)}
                className="studio-rail-link mb-1"
              >
                <NavinHillLogo variant="icon" className="size-4" />
              </a>
              {groups.map((g) => {
                const Icon = GROUP_ICONS[g.id] ?? LayoutTemplate
                if (!g.items.length) {
                  return (
                    <span key={g.id} className="studio-rail-link" aria-disabled="true" title={g.title}>
                      <Icon className="size-4" />
                    </span>
                  )
                }
                return (
                  <a
                    key={g.id}
                    href={"#/" + g.id + "/" + (g.items[0]?.name ?? "")}
                    title={g.title}
                    aria-label={g.title}
                    aria-current={g === group ? "page" : undefined}
                    aria-expanded={flyoutGroup === g.id}
                    onClick={() => setFlyoutGroup((current) => current === g.id ? null : g.id)}
                    className="studio-rail-link"
                  >
                    <Icon className="size-4" />
                  </a>
                )
              })}
            </nav>
          </aside>
        ) : null}
        {sideNav && !railCollapsed && !sidebarHidden ? (
          <aside className="studio-catalog">
            <div className="studio-catalog-toolbar">
              {brandLink}
              <button
                type="button"
                onClick={() => { setSidebarCollapsed(true); setFlyoutGroup(null) }}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="studio-icon-button"
              >
                <PanelLeftClose className="size-4" />
              </button>
            </div>
            <nav className="studio-catalog-nav" aria-label="Component catalog">
              {groups.map((g) => {
                const isOpen = expandedGroups.has(g.id)
                const empty = g.items.length === 0
                const directItems = directItemsOf(g)
                const Icon = GROUP_ICONS[g.id] ?? LayoutTemplate
                return (
                  <div key={g.id} className="mb-1">
                    {empty ? (
                      <div className="workbench-label px-4 py-2.5 text-muted-foreground/70">{g.title}</div>
                    ) : (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggleSidebarGroup(g.id)}
                        className="flex min-h-9 w-full items-center justify-between gap-2 px-4 py-2 text-left transition-colors hover:bg-[var(--ui-control-hover-bg)]"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon className="size-3.5 shrink-0 text-muted-foreground/80" />
                          <span className="workbench-label truncate text-muted-foreground">{g.title}</span>
                        </span>
                        {isOpen ? <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" /> : <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />}
                      </button>
                    )}
                    {!empty && isOpen ? (
                      <div className="pb-1">
                        {directItems.map((entry) => (
                          <a
                            key={entry.name}
                            href={"#/" + g.id + "/" + entry.name}
                            aria-current={entry === item ? "page" : undefined}
                            className={"block px-4 py-1 text-sm " + (entry === item ? "bg-[var(--ui-control-active-bg)] font-medium text-primary" : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")}
                          >
                            {entry.title}
                          </a>
                        ))}
                        {g.subgroups?.length ? (
                          <SidebarSubgroupTree
                            groupId={g.id}
                            subgroups={g.subgroups}
                            depth={0}
                            activeItem={item}
                            expandedKeys={expandedGroups}
                            onToggle={toggleSidebarGroup}
                          />
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </nav>
            {sidebarResize}
          </aside>
        ) : null}
        {flyout ? (
          <>
            <button type="button" className="studio-catalog-flyout-backdrop" aria-label="Close catalog menu" onClick={() => setFlyoutGroup(null)} />
            <div className="studio-catalog-flyout" role="dialog" aria-label={flyout.title + " items"}>
              <div className="workbench-label px-3 pb-2 text-muted-foreground">{flyout.title}</div>
              <nav className="grid gap-0.5" aria-label={flyout.title + " items"}>
                {directItemsOf(flyout).map((entry) => (
                  <a
                    key={entry.name}
                    href={"#/" + flyout.id + "/" + entry.name}
                    aria-current={entry === item ? "page" : undefined}
                    onClick={() => setFlyoutGroup(null)}
                    className={"block rounded-[var(--ui-radius-control)] px-3 py-1.5 text-sm " + (entry === item ? "bg-[var(--ui-control-active-bg)] font-medium text-primary" : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")}
                  >
                    {entry.title}
                  </a>
                ))}
                {flyout.subgroups?.length ? (
                  <SidebarSubgroupTree
                    groupId={flyout.id}
                    subgroups={flyout.subgroups}
                    depth={0}
                    activeItem={item}
                    expandedKeys={expandedGroups}
                    onToggle={toggleSidebarGroup}
                    onNavigate={() => setFlyoutGroup(null)}
                    compact
                  />
                ) : null}
              </nav>
            </div>
          </>
        ) : null}
        <ResizablePanelGroup orientation="horizontal" className="studio-workspace">
          <ResizablePanel id="main" minSize={320} className="studio-workspace-panel studio-workspace-panel-main">
            <main className="studio-main">
              {sideNav && !isBuilderPage ? (
                <div className="studio-main-overlay">
                  {sidebarHidden ? (
                    <div className="studio-header-brand-rail" data-header-brand="">
                      {brandLink}
                      <button
                        type="button"
                        onClick={() => { setSidebarCollapsed(false); setFlyoutGroup(null) }}
                        aria-label="Open sidebar"
                        title="Open sidebar"
                        className="studio-icon-button"
                      >
                        <PanelLeftOpen className="size-4" />
                      </button>
                    </div>
                  ) : <span aria-hidden="true" />}
                  {headerActions}
                </div>
              ) : null}
              <div className="studio-workspace-main">
                <div className="studio-content-surface">
                  {isLandingPage ? (
                    <LandingPage
                      groups={groups}
                      theme={theme}
                      dark={dark}
                      onOpenWorkbench={() => setWorkbenchOpen(true)}
                      onSelectPreset={(id) => setTheme(applyPreset(id))}
                      onToggleDark={() => setDark((value) => !value)}
                    />
                  ) : item && group ? (
                    group.kind === "builders" ? (
                      <BuilderWorkspace
                        key={item.name}
                        mode={item.name === "bento-builder" ? "bento" : "app"}
                        activeTheme={theme}
                        onUpdateShell={(patch) => updateTheme((current) => ({ ...current, shell: { ...current.shell, ...patch } }))}
                        onApplyTheme={(nextTheme) => setTheme(cloneTheme(nextTheme))}
                        dark={dark}
                        onToggleDark={() => setDark((value) => !value)}
                        workbenchOpen={workbenchOpen}
                        onToggleWorkbench={() => setWorkbenchOpen((open) => !open)}
                        showShellToggles={sideNav && !workbenchOpen}
                        sidebarHidden={sideNav && sidebarHidden}
                        onOpenSidebar={() => { setSidebarCollapsed(false); setFlyoutGroup(null) }}
                      />
                    )
                      : group.kind === "shells" ? <ShellPage item={item} breadcrumb={[group.title, ...findSubgroupPath(group, item.name)]} />
                        : group.kind === "icons" ? <IconPage item={item} breadcrumb={[group.title, ...findSubgroupPath(group, item.name)]} />
                          : <ComponentPage item={item} breadcrumb={[group.title, ...findSubgroupPath(group, item.name)]} />
                  ) : null}
                </div>
              </div>
            </main>
          </ResizablePanel>
          {workbenchPanel ? (
            <>
              {shell.resizing.panel ? <ResizableHandle className="studio-resize-handle" /> : null}
              {workbenchPanel}
            </>
          ) : null}
        </ResizablePanelGroup>
      </div>
      {workbenchOverlay ? workbench : null}
      {workbenchOpen ? <button type="button" className="studio-workbench-backdrop" aria-label="Close workbench overlay" onClick={() => setWorkbenchOpen(false)} /> : null}
    </div>
  )
}
