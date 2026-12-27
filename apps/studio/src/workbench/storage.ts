import {
  BACKGROUND_ADJACENT_SOURCES, BUILDER_SHELL_VARIANTS, CHROME_BORDERS, CHROME_RADII, CHROME_SHADOWS,
  CHROME_SURFACES, CHROME_TONES, createDefaultTheme, deriveControls, NAV_PLACEMENTS, normalizeFontId, OVERLAY_MODES,
  SHEET_LAYOUTS, SHELL_REGIONS, SHELL_SURFACES, SIDERAIL_COLLAPSE_MODES,
  type Controls, type DeepPartial, type Mode, type ModeColors, type ThemeParams,
} from "@navin_hill/ui-studio-theme"

const pickOption = <T extends string>(options: readonly T[], value: T | undefined, fallback: T): T =>
  value && (options as readonly string[]).includes(value) ? value : fallback

export const THEME_WORKSPACE_KEY = "ui-studio-theme-workspace-v1"
export const WORKSPACE_REVISION = 5
export const MODE_SYNC_KEY = "ui-studio-mode-sync"
export interface NamedTheme { id: string; name: string; theme: ThemeParams }
export interface ThemeWorkspace { revision: number; activeId: string; themes: NamedTheme[] }
const clone = (theme: ThemeParams) => structuredClone(theme)
const defaultNamedTheme = (): NamedTheme => ({ id: "default", name: "Navin Teal", theme: createDefaultTheme() })
export function defaultWorkspace(): ThemeWorkspace {
  const theme = defaultNamedTheme()
  return { revision: WORKSPACE_REVISION, activeId: theme.id, themes: [theme] }
}

const CONTROL_KEYS = ["base", "hover", "active", "button", "buttonHover", "buttonActive"] as const satisfies readonly (keyof Controls)[]

/** Missing controls (older drafts) derive from the saved sources; saved ones win. */
function hydrateControls(derived: Controls, input: DeepPartial<Controls> | undefined): Controls {
  const controls = structuredClone(derived)
  if (!input) return controls
  for (const key of CONTROL_KEYS) {
    const override = input[key]
    if (override) controls[key] = { ...controls[key], ...override }
  }
  return controls
}

function hydrateMode(mode: Mode, fallback: ModeColors, input: DeepPartial<ModeColors> = {}): ModeColors {
  const background = { ...fallback.background, ...input.background }
  // Saved drafts from the first iteration stored grid ink as 0-100, not a fraction.
  if (background.patternInk > 1) background.patternInk /= 100
  if (typeof background.image !== "string" || !background.image.startsWith("data:image/")) background.image = null
  if (!Number.isFinite(background.shaderSize)) background.shaderSize = fallback.background.shaderSize
  if (!Number.isFinite(background.shaderSpeed)) background.shaderSpeed = fallback.background.shaderSpeed
  background.shaderSpeed = Math.min(1, Math.max(0, background.shaderSpeed))
  background.adjacentSource = pickOption(BACKGROUND_ADJACENT_SOURCES, background.adjacentSource, fallback.background.adjacentSource ?? "accent")
  background.tertiarySource = pickOption(BACKGROUND_ADJACENT_SOURCES, background.tertiarySource, fallback.background.tertiarySource ?? "secondary")
  const base = {
    ...fallback, ...input,
    ink: { ...fallback.ink, ...input.ink },
    accent: { ...fallback.accent, ...input.accent },
    secondary: { ...fallback.secondary, ...input.secondary },
    status: {
      info: { ...fallback.status.info, ...input.status?.info },
      success: { ...fallback.status.success, ...input.status?.success },
      warning: { ...fallback.status.warning, ...input.status?.warning },
      error: { ...fallback.status.error, ...input.status?.error },
    },
    graphs: input.graphs?.length ? structuredClone(input.graphs) : structuredClone(fallback.graphs),
    background,
    surfaces: {
      shell: { ...fallback.surfaces.shell, ...input.surfaces?.shell },
      rail: { ...fallback.surfaces.rail, ...input.surfaces?.rail },
      panel: { ...fallback.surfaces.panel, ...input.surfaces?.panel },
      surface: { ...fallback.surfaces.surface, ...input.surfaces?.surface },
    },
    shade: { ...fallback.shade, ...input.shade },
    fills: { ...fallback.fills, ...input.fills },
    dividers: { ...fallback.dividers, ...input.dividers, tone: { ...fallback.dividers.tone, ...input.dividers?.tone } },
    shadow: { ...fallback.shadow, ...input.shadow, tone: { ...fallback.shadow.tone, ...input.shadow?.tone } },
  }
  return { ...base, controls: hydrateControls(deriveControls(base, mode), input.controls) }
}

/** In-place migration for saved drafts from earlier local workbench iterations. */
export function hydrateTheme(value: DeepPartial<ThemeParams>, legacyWorkspace = false): ThemeParams {
  const fallback = createDefaultTheme()
  // Pill follows the industry-standard full-round sentinel (999px); 9999 also maps there.
  const savedPill = value.radius?.pill
  const normalizedPill = typeof savedPill === "number" && Number.isFinite(savedPill)
    ? savedPill >= 0 ? Math.min(999, savedPill) : fallback.radius.pill
    : fallback.radius.pill
  const pill = legacyWorkspace ? fallback.radius.pill : normalizedPill
  const navPlacement = pickOption(NAV_PLACEMENTS, value.shell?.navPlacement, fallback.shell.navPlacement)
  return structuredClone({
    ...fallback, ...value,
    colors: {
      light: hydrateMode("light", fallback.colors.light, value.colors?.light),
      dark: hydrateMode("dark", fallback.colors.dark, value.colors?.dark),
    },
    radius: { ...fallback.radius, ...value.radius, pill },
    typography: {
      ...fallback.typography, ...value.typography,
      ui: normalizeFontId(value.typography?.ui, fallback.typography.ui),
      display: normalizeFontId(value.typography?.display, fallback.typography.display),
      label: normalizeFontId(value.typography?.label, fallback.typography.label),
      mono: normalizeFontId(value.typography?.mono, fallback.typography.mono),
      profiles: {
        ui: { ...fallback.typography.profiles.ui, ...value.typography?.profiles?.ui },
        display: { ...fallback.typography.profiles.display, ...value.typography?.profiles?.display },
        label: { ...fallback.typography.profiles.label, ...value.typography?.profiles?.label },
        mono: { ...fallback.typography.profiles.mono, ...value.typography?.profiles?.mono },
      },
      autoPairing: value.typography?.autoPairing !== false,
    },
    shell: {
      sidebarWidth: value.shell?.sidebarWidth ?? fallback.shell.sidebarWidth,
      utilityWidth: value.shell?.utilityWidth ?? fallback.shell.utilityWidth,
      builderElementsWidth: value.shell?.builderElementsWidth ?? fallback.shell.builderElementsWidth,
      builderInspectorWidth: value.shell?.builderInspectorWidth ?? fallback.shell.builderInspectorWidth,
      toolbarHeight: value.shell?.toolbarHeight ?? fallback.shell.toolbarHeight,
      contentWidth: value.shell?.contentWidth ?? fallback.shell.contentWidth,
      density: value.shell?.density ?? fallback.shell.density,
      surfaceOpacity: value.shell?.surfaceOpacity ?? fallback.shell.surfaceOpacity,
      navPlacement,
      siderailCollapse: pickOption(SIDERAIL_COLLAPSE_MODES, value.shell?.siderailCollapse, fallback.shell.siderailCollapse),
      overlayMode: pickOption(OVERLAY_MODES, value.shell?.overlayMode, fallback.shell.overlayMode),
      sheetLayout: pickOption(SHEET_LAYOUTS, value.shell?.sheetLayout, fallback.shell.sheetLayout),
      surfaces: Object.fromEntries(SHELL_REGIONS.map((region) => [
        region,
        legacyWorkspace
          ? fallback.shell.surfaces[region]
          : value.shell?.surfaces?.[region] === "floating"
            ? "floating"
            : value.shell?.surfaces?.[region] === "seamed"
              ? "seamed"
              : fallback.shell.surfaces[region],
      ])) as ThemeParams["shell"]["surfaces"],
      resizing: {
        sidebar: value.shell?.resizing?.sidebar !== false,
        footer: value.shell?.resizing?.footer !== false,
        panel: value.shell?.resizing?.panel !== false,
      },
      scrollbar: {
        // Older workspaces shipped scrollbars visible; revision 2+ starts hidden.
        visible: legacyWorkspace ? false : typeof value.shell?.scrollbar?.visible === "boolean" ? value.shell.scrollbar.visible : fallback.shell.scrollbar.visible,
        size: typeof value.shell?.scrollbar?.size === "number" && Number.isFinite(value.shell.scrollbar.size)
          ? Math.min(24, Math.max(4, value.shell.scrollbar.size))
          : fallback.shell.scrollbar.size,
      },
      header: {
        sticky: typeof value.shell?.header?.sticky === "boolean" ? value.shell.header.sticky : fallback.shell.header.sticky,
        floating: typeof value.shell?.header?.floating === "boolean" ? value.shell.header.floating : fallback.shell.header.floating,
        surface: pickOption(CHROME_SURFACES, value.shell?.header?.surface, fallback.shell.header.surface),
        tone: pickOption(CHROME_TONES, value.shell?.header?.tone, fallback.shell.header.tone),
        opacity: typeof value.shell?.header?.opacity === "number" && Number.isFinite(value.shell.header.opacity)
          ? Math.min(1, Math.max(0, value.shell.header.opacity))
          : fallback.shell.header.opacity,
        blur: typeof value.shell?.header?.blur === "number" && Number.isFinite(value.shell.header.blur)
          ? Math.min(24, Math.max(0, value.shell.header.blur))
          : fallback.shell.header.blur,
        border: pickOption(CHROME_BORDERS, value.shell?.header?.border, fallback.shell.header.border),
        shadow: pickOption(CHROME_SHADOWS, value.shell?.header?.shadow, fallback.shell.header.shadow),
        radius: pickOption(CHROME_RADII, value.shell?.header?.radius, fallback.shell.header.radius),
      },
      footer: {
        visible: typeof value.shell?.footer?.visible === "boolean" ? value.shell.footer.visible : fallback.shell.footer.visible,
        sticky: typeof value.shell?.footer?.sticky === "boolean" ? value.shell.footer.sticky : fallback.shell.footer.sticky,
        surface: pickOption(CHROME_SURFACES, value.shell?.footer?.surface, fallback.shell.footer.surface),
        tone: pickOption(CHROME_TONES, value.shell?.footer?.tone, fallback.shell.footer.tone),
        opacity: typeof value.shell?.footer?.opacity === "number" && Number.isFinite(value.shell.footer.opacity)
          ? Math.min(1, Math.max(0, value.shell.footer.opacity))
          : fallback.shell.footer.opacity,
        height: typeof value.shell?.footer?.height === "number" && Number.isFinite(value.shell.footer.height)
          ? Math.min(64, Math.max(28, value.shell.footer.height))
          : fallback.shell.footer.height,
        border: pickOption(CHROME_BORDERS, value.shell?.footer?.border, fallback.shell.footer.border),
        shadow: pickOption(CHROME_SHADOWS, value.shell?.footer?.shadow, fallback.shell.footer.shadow),
        radius: pickOption(CHROME_RADII, value.shell?.footer?.radius, fallback.shell.footer.radius),
      },
      builder: {
        elementsSurface: pickOption(SHELL_SURFACES, value.shell?.builder?.elementsSurface, fallback.shell.builder.elementsSurface),
        inspectorSurface: pickOption(SHELL_SURFACES, value.shell?.builder?.inspectorSurface, fallback.shell.builder.inspectorSurface),
        canvasSurface: pickOption(SHELL_SURFACES, value.shell?.builder?.canvasSurface, fallback.shell.builder.canvasSurface),
        shellVariant: pickOption(BUILDER_SHELL_VARIANTS, value.shell?.builder?.shellVariant, fallback.shell.builder.shellVariant),
        showNav: typeof value.shell?.builder?.showNav === "boolean" ? value.shell.builder.showNav : fallback.shell.builder.showNav,
        showHeader: typeof value.shell?.builder?.showHeader === "boolean" ? value.shell.builder.showHeader : fallback.shell.builder.showHeader,
        defaultView: value.shell?.builder?.defaultView === "flow" ? "flow" : "page",
      },
      selectChevrons: value.shell?.selectChevrons === true,
      sidebarTabs: value.shell?.sidebarTabs !== false,
      sidebarSearch: legacyWorkspace ? fallback.shell.sidebarSearch : value.shell?.sidebarSearch === true,
    },
    accessibility: { autoInk: value.accessibility?.autoInk !== false },
    library: {
      preset: value.library?.preset === "default" ? "navin-teal" : (value.library?.preset ?? null),
      style: value.library?.style ?? null,
    },
  })
}

function isCandidate(value: unknown): value is DeepPartial<ThemeParams> {
  if (!value || typeof value !== "object") return false
  const theme = value as DeepPartial<ThemeParams>
  return theme.version === 1 && Boolean(theme.colors?.light?.accent && theme.colors.dark?.accent)
}

export function loadWorkspace(): ThemeWorkspace {
  try {
    const parsed = JSON.parse(localStorage.getItem(THEME_WORKSPACE_KEY) ?? "null") as unknown
    if (!parsed || typeof parsed !== "object") return defaultWorkspace()
    const candidate = parsed as Partial<ThemeWorkspace>
    // Revision 1 shipped visible scrollbars and the old 16px pill default; migrate those defaults once.
    const legacy = candidate.revision !== WORKSPACE_REVISION
    const themes = Array.isArray(candidate.themes)
      ? candidate.themes.filter((theme): theme is NamedTheme => Boolean(
          theme && typeof theme.id === "string" && typeof theme.name === "string" && isCandidate(theme.theme),
        )).map((theme) => ({ ...theme, theme: hydrateTheme(theme.theme, legacy) }))
      : []
    if (!themes.some((theme) => theme.id === "default")) themes.unshift(defaultNamedTheme())
    const activeId = themes.some((theme) => theme.id === candidate.activeId) ? candidate.activeId! : themes[0]!.id
    return { revision: WORKSPACE_REVISION, activeId, themes }
  } catch {
    return defaultWorkspace()
  }
}
export function persistWorkspace(workspace: ThemeWorkspace) { localStorage.setItem(THEME_WORKSPACE_KEY, JSON.stringify(workspace)) }
export { clone as cloneTheme }

/** Light/dark syncing is on unless the user explicitly turned it off. */
export function loadModeSync(): boolean { return localStorage.getItem(MODE_SYNC_KEY) !== "off" }
export function persistModeSync(sync: boolean) { localStorage.setItem(MODE_SYNC_KEY, sync ? "on" : "off") }
