import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Popover } from "@base-ui/react/popover"
import {
  ChevronRight,
  Moon,
  Palette,
  PanelLeftOpen,
  Sun,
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
  THEME_PRESETS,
  type ThemeParams,
} from "@navin_hill/ui-studio-theme"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/registry/bases/base/ui/resizable"

import {
  trackModeToggled,
  trackPresetApplied,
  trackStudioPageview,
  trackStyleApplied,
  trackThemeSaved,
} from "./observability"

import { AsciiBuilder } from "./builder/AsciiBuilder"
import { BackgroundsBuilder } from "./builder/BackgroundsBuilder"
import { BuilderWorkspace } from "./builder/BuilderWorkspace"
import { EdgeResize } from "./components/EdgeResize"
import { NavinHillLogo } from "./components/NavinHillLogo"
import { GlobalCommandTrigger, StudioCommandPalette } from "./components/StudioCommandPalette"
import {
  directItemsOf,
  SidebarSubgroupTree,
  StudioSidebar,
} from "./components/StudioSidebar"
import { ComponentPage } from "./showcase/ComponentPage"
import { IconPage } from "./showcase/icons/IconPage"
import { LandingPage } from "./showcase/LandingPage"
import { findSubgroupPath, groups, preloadDemos } from "./showcase/modules"
import { ShellPage } from "./showcase/ShellPage"
import {
  DEFAULT_NAV_PREFERENCES,
  mergeStudioGroups,
  readNavPreferences,
  writeNavPreferences,
  type NavPreferences,
} from "./workbench/nav-preferences"
import { cloneTheme, loadModeSync, loadWorkspace, persistModeSync, persistWorkspace } from "./workbench/storage"
import { StudioThemeActionsProvider, type StudioThemeActions } from "./workbench/theme-actions"
import { Workbench, type WorkbenchFocusTarget } from "./workbench/Workbench"

const ShaderBackground = lazy(() => import("./styles/ShaderBackground"))

const MODE_KEY = "ui-studio-mode"
const SIDEBAR_COLLAPSED_KEY = "ui-studio-sidebar-collapsed"
const MODES = ["light", "dark"] as const

function readHash() {
  const cleaned = window.location.hash.replace(/^#\/?/, "")
  if (!cleaned) return { group: "", name: "" }
  const [pathOnly] = cleaned.split("?")
  const [group, name] = (pathOnly ?? "").split("/")
  return { group: group ?? "", name: name ?? "" }
}

export default function App() {
  const [route, setRoute] = useState(readHash)
  const [dark, setDark] = useState(() => localStorage.getItem(MODE_KEY) === "dark")
  const [syncModes, setSyncModes] = useState(loadModeSync)
  const [workspace, setWorkspace] = useState(loadWorkspace)
  const savedTheme = workspace.themes.find((item) => item.id === workspace.activeId) ?? workspace.themes[0]!
  const [theme, setTheme] = useState<ThemeParams>(() => cloneTheme(savedTheme.theme))
  const [lastSourcePresetId, setLastSourcePresetId] = useState<string>(() => {
    const preset = savedTheme.theme.library.preset
    return !preset || preset === "default" ? "navin-teal" : preset
  })
  const [workbenchOpen, setWorkbenchOpen] = useState(false)
  const [workbenchFocusTarget, setWorkbenchFocusTarget] = useState<WorkbenchFocusTarget | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "on")
  const [railExpandVisible, setRailExpandVisible] = useState(false)
  const railExpandTimer = useRef<number | null>(null)
  const railButtonHovered = useRef(false)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => new Set())
  const [flyoutGroup, setFlyoutGroup] = useState<string | null>(null)
  const [hiddenNavOpen, setHiddenNavOpen] = useState(false)
  const [hiddenActiveGroupId, setHiddenActiveGroupId] = useState<string | null>(null)
  const railHoverCloseTimer = useRef<number | null>(null)
  const hiddenNavCloseTimer = useRef<number | null>(null)
  const [topMenuGroup, setTopMenuGroup] = useState<string | null>(null)
  const [navPrefs, setNavPrefs] = useState<NavPreferences>(readNavPreferences)
  const [commandOpen, setCommandOpen] = useState(false)
  const [sidebarSearchFocusNonce, setSidebarSearchFocusNonce] = useState(0)
  const workbenchPanelRef = useRef<PanelImperativeHandle | null>(null)
  const previousUtilityWidth = useRef(theme.shell.utilityWidth)

  const mergedGroups = useMemo(() => mergeStudioGroups(groups, navPrefs), [navPrefs])
  const updateNavPrefs = (updater: (current: NavPreferences) => NavPreferences) =>
    setNavPrefs((current) => {
      const next = updater(current)
      writeNavPreferences(next)
      return next
    })
  const resetNavPrefs = () => {
    writeNavPreferences(DEFAULT_NAV_PREFERENCES)
    setNavPrefs(DEFAULT_NAV_PREFERENCES)
  }
  const openNavigationCustomizer = () => {
    setWorkbenchOpen(true)
    setWorkbenchFocusTarget({ tab: "shell", section: "navigation", nonce: Date.now() })
  }

  useEffect(() => {
    const onHashChange = () => setRoute(readHash())
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  useEffect(() => () => {
    if (railExpandTimer.current) window.clearTimeout(railExpandTimer.current)
    if (railHoverCloseTimer.current) window.clearTimeout(railHoverCloseTimer.current)
    if (hiddenNavCloseTimer.current) window.clearTimeout(hiddenNavCloseTimer.current)
  }, [])

  const openRailPopover = (groupId: string) => {
    if (railHoverCloseTimer.current) {
      window.clearTimeout(railHoverCloseTimer.current)
      railHoverCloseTimer.current = null
    }
    setFlyoutGroup(groupId)
  }

  const scheduleRailPopoverClose = () => {
    if (railHoverCloseTimer.current) window.clearTimeout(railHoverCloseTimer.current)
    railHoverCloseTimer.current = window.setTimeout(() => {
      setFlyoutGroup(null)
    }, 150)
  }

  const openHiddenNav = () => {
    if (hiddenNavCloseTimer.current) {
      window.clearTimeout(hiddenNavCloseTimer.current)
      hiddenNavCloseTimer.current = null
    }
    setHiddenNavOpen(true)
    setHiddenActiveGroupId((cur) => cur ?? group?.id ?? mergedGroups.visible[0]?.id ?? null)
  }

  const scheduleHiddenNavClose = () => {
    if (hiddenNavCloseTimer.current) window.clearTimeout(hiddenNavCloseTimer.current)
    hiddenNavCloseTimer.current = window.setTimeout(() => {
      setHiddenNavOpen(false)
    }, 160)
  }

  const clearRailExpandTimer = () => {
    if (railExpandTimer.current) {
      window.clearTimeout(railExpandTimer.current)
      railExpandTimer.current = null
    }
  }

  const startRailExpandFade = () => {
    clearRailExpandTimer()
    railExpandTimer.current = window.setTimeout(() => {
      if (!railButtonHovered.current) setRailExpandVisible(false)
    }, 1600)
  }

  const handleRailMouseEnter = () => {
    setRailExpandVisible(true)
    startRailExpandFade()
  }

  const handleRailMouseLeave = () => {
    railButtonHovered.current = false
    clearRailExpandTimer()
    setRailExpandVisible(false)
  }

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    document.documentElement.style.colorScheme = dark ? "dark" : "light"
    localStorage.setItem(MODE_KEY, dark ? "dark" : "light")
  }, [dark])

  useEffect(() => { applyTheme(theme) }, [theme])
  useEffect(() => {
    const onApplyFont = (event: Event) => {
      const detail = (event as CustomEvent<{ role?: "ui" | "display" | "label" | "mono"; fontId?: string }>).detail
      if (!detail?.role || !detail?.fontId) return
      const { role, fontId } = detail
      setTheme((current) => ({
        ...current,
        library: { preset: null, style: null },
        typography: { ...current.typography, [role]: fontId },
      }))
    }
    window.addEventListener("ui-studio:apply-font", onApplyFont)
    return () => window.removeEventListener("ui-studio:apply-font", onApplyFont)
  }, [])
  useEffect(() => { persistWorkspace(workspace) }, [workspace])
  useEffect(() => { persistModeSync(syncModes) }, [syncModes])
  useEffect(() => { localStorage.setItem(SIDEBAR_COLLAPSED_KEY, sidebarCollapsed ? "on" : "off") }, [sidebarCollapsed])

  const shell = theme.shell
  const anyFloating = SHELL_REGIONS.some((region) => shell.surfaces[region] === "floating")
  const showSidebarTabs = shell.sidebarTabs !== false
  const showSidebarSearch = shell.sidebarSearch === true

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
    root.setAttribute("data-sidebar-tabs", showSidebarTabs ? "true" : "false")
    root.setAttribute("data-sidebar-search", showSidebarSearch ? "true" : "false")
    root.setAttribute("data-header-sticky", shell.header.sticky ? "true" : "false")
    root.setAttribute("data-header-floating", shell.header.floating ? "true" : "false")
    root.setAttribute("data-header-surface", shell.header.surface)
    root.setAttribute("data-header-border", shell.header.border)
    root.setAttribute("data-footer-visible", shell.footer.visible ? "true" : "false")
    root.setAttribute("data-footer-sticky", shell.footer.sticky ? "true" : "false")
    root.setAttribute("data-footer-border", shell.footer.border)
    root.setAttribute("data-builder-elements-surface", shell.builder.elementsSurface)
    root.setAttribute("data-builder-inspector-surface", shell.builder.inspectorSurface)
    root.setAttribute("data-builder-canvas-surface", shell.builder.canvasSurface)
  }, [shell, anyFloating, showSidebarTabs, showSidebarSearch])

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
    trackStudioPageview(route.group, route.name)
  }, [isLandingPage, item?.title, route.group, route.name])

  // Auto-expand the owning group and subgroup trail whenever navigation changes.
  useEffect(() => {
    if (!group || !item) return
    const keysToOpen: string[] = [group.id]
    const walk = (subs: typeof group.subgroups): boolean => {
      if (!subs) return false
      for (const s of subs) {
        if (s.items?.some((it) => it.name === item.name) || walk(s.subgroups)) {
          keysToOpen.push(`${group.id}::${s.id}`)
          return true
        }
      }
      return false
    }
    walk(group.subgroups)
    setExpandedGroups((current) => {
      if (keysToOpen.every((k) => current.has(k))) return current
      const next = new Set(current)
      for (const k of keysToOpen) next.add(k)
      return next
    })
  }, [group, item])

  // Warm the current page's demo modules while idle so deferred demos and revisits are instant.
  useEffect(() => {
    if (!item) return
    preloadDemos(item.demos.filter((demo) => demo.mountable && !demo.rtl).map((demo) => demo.file))
  }, [item])

  // Collapse the flyout / top-nav menus whenever the rail changes shape.
  useEffect(() => { setFlyoutGroup(null); setTopMenuGroup(null); setHiddenNavOpen(false) }, [shell.navPlacement, shell.siderailCollapse, sidebarCollapsed])

  const dirty = useMemo(() => JSON.stringify(theme) !== JSON.stringify(savedTheme.theme), [theme, savedTheme.theme])
  const updateTheme = (updater: (theme: ThemeParams) => ThemeParams, options?: { skipAutoEffects?: boolean }) => setTheme((current) => {
    const next = updater(current)
    const result = { ...next, library: { preset: null, style: null } }
    if (options?.skipAutoEffects) return result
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
    trackThemeSaved(name)
  }

  const applyPresetById = useCallback((id: string | null) => {
    if (id) {
      setLastSourcePresetId(id)
      setTheme(applyPreset(id))
      const matched = THEME_PRESETS.find((entry) => entry.id === id)
      trackPresetApplied(id, matched?.badge)
    } else {
      setTheme((current) => ({ ...current, library: { ...current.library, preset: null } }))
    }
  }, [])
  const themeActions = useMemo<StudioThemeActions>(
    () => ({ applyPreset: applyPresetById, activePresetId: theme.library.preset ?? null }),
    [applyPresetById, theme.library.preset],
  )

  const workbench = workbenchOpen ? (
    <Workbench
      theme={theme}
      savedTheme={savedTheme.theme}
      activeName={savedTheme.name}
      activeSourcePresetId={theme.library.preset ?? lastSourcePresetId}
      mode={dark ? "dark" : "light"}
      syncModes={syncModes}
      placement="right"
      dirty={dirty}
      focusTarget={workbenchFocusTarget}
      navGroups={mergedGroups.all}
      navPrefs={navPrefs}
      onUpdateNavPrefs={updateNavPrefs}
      onResetNavPrefs={resetNavPrefs}
      updateTheme={updateTheme}
      onSave={saveTheme}
      onRevert={() => setTheme(cloneTheme(savedTheme.theme))}
      onPreset={applyPresetById}
      onPreviewPreset={(id) => { if (id) setTheme(applyPreset(id)) }}
      onRestoreTheme={(next) => setTheme(cloneTheme(next))}
      onStyle={(id) => {
        if (id) {
          setTheme((current) => applyStyle(current, id))
          trackStyleApplied(id)
        } else {
          setTheme((current) => ({ ...current, library: { ...current.library, style: null } }))
        }
      }}
      onSyncModes={setSyncModes}
      onToggleMode={() => setDark((value) => {
        const next = !value
        trackModeToggled(next ? "dark" : "light")
        return next
      })}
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
  const sidebarExpandedVisible = sideNav && !railCollapsed && !sidebarHidden
  const showInlineSidebarSearch = sidebarExpandedVisible && showSidebarSearch
  const showGlobalCommandTrigger = !sideNav && showSidebarSearch

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return
      const key = event.key.toLowerCase()
      const target = event.target as HTMLElement | null
      const inEditable = Boolean(target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable))

      if (key === "k") {
        event.preventDefault()
        if (event.shiftKey || !showInlineSidebarSearch) {
          setCommandOpen((open) => !open)
        } else {
          setSidebarSearchFocusNonce((n) => n + 1)
        }
        return
      }
      if (inEditable) return
      if (key === "b" && sideNav) {
        event.preventDefault()
        setSidebarCollapsed((value) => !value)
        setFlyoutGroup(null)
      } else if (key === ".") {
        event.preventDefault()
        setWorkbenchOpen((open) => !open)
      } else if (key === "d" && event.shiftKey) {
        event.preventDefault()
        setDark((value) => !value)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [showInlineSidebarSearch, sideNav])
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

  const selectSavedTheme = (id: string) => {
    const found = workspace.themes.find((t) => t.id === id)
    if (!found) return
    setWorkspace((current) => ({ ...current, activeId: found.id }))
    setTheme(cloneTheme(found.theme))
  }

  // When the workbench is open its own header carries the theme and panel icons
  // (same order and right-edge placement); otherwise they float over the page top-right
  // (side navigation) or sit at the right end of the top rail (top navigation).
  const headerActions = (
    <div className="studio-main-actions flex shrink-0 items-center gap-1.5">
      {showGlobalCommandTrigger ? (
        <GlobalCommandTrigger onClick={() => setCommandOpen(true)} compact={shell.navPlacement === "top"} />
      ) : null}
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
            title="Open workbench"
            className="studio-icon-button"
          >
            <Palette className="size-4" />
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
      data-sidebar-tabs={showSidebarTabs ? "true" : "false"}
      data-sidebar-search={showSidebarSearch ? "true" : "false"}
      data-overlay-mode={shell.overlayMode}
      data-sheet-layout={shell.sheetLayout}
      data-workbench-open={workbenchOpen ? "true" : "false"}
      data-surface-nav={shell.surfaces.nav}
      data-surface-utility={shell.surfaces.utility}
      data-surface-content={shell.surfaces.content}
      data-shell-floating={anyFloating ? "true" : "false"}
      data-scrollbar={shell.scrollbar.visible ? "visible" : "hidden"}
      data-select-chevrons={shell.selectChevrons ? "true" : "false"}
      data-header-sticky={shell.header.sticky ? "true" : "false"}
      data-header-floating={shell.header.floating ? "true" : "false"}
      data-header-surface={shell.header.surface}
      data-header-border={shell.header.border}
      data-footer-visible={shell.footer.visible ? "true" : "false"}
      data-footer-sticky={shell.footer.sticky ? "true" : "false"}
      data-footer-border={shell.footer.border}
      data-builder-elements-surface={shell.builder.elementsSurface}
      data-builder-inspector-surface={shell.builder.inspectorSurface}
      data-builder-canvas-surface={shell.builder.canvasSurface}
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
            {mergedGroups.visible.map((entry) => {
              const g = entry.group
              const Icon = entry.icon
              if (!g.items.length) {
                return (
                  <span key={g.id} className="studio-toprail-link" aria-disabled="true">
                    <Icon className="size-3.5 shrink-0" />
                    {entry.title}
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
                    {entry.title}
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Positioner side="bottom" align="start" sideOffset={6} className="isolate z-[70]">
                      <Popover.Popup
                        aria-label={entry.title + " menu"}
                        className="max-h-[min(32rem,var(--available-height))] w-72 overflow-y-auto rounded-[var(--ui-radius-panel)] border border-border bg-[var(--popover)] p-1 text-popover-foreground shadow-[var(--shadow-md)] outline-none"
                      >
                        <div className="workbench-label px-2.5 pt-2 pb-1 text-[10px] text-muted-foreground">{entry.title}</div>
                        <nav className="grid gap-0.5" aria-label={entry.title + " items"}>
                          {directItems.map((itemEntry) => (
                            <a
                              key={itemEntry.name}
                              href={"#/" + g.id + "/" + itemEntry.name}
                              aria-current={itemEntry === item ? "page" : undefined}
                              onClick={() => setTopMenuGroup(null)}
                              className={"block rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-sm " + (itemEntry === item ? "bg-[var(--ui-control-active-bg)] font-medium text-primary" : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")}
                            >
                              {itemEntry.title}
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
          <aside
            className="studio-catalog"
            data-collapsed="true"
            onMouseEnter={handleRailMouseEnter}
            onMouseLeave={handleRailMouseLeave}
          >
            {/* Stationary n_h logo dead-centered in the 58px rail (x=29px, matching expanded
                coordinates & every rail icon below); morphs to expand icon on sidebar hover
                and fades back to n_h after ~1.6s if unclicked. */}
            <div className="studio-catalog-toolbar studio-catalog-toolbar--rail">
              <button
                type="button"
                onClick={() => {
                  clearRailExpandTimer()
                  setRailExpandVisible(false)
                  setSidebarCollapsed(false)
                  setFlyoutGroup(null)
                }}
                onMouseEnter={() => {
                  railButtonHovered.current = true
                  clearRailExpandTimer()
                  setRailExpandVisible(true)
                }}
                onMouseLeave={() => {
                  railButtonHovered.current = false
                  startRailExpandFade()
                }}
                onFocus={() => setRailExpandVisible(true)}
                onBlur={() => setRailExpandVisible(false)}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                data-rail-expand-trigger=""
                data-expand-visible={railExpandVisible ? "true" : "false"}
                className="hover:bg-[var(--ui-control-hover-bg)] relative flex h-[2.25rem] w-[2.25rem] shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors outline-none"
              >
                <span className="bg-primary/12 text-primary relative flex size-7 shrink-0 items-center justify-center rounded-full">
                  <NavinHillLogo
                    variant="icon"
                    className={
                      "size-4 transition-all duration-300 ease-out " +
                      (railExpandVisible ? "scale-90 opacity-0" : "scale-100 opacity-100")
                    }
                  />
                  <PanelLeftOpen
                    className={
                      "absolute size-4 transition-all duration-300 ease-out " +
                      (railExpandVisible ? "scale-100 opacity-100" : "scale-90 opacity-0")
                    }
                  />
                </span>
              </button>
            </div>
            <nav className="studio-catalog-rail" aria-label="Component catalog">
              {mergedGroups.visible.map((entry) => {
                const g = entry.group
                const Icon = entry.icon
                if (!g.items.length) {
                  return (
                    <span key={g.id} className="studio-rail-link" aria-disabled="true" title={entry.title}>
                      <Icon className="size-4" />
                    </span>
                  )
                }
                const directItems = directItemsOf(g)
                const isOpen = flyoutGroup === g.id
                return (
                  <Popover.Root
                    key={g.id}
                    open={isOpen}
                    onOpenChange={(next) => setFlyoutGroup(next ? g.id : null)}
                  >
                    <Popover.Trigger
                      type="button"
                      aria-label={entry.title}
                      aria-current={g === group ? "page" : undefined}
                      aria-expanded={isOpen}
                      data-rail-group={g.id}
                      onMouseEnter={() => openRailPopover(g.id)}
                      onMouseLeave={scheduleRailPopoverClose}
                      onClick={() => setFlyoutGroup((current) => current === g.id ? null : g.id)}
                      className="studio-rail-link cursor-pointer"
                    >
                      <Icon className="size-4" />
                    </Popover.Trigger>
                    <Popover.Portal>
                      <Popover.Positioner side="right" align="start" sideOffset={10} collisionPadding={12} className="isolate z-[75]">
                        <Popover.Popup
                          aria-label={entry.title + " items"}
                          data-rail-popover={g.id}
                          onMouseEnter={() => openRailPopover(g.id)}
                          onMouseLeave={scheduleRailPopoverClose}
                          className="border-border bg-[var(--popover)] text-popover-foreground flex max-h-[min(32rem,var(--available-height))] w-64 flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border shadow-[var(--shadow-md)] backdrop-blur-xl outline-none"
                        >
                          <div className="border-border/70 flex items-center justify-between gap-2 border-b px-3 py-2">
                            <span className="flex min-w-0 items-center gap-2">
                              <Icon className="text-primary size-3.5 shrink-0" />
                              <span className="text-foreground truncate text-xs font-medium">{entry.title}</span>
                            </span>
                            <span className="text-muted-foreground font-mono text-[10px]">{g.items.length}</span>
                          </div>
                          <nav className="studio-scroll-fade grid gap-0.5 overflow-y-auto overscroll-contain p-1.5" aria-label={entry.title + " items"}>
                            {directItems.map((itemEntry) => {
                              const active = itemEntry === item
                              return (
                                <a
                                  key={itemEntry.name}
                                  href={"#/" + g.id + "/" + itemEntry.name}
                                  aria-current={active ? "page" : undefined}
                                  onClick={() => setFlyoutGroup(null)}
                                  className={
                                    "block rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-[13px] transition-colors " +
                                    (active
                                      ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                                      : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                                  }
                                >
                                  <span className="block truncate">{itemEntry.title}</span>
                                </a>
                              )
                            })}
                            {g.subgroups?.length ? (
                              <SidebarSubgroupTree
                                groupId={g.id}
                                subgroups={g.subgroups}
                                depth={0}
                                activeItem={item}
                                expandedKeys={expandedGroups}
                                onToggle={toggleSidebarGroup}
                                onNavigate={() => setFlyoutGroup(null)}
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
          </aside>
        ) : null}
        {sidebarExpandedVisible ? (
          <StudioSidebar
            groups={mergedGroups.visible}
            activeGroup={group}
            activeItem={item}
            expandedGroups={expandedGroups}
            onToggleGroup={toggleSidebarGroup}
            onCollapse={() => { setSidebarCollapsed(true); setFlyoutGroup(null) }}
            showTabs={showSidebarTabs}
            showSearch={showSidebarSearch}
            searchFocusNonce={sidebarSearchFocusNonce}
            onOpenCommand={() => setCommandOpen(true)}
            savedThemes={workspace.themes}
            activeThemeId={savedTheme.id}
            activeThemeName={savedTheme.name}
            onSelectSavedTheme={selectSavedTheme}
            dark={dark}
            onToggleDark={() => setDark((value) => !value)}
            onOpenWorkbench={() => setWorkbenchOpen(true)}
            onCustomizeNavigation={openNavigationCustomizer}
            resizeHandle={sidebarResize}
          />
        ) : null}
        <ResizablePanelGroup orientation="horizontal" className="studio-workspace">
          <ResizablePanel id="main" minSize={320} className="studio-workspace-panel studio-workspace-panel-main">
            <main className="studio-main">
              <div className="studio-content-surface">
                {sideNav && !isBuilderPage ? (
                  <div className="studio-main-overlay" data-studio-overlay="">
                  <div className="flex items-center gap-1.5">
                    {sidebarHidden ? (
                      <Popover.Root open={hiddenNavOpen} onOpenChange={setHiddenNavOpen}>
                        <div
                          className="pointer-events-auto flex items-center gap-1.5"
                          onMouseEnter={openHiddenNav}
                          onMouseLeave={scheduleHiddenNavClose}
                        >
                          <Popover.Trigger
                            type="button"
                            aria-label="Browse navigation"
                            title="Browse navigation"
                            data-hidden-nav-trigger=""
                            className="hover:bg-[var(--ui-control-hover-bg)] inline-flex cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2 py-1 text-foreground transition-colors outline-none"
                          >
                            <NavinHillLogo className="h-[18px] w-[31px]" />
                          </Popover.Trigger>
                          <button
                            type="button"
                            onClick={() => { setSidebarCollapsed(false); setFlyoutGroup(null); setHiddenNavOpen(false) }}
                            aria-label="Open sidebar"
                            title="Open sidebar"
                            className="studio-icon-button"
                          >
                            <PanelLeftOpen className="size-4" />
                          </button>
                        </div>
                        <Popover.Portal>
                          <Popover.Positioner side="bottom" align="start" sideOffset={8} collisionPadding={12} className="isolate z-[75]">
                            <Popover.Popup
                              aria-label="Quick navigation"
                              data-hidden-nav-popover=""
                              onMouseEnter={openHiddenNav}
                              onMouseLeave={scheduleHiddenNavClose}
                              className="border-border bg-[var(--popover)] text-popover-foreground flex max-h-[min(32rem,var(--available-height))] w-[min(32rem,calc(100vw-2rem))] overflow-hidden rounded-[var(--ui-radius-panel)] border shadow-[var(--shadow-md)] backdrop-blur-xl outline-none"
                            >
                              <div className="border-border/70 flex w-44 shrink-0 flex-col gap-0.5 border-r p-1.5">
                                {mergedGroups.visible.map((entry) => {
                                  const Icon = entry.icon
                                  const isSelected = (hiddenActiveGroupId ?? group?.id ?? mergedGroups.visible[0]?.id) === entry.id
                                  return (
                                    <button
                                      key={entry.id}
                                      type="button"
                                      onMouseEnter={() => setHiddenActiveGroupId(entry.id)}
                                      onClick={() => setHiddenActiveGroupId(entry.id)}
                                      className={
                                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors " +
                                        (isSelected
                                          ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                                          : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                                      }
                                    >
                                      <span className="flex min-w-0 items-center gap-2">
                                        <Icon className="size-3.5 shrink-0" />
                                        <span className="truncate">{entry.title}</span>
                                      </span>
                                      <ChevronRight className="size-3 shrink-0 opacity-60" />
                                    </button>
                                  )
                                })}
                              </div>
                              <div className="studio-scroll-fade min-w-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
                                {(() => {
                                  const activeEntry = mergedGroups.visible.find((e) => e.id === (hiddenActiveGroupId ?? group?.id)) ?? mergedGroups.visible[0]
                                  if (!activeEntry) return null
                                  const directItems = directItemsOf(activeEntry.group)
                                  return (
                                    <nav className="grid gap-0.5" aria-label={activeEntry.title + " items"}>
                                      {directItems.map((itemEntry) => {
                                        const active = itemEntry === item
                                        return (
                                          <a
                                            key={itemEntry.name}
                                            href={"#/" + activeEntry.id + "/" + itemEntry.name}
                                            aria-current={active ? "page" : undefined}
                                            onClick={() => setHiddenNavOpen(false)}
                                            className={
                                              "block rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-[13px] transition-colors " +
                                              (active
                                                ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                                                : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                                            }
                                          >
                                            <span className="block truncate">{itemEntry.title}</span>
                                          </a>
                                        )
                                      })}
                                      {activeEntry.group.subgroups?.length ? (
                                        <SidebarSubgroupTree
                                          groupId={activeEntry.id}
                                          subgroups={activeEntry.group.subgroups}
                                          depth={0}
                                          activeItem={item}
                                          expandedKeys={expandedGroups}
                                          onToggle={toggleSidebarGroup}
                                          onNavigate={() => setHiddenNavOpen(false)}
                                          compact
                                        />
                                      ) : null}
                                    </nav>
                                  )
                                })()}
                              </div>
                            </Popover.Popup>
                          </Popover.Positioner>
                        </Popover.Portal>
                      </Popover.Root>
                    ) : null}
                  </div>
                    {headerActions}
                  </div>
                ) : null}
                <div className="studio-workspace-main">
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
                      item.name === "ascii" ? (
                        <AsciiBuilder
                          activeTheme={theme}
                          dark={dark}
                          onToggleDark={() => setDark((value) => !value)}
                          workbenchOpen={workbenchOpen}
                          onToggleWorkbench={() => setWorkbenchOpen((open) => !open)}
                          onUpdateShell={(patch) => updateTheme((current) => ({ ...current, shell: { ...current.shell, ...patch } }))}
                          showShellToggles={sideNav && !workbenchOpen}
                          sidebarHidden={sideNav && sidebarHidden}
                          onOpenSidebar={() => { setSidebarCollapsed(false); setFlyoutGroup(null) }}
                        />
                      ) : item.name === "backgrounds" ? (
                        <BackgroundsBuilder
                          activeTheme={theme}
                          dark={dark}
                          onToggleDark={() => setDark((value) => !value)}
                          workbenchOpen={workbenchOpen}
                          onToggleWorkbench={() => setWorkbenchOpen((open) => !open)}
                          onUpdateShell={(patch) => updateTheme((current) => ({ ...current, shell: { ...current.shell, ...patch } }))}
                          onApplyToTheme={(bgPatch) => {
                            const activeMode = dark ? "dark" : "light"
                            updateTheme((current) => {
                              const applyMode = (m: "light" | "dark") => ({
                                ...current.colors[m],
                                background: {
                                  ...current.colors[m].background,
                                  ...(m === activeMode ? bgPatch.baseColor : {}),
                                  variant: bgPatch.variant,
                                  colorMixCount: bgPatch.colorMixCount,
                                  adjacentSource: bgPatch.adjacentSource,
                                  adjacentColor: bgPatch.adjacentColor,
                                  tertiarySource: bgPatch.tertiarySource,
                                  tertiaryColor: bgPatch.tertiaryColor,
                                  color3Source: bgPatch.color3Source,
                                  color3Color: bgPatch.color3Color,
                                  shaderShape: bgPatch.shaderShape,
                                  shaderType: bgPatch.shaderType,
                                  shaderSize: bgPatch.shaderSize,
                                  shaderSpeed: bgPatch.shaderSpeed,
                                  shaderAngle: bgPatch.shaderAngle,
                                  shaderOffsetX: bgPatch.shaderOffsetX,
                                  shaderOffsetY: bgPatch.shaderOffsetY,
                                  shaderScale: bgPatch.shaderScale,
                                  patternOpacity: bgPatch.patternOpacity,
                                  gridSize: bgPatch.gridSize,
                                  glowOpacity: bgPatch.glowOpacity,
                                  image: bgPatch.image,
                                  imageMode: bgPatch.imageMode,
                                },
                              })
                              return {
                                ...current,
                                colors: syncModes
                                  ? { light: applyMode("light"), dark: applyMode("dark") }
                                  : { ...current.colors, [activeMode]: applyMode(activeMode) },
                              }
                            }, { skipAutoEffects: true })
                          }}
                          showShellToggles={sideNav && !workbenchOpen}
                          sidebarHidden={sideNav && sidebarHidden}
                          onOpenSidebar={() => { setSidebarCollapsed(false); setFlyoutGroup(null) }}
                        />
                      ) : (
                        <BuilderWorkspace
                          key="unified-studio-builder"
                          mode={route.name === "bento-builder" ? "bento" : "studio"}
                          activeTheme={theme}
                          onUpdateShell={(patch) => updateTheme((current) => ({ ...current, shell: { ...current.shell, ...patch } }))}
                          onApplyTheme={(nextTheme) => setTheme(cloneTheme(nextTheme))}
                          dark={dark}
                          onToggleDark={() => setDark((value) => !value)}
                          workbenchOpen={workbenchOpen}
                          onToggleWorkbench={() => setWorkbenchOpen((open) => !open)}
                          showShellToggles={sideNav && !workbenchOpen}
                          showCommandTrigger={sideNav && showGlobalCommandTrigger}
                          onOpenCommand={() => setCommandOpen(true)}
                          sidebarHidden={sideNav && sidebarHidden}
                          onOpenSidebar={() => { setSidebarCollapsed(false); setFlyoutGroup(null) }}
                        />
                      )
                    )
                      : group.kind === "shells" ? <ShellPage item={item} breadcrumb={[group.title, ...findSubgroupPath(group, item.name)]} />
                        : group.kind === "icons" ? <IconPage item={item} breadcrumb={[group.title, ...findSubgroupPath(group, item.name)]} />
                          : (
                            <StudioThemeActionsProvider value={themeActions}>
                              <ComponentPage item={item} breadcrumb={[group.title, ...findSubgroupPath(group, item.name)]} />
                            </StudioThemeActionsProvider>
                          )
                  ) : null}
                  {shell.footer.visible && !isBuilderPage && !shell.footer.sticky ? (
                    <footer className="studio-main-footer" data-studio-footer="">
                      <span className="workbench-label text-muted-foreground">n_h Studio · {savedTheme.name}</span>
                      <span className="font-mono text-[11px] text-muted-foreground">{dark ? "Dark" : "Light"} · {theme.shell.surfaces.content}</span>
                    </footer>
                  ) : null}
                </div>
              </div>
              {shell.footer.visible && !isBuilderPage && shell.footer.sticky ? (
                <footer className="studio-main-footer" data-studio-footer="">
                  <span className="workbench-label text-muted-foreground">n_h Studio · {savedTheme.name}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{dark ? "Dark" : "Light"} · {theme.shell.surfaces.content}</span>
                </footer>
              ) : null}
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
      <StudioCommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        groups={mergedGroups.visible}
        dark={dark}
        sidebarCollapsed={sidebarCollapsed}
        sidebarTabs={showSidebarTabs}
        sidebarSearch={showSidebarSearch}
        onNavigate={(hash) => { window.location.hash = hash }}
        onToggleDark={() => setDark((value) => !value)}
        onToggleWorkbench={() => setWorkbenchOpen((open) => !open)}
        onCustomizeNavigation={openNavigationCustomizer}
        onToggleSidebar={() => { setSidebarCollapsed((value) => !value); setFlyoutGroup(null) }}
        onToggleSidebarTabs={() => updateTheme((current) => ({ ...current, shell: { ...current.shell, sidebarTabs: current.shell.sidebarTabs === false } }))}
        onToggleSidebarSearch={() => updateTheme((current) => ({ ...current, shell: { ...current.shell, sidebarSearch: current.shell.sidebarSearch === false } }))}
      />
    </div>
  )
}
