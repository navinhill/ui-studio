'use client';

import { createContext, use, useMemo, type ReactNode } from 'react';

import type { AppManifest } from '@navin_hill/ui-studio-shell/manifest';

/**
 * Runtime AppRegistry context (Layer 1 — capability catalog).
 *
 * The registry is the single source of truth that collapses the old split
 * (`sidebarItems` + `WORKSPACE_SCREENS` + hardcoded settings sections): nav,
 * search, wiring, settings, and the content mount all read from here. It holds
 * the *available* app set for the current workspace — built-in seed pages plus
 * the imported apps the account has installed/enabled (the host merges
 * `installed_apps` before seeding and passes the result down).
 *
 * The host seeds this once per workspace in the workspace layout; shell chrome
 * consumes it. The provider stores the manifest **array** (order is meaningful
 * for nav grouping) and derives the lookup map.
 */
const AppRegistryContext = createContext<AppManifest[]>([]);

export interface AppRegistryProviderProps {
  manifests: AppManifest[];
  children: ReactNode;
}

export function AppRegistryProvider({
  manifests,
  children,
}: AppRegistryProviderProps) {
  const value = useMemo(() => manifests, [manifests]);

  return (
    <AppRegistryContext.Provider value={value}>
      {children}
    </AppRegistryContext.Provider>
  );
}

/**
 * The ordered manifest list. Nav/search/settings enumerate this.
 */
export function useAppManifests(): AppManifest[] {
  return use(AppRegistryContext);
}

/**
 * A lookup map keyed by `appId` (derived from the ordered list).
 */
export function useAppRegistry(): ReadonlyMap<string, AppManifest> {
  const manifests = useAppManifests();
  return useMemo(() => {
    const map = new Map<string, AppManifest>();
    for (const manifest of manifests) map.set(manifest.appId, manifest);
    return map;
  }, [manifests]);
}

/**
 * Resolve a single app by its `appId`. Returns `undefined` when unknown so the
 * caller can render a not-found state.
 */
export function useAppManifest(appId: string): AppManifest | undefined {
  return useAppRegistry().get(appId);
}
