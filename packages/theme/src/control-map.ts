export interface RangeSpec {
  min: number
  max: number
  step: number
  unit?: "px" | "%" | "em" | "rem" | "°" | "×"
  digits?: number
}

const range = (min: number, max: number, step: number, unit?: RangeSpec["unit"], digits?: number): RangeSpec =>
  Object.freeze({ min, max, step, unit, ...(digits == null ? {} : { digits }) })

export const TONE_RANGE = {
  hue: range(0, 360, 1, undefined, 0),
  lightness: range(0, 1, 0.001, undefined, 3),
  chroma: range(0, 0.4, 0.001, undefined, 3),
  opacity: range(0, 1, 0.01, "%", 0),
} as const

/** One source of truth for bounds, steps and formatting across every editor. */
export const CONTROL_RANGES = {
  background: {
    patternInk: range(0, 1, 0.01, "%", 0),
    patternOpacity: range(0, 1, 0.01, "%", 0),
    gridSize: range(4, 64, 1, "px", 0),
    glowOpacity: range(0, 1, 0.01, "%", 0),
    scanlineOpacity: range(0, 1, 0.01, "%", 0),
    shaderSize: range(0.5, 16, 0.1, "px", 1),
    shaderSpeed: range(0, 1, 0.01, undefined, 2),
    shaderAngle: range(0, 360, 5, "°", 0),
    shaderOffsetX: range(-1, 1, 0.02, "%", 0),
    shaderOffsetY: range(-1, 1, 0.02, "%", 0),
    shaderScale: range(0.4, 2.4, 0.05, "×", 2),
  },
  header: {
    opacity: range(0, 1, 0.05, "%", 0),
    blur: range(0, 24, 1, "px", 0),
  },
  footer: {
    opacity: range(0, 1, 0.05, "%", 0),
    height: range(28, 64, 2, "px", 0),
  },
  shell: {
    sidebarWidth: range(160, 420, 4, "px", 0),
    utilityWidth: range(280, 560, 4, "px", 0),
    builderElementsWidth: range(200, 440, 4, "px", 0),
    builderInspectorWidth: range(200, 440, 4, "px", 0),
    toolbarHeight: range(40, 96, 2, "px", 0),
    contentWidth: range(640, 1600, 20, "px", 0),
    surfaceOpacity: range(0.4, 1.4, 0.05, "%", 0),
    density: range(0.6, 1.4, 0.05, "%", 0),
  },
  scrollbar: {
    size: range(4, 24, 1, "px", 0),
  },
  divider: {
    width: range(0, 4, 1, "px", 0),
    strength: range(0, 1, 0.05, "%", 0),
    accentTint: range(0, 1, 0.05, "%", 0),
    edgeGlow: range(0, 1, 0.05, "%", 0),
  },
  radius: {
    // Industry-standard pill: 999px reaches full round on any component height
    // (Tailwind rounded-full uses infinity; 999px is the common fixed sentinel).
    shell: range(0, 48, 1, "px", 0), panel: range(0, 48, 1, "px", 0),
    control: range(0, 48, 1, "px", 0), pill: range(0, 999, 1, "px", 0),
  },
  shadow: {
    opacity: range(0, 1, 0.01, "%", 0), blur: range(0, 100, 0.5, "px", 1),
    spread: range(-50, 50, 0.5, "px", 1), offsetX: range(-50, 50, 0.5, "px", 1),
    offsetY: range(-50, 50, 0.5, "px", 1),
  },
  fills: {
    muted: range(0, 1, 0.01, "%", 0), hover: range(0, 1, 0.01, "%", 0),
    inkMuted: range(0, 1, 0.01, "%", 0),
  },
  typography: {
    size: range(-1, 1, 0.05), weight: range(-1, 1, 0.05),
    sizeAdjust: range(-0.2, 0.2, 0.01, undefined, 2),
    weightAdjust: range(-140, 140, 5, undefined, 0),
    trackingAdjust: range(-0.1, 0.2, 0.005, "em", 3),
    leadingAdjust: range(-0.2, 0.2, 0.01, undefined, 2),
  },
} as const

export function formatRange(value: number, spec: RangeSpec) {
  if (spec.unit === "%") return Math.round(value * 100) + "%"
  return value.toFixed(spec.digits ?? 0) + (spec.unit ?? "")
}

export function clampToRange(value: number, spec: RangeSpec) {
  return Math.min(spec.max, Math.max(spec.min, value))
}
