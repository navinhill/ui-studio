/**
 * Merge the unified app catalog with per-user navigation preferences.
 *
 * Decision C (registry + overrides): the AppCatalog (AppManifest[]) stays the
 * single source of truth for wiring/titles/icons/order. `NavPreferences`
 * contributes deltas — reorder, hide, rename, icon — applied at read time.
 * The shell never sees `sidebarItems`/`WORKSPACE_SCREENS` anymore; manifests
 * are the one shape, and this function turns them into grouped nav leaves.
 */

import type { AppManifest } from '@navin_hill/ui-studio-shell/manifest';
import type { LucideIcon } from 'lucide-react';

import { resolveNavIcon } from './nav-icons';
import type { NavPreferences } from './nav-preferences';

/** A rendered nav leaf (a single linkable app, already override-merged). */
export interface NavLeaf {
  id: string;
  title: string;
  url: string;
  icon?: LucideIcon;
  badge?: 'new' | 'soon';
}

export interface NavGroup {
  id: number;
  label?: string;
  items: NavLeaf[];
}

function rankIndex<T>(list: T[], value: T): number {
  const i = list.indexOf(value);
  return i === -1 ? Number.MAX_SAFE_INTEGER : i;
}

export type EffectiveNav = {
  /** Groups merged + reordered + re-labeled, each with its visible/renamed leaves. */
  groups: NavGroup[];
};

export function mergeNav(
  manifests: AppManifest[],
  prefs: NavPreferences,
): EffectiveNav {
  const leaves: NavLeaf[] = manifests
    .filter((manifest) => !prefs.hidden.includes(manifest.appId))
    .map((manifest) => {
      const override = prefs.overrides[manifest.appId];
      const resolvedIcon =
        resolveNavIcon(override?.icon) ?? resolveNavIcon(manifest.icon);
      return {
        id: manifest.appId,
        title: override?.title ?? manifest.title,
        url: manifest.route,
        icon: resolvedIcon,
        badge: manifest.badge,
      };
    });

  // Item order: within-group ordering derived from the global `order` list.
  leaves.sort(
    (a, b) => rankIndex(prefs.order, a.id) - rankIndex(prefs.order, b.id),
  );

  // Group by manifest.group.id / label, preserving catalog group order.
  const groupIndex = new Map<number, { label?: string }>();
  for (const manifest of manifests) {
    if (!groupIndex.has(manifest.group.id)) {
      groupIndex.set(manifest.group.id, { label: manifest.group.label });
    }
  }

  const groups = [...groupIndex.entries()].map(([id, { label }]) => ({
    id,
    label: prefs.groupLabels[String(id)] ?? label,
    items: leaves.filter(
      (leaf) => manifests.find((m) => m.appId === leaf.id)?.group.id === id,
    ),
  }));

  const visibleGroups = groups.filter((group) => group.items.length > 0);

  const groupOrderKeys = prefs.groupOrder.map(String);
  visibleGroups.sort(
    (a, b) =>
      rankIndex(groupOrderKeys, String(a.id)) -
      rankIndex(groupOrderKeys, String(b.id)),
  );

  return { groups: visibleGroups };
}
