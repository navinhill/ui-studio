import { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react"
import { Popover } from "@base-ui/react/popover"
import { Dithering, GrainGradient, ImageDithering, MeshGradient } from "@paper-design/shaders-react"
import {
  Check,
  Code2,
  Copy,
  ImagePlus,
  Laptop,
  Layers,
  Moon,
  MoreHorizontal,
  Palette,
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRight,
  PanelRightClose,
  Pause,
  Play,
  RotateCcw,
  Search,
  Share,
  Shuffle,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Undo2,
  Wand2,
  X,
} from "lucide-react"

import {
  BACKGROUND_ADJACENT_SOURCES,
  CONTROL_RANGES,
  DITHER_TYPES,
  formatTone,
  IMAGE_COLOR_MODES,
  SHADER_SHAPES,
  wrapHue,
  type BackgroundAdjacentSource,
  type BackgroundVariant,
  type DitherType,
  type ImageColorMode,
  type ModeColors,
  type ShaderShape,
  type ShellSettings,
  type ThemeParams,
  type Tone,
} from "@navin_hill/ui-studio-theme"
import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"

import { EdgeResize } from "../components/EdgeResize"
import { NavinHillLogo } from "../components/NavinHillLogo"
import { StudioSmoothTabs } from "../components/StudioSidebar"
import { ColorPicker } from "../workbench/ColorPicker"
import { MappedRangeField, primaryButtonClass, RangeField, SegmentedField, SelectField, SwitchField } from "../workbench/controls"

type BaseEngine =
  | "plain"
  | "linear-gradient"
  | "radial-gradient"
  | "conic-gradient"
  | "dithering"
  | "image-dithering"
  | "mesh-gradient"
  | "grain-gradient"

type PatternOverlay =
  | "none"
  | "dot-grid"
  | "cross-grid"
  | "diagonal-hatch"
  | "scanlines"
  | "concentric-rings"
  | "perspective-grid"

type PreviewOverlayMode = "clean" | "hero" | "card" | "shell"

export interface BackgroundComposition {
  id: string
  name: string
  category: string
  engine: BaseEngine
  baseColor: Tone
  adjacentSource: BackgroundAdjacentSource
  adjacentColor: Tone
  tertiarySource: BackgroundAdjacentSource
  tertiaryColor: Tone
  // Gradient controls
  gradientAngle: number
  // Shader controls
  shaderShape: ShaderShape
  shaderType: DitherType
  shaderSize: number
  shaderSpeed: number
  shaderDistortion: number
  shaderSwirl: number
  shaderSoftness: number
  shaderNoise: number
  shaderOpacity: number
  image: string | null
  imageMode: ImageColorMode
  // Pattern overlay controls
  pattern: PatternOverlay
  patternOpacity: number
  patternSize: number
  patternRadialMask: boolean
  // Atmospheric effects & additional elements
  glowOpacity: number
  auroraEnabled: boolean
  auroraOpacity: number
  beamsEnabled: boolean
  beamsOpacity: number
  vignetteStrength: number
  filmGrain: number
  floatingGeometry: boolean
  interactiveSpotlight: boolean
}

const SIDEBAR_TABS = [
  { key: "templates", label: "Templates", icon: Sparkles },
  { key: "layers", label: "Layers", icon: Layers },
] as const

const ENGINE_OPTIONS: Array<{ value: BaseEngine; label: string }> = [
  { value: "mesh-gradient", label: "Mesh Gradient" },
  { value: "grain-gradient", label: "Grain Gradient" },
  { value: "dithering", label: "Dither Shader" },
  { value: "image-dithering", label: "Image Dither" },
  { value: "linear-gradient", label: "Linear Gradient" },
  { value: "radial-gradient", label: "Radial Gradient" },
  { value: "conic-gradient", label: "Conic Prism" },
  { value: "plain", label: "Solid Surface" },
]

const PATTERN_OPTIONS: Array<{ value: PatternOverlay; label: string }> = [
  { value: "none", label: "None" },
  { value: "dot-grid", label: "Dot Grid" },
  { value: "cross-grid", label: "Cross Grid" },
  { value: "diagonal-hatch", label: "Diagonal Hatch" },
  { value: "scanlines", label: "Scanlines" },
  { value: "concentric-rings", label: "Concentric Rings" },
  { value: "perspective-grid", label: "Perspective Grid" },
]

const ADJACENT_OPTIONS: Array<{ value: BackgroundAdjacentSource; label: string }> = [
  { value: "accent", label: "Accent" },
  { value: "secondary", label: "Secondary" },
  { value: "tertiary", label: "Tertiary" },
  { value: "custom", label: "Custom" },
]

const PREVIEW_OVERLAY_OPTIONS: Array<{ value: PreviewOverlayMode; label: string }> = [
  { value: "clean", label: "Clean" },
  { value: "hero", label: "Hero" },
  { value: "card", label: "Card" },
  { value: "shell", label: "Shell" },
]

const opaqueHex = (color: Tone) => formatTone({ ...color, opacity: 1 }, "hex").slice(0, 7)

function resolveColorSource(
  source: BackgroundAdjacentSource,
  customTone: Tone,
  colors: ModeColors,
  fallback: Tone,
): Tone {
  if (source === "accent") return colors.accent
  if (source === "secondary") return colors.secondary
  if (source === "tertiary") {
    return colors.graphs[2] ?? { ...colors.accent, hue: wrapHue(colors.accent.hue + 48), lightness: Math.min(0.88, colors.accent.lightness + 0.08) }
  }
  if (source === "custom") return customTone
  return fallback
}

function createBaseComposition(colors: ModeColors): BackgroundComposition {
  return {
    id: "ivory-silk-mesh",
    name: "Ivory Silk Mesh",
    category: "Shader",
    engine: "mesh-gradient",
    baseColor: { hue: colors.background.hue, lightness: colors.background.lightness, chroma: colors.background.chroma },
    adjacentSource: colors.background.adjacentSource ?? "accent",
    adjacentColor: colors.background.adjacentColor ?? { ...colors.secondary },
    tertiarySource: colors.background.tertiarySource ?? "secondary",
    tertiaryColor: colors.background.tertiaryColor ?? { ...(colors.graphs[2] ?? colors.secondary) },
    gradientAngle: 135,
    shaderShape: colors.background.shaderShape ?? "sphere",
    shaderType: colors.background.shaderType ?? "4x4",
    shaderSize: colors.background.shaderSize ?? 2,
    shaderSpeed: 0.05,
    shaderDistortion: 0.7,
    shaderSwirl: 0.45,
    shaderSoftness: 0.8,
    shaderNoise: 0.25,
    shaderOpacity: 0.82,
    image: colors.background.image ?? null,
    imageMode: colors.background.imageMode ?? "duotone",
    pattern: "none",
    patternOpacity: 0.28,
    patternSize: 24,
    patternRadialMask: true,
    glowOpacity: 0.14,
    auroraEnabled: false,
    auroraOpacity: 0.32,
    beamsEnabled: false,
    beamsOpacity: 0.35,
    vignetteStrength: 0.16,
    filmGrain: 0.08,
    floatingGeometry: false,
    interactiveSpotlight: false,
  }
}

function buildStudioTemplates(colors: ModeColors): BackgroundComposition[] {
  const base = createBaseComposition(colors)
  return [
    {
      ...base,
      id: "ivory-silk-mesh",
      name: "Ivory Silk Mesh",
      category: "Atmospheric",
      engine: "mesh-gradient",
      adjacentSource: "accent",
      tertiarySource: "secondary",
      shaderSpeed: 0.05,
      shaderDistortion: 0.65,
      shaderSwirl: 0.4,
      shaderOpacity: 0.76,
      filmGrain: 0.08,
      vignetteStrength: 0.14,
    },
    {
      ...base,
      id: "sage-dither-sphere",
      name: "Sage Dither Sphere",
      category: "Shader",
      engine: "dithering",
      shaderShape: "sphere",
      shaderType: "4x4",
      shaderSize: 2.4,
      shaderSpeed: 0.05,
      shaderOpacity: 0.85,
      adjacentSource: "accent",
      vignetteStrength: 0.12,
      filmGrain: 0,
    },
    {
      ...base,
      id: "botanical-grain-wave",
      name: "Botanical Grain Wave",
      category: "Shader",
      engine: "grain-gradient",
      shaderShape: "wave",
      shaderSpeed: 0.05,
      shaderSoftness: 0.85,
      shaderNoise: 0.32,
      adjacentSource: "accent",
      tertiarySource: "secondary",
      auroraEnabled: true,
      auroraOpacity: 0.22,
    },
    {
      ...base,
      id: "architectural-blueprint",
      name: "Architectural Blueprint",
      category: "Structural",
      engine: "plain",
      pattern: "cross-grid",
      patternOpacity: 0.34,
      patternSize: 28,
      patternRadialMask: false,
      glowOpacity: 0.2,
      floatingGeometry: true,
      vignetteStrength: 0.18,
    },
    {
      ...base,
      id: "editorial-dot-matrix",
      name: "Editorial Dot Matrix",
      category: "Structural",
      engine: "radial-gradient",
      adjacentSource: "secondary",
      pattern: "dot-grid",
      patternOpacity: 0.42,
      patternSize: 18,
      patternRadialMask: true,
      glowOpacity: 0.16,
      filmGrain: 0.06,
    },
    {
      ...base,
      id: "solaris-swirl",
      name: "Solaris Swirl",
      category: "Shader",
      engine: "dithering",
      shaderShape: "swirl",
      shaderType: "8x8",
      shaderSize: 2.0,
      shaderSpeed: 0.05,
      adjacentSource: "secondary",
      beamsEnabled: true,
      beamsOpacity: 0.32,
    },
    {
      ...base,
      id: "prism-spotlight",
      name: "Prism Spotlight",
      category: "Interactive",
      engine: "mesh-gradient",
      adjacentSource: "accent",
      tertiarySource: "tertiary",
      shaderSpeed: 0.04,
      pattern: "concentric-rings",
      patternOpacity: 0.26,
      interactiveSpotlight: true,
      vignetteStrength: 0.2,
    },
    {
      ...base,
      id: "horizon-perspective",
      name: "Horizon Perspective",
      category: "Structural",
      engine: "linear-gradient",
      gradientAngle: 180,
      adjacentSource: "accent",
      pattern: "perspective-grid",
      patternOpacity: 0.36,
      beamsEnabled: true,
      beamsOpacity: 0.28,
      glowOpacity: 0.28,
    },
    {
      ...base,
      id: "velvet-aurora",
      name: "Velvet Aurora Veil",
      category: "Atmospheric",
      engine: "radial-gradient",
      adjacentSource: "accent",
      tertiarySource: "tertiary",
      auroraEnabled: true,
      auroraOpacity: 0.48,
      vignetteStrength: 0.32,
      filmGrain: 0.12,
      floatingGeometry: true,
    },
    {
      ...base,
      id: "cybernetic-scanlines",
      name: "Precision Scanlines",
      category: "Structural",
      engine: "plain",
      pattern: "scanlines",
      patternOpacity: 0.3,
      patternSize: 16,
      patternRadialMask: false,
      glowOpacity: 0.22,
      vignetteStrength: 0.26,
    },
    {
      ...base,
      id: "conic-atelier",
      name: "Conic Atelier",
      category: "Atmospheric",
      engine: "conic-gradient",
      gradientAngle: 45,
      adjacentSource: "secondary",
      tertiarySource: "tertiary",
      pattern: "diagonal-hatch",
      patternOpacity: 0.16,
      patternSize: 20,
      filmGrain: 0.1,
    },
    {
      ...base,
      id: "topographic-ripple",
      name: "Topographic Ripple",
      category: "Shader",
      engine: "grain-gradient",
      shaderShape: "ripple",
      shaderSpeed: 0.05,
      adjacentSource: "secondary",
      tertiarySource: "accent",
      pattern: "concentric-rings",
      patternOpacity: 0.2,
      vignetteStrength: 0.18,
    },
  ]
}

const MAX_IMAGE_EDGE = 1400
function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Choose an image file"))
      return
    }
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(img.naturalWidth, img.naturalHeight))
        const w = Math.max(1, Math.round(img.naturalWidth * scale))
        const h = Math.max(1, Math.round(img.naturalHeight * scale))
        const canvas = document.createElement("canvas")
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext("2d")
        if (!ctx) throw new Error("Canvas unavailable")
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)
        URL.revokeObjectURL(url)
        resolve(canvas.toDataURL("image/jpeg", 0.82))
      } catch (err) {
        URL.revokeObjectURL(url)
        reject(err)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("Could not decode image"))
    }
    img.src = url
  })
}

function generateBackgroundCss(comp: BackgroundComposition, colors: ModeColors): string {
  const baseHex = opaqueHex(comp.baseColor)
  const adjHex = opaqueHex(resolveColorSource(comp.adjacentSource, comp.adjacentColor, colors, colors.accent))
  const tertHex = opaqueHex(resolveColorSource(comp.tertiarySource, comp.tertiaryColor, colors, colors.secondary))
  const lines = [
    `/* ${comp.name} — Generated by n_h Studio Backgrounds Builder */`,
    `.studio-custom-background {`,
    `  position: relative;`,
    `  background-color: ${baseHex};`,
  ]
  if (comp.engine === "linear-gradient") {
    lines.push(`  background-image: linear-gradient(${comp.gradientAngle}deg, ${baseHex}, color-mix(in oklab, ${adjHex} 45%, ${baseHex}), color-mix(in oklab, ${tertHex} 32%, ${baseHex}));`)
  } else if (comp.engine === "radial-gradient") {
    lines.push(`  background-image: radial-gradient(ellipse 80% 70% at 30% 25%, color-mix(in oklab, ${adjHex} 42%, transparent), transparent 68%), radial-gradient(ellipse 70% 60% at 80% 75%, color-mix(in oklab, ${tertHex} 36%, transparent), transparent 65%);`)
  } else if (comp.engine === "conic-gradient") {
    lines.push(`  background-image: conic-gradient(from ${comp.gradientAngle}deg at 50% 50%, ${baseHex}, color-mix(in oklab, ${adjHex} 38%, ${baseHex}), color-mix(in oklab, ${tertHex} 34%, ${baseHex}), ${baseHex});`)
  }
  lines.push(`}`)
  if (comp.pattern !== "none") {
    lines.push(``)
    lines.push(`/* Pattern layer: ${comp.pattern} (${Math.round(comp.patternOpacity * 100)}%, ${comp.patternSize}px) */`)
  }
  return lines.join("\n")
}

function generateBackgroundTsx(comp: BackgroundComposition, colors: ModeColors): string {
  const baseHex = opaqueHex(comp.baseColor)
  const adjHex = opaqueHex(resolveColorSource(comp.adjacentSource, comp.adjacentColor, colors, colors.accent))
  const tertHex = opaqueHex(resolveColorSource(comp.tertiarySource, comp.tertiaryColor, colors, colors.secondary))
  if (comp.engine === "mesh-gradient") {
    return `import { MeshGradient } from "@paper-design/shaders-react"\n\nexport function StudioBackground() {\n  return (\n    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: "${baseHex}" }}>\n      <MeshGradient\n        style={{ width: "100%", height: "100%", opacity: ${comp.shaderOpacity.toFixed(2)} }}\n        colors={["${baseHex}", "${adjHex}", "${tertHex}", "${baseHex}"]}\n        speed={${comp.shaderSpeed.toFixed(2)}}\n        distortion={${comp.shaderDistortion.toFixed(2)}}\n        swirl={${comp.shaderSwirl.toFixed(2)}}\n        scale={1}\n      />\n    </div>\n  )\n}\n`
  }
  if (comp.engine === "dithering") {
    return `import { Dithering } from "@paper-design/shaders-react"\n\nexport function StudioBackground() {\n  return (\n    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: "${baseHex}" }}>\n      <Dithering\n        style={{ width: "100%", height: "100%", opacity: ${comp.shaderOpacity.toFixed(2)} }}\n        colorBack="${baseHex}"\n        colorFront="${adjHex}"\n        shape="${comp.shaderShape}"\n        type="${comp.shaderType}"\n        size={${comp.shaderSize}}\n        speed={${comp.shaderSpeed.toFixed(2)}}\n      />\n    </div>\n  )\n}\n`
  }
  if (comp.engine === "grain-gradient") {
    return `import { GrainGradient } from "@paper-design/shaders-react"\n\nexport function StudioBackground() {\n  return (\n    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: "${baseHex}" }}>\n      <GrainGradient\n        style={{ width: "100%", height: "100%", opacity: ${comp.shaderOpacity.toFixed(2)} }}\n        colorBack="${baseHex}"\n        colors={["${adjHex}", "${tertHex}", "${adjHex}"]}\n        speed={${comp.shaderSpeed.toFixed(2)}}\n        softness={${comp.shaderSoftness.toFixed(2)}}\n        noise={${comp.shaderNoise.toFixed(2)}}\n      />\n    </div>\n  )\n}\n`
  }
  return `export function StudioBackground() {\n  return (\n    <div\n      className="relative h-full w-full overflow-hidden"\n      style={{\n        backgroundColor: "${baseHex}",\n        backgroundImage: "radial-gradient(ellipse 80% 70% at 30% 25%, ${adjHex}55, transparent 68%), radial-gradient(ellipse 70% 60% at 80% 75%, ${tertHex}44, transparent 65%)",\n      }}\n    />\n  )\n}\n`
}

function BackgroundStageRenderer({
  comp,
  colors,
  paused,
  mini = false,
  pointerPos,
}: {
  comp: BackgroundComposition
  colors: ModeColors
  paused: boolean
  mini?: boolean
  pointerPos?: { x: number; y: number }
}) {
  const baseHex = opaqueHex(comp.baseColor)
  const frontTone = resolveColorSource(comp.adjacentSource, comp.adjacentColor, colors, colors.accent)
  const tertTone = resolveColorSource(comp.tertiarySource, comp.tertiaryColor, colors, colors.secondary)
  const frontHex = opaqueHex(frontTone)
  const tertHex = opaqueHex(tertTone)
  const tiltedHex = opaqueHex({ ...frontTone, hue: wrapHue(frontTone.hue + 48), lightness: Math.min(0.88, frontTone.lightness + 0.08) })
  const speed = paused ? 0 : comp.shaderSpeed

  const renderBase = () => {
    if (mini) {
      // Lightweight high-fidelity CSS approximation for sidebar template cards so 12 cards never spawn 12 WebGL contexts!
      if (comp.engine === "dithering") {
        return (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: baseHex,
              backgroundImage: `radial-gradient(circle at 50% 50%, ${frontHex} 1.5px, transparent 1.5px), radial-gradient(circle at 50% 50%, color-mix(in oklab, ${frontHex} 45%, transparent), transparent 62%)`,
              backgroundSize: "7px 7px, 100% 100%",
              opacity: comp.shaderOpacity,
            }}
          />
        )
      }
      if (comp.engine === "mesh-gradient" || comp.engine === "grain-gradient") {
        return (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: baseHex,
              backgroundImage: `radial-gradient(circle at 22% 28%, ${frontHex}, transparent 58%), radial-gradient(circle at 78% 72%, ${tertHex}, transparent 58%), radial-gradient(circle at 65% 22%, ${tiltedHex}, transparent 52%)`,
              opacity: comp.shaderOpacity,
            }}
          />
        )
      }
    }

    const common = { minPixelRatio: 0.5, maxPixelCount: 1_800_000, style: { width: "100%", height: "100%" } }
    if (comp.engine === "dithering") {
      return (
        <div className="absolute inset-0" style={{ opacity: comp.shaderOpacity }}>
          <Dithering
            {...common}
            colorBack={baseHex}
            colorFront={frontHex}
            shape={comp.shaderShape}
            type={comp.shaderType}
            size={comp.shaderSize}
            speed={speed}
            scale={1}
          />
        </div>
      )
    }
    if (comp.engine === "image-dithering") {
      return (
        <div className="absolute inset-0" style={{ opacity: comp.shaderOpacity }}>
          {comp.image ? (
            <ImageDithering
              {...common}
              key={comp.imageMode}
              image={comp.image}
              colorBack={baseHex}
              colorFront={frontHex}
              colorHighlight={tertHex}
              type={comp.shaderType}
              size={Math.max(1, comp.shaderSize)}
              colorSteps={comp.imageMode === "original" ? 4 : 2}
              originalColors={comp.imageMode === "original"}
              speed={speed}
              fit="cover"
              scale={1}
            />
          ) : (
            <div
              className="h-full w-full"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${frontHex}, transparent 55%), radial-gradient(circle at 75% 65%, ${tertHex}, transparent 55%), ${baseHex}`,
              }}
            />
          )}
        </div>
      )
    }
    if (comp.engine === "mesh-gradient") {
      return (
        <div className="absolute inset-0" style={{ opacity: comp.shaderOpacity }}>
          <MeshGradient
            {...common}
            colors={[baseHex, frontHex, tertHex, tiltedHex, baseHex]}
            speed={speed}
            distortion={comp.shaderDistortion}
            swirl={comp.shaderSwirl}
            grainMixer={comp.filmGrain}
            grainOverlay={comp.filmGrain * 1.2}
            scale={1}
          />
        </div>
      )
    }
    if (comp.engine === "grain-gradient") {
      const grainShape =
        comp.shaderShape === "dots" ? "dots"
          : comp.shaderShape === "wave" ? "wave"
            : comp.shaderShape === "ripple" ? "ripple"
              : comp.shaderShape === "sphere" ? "sphere"
                : comp.shaderShape === "swirl" ? "blob"
                  : comp.shaderShape === "warp" ? "truchet"
                    : "corners"
      return (
        <div className="absolute inset-0" style={{ opacity: comp.shaderOpacity }}>
          <GrainGradient
            {...common}
            colorBack={baseHex}
            colors={[frontHex, tertHex, tiltedHex, frontHex]}
            speed={speed}
            shape={grainShape}
            softness={comp.shaderSoftness}
            intensity={0.38}
            noise={comp.shaderNoise}
            scale={1}
          />
        </div>
      )
    }
    if (comp.engine === "linear-gradient") {
      return (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(${comp.gradientAngle}deg, ${baseHex}, color-mix(in oklab, ${frontHex} 42%, ${baseHex}), color-mix(in oklab, ${tertHex} 34%, ${baseHex}))`,
          }}
        />
      )
    }
    if (comp.engine === "radial-gradient") {
      return (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(ellipse 80% 70% at 28% 24%, color-mix(in oklab, ${frontHex} 45%, transparent), transparent 68%), radial-gradient(ellipse 70% 60% at 78% 76%, color-mix(in oklab, ${tertHex} 38%, transparent), transparent 65%)`,
          }}
        />
      )
    }
    if (comp.engine === "conic-gradient") {
      return (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `conic-gradient(from ${comp.gradientAngle}deg at 50% 50%, ${baseHex}, color-mix(in oklab, ${frontHex} 38%, ${baseHex}), color-mix(in oklab, ${tertHex} 34%, ${baseHex}), ${baseHex})`,
          }}
        />
      )
    }
    return null
  }

  const renderPattern = () => {
    if (comp.pattern === "none") return null
    const sz = Math.max(6, comp.patternSize)
    const ink = "var(--ui-ink)"
    const maskStyle = comp.patternRadialMask
      ? {
          maskImage: "radial-gradient(ellipse 72% 72% at 50% 50%, black 40%, transparent 94%)",
          WebkitMaskImage: "radial-gradient(ellipse 72% 72% at 50% 50%, black 40%, transparent 94%)",
        }
      : {}

    if (comp.pattern === "dot-grid") {
      return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${ink} 1.25px, transparent 1.25px)`,
            backgroundSize: `${sz}px ${sz}px`,
            opacity: comp.patternOpacity,
            ...maskStyle,
          }}
        />
      )
    }
    if (comp.pattern === "cross-grid") {
      return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to right, ${ink} 1px, transparent 1px), linear-gradient(to bottom, ${ink} 1px, transparent 1px)`,
            backgroundSize: `${sz}px ${sz}px`,
            opacity: comp.patternOpacity * 0.65,
            ...maskStyle,
          }}
        />
      )
    }
    if (comp.pattern === "diagonal-hatch") {
      return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, ${ink} 0 1px, transparent 1px ${sz}px)`,
            opacity: comp.patternOpacity * 0.55,
            ...maskStyle,
          }}
        />
      )
    }
    if (comp.pattern === "scanlines") {
      return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `repeating-linear-gradient(to bottom, ${ink} 0 1px, transparent 1px ${Math.max(4, Math.round(sz * 0.35))}px)`,
            opacity: comp.patternOpacity * 0.5,
            ...maskStyle,
          }}
        />
      )
    }
    if (comp.pattern === "concentric-rings") {
      return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `repeating-radial-gradient(circle at 50% 50%, transparent 0 ${sz * 1.4}px, ${ink} ${sz * 1.4}px ${sz * 1.4 + 1}px)`,
            opacity: comp.patternOpacity * 0.55,
            ...maskStyle,
          }}
        />
      )
    }
    // perspective-grid
    return (
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] overflow-hidden"
        style={{ perspective: "360px", opacity: comp.patternOpacity }}
      >
        <div
          className="h-[180%] w-full origin-top"
          style={{
            transform: "rotateX(62deg)",
            backgroundImage: `linear-gradient(to right, ${ink} 1px, transparent 1px), linear-gradient(to bottom, ${ink} 1px, transparent 1px)`,
            backgroundSize: `${sz * 1.4}px ${sz * 1.4}px`,
            maskImage: "linear-gradient(to bottom, transparent 0%, black 35%, black 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 35%, black 100%)",
          }}
        />
      </div>
    )
  }

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: baseHex }}>
      {renderBase()}

      {/* Ambient Top Glow */}
      {comp.glowOpacity > 0 ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 75% 50% at 50% 0%, color-mix(in oklab, ${frontHex} 42%, transparent), transparent 72%)`,
            opacity: comp.glowOpacity,
          }}
        />
      ) : null}

      {/* Aurora Veil */}
      {comp.auroraEnabled ? (
        <div
          className="pointer-events-none absolute -inset-12 blur-3xl"
          style={{
            background: `linear-gradient(115deg, color-mix(in oklab, ${frontHex} 45%, transparent) 12%, color-mix(in oklab, ${tertHex} 42%, transparent) 48%, color-mix(in oklab, ${tiltedHex} 38%, transparent) 84%)`,
            opacity: comp.auroraOpacity,
          }}
        />
      ) : null}

      {/* Volumetric Beams */}
      {comp.beamsEnabled ? (
        <svg viewBox="0 0 800 480" className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" style={{ opacity: comp.beamsOpacity }}>
          <defs>
            <linearGradient id="bg-builder-beam" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={frontHex} stopOpacity="0" />
              <stop offset="50%" stopColor={frontHex} stopOpacity="0.6" />
              <stop offset="100%" stopColor={tertHex} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`M ${-60 + i * 165},-20 Q ${160 + i * 110},220 ${280 + i * 145},500`}
              fill="none"
              stroke="url(#bg-builder-beam)"
              strokeWidth={mini ? 3 : 2 + (i % 3)}
            />
          ))}
        </svg>
      ) : null}

      {renderPattern()}

      {/* Floating Geometric Elements */}
      {comp.floatingGeometry ? (
        <svg viewBox="0 0 800 500" className="pointer-events-none absolute inset-0 h-full w-full opacity-25" preserveAspectRatio="xMidYMid slice">
          <circle cx="150" cy="120" r="78" fill="none" stroke={frontHex} strokeWidth="1.2" />
          <circle cx="670" cy="370" r="110" fill="none" stroke={tertHex} strokeWidth="1.2" strokeDasharray="4 6" />
          <rect x="570" y="75" width="96" height="96" rx="16" fill="none" stroke={frontHex} strokeWidth="1" transform="rotate(14 618 123)" />
          <line x1="90" y1="390" x2="260" y2="390" stroke={frontHex} strokeWidth="1" />
        </svg>
      ) : null}

      {/* Interactive Cursor Spotlight */}
      {comp.interactiveSpotlight && pointerPos && !mini ? (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(360px circle at ${pointerPos.x}% ${pointerPos.y}%, color-mix(in oklab, ${frontHex} 26%, transparent), transparent 70%)`,
          }}
        />
      ) : null}

      {/* Fine Film Grain */}
      {comp.filmGrain > 0 ? (
        <div
          className="pointer-events-none absolute inset-0 mix-blend-overlay"
          style={{
            opacity: comp.filmGrain,
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      ) : null}

      {/* Edge Vignette */}
      {comp.vignetteStrength > 0 ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 75% 75% at 50% 50%, transparent 45%, color-mix(in oklab, var(--ui-ink) ${Math.round(comp.vignetteStrength * 48)}%, transparent) 100%)`,
          }}
        />
      ) : null}
    </div>
  )
}

export function BackgroundsBuilder({
  activeTheme,
  dark,
  onToggleDark,
  workbenchOpen,
  onToggleWorkbench,
  onUpdateShell,
  onApplyToTheme,
  showShellToggles = false,
  sidebarHidden = false,
  onOpenSidebar,
}: {
  activeTheme: ThemeParams
  dark: boolean
  onToggleDark: () => void
  workbenchOpen: boolean
  onToggleWorkbench: () => void
  onUpdateShell?: (patch: Partial<ShellSettings>) => void
  onApplyToTheme: (patch: {
    baseColor: Tone
    variant: BackgroundVariant
    adjacentSource: BackgroundAdjacentSource
    adjacentColor: Tone
    tertiarySource: BackgroundAdjacentSource
    tertiaryColor: Tone
    shaderShape: ShaderShape
    shaderType: DitherType
    shaderSize: number
    shaderSpeed: number
    patternOpacity: number
    gridSize: number
    glowOpacity: number
    image: string | null
    imageMode: ImageColorMode
  }) => void
  showShellToggles?: boolean
  sidebarHidden?: boolean
  onOpenSidebar?: () => void
}) {
  const colors = activeTheme.colors[dark ? "dark" : "light"]
  const templates = useMemo(() => buildStudioTemplates(colors), [colors])

  const [history, setHistory] = useState<BackgroundComposition[]>(() => [templates[0]!])
  const [historyIdx, setHistoryIdx] = useState(0)
  const comp = history[historyIdx] ?? templates[0]!

  const [leftOpen, setLeftOpen] = useState(true)
  const [leftTab, setLeftTab] = useState<"templates" | "layers">("templates")
  const [inspectorOpen, setInspectorOpen] = useState(true)
  const [templateQuery, setTemplateQuery] = useState("")
  const [breakpoint, setBreakpoint] = useState<"lg" | "md" | "sm">("lg")
  const [overlayMode, setOverlayMode] = useState<PreviewOverlayMode>("hero")
  const [paused, setPaused] = useState(false)
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number }>({ x: 50, y: 45 })
  const [templateMenuOpen, setTemplateMenuOpen] = useState(false)
  const [undoMenuOpen, setUndoMenuOpen] = useState(false)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const [imageError, setImageError] = useState("")
  const stageRef = useRef<HTMLDivElement | null>(null)

  const flashToast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2200)
  }, [])

  const updateComp = useCallback(
    (patch: Partial<BackgroundComposition>) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1)
        const next = { ...sliced[sliced.length - 1]!, ...patch }
        return [...sliced.slice(-40), next]
      })
      setHistoryIdx((idx) => Math.min(idx + 1, 40))
    },
    [historyIdx],
  )

  const applyTemplate = (tpl: BackgroundComposition) => {
    setHistory((prev) => [...prev.slice(0, historyIdx + 1).slice(-40), { ...tpl }])
    setHistoryIdx((idx) => Math.min(idx + 1, 40))
    flashToast(`Loaded ${tpl.name}`)
  }

  const handleShuffleTemplate = () => {
    const others = templates.filter((t) => t.id !== comp.id)
    const pick = others[Math.floor(Math.random() * others.length)] ?? templates[0]!
    applyTemplate(pick)
  }

  const handleApplyToStudioTheme = () => {
    const mappedVariant: BackgroundVariant =
      comp.engine === "dithering" || comp.engine === "image-dithering" || comp.engine === "mesh-gradient" || comp.engine === "grain-gradient"
        ? comp.engine
        : comp.pattern === "dot-grid"
          ? "dot-grid"
          : comp.pattern === "cross-grid"
            ? "cross-grid"
            : comp.pattern === "scanlines"
              ? "scanlines"
              : "plain"

    onApplyToTheme({
      baseColor: comp.baseColor,
      variant: mappedVariant,
      adjacentSource: comp.adjacentSource,
      adjacentColor: comp.adjacentColor,
      tertiarySource: comp.tertiarySource,
      tertiaryColor: comp.tertiaryColor,
      shaderShape: comp.shaderShape,
      shaderType: comp.shaderType,
      shaderSize: comp.shaderSize,
      shaderSpeed: comp.shaderSpeed,
      patternOpacity: comp.engine === "plain" ? comp.patternOpacity : comp.shaderOpacity,
      gridSize: comp.patternSize,
      glowOpacity: comp.glowOpacity,
      image: comp.image,
      imageMode: comp.imageMode,
    })
    flashToast("Applied background to Studio theme")
  }

  const copyPayload = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      flashToast(`Copied ${label}`)
    } catch {
      flashToast(`Unable to copy ${label}`)
    }
  }

  const filteredTemplates = templateQuery.trim()
    ? templates.filter(
        (t) =>
          t.name.toLowerCase().includes(templateQuery.trim().toLowerCase()) ||
          t.category.toLowerCase().includes(templateQuery.trim().toLowerCase()) ||
          t.engine.toLowerCase().includes(templateQuery.trim().toLowerCase()),
      )
    : templates

  const isShaderEngine =
    comp.engine === "dithering" ||
    comp.engine === "image-dithering" ||
    comp.engine === "mesh-gradient" ||
    comp.engine === "grain-gradient"

  const canUndoBg = historyIdx > 0
  const canRedoBg = historyIdx < history.length - 1
  const stageWidth = breakpoint === "lg" ? "100%" : breakpoint === "md" ? "768px" : "410px"

  return (
    <div className="studio-builder-root" data-builder-mode="backgrounds">
      {/* Full-Height Left Sidebar: Studio Templates + Layer Stack */}
      {leftOpen ? (
        <aside
          className="studio-builder-panel studio-builder-panel--left shrink-0"
          style={{ width: "var(--ui-shell-builder-elements-width, 268px)" }}
          aria-label="Background templates and layers"
        >
          <div className="flex flex-col gap-2.5 px-2.5 pt-2.5 pb-2">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <Popover.Root open={templateMenuOpen} onOpenChange={setTemplateMenuOpen}>
                <Popover.Trigger
                  type="button"
                  aria-label="Background template menu"
                  className="hover:bg-[var(--ui-control-hover-bg)] relative flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-full py-1 pr-2.5 pl-1 text-left transition-colors outline-none"
                >
                  <span className="bg-primary/12 text-primary flex size-6.5 shrink-0 items-center justify-center rounded-full">
                    <Palette className="size-3.5" />
                  </span>
                  <span className="text-foreground truncate text-xs font-medium">{comp.name}</span>
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="right" align="start" sideOffset={10} className="isolate z-[80]">
                    <Popover.Popup
                      aria-label="Background templates menu"
                      className="border-border bg-[var(--popover)] text-popover-foreground w-64 rounded-[var(--ui-radius-panel)] border p-1.5 shadow-[var(--shadow-md)] outline-none"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          handleShuffleTemplate()
                          setTemplateMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <Shuffle className="text-muted-foreground size-3.5" />
                        Random Studio Template
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleApplyToStudioTheme()
                          setTemplateMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <Wand2 className="text-muted-foreground size-3.5" />
                        Apply to Active Theme
                      </button>
                      <div className="bg-border my-1.5 h-px" />
                      <div className="text-muted-foreground px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase">
                        Studio Templates
                      </div>
                      <div className="flex max-h-56 flex-col gap-0.5 overflow-y-auto">
                        {templates.map((tpl) => {
                          const active = tpl.id === comp.id
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => {
                                applyTemplate(tpl)
                                setTemplateMenuOpen(false)
                              }}
                              className={
                                "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors " +
                                (active
                                  ? "bg-[var(--ui-control-active-bg)] text-foreground font-medium"
                                  : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]")
                              }
                            >
                              <span className="truncate">{tpl.name}</span>
                              {active ? <Check className="text-primary size-3.5 shrink-0" /> : null}
                            </button>
                          )
                        })}
                      </div>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>

              <button
                type="button"
                onClick={() => setLeftOpen(false)}
                aria-label="Close templates panel"
                title="Close templates panel"
                className="studio-icon-button size-7 shrink-0"
              >
                <PanelLeftClose className="size-4" />
              </button>
            </div>

            <StudioSmoothTabs
              tabs={SIDEBAR_TABS}
              activeTabKey={leftTab}
              onSelect={(key) => setLeftTab(key as "templates" | "layers")}
              ariaLabel="Backgrounds sidebar views"
            />

            {leftTab === "templates" ? (
              <div className="border-border/60 bg-muted/65 focus-within:border-primary/50 focus-within:bg-background focus-within:ring-primary/20 flex h-9 w-full min-w-0 items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 transition-all focus-within:ring-2">
                <Search className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={templateQuery}
                  onChange={(e) => setTemplateQuery(e.target.value)}
                  placeholder="Filter templates..."
                  aria-label="Filter background templates"
                  className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-xs font-medium outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                {templateQuery ? (
                  <button
                    type="button"
                    aria-label="Clear filter"
                    onClick={() => setTemplateQuery("")}
                    className="text-muted-foreground hover:text-foreground inline-flex size-5 items-center justify-center rounded-full"
                  >
                    <X className="size-3" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="studio-builder-panel-body px-2.5 pt-1 pb-3">
            {leftTab === "templates" ? (
              <div className="flex flex-col gap-2">
                {filteredTemplates.map((tpl) => {
                  const active = tpl.id === comp.id
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      data-bg-template={tpl.id}
                      className={
                        "group flex flex-col gap-1.5 overflow-hidden rounded-[var(--ui-radius-panel)] border p-1.5 text-left transition-all cursor-pointer " +
                        (active
                          ? "border-primary bg-[var(--ui-control-active-bg)] shadow-[var(--shadow-xs)]"
                          : "border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] hover:border-primary/50 hover:bg-[var(--ui-control-hover-bg)]")
                      }
                    >
                      <div className="border-[var(--ui-divider)] h-20 w-full overflow-hidden rounded-[var(--ui-radius-control)] border">
                        <BackgroundStageRenderer comp={tpl} colors={colors} paused mini />
                      </div>
                      <div className="flex items-center justify-between gap-2 px-1 pb-0.5">
                        <span className="truncate text-xs font-medium">{tpl.name}</span>
                        <span className="text-muted-foreground font-mono text-[10px]">{tpl.category}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col gap-3 p-1 text-xs">
                <div className="border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] flex flex-col gap-2.5 rounded-[var(--ui-radius-panel)] border p-3">
                  <span className="workbench-label text-muted-foreground">Active Layers</span>
                  <div className="flex items-center justify-between py-0.5">
                    <span>Base Engine</span>
                    <Badge variant="outline" className="font-mono text-[10px]">{comp.engine}</Badge>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span>Pattern Overlay</span>
                    <Badge variant="outline" className="font-mono text-[10px]">{comp.pattern}</Badge>
                  </div>
                </div>

                <div className="border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] flex flex-col gap-2 rounded-[var(--ui-radius-panel)] border p-3">
                  <span className="workbench-label text-muted-foreground">Atmospheric Effects</span>
                  <SwitchField label="Aurora veil" checked={comp.auroraEnabled} onChange={(auroraEnabled) => updateComp({ auroraEnabled })} />
                  <SwitchField label="Volumetric beams" checked={comp.beamsEnabled} onChange={(beamsEnabled) => updateComp({ beamsEnabled })} />
                  <SwitchField label="Floating geometry" checked={comp.floatingGeometry} onChange={(floatingGeometry) => updateComp({ floatingGeometry })} />
                  <SwitchField label="Cursor spotlight" checked={comp.interactiveSpotlight} onChange={(interactiveSpotlight) => updateComp({ interactiveSpotlight })} />
                </div>
              </div>
            )}
          </div>

          {activeTheme.shell.resizing.panel && onUpdateShell ? (
            <EdgeResize
              axis="vertical"
              edge="right"
              label="Resize backgrounds panel"
              value={activeTheme.shell.builderElementsWidth}
              min={CONTROL_RANGES.shell.builderElementsWidth.min}
              max={CONTROL_RANGES.shell.builderElementsWidth.max}
              onChange={(builderElementsWidth) => onUpdateShell({ builderElementsWidth })}
            />
          ) : null}
        </aside>
      ) : null}

      {/* Center Canvas Column */}
      <div className="studio-builder-main @container">
        <header className="studio-builder-header">
          {/* Left Header */}
          <div className="flex min-w-0 items-center gap-1.5">
            {sidebarHidden ? (
              <>
                <a
                  href="#/"
                  aria-label="n_h home"
                  className="inline-flex shrink-0 items-center text-foreground transition-opacity hover:opacity-80"
                >
                  <NavinHillLogo className="h-[18px] w-[31px]" />
                </a>
                <button
                  type="button"
                  onClick={onOpenSidebar}
                  aria-label="Open sidebar"
                  title="Open sidebar"
                  className="studio-icon-button"
                >
                  <PanelLeftOpen className="size-4" />
                </button>
                <span className="bg-[var(--ui-divider)] mx-0.5 h-4 w-px shrink-0" aria-hidden="true" />
              </>
            ) : null}

            <button
              type="button"
              onClick={() => setLeftOpen((v) => !v)}
              data-active={leftOpen ? "true" : "false"}
              aria-pressed={leftOpen}
              aria-label="Toggle templates panel"
              title="Templates & Layers"
              className="studio-icon-button"
            >
              <PanelLeft className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              title={paused ? "Resume motion" : "Pause motion"}
              className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] text-foreground hover:bg-[var(--ui-control-hover-bg)] inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--ui-radius-control)] border px-2.5 text-xs font-medium transition-colors"
            >
              {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
              <span className="hidden @[760px]:inline">{paused ? "Paused" : "Live"}</span>
            </button>

            <button
              type="button"
              onClick={handleApplyToStudioTheme}
              title="Apply background settings to active Studio theme"
              className="bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)] hover:bg-[var(--ui-button-hover-bg)] inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--ui-radius-control)] px-2.5 text-xs font-medium transition-colors"
            >
              <Wand2 className="size-3.5" />
              <span className="hidden @[900px]:inline">Apply to Theme</span>
            </button>
          </div>

          {/* Center Controls: Viewport + Preview Overlay Mode */}
          <div className="flex items-center justify-self-center gap-1.5">
            <div
              className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] inline-flex h-8 shrink-0 items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5"
              role="group"
              aria-label="Viewport size"
            >
              {(
                [
                  ["lg", Laptop, "Desktop"],
                  ["md", Tablet, "Tablet"],
                  ["sm", Smartphone, "Mobile"],
                ] as const
              ).map(([bp, Icon, label]) => (
                <button
                  key={bp}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-pressed={breakpoint === bp}
                  onClick={() => setBreakpoint(bp)}
                  className={
                    "inline-flex size-7 shrink-0 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] transition-colors " +
                    (breakpoint === bp
                      ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                      : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                  }
                >
                  <Icon className="size-3.5" />
                </button>
              ))}
            </div>

            <div
              className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] inline-flex h-8 shrink-0 items-center gap-0.5 rounded-[var(--ui-radius-control)] border p-0.5"
              role="group"
              aria-label="Preview overlay"
            >
              {PREVIEW_OVERLAY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={overlayMode === opt.value}
                  onClick={() => setOverlayMode(opt.value)}
                  className={
                    "inline-flex h-7 items-center justify-center rounded-[calc(var(--ui-radius-control)-2px)] px-2.5 text-xs font-medium transition-colors " +
                    (overlayMode === opt.value
                      ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                      : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Header Controls: Undo Split + Export Split + Inspector + Shell Toggles */}
          <div className="flex shrink-0 items-center justify-self-end gap-1.5">
            <div
              role="group"
              aria-label="History actions"
              className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] inline-flex h-8 shrink-0 items-center divide-x divide-[var(--ui-divider)] overflow-hidden rounded-[var(--ui-radius-control)] border"
            >
              <button
                type="button"
                disabled={!canUndoBg}
                onClick={() => setHistoryIdx((i) => Math.max(0, i - 1))}
                aria-label="Undo"
                title="Undo"
                className="text-foreground hover:bg-[var(--ui-control-hover-bg)] inline-flex h-full cursor-pointer items-center justify-center px-2.5 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-35"
              >
                <Undo2 className="size-3.5" />
              </button>
              <Popover.Root open={undoMenuOpen} onOpenChange={setUndoMenuOpen}>
                <Popover.Trigger
                  type="button"
                  aria-label="More history actions"
                  className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex h-full w-6.5 cursor-pointer items-center justify-center transition-colors"
                >
                  <MoreHorizontal className="size-3.5" />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="bottom" align="end" sideOffset={6} className="isolate z-[80]">
                    <Popover.Popup className="border-border bg-[var(--popover)] text-popover-foreground w-44 rounded-[var(--ui-radius-panel)] border p-1 shadow-[var(--shadow-md)] outline-none">
                      <button
                        type="button"
                        disabled={!canRedoBg}
                        onClick={() => {
                          setHistoryIdx((i) => Math.min(history.length - 1, i + 1))
                          setUndoMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium disabled:pointer-events-none disabled:opacity-40"
                      >
                        <Shuffle className="text-muted-foreground size-3.5" />
                        Redo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleShuffleTemplate()
                          setUndoMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <Sparkles className="text-muted-foreground size-3.5" />
                        Shuffle Template
                      </button>
                      <div className="bg-border my-1 h-px" />
                      <button
                        type="button"
                        onClick={() => {
                          applyTemplate(templates[0]!)
                          setUndoMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <RotateCcw className="text-muted-foreground size-3.5" />
                        Reset Default
                      </button>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            </div>

            <div
              role="group"
              aria-label="Export background"
              className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] inline-flex h-8 shrink-0 items-center divide-x divide-[var(--ui-divider)] overflow-hidden rounded-[var(--ui-radius-control)] border"
            >
              <button
                type="button"
                onClick={() => void copyPayload(generateBackgroundTsx(comp, colors), "React TSX")}
                aria-label="Export React TSX"
                title="Copy React TSX component"
                className="text-foreground hover:bg-[var(--ui-control-hover-bg)] inline-flex h-full cursor-pointer items-center gap-1.5 px-2.5 text-xs font-medium transition-colors"
              >
                <Share className="size-3.5 shrink-0" />
                <span className="hidden @[960px]:inline">Export</span>
              </button>
              <Popover.Root open={exportMenuOpen} onOpenChange={setExportMenuOpen}>
                <Popover.Trigger
                  type="button"
                  aria-label="More export formats"
                  className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex h-full w-6.5 cursor-pointer items-center justify-center transition-colors"
                >
                  <MoreHorizontal className="size-3.5" />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="bottom" align="end" sideOffset={6} className="isolate z-[80]">
                    <Popover.Popup className="border-border bg-[var(--popover)] text-popover-foreground w-48 rounded-[var(--ui-radius-panel)] border p-1 shadow-[var(--shadow-md)] outline-none">
                      <button
                        type="button"
                        onClick={() => {
                          void copyPayload(generateBackgroundTsx(comp, colors), "React TSX")
                          setExportMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <Code2 className="text-muted-foreground size-3.5" />
                        Copy React TSX
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void copyPayload(generateBackgroundCss(comp, colors), "CSS")
                          setExportMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <Copy className="text-muted-foreground size-3.5" />
                        Copy CSS Snippet
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void copyPayload(JSON.stringify(comp, null, 2), "JSON Spec")
                          setExportMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <Copy className="text-muted-foreground size-3.5" />
                        Copy JSON Spec
                      </button>
                      <div className="bg-border my-1 h-px" />
                      <button
                        type="button"
                        onClick={() => {
                          handleApplyToStudioTheme()
                          setExportMenuOpen(false)
                        }}
                        className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium"
                      >
                        <Wand2 className="text-muted-foreground size-3.5" />
                        Apply to Studio Theme
                      </button>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            </div>

            <span className="bg-[var(--ui-divider)] mx-0.5 h-4 w-px shrink-0" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setInspectorOpen((v) => !v)}
              data-active={inspectorOpen ? "true" : "false"}
              aria-pressed={inspectorOpen}
              aria-label="Toggle inspector panel"
              title="Inspector panel"
              className="studio-icon-button"
            >
              <PanelRight className="size-4" />
            </button>

            {showShellToggles ? (
              <>
                <span className="bg-[var(--ui-divider)] mx-0.5 h-4 w-px shrink-0" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onToggleDark}
                  aria-pressed={dark}
                  aria-label={dark ? "Use light mode" : "Use dark mode"}
                  className="studio-icon-button"
                >
                  {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </button>
                <button
                  type="button"
                  onClick={onToggleWorkbench}
                  aria-label="Open workbench"
                  aria-pressed={workbenchOpen}
                  data-active={workbenchOpen ? "true" : "false"}
                  className="studio-icon-button"
                >
                  <SlidersHorizontal className="size-4" />
                </button>
              </>
            ) : null}
          </div>
        </header>

        {/* Live Full-Bleed Background Composition Stage */}
        <section className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden p-4">
          <div
            ref={stageRef}
            onPointerMove={(e) => {
              if (!comp.interactiveSpotlight || !stageRef.current) return
              const rect = stageRef.current.getBoundingClientRect()
              setPointerPos({
                x: Math.round(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100),
                y: Math.round(((e.clientY - rect.top) / Math.max(1, rect.height)) * 100),
              })
            }}
            style={{ width: stageWidth, maxWidth: "100%" }}
            className="border-[var(--ui-divider)] relative h-full min-h-[420px] overflow-hidden rounded-[var(--ui-radius-shell)] border shadow-[var(--shadow-md)] transition-[width] duration-200"
          >
            <Suspense fallback={null}>
              <BackgroundStageRenderer comp={comp} colors={colors} paused={paused} pointerPos={pointerPos} />
            </Suspense>

            {/* Sample UI Overlays to verify legibility & surface contrast */}
            {overlayMode === "hero" ? (
              <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 p-8 text-center">
                <Badge variant="outline" className="bg-[var(--ui-panel)]/85 backdrop-blur-md">
                  {comp.category} · {comp.engine}
                </Badge>
                <h2 className="font-heading max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
                  {comp.name}
                </h2>
                <p className="text-foreground/75 max-w-md text-sm leading-relaxed">
                  Calibrated speed {comp.shaderSpeed.toFixed(2)} with theme-reactive tokens, layered patterns, and atmospheric depth.
                </p>
                <div className="pointer-events-auto flex items-center gap-2 pt-1">
                  <Button size="sm" onClick={handleApplyToStudioTheme}>Apply to Theme</Button>
                  <Button size="sm" variant="outline" className="bg-[var(--ui-panel)]/75 backdrop-blur-md" onClick={handleShuffleTemplate}>
                    Next Template
                  </Button>
                </div>
              </div>
            ) : overlayMode === "card" ? (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6">
                <div className="border-[var(--ui-divider)] bg-[var(--ui-panel)]/85 pointer-events-auto w-full max-w-md rounded-[var(--ui-radius-shell)] border p-6 shadow-[var(--shadow-lg)] backdrop-blur-md">
                  <div className="workbench-label text-muted-foreground mb-1">Surface Contrast Preview</div>
                  <h3 className="font-heading text-xl font-semibold">{comp.name}</h3>
                  <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                    Evaluate how your floating 90% solidity panels, dividers, and typography read over this live background composition.
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                    <span className="font-mono text-[11px] text-muted-foreground">Speed {comp.shaderSpeed.toFixed(2)}</span>
                    <Button size="sm" onClick={handleApplyToStudioTheme}>Use Background</Button>
                  </div>
                </div>
              </div>
            ) : overlayMode === "shell" ? (
              <div className="pointer-events-none absolute inset-0 z-10 flex gap-3 p-4">
                <div className="border-[var(--ui-divider)] bg-[var(--ui-panel)] hidden w-44 shrink-0 flex-col gap-2 rounded-[var(--ui-radius-shell)] border p-3 shadow-[var(--shadow-md)] sm:flex">
                  <div className="workbench-label text-muted-foreground px-1">Sidebar</div>
                  <div className="bg-primary text-primary-foreground rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs font-medium">Overview</div>
                  <div className="text-foreground/75 px-2.5 py-1 text-xs">Analytics</div>
                  <div className="text-foreground/75 px-2.5 py-1 text-xs">Settings</div>
                </div>
                <div className="border-[var(--ui-divider)] bg-[var(--ui-panel)] flex min-w-0 flex-1 flex-col gap-3 rounded-[var(--ui-radius-shell)] border p-4 shadow-[var(--shadow-md)]">
                  <div className="flex items-center justify-between border-b border-border pb-2.5">
                    <span className="font-heading text-sm font-semibold">{comp.name}</span>
                    <Badge variant="secondary" className="text-[10px]">Floating Shell</Badge>
                  </div>
                  <div className="grid flex-1 grid-cols-2 gap-3">
                    <div className="border-border bg-[var(--ui-card-section-bg)] rounded-[var(--ui-radius-panel)] border p-3">
                      <div className="workbench-label text-muted-foreground">Solidity</div>
                      <div className="mt-1 font-mono text-lg font-semibold">{Math.round(activeTheme.shell.surfaceOpacity * 100)}%</div>
                    </div>
                    <div className="border-border bg-[var(--ui-card-section-bg)] rounded-[var(--ui-radius-panel)] border p-3">
                      <div className="workbench-label text-muted-foreground">Motion Speed</div>
                      <div className="mt-1 font-mono text-lg font-semibold">{comp.shaderSpeed.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </div>

      {/* Full-Height Right Inspector Panel */}
      {inspectorOpen ? (
        <aside
          className="studio-builder-panel studio-builder-panel--right shrink-0"
          style={{ width: "var(--ui-shell-builder-inspector-width, 280px)" }}
          aria-label="Background inspector"
        >
          {activeTheme.shell.resizing.panel && onUpdateShell ? (
            <EdgeResize
              axis="vertical"
              edge="left"
              label="Resize background inspector"
              value={activeTheme.shell.builderInspectorWidth}
              min={CONTROL_RANGES.shell.builderInspectorWidth.min}
              max={CONTROL_RANGES.shell.builderInspectorWidth.max}
              onChange={(builderInspectorWidth) => onUpdateShell({ builderInspectorWidth })}
            />
          ) : null}
          <div className="studio-builder-panel-header">
            <span className="workbench-label text-muted-foreground">Inspector</span>
            <button
              type="button"
              onClick={() => setInspectorOpen(false)}
              aria-label="Close inspector"
              className="studio-icon-button size-7"
            >
              <PanelRightClose className="size-3.5" />
            </button>
          </div>
          <div className="studio-builder-panel-body flex flex-col gap-4 p-3.5 text-xs">
            <SelectField
              label="Base Engine"
              value={comp.engine}
              options={ENGINE_OPTIONS}
              onValueChange={(v) => updateComp({ engine: v as BaseEngine })}
            />

            <ColorPicker
              label="Base Color"
              value={comp.baseColor}
              onChange={(baseColor) => updateComp({ baseColor })}
            />

            <SelectField
              label="Adjacent Color"
              value={comp.adjacentSource}
              options={ADJACENT_OPTIONS}
              onValueChange={(v) => updateComp({ adjacentSource: v as BackgroundAdjacentSource })}
            />
            {comp.adjacentSource === "custom" ? (
              <ColorPicker
                label="Custom Adjacent"
                value={comp.adjacentColor}
                onChange={(adjacentColor) => updateComp({ adjacentColor })}
              />
            ) : null}

            <SelectField
              label="Tertiary Color"
              value={comp.tertiarySource}
              options={ADJACENT_OPTIONS}
              onValueChange={(v) => updateComp({ tertiarySource: v as BackgroundAdjacentSource })}
            />
            {comp.tertiarySource === "custom" ? (
              <ColorPicker
                label="Custom Tertiary"
                value={comp.tertiaryColor}
                onChange={(tertiaryColor) => updateComp({ tertiaryColor })}
              />
            ) : null}

            {comp.engine === "linear-gradient" || comp.engine === "conic-gradient" ? (
              <RangeField
                label="Gradient Angle"
                value={comp.gradientAngle}
                min={0}
                max={360}
                step={5}
                onChange={(gradientAngle) => updateComp({ gradientAngle })}
                formatValue={(v) => `${v}°`}
              />
            ) : null}

            {comp.engine === "image-dithering" ? (
              <div className="grid gap-2.5 rounded-[var(--ui-radius-panel)] border border-border p-3">
                <span className="workbench-label">Source Image</span>
                <div className="flex flex-wrap gap-2">
                  <label className={primaryButtonClass + " cursor-pointer"}>
                    <ImagePlus className="size-3.5" />
                    {comp.image ? "Replace" : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.currentTarget.files?.[0]
                        e.currentTarget.value = ""
                        if (!file) return
                        setImageError("")
                        readImageFile(file)
                          .then((image) => updateComp({ image }))
                          .catch((err: unknown) => setImageError(String((err as Error)?.message ?? err)))
                      }}
                    />
                  </label>
                  {comp.image ? (
                    <Button size="sm" variant="outline" onClick={() => updateComp({ image: null })}>Remove</Button>
                  ) : null}
                </div>
                {imageError ? <p className="text-destructive text-[11px]">{imageError}</p> : null}
                <SelectField
                  label="Image Colors"
                  value={comp.imageMode}
                  options={IMAGE_COLOR_MODES.map((m) => ({ value: m, label: m === "duotone" ? "Duotone Theme" : "Original Colors" }))}
                  onValueChange={(v) => updateComp({ imageMode: v as ImageColorMode })}
                />
              </div>
            ) : null}

            {isShaderEngine ? (
              <div className="grid gap-3 border-t border-border pt-3">
                <div className="workbench-label">Shader Parameters</div>
                {comp.engine === "dithering" || comp.engine === "grain-gradient" ? (
                  <SelectField
                    label="Shape"
                    value={comp.shaderShape}
                    options={SHADER_SHAPES.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
                    onValueChange={(v) => updateComp({ shaderShape: v as ShaderShape })}
                  />
                ) : null}
                {comp.engine === "dithering" || comp.engine === "image-dithering" ? (
                  <SelectField
                    label="Dither Matrix"
                    value={comp.shaderType}
                    options={DITHER_TYPES.map((t) => ({ value: t, label: t === "random" ? "Random" : `${t} Bayer` }))}
                    onValueChange={(v) => updateComp({ shaderType: v as DitherType })}
                  />
                ) : null}
                <MappedRangeField
                  label="Motion Speed"
                  value={comp.shaderSpeed}
                  spec={CONTROL_RANGES.background.shaderSpeed}
                  onChange={(shaderSpeed) => updateComp({ shaderSpeed })}
                />
                <MappedRangeField
                  label="Shader Size"
                  value={comp.shaderSize}
                  spec={CONTROL_RANGES.background.shaderSize}
                  onChange={(shaderSize) => updateComp({ shaderSize })}
                />
                <RangeField
                  label="Shader Opacity"
                  value={comp.shaderOpacity}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={(shaderOpacity) => updateComp({ shaderOpacity })}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                />
                {comp.engine === "mesh-gradient" ? (
                  <>
                    <RangeField
                      label="Distortion"
                      value={comp.shaderDistortion}
                      min={0}
                      max={1.5}
                      step={0.05}
                      onChange={(shaderDistortion) => updateComp({ shaderDistortion })}
                      formatValue={(v) => v.toFixed(2)}
                    />
                    <RangeField
                      label="Swirl"
                      value={comp.shaderSwirl}
                      min={0}
                      max={1.5}
                      step={0.05}
                      onChange={(shaderSwirl) => updateComp({ shaderSwirl })}
                      formatValue={(v) => v.toFixed(2)}
                    />
                  </>
                ) : null}
                {comp.engine === "grain-gradient" ? (
                  <>
                    <RangeField
                      label="Softness"
                      value={comp.shaderSoftness}
                      min={0}
                      max={1}
                      step={0.05}
                      onChange={(shaderSoftness) => updateComp({ shaderSoftness })}
                      formatValue={(v) => `${Math.round(v * 100)}%`}
                    />
                    <RangeField
                      label="Grain Noise"
                      value={comp.shaderNoise}
                      min={0}
                      max={1}
                      step={0.05}
                      onChange={(shaderNoise) => updateComp({ shaderNoise })}
                      formatValue={(v) => `${Math.round(v * 100)}%`}
                    />
                  </>
                ) : null}
              </div>
            ) : null}

            <div className="grid gap-3 border-t border-border pt-3">
              <div className="workbench-label">Pattern Overlay</div>
              <SelectField
                label="Pattern"
                value={comp.pattern}
                options={PATTERN_OPTIONS}
                onValueChange={(v) => updateComp({ pattern: v as PatternOverlay })}
              />
              {comp.pattern !== "none" ? (
                <>
                  <RangeField
                    label="Pattern Opacity"
                    value={comp.patternOpacity}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(patternOpacity) => updateComp({ patternOpacity })}
                    formatValue={(v) => `${Math.round(v * 100)}%`}
                  />
                  <RangeField
                    label="Pattern Scale"
                    value={comp.patternSize}
                    min={8}
                    max={64}
                    step={2}
                    onChange={(patternSize) => updateComp({ patternSize })}
                    formatValue={(v) => `${v}px`}
                  />
                  <SwitchField
                    label="Radial edge fade"
                    checked={comp.patternRadialMask}
                    onChange={(patternRadialMask) => updateComp({ patternRadialMask })}
                  />
                </>
              ) : null}
            </div>

            <div className="grid gap-3 border-t border-border pt-3">
              <div className="workbench-label">Atmosphere & Polish</div>
              <RangeField
                label="Ambient Glow"
                value={comp.glowOpacity}
                min={0}
                max={1}
                step={0.01}
                onChange={(glowOpacity) => updateComp({ glowOpacity })}
                formatValue={(v) => `${Math.round(v * 100)}%`}
              />
              <RangeField
                label="Edge Vignette"
                value={comp.vignetteStrength}
                min={0}
                max={1}
                step={0.01}
                onChange={(vignetteStrength) => updateComp({ vignetteStrength })}
                formatValue={(v) => `${Math.round(v * 100)}%`}
              />
              <RangeField
                label="Film Grain"
                value={comp.filmGrain}
                min={0}
                max={0.5}
                step={0.01}
                onChange={(filmGrain) => updateComp({ filmGrain })}
                formatValue={(v) => `${Math.round(v * 100)}%`}
              />
              {comp.auroraEnabled ? (
                <RangeField
                  label="Aurora Intensity"
                  value={comp.auroraOpacity}
                  min={0}
                  max={1}
                  step={0.02}
                  onChange={(auroraOpacity) => updateComp({ auroraOpacity })}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                />
              ) : null}
              {comp.beamsEnabled ? (
                <RangeField
                  label="Beams Intensity"
                  value={comp.beamsOpacity}
                  min={0}
                  max={1}
                  step={0.02}
                  onChange={(beamsOpacity) => updateComp({ beamsOpacity })}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                />
              ) : null}
            </div>
          </div>
        </aside>
      ) : null}

      {toastMsg ? (
        <div className="bg-[var(--ui-panel)] text-foreground border-[var(--ui-divider)] pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-[var(--ui-radius-control)] border px-3 py-1.5 text-xs font-medium shadow-[var(--shadow-md)]">
          {toastMsg}
        </div>
      ) : null}
    </div>
  )
}
