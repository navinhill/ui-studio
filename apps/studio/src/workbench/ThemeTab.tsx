import { useState } from "react"
import { ImagePlus, X } from "lucide-react"

import {
  BACKGROUND_VARIANTS, CONTROL_RANGES, cssColor, deriveControls, deriveGraphs, DITHER_TYPES, IMAGE_COLOR_MODES,
  SHADER_BACKGROUND_VARIANTS, SHADER_SHAPES,
  type BackgroundLayer, type BackgroundVariant, type Controls, type DitherType, type ImageColorMode, type Layer, type Mode,
  type ModeColors, type ShaderBackgroundVariant, type ShaderShape, type SurfaceScale, type ThemeParams, type Tone,
} from "@navin_hill/ui-studio-theme"

import { BackgroundColorMixControls } from "./BackgroundColorMix"
import { ColorPicker } from "./ColorPicker"
import { MappedRangeField, primaryButtonClass, Section, SelectField, WorkbenchButton } from "./controls"

export type UpdateTheme = (updater: (theme: ThemeParams) => ThemeParams, options?: { skipAutoEffects?: boolean }) => void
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
  dithering: "Dither Shader", "image-dithering": "Image Dither", "mesh-gradient": "Mesh Gradient",
  "grain-gradient": "Grain Gradient", warp: "Silk Warp", "god-rays": "Soft Rays",
}
const shaderShapeLabels: Record<ShaderShape, string> = {
  sphere: "Sphere", dots: "Dots", wave: "Wave", ripple: "Ripple", swirl: "Swirl", warp: "Warp", simplex: "Corners",
}
const ditherTypeLabels: Record<DitherType, string> = { "4x4": "4×4 Bayer", "8x8": "8×8 Bayer", "2x2": "2×2 Bayer", random: "Random" }
const imageModeLabels: Record<ImageColorMode, string> = { duotone: "Duotone Theme", original: "Original Colors" }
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
  const shaderVariant = isShaderBackground(colors.background.variant) ? colors.background.variant : null
  const selectedGraph = colors.graphs[Math.min(activeGraphIndex, colors.graphs.length - 1)]!
  const selectedSurface = colors.surfaces[surfaceKey]
  const selectedControl = colors.controls[controlKey]

  // Synced mode mirrors every color edit into the other mode, each with its own shading.
  const updateColors = (updater: (colors: ModeColors, colorsMode: Mode) => ModeColors) => updateTheme((current) => {
    if (!syncModes) return { ...current, colors: { ...current.colors, [mode]: updater(current.colors[mode], mode) } }
    return { ...current, colors: { light: updater(current.colors.light, "light"), dark: updater(current.colors.dark, "dark") } }
  })
  // Resets restore each mode from its own saved copy without triggering auto-pairing/auto-ink side effects.
  const resetColors = (updater: (colors: ModeColors, saved: ModeColors, colorsMode: Mode) => ModeColors) => updateTheme((current) => {
    if (!syncModes) return { ...current, colors: { ...current.colors, [mode]: updater(current.colors[mode], savedTheme.colors[mode], mode) } }
    return { ...current, colors: { light: updater(current.colors.light, savedTheme.colors.light, "light"), dark: updater(current.colors.dark, savedTheme.colors.dark, "dark") } }
  }, { skipAutoEffects: true })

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
      <Section title="Accent" open={openSections.includes("accent")} onToggle={() => toggleSection("accent")} actionLabel="Reset Accent" onReset={() => resetColors((current, saved) => ({ ...current, accent: { ...saved.accent } }))}>
        <ColorPicker label="Accent" value={colors.accent} onChange={updateAccent} />
      </Section>

      <Section title="Secondary" open={openSections.includes("secondary")} onToggle={() => toggleSection("secondary")} actionLabel="Reset Secondary" onReset={() => resetColors((current, saved) => ({ ...current, secondary: { ...saved.secondary } }))}>
        <ColorPicker label="Secondary" value={colors.secondary} onChange={updateSecondary} />
      </Section>

      <Section title="Status Colors" open={openSections.includes("status")} onToggle={() => toggleSection("status")} actionLabel={`Reset ${statusLabels[statusKey]}`} onReset={() => resetColors((current, saved) => ({ ...current, status: { ...current.status, [statusKey]: { ...saved.status[statusKey] } } }))}>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(statusLabels) as StatusKey[]).map((key) => (
            <WorkbenchButton key={key} align="start" data-active={statusKey === key} onClick={() => setStatusKey(key)} className="gap-2.5 text-left">
              <span className="size-4 shrink-0 rounded-full border border-border/80" style={{ background: cssColor(colors.status[key]) }} />
              <span className="truncate">{statusLabels[key]}</span>
            </WorkbenchButton>
          ))}
        </div>
        <ColorPicker label={statusLabels[statusKey]} value={colors.status[statusKey]} onChange={updateStatus} />
      </Section>

      <Section title="Graphs" open={openSections.includes("graphs")} onToggle={() => toggleSection("graphs")} actionLabel={`Reset Graph ${activeGraphIndex + 1}`} onReset={() => resetColors((current, saved) => ({
        ...current,
        graphs: current.graphs.map((graph, index) => index === activeGraphIndex ? { ...(saved.graphs[index] ?? graph) } : graph),
      }))}>
        <div className="grid grid-cols-2 gap-2">
          {colors.graphs.map((graph, index) => (
            <WorkbenchButton key={index} align="start" data-active={activeGraphIndex === index} onClick={() => setActiveGraphIndex(index)} className="gap-2.5 text-left">
              <span className="size-4 shrink-0 rounded-full border border-border/80" style={{ background: cssColor(graph) }} />
              <span className="truncate">Graph {index + 1}</span>
            </WorkbenchButton>
          ))}
        </div>
        <WorkbenchButton variant="primary" onClick={() => { setActiveGraphIndex(0); updateColors((current) => ({ ...current, graphs: deriveGraphs(current.accent) })) }}>Derive From Accent</WorkbenchButton>
        <ColorPicker label={"Graph " + (activeGraphIndex + 1)} value={selectedGraph} onChange={updateGraph} />
      </Section>

      <Section title="Background" open={openSections.includes("background")} onToggle={() => toggleSection("background")} actionLabel="Reset Background" onReset={() => resetColors((current, saved) => ({ ...current, background: { ...saved.background } }))}>
        <ColorPicker label="Background" value={colors.background} onChange={(tone) => updateColors((current) => ({ ...current, background: { ...current.background, ...tone } }))} />
        <SelectField
          label="Background Pattern"
          value={colors.background.variant}
          onValueChange={(next) => {
            const variant = next as BackgroundVariant
            updateColors((current) => {
              let shaderShape = current.background.shaderShape
              if (variant === "grain-gradient" && !(["wave", "simplex", "ripple", "sphere", "warp"] as const).includes(shaderShape as "wave")) {
                shaderShape = "wave"
              } else if (variant === "warp" && !(["simplex", "wave", "dots"] as const).includes(shaderShape as "simplex")) {
                shaderShape = "simplex"
              }
              return { ...current, background: { ...current.background, variant, shaderShape } }
            })
          }}
          options={BACKGROUND_VARIANTS.map((variant) => ({ value: variant, label: backgroundLabels[variant] }))}
        />
        <BackgroundColorMixControls
          colors={colors}
          maxColors={shaderVariant === "dithering" ? 1 : shaderVariant === "image-dithering" ? 2 : 3}
          value={{
            colorMixCount: colors.background.colorMixCount ?? (shaderVariant === "dithering" ? 1 : 2),
            color1Source: colors.background.adjacentSource ?? "accent",
            color1Custom: colors.background.adjacentColor,
            color2Source: colors.background.tertiarySource ?? "secondary",
            color2Custom: colors.background.tertiaryColor,
            color3Source: colors.background.color3Source ?? "tertiary",
            color3Custom: colors.background.color3Color,
          }}
          onChange={(patch) =>
            updateBackgroundOptions({
              ...(patch.colorMixCount !== undefined ? { colorMixCount: patch.colorMixCount } : {}),
              ...(patch.color1Source !== undefined ? { adjacentSource: patch.color1Source } : {}),
              ...(patch.color1Custom !== undefined ? { adjacentColor: patch.color1Custom } : {}),
              ...(patch.color2Source !== undefined ? { tertiarySource: patch.color2Source } : {}),
              ...(patch.color2Custom !== undefined ? { tertiaryColor: patch.color2Custom } : {}),
              ...(patch.color3Source !== undefined ? { color3Source: patch.color3Source } : {}),
              ...(patch.color3Custom !== undefined ? { color3Color: patch.color3Custom } : {}),
            })
          }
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
                <WorkbenchButton aria-label="Remove background image" title="Remove background image" onClick={() => updateBackgroundOptions({ image: null })}>
                  <X className="size-4" />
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
            {shaderVariant === "dithering" || shaderVariant === "grain-gradient" || shaderVariant === "warp" ? (
              <SelectField
                label="Shader Shape"
                value={colors.background.shaderShape}
                onValueChange={(next) => updateBackgroundOptions({ shaderShape: next as ShaderShape })}
                options={
                  shaderVariant === "grain-gradient"
                    ? [
                        { value: "wave", label: "Wave" },
                        { value: "simplex", label: "Corners" },
                        { value: "ripple", label: "Ripple" },
                        { value: "sphere", label: "Sphere" },
                        { value: "warp", label: "Ribbon" },
                      ]
                    : shaderVariant === "warp"
                      ? [
                          { value: "simplex", label: "Silk Fold" },
                          { value: "wave", label: "Stripes" },
                          { value: "dots", label: "Woven" },
                        ]
                      : SHADER_SHAPES.map((shape) => ({ value: shape, label: shaderShapeLabels[shape] }))
                }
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
            <MappedRangeField label="Angle" value={colors.background.shaderAngle ?? 0} spec={CONTROL_RANGES.background.shaderAngle} onChange={(shaderAngle) => updateBackgroundOptions({ shaderAngle })} />
            <MappedRangeField label="Position X" value={colors.background.shaderOffsetX ?? 0} spec={CONTROL_RANGES.background.shaderOffsetX} onChange={(shaderOffsetX) => updateBackgroundOptions({ shaderOffsetX })} />
            <MappedRangeField label="Position Y" value={colors.background.shaderOffsetY ?? 0} spec={CONTROL_RANGES.background.shaderOffsetY} onChange={(shaderOffsetY) => updateBackgroundOptions({ shaderOffsetY })} />
            <MappedRangeField label="Scale" value={colors.background.shaderScale ?? 1} spec={CONTROL_RANGES.background.shaderScale} onChange={(shaderScale) => updateBackgroundOptions({ shaderScale })} />
          </>
        ) : (
          backgroundControls.map(([field, label]) => (
            <MappedRangeField key={field} label={label} value={colors.background[field]} spec={CONTROL_RANGES.background[field]} onChange={(value) => updateBackgroundOptions({ [field]: value })} />
          ))
        )}
      </Section>

      <Section title="Surfaces" open={openSections.includes("surfaces")} onToggle={() => toggleSection("surfaces")} actionLabel={`Reset ${surfaceLabels[surfaceKey]}`} onReset={() => resetColors((current, saved) => ({
        ...current,
        surfaces: { ...current.surfaces, [surfaceKey]: { ...saved.surfaces[surfaceKey] } },
      }))}>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(surfaceLabels) as SurfaceKey[]).map((key) => (
            <WorkbenchButton key={key} align="start" data-active={surfaceKey === key} onClick={() => setSurfaceKey(key)} className="gap-2.5 text-left">
              <span className="size-4 shrink-0 rounded-full border border-border/80" style={{ background: cssColor(colors.surfaces[key]) }} />
              <span className="truncate">{surfaceLabels[key]}</span>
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

      <Section title="Controls" open={openSections.includes("controls")} onToggle={() => toggleSection("controls")} actionLabel={`Reset ${controlLabels[controlKey]}`} onReset={() => resetColors((current, saved) => ({
        ...current,
        controls: { ...current.controls, [controlKey]: { ...saved.controls[controlKey] } },
      }))}>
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
            <WorkbenchButton key={key} align="start" data-active={controlKey === key} onClick={() => setControlKey(key)} className="gap-2.5 text-left">
              <span className="size-4 shrink-0 rounded-full border border-border/80" style={{ background: cssColor(colors.controls[key]) }} />
              <span className="truncate">{controlLabels[key]}</span>
            </WorkbenchButton>
          ))}
        </div>
        <WorkbenchButton variant="primary" onClick={() => updateColors((current, colorsMode) => ({ ...current, controls: deriveControls(current, colorsMode) }))}>Derive From Accent</WorkbenchButton>
        <ColorPicker label={controlLabels[controlKey]} value={selectedControl} onChange={updateControl} />
      </Section>
    </>
  )
}
