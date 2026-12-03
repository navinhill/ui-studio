import { createStore } from 'zustand/vanilla';

import { defaultThemeState } from '../theme/config';
import {
  DEFAULT_SHELL_SURFACES,
  type ShellRegion,
  type ShellSurface,
} from '../theme/shell-surfaces';
import { getStyleTokenPatch } from '../theme/style-profile';
import type { ThemePreset } from '../theme/types';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedMode = 'light' | 'dark';

export type SavedTheme = {
  name: string;
  styles: ThemePreset;
};

export type ThemeState = {
  mode: ThemeMode;
  preset: string | null;
  style: string | null;
  styles: ThemePreset;
  shellSurfaces: Record<ShellRegion, ShellSurface>;
  savedThemes: SavedTheme[];
  customizerOpen: boolean;
  setMode: (mode: ThemeMode) => void;
  setCustomizerOpen: (open: boolean) => void;
  setShellSurface: (region: ShellRegion, surface: ShellSurface) => void;
  setPreset: (preset: string | null) => void;
  setStyle: (style: string | null) => void;
  setStyles: (styles: ThemePreset) => void;
  updateModeStyles: (
    mode: ThemeMode,
    patch: Record<string, string | undefined>,
  ) => void;
  updateBothStyles: (patch: Record<string, string | undefined>) => void;
  resetToDefault: () => void;
  saveTheme: (name: string) => boolean;
  applySavedTheme: (name: string) => void;
  deleteSavedTheme: (name: string) => void;
  hasStateChanged: () => boolean;
};

const STORAGE_KEY = 'admin-theme';
const MODE_KEY = 'admin-theme-mode';

type PersistedTheme = {
  preset: string | null;
  style: string | null;
  styles: ThemePreset;
  shellSurfaces: Record<ShellRegion, ShellSurface>;
  savedThemes: SavedTheme[];
};

function readStorage(): PersistedTheme {
  if (typeof window === 'undefined') {
    return {
      preset: null,
      style: null,
      styles: defaultThemeState,
      shellSurfaces: DEFAULT_SHELL_SURFACES,
      savedThemes: [],
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedTheme>;
      return {
        preset: parsed.preset ?? null,
        style: parsed.style ?? null,
        styles: parsed.styles ?? defaultThemeState,
        shellSurfaces: { ...DEFAULT_SHELL_SURFACES, ...parsed.shellSurfaces },
        savedThemes: parsed.savedThemes ?? [],
      };
    }
  } catch {
    // ignore corrupt storage
  }
  return {
    preset: null,
    style: null,
    styles: defaultThemeState,
    shellSurfaces: DEFAULT_SHELL_SURFACES,
    savedThemes: [],
  };
}

function writeStorage(
  state: Pick<
    ThemeState,
    'preset' | 'style' | 'styles' | 'shellSurfaces' | 'savedThemes'
  >,
) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

function readMode(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const mode = window.localStorage.getItem(MODE_KEY);
    return mode === 'dark' || mode === 'system' ? mode : 'light';
  } catch {
    return 'light';
  }
}

function resolveStorageMode(): 'light' | 'dark' {
  return typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)')?.matches
    ? 'dark'
    : 'light';
}

export const createThemeStore = () => {
  const initial = readStorage();

  return createStore<ThemeState>()((set, get) => ({
    mode: readMode(),
    preset: initial.preset,
    style: initial.style,
    styles: initial.styles,
    shellSurfaces: initial.shellSurfaces,
    savedThemes: initial.savedThemes,
    customizerOpen: false,

    setMode: (mode) => set({ mode }),
    setCustomizerOpen: (customizerOpen) => set({ customizerOpen }),

    setShellSurface: (region, surface) =>
      set((state) => {
        const next = {
          ...state,
          shellSurfaces: { ...state.shellSurfaces, [region]: surface },
        };
        writeStorage(next);
        return next;
      }),

    setPreset: (preset) =>
      set((state) => {
        const next = { ...state, preset };
        writeStorage(next);
        return next;
      }),

    setStyle: (style) =>
      set((state) => {
        if (!style) {
          const next = { ...state, style: null };
          writeStorage(next);
          return next;
        }
        // A style expresses shape + font identity via its token profile. It
        // does not touch colors (those belong to the preset/theme dimension).
        const profile = getStyleTokenPatch(style);
        const next = {
          ...state,
          style,
          styles: {
            ...state.styles,
            light: { ...(state.styles.light ?? {}), ...profile },
            dark: { ...(state.styles.dark ?? {}), ...profile },
          },
        };
        writeStorage(next);
        return next;
      }),

    setStyles: (styles) =>
      set((state) => {
        const next = { ...state, styles };
        writeStorage(next);
        return next;
      }),

    updateModeStyles: (mode, patch) =>
      set((state) => {
        // "system" resolves to the currently-effective mode for style writes.
        const target = mode === 'system' ? resolveStorageMode() : mode;
        const next = {
          ...state,
          styles: {
            ...state.styles,
            [target]: { ...(state.styles[target] ?? {}), ...patch },
          },
        };
        writeStorage(next);
        return next;
      }),

    updateBothStyles: (patch) =>
      set((state) => {
        const next = {
          ...state,
          styles: {
            light: { ...(state.styles.light ?? {}), ...patch },
            dark: { ...(state.styles.dark ?? {}), ...patch },
          },
        };
        writeStorage(next);
        return next;
      }),

    resetToDefault: () =>
      set(() => {
        const next = {
          preset: null,
          style: null,
          styles: defaultThemeState,
          shellSurfaces: DEFAULT_SHELL_SURFACES,
          savedThemes: get().savedThemes,
        };
        writeStorage(next);
        return next;
      }),

    saveTheme: (name) => {
      const { styles, savedThemes } = get();
      const normalized = name.trim().toLowerCase().replace(/\s+/g, '-');
      const duplicate =
        normalized === 'default' ||
        savedThemes.some(
          (t) => t.name.toLowerCase().replace(/\s+/g, '-') === normalized,
        );
      if (duplicate) return false;

      const next = {
        ...get(),
        savedThemes: [...savedThemes, { name: name.trim(), styles }],
      };
      set(next);
      writeStorage(next);
      return true;
    },

    applySavedTheme: (name) =>
      set((state) => {
        const saved = state.savedThemes.find((t) => t.name === name);
        if (!saved) return state;
        const next = { ...state, preset: name, styles: saved.styles };
        writeStorage(next);
        return next;
      }),

    deleteSavedTheme: (name) =>
      set((state) => {
        const next = {
          ...state,
          savedThemes: state.savedThemes.filter((t) => t.name !== name),
          preset: state.preset === name ? null : state.preset,
        };
        writeStorage(next);
        return next;
      }),

    hasStateChanged: () => {
      return JSON.stringify(get().styles) !== JSON.stringify(defaultThemeState);
    },
  }));
};
