import { createContext, useContext, type ReactNode } from "react"

export type ShellHeaderMode = "full" | "minimal" | "hidden"
export type ShellNavMode = "full" | "compact" | "hidden"
export type ShellSurfaceMode = "flat" | "elevated"
export type ShellDensityMode = "comfortable" | "compact"

export interface ShellConfig {
  header: ShellHeaderMode
  nav: ShellNavMode
  surface: ShellSurfaceMode
  density: ShellDensityMode
  /** Per-section visibility, keyed by the shell's section ids. */
  sections: Record<string, boolean>
}

export interface ShellSectionDef {
  id: string
  label: string
}

export interface ShellDefinition {
  hasHeader: boolean
  hasNav: boolean
  navDefault?: "full" | "compact"
  sections: ShellSectionDef[]
}

/**
 * Every curated showcase shell declares its dialable parts here. The shell
 * configurator on the shell page renders these options and the shell reads the
 * live values through ShellConfigContext, so each shell can be dialed in place.
 */
export const SHELL_DEFINITIONS: Record<string, ShellDefinition> = {
  installer: { hasHeader: false, hasNav: false, sections: [] },
  "mission-control": { hasHeader: false, hasNav: false, sections: [] },
  "mail-app": { hasHeader: false, hasNav: false, sections: [] },
  "messages-app": { hasHeader: false, hasNav: false, sections: [] },
  "ide-workbench-app": { hasHeader: false, hasNav: false, sections: [] },
  "kanban-tasks-app": { hasHeader: false, hasNav: false, sections: [] },
  "invoice-builder-app": { hasHeader: false, hasNav: false, sections: [] },
  "analytics-crm-app": { hasHeader: false, hasNav: false, sections: [] },
  "finance-ops-app": { hasHeader: false, hasNav: false, sections: [] },
  "workflow-graph-studio-app": { hasHeader: false, hasNav: false, sections: [] },
  eucordia: {
    hasHeader: false,
    hasNav: false,
    sections: [
      { id: "calendar", label: "Event calendar" },
      { id: "details", label: "Selected day" },
      { id: "checklist", label: "Checklist" },
      { id: "guests", label: "Guest list" },
    ],
  },
  "planning-dashboard": {
    hasHeader: true,
    hasNav: false,
    sections: [
      { id: "hero", label: "Hero banner" },
      { id: "stats", label: "Stat cards" },
      { id: "budget", label: "Budget by category" },
      { id: "upcoming", label: "Upcoming schedule" },
      { id: "tasks", label: "Next up tasks" },
    ],
  },
  "sidebar-workspace": {
    hasHeader: true,
    hasNav: true,
    navDefault: "full",
    sections: [
      { id: "stats", label: "Summary cards" },
      { id: "guests", label: "Guest table" },
    ],
  },
  "collapsed-sidebar": {
    hasHeader: true,
    hasNav: true,
    navDefault: "compact",
    sections: [
      { id: "tables", label: "Table cards" },
      { id: "unseated", label: "Unseated guests" },
    ],
  },
  "rsvp-tracker": {
    hasHeader: true,
    hasNav: false,
    sections: [
      { id: "stats", label: "Totals" },
      { id: "filters", label: "Filter chips" },
      { id: "list", label: "Household list" },
    ],
  },
  "seating-chart": {
    hasHeader: true,
    hasNav: true,
    navDefault: "compact",
    sections: [
      { id: "floor", label: "Floor plan" },
      { id: "table-detail", label: "Selected table" },
      { id: "unseated", label: "Unseated guests" },
    ],
  },
  "budget-ledger": {
    hasHeader: true,
    hasNav: false,
    sections: [
      { id: "summary", label: "Paid to date" },
      { id: "categories", label: "Category ledger" },
      { id: "detail", label: "Selected category" },
      { id: "upcoming", label: "Upcoming payments" },
    ],
  },
  "vendor-crm": {
    hasHeader: true,
    hasNav: false,
    sections: [
      { id: "team", label: "Vendor list" },
      { id: "overview", label: "Contract & activity" },
      { id: "checklist", label: "Booking checklist" },
    ],
  },
  "day-timeline": {
    hasHeader: true,
    hasNav: false,
    sections: [
      { id: "timeline", label: "Run of show" },
      { id: "upnext", label: "Up next" },
      { id: "contacts", label: "Key contacts" },
    ],
  },
  moodboard: {
    hasHeader: true,
    hasNav: false,
    sections: [
      { id: "palette", label: "Palette & typography" },
      { id: "pins", label: "Mood pins" },
    ],
  },
  "photo-gallery": {
    hasHeader: true,
    hasNav: false,
    sections: [
      { id: "filters", label: "Category chips" },
      { id: "grid", label: "Shot grid" },
      { id: "detail", label: "Selected shot" },
    ],
  },
  "ceremony-playlist": {
    hasHeader: true,
    hasNav: false,
    sections: [
      { id: "player", label: "Now playing" },
      { id: "queue", label: "Queue" },
    ],
  },
  "invitation-studio": {
    hasHeader: true,
    hasNav: false,
    sections: [
      { id: "controls", label: "Font & paper controls" },
      { id: "preview", label: "Invitation preview" },
    ],
  },
  "guest-portal-login": {
    hasHeader: false,
    hasNav: false,
    sections: [
      { id: "welcome", label: "Welcome panel" },
      { id: "form", label: "Sign-in form" },
    ],
  },
  "gift-registry": {
    hasHeader: true,
    hasNav: false,
    sections: [
      { id: "filters", label: "Category chips" },
      { id: "gifts", label: "Gift cards" },
      { id: "summary", label: "Registry summary" },
    ],
  },
}

export const SHELL_CONFIG_KEY = "ui-studio-shell-config-v1"

export function defaultShellConfig(name: string): ShellConfig {
  const def = SHELL_DEFINITIONS[name]
  return {
    header: "full",
    nav: def?.hasNav ? def.navDefault ?? "full" : "full",
    surface: "flat",
    density: "comfortable",
    sections: Object.fromEntries((def?.sections ?? []).map((section) => [section.id, true])),
  }
}

function pick<T extends string>(options: readonly T[], value: unknown, fallback: T): T {
  return typeof value === "string" && (options as readonly string[]).includes(value) ? (value as T) : fallback
}

export function normalizeShellConfig(name: string, input: Partial<ShellConfig> | undefined): ShellConfig {
  const fallback = defaultShellConfig(name)
  const sections = { ...fallback.sections }
  for (const key of Object.keys(sections)) {
    if (input?.sections && key in input.sections) sections[key] = input.sections[key] !== false
  }
  return {
    header: pick(["full", "minimal", "hidden"] as const, input?.header, fallback.header),
    nav: pick(["full", "compact", "hidden"] as const, input?.nav, fallback.nav),
    surface: pick(["flat", "elevated"] as const, input?.surface, fallback.surface),
    density: pick(["comfortable", "compact"] as const, input?.density, fallback.density),
    sections,
  }
}

export function loadAllShellConfigs(): Record<string, ShellConfig> {
  try {
    const raw = JSON.parse(localStorage.getItem(SHELL_CONFIG_KEY) ?? "{}") as Record<string, Partial<ShellConfig>>
    const result: Record<string, ShellConfig> = {}
    for (const name of Object.keys(SHELL_DEFINITIONS)) result[name] = normalizeShellConfig(name, raw?.[name])
    return result
  } catch {
    return Object.fromEntries(Object.keys(SHELL_DEFINITIONS).map((name) => [name, defaultShellConfig(name)]))
  }
}

export function persistShellConfigs(configs: Record<string, ShellConfig>) {
  try { localStorage.setItem(SHELL_CONFIG_KEY, JSON.stringify(configs)) } catch { /* storage unavailable */ }
}

export const ShellConfigContext = createContext<ShellConfig | null>(null)

export function ShellConfigProvider({ config, children }: { config: ShellConfig; children: ReactNode }) {
  return <ShellConfigContext.Provider value={config}>{children}</ShellConfigContext.Provider>
}

export function useShellConfig(name?: string): ShellConfig {
  const config = useContext(ShellConfigContext)
  return config ?? defaultShellConfig(name ?? "")
}
