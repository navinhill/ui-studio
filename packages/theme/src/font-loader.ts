import type { ThemeParams } from "./schema.ts"
import { getFontOption, type FontOption } from "./typography.ts"

const loadedFonts = new Set<string>()

function fontFormat(file: string): string {
  const lower = file.toLowerCase()
  if (lower.endsWith(".woff2")) return "woff2"
  if (lower.endsWith(".woff")) return "woff"
  if (lower.endsWith(".otf")) return "opentype"
  return "truetype"
}

/**
 * Generates @font-face CSS rules for a self-hosted font option.
 * Points to `/fonts/<slug>/<file>` by default, served directly from `public/fonts/`.
 */
export function buildSelfHostedFontCss(font: FontOption, basePath = "/fonts"): string {
  const host = font.selfHosted
  if (!host || !host.files.length) return ""
  const familyName = font.label.replace(/'/g, "\\'")
  const base = basePath.replace(/\/$/, "")
  return host.files
    .map((entry) => {
      const url = `${base}/${encodeURIComponent(host.slug)}/${encodeURIComponent(entry.f)}`
      const fmt = fontFormat(entry.f)
      const weight = host.files.length === 1 && host.variable ? "100 900" : String(entry.w)
      return `@font-face { font-family: '${familyName}'; src: url('${url}') format('${fmt}'); font-weight: ${weight}; font-style: normal; font-display: swap; }`
    })
    .join("\n")
}

/**
 * On-demand browser loader for self-hosted fonts.
 * Injects a deduplicated <style data-ui-font="<id>"> tag into document.head on first use.
 */
export function ensureFontLoaded(
  fontId: string,
  options?: { target?: HTMLElement; basePath?: string },
): void {
  if (typeof document === "undefined") return
  if (loadedFonts.has(fontId)) return
  const font = getFontOption(fontId)
  if (!font.selfHosted) return
  const target = options?.target ?? document.head
  if (!target) return
  const existing = target.querySelector(`style[data-ui-font="${font.id}"]`)
  if (existing) {
    loadedFonts.add(fontId)
    return
  }
  const css = buildSelfHostedFontCss(font, options?.basePath)
  if (!css) return
  const style = document.createElement("style")
  style.setAttribute("data-ui-font", font.id)
  style.textContent = css
  target.append(style)
  loadedFonts.add(fontId)
}

/** Ensures all four role fonts on a theme are loaded on demand. */
export function ensureThemeFontsLoaded(
  theme: ThemeParams,
  options?: { target?: HTMLElement; basePath?: string },
): void {
  ensureFontLoaded(theme.typography.ui, options)
  ensureFontLoaded(theme.typography.display, options)
  ensureFontLoaded(theme.typography.label, options)
  ensureFontLoaded(theme.typography.mono, options)
}
