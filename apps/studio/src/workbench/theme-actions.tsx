import { createContext, useContext } from "react"

/** Studio-wide theme actions exposed to showcase pages; the Theme Workbench owns the full editor. */
export interface StudioThemeActions {
  /** Apply a built-in preset by id — the same effect as choosing it in the Theme Workbench. */
  applyPreset: (id: string) => void
  /** Preset backing the active theme (`ThemeParams.library.preset`), or null once the theme is customised. */
  activePresetId: string | null
}

const StudioThemeActionsContext = createContext<StudioThemeActions | null>(null)

export const StudioThemeActionsProvider = StudioThemeActionsContext.Provider

/** Returns null when rendered outside the Studio shell (e.g. an isolated demo preview). */
export function useStudioThemeActions(): StudioThemeActions | null {
  return useContext(StudioThemeActionsContext)
}
