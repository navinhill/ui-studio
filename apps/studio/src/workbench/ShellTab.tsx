import {
  BUILDER_SHELL_VARIANTS, CHROME_BORDERS, CHROME_RADII, CHROME_SHADOWS, CHROME_SURFACES, CHROME_TONES,
  CONTROL_RANGES, NAV_PLACEMENTS, OVERLAY_MODES, SHEET_LAYOUTS, SHELL_REGION_LABELS, SHELL_REGIONS, SHELL_SURFACES,
  SIDERAIL_COLLAPSE_MODES, type BuilderLayoutSettings, type BuilderShellVariant, type ChromeBorder, type ChromeRadius,
  type ChromeShadow, type ChromeSurface, type ChromeTone, type FooterSettings, type HeaderSettings, type Layer,
  type Mode, type ModeColors, type NavPlacement, type OverlayMode, type RadiusScale, type ScrollbarSettings,
  type SheetLayout, type ShellRegion, type ShellSettings, type ShellSurface, type ShadowSettings, type SiderailCollapse,
  type ThemeParams, type Tone,
} from "@navin_hill/ui-studio-theme"

import { ColorPicker } from "./ColorPicker"
import { MappedRangeField, Section, SegmentedField, SelectField, SwitchField } from "./controls"
import { NavCustomizationSection } from "./NavCustomizationSection"
import type { EffectiveStudioGroup, NavPreferences } from "./nav-preferences"
import type { UpdateTheme } from "./ThemeTab"

const layoutOptionLabels: Record<string, string> = {
  side: "Side Rail", top: "Top Rail", icons: "Icons", hidden: "Hidden",
  sheet: "Sheet", dialogue: "Dialogue", overlay: "Slide Over", push: "Shift Content",
  seamed: "Seamed", floating: "Floating",
  panel: "Panel", rail: "Rail", glass: "Glass", transparent: "Clear",
  surface: "Surface", muted: "Muted", accent: "Accent",
  edge: "Edge", all: "Outline", none: "None",
  xs: "XS", sm: "SM", md: "MD",
  auto: "Auto", control: "Control", shell: "Shell",
  page: "Page", flow: "Flow",
}
const builderShellLabels: Record<BuilderShellVariant, string> = {
  sidebar: "Sidebar Shell",
  inset: "Inset Floating",
  "dual-rail": "Dual Rail",
  "top-nav": "Top Navigation",
  hybrid: "Hybrid Shell",
  workstation: "Workstation Split",
  minimal: "Minimal Focus",
}
const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: layoutOptionLabels[value] ?? value }))
const NAV_OPTIONS = toOptions(NAV_PLACEMENTS)
const COLLAPSE_OPTIONS = toOptions(SIDERAIL_COLLAPSE_MODES)
const OVERLAY_OPTIONS = toOptions(["dialogue", "sheet"] as const)
const SHEET_OPTIONS = toOptions(SHEET_LAYOUTS)
const SURFACE_OPTIONS = toOptions(SHELL_SURFACES)
const CHROME_SURFACE_OPTIONS = toOptions(CHROME_SURFACES)
const CHROME_TONE_OPTIONS = toOptions(CHROME_TONES)
const CHROME_BORDER_OPTIONS = toOptions(CHROME_BORDERS)
const CHROME_SHADOW_OPTIONS = toOptions(CHROME_SHADOWS)
const CHROME_RADIUS_OPTIONS = toOptions(CHROME_RADII)
const BUILDER_VIEW_OPTIONS = toOptions(["page", "flow"] as const)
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
  }, { skipAutoEffects: true })
  const updateGeometry = (field: keyof ShellSettings, value: number) => updateTheme((current) => ({
    ...current, shell: { ...current.shell, [field]: value },
  }))
  const updateHeader = (patch: Partial<HeaderSettings>) => updateTheme((current) => ({
    ...current, shell: { ...current.shell, header: { ...current.shell.header, ...patch } },
  }))
  const updateFooter = (patch: Partial<FooterSettings>) => updateTheme((current) => ({
    ...current, shell: { ...current.shell, footer: { ...current.shell.footer, ...patch } },
  }))
  const updateBuilder = (patch: Partial<BuilderLayoutSettings>) => updateTheme((current) => ({
    ...current, shell: { ...current.shell, builder: { ...current.shell.builder, ...patch } },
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
      <Section title="Layout" open={openSections.includes("layout")} onToggle={() => toggleSection("layout")} actionLabel="Reset Layout" onReset={() => updateTheme((current) => ({
        ...current,
        shell: {
          ...current.shell,
          navPlacement: savedTheme.shell.navPlacement,
          siderailCollapse: savedTheme.shell.siderailCollapse,
          overlayMode: savedTheme.shell.overlayMode,
          sheetLayout: savedTheme.shell.sheetLayout,
          sidebarTabs: savedTheme.shell.sidebarTabs !== false,
          sidebarSearch: savedTheme.shell.sidebarSearch === true,
          surfaces: { ...savedTheme.shell.surfaces },
          resizing: { ...savedTheme.shell.resizing },
        },
      }), { skipAutoEffects: true })}>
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
              checked={theme.shell.sidebarSearch === true}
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

      <Section
        title="Header & Footer"
        open={openSections.includes("header-footer")}
        onToggle={() => toggleSection("header-footer")}
        actionLabel="Reset Header & Footer"
        onReset={() => updateTheme((current) => ({
          ...current,
          shell: {
            ...current.shell,
            header: { ...savedTheme.shell.header },
            footer: { ...savedTheme.shell.footer },
          },
        }), { skipAutoEffects: true })}
      >
        <div className="grid gap-3">
          <div className="workbench-label">Header</div>
          <div className="grid grid-cols-2 gap-2">
            <SwitchField label="Sticky" checked={theme.shell.header.sticky} onChange={(sticky) => updateHeader({ sticky })} />
            <SwitchField label="Floating" checked={theme.shell.header.floating} onChange={(floating) => updateHeader({ floating })} />
          </div>
          <SegmentedField label="Header Surface" value={theme.shell.header.surface} options={CHROME_SURFACE_OPTIONS} onChange={(value) => updateHeader({ surface: value as ChromeSurface })} />
          <SegmentedField label="Header Tone" value={theme.shell.header.tone} options={CHROME_TONE_OPTIONS} onChange={(value) => updateHeader({ tone: value as ChromeTone })} />
          <MappedRangeField label="Header Opacity" value={theme.shell.header.opacity} spec={CONTROL_RANGES.header.opacity} onChange={(opacity) => updateHeader({ opacity })} />
          {theme.shell.header.surface === "glass" ? (
            <MappedRangeField label="Backdrop Blur" value={theme.shell.header.blur} spec={CONTROL_RANGES.header.blur} onChange={(blur) => updateHeader({ blur })} />
          ) : null}
          <SegmentedField label="Header Border" value={theme.shell.header.border} options={CHROME_BORDER_OPTIONS} onChange={(value) => updateHeader({ border: value as ChromeBorder })} />
          <SegmentedField label="Header Shadow" value={theme.shell.header.shadow} options={CHROME_SHADOW_OPTIONS} onChange={(value) => updateHeader({ shadow: value as ChromeShadow })} />
          <SelectField label="Header Radius" value={theme.shell.header.radius} options={CHROME_RADIUS_OPTIONS} onValueChange={(value) => updateHeader({ radius: value as ChromeRadius })} />
        </div>

        <div className="grid gap-3 border-t border-border pt-3">
          <div className="workbench-label">Footer</div>
          <div className="grid grid-cols-2 gap-2">
            <SwitchField label="Show footer" checked={theme.shell.footer.visible} onChange={(visible) => updateFooter({ visible })} />
            <SwitchField label="Sticky" checked={theme.shell.footer.sticky} disabled={!theme.shell.footer.visible} onChange={(sticky) => updateFooter({ sticky })} />
          </div>
          {theme.shell.footer.visible ? (
            <>
              <SegmentedField label="Footer Surface" value={theme.shell.footer.surface} options={CHROME_SURFACE_OPTIONS} onChange={(value) => updateFooter({ surface: value as ChromeSurface })} />
              <SegmentedField label="Footer Tone" value={theme.shell.footer.tone} options={CHROME_TONE_OPTIONS} onChange={(value) => updateFooter({ tone: value as ChromeTone })} />
              <MappedRangeField label="Footer Opacity" value={theme.shell.footer.opacity} spec={CONTROL_RANGES.footer.opacity} onChange={(opacity) => updateFooter({ opacity })} />
              <MappedRangeField label="Footer Height" value={theme.shell.footer.height} spec={CONTROL_RANGES.footer.height} onChange={(height) => updateFooter({ height })} />
              <SegmentedField label="Footer Border" value={theme.shell.footer.border} options={CHROME_BORDER_OPTIONS} onChange={(value) => updateFooter({ border: value as ChromeBorder })} />
              <SegmentedField label="Footer Shadow" value={theme.shell.footer.shadow} options={CHROME_SHADOW_OPTIONS} onChange={(value) => updateFooter({ shadow: value as ChromeShadow })} />
              <SelectField label="Footer Radius" value={theme.shell.footer.radius} options={CHROME_RADIUS_OPTIONS} onValueChange={(value) => updateFooter({ radius: value as ChromeRadius })} />
            </>
          ) : null}
        </div>
      </Section>

      <Section
        title="Builder"
        open={openSections.includes("builder")}
        onToggle={() => toggleSection("builder")}
        actionLabel="Reset Builder"
        onReset={() => updateTheme((current) => ({
          ...current,
          shell: { ...current.shell, builder: { ...savedTheme.shell.builder } },
        }), { skipAutoEffects: true })}
      >
        <div className="grid gap-3">
          <div className="workbench-label">Panel Surfaces</div>
          <SegmentedField label="Elements Sidebar" value={theme.shell.builder.elementsSurface} options={SURFACE_OPTIONS} onChange={(value) => updateBuilder({ elementsSurface: value as ShellSurface })} />
          <SegmentedField label="Canvas Area" value={theme.shell.builder.canvasSurface} options={SURFACE_OPTIONS} onChange={(value) => updateBuilder({ canvasSurface: value as ShellSurface })} />
          <SegmentedField label="Inspector" value={theme.shell.builder.inspectorSurface} options={SURFACE_OPTIONS} onChange={(value) => updateBuilder({ inspectorSurface: value as ShellSurface })} />
        </div>
        <div className="grid gap-3 border-t border-border pt-3">
          <div className="workbench-label">App Shell Semantics</div>
          <SelectField
            label="Default Shell Layout"
            value={theme.shell.builder.shellVariant}
            options={BUILDER_SHELL_VARIANTS.map((variant) => ({ value: variant, label: builderShellLabels[variant] }))}
            onValueChange={(value) => updateBuilder({ shellVariant: value as BuilderShellVariant })}
          />
          <SwitchField label="Shell navigation" checked={theme.shell.builder.showNav} onChange={(showNav) => updateBuilder({ showNav })} />
          <SwitchField label="Shell top header" checked={theme.shell.builder.showHeader} onChange={(showHeader) => updateBuilder({ showHeader })} />
          <SegmentedField label="Default Canvas View" value={theme.shell.builder.defaultView} options={BUILDER_VIEW_OPTIONS} onChange={(value) => updateBuilder({ defaultView: value as "page" | "flow" })} />
        </div>
      </Section>

      <Section title="Navigation" open={openSections.includes("navigation")} onToggle={() => toggleSection("navigation")} actionLabel="Reset Navigation" onReset={onResetNavPrefs}>
        <NavCustomizationSection
          rows={navGroups}
          prefs={navPrefs}
          sidebarTabs={theme.shell.sidebarTabs !== false}
          onUpdatePrefs={onUpdateNavPrefs}
        />
      </Section>

      <Section title="Geometry" open={openSections.includes("geometry")} onToggle={() => toggleSection("geometry")} actionLabel="Reset Geometry" onReset={() => updateTheme((current) => ({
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
      }), { skipAutoEffects: true })}>
        {geometryFields.map(([field, label]) => (
          <MappedRangeField key={field} label={label} value={theme.shell[field]} spec={CONTROL_RANGES.shell[field]} onChange={(value) => updateGeometry(field, value)} />
        ))}
      </Section>

      <Section title="Rendering" open={openSections.includes("rendering")} onToggle={() => toggleSection("rendering")} actionLabel="Reset Rendering" onReset={() => updateTheme((current) => ({
        ...current,
        shell: {
          ...current.shell,
          density: savedTheme.shell.density,
          surfaceOpacity: savedTheme.shell.surfaceOpacity,
          scrollbar: { ...savedTheme.shell.scrollbar },
          selectChevrons: savedTheme.shell.selectChevrons === true,
        },
      }), { skipAutoEffects: true })}>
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

      <Section title="Dividers" open={openSections.includes("dividers")} onToggle={() => toggleSection("dividers")} actionLabel="Reset Dividers" onReset={() => resetColors((current, saved) => ({
        ...current, dividers: structuredClone(saved.dividers),
      }))}>
        <ColorPicker label="Divider" value={colors.dividers.tone} onChange={updateDividerTone} />
        <div className="border-b border-border" style={{ borderBottomWidth: "var(--ui-divider-width)", boxShadow: "var(--ui-divider-glow-bottom)" }} />
        <MappedRangeField label="Divider Width" value={colors.dividers.width} spec={CONTROL_RANGES.divider.width} onChange={(value) => updateDivider("width", value)} />
        <MappedRangeField label="Divider Strength" value={colors.dividers.strength} spec={CONTROL_RANGES.divider.strength} onChange={(value) => updateDivider("strength", value)} />
        <MappedRangeField label="Accent Tint" value={colors.dividers.accentTint} spec={CONTROL_RANGES.divider.accentTint} onChange={(value) => updateDivider("accentTint", value)} />
        <MappedRangeField label="Edge Glow" value={colors.dividers.edgeGlow} spec={CONTROL_RANGES.divider.edgeGlow} onChange={(value) => updateDivider("edgeGlow", value)} />
      </Section>

      <Section title="Shadows" open={openSections.includes("shadows")} onToggle={() => toggleSection("shadows")} actionLabel="Reset Shadows" onReset={() => resetColors((current, saved) => ({
        ...current, shadow: structuredClone(saved.shadow),
      }))}>
        <div className="rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-bg)] p-4">
          <div className="workbench-label">Shadow Preview</div>
          <div className="mt-4 h-16 rounded-[var(--ui-radius-panel)] bg-[var(--ui-surface)]" style={{ boxShadow: "var(--shadow-md)" }} />
        </div>
        <ColorPicker
          label="Shadow"
          value={colors.shadow.tone}
          opacityValue={colors.shadow.opacity}
          onOpacityChange={(opacity) => updateShadow("opacity", opacity)}
          onChange={(tone) => updateShadow("tone", tone)}
        />
        {shadowFields.map(([field, label]) => (
          <MappedRangeField key={field} label={label} value={colors.shadow[field]} spec={CONTROL_RANGES.shadow[field]} onChange={(value) => updateShadow(field, value)} />
        ))}
      </Section>

      <Section title="Radius System" open={openSections.includes("radius")} onToggle={() => toggleSection("radius")} actionLabel="Reset Radius" onReset={() => updateTheme((current) => ({
        ...current, radius: { ...savedTheme.radius },
      }), { skipAutoEffects: true })}>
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
