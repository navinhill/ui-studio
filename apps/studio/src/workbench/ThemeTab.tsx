import { useState } from "react"
import { Check, ImagePlus, TriangleAlert, X } from "lucide-react"

import {
  auditMode, auditSummary, autoInkColor, BACKGROUND_VARIANTS, CONTROL_RANGES, cssColor, deriveControls, deriveGraphs, DITHER_TYPES, fixContrast, IMAGE_COLOR_MODES,
  SHADER_BACKGROUND_VARIANTS, SHADER_SHAPES,
  type BackgroundLayer, type BackgroundVariant, type Controls, type DitherType, type ImageColorMode, type Layer, type Mode,
  type ModeColors, type ShaderBackgroundVariant, type ShaderShape, type SurfaceScale, type ThemeParams, type Tone,
} from "@navin_hill/ui-studio-theme"

import { ColorPicker } from "./ColorPicker"
import { MappedRangeField, primaryButtonClass, Section, SelectField, SwitchField, WorkbenchButton } from "./controls"

export type UpdateTheme = (updater: (theme: ThemeParams) => ThemeParams) => void
interface ThemeTabProps {
  theme: ThemeParams
  savedTheme: ThemeParams
  mode: Mode
  syncModes: boolean
  updateTheme: UpdateTheme
  openSections: string[]
  toggleSection: (id: string) => void
}

const backgroundLabels: Record<BackgroundVariant, string> = {
  plain: "Plain", "dot-grid": "Dot Grid", "cross-grid": "Cross Grid", scanlines: "Scanlines",
  dithering: "Dither Shader", "image-dithering": "Image Dither", "mesh-gradient": "Mesh Gradient", "grain-gradient": "Grain Gradient",
}
const shaderShapeLabels: Record<ShaderShape, string> = {
  sphere: "Sphere", dots: "Dots", wave: "Wave", ripple: "Ripple", swirl: "Swirl", warp: "Warp", simplex: "Simplex",
}
const ditherTypeLabels: Record<DitherType, string> = { "4x4": "4×4 Bayer", "8x8": "8×8 Bayer", "2x2": "2×2 Bayer", random: "Random" }
const imageModeLabels: Record<ImageColorMode, string> = { duotone: "Duotone (Theme Colors)", original: "Original Colors" }
const isShaderBackground = (variant: BackgroundVariant): variant is ShaderBackgroundVariant =>
  (SHADER_BACKGROUND_VARIANTS as readonly string[]).includes(variant)
const MAX_IMAGE_EDGE = 1400

function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) { reject(new Error("Choose an image file")); return }
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      try {
        const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(image.naturalWidth, image.naturalHeight))
        const width = Math.max(1, Math.round(image.naturalWidth * scale))
        const height = Math.max(1, Math.round(image.naturalHeight * scale))
        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext("2d")
        if (!context) throw new Error("Canvas unavailable")
        context.fillStyle = "#ffffff"
        context.fillRect(0, 0, width, height)
        context.drawImage(image, 0, 0, width, height)
        URL.revokeObjectURL(url)
        resolve(canvas.toDataURL("image/jpeg", 0.82))
      } catch (error) {
        URL.revokeObjectURL(url)
        reject(error)
      }
    }
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not decode that image")) }
    image.src = url
  })
}
const surfaceLabels = { shell: "Shell", rail: "Rail", panel: "Panel", surface: "Surface" } as const
type SurfaceKey = keyof SurfaceScale
const controlLabels: Record<keyof Controls, string> = {
  base: "Base", hover: "Hover", active: "Active",
  button: "Button", buttonHover: "Button Hover", buttonActive: "Button Active",
}
type ControlKey = keyof Controls
const controlKeys = Object.keys(controlLabels) as ControlKey[]
const statusLabels = { info: "Info", success: "Success", warning: "Warning", error: "Error" } as const
type StatusKey = keyof typeof statusLabels
const backgroundControls = [
  ["patternInk", "Grid Ink"], ["patternOpacity", "Pattern Opacity"], ["gridSize", "Grid Size"],
  ["glowOpacity", "Background Glow"], ["scanlineOpacity", "Scanline Strength"],
] as const
const controlKeysList = ["base", "hover", "active", "button", "buttonHover", "buttonActive"] as const satisfies readonly ControlKey[]
const hasDefaultControls = (colors: ModeColors, colorsMode: Mode) => {
  const derived = deriveControls(colors, colorsMode)
  return controlKeysList.every((key) => JSON.stringify(colors.controls[key]) === JSON.stringify(derived[key]))
}

export function ThemeTab({ theme, savedTheme, mode, syncModes, updateTheme, openSections, toggleSection }: ThemeTabProps) {
  const [activeGraphIndex, setActiveGraphIndex] = useState(0)
  const [surfaceKey, setSurfaceKey] = useState<SurfaceKey>("panel")
  const [controlKey, setControlKey] = useState<ControlKey>("base")
  const [statusKey, setStatusKey] = useState<StatusKey>("info")
  const [imageError, setImageError] = useState("")
  const colors = theme.colors[mode]
  const accessibility = auditMode(theme, mode)
  const accessibilitySummary = auditSummary(accessibility)
  const shaderVariant = isShaderBackground(colors.background.variant) ? colors.background.variant : null
  const selectedGraph = colors.graphs[Math.min(activeGraphIndex, colors.graphs.length - 1)]!
  const selectedSurface = colors.surfaces[surfaceKey]
  const selectedControl = colors.controls[controlKey]

  // Synced mode mirrors every color edit into the other mode, each with its own shading.
  const updateColors = (updater: (colors: ModeColors, colorsMode: Mode) => ModeColors) => updateTheme((current) => {
    if (!syncModes) return { ...current, colors: { ...current.colors, [mode]: updater(current.colors[mode], mode) } }
    return { ...current, colors: { light: updater(current.colors.light, "light"), dark: updater(current.colors.dark, "dark") } }
  })
  // Resets restore each mode from its own saved copy so syncing never copies one mode's draft into the other.
  const resetColors = (updater: (colors: ModeColors, saved: ModeColors, colorsMode: Mode) => ModeColors) => updateTheme((current) => {
    if (!syncModes) return { ...current, colors: { ...current.colors, [mode]: updater(current.colors[mode], savedTheme.colors[mode], mode) } }
    return { ...current, colors: { light: updater(current.colors.light, savedTheme.colors.light, "light"), dark: updater(current.colors.dark, savedTheme.colors.dark, "dark") } }
  })

  const updateAccent = (tone: Tone) => updateColors((current, colorsMode) => {
    const next = { ...current, accent: { ...tone } }
    // Until controls are hand-edited, button and control fills follow the chosen accent.
    return hasDefaultControls(current, colorsMode) ? { ...next, controls: deriveControls(next, colorsMode) } : next
  })
  const updateSecondary = (tone: Tone) => updateColors((current) => ({ ...current, secondary: { ...tone } }))
  const updateGraph = (tone: Layer) => updateColors((current) => ({
    ...current,
    graphs: current.graphs.map((graph, index) => index === activeGraphIndex ? { ...graph, ...tone } : graph),
  }))
  const updateSurface = (tone: Layer) => updateColors((current) => ({
    ...current,
    surfaces: { ...current.surfaces, [surfaceKey]: { ...current.surfaces[surfaceKey], ...tone } },
  }))
  const updateControl = (tone: Layer) => updateColors((current) => ({
    ...current,
    controls: { ...current.controls, [controlKey]: { ...current.controls[controlKey], ...tone } },
  }))
  const updateBackground = (field: "shaderSize" | "shaderSpeed", value: number) =>
    updateColors((current) => ({ ...current, background: { ...current.background, [field]: value } }))
  const updateBackgroundOptions = (patch: Partial<BackgroundLayer>) =>
    updateColors((current) => ({ ...current, background: { ...current.background, ...patch } }))
  const importBackgroundImage = (file: File) => {
    setImageError("")
    readImageFile(file)
      .then((image) => updateBackgroundOptions({ image, variant: "image-dithering" }))
      .catch((reason: unknown) => setImageError(String((reason as Error)?.message ?? reason)))
  }
  const updateStatus = (tone: Tone) => updateColors((current) => ({
    ...current, status: { ...current.status, [statusKey]: { ...tone } },
  }))

  return (
    <>
      <Section title="Accent" open={openSections.includes("accent")} onToggle={() => toggleSection("accent")} onReset={() => resetColors((current, saved) => ({ ...current, accent: { ...saved.accent } }))}>
        <ColorPicker label="Accent" value={colors.accent} onChange={updateAccent} />
      </Section>

      <Section title="Secondary" open={openSections.includes("secondary")} onToggle={() => toggleSection("secondary")} onReset={() => resetColors((current, saved) => ({ ...current, secondary: { ...saved.secondary } }))}>
        <ColorPicker label="Secondary" value={colors.secondary} onChange={updateSecondary} />
      </Section>

      <Section title="Status Colors" open={openSections.includes("status")} onToggle={() => toggleSection("status")} onReset={() => resetColors((current, saved) => ({ ...current, status: structuredClone(saved.status) }))}>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(statusLabels) as StatusKey[]).map((key) => (
            <WorkbenchButton key={key} data-active={statusKey === key} onClick={() => setStatusKey(key)} className="justify-between">
              <span>{statusLabels[key]}</span><span className="size-5 rounded-sm border border-border" style={{ background: cssColor(colors.status[key]) }} />
            </WorkbenchButton>
          ))}
        </div>
        <ColorPicker label={statusLabels[statusKey]} value={colors.status[statusKey]} onChange={updateStatus} />
      </Section>

      <Section title="Graphs" open={openSections.includes("graphs")} onToggle={() => toggleSection("graphs")} onReset={() => resetColors((current, saved) => ({ ...current, graphs: saved.graphs.map((graph) => ({ ...graph })) }))}>
        <div className="grid grid-cols-2 gap-2">
          {colors.graphs.map((graph, index) => (
            <WorkbenchButton key={index} data-active={activeGraphIndex === index} onClick={() => setActiveGraphIndex(index)} className="justify-between">
              <span>Graph {index + 1}</span><span className="size-5 rounded-sm border border-border" style={{ background: cssColor(graph) }} />
            </WorkbenchButton>
          ))}
        </div>
        <WorkbenchButton variant="primary" onClick={() => { setActiveGraphIndex(0); updateColors((current) => ({ ...current, graphs: deriveGraphs(current.accent) })) }}>Derive From Accent</WorkbenchButton>
        <ColorPicker label={"Graph " + (activeGraphIndex + 1)} value={selectedGraph} onChange={updateGraph} />
      </Section>

      <Section title="Background" open={openSections.includes("background")} onToggle={() => toggleSection("background")} onReset={() => resetColors((current, saved) => ({ ...current, background: { ...saved.background } }))}>
        <ColorPicker label="Background" value={colors.background} onChange={(tone) => updateColors((current) => ({ ...current, background: { ...current.background, ...tone } }))} />
        <SelectField
          label="Background Pattern"
          value={colors.background.variant}
          onValueChange={(next) => {
            const variant = next as BackgroundVariant
            updateColors((current) => ({ ...current, background: { ...current.background, variant } }))
          }}
          options={BACKGROUND_VARIANTS.map((variant) => ({ value: variant, label: backgroundLabels[variant] }))}
        />
        {shaderVariant === "image-dithering" ? (
          <div className="grid gap-3 rounded-[var(--ui-radius-panel)] border border-border p-3">
            <span className="workbench-label">Background Image</span>
            <div className="flex flex-wrap items-center gap-2">
              <label className={primaryButtonClass + " cursor-pointer"}>
                <ImagePlus className="size-4" />
                {colors.background.image ? "Replace Image" : "Upload Image"}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  aria-label="Upload background image"
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0]
                    event.currentTarget.value = ""
                    if (file) importBackgroundImage(file)
                  }}
                />
              </label>
              {colors.background.image ? (
                <WorkbenchButton aria-label="Remove background image" onClick={() => updateBackgroundOptions({ image: null })}>
                  <X className="size-4" />Remove
                </WorkbenchButton>
              ) : null}
            </div>
            {colors.background.image ? (
              <img src={colors.background.image} alt="Background source preview" className="h-24 w-full rounded-[var(--ui-radius-control)] border border-border object-cover" />
            ) : null}
            {imageError ? <p className="text-xs text-[var(--destructive)]" role="alert">{imageError}</p> : null}
          </div>
        ) : null}
        {shaderVariant ? (
          <>
            {shaderVariant === "dithering" || shaderVariant === "grain-gradient" ? (
              <SelectField
                label="Shader Shape"
                value={colors.background.shaderShape}
                onValueChange={(next) => updateBackgroundOptions({ shaderShape: next as ShaderShape })}
                options={SHADER_SHAPES.map((shape) => ({ value: shape, label: shaderShapeLabels[shape] }))}
              />
            ) : null}
            {shaderVariant === "dithering" || shaderVariant === "image-dithering" ? (
              <SelectField
                label="Dither Type"
                value={colors.background.shaderType}
                onValueChange={(next) => updateBackgroundOptions({ shaderType: next as DitherType })}
                options={DITHER_TYPES.map((type) => ({ value: type, label: ditherTypeLabels[type] }))}
              />
            ) : null}
            {shaderVariant === "image-dithering" ? (
              <SelectField
                label="Image Colors"
                value={colors.background.imageMode}
                onValueChange={(next) => updateBackgroundOptions({ imageMode: next as ImageColorMode })}
                options={IMAGE_COLOR_MODES.map((mode) => ({ value: mode, label: imageModeLabels[mode] }))}
              />
            ) : null}
            <MappedRangeField label="Shader Size" value={colors.background.shaderSize} spec={CONTROL_RANGES.background.shaderSize} onChange={(value) => updateBackground("shaderSize", value)} />
            <MappedRangeField label="Shader Speed" value={colors.background.shaderSpeed} spec={CONTROL_RANGES.background.shaderSpeed} onChange={(value) => updateBackground("shaderSpeed", value)} />
            <MappedRangeField label="Shader Opacity" value={colors.background.patternOpacity} spec={CONTROL_RANGES.background.patternOpacity} onChange={(value) => updateBackgroundOptions({ patternOpacity: value })} />
          </>
        ) : (
          backgroundControls.map(([field, label]) => (
            <MappedRangeField key={field} label={label} value={colors.background[field]} spec={CONTROL_RANGES.background[field]} onChange={(value) => updateBackgroundOptions({ [field]: value })} />
          ))
        )}
      </Section>

      <Section title="Surfaces" open={openSections.includes("surfaces")} onToggle={() => toggleSection("surfaces")} onReset={() => resetColors((current, saved) => ({ ...current, surfaces: structuredClone(saved.surfaces) }))}>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(surfaceLabels) as SurfaceKey[]).map((key) => (
            <WorkbenchButton key={key} data-active={surfaceKey === key} onClick={() => setSurfaceKey(key)} className="justify-between">
              <span>{surfaceLabels[key]}</span><span className="size-5 rounded-sm border border-border" style={{ background: cssColor(colors.surfaces[key]) }} />
            </WorkbenchButton>
          ))}
        </div>
        <WorkbenchButton onClick={() => updateColors((current) => ({
          ...current,
          surfaces: Object.fromEntries(Object.entries(current.surfaces).map(([key, surface]) => [key, { ...surface, hue: current.accent.hue }])) as unknown as SurfaceScale,
        }))}>Match Accent Hue</WorkbenchButton>
        <div className="grid min-h-52 gap-3 rounded-[var(--ui-radius-shell)] border border-border p-4" style={{ background: cssColor(colors.surfaces.shell) }}>
          <div className="grid gap-3 rounded-[var(--ui-radius-panel)] border border-border p-3" style={{ background: cssColor(colors.surfaces.rail) }}>
            <div className="rounded-[var(--ui-radius-panel)] border border-border p-3" style={{ background: cssColor(colors.surfaces.panel) }}>
              <div className="h-16 rounded-[var(--ui-radius-control)] border border-border" style={{ background: cssColor(colors.surfaces.surface) }} />
            </div>
          </div>
        </div>
        <ColorPicker label={surfaceLabels[surfaceKey]} value={selectedSurface} onChange={updateSurface} />
      </Section>

      <Section title="Controls" open={openSections.includes("controls")} onToggle={() => toggleSection("controls")} onReset={() => resetColors((current, saved) => ({ ...current, controls: structuredClone(saved.controls) }))}>
        <div className="grid gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-bg)] p-3">
          <div className="workbench-label">Control Swatches</div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex min-h-8 items-center rounded-[var(--ui-radius-control)] border border-border px-3 text-xs" style={{ background: "var(--ui-control-bg)" }}>Quiet</span>
            <span className="inline-flex min-h-8 items-center rounded-[var(--ui-radius-control)] border border-border px-3 text-xs" style={{ background: "var(--ui-control-hover-bg)" }}>Hover</span>
            <span className="inline-flex min-h-8 items-center rounded-[var(--ui-radius-control)] border px-3 text-xs" style={{ background: "var(--ui-control-active-bg)", borderColor: "var(--primary)", color: "var(--primary)" }}>Active</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex min-h-8 items-center rounded-[var(--ui-radius-control)] px-3 text-xs font-medium" style={{ background: "var(--ui-button-bg)", color: "var(--ui-button-foreground)" }}>Button</span>
            <span className="inline-flex min-h-8 items-center rounded-[var(--ui-radius-control)] px-3 text-xs font-medium" style={{ background: "var(--ui-button-hover-bg)", color: "var(--ui-button-foreground)" }}>Hover</span>
            <span className="inline-flex min-h-8 items-center rounded-[var(--ui-radius-control)] px-3 text-xs font-medium" style={{ background: "var(--ui-button-active-bg)", color: "var(--ui-button-foreground)" }}>Pressed</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {controlKeys.map((key) => (
            <WorkbenchButton key={key} data-active={controlKey === key} onClick={() => setControlKey(key)} className="justify-between">
              <span>{controlLabels[key]}</span><span className="size-5 shrink-0 rounded-sm border border-border" style={{ background: cssColor(colors.controls[key]) }} />
            </WorkbenchButton>
          ))}
        </div>
        <WorkbenchButton variant="primary" onClick={() => updateColors((current, colorsMode) => ({ ...current, controls: deriveControls(current, colorsMode) }))}>Derive From Accent</WorkbenchButton>
        <ColorPicker label={controlLabels[controlKey]} value={selectedControl} onChange={updateControl} />
      </Section>

      <Section title="Text & Fills" open={openSections.includes("text-fills")} onToggle={() => toggleSection("text-fills")} onReset={() => resetColors((current, saved) => ({
        ...current, ink: { ...saved.ink }, shade: { ...saved.shade }, fills: { ...saved.fills }, inkMuted: saved.inkMuted,
      }))}>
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
            // Turning automatic font color on immediately settles ink against the current backdrop layers.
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
              // Keep the light fixes while repairing dark, then combine both modes.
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
