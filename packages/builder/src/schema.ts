import type { ThemeParams } from "@navin_hill/ui-studio-theme"

export const BUILDER_SCHEMA_VERSION = 1 as const

export type NodeId = string
export type ScreenId = string
export type OverlayId = string

export const BREAKPOINTS = ["sm", "md", "lg"] as const
export type Breakpoint = (typeof BREAKPOINTS)[number]

export const DOCUMENT_MODES = ["app", "site", "bento"] as const
export type DocumentMode = (typeof DOCUMENT_MODES)[number]

export const NODE_KINDS = ["container", "bento-grid", "bento-tile", "widget", "marketing", "slot"] as const
export type NodeKind = (typeof NODE_KINDS)[number]

export const PLACEMENT_ROLES = ["element", "container", "block", "chrome", "overlay", "background"] as const
export type PlacementRole = (typeof PLACEMENT_ROLES)[number]

export const SCREEN_TRANSITIONS = ["slide", "fade", "expand", "none"] as const
export type ScreenTransition = (typeof SCREEN_TRANSITIONS)[number]

export const SCREEN_DEVICES = ["phone", "tablet", "desktop"] as const
export type ScreenDevice = (typeof SCREEN_DEVICES)[number]

export const BENTO_TILE_VARIANTS = ["card", "elevated", "outline", "accent", "flush"] as const
export type BentoTileVariant = (typeof BENTO_TILE_VARIANTS)[number]

export const PADDING_SCALES = ["none", "sm", "md", "lg"] as const
export type PaddingScale = (typeof PADDING_SCALES)[number]

export const MOTION_PRESETS = ["none", "fade-up", "scale-in", "slide-in"] as const
export type MotionPreset = (typeof MOTION_PRESETS)[number]

/**
 * Curated recipe ids in `@navin_hill/ui-studio-motion` for each Builder motion preset.
 * Both exporters emit them as zero-JS `[data-motion="…"]` hooks matching `motionUtilitiesCss()`.
 */
export const MOTION_PRESET_RECIPES = {
  none: null,
  "fade-up": "reveal-up",
  "scale-in": "reveal-scale",
  "slide-in": "reveal-left",
} as const satisfies Record<MotionPreset, string | null>
export type MotionRecipeIdForPreset = NonNullable<(typeof MOTION_PRESET_RECIPES)[MotionPreset]>

export const SURFACE_OVERRIDES = ["transparent", "shell", "rail", "panel", "surface"] as const
export type SurfaceOverride = (typeof SURFACE_OVERRIDES)[number]

export const BACKDROP_KINDS = ["none", "color", "gradient", "pattern", "shader", "image"] as const
export type BackdropKind = (typeof BACKDROP_KINDS)[number]

export interface BackdropConfig {
  kind: BackdropKind
  token?: string
  variant?: string
  imageUrl?: string
  opacity?: number
}

export const SHELL_VARIANTS = [
  "sidebar",
  "inset",
  "dual-rail",
  "top-nav",
  "hybrid",
  "workstation",
  "minimal",
] as const
export type ShellVariant = (typeof SHELL_VARIANTS)[number]

/** Optional quick-pick responsive bento column presets (grids support any 1–24 columns freely). */
export const BENTO_COLUMN_PRESETS = [
  { id: "4-col", label: "4", cols: { sm: 1, md: 2, lg: 4 } },
  { id: "6-col", label: "6", cols: { sm: 1, md: 3, lg: 6 } },
  { id: "8-col", label: "8", cols: { sm: 1, md: 4, lg: 8 } },
  { id: "12-col", label: "12", cols: { sm: 1, md: 6, lg: 12 } },
] as const

export type Responsive<T> = T | Partial<Record<Breakpoint, T>>

export interface AppProjectMeta {
  /** Slug matching ^[a-z0-9][a-z0-9-]*$ (maps to packages/shell AppManifest.appId). */
  slug: string
  title: string
  icon?: string
  baseRoute: string
  mount: "content-panel" | "full-bleed" | "route"
  capabilities: Array<"data" | "storage" | "chat">
}

export interface NavItemConfig {
  id: string
  label: string
  icon?: string
  screenId: ScreenId
  badge?: string
}

export interface NavGroupConfig {
  id: string
  label: string
  items: NavItemConfig[]
}

export interface HeaderActionConfig {
  id: string
  label: string
  icon?: string
  variant?: "default" | "outline" | "ghost"
  action: ActionBinding
}

export interface ShellChromeConfig {
  shellVariant?: ShellVariant
  brandTitle: string
  brandBadge?: string
  showHeader: boolean
  headerMode: "full" | "minimal" | "hidden"
  showNav: boolean
  navMode: "full" | "compact" | "hidden"
  showFooter: boolean
  navGroups: NavGroupConfig[]
  headerActions: HeaderActionConfig[]
}

export interface ScreenLayoutOverrides {
  surface?: "flat" | "elevated"
  density?: "comfortable" | "compact"
  maxWidth?: "full" | "content" | "narrow"
  padding?: PaddingScale
}

export interface ScreenNode {
  id: ScreenId
  slug: string
  title: string
  route: string
  icon?: string
  device?: ScreenDevice
  canvasPos?: { x: number; y: number }
  backdrop?: BackdropConfig
  note?: string
  rootIds: NodeId[]
  layout?: ScreenLayoutOverrides
  state?: Record<string, unknown>
}

export interface OverlayNode {
  id: OverlayId
  title: string
  description?: string
  kind: "dialog" | "sheet" | "drawer"
  side?: "left" | "right" | "bottom"
  canvasPos?: { x: number; y: number }
  backdrop?: BackdropConfig
  rootIds: NodeId[]
}

export interface BaseNode {
  id: NodeId
  kind: NodeKind
  label?: string
  note?: string
  hidden?: Responsive<boolean>
  surface?: SurfaceOverride
  backdrop?: BackdropConfig
  motion?: {
    preset: MotionPreset
    delayMs?: number
  }
}

export type ContainerLayout =
  | {
      type: "stack"
      direction: Responsive<"vertical" | "horizontal">
      gap: number
      align?: "start" | "center" | "end" | "stretch"
      justify?: "start" | "center" | "end" | "between"
      wrap?: boolean
      connected?: boolean
      padding?: PaddingScale
    }
  | { type: "grid"; cols: Responsive<number>; gap: number; padding?: PaddingScale }
  | { type: "split"; orientation: "horizontal" | "vertical"; defaultSizes: number[]; minSizes?: number[] }
  | { type: "tabs"; tabs: Array<{ id: string; label: string; childId: NodeId }> }
  | { type: "section"; maxWidth: "full" | "content" | "narrow"; paddingY: PaddingScale; anchor?: string }

export interface ContainerNode extends BaseNode {
  kind: "container"
  layout: ContainerLayout
  children: NodeId[]
}

export interface BentoTilePlacement {
  colSpan: number
  rowSpan: number
  colStart?: number
  rowStart?: number
}

export interface BentoGridNode extends BaseNode {
  kind: "bento-grid"
  cols: Record<Breakpoint, number>
  rowHeight: number
  gap: number
  dense: boolean
  children: NodeId[]
}

export interface BentoTileNode extends BaseNode {
  kind: "bento-tile"
  span: Record<Breakpoint, BentoTilePlacement>
  variant: BentoTileVariant
  padding: PaddingScale
  children: NodeId[]
}

export interface DataBinding {
  sourceId: string
  fieldMap?: Record<string, string>
}

export type DataSource =
  | { id: string; label: string; kind: "static"; data: unknown[] }
  | { id: string; label: string; kind: "resource"; resource: string; sampleData: unknown[] }
  | { id: string; label: string; kind: "http"; url: string; method?: "GET" | "POST"; sampleData: unknown[] }

export type ActionBinding =
  | { kind: "navigate"; screenId: ScreenId; transition?: ScreenTransition }
  | { kind: "back"; transition?: ScreenTransition }
  | { kind: "open-overlay"; overlayId: OverlayId; transition?: ScreenTransition }
  | { kind: "close-overlay" }
  | { kind: "toggle-state"; key?: string; label?: string; icon?: string }
  | { kind: "set-state"; key: string; value: unknown }
  | { kind: "mutate-resource"; resource: string; op: "put" | "remove" }
  | { kind: "external-link"; href: string }
  | { kind: "custom"; handlerName: string }

export interface WidgetNode extends BaseNode {
  kind: "widget"
  blockType: string
  props: Record<string, unknown>
  dataBinding?: DataBinding
  actions?: Record<string, ActionBinding>
}

export interface MarketingNode extends BaseNode {
  kind: "marketing"
  blockType: string
  props: Record<string, unknown>
  actions?: Record<string, ActionBinding>
}

export interface SlotNode extends BaseNode {
  kind: "slot"
  slotName: string
  description?: string
}

export type BuilderNode =
  | ContainerNode
  | BentoGridNode
  | BentoTileNode
  | WidgetNode
  | MarketingNode
  | SlotNode

export interface StudioDocument {
  version: typeof BUILDER_SCHEMA_VERSION
  id: string
  name: string
  description?: string
  mode: DocumentMode
  theme: ThemeParams
  app: AppProjectMeta
  chrome: ShellChromeConfig
  screens: ScreenNode[]
  overlays: OverlayNode[]
  nodes: Record<NodeId, BuilderNode>
  dataSources: Record<string, DataSource>
  updatedAt: string
}

export type ParentTarget =
  | { kind: "screen"; screenId: ScreenId }
  | { kind: "overlay"; overlayId: OverlayId }
  | { kind: "node"; nodeId: NodeId }

export type BackdropTarget =
  | { kind: "screen"; screenId: ScreenId }
  | { kind: "overlay"; overlayId: OverlayId }
  | { kind: "node"; nodeId: NodeId }
