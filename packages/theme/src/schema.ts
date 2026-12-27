/**
 * Parametric theme source model. Existing ui-studio presets and styles are
 * converted into this model; semantic shadcn variables are derived output.
 */

export type Mode = "light" | "dark"
export type PerMode<T> = Record<Mode, T>
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly unknown[] ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K]
}

export interface Tone { hue: number; lightness: number; chroma: number }
export interface Layer extends Tone { opacity: number }

/** CSS-only pattern variants. Kept alongside the WebGL shader variants below. */
export const CSS_BACKGROUND_VARIANTS = ["plain", "dot-grid", "cross-grid", "scanlines"] as const
/** WebGL variants powered by @paper-design/shaders-react. */
export const SHADER_BACKGROUND_VARIANTS = ["dithering", "image-dithering", "mesh-gradient", "grain-gradient", "warp", "god-rays"] as const
export const BACKGROUND_VARIANTS = [...CSS_BACKGROUND_VARIANTS, ...SHADER_BACKGROUND_VARIANTS] as const
export type BackgroundVariant = (typeof BACKGROUND_VARIANTS)[number]
export type ShaderBackgroundVariant = (typeof SHADER_BACKGROUND_VARIANTS)[number]
export const SHADER_SHAPES = ["sphere", "dots", "wave", "ripple", "swirl", "warp", "simplex"] as const
export type ShaderShape = (typeof SHADER_SHAPES)[number]
export const DITHER_TYPES = ["4x4", "8x8", "2x2", "random"] as const
export type DitherType = (typeof DITHER_TYPES)[number]
export const IMAGE_COLOR_MODES = ["duotone", "original"] as const
export type ImageColorMode = (typeof IMAGE_COLOR_MODES)[number]
export const BACKGROUND_ADJACENT_SOURCES = ["accent", "secondary", "tertiary", "custom"] as const
export type BackgroundAdjacentSource = (typeof BACKGROUND_ADJACENT_SOURCES)[number]
export const BACKGROUND_COLOR_MIX_COUNTS = [1, 2, 3] as const
export type BackgroundColorMixCount = (typeof BACKGROUND_COLOR_MIX_COUNTS)[number]
export interface BackgroundLayer extends Layer {
  variant: BackgroundVariant
  patternInk: number
  patternOpacity: number
  gridSize: number
  glowOpacity: number
  scanlineOpacity: number
  shaderShape: ShaderShape
  shaderType: DitherType
  shaderSize: number
  shaderSpeed: number
  /** How many mix colors (1, 2, or 3) blend with the base surface in multi-color engines. */
  colorMixCount?: BackgroundColorMixCount
  /** Color 1 source (default: accent). */
  adjacentSource?: BackgroundAdjacentSource
  /** Custom tone for Color 1 when adjacentSource is "custom". */
  adjacentColor?: Tone
  /** Color 2 source for 2- and 3-color mixes (default: secondary). */
  tertiarySource?: BackgroundAdjacentSource
  /** Custom tone for Color 2 when tertiarySource is "custom". */
  tertiaryColor?: Tone
  /** Color 3 source for 3-color mixes (default: tertiary / chart 3). */
  color3Source?: BackgroundAdjacentSource
  /** Custom tone for Color 3 when color3Source is "custom". */
  color3Color?: Tone
  /** Rotation angle in degrees for shaders & directional backgrounds (0..360). */
  shaderAngle?: number
  /** Horizontal placement offset (-1..1). */
  shaderOffsetX?: number
  /** Vertical placement offset (-1..1). */
  shaderOffsetY?: number
  /** Overall shader zoom scale (0.4..2.4). */
  shaderScale?: number
  /** Compressed data URL for the image-to-dither background flow; null when no image is loaded. */
  image: string | null
  imageMode: ImageColorMode
}

export interface SurfaceScale { shell: Layer; rail: Layer; panel: Layer; surface: Layer }
/** First-class control fills. Quiet controls use base/hover/active; action buttons default to the accent. */
export interface Controls {
  base: Layer
  hover: Layer
  active: Layer
  button: Layer
  buttonHover: Layer
  buttonActive: Layer
}
export interface Dividers {
  tone: Layer
  width: number
  strength: number
  accentTint: number
  edgeGlow: number
}
export interface ShadowSettings {
  tone: Tone
  opacity: number
  blur: number
  spread: number
  offsetX: number
  offsetY: number
}
export interface StatusColors { info: Tone; success: Tone; warning: Tone; error: Tone }

export interface ModeColors {
  ink: Tone
  accent: Tone
  /** Optional brand pop colour used for highlights on brand surfaces (falls back to `accent` when omitted). */
  highlight?: Tone
  secondary: Tone
  status: StatusColors
  graphs: Layer[]
  background: BackgroundLayer
  surfaces: SurfaceScale
  controls: Controls
  shade: Tone
  fills: { muted: number; hover: number }
  inkMuted: number
  dividers: Dividers
  shadow: ShadowSettings
}

export interface RadiusScale { shell: number; panel: number; control: number; pill: number }

export const FONT_ROLES = ["ui", "display", "label", "mono"] as const
export type FontRole = (typeof FONT_ROLES)[number]
export interface FontProfile { sizeAdjust: number; weightAdjust: number; trackingAdjust: number; leadingAdjust: number }
export interface Typography {
  ui: string
  display: string
  label: string
  mono: string
  size: number
  weight: number
  profiles: Record<FontRole, FontProfile>
  /** When on, colour edits re-detect a curated font pairing from the palette and switch fonts. */
  autoPairing: boolean
}

/** Shell regions that can each choose their own surface treatment (there is no separate header region). */
export const SHELL_REGIONS = ["nav", "utility", "content"] as const
export type ShellRegion = (typeof SHELL_REGIONS)[number]
export const SHELL_REGION_LABELS: Record<ShellRegion, string> = {
  nav: "Sidebar",
  utility: "Workbench",
  content: "Content",
}
export const SHELL_SURFACES = ["seamed", "floating"] as const
export type ShellSurface = (typeof SHELL_SURFACES)[number]
export const NAV_PLACEMENTS = ["side", "top"] as const
export type NavPlacement = (typeof NAV_PLACEMENTS)[number]
export const SIDERAIL_COLLAPSE_MODES = ["icons", "hidden"] as const
export type SiderailCollapse = (typeof SIDERAIL_COLLAPSE_MODES)[number]
export const OVERLAY_MODES = ["sheet", "dialogue"] as const
export type OverlayMode = (typeof OVERLAY_MODES)[number]
export const SHEET_LAYOUTS = ["overlay", "push"] as const
export type SheetLayout = (typeof SHEET_LAYOUTS)[number]

/** Scrollbar behaviour shared by every scroll region. */
export interface ScrollbarSettings {
  /** Show the styled scrollbar. When off, scrolling still works but no bar is painted. */
  visible: boolean
  /** Scrollbar thickness in pixels. */
  size: number
}

/** Which shell regions expose a drag-resize handle. */
export interface ShellResizingSettings {
  sidebar: boolean
  footer: boolean
  panel: boolean
}

/** Accessibility helpers that act on source colors. */
export interface AccessibilitySettings {
  /** When on, editing page/surface colors flips text ink dark/light automatically. */
  autoInk: boolean
}

export const CHROME_SURFACES = ["panel", "rail", "glass", "transparent"] as const
export type ChromeSurface = (typeof CHROME_SURFACES)[number]
export const CHROME_TONES = ["surface", "muted", "accent"] as const
export type ChromeTone = (typeof CHROME_TONES)[number]
export const CHROME_BORDERS = ["edge", "all", "none"] as const
export type ChromeBorder = (typeof CHROME_BORDERS)[number]
export const CHROME_SHADOWS = ["none", "xs", "sm", "md"] as const
export type ChromeShadow = (typeof CHROME_SHADOWS)[number]
export const CHROME_RADII = ["auto", "none", "control", "panel", "shell"] as const
export type ChromeRadius = (typeof CHROME_RADII)[number]

export interface HeaderSettings {
  sticky: boolean
  floating: boolean
  surface: ChromeSurface
  tone: ChromeTone
  opacity: number
  blur: number
  border: ChromeBorder
  shadow: ChromeShadow
  radius: ChromeRadius
}

export interface FooterSettings {
  visible: boolean
  sticky: boolean
  surface: ChromeSurface
  tone: ChromeTone
  opacity: number
  height: number
  border: ChromeBorder
  shadow: ChromeShadow
  radius: ChromeRadius
}

export const BUILDER_SHELL_VARIANTS = ["sidebar", "inset", "dual-rail", "top-nav", "hybrid", "workstation", "minimal"] as const
export type BuilderShellVariant = (typeof BUILDER_SHELL_VARIANTS)[number]

export interface BuilderLayoutSettings {
  elementsSurface: ShellSurface
  inspectorSurface: ShellSurface
  canvasSurface: ShellSurface
  shellVariant: BuilderShellVariant
  showNav: boolean
  showHeader: boolean
  defaultView: "page" | "flow"
}

export interface ShellSettings {
  sidebarWidth: number
  utilityWidth: number
  builderElementsWidth: number
  builderInspectorWidth: number
  toolbarHeight: number
  contentWidth: number
  density: number
  surfaceOpacity: number
  /** Navigation rail placement: side column or horizontal top rail. */
  navPlacement: NavPlacement
  /** What a collapsed side rail becomes: an icon rail or fully hidden. */
  siderailCollapse: SiderailCollapse
  /** Narrow-viewport workbench presentation: edge sheet or centered dialogue. */
  overlayMode: OverlayMode
  /** Whether the overlay workbench floats over content or shifts it. */
  sheetLayout: SheetLayout
  /** Seamed (shared hairlines) or floating (card) treatment per shell region. */
  surfaces: Record<ShellRegion, ShellSurface>
  /** Per-region drag-resize switches shown under Layout → Resizing. */
  resizing: ShellResizingSettings
  /** Scrollbar visibility and thickness; gutter space is reserved so content never shifts. */
  scrollbar: ScrollbarSettings
  /** Header presentation, transparency, border, shadow, and radius options. */
  header: HeaderSettings
  /** Footer visibility, presentation, border, shadow, and radius options. */
  footer: FooterSettings
  /** Shared layout and shell semantics for all Studio builders. */
  builder: BuilderLayoutSettings
  /** Whether dropdown/select triggers display a trailing chevron icon (default false). */
  selectChevrons?: boolean
  /** Whether the side rail shows section navigation tabs (default true). */
  sidebarTabs?: boolean
  /** Whether search is shown inline in the sidebar (default false). */
  sidebarSearch?: boolean
}

export interface LibrarySelection { preset: string | null; style: string | null }
export interface ThemeParams {
  version: 1
  colors: PerMode<ModeColors>
  radius: RadiusScale
  typography: Typography
  shell: ShellSettings
  accessibility: AccessibilitySettings
  library: LibrarySelection
}

export const THEME_PARAMS_VERSION = 1 as const
/** Graph 1 follows accent; the remaining graph hues rotate around the wheel. */
export const GRAPH_HUE_OFFSETS = [0, 45, 160, 210, 280] as const
