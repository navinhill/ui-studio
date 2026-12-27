import {
  Banknote,
  Blend,
  Blocks,
  BookOpen,
  Bot,
  Boxes,
  Calendar,
  ChartBar,
  ChartColumn,
  ChartPie,
  CheckSquare,
  CircleDot,
  ClipboardList,
  Code2,
  Compass,
  Component as ComponentIcon,
  Container,
  Cpu,
  Folder,
  FolderOpen,
  Gauge,
  HeartPulse,
  Kanban,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  ListTodo,
  Lock,
  Mail,
  MessageSquare,
  Package,
  Palette,
  PanelTop,
  ReceiptText,
  Server,
  Settings,
  Shapes,
  ShoppingBag,
  Sparkles,
  Star,
  Table2,
  Terminal,
  TrendingUp,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react"

import type { StudioGroup } from "../showcase/modules"

/**
 * Cohesive per-user navigation preferences matching @navin_hill/ui-studio-shell's
 * registry + overrides model (groupOrder, order, hidden, overrides, groupLabels).
 */
export interface NavOverride {
  title?: string
  icon?: string
}

export interface NavPreferences {
  order: string[]
  groupOrder: string[]
  hidden: string[]
  overrides: Record<string, NavOverride>
  groupLabels: Record<string, string>
}

export const DEFAULT_NAV_PREFERENCES: NavPreferences = {
  order: [],
  groupOrder: [],
  hidden: [],
  overrides: {},
  groupLabels: {},
}

export const NAV_PREFS_STORAGE_KEY = "ui-studio-nav-preferences"

export function readNavPreferences(): NavPreferences {
  if (typeof window === "undefined") return DEFAULT_NAV_PREFERENCES
  try {
    const raw = window.localStorage.getItem(NAV_PREFS_STORAGE_KEY)
    if (!raw) return DEFAULT_NAV_PREFERENCES
    const parsed = JSON.parse(raw) as Partial<NavPreferences>
    return {
      order: Array.isArray(parsed.order) ? parsed.order : [],
      groupOrder: Array.isArray(parsed.groupOrder) ? parsed.groupOrder : [],
      hidden: Array.isArray(parsed.hidden) ? parsed.hidden : [],
      overrides: parsed.overrides && typeof parsed.overrides === "object" ? parsed.overrides : {},
      groupLabels: parsed.groupLabels && typeof parsed.groupLabels === "object" ? parsed.groupLabels : {},
    }
  } catch {
    return DEFAULT_NAV_PREFERENCES
  }
}

export function writeNavPreferences(prefs: NavPreferences): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(NAV_PREFS_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // ignore storage failures
  }
}

export const NAV_ICONS: Record<string, LucideIcon> = {
  "layout-grid": LayoutGrid,
  boxes: Boxes,
  "panel-top": PanelTop,
  "layout-template": LayoutTemplate,
  component: ComponentIcon,
  "clipboard-list": ClipboardList,
  sparkles: Sparkles,
  blend: Blend,
  shapes: Shapes,
  "chart-column": ChartColumn,
  "table-2": Table2,
  bot: Bot,
  banknote: Banknote,
  blocks: Blocks,
  "book-open": BookOpen,
  calendar: Calendar,
  "chart-bar": ChartBar,
  "chart-pie": ChartPie,
  "check-square": CheckSquare,
  "circle-dot": CircleDot,
  "code-2": Code2,
  compass: Compass,
  container: Container,
  cpu: Cpu,
  folder: Folder,
  "folder-open": FolderOpen,
  gauge: Gauge,
  "heart-pulse": HeartPulse,
  kanban: Kanban,
  layers: Layers,
  "list-todo": ListTodo,
  lock: Lock,
  mail: Mail,
  "message-square": MessageSquare,
  package: Package,
  palette: Palette,
  "receipt-text": ReceiptText,
  server: Server,
  settings: Settings,
  "shopping-bag": ShoppingBag,
  star: Star,
  terminal: Terminal,
  "trending-up": TrendingUp,
  "user-round": UserRound,
  users: Users,
}

export const NAV_ICON_NAMES = Object.keys(NAV_ICONS)

export const DEFAULT_GROUP_ICON_KEYS: Record<string, string> = {
  builders: "terminal",
  blocks: "boxes",
  shells: "panel-top",
  apps: "layout-template",
  components: "component",
  forms: "clipboard-list",
  motion: "sparkles",
  backgrounds: "blend",
  icons: "shapes",
  ascii: "code-2",
  charts: "chart-column",
  tables: "table-2",
  ai: "bot",
}

export interface SidebarTabDef {
  key: string
  label: string
  icon: LucideIcon
  groupIds: string[]
}

export const SIDEBAR_TABS: SidebarTabDef[] = [
  {
    key: "build",
    label: "Build",
    icon: LayoutGrid,
    groupIds: ["builders", "blocks", "shells", "apps"],
  },
  {
    key: "ui",
    label: "UI",
    icon: ComponentIcon,
    groupIds: ["components", "forms", "motion", "backgrounds", "icons", "ascii"],
  },
  {
    key: "data",
    label: "Data",
    icon: ChartColumn,
    groupIds: ["charts", "tables", "ai"],
  },
]

export function formatIconLabel(key: string): string {
  return key
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

export function resolveNavIcon(name: string | undefined): LucideIcon | undefined {
  if (!name) return undefined
  return NAV_ICONS[name]
}

export interface EffectiveStudioGroup {
  group: StudioGroup
  id: string
  title: string
  defaultTitle: string
  icon: LucideIcon
  iconKey: string | undefined
  defaultIconKey: string
  hidden: boolean
  tabKey: string
}

function rankIndex(list: string[], value: string): number {
  const index = list.indexOf(value)
  return index === -1 ? Number.MAX_SAFE_INTEGER : index
}

export function mergeStudioGroups(
  groups: StudioGroup[],
  prefs: NavPreferences,
): { all: EffectiveStudioGroup[]; visible: EffectiveStudioGroup[] } {
  const all: EffectiveStudioGroup[] = groups.map((group) => {
    const override = prefs.overrides[group.id]
    const defaultIconKey = DEFAULT_GROUP_ICON_KEYS[group.id] ?? "layout-template"
    const iconKey = override?.icon
    const icon = resolveNavIcon(iconKey) ?? resolveNavIcon(defaultIconKey) ?? LayoutTemplate
    const customTitle = override?.title?.trim() || prefs.groupLabels[group.id]?.trim()
    const tabKey =
      SIDEBAR_TABS.find((tab) => tab.groupIds.includes(group.id))?.key ?? SIDEBAR_TABS[0]!.key
    return {
      group,
      id: group.id,
      title: customTitle || group.title,
      defaultTitle: group.title,
      icon,
      iconKey,
      defaultIconKey,
      hidden: prefs.hidden.includes(group.id),
      tabKey,
    }
  })

  all.sort((a, b) => rankIndex(prefs.groupOrder, a.id) - rankIndex(prefs.groupOrder, b.id))

  return {
    all,
    visible: all.filter((entry) => !entry.hidden),
  }
}
