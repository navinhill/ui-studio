'use client';

import { createContext, use, useEffect, useState } from 'react';

import type { StoreApi } from 'zustand';
import { useStore } from 'zustand';

import { colorFormatter } from '../theme/color-converter';
import { COMMON_STYLES } from '../theme/config';
import { getShadowMap } from '../theme/shadows';
import {
  hasFloatingSurface,
  SHELL_REGIONS,
  shellSurfaceAttribute,
} from '../theme/shell-surfaces';
import type { ThemePreset, ThemeStyleProps } from '../theme/types';
import {
  createThemeStore,
  type ThemeMode,
  type ThemeState,
} from './theme-store';

const ThemeStoreContext = createContext<StoreApi<ThemeState> | null>(null);

const COMMON_SET = new Set<string>(COMMON_STYLES);

function resolveMode(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    return typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)')?.matches
      ? 'dark'
      : 'light';
  }
  return mode;
}

export function ThemeStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [store] = useState(() => createThemeStore());

  useEffect(() => {
    const applyState = (state: ThemeState) => {
      const root = document.documentElement;
      const resolved = resolveMode(state.mode);
      const styles = state.styles;

      // Persist mode + toggle dark class + color-scheme.
      root.setAttribute('data-theme-mode', state.mode);
      root.classList.toggle('dark', resolved === 'dark');
      root.style.colorScheme = resolved;

      // Per-region shell surface treatment (seamed vs floating). The shell
      // scrapes these attributes and lets shell.css style each region.
      for (const region of SHELL_REGIONS) {
        root.setAttribute(
          shellSurfaceAttribute(region),
          state.shellSurfaces[region],
        );
      }
      root.setAttribute(
        'data-shell-floating',
        hasFloatingSurface(state.shellSurfaces) ? 'true' : 'false',
      );

      const modeStyles = (styles[resolved] ?? {}) as Partial<ThemeStyleProps>;

      // Common (non-color) tokens: radius, fonts, spacing, letter-spacing.
      for (const key of COMMON_STYLES) {
        const value = modeStyles[key as keyof ThemeStyleProps];
        if (typeof value === 'string') {
          root.style.setProperty(`--${key}`, value);
        }
      }

      // Color tokens: convert to oklch (the format admin's globals.css uses).
      for (const [key, value] of Object.entries(modeStyles)) {
        if (
          COMMON_SET.has(key) ||
          typeof value !== 'string' ||
          value.length === 0
        )
          continue;
        root.style.setProperty(`--${key}`, colorFormatter(value, 'oklch'));
      }

      // Shadow variables.
      for (const [name, value] of Object.entries(
        getShadowMap(modeStyles as ThemeStyleProps),
      )) {
        root.style.setProperty(`--${name}`, value);
      }
    };

    const unsub = store.subscribe((state) => applyState(state));
    applyState(store.getState());

    // Re-apply when the OS theme flips while in "system" mode.
    const media =
      typeof window !== 'undefined'
        ? window.matchMedia?.('(prefers-color-scheme: dark)')
        : undefined;
    const onChange = () => applyState(store.getState());
    media?.addEventListener?.('change', onChange);

    return () => {
      unsub();
      media?.removeEventListener?.('change', onChange);
    };
  }, [store]);

  return (
    <ThemeStoreContext.Provider value={store}>
      {children}
    </ThemeStoreContext.Provider>
  );
}

export function useTheme<T>(selector: (state: ThemeState) => T): T {
  const store = use(ThemeStoreContext) as StoreApi<ThemeState> | null;
  if (!store) throw new Error('Missing ThemeStoreProvider');
  return useStore(store, selector);
}

export { ThemeMode };
export type { ThemePreset, ThemeStyleProps };
