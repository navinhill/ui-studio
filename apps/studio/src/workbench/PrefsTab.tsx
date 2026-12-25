import { useEffect, useState } from "react"
import { Check, RotateCcw, Save } from "lucide-react"

import { THEME_PRESETS, type Mode, type ThemeParams } from "@navin_hill/ui-studio-theme"

import { Section, SwitchField, WorkbenchButton } from "./controls"
import { ExportTab } from "./ExportTab"

interface PrefsTabProps {
  theme: ThemeParams
  mode: Mode
  dirty: boolean
  syncModes: boolean
  accessibility: { passed: number; total: number }
  name: string
  activeSourcePresetId: string
  onNameChange: (name: string) => void
  onSave: (name: string) => void
  onRevert: () => void
  onSyncModes: (sync: boolean) => void
  openSections: string[]
  toggleSection: (id: string) => void
}

function toSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** One home for workspace naming, saving, reverting, mode sync, dev source persistence, and exports. */
export function PrefsTab({
  theme,
  mode,
  dirty,
  syncModes,
  accessibility,
  name,
  activeSourcePresetId,
  onNameChange,
  onSave,
  onRevert,
  onSyncModes,
  openSections,
  toggleSection,
}: PrefsTabProps) {
  const [devStatus, setDevStatus] = useState<{
    writable: boolean
    overrideIds: string[]
    hasDefaultOverride: boolean
  } | null>(null)
  const [targetId, setTargetId] = useState<string>(() => activeSourcePresetId || "default")
  const [sourceMsg, setSourceMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null)
  const [savingSource, setSavingSource] = useState(false)

  useEffect(() => {
    setTargetId(activeSourcePresetId || "default")
  }, [activeSourcePresetId])

  useEffect(() => {
    if (!import.meta.env.DEV) return
    let alive = true
    fetch("/__studio_api/theme-presets/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!alive || !data?.devWritable) return
        setDevStatus({
          writable: true,
          overrideIds: Array.isArray(data.overrideIds) ? data.overrideIds : [],
          hasDefaultOverride: Boolean(data.hasDefaultOverride),
        })
      })
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [])

  const matchedPreset = THEME_PRESETS.find((p) => p.id === targetId)
  const effectiveId = targetId === "default" ? "default" : (toSlug(targetId) || "custom-theme")
  const hasOverride =
    effectiveId === "default"
      ? Boolean(devStatus?.hasDefaultOverride)
      : Boolean(devStatus?.overrideIds.includes(effectiveId))

  const saveToSource = async () => {
    if (!devStatus?.writable || savingSource) return
    setSavingSource(true)
    setSourceMsg(null)
    try {
      const res = await fetch(`/__studio_api/theme-presets/${encodeURIComponent(effectiveId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          title: matchedPreset?.title ?? (name.trim() || undefined),
          badge: matchedPreset?.badge ?? "navin_hill",
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to save preset to source")
      setDevStatus((cur) =>
        cur
          ? {
              ...cur,
              hasDefaultOverride: effectiveId === "default" ? true : cur.hasDefaultOverride,
              overrideIds: Array.isArray(data.overrideIds) ? data.overrideIds : cur.overrideIds,
            }
          : cur,
      )
      setSourceMsg({ kind: "ok", text: `Saved "${effectiveId}" to packages/theme source.` })
    } catch (err) {
      setSourceMsg({ kind: "err", text: String((err as Error)?.message ?? err) })
    } finally {
      setSavingSource(false)
    }
  }

  const revertSource = async () => {
    if (!devStatus?.writable || savingSource) return
    setSavingSource(true)
    setSourceMsg(null)
    try {
      const res = await fetch(`/__studio_api/theme-presets/${encodeURIComponent(effectiveId)}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to revert source override")
      setDevStatus((cur) =>
        cur
          ? {
              ...cur,
              hasDefaultOverride: effectiveId === "default" ? false : cur.hasDefaultOverride,
              overrideIds: Array.isArray(data.overrideIds) ? data.overrideIds : cur.overrideIds,
            }
          : cur,
      )
      setSourceMsg({ kind: "ok", text: `Reverted "${effectiveId}" to upstream source.` })
    } catch (err) {
      setSourceMsg({ kind: "err", text: String((err as Error)?.message ?? err) })
    } finally {
      setSavingSource(false)
    }
  }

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

      {import.meta.env.DEV && devStatus?.writable ? (
        <Section
          title="Save to Source (Dev)"
          open={openSections.includes("source-persist")}
          onToggle={() => toggleSection("source-persist")}
        >
          <p className="text-muted-foreground text-xs leading-relaxed">
            Persist live light &amp; dark tweaks straight into <code className="font-mono text-[11px]">packages/theme</code> source so every user &amp; build ships your tuned presets.
          </p>
          <label className="grid gap-1.5">
            <span className="workbench-label">Target Preset ID</span>
            <input
              aria-label="Target Source Preset ID"
              value={targetId}
              onChange={(event) => setTargetId(event.currentTarget.value)}
              placeholder="default or preset-slug"
              className="min-h-9 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] px-3 py-1.5 font-mono text-xs"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <WorkbenchButton
              variant="primary"
              disabled={savingSource || !effectiveId}
              onClick={() => void saveToSource()}
              className="flex-1"
              data-dev-save-source=""
            >
              <Save className="size-3.5" />
              <span>{savingSource ? "Writing..." : matchedPreset ? `Update ${matchedPreset.title}` : effectiveId === "default" ? "Update Default" : `Save "${effectiveId}"`}</span>
            </WorkbenchButton>
            {hasOverride ? (
              <WorkbenchButton
                disabled={savingSource}
                onClick={() => void revertSource()}
                aria-label="Revert source override"
                title="Revert source override"
              >
                <RotateCcw className="size-3.5" />
              </WorkbenchButton>
            ) : null}
          </div>
          {sourceMsg ? (
            <div
              role="status"
              className={
                "flex items-center gap-1.5 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-[11px] " +
                (sourceMsg.kind === "ok"
                  ? "bg-chart-2/15 text-foreground"
                  : "bg-destructive/15 text-destructive")
              }
            >
              {sourceMsg.kind === "ok" ? <Check className="size-3.5 shrink-0 text-primary" /> : null}
              <span>{sourceMsg.text}</span>
            </div>
          ) : null}
        </Section>
      ) : null}

      <ExportTab theme={theme} mode={mode} openSections={openSections} toggleSection={toggleSection} />
    </>
  )
}
