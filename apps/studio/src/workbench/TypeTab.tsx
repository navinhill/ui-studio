import { useState } from "react"

import {
  CONTROL_RANGES, describeFontSize, describeFontWeight, FONT_ROLES, fontOptionsForRole,
  resolveFontSizes, resolveFontWeights, type FontProfile, type FontRole, type ThemeParams,
} from "@navin_hill/ui-studio-theme"

import { MappedRangeField, RangeField, Section, SelectField, SwitchField, WorkbenchButton } from "./controls"
import type { UpdateTheme } from "./ThemeTab"

const roleLabels: Record<FontRole, string> = { ui: "UI Text", display: "Display", label: "Labels", mono: "Data Text" }
interface TypeTabProps {
  theme: ThemeParams
  savedTheme: ThemeParams
  updateTheme: UpdateTheme
  openSections: string[]
  toggleSection: (id: string) => void
}

export function TypeTab({ theme, savedTheme, updateTheme, openSections, toggleSection }: TypeTabProps) {
  const [role, setRole] = useState<FontRole>("ui")
  const selectedProfile = theme.typography.profiles[role]
  const sizes = resolveFontSizes(theme.typography.size)
  const weights = resolveFontWeights(theme.typography.weight)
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
      <Section title="Role Profiles" open={openSections.includes("roles")} onToggle={() => toggleSection("roles")} onReset={() => updateTheme((current) => ({
        ...current,
        typography: {
          ...current.typography,
          [role]: savedTheme.typography[role],
          autoPairing: savedTheme.typography.autoPairing,
          profiles: { ...current.typography.profiles, [role]: { ...savedTheme.typography.profiles[role] } },
        },
      }))}>
        <div className="grid grid-cols-2 gap-2">
          {FONT_ROLES.map((fontRole) => <WorkbenchButton key={fontRole} data-active={role === fontRole} onClick={() => setRole(fontRole)}>{roleLabels[fontRole]}</WorkbenchButton>)}
        </div>
        <SwitchField
          label="Auto font pairing"
          checked={theme.typography.autoPairing !== false}
          onChange={(autoPairing) => updateTheme((current) => ({ ...current, typography: { ...current.typography, autoPairing } }))}
        />
        <SelectField
          label={roleLabels[role] + " Family"}
          value={theme.typography[role]}
          options={fontOptionsForRole(role).map((option) => ({ value: option.id, label: option.label }))}
          onValueChange={(family) => {
            updateTheme((current) => ({ ...current, typography: { ...current.typography, [role]: family } }))
          }}
        />
        {profileFields.map(([field, label]) => (
          <MappedRangeField key={field} label={label} value={selectedProfile[field]} spec={CONTROL_RANGES.typography[field]} onChange={(value) => updateProfile(field, value)} />
        ))}
      </Section>

      <Section title="Global Scale" open={openSections.includes("globals")} onToggle={() => toggleSection("globals")} onReset={() => updateTheme((current) => ({
        ...current, typography: { ...current.typography, size: savedTheme.typography.size, weight: savedTheme.typography.weight },
      }))}>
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
    </>
  )
}
