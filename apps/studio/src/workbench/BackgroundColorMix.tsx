import { useState } from "react"
import { Select } from "@base-ui/react/select"

import {
  BACKGROUND_ADJACENT_SOURCES,
  BACKGROUND_COLOR_MIX_COUNTS,
  cssColor,
  formatTone,
  wrapHue,
  type BackgroundAdjacentSource,
  type BackgroundColorMixCount,
  type ModeColors,
  type Tone,
} from "@navin_hill/ui-studio-theme"

import { ColorPicker } from "./ColorPicker"

export const COLOR_SOURCE_LABELS: Record<BackgroundAdjacentSource, string> = {
  accent: "Accent",
  secondary: "Secondary",
  tertiary: "Chart 3",
  custom: "Custom",
}

export const opaqueHex = (color: Tone) => formatTone({ ...color, opacity: 1 }, "hex").slice(0, 7)

/** Resolves a color slot from either a theme token or its custom OKLCH tone. */
export function resolveMixColorTone(
  source: BackgroundAdjacentSource | undefined,
  customTone: Tone | undefined,
  colors: ModeColors,
  fallback: Tone,
): Tone {
  if (source === "accent") return colors.accent
  if (source === "secondary") return colors.secondary
  if (source === "tertiary") {
    return (
      colors.graphs[2] ?? {
        ...colors.accent,
        hue: wrapHue(colors.accent.hue + 48),
        lightness: Math.min(0.88, colors.accent.lightness + 0.08),
      }
    )
  }
  if (source === "custom" && customTone) return customTone
  return fallback
}

/** Interpolates a soft intermediate tone between two OKLCH tones without introducing foreign hues. */
export function blendTone(a: Tone, b: Tone, t: number): Tone {
  const k = Math.max(0, Math.min(1, t))
  // Shortest hue arc when both tones have noticeable chroma; otherwise adopt the chromatic hue.
  let hue = b.hue
  if (a.chroma > 0.01 && b.chroma > 0.01) {
    let diff = ((b.hue - a.hue + 540) % 360) - 180
    hue = wrapHue(a.hue + diff * k)
  } else if (a.chroma > b.chroma) {
    hue = a.hue
  }
  return {
    hue,
    lightness: a.lightness + (b.lightness - a.lightness) * k,
    chroma: a.chroma + (b.chroma - a.chroma) * k,
  }
}

export interface ColorMixValue {
  colorMixCount: BackgroundColorMixCount
  color1Source: BackgroundAdjacentSource
  color1Custom?: Tone
  color2Source: BackgroundAdjacentSource
  color2Custom?: Tone
  color3Source: BackgroundAdjacentSource
  color3Custom?: Tone
}

export function resolveMixTones(colors: ModeColors, value: Partial<ColorMixValue>): Tone[] {
  const count = value.colorMixCount ?? 2
  const fallback3 =
    colors.graphs[2] ?? {
      ...colors.accent,
      hue: wrapHue(colors.accent.hue + 48),
      lightness: Math.min(0.88, colors.accent.lightness + 0.08),
    }
  const c1 = resolveMixColorTone(value.color1Source, value.color1Custom, colors, colors.accent)
  if (count === 1) return [c1]
  const c2 = resolveMixColorTone(value.color2Source, value.color2Custom, colors, colors.secondary)
  if (count === 2) return [c1, c2]
  const c3 = resolveMixColorTone(value.color3Source, value.color3Custom, colors, fallback3)
  return [c1, c2, c3]
}

interface BackgroundColorMixControlsProps {
  colors: ModeColors
  value: ColorMixValue
  /** Maximum mix colors supported by the active engine (1 for strict 2-tone dithering, 3 for multi-stop engines). */
  maxColors?: 1 | 2 | 3
  onChange: (patch: Partial<ColorMixValue>) => void
}

/**
 * Unified 1 / 2 / 3 color mix editor.
 * Users pick how many colors blend onto the base surface (1, 2, or 3) and can either bind
 * each slot to a live theme token or click the swatch / choose Custom to pick any color freely.
 */
export function BackgroundColorMixControls({
  colors,
  value,
  maxColors = 3,
  onChange,
}: BackgroundColorMixControlsProps) {
  const [openSlot, setOpenSlot] = useState<number | null>(null)
  const activeCount = Math.min(maxColors, value.colorMixCount) as BackgroundColorMixCount

  const fallback3: Tone = colors.graphs[2] ?? {
    ...colors.accent,
    hue: wrapHue(colors.accent.hue + 48),
    lightness: Math.min(0.88, colors.accent.lightness + 0.08),
  }

  const slots: Array<{
    index: 1 | 2 | 3
    label: string
    source: BackgroundAdjacentSource
    custom: Tone | undefined
    fallback: Tone
    onSource: (source: BackgroundAdjacentSource, resolvedTone: Tone) => void
    onTone: (tone: Tone) => void
  }> = [
    {
      index: 1,
      label: "Color 1",
      source: value.color1Source,
      custom: value.color1Custom,
      fallback: colors.accent,
      onSource: (source, resolved) =>
        onChange({
          color1Source: source,
          ...(source === "custom" && !value.color1Custom ? { color1Custom: { ...resolved } } : {}),
        }),
      onTone: (tone) => onChange({ color1Source: "custom", color1Custom: { ...tone } }),
    },
    {
      index: 2,
      label: "Color 2",
      source: value.color2Source,
      custom: value.color2Custom,
      fallback: colors.secondary,
      onSource: (source, resolved) =>
        onChange({
          color2Source: source,
          ...(source === "custom" && !value.color2Custom ? { color2Custom: { ...resolved } } : {}),
        }),
      onTone: (tone) => onChange({ color2Source: "custom", color2Custom: { ...tone } }),
    },
    {
      index: 3,
      label: "Color 3",
      source: value.color3Source,
      custom: value.color3Custom,
      fallback: fallback3,
      onSource: (source, resolved) =>
        onChange({
          color3Source: source,
          ...(source === "custom" && !value.color3Custom ? { color3Custom: { ...resolved } } : {}),
        }),
      onTone: (tone) => onChange({ color3Source: "custom", color3Custom: { ...tone } }),
    },
  ]

  return (
    <div className="grid min-w-0 grid-cols-1 gap-2.5">
      {maxColors > 1 ? (
        <div className="grid min-w-0 grid-cols-1 gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="workbench-label">Color Mix</span>
            <span className="workbench-value">{activeCount === 1 ? "1 Color" : `${activeCount} Colors`}</span>
          </div>
          <div
            role="group"
            aria-label="Number of mix colors"
            className="grid grid-cols-3 gap-1 rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] p-0.5"
          >
            {BACKGROUND_COLOR_MIX_COUNTS.filter((n) => n <= maxColors).map((count) => {
              const selected = activeCount === count
              return (
                <button
                  key={count}
                  type="button"
                  aria-pressed={selected}
                  data-mix-count={count}
                  onClick={() => onChange({ colorMixCount: count })}
                  className={
                    "inline-flex h-7 min-w-0 cursor-pointer items-center justify-center truncate rounded-[calc(var(--ui-radius-control)-2px)] px-1 text-xs font-medium whitespace-nowrap transition-colors " +
                    (selected
                      ? "bg-[var(--ui-button-bg)] text-[var(--ui-button-foreground)]"
                      : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                  }
                >
                  {count === 1 ? "1 Color" : `${count} Colors`}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      <div className="grid min-w-0 grid-cols-1 gap-2">
        {slots.slice(0, activeCount).map((slot) => {
          const resolved = resolveMixColorTone(slot.source, slot.custom, colors, slot.fallback)
          const hex = opaqueHex(resolved)
          const pickerOpen = openSlot === slot.index
          return (
            <div
              key={slot.index}
              data-mix-slot={slot.index}
              className="grid min-w-0 grid-cols-1 gap-2 rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-bg)] p-2"
            >
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  aria-label={`Edit ${slot.label} color`}
                  aria-expanded={pickerOpen}
                  title="Click to pick any custom color"
                  onClick={() => setOpenSlot((cur) => (cur === slot.index ? null : slot.index))}
                  className="size-7 shrink-0 cursor-pointer rounded-[var(--ui-radius-control)] border border-border shadow-xs transition-transform hover:scale-105"
                  style={{ backgroundColor: cssColor(resolved) }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-foreground truncate text-xs font-medium">{slot.label}</span>
                    <span className="text-muted-foreground shrink-0 font-mono text-[10px] uppercase">{hex}</span>
                  </div>
                </div>
                <Select.Root
                  value={slot.source}
                  onValueChange={(next) => {
                    const source = next as BackgroundAdjacentSource
                    slot.onSource(source, resolved)
                    if (source === "custom") setOpenSlot(slot.index)
                  }}
                >
                  <Select.Trigger
                    aria-label={`${slot.label} source`}
                    className="inline-flex h-7 w-[88px] shrink-0 cursor-pointer items-center justify-center truncate rounded-[var(--ui-radius-control)] border border-border bg-[var(--ui-control-bg)] px-2 text-[11px] font-medium text-foreground transition-colors hover:bg-[var(--ui-control-hover-bg)]"
                  >
                    <Select.Value>{COLOR_SOURCE_LABELS[slot.source]}</Select.Value>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner side="bottom" align="end" sideOffset={6} alignItemWithTrigger={false} collisionPadding={8} className="z-[90]">
                      <Select.Popup className="max-h-56 min-w-[110px] overflow-auto rounded-[var(--ui-radius-panel)] border border-border bg-[var(--popover)] p-1 text-popover-foreground shadow-[var(--shadow-md)]">
                        <Select.List className="grid gap-0.5">
                          {BACKGROUND_ADJACENT_SOURCES.map((source) => (
                            <Select.Item
                              key={source}
                              value={source}
                              className="flex cursor-pointer items-center rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs outline-none data-[highlighted]:bg-[var(--ui-control-hover-bg)] data-[selected]:bg-[var(--ui-control-active-bg)] data-[selected]:text-primary"
                            >
                              <Select.ItemText>{COLOR_SOURCE_LABELS[source]}</Select.ItemText>
                            </Select.Item>
                          ))}
                        </Select.List>
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select.Root>
              </div>
              {pickerOpen ? (
                <div className="border-t border-border/70 pt-2">
                  <ColorPicker label={slot.label} value={resolved} onChange={slot.onTone} />
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
