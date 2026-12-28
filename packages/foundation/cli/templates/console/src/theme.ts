import { applyPreset, resolveTheme, THEME_PRESET_GROUPS, THEME_PRESETS, themeCss } from "@navin_hill/ui-studio-theme";

import { PROJECT } from "./generated";

export const MODE_KEY = "navin-color-mode";
export const PRESET_KEY = "navin-theme-preset";
export const THEME_STYLE_ID = "ui-studio-theme";
export const PRESET_COUNT = THEME_PRESETS.length;
export const PRESET_GROUPS = THEME_PRESET_GROUPS;

/** Curated preset picker: navin_hill, Templates, Brands + the project's own preset. */
export function presetChoices(): { id: string; title: string; badge?: string }[] {
  const picked = THEME_PRESETS.filter(
    (preset) => preset.id === PROJECT.theme || (preset.badge && ["navin_hill", "Templates", "Brands"].includes(preset.badge)),
  );
  if (!picked.some((preset) => preset.id === "navin-teal")) {
    const teal = THEME_PRESETS.find((preset) => preset.id === "navin-teal");
    if (teal) picked.unshift(teal);
  }
  return picked.map((preset) => ({ id: preset.id, title: preset.title, badge: preset.badge }));
}

/** Write the preset CSS into a single style element (no external font requests). */
export function applyThemePreset(presetId: string, dark: boolean, target: HTMLElement = document.documentElement): void {
  let style = document.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement("style");
    style.id = THEME_STYLE_ID;
    document.head.append(style);
  }
  style.textContent = themeCss(applyPreset(presetId));
  target.classList.toggle("dark", dark);
  target.dataset.preset = presetId;
}

export function presetSwatches(presetId: string): string[] {
  const { root } = resolveTheme(applyPreset(presetId));
  return ["--background", "--primary", "--highlight", "--secondary", "--chart-1", "--foreground"].map(
    (token) => root[token] ?? "transparent",
  );
}

export function presetLabel(presetId: string): string {
  return THEME_PRESETS.find((preset) => preset.id === presetId)?.title ?? presetId;
}