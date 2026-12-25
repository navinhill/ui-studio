import { useEffect, useRef, useState } from "react"
import { Moon, Palette, Sun } from "lucide-react"

import { auditMode, auditSummary, CONTROL_RANGES, THEME_PRESET_GROUPS, THEME_PRESETS, THEME_STYLES, type Mode, type ThemeParams } from "@navin_hill/ui-studio-theme"

import { EdgeResize } from "../components/EdgeResize"
import { SelectField } from "./controls"
import type { EffectiveStudioGroup, NavPreferences } from "./nav-preferences"
import { PrefsTab } from "./PrefsTab"
import { ShellTab } from "./ShellTab"
import { ThemePicker } from "./ThemePicker"
import { ThemeTab, type UpdateTheme } from "./ThemeTab"
import { TypeTab } from "./TypeTab"

export type WorkbenchPlacement = "left" | "right"
export type WorkbenchTabId = "theme" | "type" | "shell" | "prefs"
export interface WorkbenchFocusTarget {
  tab: WorkbenchTabId
  section?: string
  nonce: number
}
type TabId = WorkbenchTabId
const tabs = [
  { id: "theme", label: "Theme" }, { id: "type", label: "Type" },
  { id: "shell", label: "Shell" }, { id: "prefs", label: "Prefs" },
] as const

interface WorkbenchProps {
  theme: ThemeParams
  savedTheme: ThemeParams
  activeName: string
  activeSourcePresetId: string
  mode: Mode
  syncModes: boolean
  placement: WorkbenchPlacement
  dirty: boolean
  focusTarget?: WorkbenchFocusTarget | null
  navGroups: EffectiveStudioGroup[]
  navPrefs: NavPreferences
  onUpdateNavPrefs: (updater: (current: NavPreferences) => NavPreferences) => void
  onResetNavPrefs: () => void
  updateTheme: UpdateTheme
  onSave: (name: string) => void
  onRevert: () => void
  onPreset: (id: string) => void
  onPreviewPreset: (id: string) => void
  onRestoreTheme: (theme: ThemeParams) => void
  onStyle: (id: string) => void
  onSyncModes: (sync: boolean) => void
  onToggleMode: () => void
  onClose: () => void
}

const themeGroups = [
  { options: [{ value: "", label: "Custom" }, { value: "default", label: "Default" }] },
  ...THEME_PRESET_GROUPS.map((group) => ({
    label: group,
    options: THEME_PRESETS.filter((preset) => preset.badge === group).map((preset) => ({ value: preset.id, label: preset.title })),
  })),
]

let persistedActiveTab: TabId = "theme"
let persistedOpenSections: Record<TabId, string[]> = { theme: [], type: [], shell: [], prefs: [] }

export function Workbench({
  theme,
  savedTheme,
  activeName,
  activeSourcePresetId,
  mode,
  syncModes,
  placement,
  dirty,
  focusTarget,
  navGroups,
  navPrefs,
  onUpdateNavPrefs,
  onResetNavPrefs,
  updateTheme,
  onSave,
  onRevert,
  onPreset,
  onPreviewPreset,
  onRestoreTheme,
  onStyle,
  onSyncModes,
  onToggleMode,
  onClose,
}: WorkbenchProps) {
  const [activeTab, setActiveTabState] = useState<TabId>(() => persistedActiveTab)
  const [name, setName] = useState(activeName)
  const [openSections, setOpenSectionsState] = useState<Record<TabId, string[]>>(() => persistedOpenSections)
  const snapshot = useRef<ThemeParams | null>(null)
  const accessibility = auditSummary(auditMode(theme, mode))
  useEffect(() => setName(activeName), [activeName])
  useEffect(() => {
    if (!focusTarget) return
    persistedActiveTab = focusTarget.tab
    setActiveTabState(focusTarget.tab)
    if (focusTarget.section) {
      const targetTab = focusTarget.tab
      const targetSection = focusTarget.section
      setOpenSectionsState((current) => {
        if (current[targetTab].includes(targetSection)) return current
        const next = { ...current, [targetTab]: [...current[targetTab], targetSection] }
        persistedOpenSections = next
        return next
      })
    }
  }, [focusTarget])
  const setActiveTab = (next: TabId) => {
    persistedActiveTab = next
    setActiveTabState(next)
  }
  const toggleSection = (tab: TabId, id: string) => setOpenSectionsState((current) => {
    const next = {
      ...current,
      [tab]: current[tab].includes(id) ? current[tab].filter((item) => item !== id) : [...current[tab], id],
    }
    persistedOpenSections = next
    return next
  })
  const presetValue = theme.library.preset ?? ""
  const themeLabel = presetValue === "" ? "Custom" : presetValue === "default" ? "Default" : THEME_PRESETS.find((preset) => preset.id === presetValue)?.title ?? "Custom"

  return (
    <aside className="studio-workbench" data-workbench="" data-placement={placement} aria-label="Theme workbench">
      {theme.shell.overlayMode === "sheet" && theme.shell.sheetLayout === "overlay" && theme.shell.resizing.panel ? (
        <EdgeResize
          axis="vertical"
          edge="left"
          label="Resize workbench"
          value={theme.shell.utilityWidth}
          min={CONTROL_RANGES.shell.utilityWidth.min}
          max={CONTROL_RANGES.shell.utilityWidth.max}
          onChange={(utilityWidth) => updateTheme((current) => ({ ...current, shell: { ...current.shell, utilityWidth } }))}
        />
      ) : null}
      <header className="studio-workbench-header">
        <span className="truncate text-[13px] font-medium tracking-normal">Workbench</span>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleMode}
            aria-pressed={mode === "dark"}
            aria-label={mode === "dark" ? "Use light mode" : "Use dark mode"}
            title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="studio-icon-button"
          >
            {mode === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close workbench"
            aria-pressed={true}
            data-active="true"
            title="Close workbench"
            className="studio-icon-button"
          >
            <Palette className="size-4" />
          </button>
        </div>
      </header>
      <div className="studio-workbench-body">
        <div className="grid grid-cols-[7fr_3fr] gap-2">
          <ThemePicker
            label="Themes"
            value={presetValue}
            currentLabel={themeLabel}
            groups={themeGroups}
            onOpen={() => { snapshot.current = theme }}
            onPreview={(id) => { if (id) onPreviewPreset(id) }}
            onCommit={(id) => {
              // "Custom" keeps the palette that was showing when the picker opened, only clearing provenance.
              if (id === "" && snapshot.current) onRestoreTheme(snapshot.current)
              onPreset(id)
              snapshot.current = null
            }}
            onCancel={() => { if (snapshot.current) onRestoreTheme(snapshot.current); snapshot.current = null }}
          />
          <SelectField
            label="Styles"
            value={theme.library.style ?? ""}
            options={[{ value: "", label: "Custom" }, ...THEME_STYLES.map((style) => ({ value: style.id, label: style.title }))]}
            onValueChange={(id) => onStyle(id)}
          />
        </div>
        <nav aria-label="Theme workbench sections" className="grid grid-cols-4 gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              data-active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="workbench-label min-h-9 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] px-1 text-xs font-medium transition-colors hover:bg-[var(--ui-control-hover-bg)] data-[active=true]:border-primary data-[active=true]:bg-[var(--ui-control-active-bg)] data-[active=true]:text-primary"
            >
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="grid gap-3">
          {activeTab === "theme" ? <ThemeTab theme={theme} savedTheme={savedTheme} mode={mode} syncModes={syncModes} updateTheme={updateTheme} openSections={openSections.theme} toggleSection={(id) => toggleSection("theme", id)} /> : null}
          {activeTab === "type" ? <TypeTab theme={theme} savedTheme={savedTheme} mode={mode} syncModes={syncModes} updateTheme={updateTheme} openSections={openSections.type} toggleSection={(id) => toggleSection("type", id)} /> : null}
          {activeTab === "shell" ? (
            <ShellTab
              theme={theme}
              savedTheme={savedTheme}
              mode={mode}
              syncModes={syncModes}
              updateTheme={updateTheme}
              navGroups={navGroups}
              navPrefs={navPrefs}
              onUpdateNavPrefs={onUpdateNavPrefs}
              onResetNavPrefs={onResetNavPrefs}
              openSections={openSections.shell}
              toggleSection={(id) => toggleSection("shell", id)}
            />
          ) : null}
          {activeTab === "prefs" ? (
            <PrefsTab
              theme={theme} mode={mode} dirty={dirty} syncModes={syncModes} accessibility={accessibility}
              name={name} activeSourcePresetId={activeSourcePresetId} onNameChange={setName}
              onSave={onSave} onRevert={onRevert} onSyncModes={onSyncModes}
              openSections={openSections.prefs} toggleSection={(id) => toggleSection("prefs", id)}
            />
          ) : null}
        </div>
      </div>
    </aside>
  )
}
