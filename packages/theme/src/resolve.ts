import { pickInk } from "./accessibility.ts"
import type { ColorFormat } from "./color.ts"
import { cssColor, formatCssColors } from "./color.ts"
import {
  CSS_BACKGROUND_VARIANTS,
  type BackgroundLayer,
  type ChromeRadius,
  type ChromeShadow,
  type ChromeSurface,
  type ChromeTone,
  type Layer,
  type ModeColors,
  type ThemeParams,
  type Tone,
} from "./schema.ts"
import { FONT_SCALE_STEPS, resolveFontSizes, resolveTypography } from "./typography.ts"

const round = (value: number, digits = 3) => {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
const percent = (value: number) => `${round(clamp(value) * 100, 1)}%`
const mix = (color: string, amount: string, base: string) => `color-mix(in oklab, ${color} ${amount}, ${base})`

/** Text color for a filled surface: whichever ink (dark/light) has more WCAG contrast against the fill. */
function inkOn(fill: Tone, hue: number): string {
  return pickInk(fill, hue) === "dark" ? "var(--ui-ink-strong)" : "var(--ui-ink-faint)"
}

function backgroundImage(settings: BackgroundLayer): string {
  const line = "var(--ui-background-ink)"
  if (settings.variant === "dot-grid") return `radial-gradient(${line} 1px, transparent 1px)`
  if (settings.variant === "cross-grid") {
    return [
      `linear-gradient(to right, ${line} 1px, transparent 1px)`,
      `linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
    ].join(", ")
  }
  if (settings.variant === "scanlines") {
    return "linear-gradient(to bottom, var(--ui-scanline-ink) 0, transparent 2px, transparent 4px)"
  }
  return "none"
}

function backgroundSize(settings: BackgroundLayer): string {
  if (!CSS_BACKGROUND_VARIANTS.includes(settings.variant as (typeof CSS_BACKGROUND_VARIANTS)[number])) return "auto"
  const size = `${Math.max(2, Math.round(settings.gridSize))}px`
  if (settings.variant === "scanlines") return `100% ${Math.max(4, Math.round(settings.gridSize * 0.35))}px`
  return `${size} ${size}`
}

interface ResolveOptions {
  surfaceOpacity?: number
}

/** Resolves one mode's source values to CSS variables. Keys omit the leading dashes. */
export function resolveMode(colors: ModeColors, graphsFallback: string, options: ResolveOptions = {}): Record<string, string> {
  const { ink, accent, highlight: highlightSource, secondary, status, graphs, background, surfaces, controls, shade, fills, inkMuted, dividers, shadow } = colors
  const surfaceOpacity = Math.max(0, options.surfaceOpacity ?? 1)
  const surfaceColor = (layer: Layer) => cssColor({ ...layer, opacity: clamp(layer.opacity * surfaceOpacity) })
  const highlight = highlightSource ?? accent
  const onAccent = inkOn(accent, accent.hue)
  const onHighlight = inkOn(highlight, highlight.hue)
  const onSecondary = inkOn(secondary, accent.hue)
  const onError = inkOn(status.error, accent.hue)
  const onButton = inkOn(controls.button, accent.hue)
  const chartVars: Record<string, string> = {}
  graphs.forEach((graph, index) => { chartVars[`--chart-${index + 1}`] = cssColor(graph) })

  const dividerTone = cssColor(dividers.tone)
  const dividerBase = dividers.strength >= 1
    ? dividerTone
    : mix(dividerTone, percent(dividers.strength), "transparent")
  const divider = dividers.accentTint > 0
    ? mix("var(--primary)", percent(dividers.accentTint), dividerBase)
    : dividerBase
  const dividerGlowColor = dividers.edgeGlow > 0
    ? mix(divider, percent(0.28 + dividers.edgeGlow * 0.36), "transparent")
    : "transparent"
  const glowBlur = Math.round(clamp(dividers.edgeGlow) * 18)
  const glowSpread = Math.round(glowBlur * 0.7)
  const width = Math.max(0, Math.round(dividers.width))
  const line = Math.max(1, width)
  const glow = (x: number, y: number) =>
    glowBlur > 0 ? `${x}px ${y}px ${glowBlur}px -${glowSpread}px ${dividerGlowColor}` : "none"
  const shadowColor = mix(cssColor(shadow.tone), percent(shadow.opacity), "transparent")
  const shadowValue = (scale: number) => {
    const scaled = (value: number) => `${round(value * scale, 2)}px`
    return `${scaled(shadow.offsetX)} ${scaled(shadow.offsetY)} ${scaled(shadow.blur)} ${scaled(shadow.spread)} ${shadowColor}`
  }

  const vars: Record<string, string> = {
    "--ui-ink": cssColor(ink),
    "--ui-ink-strong": `oklch(0.205 0.02 ${round(accent.hue)})`,
    "--ui-ink-faint": `oklch(0.985 0.02 ${round(accent.hue)})`,
    "--ui-shade": cssColor(shade),
    "--ui-fill-muted": percent(fills.muted),
    "--ui-fill-hover": percent(fills.hover),
    "--ui-ink-muted": percent(inkMuted),
    "--ui-divider-width": `${width}px`,
    "--ui-divider-tone": dividerTone,
    "--ui-divider": divider,
    "--ui-divider-glow-right": glow(line, 0),
    "--ui-divider-glow-left": glow(-line, 0),
    "--ui-divider-glow-bottom": glow(0, line),
    "--ui-shadow-color": cssColor(shadow.tone),
    "--ui-shadow-opacity": percent(shadow.opacity),
    "--ui-shadow": shadowValue(1),
    "--shadow-color": cssColor(shadow.tone),
    "--shadow-2xs": shadowValue(0.5), "--shadow-xs": shadowValue(0.75),
    "--shadow-sm": shadowValue(1), "--shadow": shadowValue(1),
    "--shadow-md": shadowValue(2), "--shadow-lg": shadowValue(3),
    "--shadow-xl": shadowValue(4), "--shadow-2xl": shadowValue(6),

    "--primary": cssColor(accent), "--primary-foreground": onAccent,
    "--highlight": cssColor(highlight), "--highlight-foreground": onHighlight, "--ui-highlight": cssColor(highlight),
    "--secondary": cssColor(secondary), "--secondary-foreground": onSecondary,
    "--destructive": cssColor(status.error), "--destructive-foreground": onError,
    "--ring": "var(--primary)", "--ui-info": cssColor(status.info),
    "--ui-success": cssColor(status.success), "--ui-warning": cssColor(status.warning),
    "--ui-error": cssColor(status.error),

    "--background": cssColor(background), "--foreground": "var(--ui-ink)",
    "--card": surfaceColor(surfaces.panel), "--card-foreground": "var(--ui-ink)",
    "--popover": surfaceColor(surfaces.surface), "--popover-foreground": "var(--ui-ink)",
    "--surface": surfaceColor(surfaces.surface), "--surface-foreground": "var(--ui-ink)",
    "--muted": "var(--ui-control-bg)", "--muted-foreground": mix("var(--ui-ink)", "var(--ui-ink-muted)", "transparent"),
    "--accent": "var(--ui-control-hover-bg)", "--accent-foreground": "var(--ui-ink)",
    "--border": "var(--ui-divider)", "--input": "var(--ui-divider)",

    "--sidebar": surfaceColor(surfaces.rail), "--sidebar-foreground": "var(--ui-ink)",
    "--sidebar-primary": "var(--primary)", "--sidebar-primary-foreground": onAccent,
    "--sidebar-accent": "var(--ui-control-hover-bg)", "--sidebar-accent-foreground": "var(--ui-ink)",
    "--sidebar-border": "var(--ui-divider)", "--sidebar-ring": "var(--primary)",

    "--selection": "var(--ui-ink)", "--selection-foreground": "var(--background)",
    "--code": "var(--surface)", "--code-foreground": "var(--surface-foreground)",
    "--code-highlight": "var(--muted)", "--code-number": "var(--muted-foreground)",

    "--ui-shell": surfaceColor(surfaces.shell), "--ui-rail": surfaceColor(surfaces.rail),
    "--ui-panel": surfaceColor(surfaces.panel), "--ui-surface": surfaceColor(surfaces.surface),
    "--ui-background": cssColor(background),

    // Controls are their own source layer: surfaces never leak into these.
    "--ui-control-bg": cssColor(controls.base),
    "--ui-control-hover-bg": cssColor(controls.hover),
    "--ui-control-active-bg": cssColor(controls.active),
    "--ui-button-bg": cssColor(controls.button),
    "--ui-button-hover-bg": cssColor(controls.buttonHover),
    "--ui-button-active-bg": cssColor(controls.buttonActive),
    "--ui-button-foreground": onButton,
    "--ui-scrollbar-thumb": mix("var(--ui-ink)", "24%", "transparent"),
    "--ui-card-surface-bg": "color-mix(in oklab, var(--ui-panel) 74%, transparent)",
    "--ui-card-section-bg": "color-mix(in oklab, var(--ui-panel) 74%, var(--ui-surface) 26%)",
    "--ui-card-section-subtle-bg": "color-mix(in oklab, var(--ui-panel) 68%, var(--ui-background) 32%)",

    "--ui-border-base": mix("var(--ui-shade)", "58%", "transparent"),
    "--ui-background-accent":
      background.adjacentSource === "secondary"
        ? "var(--secondary)"
        : background.adjacentSource === "tertiary"
          ? "var(--chart-3)"
          : background.adjacentSource === "custom" && background.adjacentColor
            ? cssColor(background.adjacentColor)
            : "var(--primary)",
    "--ui-background-ink": mix("var(--ui-ink)", percent(background.patternInk), "var(--ui-border-base)"),
    "--ui-scanline-ink": mix("var(--ui-ink)", percent(background.scanlineOpacity), "transparent"),
    "--ui-background-image": backgroundImage(background),
    "--ui-background-size": backgroundSize(background),
    "--ui-background-opacity": percent(background.patternOpacity),
    "--ui-background-glow": percent(background.glowOpacity),
    ...chartVars,
  }

  let index = graphs.length + 1
  while (index <= 5) {
    vars[`--chart-${index}`] = graphsFallback
    index += 1
  }
  return vars
}

function resolveChromeBg(surface: ChromeSurface, tone: ChromeTone, opacity: number): string {
  if (surface === "transparent") return "transparent"
  const base = surface === "rail" ? "var(--ui-rail)" : "var(--ui-panel)"
  const tinted =
    tone === "accent"
      ? mix("var(--primary)", "12%", base)
      : tone === "muted"
        ? mix("var(--ui-control-bg)", "45%", base)
        : base
  const effectiveOpacity = surface === "glass" ? clamp(opacity * 0.76) : clamp(opacity)
  if (effectiveOpacity >= 0.999) return tinted
  return mix(tinted, percent(effectiveOpacity), "transparent")
}

function resolveChromeShadow(shadow: ChromeShadow): string {
  if (shadow === "none") return "none"
  return `var(--shadow-${shadow})`
}

function resolveChromeRadius(radius: ChromeRadius, fallbackFloating: boolean): string {
  if (radius === "none") return "0px"
  if (radius === "control") return "var(--ui-radius-control)"
  if (radius === "panel") return "var(--ui-radius-panel)"
  if (radius === "shell") return "var(--ui-radius-shell)"
  return fallbackFloating ? "var(--ui-radius-shell)" : "0px"
}

/** Resolves a theme to CSS variables for both modes. */
export function resolveTheme(theme: ThemeParams): { root: Record<string, string>; dark: Record<string, string> } {
  const chartFallback = (colors: ModeColors) => colors.graphs.length > 1
    ? `color-mix(in oklab, var(--chart-${colors.graphs.length}) 50%, var(--chart-1))`
    : "var(--primary)"
  const sizes = resolveFontSizes(theme.typography.size)
  const textVars = Object.fromEntries(FONT_SCALE_STEPS.flatMap((step) => [
    [`--text-${step}`, sizes[step]],
    [`--text-${step}--line-height`, `calc(var(--font-size-${step}) * var(--font-ui-leading))`],
  ]))
  const header = theme.shell.header
  const footer = theme.shell.footer
  const headerFloating = header.floating || (theme.shell.navPlacement === "top" && theme.shell.surfaces.nav === "floating")
  const shared: Record<string, string> = {
    "--ui-radius-shell": `${Math.round(theme.radius.shell)}px`,
    "--ui-radius-panel": `${Math.round(theme.radius.panel)}px`,
    "--ui-radius-control": `${Math.round(theme.radius.control)}px`,
    "--ui-radius-pill": `${Math.round(theme.radius.pill)}px`,
    "--radius": "var(--ui-radius-control)",
    "--ui-shell-sidebar-width": `${Math.round(theme.shell.sidebarWidth)}px`,
    "--ui-shell-utility-width": `${Math.round(theme.shell.utilityWidth)}px`,
    "--ui-shell-builder-elements-width": `${Math.round(theme.shell.builderElementsWidth)}px`,
    "--ui-shell-builder-inspector-width": `${Math.round(theme.shell.builderInspectorWidth)}px`,
    "--ui-shell-toolbar-height": `${Math.round(theme.shell.toolbarHeight)}px`,
    "--ui-shell-content-width": `${Math.round(theme.shell.contentWidth)}px`,
    "--ui-density": String(theme.shell.density),
    "--ui-surface-opacity": String(theme.shell.surfaceOpacity),
    "--ui-scrollbar-size": `${Math.round(theme.shell.scrollbar.size)}px`,
    "--ui-header-bg": resolveChromeBg(header.surface, header.tone, header.opacity),
    "--ui-header-blur": header.surface === "glass" ? `${Math.round(header.blur)}px` : "0px",
    "--ui-header-shadow": resolveChromeShadow(header.shadow),
    "--ui-header-radius": resolveChromeRadius(header.radius, headerFloating),
    "--ui-footer-bg": resolveChromeBg(footer.surface, footer.tone, footer.opacity),
    "--ui-footer-height": `${Math.round(footer.height)}px`,
    "--ui-footer-shadow": resolveChromeShadow(footer.shadow),
    "--ui-footer-radius": resolveChromeRadius(footer.radius, theme.shell.surfaces.content === "floating"),
    "--spacing": "calc(0.25rem * var(--ui-density))",
    ...resolveTypography(theme.typography),
    ...textVars,
  }
  const options = { surfaceOpacity: theme.shell.surfaceOpacity }
  return {
    root: { ...resolveMode(theme.colors.light, chartFallback(theme.colors.light), options), ...shared },
    dark: resolveMode(theme.colors.dark, chartFallback(theme.colors.dark), options),
  }
}

function block(selector: string, vars: Record<string, string>): string {
  const lines = Object.entries(vars).map(([name, value]) => `  ${name}: ${value};`)
  return `${selector} {${lines.join("\n")}}`
}

export function themeCss(theme: ThemeParams, format: ColorFormat = "oklch"): string {
  const { root, dark } = resolveTheme(theme)
  return formatCssColors([block(":root", root), block(".dark", dark)].join("\n\n") + "\n", format)
}
