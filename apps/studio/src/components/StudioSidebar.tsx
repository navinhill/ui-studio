import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react"
import { Popover } from "@base-ui/react/popover"
import {
  Check,
  ChevronDown,
  ChevronRight,
  Command as CommandIcon,
  Home,
  LayoutList,
  Moon,
  Palette,
  PanelLeftClose,
  Search,
  Sun,
  X,
} from "lucide-react"

import type { CatalogItem, CatalogSubgroup } from "../catalog/types"
import type { StudioGroup } from "../showcase/modules"
import {
  DEFAULT_GROUP_ICON_KEYS,
  NAV_ICONS,
  SIDEBAR_TABS,
  type EffectiveStudioGroup,
} from "../workbench/nav-preferences"
import type { NamedTheme } from "../workbench/storage"
import { NavinHillLogo } from "./NavinHillLogo"

export const GROUP_ICONS = Object.fromEntries(
  Object.entries(DEFAULT_GROUP_ICON_KEYS).map(([groupId, iconKey]) => [groupId, NAV_ICONS[iconKey]!]),
)

const TAB_GAP = 2
const TAB_MORPH = "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"

export function subgroupContainsItem(subgroup: CatalogSubgroup, itemName: string): boolean {
  if (subgroup.items?.some((entry) => entry.name === itemName)) return true
  if (subgroup.subgroups?.some((sub) => subgroupContainsItem(sub, itemName))) return true
  return false
}

export function countSubgroupItems(subgroup: CatalogSubgroup): number {
  const own = subgroup.items?.length ?? 0
  const nested = subgroup.subgroups?.reduce((sum, sub) => sum + countSubgroupItems(sub), 0) ?? 0
  return own + nested
}

export function directItemsOf(g: StudioGroup): CatalogItem[] {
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

export function SidebarSubgroupTree({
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
        const padLeft = compact ? 10 + depth * 12 : 12 + depth * 12

        return (
          <div key={key} className="my-0.5">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => onToggle(key)}
              style={{ paddingLeft: `${padLeft}px` }}
              className={
                "flex min-h-7.5 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] py-1 pr-2.5 text-left transition-colors hover:bg-[var(--ui-control-hover-bg)] " +
                (hasActive ? "text-primary" : "text-foreground/80")
              }
            >
              <span className="flex min-w-0 items-center gap-1.5 truncate text-xs font-medium">
                <span className="truncate">{sub.title}</span>
                <span className="text-muted-foreground/70 shrink-0 font-mono text-[10px]">{total}</span>
              </span>
              {isOpen ? (
                <ChevronDown className="text-muted-foreground size-3 shrink-0" />
              ) : (
                <ChevronRight className="text-muted-foreground size-3 shrink-0" />
              )}
            </button>

            <div
              className={
                "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none " +
                (isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")
              }
            >
              <div className="min-h-0 overflow-hidden">
                <div className="flex flex-col gap-0.5 pt-0.5">
                  {sub.items?.map((entry) => {
                    const active = entry === activeItem
                    return (
                      <a
                        key={entry.name}
                        href={"#/" + groupId + "/" + entry.name}
                        aria-current={active ? "page" : undefined}
                        onClick={onNavigate}
                        style={{ paddingLeft: `${padLeft + 12}px` }}
                        className={
                          "block rounded-[var(--ui-radius-control)] py-1.5 pr-2.5 text-[13px] transition-colors " +
                          (active
                            ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                            : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                        }
                      >
                        <span className="block truncate">{entry.title}</span>
                      </a>
                    )
                  })}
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
              </div>
            </div>
          </div>
        )
      })}
    </>
  )
}

export interface SmoothTabItem {
  key: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

export function StudioSmoothTabs({
  tabs,
  activeTabKey,
  onSelect,
  idFor,
  ariaLabel = "Sections",
}: {
  tabs: readonly SmoothTabItem[]
  activeTabKey: string
  onSelect: (key: string) => void
  idFor?: (part: "tab" | "panel", key: string) => string
  ariaLabel?: string
}) {
  const fallbackId = useId()
  const resolveId = idFor ?? ((part: "tab" | "panel", key: string) => `${fallbackId}-${part}-${key}`)
  const activeIndex = Math.max(0, tabs.findIndex((t) => t.key === activeTabKey))
  const count = Math.max(1, tabs.length)
  const others = count - 1
  const cellWidth = `((100% - ${(count + 1) * TAB_GAP}px) / ${count})`
  const thumbWidth = `calc(${cellWidth})`
  const thumbStart = `calc(${TAB_GAP}px + ${activeIndex} * (${cellWidth} + ${TAB_GAP}px))`

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const next =
      event.key === "ArrowRight"
        ? (activeIndex + 1) % count
        : event.key === "ArrowLeft"
          ? (activeIndex + others) % count
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? others
              : -1
    if (next < 0) return
    event.preventDefault()
    onSelect(tabs[next]!.key)
    event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <div className="bg-muted/70 relative w-full rounded-[calc(var(--ui-radius-panel)+2px)]">
      <span
        aria-hidden="true"
        className={
          "bg-background pointer-events-none absolute top-0.5 h-8 rounded-[var(--ui-radius-panel)] shadow-[0_2px_4px_0_rgb(0_0_0/0.06),0_1px_0_0_rgb(0_0_0/0.05)] transition-[inset-inline-start,width] " +
          TAB_MORPH
        }
        style={{
          insetInlineStart: thumbStart,
          width: thumbWidth,
        }}
      />
      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        onKeyDown={onKeyDown}
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        className="relative grid w-full items-center gap-0.5 p-0.5"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = tab.key === activeTabKey
          return (
            <button
              key={tab.key}
              id={resolveId("tab", tab.key)}
              role="tab"
              type="button"
              aria-selected={isActive}
              aria-controls={resolveId("panel", tab.key)}
              tabIndex={isActive ? 0 : -1}
              title={isActive ? undefined : tab.label}
              onClick={() => onSelect(tab.key)}
              className={
                "group flex h-8 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--ui-radius-panel)] px-2 outline-none transition-colors " +
                (!isActive ? "hover:bg-[var(--ui-control-hover-bg)]" : "")
              }
            >
              <Icon
                className={
                  "size-4 shrink-0 transition-colors duration-150 " +
                  (isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")
                }
                aria-hidden="true"
              />
              {isActive || count <= 2 ? (
                <span
                  className={
                    "truncate text-xs font-medium whitespace-nowrap transition-colors duration-150 " +
                    (isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")
                  }
                >
                  {tab.label}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function SmoothTabBar({
  activeTabKey,
  onSelect,
  idFor,
}: {
  activeTabKey: string
  onSelect: (key: string) => void
  idFor: (part: "tab" | "panel", key: string) => string
}) {
  return (
    <StudioSmoothTabs
      tabs={SIDEBAR_TABS}
      activeTabKey={activeTabKey}
      onSelect={onSelect}
      idFor={idFor}
      ariaLabel="Catalog sections"
    />
  )
}

export interface StudioSidebarProps {
  groups: EffectiveStudioGroup[]
  activeGroup: StudioGroup | undefined
  activeItem: CatalogItem | undefined
  expandedGroups: Set<string>
  onToggleGroup: (key: string) => void
  onCollapse: () => void
  showTabs: boolean
  showSearch: boolean
  searchFocusNonce: number
  onOpenCommand: () => void
  savedThemes: NamedTheme[]
  activeThemeId: string
  activeThemeName: string
  onSelectSavedTheme: (id: string) => void
  dark: boolean
  onToggleDark: () => void
  onOpenWorkbench: () => void
  onCustomizeNavigation: () => void
  resizeHandle?: ReactNode
}

interface SearchHit {
  groupId: string
  groupTitle: string
  subgroupPath: string
  item: CatalogItem
}

export function StudioSidebar({
  groups,
  activeGroup,
  activeItem,
  expandedGroups,
  onToggleGroup,
  onCollapse,
  showTabs,
  showSearch,
  searchFocusNonce,
  onOpenCommand,
  savedThemes,
  activeThemeId,
  activeThemeName,
  onSelectSavedTheme,
  dark,
  onToggleDark,
  onOpenWorkbench,
  onCustomizeNavigation,
  resizeHandle,
}: StudioSidebarProps) {
  const baseId = useId()
  const ownerTab =
    SIDEBAR_TABS.find((tab) => activeGroup && tab.groupIds.includes(activeGroup.id))?.key ??
    SIDEBAR_TABS[0]!.key
  const [pickedTab, setPickedTab] = useState<{ tab: string; groupId: string | undefined } | null>(null)
  const activeTabKey = pickedTab && pickedTab.groupId === activeGroup?.id ? pickedTab.tab : ownerTab

  const [selectorOpen, setSelectorOpen] = useState(false)
  const [searchActive, setSearchActive] = useState(false)
  const [query, setQuery] = useState("")
  const [collapseVisible, setCollapseVisible] = useState(false)
  const collapseTimerRef = useRef<number | null>(null)
  const headerHoveredRef = useRef(false)
  const searchTriggerRef = useRef<HTMLButtonElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const lastNonceRef = useRef(searchFocusNonce)

  const clearCollapseTimer = useCallback(() => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current)
      collapseTimerRef.current = null
    }
  }, [])

  const scheduleCollapseFade = useCallback(() => {
    clearCollapseTimer()
    collapseTimerRef.current = window.setTimeout(() => {
      collapseTimerRef.current = null
      if (!headerHoveredRef.current) setCollapseVisible(false)
    }, 1800)
  }, [clearCollapseTimer])

  const handleSidebarEnter = useCallback(() => {
    setCollapseVisible(true)
    if (!headerHoveredRef.current) scheduleCollapseFade()
  }, [scheduleCollapseFade])

  const handleSidebarLeave = useCallback(() => {
    headerHoveredRef.current = false
    clearCollapseTimer()
    setCollapseVisible(false)
  }, [clearCollapseTimer])

  const handleHeaderEnter = useCallback(() => {
    headerHoveredRef.current = true
    clearCollapseTimer()
    setCollapseVisible(true)
  }, [clearCollapseTimer])

  const handleHeaderLeave = useCallback(() => {
    headerHoveredRef.current = false
    scheduleCollapseFade()
  }, [scheduleCollapseFade])

  useEffect(() => () => clearCollapseTimer(), [clearCollapseTimer])

  const idFor = (part: "tab" | "panel", key: string) => `${baseId}-${part}-${key}`

  const activateSearch = useCallback(() => {
    setSearchActive(true)
  }, [])

  const deactivateSearch = useCallback((restoreFocus: boolean) => {
    setQuery("")
    setSearchActive(false)
    if (restoreFocus) {
      window.requestAnimationFrame(() => searchTriggerRef.current?.focus())
    }
  }, [])

  useEffect(() => {
    if (!showSearch && searchActive) {
      setQuery("")
      setSearchActive(false)
    }
  }, [showSearch, searchActive])

  useEffect(() => {
    if (searchFocusNonce !== lastNonceRef.current) {
      lastNonceRef.current = searchFocusNonce
      if (showSearch) setSearchActive(true)
    }
  }, [searchFocusNonce, showSearch])

  useEffect(() => {
    if (!searchActive) return
    const frame = window.requestAnimationFrame(() => searchInputRef.current?.focus())
    return () => window.cancelAnimationFrame(frame)
  }, [searchActive])

  const allSearchItems = useMemo<SearchHit[]>(() => {
    const hits: SearchHit[] = []
    const walk = (entry: EffectiveStudioGroup, subs: CatalogSubgroup[] | undefined, trail: string[]) => {
      if (!subs) return
      for (const s of subs) {
        const nextTrail = [...trail, s.title]
        for (const it of s.items ?? []) {
          hits.push({ groupId: entry.id, groupTitle: entry.title, subgroupPath: nextTrail.join(" · "), item: it })
        }
        walk(entry, s.subgroups, nextTrail)
      }
    }
    for (const entry of groups) {
      for (const it of directItemsOf(entry.group)) {
        hits.push({ groupId: entry.id, groupTitle: entry.title, subgroupPath: entry.title, item: it })
      }
      walk(entry, entry.group.subgroups, [entry.title])
    }
    return hits
  }, [groups])

  const normalizedQuery = query.trim().toLowerCase()
  const searchResults = useMemo(() => {
    if (!normalizedQuery) return []
    return allSearchItems
      .filter(
        (hit) =>
          hit.item.title.toLowerCase().includes(normalizedQuery) ||
          hit.item.name.toLowerCase().includes(normalizedQuery) ||
          hit.subgroupPath.toLowerCase().includes(normalizedQuery) ||
          hit.item.description.toLowerCase().includes(normalizedQuery),
      )
      .slice(0, 40)
  }, [allSearchItems, normalizedQuery])

  const renderGroupList = (entries: EffectiveStudioGroup[]) => {
    if (!entries.length) {
      return <p className="text-muted-foreground px-2.5 py-4 text-xs">All groups in this section are hidden.</p>
    }
    return (
      <div className="flex flex-col gap-1">
        {entries.map((entry) => {
          const g = entry.group
          const isOpen = expandedGroups.has(g.id)
          const directItems = directItemsOf(g)
          const Icon = entry.icon
          const isCurrentGroup = activeGroup?.id === g.id

          return (
            <div key={g.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => onToggleGroup(g.id)}
                className={
                  "flex min-h-8.5 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2 py-1.5 text-left transition-colors hover:bg-[var(--ui-control-hover-bg)] " +
                  (isCurrentGroup ? "text-foreground" : "text-muted-foreground")
                }
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon className={"size-4 shrink-0 " + (isCurrentGroup ? "text-primary" : "text-muted-foreground/80")} />
                  <span className="truncate text-[13px] font-medium">{entry.title}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  <span className="text-muted-foreground/70 font-mono text-[10px]">{g.items.length}</span>
                  {isOpen ? (
                    <ChevronDown className="text-muted-foreground size-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="text-muted-foreground size-3.5 shrink-0" />
                  )}
                </span>
              </button>

              <div
                className={
                  "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none " +
                  (isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")
                }
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="flex flex-col gap-0.5 pt-0.5 pb-1">
                    {directItems.map((itemEntry) => {
                      const active = itemEntry === activeItem
                      return (
                        <a
                          key={itemEntry.name}
                          href={"#/" + g.id + "/" + itemEntry.name}
                          aria-current={active ? "page" : undefined}
                          className={
                            "block rounded-[var(--ui-radius-control)] py-1.5 pr-2.5 pl-7 text-[13px] transition-colors " +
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
                        activeItem={activeItem}
                        expandedKeys={expandedGroups}
                        onToggle={onToggleGroup}
                      />
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <aside
      className="studio-catalog"
      onMouseEnter={handleSidebarEnter}
      onMouseLeave={handleSidebarLeave}
    >
      {/* Sidebar header aligned to --ui-shell-toolbar-height across all Studio panels.
          Fixed 11px left inset keeps the 36px n_h logo badge dead-centered at x=29px, matching
          the 58px collapsed rail icons with 0px shift on expand/collapse. */}
      <div
        className="studio-catalog-toolbar"
        data-sidebar-header-top=""
        onMouseEnter={handleHeaderEnter}
        onMouseLeave={handleHeaderLeave}
      >
        <div className="flex min-w-0 flex-1 items-center justify-between gap-1.5">
          <Popover.Root open={selectorOpen} onOpenChange={setSelectorOpen}>
            <Popover.Trigger
              type="button"
              aria-label="Workspace and theme selector"
              className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] text-foreground hover:bg-[var(--ui-control-hover-bg)] data-[popup-open]:bg-[var(--ui-control-active-bg)] relative flex h-[2.25rem] min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-[var(--ui-radius-control)] border py-0 pr-2.5 pl-0 text-left transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              <span className="flex h-[2.25rem] w-[2.25rem] shrink-0 items-center justify-center">
                <span className="bg-primary/12 text-primary flex size-7 shrink-0 items-center justify-center rounded-full">
                  <NavinHillLogo variant="icon" className="size-4" />
                </span>
              </span>
              <span className="text-foreground truncate text-xs font-medium">{activeThemeName}</span>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner side="right" align="start" sideOffset={10} className="isolate z-[80]">
                <Popover.Popup
                  aria-label="Workspace menu"
                  className="border-border bg-[var(--popover)] text-popover-foreground w-60 rounded-[var(--ui-radius-panel)] border p-1.5 shadow-[var(--shadow-md)] outline-none"
                >
                  <a
                    href="#/"
                    onClick={() => setSelectorOpen(false)}
                    className="hover:bg-[var(--ui-control-hover-bg)] flex w-full items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs font-medium transition-colors"
                  >
                    <Home className="text-muted-foreground size-3.5 shrink-0" />
                    Studio Overview
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectorOpen(false)
                      onOpenCommand()
                    }}
                    className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <CommandIcon className="text-muted-foreground size-3.5 shrink-0" />
                      Command Palette
                    </span>
                    <kbd className="text-muted-foreground font-mono text-[10px]">⌘K</kbd>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectorOpen(false)
                      onCustomizeNavigation()
                    }}
                    className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium transition-colors"
                  >
                    <LayoutList className="text-muted-foreground size-3.5 shrink-0" />
                    Customize Navigation
                  </button>

                  <div className="bg-border my-1.5 h-px" />

                  <div className="text-muted-foreground px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase">
                    Saved Themes
                  </div>
                  <div className="flex max-h-44 flex-col gap-0.5 overflow-y-auto">
                    {savedThemes.map((saved) => {
                      const isCurrent = saved.id === activeThemeId
                      return (
                        <button
                          key={saved.id}
                          type="button"
                          onClick={() => {
                            onSelectSavedTheme(saved.id)
                            setSelectorOpen(false)
                          }}
                          className={
                            "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors " +
                            (isCurrent
                              ? "bg-[var(--ui-control-active-bg)] text-foreground font-medium"
                              : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")
                          }
                        >
                          <span className="truncate">{saved.name}</span>
                          {isCurrent ? <Check className="text-primary size-3.5 shrink-0" /> : null}
                        </button>
                      )
                    })}
                  </div>

                  <div className="bg-border my-1.5 h-px" />

                  <div className="flex items-center gap-1.5 p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleDark()
                        setSelectorOpen(false)
                      }}
                      className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--ui-radius-control)] border px-2 py-1.5 text-xs font-medium transition-colors"
                    >
                      {dark ? <Sun className="size-3.5 shrink-0" /> : <Moon className="size-3.5 shrink-0" />}
                      {dark ? "Light" : "Dark"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenWorkbench()
                        setSelectorOpen(false)
                      }}
                      className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--ui-radius-control)] border px-2 py-1.5 text-xs font-medium transition-colors"
                    >
                      <Palette className="size-3.5 shrink-0" />
                      Customize
                    </button>
                  </div>
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>

          <button
            type="button"
            onClick={() => {
              clearCollapseTimer()
              setCollapseVisible(false)
              onCollapse()
            }}
            onFocus={() => {
              clearCollapseTimer()
              setCollapseVisible(true)
            }}
            onBlur={() => {
              if (!headerHoveredRef.current) setCollapseVisible(false)
            }}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            data-sidebar-collapse-trigger=""
            data-collapse-visible={collapseVisible ? "true" : "false"}
            className={
              "studio-icon-button size-7 shrink-0 transition-all duration-300 ease-out " +
              (collapseVisible
                ? "scale-100 opacity-100"
                : "pointer-events-none scale-95 opacity-0 focus-visible:pointer-events-auto focus-visible:scale-100 focus-visible:opacity-100")
            }
          >
            <PanelLeftClose className="size-4" />
          </button>
        </div>
      </div>

      {/* Nav tabs and inline search sit cleanly below the sidebar header */}
      {showTabs || showSearch ? (
        <div className="flex flex-col gap-2 px-2.5 pt-2.5 pb-1">
          {/* Section tabs row (optional via Workbench -> Shell -> Layout -> Nav tabs) */}
          {showTabs ? (
            <SmoothTabBar
              activeTabKey={activeTabKey}
              onSelect={(key) => setPickedTab({ tab: key, groupId: activeGroup?.id })}
              idFor={idFor}
            />
          ) : null}

        {/* Inline sidebar search row (optional via Workbench -> Shell -> Layout -> Sidebar search) */}
        {showSearch ? (
          <div>
            {searchActive ? (
              <div className="border-primary/50 bg-background ring-primary/20 flex h-9 w-full min-w-0 items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 ring-2 transition-all">
                <Search className="text-muted-foreground size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="search"
                  aria-label="Search catalog"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault()
                      deactivateSearch(true)
                    } else if (event.key === "Enter" && searchResults[0]) {
                      event.preventDefault()
                      window.location.hash = `#/${searchResults[0].groupId}/${searchResults[0].item.name}`
                      deactivateSearch(false)
                    }
                  }}
                  placeholder="Search catalog..."
                  className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-xs font-medium outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => deactivateSearch(true)}
                  className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
                >
                  <X className="size-3.5 shrink-0" />
                </button>
              </div>
            ) : (
              <button
                ref={searchTriggerRef}
                type="button"
                onClick={activateSearch}
                aria-label="Quick Search"
                data-sidebar-search-trigger=""
                className="border-border/60 bg-muted/65 text-muted-foreground hover:bg-muted hover:text-foreground flex h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 text-xs font-medium transition-colors"
              >
                <Search className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-left">Quick Search</span>
                <kbd className="border-border bg-background/90 text-muted-foreground inline-flex h-5 shrink-0 items-center rounded border px-1.5 font-mono text-[10px] leading-none">
                  ⌘K
                </kbd>
              </button>
            )}
          </div>
        ) : null}
        </div>
      ) : null}

      <nav className="studio-catalog-nav px-2 pt-1 pb-3" aria-label="Component catalog">
        {showSearch && normalizedQuery ? (
          searchResults.length === 0 ? (
            <p className="text-muted-foreground px-2.5 py-4 text-xs">No matching items found.</p>
          ) : (
            <div className="flex flex-col gap-0.5">
              {searchResults.map((hit) => {
                const active = hit.item === activeItem
                return (
                  <a
                    key={`${hit.groupId}/${hit.item.name}`}
                    href={`#/${hit.groupId}/${hit.item.name}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => deactivateSearch(false)}
                    className={
                      "flex flex-col rounded-[var(--ui-radius-control)] px-2.5 py-1.5 transition-colors " +
                      (active
                        ? "bg-[var(--ui-control-active-bg)] text-primary"
                        : "text-foreground/85 hover:bg-[var(--ui-control-hover-bg)]")
                    }
                  >
                    <span className="truncate text-[13px] font-medium">{hit.item.title}</span>
                    <span
                      className={
                        "truncate text-[10px] " +
                        (active ? "text-primary/75" : "text-muted-foreground")
                      }
                    >
                      {hit.subgroupPath}
                    </span>
                  </a>
                )
              })}
            </div>
          )
        ) : showTabs ? (
          <div className="grid w-full">
            {SIDEBAR_TABS.map((tab) => {
              const isCurrent = tab.key === activeTabKey
              const tabGroups = groups.filter((entry) => entry.tabKey === tab.key)
              return (
                <div
                  key={tab.key}
                  role="tabpanel"
                  id={idFor("panel", tab.key)}
                  aria-labelledby={idFor("tab", tab.key)}
                  inert={!isCurrent || undefined}
                  className={
                    "col-start-1 row-start-1 transition-opacity ease-out motion-reduce:transition-none " +
                    (isCurrent ? "opacity-100 delay-75 duration-200" : "pointer-events-none opacity-0 duration-150")
                  }
                >
                  {renderGroupList(tabGroups)}
                </div>
              )
            })}
          </div>
        ) : (
          renderGroupList(groups)
        )}
      </nav>

      {resizeHandle}
    </aside>
  )
}
