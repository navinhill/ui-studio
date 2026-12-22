import type { Mode, ThemeParams } from "@navin_hill/ui-studio-theme"

import { Section, SwitchField, WorkbenchButton } from "./controls"
import { ExportTab } from "./ExportTab"

interface PrefsTabProps {
  theme: ThemeParams
  mode: Mode
  dirty: boolean
  syncModes: boolean
  accessibility: { passed: number; total: number }
  name: string
  onNameChange: (name: string) => void
  onSave: (name: string) => void
  onRevert: () => void
  onSyncModes: (sync: boolean) => void
  openSections: string[]
  toggleSection: (id: string) => void
}

/** One home for workspace naming, saving, reverting, mode sync and exports. */
export function PrefsTab({ theme, mode, dirty, syncModes, accessibility, name, onNameChange, onSave, onRevert, onSyncModes, openSections, toggleSection }: PrefsTabProps) {
  return (
    <>
      <div className="text-xs text-muted-foreground" aria-live="polite">{dirty ? "Unsaved changes" : "Saved"} · {mode} mode · A11y {accessibility.passed}/{accessibility.total}</div>
      <label className="grid gap-2">
        <span className="workbench-label">Theme Name</span>
        <input
          aria-label="Theme Name"
          value={name}
          onChange={(event) => onNameChange(event.currentTarget.value)}
          onKeyDown={(event) => { if (event.key === "Enter" && name.trim()) onSave(name) }}
          className="min-h-9 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] px-3 py-2 text-sm"
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <WorkbenchButton variant="primary" onClick={() => onSave(name)} disabled={!name.trim()} className="workbench-label">Save</WorkbenchButton>
        <WorkbenchButton onClick={onRevert} className="workbench-label">Revert</WorkbenchButton>
      </div>
      <SwitchField label="Sync light & dark" checked={syncModes} onChange={onSyncModes} />

      <ExportTab theme={theme} mode={mode} openSections={openSections} toggleSection={toggleSection} />
    </>
  )
}
