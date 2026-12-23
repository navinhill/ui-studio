import { Suspense, useCallback, useMemo, useRef, useState } from "react"
import { Popover } from "@base-ui/react/popover"
import { Select } from "@base-ui/react/select"
import { Dithering, GodRays, GrainGradient, ImageDithering, MeshGradient, Warp } from "@paper-design/shaders-react"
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
  X,
} from "lucide-react"

import {
  CONTROL_RANGES,
  cssColor,
  DITHER_TYPES,
  IMAGE_COLOR_MODES,
  SHADER_SHAPES,
  type BackgroundAdjacentSource,
  type BackgroundColorMixCount,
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
import {
  BackgroundColorMixControls,
  blendTone,
  opaqueHex,
  resolveMixTones,
} from "../workbench/BackgroundColorMix"
import { ColorPicker } from "../workbench/ColorPicker"
import { MappedRangeField, primaryButtonClass, RangeField, SelectField, SwitchField } from "../workbench/controls"

type BaseEngine =
  | "plain"
  | "linear-gradient"
  | "radial-gradient"
  | "conic-gradient"
  | "dithering"
  | "image-dithering"
  | "mesh-gradient"
  | "grain-gradient"
  | "warp"
  | "god-rays"

type PatternOverlay =
  | "none"
  | "dot-grid"
  | "cross-grid"
  | "plus-grid"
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
  /** When false, base surface tracks the active theme's background color automatically. */
  baseColorCustom: boolean
  baseColor: Tone
  /** Number of mix colors (1, 2, or 3) blended onto the base surface. */
  colorMixCount: BackgroundColorMixCount
  adjacentSource: BackgroundAdjacentSource
  adjacentColor: Tone
  tertiarySource: BackgroundAdjacentSource
  tertiaryColor: Tone
  color3Source: BackgroundAdjacentSource
  color3Color: Tone
  // Placement & orientation (shared across shaders, CSS gradients, and focal effects)
  angle: number
  offsetX: number
  offsetY: number
  shaderScale: number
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
  patternAngle: number
  patternRadialMask: boolean
  // Atmospheric effects
  glowOpacity: number
  auroraEnabled: boolean
  auroraOpacity: number
  beamsEnabled: boolean
  beamsOpacity: number
  vignetteStrength: number
  filmGrain: number
  interactiveSpotlight: boolean
}

const SIDEBAR_TABS = [
  { key: "templates", label: "Templates", icon: Sparkles },
  { key: "layers", label: "Layers", icon: Layers },
] as const

const ENGINE_OPTIONS: Array<{ value: BaseEngine; label: string }> = [
  { value: "mesh-gradient", label: "Mesh Gradient" },
  { value: "warp", label: "Silk Warp" },
  { value: "grain-gradient", label: "Grain Gradient" },
  { value: "god-rays", label: "Soft Rays" },
  { value: "dithering", label: "Dither Shader" },
  { value: "image-dithering", label: "Image Dither" },
  { value: "linear-gradient", label: "Linear Gradient" },
  { value: "radial-gradient", label: "Radial Glow" },
  { value: "conic-gradient", label: "Diffused Prism" },
  { value: "plain", label: "Solid Surface" },
]

const PATTERN_OPTIONS: Array<{ value: PatternOverlay; label: string }> = [
  { value: "none", label: "None" },
  { value: "dot-grid", label: "Dot Matrix" },
  { value: "cross-grid", label: "Architectural Grid" },
  { value: "plus-grid", label: "Plus Marks" },
  { value: "diagonal-hatch", label: "Hairline Hatch" },
  { value: "concentric-rings", label: "Orbital Rings" },
  { value: "scanlines", label: "Fine Scanlines" },
  { value: "perspective-grid", label: "Horizon Grid" },
]

const GRAIN_SHAPE_OPTIONS: Array<{ value: ShaderShape; label: string }> = [
  { value: "wave", label: "Wave" },
  { value: "simplex", label: "Corners" },
  { value: "ripple", label: "Ripple" },
  { value: "sphere", label: "Sphere" },
  { value: "warp", label: "Ribbon" },
]

const WARP_SHAPE_OPTIONS: Array<{ value: ShaderShape; label: string }> = [
  { value: "simplex", label: "Silk Fold" },
  { value: "wave", label: "Stripes" },
  { value: "dots", label: "Woven" },
]

const DITHER_SHAPE_OPTIONS: Array<{ value: ShaderShape; label: string }> = SHADER_SHAPES.map((s) => ({
  value: s,
  label: s.charAt(0).toUpperCase() + s.slice(1),
}))

const PREVIEW_OVERLAY_OPTIONS: Array<{ value: PreviewOverlayMode; label: string }> = [
  { value: "clean", label: "Clean" },
  { value: "hero", label: "Hero" },
  { value: "card", label: "Card" },
  { value: "shell", label: "Shell" },
]

function resolveBaseTone(comp: BackgroundComposition, colors: ModeColors): Tone {
  if (comp.baseColorCustom) return comp.baseColor
  return {
    hue: colors.background.hue,
    lightness: colors.background.lightness,
    chroma: colors.background.chroma,
  }
}

function resolveCompMixTones(comp: BackgroundComposition, colors: ModeColors): Tone[] {
  const maxColors = comp.engine === "dithering" ? 1 : comp.engine === "image-dithering" ? 2 : 3
  const count = Math.min(maxColors, comp.colorMixCount) as BackgroundColorMixCount
  return resolveMixTones(colors, {
    colorMixCount: count,
    color1Source: comp.adjacentSource,
    color1Custom: comp.adjacentColor,
    color2Source: comp.tertiarySource,
    color2Custom: comp.tertiaryColor,
    color3Source: comp.color3Source,
    color3Custom: comp.color3Color,
  })
}

function createBaseComposition(colors: ModeColors): BackgroundComposition {
  return {
    id: "ivory-silk-mesh",
    name: "Ivory Silk Mesh",
    category: "Atmospheric",
    engine: "mesh-gradient",
    baseColorCustom: false,
    baseColor: { hue: colors.background.hue, lightness: colors.background.lightness, chroma: colors.background.chroma },
    colorMixCount: colors.background.colorMixCount ?? 2,
    adjacentSource: colors.background.adjacentSource ?? "accent",
    adjacentColor: colors.background.adjacentColor ?? { ...colors.accent },
    tertiarySource: colors.background.tertiarySource ?? "secondary",
    tertiaryColor: colors.background.tertiaryColor ?? { ...colors.secondary },
    color3Source: colors.background.color3Source ?? "tertiary",
    color3Color: colors.background.color3Color ?? { ...(colors.graphs[2] ?? colors.secondary) },
    angle: colors.background.shaderAngle ?? 0,
    offsetX: colors.background.shaderOffsetX ?? 0,
    offsetY: colors.background.shaderOffsetY ?? 0,
    shaderScale: colors.background.shaderScale ?? 1,
    shaderShape: colors.background.shaderShape ?? "wave",
    shaderType: colors.background.shaderType ?? "4x4",
    shaderSize: colors.background.shaderSize ?? 2,
    shaderSpeed: 0.05,
    shaderDistortion: 0.65,
    shaderSwirl: 0.4,
    shaderSoftness: 0.82,
    shaderNoise: 0.24,
    shaderOpacity: 0.82,
    image: colors.background.image ?? null,
    imageMode: colors.background.imageMode ?? "duotone",
    pattern: "none",
    patternOpacity: 0.24,
    patternSize: 24,
    patternAngle: 0,
    patternRadialMask: true,
    glowOpacity: 0.12,
    auroraEnabled: false,
    auroraOpacity: 0.3,
    beamsEnabled: false,
    beamsOpacity: 0.28,
    vignetteStrength: 0.14,
    filmGrain: 0.06,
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
      colorMixCount: 2,
      adjacentSource: "accent",
      tertiarySource: "secondary",
      angle: 15,
      shaderSpeed: 0.05,
      shaderDistortion: 0.62,
      shaderSwirl: 0.38,
      shaderOpacity: 0.78,
      filmGrain: 0.07,
      vignetteStrength: 0.12,
    },
    {
      ...base,
      id: "silk-ribbon-warp",
      name: "Silk Ribbon Warp",
      category: "Shader",
      engine: "warp",
      shaderShape: "simplex",
      colorMixCount: 3,
      adjacentSource: "accent",
      tertiarySource: "secondary",
      color3Source: "tertiary",
      angle: 28,
      offsetX: -0.06,
      offsetY: 0.04,
      shaderScale: 1.45,
      shaderSpeed: 0.05,
      shaderSoftness: 0.92,
      shaderDistortion: 0.32,
      shaderSwirl: 0.24,
      shaderOpacity: 0.84,
      filmGrain: 0.06,
      vignetteStrength: 0.14,
    },
    {
      ...base,
      id: "botanical-grain-wave",
      name: "Botanical Grain Wave",
      category: "Shader",
      engine: "grain-gradient",
      shaderShape: "wave",
      colorMixCount: 2,
      adjacentSource: "accent",
      tertiarySource: "secondary",
      angle: 12,
      offsetY: 0.14,
      shaderScale: 1.1,
      shaderSpeed: 0.05,
      shaderSoftness: 0.88,
      shaderNoise: 0.26,
      auroraEnabled: true,
      auroraOpacity: 0.18,
    },
    {
      ...base,
      id: "editorial-corner-wash",
      name: "Editorial Corner Wash",
      category: "Atmospheric",
      engine: "grain-gradient",
      shaderShape: "simplex",
      colorMixCount: 3,
      adjacentSource: "accent",
      tertiarySource: "secondary",
      color3Source: "tertiary",
      angle: 20,
      shaderScale: 1.15,
      shaderSpeed: 0.04,
      shaderSoftness: 0.9,
      shaderNoise: 0.18,
      shaderOpacity: 0.78,
      vignetteStrength: 0.1,
    },
    {
      ...base,
      id: "diffused-prism",
      name: "Diffused Prism",
      category: "Atmospheric",
      engine: "conic-gradient",
      colorMixCount: 3,
      adjacentSource: "accent",
      tertiarySource: "secondary",
      color3Source: "tertiary",
      angle: 35,
      offsetX: -0.26,
      offsetY: -0.2,
      shaderScale: 1.2,
      shaderSoftness: 0.78,
      pattern: "diagonal-hatch",
      patternOpacity: 0.14,
      patternSize: 22,
      patternAngle: 35,
      filmGrain: 0.08,
    },
    {
      ...base,
      id: "cathedral-light-rays",
      name: "Soft Light Rays",
      category: "Shader",
      engine: "god-rays",
      colorMixCount: 2,
      adjacentSource: "accent",
      tertiarySource: "secondary",
      angle: 340,
      offsetX: 0.34,
      offsetY: -0.44,
      shaderScale: 1.25,
      shaderSpeed: 0.05,
      shaderSoftness: 0.72,
      shaderOpacity: 0.82,
      vignetteStrength: 0.18,
    },
    {
      ...base,
      id: "topographic-ripple",
      name: "Topographic Ripple",
      category: "Shader",
      engine: "grain-gradient",
      shaderShape: "ripple",
      colorMixCount: 2,
      adjacentSource: "secondary",
      tertiarySource: "accent",
      offsetX: 0.18,
      offsetY: -0.14,
      shaderScale: 1.1,
      shaderSpeed: 0.05,
      shaderSoftness: 0.88,
      shaderNoise: 0.22,
      pattern: "concentric-rings",
      patternOpacity: 0.18,
      patternSize: 28,
      vignetteStrength: 0.16,
    },
    {
      ...base,
      id: "sage-dither-sphere",
      name: "Sage Dither Sphere",
      category: "Shader",
      engine: "dithering",
      colorMixCount: 1,
      shaderShape: "sphere",
      shaderType: "4x4",
      shaderSize: 2.2,
      shaderSpeed: 0.05,
      shaderOpacity: 0.82,
      offsetX: 0.14,
      adjacentSource: "accent",
      vignetteStrength: 0.12,
      filmGrain: 0,
    },
    {
      ...base,
      id: "precision-plus-matrix",
      name: "Precision Plus Matrix",
      category: "Structural",
      engine: "radial-gradient",
      colorMixCount: 2,
      adjacentSource: "accent",
      tertiarySource: "secondary",
      angle: 130,
      offsetX: -0.22,
      offsetY: -0.24,
      shaderScale: 1.15,
      shaderSoftness: 0.76,
      pattern: "plus-grid",
      patternOpacity: 0.34,
      patternSize: 28,
      patternRadialMask: true,
      glowOpacity: 0.14,
      filmGrain: 0.05,
    },
    {
      ...base,
      id: "architectural-blueprint",
      name: "Architectural Grid",
      category: "Structural",
      engine: "plain",
      colorMixCount: 1,
      adjacentSource: "accent",
      pattern: "cross-grid",
      patternOpacity: 0.28,
      patternSize: 28,
      patternRadialMask: true,
      glowOpacity: 0.18,
      vignetteStrength: 0.14,
    },
    {
      ...base,
      id: "velvet-aurora",
      name: "Velvet Aurora Veil",
      category: "Atmospheric",
      engine: "radial-gradient",
      colorMixCount: 3,
      adjacentSource: "accent",
      tertiarySource: "secondary",
      color3Source: "tertiary",
      angle: 120,
      offsetX: 0.12,
      offsetY: -0.1,
      shaderScale: 1.25,
      shaderSoftness: 0.85,
      auroraEnabled: true,
      auroraOpacity: 0.38,
      vignetteStrength: 0.22,
      filmGrain: 0.09,
    },
    {
      ...base,
      id: "horizon-perspective",
      name: "Horizon Perspective",
      category: "Structural",
      engine: "linear-gradient",
      colorMixCount: 2,
      angle: 175,
      offsetY: 0.06,
      adjacentSource: "accent",
      tertiarySource: "secondary",
      pattern: "perspective-grid",
      patternOpacity: 0.32,
      patternSize: 26,
      beamsEnabled: true,
      beamsOpacity: 0.24,
      glowOpacity: 0.22,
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

function buildRadialBackgroundCss(comp: BackgroundComposition, baseHex: string, mixHexes: string[]): string {
  const cx = 50 + comp.offsetX * 42
  const cy = 50 + comp.offsetY * 42
  const rad = (comp.angle * Math.PI) / 180
  const spread = 24 * comp.shaderScale
  const rx = Math.round(62 * comp.shaderScale)
  const ry = Math.round(54 * comp.shaderScale)
  const stopFade = Math.round(60 + comp.shaderSoftness * 16)

  if (mixHexes.length === 1) {
    return `radial-gradient(ellipse ${rx + 18}% ${ry + 16}% at ${cx.toFixed(1)}% ${cy.toFixed(1)}%, color-mix(in oklab, ${mixHexes[0]} 44%, transparent), transparent ${stopFade}%)`
  }
  const p1x = cx - Math.cos(rad) * spread
  const p1y = cy - Math.sin(rad) * spread
  const p2x = cx + Math.cos(rad) * spread
  const p2y = cy + Math.sin(rad) * spread
  const layers = [
    `radial-gradient(ellipse ${rx}% ${ry}% at ${p1x.toFixed(1)}% ${p1y.toFixed(1)}%, color-mix(in oklab, ${mixHexes[0]} 46%, transparent), transparent ${stopFade}%)`,
    `radial-gradient(ellipse ${Math.round(rx * 0.92)}% ${Math.round(ry * 0.92)}% at ${p2x.toFixed(1)}% ${p2y.toFixed(1)}%, color-mix(in oklab, ${mixHexes[1]} 40%, transparent), transparent ${stopFade}%)`,
  ]
  if (mixHexes.length >= 3) {
    const p3x = cx + Math.cos(rad + Math.PI / 2) * (spread * 0.85)
    const p3y = cy + Math.sin(rad + Math.PI / 2) * (spread * 0.85)
    layers.push(
      `radial-gradient(ellipse ${Math.round(rx * 0.85)}% ${Math.round(ry * 0.85)}% at ${p3x.toFixed(1)}% ${p3y.toFixed(1)}%, color-mix(in oklab, ${mixHexes[2]} 36%, transparent), transparent ${stopFade}%)`,
    )
  }
  void baseHex
  return layers.join(", ")
}

function buildLinearBackgroundCss(comp: BackgroundComposition, baseHex: string, mixHexes: string[]): string {
  const shift = Math.round(comp.offsetX * 18 + comp.offsetY * 18)
  const mid = Math.max(15, Math.min(85, 50 + shift))
  if (mixHexes.length === 1) {
    return `linear-gradient(${comp.angle}deg, ${baseHex} ${Math.max(0, mid - 38)}%, color-mix(in oklab, ${mixHexes[0]} 44%, ${baseHex}) ${Math.min(100, mid + 42)}%)`
  }
  if (mixHexes.length === 2) {
    return `linear-gradient(${comp.angle}deg, ${baseHex} 0%, color-mix(in oklab, ${mixHexes[0]} 42%, ${baseHex}) ${mid}%, color-mix(in oklab, ${mixHexes[1]} 38%, ${baseHex}) 100%)`
  }
  return `linear-gradient(${comp.angle}deg, color-mix(in oklab, ${mixHexes[0]} 36%, ${baseHex}) 0%, color-mix(in oklab, ${mixHexes[1]} 40%, ${baseHex}) ${mid}%, color-mix(in oklab, ${mixHexes[2]} 38%, ${baseHex}) 100%)`
}

function buildDiffusedConicCss(comp: BackgroundComposition, baseHex: string, mixHexes: string[]): string {
  const cx = 50 + comp.offsetX * 36
  const cy = 50 + comp.offsetY * 36
  const c1 = `color-mix(in oklab, ${mixHexes[0]} 42%, ${baseHex})`
  if (mixHexes.length === 1) {
    return `conic-gradient(from ${comp.angle}deg at ${cx.toFixed(1)}% ${cy.toFixed(1)}%, ${baseHex} 0deg, ${c1} 170deg, ${baseHex} 360deg)`
  }
  const c2 = `color-mix(in oklab, ${mixHexes[1]} 38%, ${baseHex})`
  if (mixHexes.length === 2) {
    return `conic-gradient(from ${comp.angle}deg at ${cx.toFixed(1)}% ${cy.toFixed(1)}%, ${baseHex} 0deg, ${c1} 120deg, ${c2} 245deg, ${baseHex} 360deg)`
  }
  const c3 = `color-mix(in oklab, ${mixHexes[2]} 36%, ${baseHex})`
  return `conic-gradient(from ${comp.angle}deg at ${cx.toFixed(1)}% ${cy.toFixed(1)}%, ${c1} 0deg, ${c2} 120deg, ${c3} 240deg, ${c1} 360deg)`
}

function generateBackgroundCss(comp: BackgroundComposition, colors: ModeColors): string {
  const baseHex = opaqueHex(resolveBaseTone(comp, colors))
  const mixHexes = resolveCompMixTones(comp, colors).map(opaqueHex)
  const lines = [
    `/* ${comp.name} — Generated by n_h Studio Backgrounds Builder */`,
    `.studio-custom-background {`,
    `  position: relative;`,
    `  overflow: hidden;`,
    `  background-color: ${baseHex};`,
  ]
  if (comp.engine === "linear-gradient") {
    lines.push(`  background-image: ${buildLinearBackgroundCss(comp, baseHex, mixHexes)};`)
  } else if (comp.engine === "radial-gradient") {
    lines.push(`  background-image: ${buildRadialBackgroundCss(comp, baseHex, mixHexes)};`)
  } else if (comp.engine === "conic-gradient") {
    const blurPx = Math.round(28 + comp.shaderSoftness * 56)
    lines.push(`  /* Softly diffused conic wash — eliminates center pinch singularity */`)
    lines.push(`}`)
    lines.push(`.studio-custom-background::before {`)
    lines.push(`  content: "";`)
    lines.push(`  position: absolute;`)
    lines.push(`  inset: -24%;`)
    lines.push(`  background-image: ${buildDiffusedConicCss(comp, baseHex, mixHexes)};`)
    lines.push(`  filter: blur(${blurPx}px);`)
    lines.push(`  transform: scale(${comp.shaderScale.toFixed(2)});`)
  }
  lines.push(`}`)
  if (comp.pattern !== "none") {
    lines.push(``)
    lines.push(
      `/* Pattern layer: ${comp.pattern} (${Math.round(comp.patternOpacity * 100)}%, ${comp.patternSize}px, ${comp.patternAngle}deg) */`,
    )
  }
  return lines.join("\n")
}

function generateBackgroundTsx(comp: BackgroundComposition, colors: ModeColors): string {
  const baseTone = resolveBaseTone(comp, colors)
  const baseHex = opaqueHex(baseTone)
  const mixTones = resolveCompMixTones(comp, colors)
  const mixHexes = mixTones.map(opaqueHex)
  const softMid = opaqueHex(blendTone(baseTone, mixTones[0]!, 0.45))
  const sizingProps = [
    `        rotation={${comp.angle}}`,
    `        offsetX={${comp.offsetX.toFixed(2)}}`,
    `        offsetY={${comp.offsetY.toFixed(2)}}`,
    `        scale={${comp.shaderScale.toFixed(2)}}`,
  ].join("\n")

  if (comp.engine === "mesh-gradient") {
    const meshColors =
      mixHexes.length === 1
        ? [baseHex, mixHexes[0]!, softMid, baseHex]
        : [baseHex, ...mixHexes, baseHex]
    return `import { MeshGradient } from "@paper-design/shaders-react"\n\nexport function StudioBackground() {\n  return (\n    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: "${baseHex}" }}>\n      <MeshGradient\n        style={{ width: "100%", height: "100%", opacity: ${comp.shaderOpacity.toFixed(2)} }}\n        colors={${JSON.stringify(meshColors)}}\n        speed={${comp.shaderSpeed.toFixed(2)}}\n        distortion={${comp.shaderDistortion.toFixed(2)}}\n        swirl={${comp.shaderSwirl.toFixed(2)}}\n${sizingProps}\n      />\n    </div>\n  )\n}\n`
  }
  if (comp.engine === "warp") {
    const warpColors = mixHexes.length === 1 ? [baseHex, mixHexes[0]!, softMid] : [baseHex, ...mixHexes]
    const warpShape = comp.shaderShape === "wave" ? "stripes" : comp.shaderShape === "dots" ? "checks" : "edge"
    return `import { Warp } from "@paper-design/shaders-react"\n\nexport function StudioBackground() {\n  return (\n    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: "${baseHex}" }}>\n      <Warp\n        style={{ width: "100%", height: "100%", opacity: ${comp.shaderOpacity.toFixed(2)} }}\n        colors={${JSON.stringify(warpColors)}}\n        shape="${warpShape}"\n        softness={${comp.shaderSoftness.toFixed(2)}}\n        distortion={${comp.shaderDistortion.toFixed(2)}}\n        swirl={${comp.shaderSwirl.toFixed(2)}}\n        speed={${comp.shaderSpeed.toFixed(2)}}\n${sizingProps}\n      />\n    </div>\n  )\n}\n`
  }
  if (comp.engine === "god-rays") {
    return `import { GodRays } from "@paper-design/shaders-react"\n\nexport function StudioBackground() {\n  return (\n    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: "${baseHex}" }}>\n      <GodRays\n        style={{ width: "100%", height: "100%", opacity: ${comp.shaderOpacity.toFixed(2)} }}\n        colorBack="${baseHex}"\n        colorBloom="${mixHexes[0]}"\n        colors={${JSON.stringify(mixHexes)}}\n        speed={${comp.shaderSpeed.toFixed(2)}}\n${sizingProps}\n      />\n    </div>\n  )\n}\n`
  }
  if (comp.engine === "dithering") {
    return `import { Dithering } from "@paper-design/shaders-react"\n\nexport function StudioBackground() {\n  return (\n    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: "${baseHex}" }}>\n      <Dithering\n        style={{ width: "100%", height: "100%", opacity: ${comp.shaderOpacity.toFixed(2)} }}\n        colorBack="${baseHex}"\n        colorFront="${mixHexes[0]}"\n        shape="${comp.shaderShape}"\n        type="${comp.shaderType}"\n        size={${comp.shaderSize}}\n        speed={${comp.shaderSpeed.toFixed(2)}}\n${sizingProps}\n      />\n    </div>\n  )\n}\n`
  }
  if (comp.engine === "grain-gradient") {
    const grainShape =
      comp.shaderShape === "wave"
        ? "wave"
        : comp.shaderShape === "ripple"
          ? "ripple"
          : comp.shaderShape === "sphere"
            ? "sphere"
            : comp.shaderShape === "warp"
              ? "truchet"
              : "corners"
    return `import { GrainGradient } from "@paper-design/shaders-react"\n\nexport function StudioBackground() {\n  return (\n    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: "${baseHex}" }}>\n      <GrainGradient\n        style={{ width: "100%", height: "100%", opacity: ${comp.shaderOpacity.toFixed(2)} }}\n        colorBack="${baseHex}"\n        colors={${JSON.stringify(mixHexes)}}\n        shape="${grainShape}"\n        speed={${comp.shaderSpeed.toFixed(2)}}\n        softness={${comp.shaderSoftness.toFixed(2)}}\n        noise={${comp.shaderNoise.toFixed(2)}}\n${sizingProps}\n      />\n    </div>\n  )\n}\n`
  }
  const bgImage =
    comp.engine === "linear-gradient"
      ? buildLinearBackgroundCss(comp, baseHex, mixHexes)
      : buildRadialBackgroundCss(comp, baseHex, mixHexes)
  return `export function StudioBackground() {\n  return (\n    <div\n      className="relative h-full w-full overflow-hidden"\n      style={{\n        backgroundColor: "${baseHex}",\n        backgroundImage: "${bgImage}",\n      }}\n    />\n  )\n}\n`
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
  const baseTone = resolveBaseTone(comp, colors)
  const baseHex = opaqueHex(baseTone)
  const mixTones = resolveCompMixTones(comp, colors)
  const mixHexes = mixTones.map(opaqueHex)
  const c1 = mixHexes[0]!
  const c2 = mixHexes[1] ?? c1
  const softMid = opaqueHex(blendTone(baseTone, mixTones[0]!, 0.45))
  const speed = paused ? 0 : comp.shaderSpeed
  const focalX = 50 + comp.offsetX * 40
  const focalY = 50 + comp.offsetY * 40

  const renderBase = () => {
    if (mini) {
      // Lightweight CSS approximations for template cards so 12 cards never spawn 12 WebGL contexts.
      if (comp.engine === "dithering") {
        return (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: baseHex,
              backgroundImage: `radial-gradient(circle at ${focalX}% ${focalY}%, ${c1} 1.4px, transparent 1.4px), radial-gradient(circle at ${focalX}% ${focalY}%, color-mix(in oklab, ${c1} 42%, transparent), transparent 62%)`,
              backgroundSize: "7px 7px, 100% 100%",
              opacity: comp.shaderOpacity,
            }}
          />
        )
      }
      if (comp.engine === "god-rays") {
        return (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: baseHex,
              backgroundImage: `radial-gradient(ellipse 85% 75% at ${focalX}% ${focalY}%, color-mix(in oklab, ${c1} 58%, transparent), color-mix(in oklab, ${c2} 24%, transparent) 46%, transparent 78%)`,
              opacity: comp.shaderOpacity,
            }}
          />
        )
      }
      if (comp.engine === "mesh-gradient" || comp.engine === "grain-gradient" || comp.engine === "warp") {
        return (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: baseHex,
              backgroundImage: buildRadialBackgroundCss(comp, baseHex, mixHexes),
              opacity: comp.shaderOpacity,
            }}
          />
        )
      }
    }

    const common = {
      minPixelRatio: 0.5,
      maxPixelCount: 1_800_000,
      style: { width: "100%", height: "100%" },
      rotation: comp.angle,
      offsetX: comp.offsetX,
      offsetY: comp.offsetY,
      scale: comp.shaderScale,
    }
    if (comp.engine === "dithering") {
      return (
        <div className="absolute inset-0" style={{ opacity: comp.shaderOpacity }}>
          <Dithering
            {...common}
            colorBack={baseHex}
            colorFront={c1}
            shape={comp.shaderShape}
            type={comp.shaderType}
            size={comp.shaderSize}
            speed={speed}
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
              colorFront={c1}
              colorHighlight={c2}
              type={comp.shaderType}
              size={Math.max(1, comp.shaderSize)}
              colorSteps={comp.imageMode === "original" ? 4 : mixHexes.length >= 2 ? 3 : 2}
              originalColors={comp.imageMode === "original"}
              speed={speed}
              fit="cover"
            />
          ) : (
            <div
              className="h-full w-full"
              style={{
                backgroundColor: baseHex,
                backgroundImage: buildRadialBackgroundCss(comp, baseHex, mixHexes),
              }}
            />
          )}
        </div>
      )
    }
    if (comp.engine === "mesh-gradient") {
      const meshColors =
        mixHexes.length === 1
          ? [baseHex, c1, softMid, baseHex]
          : [baseHex, ...mixHexes, baseHex]
      return (
        <div className="absolute inset-0" style={{ opacity: comp.shaderOpacity }}>
          <MeshGradient
            {...common}
            colors={meshColors}
            speed={speed}
            distortion={comp.shaderDistortion}
            swirl={comp.shaderSwirl}
            grainMixer={comp.filmGrain}
            grainOverlay={comp.filmGrain * 1.1}
          />
        </div>
      )
    }
    if (comp.engine === "warp") {
      const warpColors = mixHexes.length === 1 ? [baseHex, c1, softMid] : [baseHex, ...mixHexes]
      const warpShape = comp.shaderShape === "wave" ? "stripes" : comp.shaderShape === "dots" ? "checks" : "edge"
      return (
        <div className="absolute inset-0" style={{ opacity: comp.shaderOpacity }}>
          <Warp
            {...common}
            colors={warpColors}
            shape={warpShape}
            proportion={0.5}
            softness={comp.shaderSoftness}
            distortion={comp.shaderDistortion}
            swirl={comp.shaderSwirl}
            swirlIterations={6}
            speed={speed}
          />
        </div>
      )
    }
    if (comp.engine === "god-rays") {
      return (
        <div className="absolute inset-0" style={{ opacity: comp.shaderOpacity }}>
          <GodRays
            {...common}
            colorBack={baseHex}
            colorBloom={c1}
            colors={mixHexes}
            bloom={0.25 + comp.shaderSoftness * 0.25}
            intensity={0.55}
            density={0.34}
            spotty={0.42}
            midSize={0.25}
            midIntensity={0.4}
            speed={speed}
          />
        </div>
      )
    }
    if (comp.engine === "grain-gradient") {
      // Curated editorial shapes only (no organic "blob" bacteria or polka "dots").
      const grainShape =
        comp.shaderShape === "wave"
          ? "wave"
          : comp.shaderShape === "ripple"
            ? "ripple"
            : comp.shaderShape === "sphere"
              ? "sphere"
              : comp.shaderShape === "warp"
                ? "truchet"
                : "corners"
      return (
        <div className="absolute inset-0" style={{ opacity: comp.shaderOpacity }}>
          <GrainGradient
            {...common}
            colorBack={baseHex}
            colors={mixHexes}
            speed={speed}
            shape={grainShape}
            softness={comp.shaderSoftness}
            intensity={0.35}
            noise={comp.shaderNoise}
          />
        </div>
      )
    }
    if (comp.engine === "linear-gradient") {
      return (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: buildLinearBackgroundCss(comp, baseHex, mixHexes),
          }}
        />
      )
    }
    if (comp.engine === "radial-gradient") {
      return (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: buildRadialBackgroundCss(comp, baseHex, mixHexes),
          }}
        />
      )
    }
    if (comp.engine === "conic-gradient") {
      // Softly diffused oversized conic wash + feathered center veil completely eliminates
      // the harsh single-pixel pinch singularity of raw CSS conic-gradient.
      const blurPx = mini ? 14 : Math.round(28 + comp.shaderSoftness * 64)
      return (
        <>
          <div
            className="absolute -inset-[26%]"
            style={{
              backgroundImage: buildDiffusedConicCss(comp, baseHex, mixHexes),
              filter: `blur(${blurPx}px)`,
              transform: `scale(${Math.max(1, comp.shaderScale)})`,
              opacity: comp.shaderOpacity,
            }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at ${focalX}% ${focalY}%, color-mix(in oklab, ${baseHex} ${Math.round(32 + comp.shaderSoftness * 28)}%, transparent) 0%, transparent 44%)`,
            }}
          />
        </>
      )
    }
    return null
  }

  const renderPattern = () => {
    if (comp.pattern === "none") return null
    const sz = Math.max(8, comp.patternSize)
    const ink = "var(--ui-ink)"
    const maskStyle = comp.patternRadialMask
      ? {
          maskImage: `radial-gradient(ellipse 74% 74% at ${focalX}% ${focalY}%, black 34%, transparent 94%)`,
          WebkitMaskImage: `radial-gradient(ellipse 74% 74% at ${focalX}% ${focalY}%, black 34%, transparent 94%)`,
        }
      : {}

    const wrapRotatable = (inner: React.ReactNode, opacity: number) => (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity, ...maskStyle }}>
        <div
          className="absolute -inset-[45%]"
          style={{
            transform: `rotate(${comp.patternAngle}deg)`,
          }}
        >
          {inner}
        </div>
      </div>
    )

    if (comp.pattern === "dot-grid") {
      return wrapRotatable(
        <div
          className="h-full w-full"
          style={{
            backgroundImage: `radial-gradient(${ink} 1.15px, transparent 1.15px)`,
            backgroundSize: `${sz}px ${sz}px`,
          }}
        />,
        comp.patternOpacity,
      )
    }
    if (comp.pattern === "cross-grid") {
      return wrapRotatable(
        <div
          className="h-full w-full"
          style={{
            backgroundImage: `linear-gradient(to right, ${ink} 1px, transparent 1px), linear-gradient(to bottom, ${ink} 1px, transparent 1px)`,
            backgroundSize: `${sz}px ${sz}px`,
          }}
        />,
        comp.patternOpacity * 0.55,
      )
    }
    if (comp.pattern === "plus-grid") {
      const arm = Math.max(3, Math.round(sz * 0.16))
      const half = sz / 2
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${sz}' height='${sz}' viewBox='0 0 ${sz} ${sz}'><path d='M${half - arm} ${half}H${half + arm}M${half} ${half - arm}V${half + arm}' stroke='currentColor' stroke-width='1' stroke-linecap='round'/></svg>`
      // Use CSS mask so the plus marks inherit exact --ui-ink across light & dark modes.
      const encoded = `url("data:image/svg+xml,${encodeURIComponent(svg.replace("currentColor", "black"))}")`
      return wrapRotatable(
        <div
          className="h-full w-full"
          style={{
            backgroundColor: ink,
            maskImage: encoded,
            WebkitMaskImage: encoded,
            maskSize: `${sz}px ${sz}px`,
            WebkitMaskSize: `${sz}px ${sz}px`,
            maskRepeat: "repeat",
            WebkitMaskRepeat: "repeat",
          }}
        />,
        comp.patternOpacity * 0.72,
      )
    }
    if (comp.pattern === "diagonal-hatch") {
      const hatchAngle = comp.patternAngle === 0 ? 45 : comp.patternAngle
      return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `repeating-linear-gradient(${hatchAngle}deg, ${ink} 0 1px, transparent 1px ${sz}px)`,
            opacity: comp.patternOpacity * 0.48,
            ...maskStyle,
          }}
        />
      )
    }
    if (comp.pattern === "scanlines") {
      return wrapRotatable(
        <div
          className="h-full w-full"
          style={{
            backgroundImage: `repeating-linear-gradient(to bottom, ${ink} 0 1px, transparent 1px ${Math.max(4, Math.round(sz * 0.35))}px)`,
          }}
        />,
        comp.patternOpacity * 0.45,
      )
    }
    if (comp.pattern === "concentric-rings") {
      return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `repeating-radial-gradient(circle at ${focalX}% ${focalY}%, transparent 0 ${sz * 1.45}px, ${ink} ${sz * 1.45}px ${sz * 1.45 + 1}px)`,
            opacity: comp.patternOpacity * 0.48,
            ...maskStyle,
          }}
        />
      )
    }
    // perspective-grid — vanishing point tracks Position X & Y
    const horizonHeight = Math.max(36, Math.min(78, 56 - comp.offsetY * 22))
    return (
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden"
        style={{
          height: `${horizonHeight}%`,
          perspective: "360px",
          perspectiveOrigin: `${focalX}% 0%`,
          opacity: comp.patternOpacity,
        }}
      >
        <div
          className="h-[185%] w-full origin-top"
          style={{
            transform: "rotateX(62deg)",
            backgroundImage: `linear-gradient(to right, ${ink} 1px, transparent 1px), linear-gradient(to bottom, ${ink} 1px, transparent 1px)`,
            backgroundSize: `${sz * 1.4}px ${sz * 1.4}px`,
            maskImage: "linear-gradient(to bottom, transparent 0%, black 36%, black 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 36%, black 100%)",
          }}
        />
      </div>
    )
  }

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: baseHex }}>
      {renderBase()}

      {/* Ambient Directional Glow */}
      {comp.glowOpacity > 0 ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 75% 52% at ${focalX}% ${Math.max(0, focalY - 38)}%, color-mix(in oklab, ${c1} 42%, transparent), transparent 72%)`,
            opacity: comp.glowOpacity,
          }}
        />
      ) : null}

      {/* Aurora Veil */}
      {comp.auroraEnabled ? (
        <div
          className="pointer-events-none absolute -inset-16 blur-3xl"
          style={{
            background:
              mixHexes.length === 1
                ? `linear-gradient(${115 + comp.angle}deg, transparent 14%, color-mix(in oklab, ${c1} 42%, transparent) 50%, transparent 86%)`
                : mixHexes.length === 2
                  ? `linear-gradient(${115 + comp.angle}deg, color-mix(in oklab, ${c1} 44%, transparent) 16%, color-mix(in oklab, ${c2} 40%, transparent) 78%)`
                  : `linear-gradient(${115 + comp.angle}deg, color-mix(in oklab, ${mixHexes[0]} 44%, transparent) 12%, color-mix(in oklab, ${mixHexes[1]} 40%, transparent) 50%, color-mix(in oklab, ${mixHexes[2]} 38%, transparent) 86%)`,
            opacity: comp.auroraOpacity,
          }}
        />
      ) : null}

      {/* Soft Volumetric Light Shafts */}
      {comp.beamsEnabled ? (
        <div
          className="pointer-events-none absolute -inset-[30%] blur-2xl"
          style={{
            opacity: comp.beamsOpacity,
            transform: `translate(${comp.offsetX * 14}%, ${comp.offsetY * 14}%) rotate(${comp.angle - 24}deg)`,
            backgroundImage: [
              `linear-gradient(90deg, transparent 12%, color-mix(in oklab, ${c1} 34%, transparent) 24%, transparent 36%)`,
              `linear-gradient(90deg, transparent 44%, color-mix(in oklab, ${c2} 28%, transparent) 54%, transparent 66%)`,
              `linear-gradient(90deg, transparent 70%, color-mix(in oklab, ${c1} 24%, transparent) 78%, transparent 88%)`,
            ].join(", "),
            maskImage: "linear-gradient(to bottom, black 10%, transparent 92%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 10%, transparent 92%)",
          }}
        />
      ) : null}

      {renderPattern()}

      {/* Interactive Cursor Spotlight */}
      {comp.interactiveSpotlight && pointerPos && !mini ? (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(360px circle at ${pointerPos.x}% ${pointerPos.y}%, color-mix(in oklab, ${c1} 26%, transparent), transparent 70%)`,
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
    colorMixCount: BackgroundColorMixCount
    adjacentSource: BackgroundAdjacentSource
    adjacentColor: Tone
    tertiarySource: BackgroundAdjacentSource
    tertiaryColor: Tone
    color3Source: BackgroundAdjacentSource
    color3Color: Tone
    shaderShape: ShaderShape
    shaderType: DitherType
    shaderSize: number
    shaderSpeed: number
    shaderAngle: number
    shaderOffsetX: number
    shaderOffsetY: number
    shaderScale: number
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
  // Default to the clean unadulterated canvas preview; Hero/Card/Shell remain 1-click toggles.
  const [overlayMode, setOverlayMode] = useState<PreviewOverlayMode>("clean")
  const [paused, setPaused] = useState(false)
  const [basePickerOpen, setBasePickerOpen] = useState(false)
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
      comp.engine === "dithering" ||
      comp.engine === "image-dithering" ||
      comp.engine === "mesh-gradient" ||
      comp.engine === "grain-gradient" ||
      comp.engine === "warp" ||
      comp.engine === "god-rays"
        ? comp.engine
        : comp.pattern === "dot-grid"
          ? "dot-grid"
          : comp.pattern === "cross-grid"
            ? "cross-grid"
            : comp.pattern === "scanlines"
              ? "scanlines"
              : "plain"

    onApplyToTheme({
      baseColor: resolveBaseTone(comp, colors),
      variant: mappedVariant,
      colorMixCount: comp.colorMixCount,
      adjacentSource: comp.adjacentSource,
      adjacentColor: comp.adjacentColor,
      tertiarySource: comp.tertiarySource,
      tertiaryColor: comp.tertiaryColor,
      color3Source: comp.color3Source,
      color3Color: comp.color3Color,
      shaderShape: comp.shaderShape,
      shaderType: comp.shaderType,
      shaderSize: comp.shaderSize,
      shaderSpeed: comp.shaderSpeed,
      shaderAngle: comp.angle,
      shaderOffsetX: comp.offsetX,
      shaderOffsetY: comp.offsetY,
      shaderScale: comp.shaderScale,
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
    comp.engine === "grain-gradient" ||
    comp.engine === "warp" ||
    comp.engine === "god-rays"

  const isGradientEngine =
    comp.engine === "linear-gradient" ||
    comp.engine === "radial-gradient" ||
    comp.engine === "conic-gradient"

  const maxMixColors: 1 | 2 | 3 =
    comp.engine === "dithering" ? 1 : comp.engine === "image-dithering" ? 2 : 3

  const activeBaseTone = resolveBaseTone(comp, colors)
  const canUndoBg = historyIdx > 0
  const canRedoBg = historyIdx < history.length - 1
  const stageWidth = breakpoint === "lg" ? "100%" : breakpoint === "md" ? "768px" : "410px"
  const hasTransformChanges = comp.angle !== 0 || comp.offsetX !== 0 || comp.offsetY !== 0 || comp.shaderScale !== 1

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
                        <Check className="text-muted-foreground size-3.5" />
                        Apply
                      </button>
                      <div className="bg-border my-1.5 h-px" />
                      <div className="text-muted-foreground px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase">
                        Studio Templates
                      </div>
                      <div className="studio-scroll-fade flex max-h-56 flex-col gap-0.5 overflow-y-auto pb-2">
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

          <div className="studio-builder-panel-body px-2.5 pt-1.5 pb-8">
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
                    <span>Color Mix</span>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {Math.min(maxMixColors, comp.colorMixCount)} {Math.min(maxMixColors, comp.colorMixCount) === 1 ? "color" : "colors"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between py-0.5">
                    <span>Pattern Overlay</span>
                    <Badge variant="outline" className="font-mono text-[10px]">{comp.pattern}</Badge>
                  </div>
                </div>

                <div className="border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] flex flex-col gap-2 rounded-[var(--ui-radius-panel)] border p-3">
                  <span className="workbench-label text-muted-foreground">Atmospheric Effects</span>
                  <SwitchField label="Aurora veil" checked={comp.auroraEnabled} onChange={(auroraEnabled) => updateComp({ auroraEnabled })} />
                  <SwitchField label="Volumetric shafts" checked={comp.beamsEnabled} onChange={(beamsEnabled) => updateComp({ beamsEnabled })} />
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
              aria-label={paused ? "Play" : "Pause"}
              title={paused ? "Play" : "Pause"}
              className="studio-icon-button"
            >
              {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>

            <button
              type="button"
              onClick={handleApplyToStudioTheme}
              aria-label="Apply"
              title="Apply to theme"
              className="bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)] hover:bg-[var(--ui-button-hover-bg)] inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--ui-radius-control)] px-3 text-xs font-medium transition-colors"
            >
              Apply
            </button>
          </div>

          {/* Center Controls: Viewport + Single Preview Overlay Selector */}
          <div className="flex min-w-0 items-center justify-self-center gap-1.5">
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

            <Select.Root
              value={overlayMode}
              onValueChange={(next) => setOverlayMode(next as PreviewOverlayMode)}
            >
              <Select.Trigger
                aria-label="Preview overlay"
                title="Preview overlay"
                className="border-[var(--ui-divider)] bg-[var(--ui-control-bg)] text-foreground hover:bg-[var(--ui-control-hover-bg)] inline-flex h-8 min-w-[74px] shrink-0 cursor-pointer items-center justify-center rounded-[var(--ui-radius-control)] border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <Select.Value>
                  {PREVIEW_OVERLAY_OPTIONS.find((o) => o.value === overlayMode)?.label ?? "Clean"}
                </Select.Value>
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner side="bottom" align="center" sideOffset={6} className="isolate z-[80]">
                  <Select.Popup className="border-border bg-[var(--popover)] text-popover-foreground min-w-[110px] rounded-[var(--ui-radius-panel)] border p-1 shadow-[var(--shadow-md)] outline-none">
                    <Select.List className="grid gap-0.5">
                      {PREVIEW_OVERLAY_OPTIONS.map((opt) => (
                        <Select.Item
                          key={opt.value}
                          value={opt.value}
                          className="flex cursor-pointer items-center rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs font-medium outline-none data-[highlighted]:bg-[var(--ui-control-hover-bg)] data-[selected]:bg-[var(--ui-control-active-bg)] data-[selected]:text-primary"
                        >
                          <Select.ItemText>{opt.label}</Select.ItemText>
                        </Select.Item>
                      ))}
                    </Select.List>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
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
                title="Export React TSX"
                className="text-foreground hover:bg-[var(--ui-control-hover-bg)] inline-flex h-full cursor-pointer items-center justify-center px-2.5 text-xs font-medium transition-colors"
              >
                <Share className="size-3.5 shrink-0" />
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
                        <Check className="text-muted-foreground size-3.5" />
                        Apply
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

            {/* Optional UI Overlays to test legibility & surface contrast */}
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
                  <Button size="sm" onClick={handleApplyToStudioTheme}>Apply</Button>
                  <Button size="sm" variant="outline" className="bg-[var(--ui-panel)]/75 backdrop-blur-md" onClick={handleShuffleTemplate}>
                    Next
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
          <div className="studio-builder-panel-body flex flex-col gap-4 p-3.5 pb-10 text-xs">
            <SelectField
              label="Base Engine"
              value={comp.engine}
              options={ENGINE_OPTIONS}
              onValueChange={(v) => {
                const engine = v as BaseEngine
                const nextPatch: Partial<BackgroundComposition> = { engine }
                if (engine === "grain-gradient" && !GRAIN_SHAPE_OPTIONS.some((o) => o.value === comp.shaderShape)) {
                  nextPatch.shaderShape = "wave"
                } else if (engine === "warp" && !WARP_SHAPE_OPTIONS.some((o) => o.value === comp.shaderShape)) {
                  nextPatch.shaderShape = "simplex"
                }
                updateComp(nextPatch)
              }}
            />

            {/* Base Surface (tracks active theme unless customized) */}
            <div className="grid gap-2 rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-bg)] p-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Edit base surface color"
                  aria-expanded={basePickerOpen}
                  onClick={() => setBasePickerOpen((v) => !v)}
                  className="size-7 shrink-0 cursor-pointer rounded-[var(--ui-radius-control)] border border-border shadow-xs transition-transform hover:scale-105"
                  style={{ backgroundColor: cssColor(activeBaseTone) }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-foreground text-xs font-medium">Base Surface</span>
                    <span className="text-muted-foreground font-mono text-[10px] uppercase">{opaqueHex(activeBaseTone)}</span>
                  </div>
                </div>
                {comp.baseColorCustom ? (
                  <button
                    type="button"
                    onClick={() => updateComp({ baseColorCustom: false })}
                    className="text-muted-foreground hover:text-foreground cursor-pointer rounded-[var(--ui-radius-control)] px-1.5 py-0.5 text-[10px] font-medium hover:bg-[var(--ui-control-hover-bg)]"
                    title="Follow active theme background"
                  >
                    Theme
                  </button>
                ) : (
                  <span className="text-muted-foreground px-1.5 text-[10px]">Theme</span>
                )}
              </div>
              {basePickerOpen ? (
                <div className="border-t border-border/70 pt-2">
                  <ColorPicker
                    label="Base Surface"
                    value={activeBaseTone}
                    onChange={(baseColor) => updateComp({ baseColor, baseColorCustom: true })}
                  />
                </div>
              ) : null}
            </div>

            {/* 1, 2, or 3 Color Mix */}
            {comp.engine !== "plain" ? (
              <BackgroundColorMixControls
                colors={colors}
                maxColors={maxMixColors}
                value={{
                  colorMixCount: comp.colorMixCount,
                  color1Source: comp.adjacentSource,
                  color1Custom: comp.adjacentColor,
                  color2Source: comp.tertiarySource,
                  color2Custom: comp.tertiaryColor,
                  color3Source: comp.color3Source,
                  color3Custom: comp.color3Color,
                }}
                onChange={(patch) =>
                  updateComp({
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
            ) : null}

            {/* Placement, Angle & Scale */}
            <div className="grid gap-3 border-t border-border pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="workbench-label">Placement & Angle</span>
                {hasTransformChanges ? (
                  <button
                    type="button"
                    onClick={() => updateComp({ angle: 0, offsetX: 0, offsetY: 0, shaderScale: 1 })}
                    className="text-muted-foreground hover:text-foreground cursor-pointer rounded-[var(--ui-radius-control)] px-1.5 py-0.5 text-[10px] font-medium hover:bg-[var(--ui-control-hover-bg)]"
                  >
                    Reset
                  </button>
                ) : null}
              </div>
              <RangeField
                label="Angle"
                value={comp.angle}
                min={0}
                max={360}
                step={5}
                onChange={(angle) => updateComp({ angle })}
                formatValue={(v) => `${v}°`}
              />
              <RangeField
                label="Position X"
                value={comp.offsetX}
                min={-1}
                max={1}
                step={0.02}
                onChange={(offsetX) => updateComp({ offsetX })}
                formatValue={(v) => `${v > 0 ? "+" : ""}${Math.round(v * 100)}%`}
              />
              <RangeField
                label="Position Y"
                value={comp.offsetY}
                min={-1}
                max={1}
                step={0.02}
                onChange={(offsetY) => updateComp({ offsetY })}
                formatValue={(v) => `${v > 0 ? "+" : ""}${Math.round(v * 100)}%`}
              />
              {comp.engine !== "plain" ? (
                <RangeField
                  label="Scale"
                  value={comp.shaderScale}
                  min={0.4}
                  max={2.4}
                  step={0.05}
                  onChange={(shaderScale) => updateComp({ shaderScale })}
                  formatValue={(v) => `${v.toFixed(2)}×`}
                />
              ) : null}
            </div>

            {isGradientEngine ? (
              <div className="grid gap-3 border-t border-border pt-3">
                <div className="workbench-label">Gradient Polish</div>
                <RangeField
                  label="Softness"
                  value={comp.shaderSoftness}
                  min={0}
                  max={1}
                  step={0.05}
                  onChange={(shaderSoftness) => updateComp({ shaderSoftness })}
                  formatValue={(v) => `${Math.round(v * 100)}%`}
                />
                {comp.engine === "conic-gradient" ? (
                  <RangeField
                    label="Layer Opacity"
                    value={comp.shaderOpacity}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(shaderOpacity) => updateComp({ shaderOpacity })}
                    formatValue={(v) => `${Math.round(v * 100)}%`}
                  />
                ) : null}
              </div>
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
                {comp.engine === "dithering" || comp.engine === "grain-gradient" || comp.engine === "warp" ? (
                  <SelectField
                    label="Shape"
                    value={comp.shaderShape}
                    options={
                      comp.engine === "grain-gradient"
                        ? GRAIN_SHAPE_OPTIONS
                        : comp.engine === "warp"
                          ? WARP_SHAPE_OPTIONS
                          : DITHER_SHAPE_OPTIONS
                    }
                    onValueChange={(v) => updateComp({ shaderShape: v as ShaderShape })}
                  />
                ) : null}
                {comp.engine === "dithering" || comp.engine === "image-dithering" ? (
                  <>
                    <SelectField
                      label="Dither Matrix"
                      value={comp.shaderType}
                      options={DITHER_TYPES.map((t) => ({ value: t, label: t === "random" ? "Random" : `${t} Bayer` }))}
                      onValueChange={(v) => updateComp({ shaderType: v as DitherType })}
                    />
                    <MappedRangeField
                      label="Pixel Size"
                      value={comp.shaderSize}
                      spec={CONTROL_RANGES.background.shaderSize}
                      onChange={(shaderSize) => updateComp({ shaderSize })}
                    />
                  </>
                ) : null}
                <MappedRangeField
                  label="Motion Speed"
                  value={comp.shaderSpeed}
                  spec={CONTROL_RANGES.background.shaderSpeed}
                  onChange={(shaderSpeed) => updateComp({ shaderSpeed })}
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
                {comp.engine === "mesh-gradient" || comp.engine === "warp" ? (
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
                {comp.engine === "grain-gradient" || comp.engine === "warp" || comp.engine === "god-rays" ? (
                  <RangeField
                    label="Softness"
                    value={comp.shaderSoftness}
                    min={0}
                    max={1}
                    step={0.05}
                    onChange={(shaderSoftness) => updateComp({ shaderSoftness })}
                    formatValue={(v) => `${Math.round(v * 100)}%`}
                  />
                ) : null}
                {comp.engine === "grain-gradient" ? (
                  <RangeField
                    label="Grain Noise"
                    value={comp.shaderNoise}
                    min={0}
                    max={1}
                    step={0.05}
                    onChange={(shaderNoise) => updateComp({ shaderNoise })}
                    formatValue={(v) => `${Math.round(v * 100)}%`}
                  />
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
                  {comp.pattern !== "concentric-rings" && comp.pattern !== "perspective-grid" ? (
                    <RangeField
                      label="Pattern Angle"
                      value={comp.patternAngle}
                      min={0}
                      max={180}
                      step={5}
                      onChange={(patternAngle) => updateComp({ patternAngle })}
                      formatValue={(v) => `${v}°`}
                    />
                  ) : null}
                  {comp.pattern !== "perspective-grid" ? (
                    <SwitchField
                      label="Radial edge fade"
                      checked={comp.patternRadialMask}
                      onChange={(patternRadialMask) => updateComp({ patternRadialMask })}
                    />
                  ) : null}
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
                  label="Shafts Intensity"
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
