import {
  CONTROL_RANGES, NAV_PLACEMENTS, OVERLAY_MODES, SHEET_LAYOUTS, SHELL_REGION_LABELS, SHELL_REGIONS, SHELL_SURFACES,
  SIDERAIL_COLLAPSE_MODES, type Layer, type Mode, type ModeColors, type NavPlacement, type OverlayMode, type RadiusScale,
  type ScrollbarSettings, type SheetLayout, type ShellRegion, type ShellSettings, type ShellSurface, type ShadowSettings, type SiderailCollapse,
  type ThemeParams, type Tone,
} from "@navin_hill/ui-studio-theme"

import { ColorPicker } from "./ColorPicker"
import { MappedRangeField, Section, SegmentedField, SwitchField } from "./controls"
import { NavCustomizationSection } from "./NavCustomizationSection"
import type { EffectiveStudioGroup, NavPreferences } from "./nav-preferences"
import type { UpdateTheme } from "./ThemeTab"

const layoutOptionLabels: Record<string, string> = {
  side: "Side Rail", top: "Top Rail", icons: "Icons", hidden: "Hidden",
  sheet: "Sheet", dialogue: "Dialogue", overlay: "Slide Over", push: "Shift Content",
  seamed: "Seamed", floating: "Floating",
}
const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: layoutOptionLabels[value] ?? value }))
const NAV_OPTIONS = toOptions(NAV_PLACEMENTS)
const COLLAPSE_OPTIONS = toOptions(SIDERAIL_COLLAPSE_MODES)
const OVERLAY_OPTIONS = toOptions(["dialogue", "sheet"] as const)
const SHEET_OPTIONS = toOptions(SHEET_LAYOUTS)
const SURFACE_OPTIONS = toOptions(SHELL_SURFACES)
const RESIZE_FIELDS = [
  ["sidebar", "Sidebar"], ["footer", "Footer"], ["panel", "Panels"],
] as const satisfies readonly (readonly [keyof ShellSettings["resizing"], string])[]

interface ShellTabProps {
  theme: ThemeParams
  savedTheme: ThemeParams
  mode: Mode
  syncModes: boolean
  updateTheme: UpdateTheme
  navGroups: EffectiveStudioGroup[]
  navPrefs: NavPreferences
  onUpdateNavPrefs: (updater: (current: NavPreferences) => NavPreferences) => void
  onResetNavPrefs: () => void
  openSections: string[]
  toggleSection: (id: string) => void
}

const geometryFields = [
  ["sidebarWidth", "Sidebar Width"],
  ["utilityWidth", "Utility Dock Width"],
  ["builderElementsWidth", "Builder Elements Width"],
  ["builderInspectorWidth", "Builder Inspector Width"],
  ["toolbarHeight", "Toolbar Height"],
  ["contentWidth", "Content Measure"],
] as const satisfies readonly (readonly [keyof ShellSettings, string])[]
const shadowFields = [
  ["opacity", "Shadow Opacity"], ["blur", "Shadow Blur"], ["spread", "Shadow Spread"],
  ["offsetX", "Shadow Offset X"], ["offsetY", "Shadow Offset Y"],
] as const satisfies readonly (readonly [keyof ShadowSettings, string])[]

export function ShellTab({
  theme,
  savedTheme,
  mode,
  syncModes,
  updateTheme,
  navGroups,
  navPrefs,
  onUpdateNavPrefs,
  onResetNavPrefs,
  openSections,
  toggleSection,
}: ShellTabProps) {
  const colors = theme.colors[mode]
  const updateColors = (updater: (colors: ModeColors, colorsMode: Mode) => ModeColors) => updateTheme((current) => {
    if (!syncModes) return { ...current, colors: { ...current.colors, [mode]: updater(current.colors[mode], mode) } }
    return { ...current, colors: { light: updater(current.colors.light, "light"), dark: updater(current.colors.dark, "dark") } }
  })
  const resetColors = (updater: (colors: ModeColors, saved: ModeColors, colorsMode: Mode) => ModeColors) => updateTheme((current) => {
    if (!syncModes) return { ...current, colors: { ...current.colors, [mode]: updater(current.colors[mode], savedTheme.colors[mode], mode) } }
    return { ...current, colors: { light: updater(current.colors.light, savedTheme.colors.light, "light"), dark: updater(current.colors.dark, savedTheme.colors.dark, "dark") } }
  })
  const updateGeometry = (field: keyof ShellSettings, value: number) => updateTheme((current) => ({
    ...current, shell: { ...current.shell, [field]: value },
  }))
  const updateDividerTone = (tone: Layer) => updateColors((current) => ({
    ...current, dividers: { ...current.dividers, tone: { ...tone } },
  }))
  const updateDivider = (field: "width" | "strength" | "accentTint" | "edgeGlow", value: number) =>
    updateColors((current) => ({ ...current, dividers: { ...current.dividers, [field]: value } }))
  const updateShadow = (field: keyof ShadowSettings, value: number | Tone) => updateColors((current) => ({
    ...current, shadow: { ...current.shadow, [field]: value },
  }))
  const updateLayout = (
    patch: Partial<Pick<ShellSettings, "navPlacement" | "siderailCollapse" | "overlayMode" | "sheetLayout" | "sidebarTabs" | "sidebarSearch">>,
  ) => updateTheme((current) => ({
    ...current, shell: { ...current.shell, ...patch },
  }))
  const updateResizing = (field: keyof ShellSettings["resizing"], value: boolean) => updateTheme((current) => ({
    ...current, shell: { ...current.shell, resizing: { ...current.shell.resizing, [field]: value } },
  }))
  const updateSurface = (region: ShellRegion, value: ShellSurface) => updateTheme((current) => ({
    ...current, shell: { ...current.shell, surfaces: { ...current.shell.surfaces, [region]: value } },
  }))
  const updateScrollbar = (patch: Partial<ScrollbarSettings>) => updateTheme((current) => ({
    ...current, shell: { ...current.shell, scrollbar: { ...current.shell.scrollbar, ...patch } },
  }))

  return (
    <>
      <Section title="Layout" open={openSections.includes("layout")} onToggle={() => toggleSection("layout")} onReset={() => updateTheme((current) => ({
        ...current,
        shell: {
          ...current.shell,
          navPlacement: savedTheme.shell.navPlacement,
          siderailCollapse: savedTheme.shell.siderailCollapse,
          overlayMode: savedTheme.shell.overlayMode,
          sheetLayout: savedTheme.shell.sheetLayout,
          sidebarTabs: savedTheme.shell.sidebarTabs !== false,
          sidebarSearch: savedTheme.shell.sidebarSearch !== false,
          surfaces: { ...savedTheme.shell.surfaces },
          resizing: { ...savedTheme.shell.resizing },
        },
      }))}>
        <SegmentedField label="Navigation" value={theme.shell.navPlacement} options={NAV_OPTIONS} onChange={(value) => updateLayout({ navPlacement: value as NavPlacement })} />
        <SegmentedField
          label="Collapsed rail"
          value={theme.shell.siderailCollapse}
          options={COLLAPSE_OPTIONS}
          disabled={theme.shell.navPlacement === "top"}
          onChange={(value) => updateLayout({ siderailCollapse: value as SiderailCollapse })}
        />
        <SegmentedField label="Overlay surface" value={theme.shell.overlayMode} options={OVERLAY_OPTIONS} onChange={(value) => updateLayout({ overlayMode: value as OverlayMode })} />
        <SegmentedField label="Sheet layout" value={theme.shell.sheetLayout} options={SHEET_OPTIONS} onChange={(value) => updateLayout({ sheetLayout: value as SheetLayout })} />
        <div className="border-t border-border pt-3">
          <div className="workbench-label mb-3">Sidebar</div>
          <div className="grid grid-cols-1 gap-2">
            <SwitchField
              label="Nav tabs"
              checked={theme.shell.sidebarTabs !== false}
              disabled={theme.shell.navPlacement === "top"}
              onChange={(sidebarTabs) => updateLayout({ sidebarTabs })}
            />
            <SwitchField
              label="Sidebar search"
              checked={theme.shell.sidebarSearch !== false}
              disabled={theme.shell.navPlacement === "top"}
              onChange={(sidebarSearch) => updateLayout({ sidebarSearch })}
            />
          </div>
        </div>
        <div className="border-t border-border pt-3">
          <div className="workbench-label mb-3">Surface Treatment</div>
          <div className="grid gap-3">
            {SHELL_REGIONS.map((region) => (
              <SegmentedField
                key={region}
                label={SHELL_REGION_LABELS[region]}
                value={theme.shell.surfaces[region]}
                options={SURFACE_OPTIONS}
                onChange={(value) => updateSurface(region, value as ShellSurface)}
              />
            ))}
          </div>
        </div>
        <div className="border-t border-border pt-3">
          <div className="workbench-label mb-3">Resizing</div>
          <div className="grid grid-cols-2 gap-2">
            {RESIZE_FIELDS.map(([field, label], index) => (
              <SwitchField
                key={field}
                label={label}
                checked={theme.shell.resizing[field]}
                onChange={(checked) => updateResizing(field, checked)}
                className={RESIZE_FIELDS.length % 2 === 1 && index === RESIZE_FIELDS.length - 1 ? "col-span-2" : undefined}
              />
            ))}
          </div>
        </div>
      </Section>

      <Section title="Navigation" open={openSections.includes("navigation")} onToggle={() => toggleSection("navigation")} onReset={onResetNavPrefs}>
        <NavCustomizationSection
          rows={navGroups}
          prefs={navPrefs}
          sidebarTabs={theme.shell.sidebarTabs !== false}
          onUpdatePrefs={onUpdateNavPrefs}
        />
      </Section>

      <Section title="Geometry" open={openSections.includes("geometry")} onToggle={() => toggleSection("geometry")} onReset={() => updateTheme((current) => ({
        ...current,
        shell: {
          ...current.shell,
          sidebarWidth: savedTheme.shell.sidebarWidth,
          utilityWidth: savedTheme.shell.utilityWidth,
          builderElementsWidth: savedTheme.shell.builderElementsWidth,
          builderInspectorWidth: savedTheme.shell.builderInspectorWidth,
          toolbarHeight: savedTheme.shell.toolbarHeight,
          contentWidth: savedTheme.shell.contentWidth,
        },
      }))}>
        {geometryFields.map(([field, label]) => (
          <MappedRangeField key={field} label={label} value={theme.shell[field]} spec={CONTROL_RANGES.shell[field]} onChange={(value) => updateGeometry(field, value)} />
        ))}
      </Section>

      <Section title="Rendering" open={openSections.includes("rendering")} onToggle={() => toggleSection("rendering")} onReset={() => updateTheme((current) => ({
        ...current,
        shell: {
          ...current.shell,
          density: savedTheme.shell.density,
          surfaceOpacity: savedTheme.shell.surfaceOpacity,
          scrollbar: { ...savedTheme.shell.scrollbar },
          selectChevrons: savedTheme.shell.selectChevrons === true,
        },
      }))}>
        <MappedRangeField label="Surface Solidity" value={theme.shell.surfaceOpacity} spec={CONTROL_RANGES.shell.surfaceOpacity} onChange={(value) => updateGeometry("surfaceOpacity", value)} />
        <MappedRangeField label="Density / Spacing" value={theme.shell.density} spec={CONTROL_RANGES.shell.density} onChange={(value) => updateGeometry("density", value)} />
        <div className="grid gap-3 border-t border-border pt-3">
          <div className="workbench-label">Scrollbars</div>
          <SwitchField
            label="Show scrollbars"
            checked={theme.shell.scrollbar.visible}
            onChange={(visible) => updateScrollbar({ visible })}
          />
          <MappedRangeField label="Scrollbar Size" value={theme.shell.scrollbar.size} spec={CONTROL_RANGES.scrollbar.size} onChange={(size) => updateScrollbar({ size })} />
        </div>
        <div className="grid gap-3 border-t border-border pt-3">
          <div className="workbench-label">Selectors</div>
          <SwitchField
            label="Select chevrons"
            checked={theme.shell.selectChevrons === true}
            onChange={(selectChevrons) => updateTheme((current) => ({ ...current, shell: { ...current.shell, selectChevrons } }))}
          />
        </div>
      </Section>

      <Section title="Dividers" open={openSections.includes("dividers")} onToggle={() => toggleSection("dividers")} onReset={() => resetColors((current, saved) => ({
        ...current, dividers: structuredClone(saved.dividers),
      }))}>
        <ColorPicker label="Divider" value={colors.dividers.tone} onChange={updateDividerTone} />
        <div className="border-b border-border" style={{ borderBottomWidth: "var(--ui-divider-width)", boxShadow: "var(--ui-divider-glow-bottom)" }} />
        <MappedRangeField label="Divider Width" value={colors.dividers.width} spec={CONTROL_RANGES.divider.width} onChange={(value) => updateDivider("width", value)} />
        <MappedRangeField label="Divider Strength" value={colors.dividers.strength} spec={CONTROL_RANGES.divider.strength} onChange={(value) => updateDivider("strength", value)} />
        <MappedRangeField label="Accent Tint" value={colors.dividers.accentTint} spec={CONTROL_RANGES.divider.accentTint} onChange={(value) => updateDivider("accentTint", value)} />
        <MappedRangeField label="Edge Glow" value={colors.dividers.edgeGlow} spec={CONTROL_RANGES.divider.edgeGlow} onChange={(value) => updateDivider("edgeGlow", value)} />
      </Section>

      <Section title="Shadows" open={openSections.includes("shadows")} onToggle={() => toggleSection("shadows")} onReset={() => resetColors((current, saved) => ({
        ...current, shadow: structuredClone(saved.shadow),
      }))}>
        <div className="rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-bg)] p-4">
          <div className="workbench-label">Shadow Preview</div>
          <div className="mt-4 h-16 rounded-[var(--ui-radius-panel)] bg-[var(--ui-surface)]" style={{ boxShadow: "var(--shadow-md)" }} />
        </div>
        <ColorPicker label="Shadow" value={colors.shadow.tone} onChange={(tone) => updateShadow("tone", tone)} />
        {shadowFields.map(([field, label]) => (
          <MappedRangeField key={field} label={label} value={colors.shadow[field]} spec={CONTROL_RANGES.shadow[field]} onChange={(value) => updateShadow(field, value)} />
        ))}
      </Section>

      <Section title="Radius System" open={openSections.includes("radius")} onToggle={() => toggleSection("radius")} onReset={() => updateTheme((current) => ({
        ...current, radius: { ...savedTheme.radius },
      }))}>
        {([
          ["shell", "Shell Radius"], ["panel", "Panel Radius"],
          ["control", "Control Radius"], ["pill", "Pill Radius"],
        ] as const satisfies readonly (readonly [keyof RadiusScale, string])[]).map(([field, label]) => (
          <MappedRangeField key={field} label={label} value={theme.radius[field]} spec={CONTROL_RANGES.radius[field]} onChange={(value) => updateTheme((current) => ({ ...current, radius: { ...current.radius, [field]: value } }))} />
        ))}
      </Section>
    </>
  )
}
