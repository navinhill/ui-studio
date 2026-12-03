import type { ComponentType } from 'react';

import type { AppProps } from './context';

/**
 * How the host shell renders an app.
 *
 * - `route` — a Next.js route that already owns the app (built-in seed pages).
 *   The router renders it; nav just links to it. No component loader.
 * - `content-panel` — an imported app mounted inside the shell's content region
 *   by the host registry (default for imports).
 * - `full-bleed` — imported app, but the content panel's own padding is removed
 *   so the app owns every pixel of the region.
 * - `iframe` — isolated container (`<iframe sandbox>`). Used for the vetting /
 *   "see the look" preview lane; does not share theme, data, or auth.
 * - `custom` — the app contributes its own mount point (rare escape hatch).
 *
 * Every manifest is either `route` (seed page) or one of the import mounts —
 * never both. The unified catalog holds both kinds; only the import mounts need
 * a `loader`.
 */
export type AppMount =
  | 'route'
  | 'content-panel'
  | 'full-bleed'
  | 'iframe'
  | 'custom';

/**
 * A host capability an app declares it needs. The manifest's `capabilities`
 * list is the app's side of the contract — the host refuses to mount an app
 * whose required capabilities it cannot provide.
 */
export type AppCapability = 'data' | 'storage' | 'chat';

/** Nav badge hint. */
export type AppBadge = 'new' | 'soon';

/**
 * A settings section an app contributes to the shell's settings sheet. The app
 * owns its settings UI; the host only adds a rail entry that navigates to it.
 * The app's settings stay inside the app (no flattening into a shared page).
 */
export interface AppSettingsSection {
  /**
   * Stable id, unique within the app. The host prefixes it with `appId` in the
   * settings rail so two apps can both call a section "General" safely.
   */
  id: string;
  /** Rail label. */
  label: string;
  /**
   * Optional lazy settings component (parallel to the app's `loader`). When
   * absent, selecting the section routes into the app's settings surface
   * instead of rendering inline.
   */
  render?: () => Promise<{ default: ComponentType }>;
}

/**
 * The `iframe` mount configuration. Only present when `mount === 'iframe'`.
 */
export interface AppIframeMount {
  src: string;
  sandbox?: string[];
}

/**
 * The AppManifest is the single source of truth for one app — built-in seed
 * page or imported package. The registry collapses what was once three parallel
 * declarations (the sidebar catalog, the wiring set, the settings sections)
 * into one entry that drives nav, search, wiring, settings, and mounting.
 *
 * "Add/remove an app" = add/remove one manifest. Whether an *imported* app is
 * installed/enabled for a given account is Layer 2 (`installed_apps`); built-in
 * seed pages are always present and need no install record.
 */
export interface AppManifest {
  /**
   * Stable slug. Built-ins reuse their historical nav id (`email`, `growth`,
   * `finance`, …) so stored per-user preferences stay keyed correctly.
   * Must match `^[a-z0-9][a-z0-9-]*$`.
   */
  appId: string;
  /** Human title. */
  title: string;
  /** Icon name, resolved by the host's curated icon map; falls back to default. */
  icon?: string;
  /** How the host mounts this app. */
  mount: AppMount;
  /** Canonical workspace route, e.g. `/workspace/mail`. Drives nav + search. */
  route: string;
  /** The nav group this app joins (id + label). */
  group: {
    id: number;
    label?: string;
  };
  /** Optional badge. */
  badge?: AppBadge;
  /** Host capabilities the app needs before it may mount. */
  capabilities?: AppCapability[];
  /** Settings section contribution (optional). */
  settings?: AppSettingsSection;
  /** `iframe` mount details (required only for `mount === 'iframe'`). */
  iframe?: AppIframeMount;
  /**
   * Lazy-loads the app's React component. Required for the import mounts
   * (`content-panel` / `full-bleed` / `custom`); absent for `route` seed pages.
   */
  loader?: () => Promise<{ default: ComponentType<AppProps> }>;
}
