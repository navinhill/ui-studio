import { useState } from "react"
import { Check, TriangleAlert } from "lucide-react"

import {
  auditMode, auditSummary, autoInkColor, CONTROL_RANGES, describeFontSize, describeFontWeight, fixContrast,
  FONT_ROLES, fontOptionsForRole, resolveFontSizes, resolveFontWeights,
  type FontProfile, type FontRole, type Mode, type ModeColors, type ThemeParams,
} from "@navin_hill/ui-studio-theme"

import { ColorPicker } from "./ColorPicker"
import { MappedRangeField, RangeField, Section, SwitchField, WorkbenchButton } from "./controls"
import { FontPickerField } from "./FontPicker"
import type { UpdateTheme } from "./ThemeTab"

const roleLabels: Record<FontRole, string> = { ui: "UI Text", display: "Display", label: "Labels", mono: "Data Text" }
interface TypeTabProps {
  theme: ThemeParams
  savedTheme: ThemeParams
  mode: Mode
  syncModes: boolean
  updateTheme: UpdateTheme
  openSections: string[]
  toggleSection: (id: string) => void
}

export function TypeTab({ theme, savedTheme, mode, syncModes, updateTheme, openSections, toggleSection }: TypeTabProps) {
  const [role, setRole] = useState<FontRole>("ui")
  const colors = theme.colors[mode]
  const selectedProfile = theme.typography.profiles[role]
  const sizes = resolveFontSizes(theme.typography.size)
  const weights = resolveFontWeights(theme.typography.weight)
  const accessibility = auditMode(theme, mode)
  const accessibilitySummary = auditSummary(accessibility)
  const updateColors = (updater: (colors: ModeColors, colorsMode: Mode) => ModeColors) => updateTheme((current) => {
    if (!syncModes) return { ...current, colors: { ...current.colors, [mode]: updater(current.colors[mode], mode) } }
    return { ...current, colors: { light: updater(current.colors.light, "light"), dark: updater(current.colors.dark, "dark") } }
  })
  const resetColors = (updater: (colors: ModeColors, saved: ModeColors, colorsMode: Mode) => ModeColors) => updateTheme((current) => {
    if (!syncModes) return { ...current, colors: { ...current.colors, [mode]: updater(current.colors[mode], savedTheme.colors[mode], mode) } }
    return { ...current, colors: { light: updater(current.colors.light, savedTheme.colors.light, "light"), dark: updater(current.colors.dark, savedTheme.colors.dark, "dark") } }
  }, { skipAutoEffects: true })
  const updateProfile = (field: keyof FontProfile, value: number) => updateTheme((current) => ({
    ...current,
    typography: {
      ...current.typography,
      profiles: { ...current.typography.profiles, [role]: { ...current.typography.profiles[role], [field]: value } },
    },
  }))
  const profileFields = [
    ["sizeAdjust", "Size Adjust"], ["weightAdjust", "Weight Adjust"],
    ["trackingAdjust", "Tracking Adjust"], ["leadingAdjust", "Leading Adjust"],
  ] as const

  return (
    <>
      <Section
        title="Role Profiles"
        open={openSections.includes("roles")}
        onToggle={() => toggleSection("roles")}
        actionLabel={`Reset ${roleLabels[role]}`}
        onReset={() => updateTheme((current) => ({
          ...current,
          typography: {
            ...current.typography,
            [role]: savedTheme.typography[role],
            profiles: { ...current.typography.profiles, [role]: { ...savedTheme.typography.profiles[role] } },
          },
        }), { skipAutoEffects: true })}
      >
        <div className="grid grid-cols-2 gap-2">
          {FONT_ROLES.map((fontRole) => <WorkbenchButton key={fontRole} data-active={role === fontRole} onClick={() => setRole(fontRole)}>{roleLabels[fontRole]}</WorkbenchButton>)}
        </div>
        <SwitchField
          label="Auto font pairing"
          checked={theme.typography.autoPairing !== false}
          onChange={(autoPairing) => updateTheme((current) => ({ ...current, typography: { ...current.typography, autoPairing } }))}
        />
        <FontPickerField
          label={roleLabels[role] + " Family"}
          value={theme.typography[role]}
          options={fontOptionsForRole(role)}
          onValueChange={(family) => {
            updateTheme((current) => ({ ...current, typography: { ...current.typography, [role]: family } }))
          }}
        />
        {profileFields.map(([field, label]) => (
          <MappedRangeField key={field} label={label} value={selectedProfile[field]} spec={CONTROL_RANGES.typography[field]} onChange={(value) => updateProfile(field, value)} />
        ))}
      </Section>

      <Section
        title="Global Scale"
        open={openSections.includes("globals")}
        onToggle={() => toggleSection("globals")}
        actionLabel="Reset Scale"
        onReset={() => updateTheme((current) => ({
          ...current, typography: { ...current.typography, size: savedTheme.typography.size, weight: savedTheme.typography.weight },
        }), { skipAutoEffects: true })}
      >
        <RangeField label="Global Size Scale" value={theme.typography.size} min={CONTROL_RANGES.typography.size.min} max={CONTROL_RANGES.typography.size.max} step={CONTROL_RANGES.typography.size.step} onChange={(value) => updateTheme((current) => ({ ...current, typography: { ...current.typography, size: value } }))} formatValue={() => describeFontSize(theme.typography.size)} />
        <RangeField label="Global Weight Profile" value={theme.typography.weight} min={CONTROL_RANGES.typography.weight.min} max={CONTROL_RANGES.typography.weight.max} step={CONTROL_RANGES.typography.weight.step} onChange={(value) => updateTheme((current) => ({ ...current, typography: { ...current.typography, weight: value } }))} formatValue={() => describeFontWeight(theme.typography.weight)} />
        <div className="grid gap-4 rounded-[var(--ui-radius-panel)] border border-border p-4">
          <div className="workbench-label">Typography Preview</div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: `calc(${sizes["2xl"]} * var(--font-display-scale))`, fontWeight: "var(--font-display-weight)", letterSpacing: "var(--font-display-tracking)", lineHeight: "var(--font-display-leading)" }}>
            Operational Summary
          </div>
          <div style={{ fontFamily: "var(--font-sans)", fontSize: `calc(${sizes.base} * var(--font-ui-scale))`, fontWeight: "var(--font-ui-weight)", letterSpacing: "var(--font-ui-tracking)", lineHeight: "var(--font-ui-leading)" }}>
            Body copy follows the UI role. Base size {sizes.base}.
          </div>
          <div className="workbench-label" style={{ fontSize: `calc(${sizes.xs} * var(--font-label-scale))` }}>Label weight {weights.label} · role label</div>
          <code className="font-mono" style={{ fontSize: `calc(${sizes.sm} * var(--font-mono-scale))`, fontWeight: "var(--font-mono-weight)", letterSpacing: "var(--font-mono-tracking)", lineHeight: "var(--font-mono-leading)" }}>
            Data text · medium weight {weights.medium}
          </code>
        </div>
      </Section>

      <Section
        title="Text & Fills"
        open={openSections.includes("text-fills")}
        onToggle={() => toggleSection("text-fills")}
        actionLabel="Reset Text & Fills"
        onReset={() => resetColors((current, saved) => ({
          ...current, ink: { ...saved.ink }, shade: { ...saved.shade }, fills: { ...saved.fills }, inkMuted: saved.inkMuted,
        }))}
      >
        <ColorPicker label="Ink" value={colors.ink} onChange={(tone) => updateColors((current) => ({ ...current, ink: { ...tone } }))} />
        <ColorPicker label="Shade" value={colors.shade} onChange={(tone) => updateColors((current) => ({ ...current, shade: { ...tone } }))} />
        <MappedRangeField label="Muted Fill" value={colors.fills.muted} spec={CONTROL_RANGES.fills.muted} onChange={(value) => updateColors((current) => ({ ...current, fills: { ...current.fills, muted: value } }))} />
        <MappedRangeField label="Hover Fill" value={colors.fills.hover} spec={CONTROL_RANGES.fills.hover} onChange={(value) => updateColors((current) => ({ ...current, fills: { ...current.fills, hover: value } }))} />
        <MappedRangeField label="Muted Text Strength" value={colors.inkMuted} spec={CONTROL_RANGES.fills.inkMuted} onChange={(value) => updateColors((current) => ({ ...current, inkMuted: value }))} />
      </Section>

      <Section title="Accessibility" open={openSections.includes("accessibility")} onToggle={() => toggleSection("accessibility")}>
        <SwitchField
          label="Automatic font color"
          checked={theme.accessibility.autoInk !== false}
          onChange={(autoInk) => updateTheme((current) => {
            const next = { ...current, accessibility: { ...current.accessibility, autoInk } }
            if (!autoInk) return next
            const backdrop = (colors: ModeColors) => [colors.background, colors.surfaces.panel, colors.surfaces.rail, colors.surfaces.surface]
            return {
              ...next,
              colors: {
                light: { ...next.colors.light, ink: autoInkColor(next.colors.light, backdrop(next.colors.light)) },
                dark: { ...next.colors.dark, ink: autoInkColor(next.colors.dark, backdrop(next.colors.dark)) },
              },
            }
          })}
        />

        <div className="flex items-center justify-between gap-3" data-a11y-summary="" data-state={accessibilitySummary.failing.length ? "fail" : "pass"}>
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className={
                "inline-flex size-7 shrink-0 items-center justify-center rounded-[var(--ui-radius-pill)] " +
                (accessibilitySummary.failing.length ? "bg-chart-1/15 text-chart-1" : "bg-chart-2/15 text-chart-2")
              }
            >
              {accessibilitySummary.failing.length ? <TriangleAlert className="size-3.5" /> : <Check className="size-3.5" />}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold" aria-live="polite">
                {accessibilitySummary.failing.length
                  ? `${accessibilitySummary.failing.length} need attention`
                  : `${accessibilitySummary.passed} / ${accessibilitySummary.total} pass`}
              </span>
              <span className="block text-[10px] leading-4 text-foreground/60">WCAG AA · {mode} mode</span>
            </span>
          </div>
          <button
            type="button"
            disabled={accessibilitySummary.failing.length === 0}
            onClick={() => updateTheme((current) => {
              if (!syncModes) return fixContrast(current, mode)
              const lightFixed = fixContrast(current, "light")
              const both = fixContrast({ ...lightFixed, colors: { ...lightFixed.colors, dark: current.colors.dark } }, "dark")
              return { ...both, colors: { light: lightFixed.colors.light, dark: both.colors.dark } }
            })}
            className={
              "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--ui-radius-control)] border px-2.5 text-[11px] font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] disabled:pointer-events-none " +
              (accessibilitySummary.failing.length
                ? "border-transparent bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)] hover:bg-[var(--ui-button-hover-bg)] active:bg-[var(--ui-button-active-bg)]"
                : "border-border bg-[var(--ui-control-bg)] text-foreground/55 opacity-70")
            }
          >
            Fix Contrast
          </button>
        </div>

        <div className="grid gap-0.5 border-t border-border pt-2.5">
          {accessibility.map((item) => (
            <div key={item.id} className="flex min-h-7 items-center justify-between gap-2 text-xs" data-check={item.id} data-pass={item.passes}>
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className={"size-1.5 shrink-0 rounded-[var(--ui-radius-pill)] " + (item.passes ? "bg-chart-2" : "bg-chart-1")}
                />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-[11px] tabular-nums text-foreground/60">{item.ratio.toFixed(2)}</span>
                <span
                  className={
                    "min-w-8 rounded-[var(--ui-radius-pill)] px-1.5 py-0.5 text-center text-[10px] font-medium " +
                    (!item.passes ? "bg-chart-1/15 text-chart-1" : item.grade === "AAA" ? "bg-chart-2/15 text-chart-2" : "bg-primary/12 text-primary")
                  }
                >
                  {item.passes ? item.grade : "Fail"}
                </span>
              </span>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
