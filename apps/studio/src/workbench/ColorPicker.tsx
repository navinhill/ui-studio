import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"

import { cssColor, formatRange, parseColor, TONE_RANGE, toneFormats, toneRgb, type Layer, type Tone } from "@navin_hill/ui-studio-theme"
import { CopyIconButton } from "../components/CopyIconButton"

const focusRing = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const round = (value: number, digits = 3) => Number(value.toFixed(digits))
const padSize = { width: 72, height: 48 }

interface VerticalSliderProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  trackStyle: CSSProperties
  valueText: string
  onChange: (value: number) => void
}

function VerticalSlider({ label, value, min, max, step, trackStyle, valueText, onChange }: VerticalSliderProps) {
  const commit = (raw: number) => onChange(clamp(round(Math.round(raw / step) * step, 4), min, max))
  const updateFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = clamp((event.clientY - rect.top) / rect.height, 0, 1)
    commit(min + ratio * (max - min))
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const big = (max - min) / 12
    let next = value
    if (event.key === "ArrowUp" || event.key === "ArrowRight") next = value + step
    else if (event.key === "ArrowDown" || event.key === "ArrowLeft") next = value - step
    else if (event.key === "PageUp") next = value + big
    else if (event.key === "PageDown") next = value - big
    else if (event.key === "Home") next = min
    else if (event.key === "End") next = max
    else return
    event.preventDefault()
    commit(next)
  }
  const percent = clamp((value - min) / (max - min), 0, 1) * 100
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={round(value)}
      aria-valuetext={valueText}
      onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); updateFromPointer(event) }}
      onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) updateFromPointer(event) }}
      onKeyDown={onKeyDown}
      className={"relative h-36 w-5 shrink-0 cursor-pointer touch-none overflow-hidden rounded-[var(--ui-radius-control)] border border-border " + focusRing}
      style={trackStyle}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 h-2.5 w-full -translate-y-1/2 border-y border-white/90 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
        style={{ top: percent + "%" }}
      />
    </div>
  )
}

interface ColorPickerProps<T extends Tone | Layer> {
  label: string
  value: T
  onChange: (value: T) => void
}

const FORMAT_NAMES = ["HEX", "RGBA", "HSLA", "HSV", "CMYK"] as const

/**
 * In-style OKLCH color picker: 2D lightness/chroma field, hue and opacity bars,
 * swatch and one color readout. Up/down chevrons above and below the format
 * label cycle HEX → RGBA → HSLA → HSV → CMYK; the copy icon copies the shown value.
 */
export function ColorPicker<T extends Tone | Layer>({ label, value, onChange }: ColorPickerProps<T>) {
  const [formatIndex, setFormatIndex] = useState(0)
  const [hexDraft, setHexDraft] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const padRef = useRef<HTMLDivElement | null>(null)
  const hasOpacity = "opacity" in value
  const opacity = hasOpacity ? (value as Layer).opacity : 1
  const formats = useMemo(() => toneFormats(value), [value.hue, value.lightness, value.chroma, opacity])
  const hexDigits = formats.hex.replace("#", "")

  const emit = (patch: Partial<Tone & { opacity: number }>) => {
    onChange({ ...value, ...patch } as T)
  }
  const setTone = (patch: Partial<Tone>) => emit({
    hue: patch.hue != null ? clamp(round(patch.hue, 3), TONE_RANGE.hue.min, TONE_RANGE.hue.max) : value.hue,
    lightness: patch.lightness != null ? clamp(round(patch.lightness, 3), TONE_RANGE.lightness.min, TONE_RANGE.lightness.max) : value.lightness,
    chroma: patch.chroma != null ? clamp(round(patch.chroma, 3), TONE_RANGE.chroma.min, TONE_RANGE.chroma.max) : value.chroma,
  })

  // Paint the 2D field: x = chroma, y = lightness (top bright, bottom dark) at the active hue.
  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!canvas || !context) return
    canvas.width = padSize.width
    canvas.height = padSize.height
    const image = context.createImageData(padSize.width, padSize.height)
    for (let y = 0; y < padSize.height; y += 1) {
      const lightness = 1 - (y + 0.5) / padSize.height
      for (let x = 0; x < padSize.width; x += 1) {
        const chroma = ((x + 0.5) / padSize.width) * TONE_RANGE.chroma.max
        const [r, g, b] = toneRgb({ hue: value.hue, lightness, chroma })
        const index = (y * padSize.width + x) * 4
        image.data[index] = r
        image.data[index + 1] = g
        image.data[index + 2] = b
        image.data[index + 3] = 255
      }
    }
    context.putImageData(image, 0, 0)
  }, [value.hue])

  const updatePadFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = clamp((event.clientX - rect.left) / rect.width, 0, 1)
    const y = clamp((event.clientY - rect.top) / rect.height, 0, 1)
    setTone({ chroma: x * TONE_RANGE.chroma.max, lightness: 1 - y })
  }
  const onPadKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const chromaStep = event.shiftKey ? 0.05 : 0.01
    const lightStep = event.shiftKey ? 0.05 : 0.01
    let chroma = value.chroma
    let lightness = value.lightness
    if (event.key === "ArrowRight") chroma += chromaStep
    else if (event.key === "ArrowLeft") chroma -= chromaStep
    else if (event.key === "ArrowUp") lightness += lightStep
    else if (event.key === "ArrowDown") lightness -= lightStep
    else if (event.key === "Home") { chroma = 0; lightness = 1 }
    else if (event.key === "End") { chroma = TONE_RANGE.chroma.max; lightness = 0 }
    else return
    event.preventDefault()
    setTone({ chroma, lightness })
  }

  const applyHex = (raw: string) => {
    const cleaned = raw.trim().replace(/^#/, "")
    if (!/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(cleaned)) return false
    const parsed = parseColor("#" + cleaned)
    if (!parsed) return false
    if (hasOpacity && cleaned.length === 8) emit({ hue: parsed.hue, lightness: parsed.lightness, chroma: parsed.chroma, opacity: parsed.opacity })
    else setTone({ hue: parsed.hue, lightness: parsed.lightness, chroma: parsed.chroma })
    return true
  }

  const hueTrack: CSSProperties = {
    background: "linear-gradient(to bottom, hsl(0 85% 55%), hsl(60 85% 55%), hsl(120 85% 45%), hsl(180 85% 45%), hsl(240 85% 55%), hsl(300 85% 55%), hsl(360 85% 55%))",
  }
  const opacityTrack: CSSProperties = {
    backgroundImage: "linear-gradient(to bottom, " + cssColor({ ...value, opacity: 0 }) + ", " + cssColor({ ...value, opacity: 1 }) + "), " +
      "conic-gradient(#d4d4d4 25%, transparent 0 50%, #d4d4d4 0 75%, transparent 0)",
    backgroundSize: "100% 100%, 10px 10px",
  }

  const formatValues: Record<(typeof FORMAT_NAMES)[number], string> = {
    HEX: formats.hex, RGBA: formats.rgba, HSLA: formats.hsla, HSV: formats.hsv, CMYK: formats.cmyk,
  }
  const formatName = FORMAT_NAMES[formatIndex] ?? "HEX"
  const formatValue = formatValues[formatName]
  const stepFormat = (delta: number) => {
    setFormatIndex((current) => (current + delta + FORMAT_NAMES.length) % FORMAT_NAMES.length)
  }

  const markerLeft = (value.chroma / TONE_RANGE.chroma.max) * 100
  const markerTop = (1 - value.lightness) * 100

  return (
    <div className="grid min-w-0 grid-cols-1 gap-2" data-color-picker={label}>
      <div className="flex items-stretch gap-2">
        <div
          ref={padRef}
          role="slider"
          tabIndex={0}
          aria-label={label + " lightness and chroma"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(value.lightness * 100)}
          aria-valuetext={"Lightness " + formatRange(value.lightness, TONE_RANGE.lightness) + ", chroma " + formatRange(value.chroma, TONE_RANGE.chroma)}
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); updatePadFromPointer(event) }}
          onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) updatePadFromPointer(event) }}
          onKeyDown={onPadKeyDown}
          className={"relative h-36 min-w-0 flex-1 cursor-crosshair touch-none overflow-hidden rounded-[var(--ui-radius-control)] border border-border " + focusRing}
        >
          <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-[var(--ui-radius-pill)] border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.45)]"
            style={{ left: markerLeft + "%", top: markerTop + "%" }}
          />
        </div>
        <VerticalSlider
          label={label + " hue"}
          value={value.hue}
          min={TONE_RANGE.hue.min}
          max={TONE_RANGE.hue.max}
          step={TONE_RANGE.hue.step}
          trackStyle={hueTrack}
          valueText={formatRange(value.hue, TONE_RANGE.hue)}
          onChange={(hue) => setTone({ hue })}
        />
        {hasOpacity ? (
          <VerticalSlider
            label={label + " opacity"}
            value={opacity}
            min={TONE_RANGE.opacity.min}
            max={TONE_RANGE.opacity.max}
            step={TONE_RANGE.opacity.step}
            trackStyle={opacityTrack}
            valueText={formatRange(opacity, TONE_RANGE.opacity)}
            onChange={(next) => emit({ opacity: clamp(round(next, 2), 0, 1) })}
          />
        ) : null}
      </div>

      <div className="flex min-h-14 min-w-0 items-stretch gap-2">
        <div className="color-alpha-grid relative w-16 shrink-0 overflow-hidden rounded-[var(--ui-radius-control)] border border-border">
          <div className="absolute inset-0" style={{ background: cssColor(value) }} />
        </div>
        <div className="flex min-h-14 min-w-0 flex-1 items-stretch overflow-hidden rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] text-xs">
          <div className="flex w-10 shrink-0 flex-col items-center justify-center border-r border-border py-0.5">
            <button
              type="button"
              aria-label={label + " previous color format"}
              title="Previous format"
              onClick={() => stepFormat(-1)}
              className={"inline-flex size-4 items-center justify-center rounded-[var(--ui-radius-control)] text-muted-foreground transition-colors hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground " + focusRing}
            >
              <ChevronUp className="size-3" />
            </button>
            <span className="workbench-label text-[9px] leading-4 text-muted-foreground">{formatName}</span>
            <button
              type="button"
              aria-label={label + " next color format"}
              title="Next format"
              onClick={() => stepFormat(1)}
              className={"inline-flex size-4 items-center justify-center rounded-[var(--ui-radius-control)] text-muted-foreground transition-colors hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground " + focusRing}
            >
              <ChevronDown className="size-3" />
            </button>
          </div>
          {formatName === "HEX" ? (
            <input
              aria-label={label + " hex"}
              spellCheck={false}
              autoComplete="off"
              value={hexDraft ?? hexDigits}
              onChange={(event) => {
                const raw = event.currentTarget.value
                setHexDraft(raw)
                applyHex(raw)
              }}
              onFocus={(event) => setHexDraft(hexDigits)}
              onBlur={() => setHexDraft(null)}
              onKeyDown={(event) => {
                if (event.key === "Enter") { applyHex(event.currentTarget.value); setHexDraft(null); event.currentTarget.blur() }
                if (event.key === "Escape") { setHexDraft(null); event.currentTarget.blur() }
              }}
              className="min-h-14 min-w-0 flex-1 bg-transparent px-2.5 py-2 font-mono text-xs uppercase outline-none"
            />
          ) : (
            <span className="flex min-h-14 min-w-0 flex-1 items-center truncate px-2.5 py-2 font-mono text-[10px]" title={formatValue}>{formatValue}</span>
          )}
          <span className="flex items-center border-l border-border">
            <CopyIconButton label={"Copy " + label + " " + formatName} value={formatValue} className="size-8" />
          </span>
        </div>
      </div>
    </div>
  )
}
