import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"

import { cssColor, formatRange, parseColor, TONE_RANGE, toneFormats, toneRgb, type Layer, type Tone } from "@navin_hill/ui-studio-theme"
import { CopyIconButton } from "../components/CopyIconButton"

const focusRing = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const round = (value: number, digits = 3) => Number(value.toFixed(digits))
const padSize = { width: 96, height: 64 }

interface HorizontalSliderProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  trackStyle: CSSProperties
  thumbColor: string
  valueText: string
  checkerboard?: boolean
  disabled?: boolean
  onChange: (value: number) => void
}

function HorizontalSlider({
  label,
  value,
  min,
  max,
  step,
  trackStyle,
  thumbColor,
  valueText,
  checkerboard = false,
  disabled = false,
  onChange,
}: HorizontalSliderProps) {
  const commit = (raw: number) => {
    if (disabled) return
    onChange(clamp(round(Math.round(raw / step) * step, 4), min, max))
  }
  const updateFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1)
    commit(min + ratio * (max - min))
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    const big = (max - min) / 12
    let next = value
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = value + step
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = value - step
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
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-orientation="horizontal"
      aria-disabled={disabled || undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={round(value)}
      aria-valuetext={valueText}
      onPointerDown={(event) => {
        if (disabled) return
        event.currentTarget.setPointerCapture(event.pointerId)
        updateFromPointer(event)
      }}
      onPointerMove={(event) => {
        if (!disabled && event.currentTarget.hasPointerCapture(event.pointerId)) updateFromPointer(event)
      }}
      onKeyDown={onKeyDown}
      className={
        "relative h-3 w-full touch-none rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] " +
        (checkerboard ? "color-alpha-grid " : "") +
        (disabled ? "cursor-default opacity-60 " : "cursor-pointer ") +
        focusRing
      }
      style={checkerboard ? undefined : trackStyle}
    >
      {checkerboard ? (
        <div className="pointer-events-none absolute inset-0 rounded-full" style={trackStyle} />
      ) : null}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_2px_4px_rgb(0_0_0/0.3)]"
        style={{ left: `${percent}%`, backgroundColor: thumbColor }}
      />
    </div>
  )
}

interface ColorPickerProps<T extends Tone | Layer> {
  label: string
  value: T
  onChange: (value: T) => void
  /** Optional external opacity binding for Tone sources that store opacity on a sibling field (e.g. Shadow). */
  opacityValue?: number
  onOpacityChange?: (opacity: number) => void
}

const FORMAT_NAMES = ["HEX", "RGBA", "HSLA", "HSV", "CMYK"] as const

/**
 * Vertical-stack OKLCH color picker with opacity rail and slimmer format-cycling readout:
 * 2D lightness/chroma field -> horizontal hue rail -> horizontal opacity rail ->
 * circular swatch + slimmer bordered format-cycling readout (HEX/RGBA/HSLA/HSV/CMYK) + copy.
 */
export function ColorPicker<T extends Tone | Layer>({
  label,
  value,
  onChange,
  opacityValue,
  onOpacityChange,
}: ColorPickerProps<T>) {
  const [formatIndex, setFormatIndex] = useState(0)
  const [hexDraft, setHexDraft] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const hasLayerOpacity = "opacity" in value
  const hasExternalOpacity = typeof opacityValue === "number" && typeof onOpacityChange === "function"
  const supportsOpacity = hasLayerOpacity || hasExternalOpacity
  const opacity = hasLayerOpacity ? (value as Layer).opacity : (opacityValue ?? 1)
  const effectiveValue = useMemo(
    () => (supportsOpacity ? { ...value, opacity } : value),
    [value, supportsOpacity, opacity],
  )
  const formats = useMemo(
    () => toneFormats(effectiveValue),
    [value.hue, value.lightness, value.chroma, opacity],
  )
  const hexDigits = formats.hex.replace("#", "")

  const emit = (patch: Partial<Tone & { opacity: number }>) => {
    if (patch.opacity != null && hasExternalOpacity && !hasLayerOpacity) {
      onOpacityChange?.(patch.opacity)
      const { opacity: _drop, ...tonePatch } = patch
      if (Object.keys(tonePatch).length > 0) onChange({ ...value, ...tonePatch } as T)
      return
    }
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
    if (supportsOpacity && cleaned.length === 8) {
      emit({ hue: parsed.hue, lightness: parsed.lightness, chroma: parsed.chroma, opacity: parsed.opacity })
    } else {
      setTone({ hue: parsed.hue, lightness: parsed.lightness, chroma: parsed.chroma })
    }
    return true
  }

  const hueTrack: CSSProperties = {
    background:
      "linear-gradient(to right, oklch(0.65 0.22 0), oklch(0.65 0.22 60), oklch(0.65 0.22 120), oklch(0.65 0.22 180), oklch(0.65 0.22 240), oklch(0.65 0.22 300), oklch(0.65 0.22 360))",
  }
  const opacityTrack: CSSProperties = {
    background: `linear-gradient(to right, ${cssColor({ ...value, opacity: 0 })}, ${cssColor({ ...value, opacity: 1 })})`,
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
  const liveColor = cssColor(effectiveValue)
  const hueColor = `oklch(0.65 0.22 ${round(value.hue, 1)})`

  return (
    <div className="flex min-w-0 flex-col gap-2.5 select-none" data-color-picker={label} data-color-picker-variant="vertical-opacity-readout">
      <div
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
        className={"relative aspect-[3/2] w-full cursor-crosshair touch-none overflow-hidden rounded-[var(--ui-radius-panel)] border border-border " + focusRing}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
          style={{ left: markerLeft + "%", top: markerTop + "%", backgroundColor: cssColor({ ...value, opacity: 1 }) }}
        />
      </div>

      <HorizontalSlider
        label={label + " hue"}
        value={value.hue}
        min={TONE_RANGE.hue.min}
        max={TONE_RANGE.hue.max}
        step={TONE_RANGE.hue.step}
        trackStyle={hueTrack}
        thumbColor={hueColor}
        valueText={formatRange(value.hue, TONE_RANGE.hue)}
        onChange={(hue) => setTone({ hue })}
      />

      <HorizontalSlider
        label={label + " opacity"}
        value={opacity}
        min={TONE_RANGE.opacity.min}
        max={TONE_RANGE.opacity.max}
        step={TONE_RANGE.opacity.step}
        trackStyle={opacityTrack}
        thumbColor={liveColor}
        valueText={formatRange(opacity, TONE_RANGE.opacity)}
        checkerboard
        disabled={!supportsOpacity}
        onChange={(next) => emit({ opacity: clamp(round(next, 2), 0, 1) })}
      />

      <div className="flex min-w-0 items-center gap-2">
        <div className="color-alpha-grid relative size-8 shrink-0 overflow-hidden rounded-full border border-border">
          <div className="absolute inset-0" style={{ background: liveColor }} />
        </div>
        <div className="flex h-9 min-w-0 flex-1 items-stretch overflow-hidden rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] text-xs">
          <div className="flex w-10 shrink-0 flex-col items-center justify-center border-r border-border">
            <button
              type="button"
              aria-label={label + " previous color format"}
              title="Previous format"
              onClick={() => stepFormat(-1)}
              className={"inline-flex h-3 w-full cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground " + focusRing}
            >
              <ChevronUp className="size-2.5" />
            </button>
            <span className="workbench-label text-[8px] leading-2.5 text-muted-foreground">{formatName}</span>
            <button
              type="button"
              aria-label={label + " next color format"}
              title="Next format"
              onClick={() => stepFormat(1)}
              className={"inline-flex h-3 w-full cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground " + focusRing}
            >
              <ChevronDown className="size-2.5" />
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
              onFocus={() => setHexDraft(hexDigits)}
              onBlur={() => setHexDraft(null)}
              onKeyDown={(event) => {
                if (event.key === "Enter") { applyHex(event.currentTarget.value); setHexDraft(null); event.currentTarget.blur() }
                if (event.key === "Escape") { setHexDraft(null); event.currentTarget.blur() }
              }}
              className="min-w-0 flex-1 bg-transparent px-2 font-mono text-[11px] uppercase outline-none"
            />
          ) : (
            <span className="flex min-w-0 flex-1 items-center truncate px-2 font-mono text-[10px]" title={formatValue}>{formatValue}</span>
          )}
          <span className="flex w-10 shrink-0 items-center justify-center border-l border-border/70 font-mono text-[10px] tabular-nums text-muted-foreground">
            {Math.round(opacity * 100)}%
          </span>
          <span className="flex shrink-0 items-center border-l border-border">
            <CopyIconButton label={"Copy " + label + " " + formatName} value={formatValue} className="size-8 rounded-none" />
          </span>
        </div>
      </div>
    </div>
  )
}
