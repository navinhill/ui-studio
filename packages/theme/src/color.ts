import { clampChroma, converter, parse } from "culori"
import type { Layer, Tone } from "./schema.ts"

export const COLOR_FORMATS = ["oklch", "hsl", "rgb", "hex"] as const
export type ColorFormat = (typeof COLOR_FORMATS)[number]

interface OklchValue { mode: "oklch"; l: number; c: number; h?: number; alpha?: number }
const clamp = (value: number) => Math.min(1, Math.max(0, value))
const rounded = (value: number, digits = 3) => Number(value.toFixed(digits))

export function parseColor(value: string | undefined): Layer | null {
  if (!value) return null
  const parsed = parse(value.trim())
  if (!parsed) return null
  const color = converter("oklch")(parsed) as OklchValue
  if (!Number.isFinite(color.l) || !Number.isFinite(color.c)) return null
  return {
    hue: Number.isFinite(color.h) ? ((color.h! % 360) + 360) % 360 : 0,
    lightness: color.l,
    chroma: color.c,
    opacity: color.alpha ?? 1,
  }
}

export function cssColor({ hue, lightness, chroma, opacity }: Layer | (Tone & { opacity?: number })): string {
  const base = `${rounded(lightness)} ${rounded(chroma)} ${rounded(hue)}`
  return typeof opacity === "number" && opacity < 1 ? `oklch(${base} / ${rounded(opacity)})` : `oklch(${base})`
}

function inGamut(tone: Layer) {
  const source = { mode: "oklch" as const, l: tone.lightness, c: tone.chroma, h: tone.hue, alpha: tone.opacity }
  return clampChroma(source, "oklch") as OklchValue
}
function rgbChannels(tone: Layer) {
  const rgb = converter("rgb")(inGamut(tone)) as { r: number; g: number; b: number }
  return [rgb.r, rgb.g, rgb.b].map((channel) => Math.round(clamp(channel) * 255)) as [number, number, number]
}
const hexByte = (value: number) => value.toString(16).padStart(2, "0")

export function formatTone(toneInput: Tone | Layer, format: ColorFormat): string {
  const tone = { ...toneInput, opacity: "opacity" in toneInput ? toneInput.opacity : 1 }
  if (format === "oklch") return cssColor(tone)
  if (format === "hex") {
    const bytes = rgbChannels(tone)
    return "#" + bytes.map(hexByte).join("") + (tone.opacity < 1 ? hexByte(Math.round(clamp(tone.opacity) * 255)) : "")
  }
  if (format === "rgb") {
    const [r, g, b] = rgbChannels(tone)
    const alpha = tone.opacity < 1 ? ` / ${rounded(tone.opacity, 3)}` : ""
    return `rgb(${r} ${g} ${b}${alpha})`
  }
  const hsl = converter("hsl")(inGamut(tone)) as { h?: number; s: number; l: number }
  const alpha = tone.opacity < 1 ? ` / ${rounded(tone.opacity, 3)}` : ""
  return `hsl(${rounded(hsl.h ?? 0, 2)} ${rounded(hsl.s * 100, 2)}% ${rounded(hsl.l * 100, 2)}%${alpha})`
}

export interface ToneFormats { hex: string; rgba: string; hsla: string; hsv: string; cmyk: string }

/** sRGB channels (0-255) for canvas painting and format readouts. */
export function toneRgb(input: Tone | Layer): [number, number, number] {
  return rgbChannels({ ...input, opacity: "opacity" in input ? input.opacity : 1 })
}

const alphaText = (alpha: number) => String(Number(clamp(alpha).toFixed(2)))

/** Every color readout shown in the color picker, computed from the tone's gamut-mapped sRGB. */
export function toneFormats(input: Tone | Layer): ToneFormats {
  const tone = { ...input, opacity: "opacity" in input ? input.opacity : 1 }
  const [r, g, b] = rgbChannels(tone)
  const alpha = clamp(tone.opacity)
  const hsl = converter("hsl")(inGamut(tone)) as { h?: number; s: number; l: number }
  const rn = r / 255, gn = g / 255, bn = b / 255
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), delta = max - min
  let hue = 0
  if (delta > 0) {
    if (max === rn) hue = ((gn - bn) / delta) % 6
    else if (max === gn) hue = (bn - rn) / delta + 2
    else hue = (rn - gn) / delta + 4
    hue = ((hue * 60) + 360) % 360
  }
  const saturation = max === 0 ? 0 : delta / max
  const value = max
  const k = 1 - max
  const cmyk = k >= 1
    ? [0, 0, 0, 100]
    : [
      Math.round(((1 - rn - k) / (1 - k)) * 100),
      Math.round(((1 - gn - k) / (1 - k)) * 100),
      Math.round(((1 - bn - k) / (1 - k)) * 100),
      Math.round(k * 100),
    ]
  return {
    hex: formatTone(tone, "hex").toUpperCase(),
    rgba: r + ", " + g + ", " + b + ", " + alphaText(alpha),
    hsla: Math.round(((hsl.h ?? 0) % 360 + 360) % 360) + ", " + Math.round(hsl.s * 100) + "%, " + Math.round(hsl.l * 100) + "%, " + alphaText(alpha),
    hsv: Math.round(hue) + ", " + Math.round(saturation * 100) + "%, " + Math.round(value * 100) + "%",
    cmyk: cmyk.map((part) => part + "%").join(", "),
  }
}

const OKLCH_PATTERN = /oklch\(\s*([+-]?(?:\d+\.)?\d+)\s+([+-]?(?:\d+\.)?\d+)\s+([+-]?(?:\d+\.)?\d+)(?:\s*\/\s*([+-]?(?:\d+\.)?\d+))?\s*\)/g
/** Converts literal OKLCH colors while leaving variable/color-mix expressions valid. */
export function formatCssColors(css: string, format: ColorFormat): string {
  if (format === "oklch") return css
  return css.replace(OKLCH_PATTERN, (_match, l, c, h, alpha) => formatTone({
    lightness: Number(l), chroma: Number(c), hue: Number(h), opacity: alpha == null ? 1 : Number(alpha),
  }, format))
}
