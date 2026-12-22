import { useMemo } from "react"
import {
  Home,
  LayoutList,
  Moon,
  PanelLeft,
  Search,
  SlidersHorizontal,
  Sun,
} from "lucide-react"

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/registry/bases/base/ui/command"

import type { CatalogItem, CatalogSubgroup } from "../catalog/types"
import type { EffectiveStudioGroup } from "../workbench/nav-preferences"
import { directItemsOf } from "./StudioSidebar"

export interface StudioCommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: EffectiveStudioGroup[]
  dark: boolean
  sidebarCollapsed: boolean
  sidebarTabs: boolean
  sidebarSearch: boolean
  onNavigate: (hash: string) => void
  onToggleDark: () => void
  onToggleWorkbench: () => void
  onCustomizeNavigation: () => void
  onToggleSidebar: () => void
  onToggleSidebarTabs: () => void
  onToggleSidebarSearch: () => void
}

interface CommandCatalogEntry {
  groupId: string
  groupTitle: string
  subgroupPath: string
  item: CatalogItem
  shortcut?: string
}

const FEATURED_SHORTCUTS: Record<string, string> = {
  "builders/app-builder": "G A",
  "builders/bento-builder": "G B",
  "components/typography": "G T",
  "icons/icon-browser": "G I",
}

export function GlobalCommandTrigger({
  onClick,
  compact = false,
}: {
  onClick: () => void
  compact?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open command search"
      data-global-command-trigger=""
      className={
        "border-border bg-[var(--ui-panel)]/90 text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex h-8 cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 text-xs font-medium shadow-[var(--shadow-xs)] backdrop-blur-sm transition-colors " +
        (compact ? "w-44" : "w-52")
      }
    >
      <Search className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate text-left">Search Studio...</span>
      <kbd className="border-border bg-background/90 text-muted-foreground inline-flex h-5 shrink-0 items-center rounded border px-1.5 font-mono text-[10px] leading-none">
        ⌘K
      </kbd>
    </button>
  )
}

export function StudioCommandPalette({
  open,
  onOpenChange,
  groups,
  dark,
  sidebarCollapsed,
  sidebarTabs,
  sidebarSearch,
  onNavigate,
  onToggleDark,
  onToggleWorkbench,
  onCustomizeNavigation,
  onToggleSidebar,
  onToggleSidebarTabs,
  onToggleSidebarSearch,
}: StudioCommandPaletteProps) {
  const groupedItems = useMemo(() => {
    return groups
      .map((entry) => {
        const rows: CommandCatalogEntry[] = []
        const seen = new Set<string>()
        const pushItem = (item: CatalogItem, trail: string[]) => {
          if (seen.has(item.name)) return
          seen.add(item.name)
          const key = `${entry.id}/${item.name}`
          rows.push({
            groupId: entry.id,
            groupTitle: entry.title,
            subgroupPath: trail.join(" · "),
            item,
            shortcut: FEATURED_SHORTCUTS[key],
          })
        }

        for (const item of directItemsOf(entry.group)) {
          pushItem(item, [entry.title])
        }

        const walk = (subs: CatalogSubgroup[] | undefined, trail: string[]) => {
          if (!subs) return
          for (const sub of subs) {
            const nextTrail = [...trail, sub.title]
            for (const item of sub.items ?? []) {
              pushItem(item, nextTrail)
            }
            walk(sub.subgroups, nextTrail)
          }
        }
        walk(entry.group.subgroups, [entry.title])

        return {
          entry,
          rows,
        }
      })
      .filter((section) => section.rows.length > 0)
  }, [groups])

  const runAndClose = (fn: () => void) => {
    onOpenChange(false)
    fn()
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Studio Command"
      description="Search components, blocks, charts, builders, and studio actions."
      className="max-w-xl"
    >
      <Command className="bg-[var(--popover)] text-popover-foreground">
        <CommandInput placeholder="Search all components, blocks, charts, and actions..." />
        <CommandList className="max-h-[min(26rem,65vh)] overflow-y-auto overscroll-contain">
          <CommandEmpty>No matching items found.</CommandEmpty>

          <CommandGroup heading="Quick Actions">
            <CommandItem
              value="Studio Overview Home Landing"
              onSelect={() => runAndClose(() => onNavigate("#/"))}
            >
              <Home className="size-4 shrink-0" />
              <span>Studio Overview</span>
              <CommandShortcut>G H</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="Toggle Theme Appearance Dark Light Mode"
              onSelect={() => runAndClose(onToggleDark)}
            >
              {dark ? <Sun className="size-4 shrink-0" /> : <Moon className="size-4 shrink-0" />}
              <span>{dark ? "Switch to Light Mode" : "Switch to Dark Mode"}</span>
              <CommandShortcut>⌘⇧D</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="Theme Workbench Customize Colors Typography Shell"
              onSelect={() => runAndClose(onToggleWorkbench)}
            >
              <SlidersHorizontal className="size-4 shrink-0" />
              <span>Toggle Theme Workbench</span>
              <CommandShortcut>⌘.</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="Customize Sidebar Navigation Order Icons Visibility"
              onSelect={() => runAndClose(onCustomizeNavigation)}
            >
              <LayoutList className="size-4 shrink-0" />
              <span>Customize Sidebar Navigation</span>
            </CommandItem>
            <CommandItem
              value="Toggle Sidebar Collapse Expand Rail"
              onSelect={() => runAndClose(onToggleSidebar)}
            >
              <PanelLeft className="size-4 shrink-0" />
              <span>{sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}</span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem
              value="Toggle Sidebar Nav Tabs"
              onSelect={() => runAndClose(onToggleSidebarTabs)}
            >
              <SlidersHorizontal className="size-4 shrink-0" />
              <span>{sidebarTabs ? "Hide Sidebar Nav Tabs" : "Show Sidebar Nav Tabs"}</span>
            </CommandItem>
            <CommandItem
              value="Toggle Sidebar Search Global Command"
              onSelect={() => runAndClose(onToggleSidebarSearch)}
            >
              <Search className="size-4 shrink-0" />
              <span>{sidebarSearch ? "Switch to Global Command Search" : "Show Search in Sidebar"}</span>
            </CommandItem>
          </CommandGroup>

          {groupedItems.map(({ entry, rows }) => {
            const Icon = entry.icon
            return (
              <div key={entry.id}>
                <CommandSeparator />
                <CommandGroup heading={entry.title}>
                  {rows.map((row) => (
                    <CommandItem
                      key={`${row.groupId}/${row.item.name}`}
                      value={`${row.item.title} ${row.item.name} ${row.subgroupPath} ${row.item.description}`}
                      onSelect={() => runAndClose(() => onNavigate(`#/${row.groupId}/${row.item.name}`))}
                    >
                      <Icon className="text-muted-foreground size-4 shrink-0" />
                      <span className="min-w-0 flex-1 truncate">{row.item.title}</span>
                      {row.subgroupPath !== row.groupTitle ? (
                        <span className="text-muted-foreground hidden max-w-44 truncate text-[11px] sm:inline">
                          {row.subgroupPath.replace(`${row.groupTitle} · `, "")}
                        </span>
                      ) : null}
                      {row.shortcut ? <CommandShortcut>{row.shortcut}</CommandShortcut> : null}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </div>
            )
          })}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
