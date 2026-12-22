import { ensureThemeFontsLoaded } from "./font-loader.ts"
import { themeCss } from "./resolve.ts"
import type { ThemeParams } from "./schema.ts"

export const THEME_STYLE_ID = "ui-studio-theme"

/**
 * Writes the theme into a stylesheet element so both modes are always present
 * and the `dark` class switches between them. Also loads any self-hosted role
 * fonts on demand. Returns a function that removes the theme style element.
 */
export function applyTheme(theme: ThemeParams, target: HTMLElement = document.head): () => void {
  ensureThemeFontsLoaded(theme, { target })
  let style = target.querySelector<HTMLStyleElement>(`style#${THEME_STYLE_ID}`)
  if (!style) {
    style = document.createElement("style")
    style.id = THEME_STYLE_ID
    target.append(style)
  }
  style.textContent = themeCss(theme)
  return () => style?.remove()
}
