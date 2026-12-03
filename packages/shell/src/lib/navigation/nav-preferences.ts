/**
 * Per-user navigation preferences (registry overrides).
 *
 * The unified AppManifest catalog (seeded by the host into the registry) is
 * the authoritative source (default order, titles, icons, wiring). A
 * `NavPreferences` document holds one user's *deltas* — reorder, rename, icon
 * overrides, and hidden items — which the sidebar renderer merges over the
 * defaults at read time. This is decision C: registry (defaults) + overrides.
 *
 * Persistence is scoped `personal` (per-user). The backing is localStorage
 * today; when the RBAC data layer lands, this seam swaps to a server store
 * without touching the renderer (see roadmap — "scope-aware store seam").
 */

export type NavOverride = {
  /** New display title (rename). Absent = keep default. */
  title?: string;
  /** Override Lucide icon name. Absent = keep default. */
  icon?: string;
};

export type NavPreferences = {
  /** Ordered app/item ids (reorder). Items not listed keep default order after listed ones. */
  order: string[];
  /** Order of groups by group id. */
  groupOrder: string[];
  /** Hidden app/item ids. */
  hidden: string[];
  /** Per-item title/icon overrides, keyed by item id. */
  overrides: Record<string, NavOverride>;
  /** Reordered/renamed group labels, keyed by group id. */
  groupLabels: Record<string, string>;
};

export const DEFAULT_NAV_PREFERENCES: NavPreferences = {
  order: [],
  groupOrder: [],
  hidden: [],
  overrides: {},
  groupLabels: {},
};

const STORAGE_KEY = 'admin-nav-preferences';

export function readNavPreferences(): NavPreferences {
  if (typeof window === 'undefined') return DEFAULT_NAV_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_NAV_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<NavPreferences>;
    return {
      order: Array.isArray(parsed.order) ? parsed.order : [],
      groupOrder: Array.isArray(parsed.groupOrder) ? parsed.groupOrder : [],
      hidden: Array.isArray(parsed.hidden) ? parsed.hidden : [],
      overrides:
        parsed.overrides && typeof parsed.overrides === 'object'
          ? parsed.overrides
          : {},
      groupLabels:
        parsed.groupLabels && typeof parsed.groupLabels === 'object'
          ? parsed.groupLabels
          : {},
    };
  } catch {
    return DEFAULT_NAV_PREFERENCES;
  }
}

export function writeNavPreferences(prefs: NavPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage failures
  }
}
