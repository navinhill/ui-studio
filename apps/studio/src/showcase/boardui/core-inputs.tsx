import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { Popover } from "@base-ui/react/popover"
import {
  AtSign,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  DollarSign,
  FileCode2,
  FileText,
  Hash,
  Loader2,
  Minus,
  Percent,
  Plus,
  Search,
  Send,
  Slash,
  Sparkles,
  Tag as TagIcon,
  User,
  X,
} from "lucide-react"

import { CopyIconButton } from "../../components/CopyIconButton"
import { OptionGroup } from "./OptionGroup"

/* ============================================================================
 * 1. COLOR PICKER & COLOR WELL
 * ========================================================================== */

interface HsbColor {
  h: number
  s: number
  b: number
  a: number
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

function hsbToRgb(h: number, s: number, b: number): [number, number, number] {
  const sn = s / 100
  const bn = b / 100
  const c = bn * sn
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = bn - c
  let r = 0
  let g = 0
  let bl = 0
  if (h < 60) [r, g, bl] = [c, x, 0]
  else if (h < 120) [r, g, bl] = [x, c, 0]
  else if (h < 180) [r, g, bl] = [0, c, x]
  else if (h < 240) [r, g, bl] = [0, x, c]
  else if (h < 300) [r, g, bl] = [x, 0, c]
  else [r, g, bl] = [c, 0, x]
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((bl + m) * 255)]
}

function rgbToHex(r: number, g: number, b: number) {
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()
}

function hexToHsb(hex: string): HsbColor | null {
  const cleaned = hex.trim().replace(/^#/, "")
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null
  const r = parseInt(cleaned.slice(0, 2), 16) / 255
  const g = parseInt(cleaned.slice(2, 4), 16) / 255
  const bl = parseInt(cleaned.slice(4, 6), 16) / 255
  const max = Math.max(r, g, bl)
  const min = Math.min(r, g, bl)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === r) h = 60 * (((g - bl) / d) % 6)
    else if (max === g) h = 60 * ((bl - r) / d + 2)
    else h = 60 * ((r - g) / d + 4)
  }
  if (h < 0) h += 360
  const s = max === 0 ? 0 : (d / max) * 100
  const b = max * 100
  return { h: Math.round(h), s: Math.round(s), b: Math.round(b), a: 1 }
}

const PRESET_SWATCHES = [
  "#EF4444",
  "#F97316",
  "#EAB308",
  "#22C55E",
  "#06B6D4",
  "#6366F1",
  "#D946EF",
]

const CHECKERBOARD =
  "bg-[repeating-conic-gradient(#e4e4e7_0%_25%,#ffffff_0%_50%)] bg-[length:8px_8px] dark:bg-[repeating-conic-gradient(#3f3f46_0%_25%,#27272a_0%_50%)]"

const READOUT_FORMATS = ["HEX", "RGBA", "HSLA", "HSV", "CMYK"] as const
type ReadoutFormat = (typeof READOUT_FORMATS)[number]

function hsbToFormats(color: HsbColor): Record<ReadoutFormat, string> {
  const [r, g, b] = hsbToRgb(color.h, color.s, color.b)
  const hex = rgbToHex(r, g, b)
  const alphaHex = color.a < 1 ? Math.round(clamp(color.a, 0, 1) * 255).toString(16).padStart(2, "0").toUpperCase() : ""
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  const d = max - min
  const hslS = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  const k = 1 - max
  const cmyk =
    k >= 1
      ? [0, 0, 0, 100]
      : [
          Math.round(((1 - rn - k) / (1 - k)) * 100),
          Math.round(((1 - gn - k) / (1 - k)) * 100),
          Math.round(((1 - bn - k) / (1 - k)) * 100),
          Math.round(k * 100),
        ]
  return {
    HEX: hex + alphaHex,
    RGBA: `${r}, ${g}, ${b}, ${Number(clamp(color.a, 0, 1).toFixed(2))}`,
    HSLA: `${color.h}, ${Math.round(hslS * 100)}%, ${Math.round(l * 100)}%, ${Number(clamp(color.a, 0, 1).toFixed(2))}`,
    HSV: `${color.h}, ${color.s}%, ${color.b}%`,
    CMYK: cmyk.map((p) => `${p}%`).join(", "),
  }
}

function ColorPickerEditor({
  color,
  onChange,
  showAlpha = false,
  showReadout = false,
  orientation = "vertical",
  swatches = PRESET_SWATCHES,
  className = "",
}: {
  color: HsbColor
  onChange: (next: HsbColor) => void
  showAlpha?: boolean
  showReadout?: boolean
  orientation?: "vertical" | "horizontal"
  swatches?: string[]
  className?: string
}) {
  const [r, g, b] = hsbToRgb(color.h, color.s, color.b)
  const hex = rgbToHex(r, g, b)
  const formats = useMemo(() => hsbToFormats(color), [color.h, color.s, color.b, color.a])
  const [formatIndex, setFormatIndex] = useState(0)
  const [hexDraft, setHexDraft] = useState(hex)
  const areaRef = useRef<HTMLDivElement>(null)
  const hueRef = useRef<HTMLDivElement>(null)
  const alphaRef = useRef<HTMLDivElement>(null)

  const formatName = READOUT_FORMATS[formatIndex] ?? "HEX"
  const formatValue = formats[formatName]
  const hexDisplay = showReadout ? formats.HEX.replace("#", "") : hex

  useEffect(() => {
    setHexDraft(hexDisplay)
  }, [hexDisplay])

  const updateArea = (clientX: number, clientY: number) => {
    const rect = areaRef.current?.getBoundingClientRect()
    if (!rect) return
    const s = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100)
    const br = clamp((1 - (clientY - rect.top) / rect.height) * 100, 0, 100)
    onChange({ ...color, s: Math.round(s), b: Math.round(br) })
  }

  const updateHue = (clientX: number, clientY: number) => {
    const rect = hueRef.current?.getBoundingClientRect()
    if (!rect) return
    const ratio = orientation === "horizontal"
      ? (clientY - rect.top) / rect.height
      : (clientX - rect.left) / rect.width
    const h = clamp(ratio * 360, 0, 359)
    onChange({ ...color, h: Math.round(h) })
  }

  const updateAlpha = (clientX: number, clientY: number) => {
    const rect = alphaRef.current?.getBoundingClientRect()
    if (!rect) return
    const ratio = orientation === "horizontal"
      ? 1 - (clientY - rect.top) / rect.height
      : (clientX - rect.left) / rect.width
    const a = clamp(ratio, 0, 1)
    onChange({ ...color, a: Math.round(a * 100) / 100 })
  }

  const startDrag = (fn: (x: number, y: number) => void) => (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    fn(e.clientX, e.clientY)
  }

  const moveDrag = (fn: (x: number, y: number) => void) => (e: PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return
    fn(e.clientX, e.clientY)
  }

  const commitHex = () => {
    const cleaned = hexDraft.trim().replace(/^#/, "")
    if (/^[0-9a-fA-F]{8}$/.test(cleaned)) {
      const parsed = hexToHsb(cleaned.slice(0, 6))
      const alpha = Math.round((parseInt(cleaned.slice(6, 8), 16) / 255) * 100) / 100
      if (parsed) {
        onChange({ ...parsed, a: showAlpha ? alpha : color.a })
        return
      }
    }
    const parsed = hexToHsb(hexDraft)
    if (parsed) onChange({ ...parsed, a: color.a })
    else setHexDraft(hexDisplay)
  }

  const stepFormat = (delta: number) => {
    setFormatIndex((cur) => (cur + delta + READOUT_FORMATS.length) % READOUT_FORMATS.length)
  }

  const rgbaCss = `rgba(${r}, ${g}, ${b}, ${color.a})`
  const isHorizontal = orientation === "horizontal"

  const padEl = (
    <div
      ref={areaRef}
      role="slider"
      tabIndex={0}
      aria-label="Saturation and brightness"
      aria-valuetext={`${color.s}% saturation, ${color.b}% brightness`}
      onPointerDown={startDrag(updateArea)}
      onPointerMove={moveDrag(updateArea)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 10 : 2
        if (e.key === "ArrowRight") { e.preventDefault(); onChange({ ...color, s: clamp(color.s + step, 0, 100) }) }
        if (e.key === "ArrowLeft") { e.preventDefault(); onChange({ ...color, s: clamp(color.s - step, 0, 100) }) }
        if (e.key === "ArrowUp") { e.preventDefault(); onChange({ ...color, b: clamp(color.b + step, 0, 100) }) }
        if (e.key === "ArrowDown") { e.preventDefault(); onChange({ ...color, b: clamp(color.b - step, 0, 100) }) }
      }}
      className={
        "relative cursor-crosshair overflow-hidden rounded-[var(--ui-radius-panel)] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] " +
        (isHorizontal ? "h-[168px] min-w-0 flex-1" : "aspect-[3/2] w-full")
      }
      style={{
        backgroundColor: `hsl(${color.h}, 100%, 50%)`,
        backgroundImage:
          "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
      }}
    >
      <span
        className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_2px_6px_rgb(0_0_0/0.3)]"
        style={{ left: `${color.s}%`, top: `${100 - color.b}%`, backgroundColor: hex }}
      />
    </div>
  )

  const hueRailEl = (
    <div
      ref={hueRef}
      role="slider"
      tabIndex={0}
      aria-label="Hue"
      aria-orientation={isHorizontal ? "vertical" : "horizontal"}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={color.h}
      onPointerDown={startDrag(updateHue)}
      onPointerMove={moveDrag(updateHue)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 15 : 3
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); onChange({ ...color, h: (color.h + step) % 360 }) }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); onChange({ ...color, h: (color.h - step + 360) % 360 }) }
      }}
      className={
        "relative cursor-pointer rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] " +
        (isHorizontal ? "h-[168px] w-3.5 shrink-0" : "h-3 w-full")
      }
      style={{
        background: isHorizontal
          ? "linear-gradient(to bottom, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)"
          : "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
      }}
    >
      <span
        className={
          "pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_2px_4px_rgb(0_0_0/0.25)] " +
          (isHorizontal ? "left-1/2" : "top-1/2")
        }
        style={
          isHorizontal
            ? { top: `${(color.h / 360) * 100}%`, backgroundColor: `hsl(${color.h}, 100%, 50%)` }
            : { left: `${(color.h / 360) * 100}%`, backgroundColor: `hsl(${color.h}, 100%, 50%)` }
        }
      />
    </div>
  )

  const alphaRailEl = showAlpha ? (
    <div
      ref={alphaRef}
      role="slider"
      tabIndex={0}
      aria-label="Opacity"
      aria-orientation={isHorizontal ? "vertical" : "horizontal"}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(color.a * 100)}
      onPointerDown={startDrag(updateAlpha)}
      onPointerMove={moveDrag(updateAlpha)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 0.1 : 0.02
        if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); onChange({ ...color, a: clamp(Math.round((color.a + step) * 100) / 100, 0, 1) }) }
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); onChange({ ...color, a: clamp(Math.round((color.a - step) * 100) / 100, 0, 1) }) }
      }}
      className={
        "relative cursor-pointer rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] " +
        (isHorizontal ? "h-[168px] w-3.5 shrink-0 " : "h-3 w-full ") +
        CHECKERBOARD
      }
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: isHorizontal
            ? `linear-gradient(to bottom, rgba(${r},${g},${b},1), rgba(${r},${g},${b},0))`
            : `linear-gradient(to right, rgba(${r},${g},${b},0), rgba(${r},${g},${b},1))`,
        }}
      />
      <span
        className={
          "pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_2px_4px_rgb(0_0_0/0.25)] " +
          (isHorizontal ? "left-1/2" : "top-1/2")
        }
        style={
          isHorizontal
            ? { top: `${(1 - color.a) * 100}%`, backgroundColor: rgbaCss }
            : { left: `${color.a * 100}%`, backgroundColor: rgbaCss }
        }
      />
    </div>
  ) : null

  const readoutAndSwatchesEl = showReadout ? (
    <div className="flex w-full min-w-0 items-center gap-2">
      <span
        className={"relative size-8 shrink-0 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] " + CHECKERBOARD}
      >
        <span className="absolute inset-0" style={{ backgroundColor: rgbaCss }} />
      </span>
      <div className="border-border bg-[var(--ui-control-bg)] flex h-9 min-w-0 flex-1 items-stretch overflow-hidden rounded-[var(--ui-radius-control)] border text-xs">
        <div className="border-border flex w-10 shrink-0 flex-col items-center justify-center border-r">
          <button
            type="button"
            aria-label="Previous color format"
            title="Previous format"
            onClick={() => stepFormat(-1)}
            className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex h-3 w-full cursor-pointer items-center justify-center transition-colors"
          >
            <ChevronUp className="size-2.5" />
          </button>
          <span className="workbench-label text-muted-foreground text-[8px] leading-2.5">{formatName}</span>
          <button
            type="button"
            aria-label="Next color format"
            title="Next format"
            onClick={() => stepFormat(1)}
            className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex h-3 w-full cursor-pointer items-center justify-center transition-colors"
          >
            <ChevronDown className="size-2.5" />
          </button>
        </div>
        {formatName === "HEX" ? (
          <input
            type="text"
            aria-label="Hex color"
            value={hexDraft}
            spellCheck={false}
            onChange={(e) => setHexDraft(e.target.value)}
            onBlur={commitHex}
            onKeyDown={(e) => { if (e.key === "Enter") commitHex() }}
            className="text-foreground min-w-0 flex-1 bg-transparent px-2 font-mono text-[11px] uppercase outline-none"
          />
        ) : (
          <span className="text-foreground flex min-w-0 flex-1 items-center truncate px-2 font-mono text-[10px]" title={formatValue}>
            {formatValue}
          </span>
        )}
        {showAlpha ? (
          <span className="border-border/70 text-muted-foreground flex shrink-0 items-center border-l px-1.5 font-mono text-[10px] tabular-nums">
            {Math.round(color.a * 100)}%
          </span>
        ) : null}
        <span className="border-border flex shrink-0 items-center border-l">
          <CopyIconButton label={`Copy ${formatName}`} value={formatValue} className="size-8 rounded-none" />
        </span>
      </div>
    </div>
  ) : (
    <>
      <div className="flex w-full items-center gap-2">
        <span
          className={"relative size-8 shrink-0 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] " + CHECKERBOARD}
        >
          <span className="absolute inset-0" style={{ backgroundColor: rgbaCss }} />
        </span>
        <input
          type="text"
          aria-label="Hex color"
          value={hexDraft}
          spellCheck={false}
          onChange={(e) => setHexDraft(e.target.value)}
          onBlur={commitHex}
          onKeyDown={(e) => { if (e.key === "Enter") commitHex() }}
          className="bg-muted/70 text-foreground focus:bg-background focus:ring-primary/50 h-8 min-w-0 flex-1 rounded-[var(--ui-radius-control)] px-2.5 font-mono text-xs uppercase transition-all outline-none focus:ring-2"
        />
        {showAlpha ? (
          <span className="bg-muted/70 text-muted-foreground flex h-8 items-center rounded-[var(--ui-radius-control)] px-2 font-mono text-xs tabular-nums">
            {Math.round(color.a * 100)}%
          </span>
        ) : null}
      </div>

      {swatches.length ? (
        <div className="grid w-full grid-cols-7 gap-1.5 pt-0.5" role="group" aria-label="Preset swatches">
          {swatches.map((swatch) => {
            const active = swatch.toUpperCase() === hex
            return (
              <button
                key={swatch}
                type="button"
                aria-label={swatch}
                aria-pressed={active}
                onClick={() => {
                  const parsed = hexToHsb(swatch)
                  if (parsed) onChange({ ...parsed, a: color.a })
                }}
                className="relative aspect-square w-full cursor-pointer rounded-full transition-transform duration-150 hover:scale-110"
                style={{
                  backgroundColor: swatch,
                  boxShadow: active
                    ? "inset 0 0 0 2px #fff, inset 0 0 0 3.5px rgba(0,0,0,0.35)"
                    : "inset 0 0 0 1px rgba(0,0,0,0.1)",
                }}
              />
            )
          })}
        </div>
      ) : null}
    </>
  )

  return (
    <div
      data-color-picker-orientation={orientation}
      className={
        (isHorizontal
          ? "flex w-[280px] max-w-full flex-col gap-3 select-none "
          : "flex w-[256px] max-w-full flex-col gap-3 select-none ") + className
      }
    >
      {isHorizontal ? (
        <div className="flex w-full items-stretch gap-2.5">
          {padEl}
          {hueRailEl}
          {alphaRailEl}
        </div>
      ) : (
        <>
          {padEl}
          <div className="flex w-full flex-col gap-2.5">
            {hueRailEl}
            {alphaRailEl}
          </div>
        </>
      )}
      {readoutAndSwatchesEl}
    </div>
  )
}

function ColorPickerShowcase({ orientation }: { orientation: "vertical" | "horizontal" }) {
  const [mode, setMode] = useState<"full" | "opacity" | "readout" | "well">("readout")
  const [color, setColor] = useState<HsbColor>({ h: 205, s: 60, b: 95, a: 0.72 })
  const [wellOpen, setWellOpen] = useState(false)
  const [r, g, b] = hsbToRgb(color.h, color.s, color.b)
  const hex = rgbToHex(r, g, b)

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <OptionGroup
        label="Variant"
        value={mode}
        onChange={setMode}
        options={[
          { value: "full", label: "Inline Picker" },
          { value: "opacity", label: "With Opacity" },
          { value: "readout", label: "Opacity & Readout" },
          { value: "well", label: "Color Well" },
        ]}
      />

      {mode === "well" ? (
        <div className="border-border bg-card flex items-center gap-4 rounded-[var(--ui-radius-panel)] border px-5 py-4 shadow-[var(--shadow-xs)]">
          <div className="flex flex-col gap-0.5">
            <span className="text-foreground text-sm font-medium">Brand Accent</span>
            <span className="text-muted-foreground font-mono text-xs">{hex}</span>
          </div>
          <Popover.Root open={wellOpen} onOpenChange={setWellOpen}>
            <Popover.Trigger
              type="button"
              aria-label="Pick brand color"
              className="size-9 cursor-pointer rounded-full border border-black/10 shadow-[var(--shadow-xs)] transition-transform hover:scale-105"
              style={{ backgroundColor: `rgba(${r},${g},${b},${color.a})` }}
            />
            <Popover.Portal>
              <Popover.Positioner side="bottom" align="end" sideOffset={8} className="isolate z-[80]">
                <Popover.Popup className="border-border bg-[var(--popover)] rounded-[var(--ui-radius-panel)] border p-3 shadow-[var(--shadow-md)] outline-none">
                  <ColorPickerEditor color={color} onChange={setColor} showAlpha showReadout orientation={orientation} />
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        </div>
      ) : (
        <div className="border-border bg-card rounded-[var(--ui-radius-panel)] border p-4 shadow-[var(--shadow-xs)]">
          <ColorPickerEditor
            color={color}
            onChange={setColor}
            showAlpha={mode === "opacity" || mode === "readout"}
            showReadout={mode === "readout"}
            orientation={orientation}
          />
        </div>
      )}
    </div>
  )
}

export function BoardColorPickerDemo() {
  return <ColorPickerShowcase orientation="vertical" />
}

export function BoardColorPickerHorizontalDemo() {
  return <ColorPickerShowcase orientation="horizontal" />
}

/* ============================================================================
 * 2. TAG GROUP
 * ========================================================================== */

interface TagItem {
  id: string
  label: string
  tone: "neutral" | "blue" | "emerald" | "amber" | "rose" | "purple"
}

const INITIAL_TAGS: TagItem[] = [
  { id: "design", label: "Design Systems", tone: "blue" },
  { id: "tokens", label: "Tokens", tone: "purple" },
  { id: "accessibility", label: "Accessibility", tone: "emerald" },
  { id: "motion", label: "Motion", tone: "amber" },
  { id: "charts", label: "Charts", tone: "rose" },
  { id: "layout", label: "Layout", tone: "neutral" },
]

const TONE_CLASSES: Record<TagItem["tone"], string> = {
  neutral: "bg-muted text-foreground/85 hover:bg-muted/80",
  blue: "bg-blue-500/12 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20",
  emerald: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20",
  amber: "bg-amber-500/15 text-amber-800 dark:text-amber-300 hover:bg-amber-500/25",
  rose: "bg-rose-500/12 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20",
  purple: "bg-purple-500/12 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20",
}

export function BoardTagGroupDemo() {
  const [mode, setMode] = useState<"multiple" | "single" | "removable">("multiple")
  const [size, setSize] = useState<"medium" | "small">("medium")
  const [selected, setSelected] = useState<Set<string>>(() => new Set(["design", "accessibility"]))
  const [tags, setTags] = useState<TagItem[]>(INITIAL_TAGS)

  const toggle = (id: string) => {
    if (mode === "removable") return
    setSelected((prev) => {
      const next = new Set(prev)
      if (mode === "single") {
        return new Set(prev.has(id) ? [] : [id])
      }
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const remove = (id: string) => setTags((prev) => prev.filter((t) => t.id !== id))

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <OptionGroup
          label="Behavior"
          value={mode}
          onChange={(next) => {
            setMode(next)
            if (next === "removable" && tags.length === 0) setTags(INITIAL_TAGS)
          }}
          options={[
            { value: "multiple", label: "Multi Select" },
            { value: "single", label: "Single Select" },
            { value: "removable", label: "Removable" },
          ]}
        />
        <OptionGroup
          label="Size"
          value={size}
          onChange={setSize}
          options={[
            { value: "medium", label: "Medium" },
            { value: "small", label: "Small" },
          ]}
        />
      </div>

      <div className="border-border bg-card flex w-full flex-col gap-2.5 rounded-[var(--ui-radius-panel)] border p-5 shadow-[var(--shadow-xs)]">
        <div className="flex items-center justify-between">
          <span className="text-foreground text-xs font-medium">Topics</span>
          {mode === "removable" && tags.length < INITIAL_TAGS.length ? (
            <button
              type="button"
              onClick={() => setTags(INITIAL_TAGS)}
              className="text-primary cursor-pointer text-xs font-medium hover:underline"
            >
              Restore tags
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Topics">
          {tags.length === 0 ? (
            <span className="text-muted-foreground py-1 text-xs">No topics selected.</span>
          ) : (
            tags.map((tag) => {
              const isSelected = mode !== "removable" && selected.has(tag.id)
              return (
                <div
                  key={tag.id}
                  onClick={() => toggle(tag.id)}
                  onKeyDown={(e) => {
                    if (mode === "removable" && (e.key === "Backspace" || e.key === "Delete")) {
                      e.preventDefault()
                      remove(tag.id)
                    } else if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      toggle(tag.id)
                    }
                  }}
                  tabIndex={0}
                  role={mode === "removable" ? "group" : "button"}
                  aria-pressed={mode === "removable" ? undefined : isSelected}
                  className={
                    "inline-flex items-center gap-1.5 rounded-[var(--ui-radius-control)] font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring " +
                    (size === "small" ? "h-6 px-2 text-[11px] " : "h-7 px-2.5 text-xs ") +
                    (mode === "removable" ? "cursor-default " : "cursor-pointer ") +
                    (isSelected ? "bg-primary text-primary-foreground shadow-[var(--shadow-xs)]" : TONE_CLASSES[tag.tone])
                  }
                >
                  <TagIcon className={size === "small" ? "size-3" : "size-3.5"} aria-hidden="true" />
                  <span>{tag.label}</span>
                  {mode === "removable" ? (
                    <button
                      type="button"
                      aria-label={`Remove ${tag.label}`}
                      onClick={(e) => { e.stopPropagation(); remove(tag.id) }}
                      className="hover:bg-foreground/10 -mr-1 flex size-4 cursor-pointer items-center justify-center rounded transition-colors"
                    >
                      <X className="size-3" />
                    </button>
                  ) : null}
                </div>
              )
            })
          )}
        </div>
        <p className="text-muted-foreground text-xs">
          {mode === "removable"
            ? "Click a close button or press Backspace on a focused tag to remove it."
            : `${selected.size} active filter${selected.size === 1 ? "" : "s"} selected.`}
        </p>
      </div>
    </div>
  )
}

/* ============================================================================
 * 3. TIME FIELD
 * ========================================================================== */

export function BoardTimeFieldDemo() {
  const [cycle, setCycle] = useState<"12" | "24">("12")
  const [granularity, setGranularity] = useState<"minute" | "second">("minute")
  const [hours, setHours] = useState(9)
  const [minutes, setMinutes] = useState(30)
  const [seconds, setSeconds] = useState(0)
  const [period, setPeriod] = useState<"AM" | "PM">("AM")

  const displayHour = cycle === "24" ? String(hours).padStart(2, "0") : String(hours % 12 === 0 ? 12 : hours % 12).padStart(2, "0")
  const stepHour = (delta: number) => setHours((h) => (h + delta + 24) % 24)
  const stepMinute = (delta: number) => setMinutes((m) => (m + delta + 60) % 60)
  const stepSecond = (delta: number) => setSeconds((s) => (s + delta + 60) % 60)

  const handleSegmentKey = (stepFn: (d: number) => void) => (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowUp") { e.preventDefault(); stepFn(1) }
    if (e.key === "ArrowDown") { e.preventDefault(); stepFn(-1) }
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <OptionGroup
          label="Clock"
          value={cycle}
          onChange={setCycle}
          options={[
            { value: "12", label: "12 Hour" },
            { value: "24", label: "24 Hour" },
          ]}
        />
        <OptionGroup
          label="Precision"
          value={granularity}
          onChange={setGranularity}
          options={[
            { value: "minute", label: "Minutes" },
            { value: "second", label: "Seconds" },
          ]}
        />
      </div>

      <div className="flex w-full max-w-xs flex-col gap-1.5">
        <span className="text-foreground text-xs font-medium">Meeting start time</span>
        <div className="border-border bg-muted/60 focus-within:bg-background focus-within:ring-primary/50 flex h-10 items-center gap-2 rounded-[var(--ui-radius-control)] border px-3 transition-all focus-within:ring-2">
          <Clock className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          <div className="flex items-center font-mono text-sm tabular-nums">
            <button
              type="button"
              aria-label="Hours"
              onClick={() => stepHour(1)}
              onKeyDown={handleSegmentKey(stepHour)}
              className="focus:bg-primary focus:text-primary-foreground hover:bg-background cursor-pointer rounded px-1 py-0.5 transition-colors outline-none"
            >
              {displayHour}
            </button>
            <span className="text-muted-foreground px-0.5">:</span>
            <button
              type="button"
              aria-label="Minutes"
              onClick={() => stepMinute(5)}
              onKeyDown={handleSegmentKey(stepMinute)}
              className="focus:bg-primary focus:text-primary-foreground hover:bg-background cursor-pointer rounded px-1 py-0.5 transition-colors outline-none"
            >
              {String(minutes).padStart(2, "0")}
            </button>
            {granularity === "second" ? (
              <>
                <span className="text-muted-foreground px-0.5">:</span>
                <button
                  type="button"
                  aria-label="Seconds"
                  onClick={() => stepSecond(5)}
                  onKeyDown={handleSegmentKey(stepSecond)}
                  className="focus:bg-primary focus:text-primary-foreground hover:bg-background cursor-pointer rounded px-1 py-0.5 transition-colors outline-none"
                >
                  {String(seconds).padStart(2, "0")}
                </button>
              </>
            ) : null}
            {cycle === "12" ? (
              <button
                type="button"
                aria-label="AM or PM"
                onClick={() => setPeriod((p) => (p === "AM" ? "PM" : "AM"))}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault()
                    setPeriod((p) => (p === "AM" ? "PM" : "AM"))
                  }
                }}
                className="focus:bg-primary focus:text-primary-foreground hover:bg-background ml-1.5 cursor-pointer rounded px-1.5 py-0.5 font-sans text-xs font-medium transition-colors outline-none"
              >
                {period}
              </button>
            ) : null}
          </div>
        </div>
        <p className="text-muted-foreground text-xs">
          Focus any segment and use Up or Down arrow keys to adjust the time.
        </p>
      </div>
    </div>
  )
}

/* ============================================================================
 * 4. TOKEN INPUT
 * ========================================================================== */

interface InlineToken {
  id: string
  type: "file" | "command" | "person"
  label: string
}

const FILE_SUGGESTIONS = [
  { id: "sidebar.tsx", label: "StudioSidebar.tsx", meta: "src/components", type: "file" as const },
  { id: "theme.ts", label: "resolve.ts", meta: "packages/theme", type: "file" as const },
  { id: "builder.tsx", label: "BuilderWorkspace.tsx", meta: "src/builder", type: "file" as const },
  { id: "alex", label: "Alex Rivera", meta: "Design Lead", type: "person" as const },
]

const COMMAND_SUGGESTIONS = [
  { id: "review", label: "/review", meta: "Audit diff and tests", type: "command" as const },
  { id: "refactor", label: "/refactor", meta: "Simplify active module", type: "command" as const },
  { id: "tokens", label: "/tokens", meta: "Check contrast & spacing", type: "command" as const },
]

export function BoardTokenInputDemo() {
  const [tokens, setTokens] = useState<InlineToken[]>([
    { id: "t1", type: "command", label: "/review" },
    { id: "t2", type: "file", label: "StudioSidebar.tsx" },
  ])
  const [text, setText] = useState("and check focus rings across dark themes")
  const [trigger, setTrigger] = useState<"@" | "/" | null>(null)
  const [highlightIndex, setHighlightIndex] = useState(0)
  const [submitted, setSubmitted] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const suggestions = useMemo(() => {
    if (!trigger) return []
    const match = text.match(trigger === "@" ? /@([\w.-]*)$/ : /\/([\w.-]*)$/)
    const q = (match?.[1] ?? "").toLowerCase()
    const pool = trigger === "@" ? FILE_SUGGESTIONS : COMMAND_SUGGESTIONS
    return pool.filter((item) => item.label.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q))
  }, [trigger, text])

  const insertSuggestion = (item: (typeof FILE_SUGGESTIONS)[number] | (typeof COMMAND_SUGGESTIONS)[number]) => {
    setTokens((prev) => [...prev, { id: `${item.id}-${Date.now()}`, type: item.type, label: item.label }])
    setText((prev) => prev.replace(trigger === "@" ? /@[\w.-]*$/ : /\/[\w.-]*$/, "").trimEnd())
    setTrigger(null)
    setHighlightIndex(0)
    inputRef.current?.focus()
  }

  const handleChange = (val: string) => {
    setText(val)
    if (/(?:^|\s)@[\w.-]*$/.test(val)) {
      setTrigger("@")
      setHighlightIndex(0)
    } else if (/(?:^|\s)\/[\w.-]*$/.test(val)) {
      setTrigger("/")
      setHighlightIndex(0)
    } else {
      setTrigger(null)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (trigger && suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setHighlightIndex((i) => (i + 1) % suggestions.length)
        return
      }
      if (e.key === "ArrowUp") {
        e.preventDefault()
        setHighlightIndex((i) => (i - 1 + suggestions.length) % suggestions.length)
        return
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault()
        const picked = suggestions[highlightIndex]
        if (picked) insertSuggestion(picked)
        return
      }
      if (e.key === "Escape") {
        e.preventDefault()
        setTrigger(null)
        return
      }
    }
    if (e.key === "Backspace" && text === "" && tokens.length > 0) {
      e.preventDefault()
      setTokens((prev) => prev.slice(0, -1))
    } else if (e.key === "Enter" && !trigger) {
      e.preventDefault()
      const serialized = [...tokens.map((t) => `[${t.label}]`), text.trim()].filter(Boolean).join(" ")
      if (serialized) setSubmitted(serialized)
    }
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="relative">
        <div
          onClick={() => inputRef.current?.focus()}
          className="border-border bg-card focus-within:ring-primary/50 flex min-h-14 flex-wrap items-center gap-1.5 rounded-[var(--ui-radius-panel)] border p-2.5 shadow-[var(--shadow-xs)] transition-all focus-within:ring-2"
        >
          {tokens.map((token) => (
            <span
              key={token.id}
              className={
                "inline-flex h-7 items-center gap-1.5 rounded-[var(--ui-radius-control)] px-2 text-xs font-medium " +
                (token.type === "command"
                  ? "bg-primary/14 text-primary"
                  : "bg-muted text-foreground")
              }
            >
              {token.type === "command" ? (
                <Sparkles className="size-3" />
              ) : token.type === "person" ? (
                <User className="size-3" />
              ) : (
                <FileCode2 className="size-3" />
              )}
              <span>{token.label}</span>
              <button
                type="button"
                aria-label={`Remove ${token.label}`}
                onClick={(e) => { e.stopPropagation(); setTokens((prev) => prev.filter((t) => t.id !== token.id)) }}
                className="hover:bg-foreground/10 -mr-0.5 flex size-4 cursor-pointer items-center justify-center rounded"
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            type="text"
            aria-label="Prompt with tokens"
            value={text}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type @ to attach files or / for commands..."
            className="text-foreground placeholder:text-muted-foreground min-w-[180px] flex-1 bg-transparent px-1 text-sm outline-none"
          />
          <button
            type="button"
            aria-label="Submit prompt"
            onClick={() => {
              const serialized = [...tokens.map((t) => `[${t.label}]`), text.trim()].filter(Boolean).join(" ")
              if (serialized) setSubmitted(serialized)
            }}
            className="bg-primary text-primary-foreground flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-90"
          >
            <Send className="size-3.5" />
          </button>
        </div>

        {trigger && suggestions.length > 0 ? (
          <div
            role="listbox"
            className="border-border bg-[var(--popover)] text-popover-foreground absolute top-full left-0 z-30 mt-2 w-72 rounded-[var(--ui-radius-panel)] border p-1.5 shadow-[var(--shadow-md)]"
          >
            <div className="text-muted-foreground px-2 py-1 text-[10px] font-medium tracking-wider uppercase">
              {trigger === "@" ? "Files & People" : "Commands"}
            </div>
            {suggestions.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={idx === highlightIndex}
                onMouseDown={(e) => { e.preventDefault(); insertSuggestion(item) }}
                className={
                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors " +
                  (idx === highlightIndex ? "bg-[var(--ui-control-active-bg)] text-foreground font-medium" : "hover:bg-[var(--ui-control-hover-bg)]")
                }
              >
                <span className="flex items-center gap-2 truncate">
                  {item.type === "command" ? <Code2 className="text-primary size-3.5" /> : item.type === "person" ? <User className="text-muted-foreground size-3.5" /> : <FileText className="text-muted-foreground size-3.5" />}
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="text-muted-foreground shrink-0 text-[11px]">{item.meta}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setText((prev) => `${prev ? prev + " " : ""}@`)
              setTrigger("@")
              inputRef.current?.focus()
            }}
            className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] inline-flex h-7 cursor-pointer items-center gap-1 rounded-[var(--ui-radius-control)] border px-2.5 text-xs font-medium transition-colors"
          >
            <AtSign className="size-3" /> Mention file
          </button>
          <button
            type="button"
            onClick={() => {
              setText((prev) => `${prev ? prev + " " : ""}/`)
              setTrigger("/")
              inputRef.current?.focus()
            }}
            className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] inline-flex h-7 cursor-pointer items-center gap-1 rounded-[var(--ui-radius-control)] border px-2.5 text-xs font-medium transition-colors"
          >
            <Slash className="size-3" /> Insert command
          </button>
        </div>
        {submitted ? (
          <span className="text-muted-foreground truncate text-xs font-mono">{submitted}</span>
        ) : null}
      </div>
    </div>
  )
}

/* ============================================================================
 * 5. NUMBER FIELD
 * ========================================================================== */

export function BoardNumberFieldDemo() {
  const [format, setFormat] = useState<"decimal" | "currency" | "percent">("currency")
  const [size, setSize] = useState<"medium" | "small">("medium")
  const [value, setValue] = useState(49)

  const config =
    format === "currency"
      ? { label: "Seat Price", min: 0, max: 500, step: 5, icon: DollarSign, hint: "Billed monthly per active workspace seat." }
      : format === "percent"
        ? { label: "Discount Rate", min: 0, max: 100, step: 5, icon: Percent, hint: "Applied automatically to annual invoices." }
        : { label: "Team Seats", min: 1, max: 50, step: 1, icon: Hash, hint: "Minimum 1 seat, maximum 50 seats." }

  const Icon = config.icon
  const safeVal = clamp(value, config.min, config.max)
  const formatted =
    format === "currency"
      ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(safeVal)
      : format === "percent"
        ? `${safeVal}%`
        : String(safeVal)

  const step = (delta: number) => setValue((v) => clamp(v + delta, config.min, config.max))

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <OptionGroup
          label="Format"
          value={format}
          onChange={(next) => {
            setFormat(next)
            setValue(next === "currency" ? 49 : next === "percent" ? 20 : 8)
          }}
          options={[
            { value: "currency", label: "Currency" },
            { value: "percent", label: "Percent" },
            { value: "decimal", label: "Integer" },
          ]}
        />
        <OptionGroup
          label="Size"
          value={size}
          onChange={setSize}
          options={[
            { value: "medium", label: "Medium" },
            { value: "small", label: "Small" },
          ]}
        />
      </div>

      <div className="flex w-full max-w-xs flex-col gap-1.5">
        <label className="text-foreground text-xs font-medium">{config.label}</label>
        <div
          className={
            "border-border bg-muted/60 focus-within:bg-background focus-within:ring-primary/50 flex items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5 transition-all focus-within:ring-2 " +
            (size === "small" ? "h-8" : "h-10")
          }
        >
          <Icon className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          <input
            type="text"
            inputMode="numeric"
            aria-label={config.label}
            value={formatted}
            onChange={(e) => {
              const num = Number(e.target.value.replace(/[^\d.-]/g, ""))
              if (Number.isFinite(num)) setValue(clamp(num, config.min, config.max))
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp") { e.preventDefault(); step(config.step) }
              if (e.key === "ArrowDown") { e.preventDefault(); step(-config.step) }
            }}
            className="text-foreground min-w-0 flex-1 bg-transparent font-mono text-sm tabular-nums outline-none"
          />
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              aria-label="Decrease"
              disabled={safeVal <= config.min}
              onClick={() => step(-config.step)}
              className="text-muted-foreground hover:bg-background hover:text-foreground flex size-6 cursor-pointer items-center justify-center rounded transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label="Increase"
              disabled={safeVal >= config.max}
              onClick={() => step(config.step)}
              className="text-muted-foreground hover:bg-background hover:text-foreground flex size-6 cursor-pointer items-center justify-center rounded transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
        </div>
        <p className="text-muted-foreground text-xs">{config.hint}</p>
      </div>
    </div>
  )
}

/* ============================================================================
 * 6. SEARCH FIELD
 * ========================================================================== */

const TEAM_MEMBERS = [
  { name: "Elena Rostova", role: "Design Systems" },
  { name: "Marcus Chen", role: "Frontend Architecture" },
  { name: "Priya Nair", role: "Product Engineering" },
  { name: "Liam O'Connor", role: "Motion & Interaction" },
  { name: "Sora Takahashi", role: "Accessibility" },
]

export function BoardSearchFieldDemo() {
  const [shape, setShape] = useState<"pill" | "rounded">("pill")
  const [loading, setLoading] = useState<"idle" | "loading">("idle")
  const [query, setQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = TEAM_MEMBERS.filter(
    (m) =>
      m.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      m.role.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <OptionGroup
          label="Shape"
          value={shape}
          onChange={setShape}
          options={[
            { value: "pill", label: "Pill" },
            { value: "rounded", label: "Rounded" },
          ]}
        />
        <OptionGroup
          label="State"
          value={loading}
          onChange={setLoading}
          options={[
            { value: "idle", label: "Idle" },
            { value: "loading", label: "Loading" },
          ]}
        />
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3">
        <div
          className={
            "border-border bg-muted/60 focus-within:bg-background focus-within:ring-primary/50 flex h-10 items-center gap-2 border px-3 transition-all focus-within:ring-2 " +
            (shape === "pill" ? "rounded-full" : "rounded-[var(--ui-radius-control)]")
          }
        >
          {loading === "loading" ? (
            <Loader2 className="text-primary size-4 shrink-0 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          )}
          <input
            ref={inputRef}
            type="search"
            aria-label="Search teammates"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("")
            }}
            placeholder="Search teammates..."
            className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("")
                inputRef.current?.focus()
              }}
              className="bg-muted text-muted-foreground hover:text-foreground flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
            >
              <X className="size-3" />
            </button>
          ) : null}
        </div>

        <div className="border-border bg-card divide-border divide-y overflow-hidden rounded-[var(--ui-radius-panel)] border">
          {filtered.length === 0 ? (
            <p className="text-muted-foreground px-3.5 py-4 text-center text-xs">No teammates match your query.</p>
          ) : (
            filtered.map((member) => (
              <div key={member.name} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                <span className="text-foreground font-medium">{member.name}</span>
                <span className="text-muted-foreground">{member.role}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
