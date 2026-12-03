import type {
  AppManifest,
  AppSettingsSection,
} from '@navin_hill/ui-studio-shell/manifest';

/**
 * An app's settings contribution, keyed for the settings sheet rail.
 *
 * `key` is namespace-safe (`appId:id`) so two apps can both contribute a
 * "General" section without colliding. The settings sheet renders these as
 * additional entries in its left rail; selecting one renders the app's own
 * settings surface (owned by the app, not flattened into the host).
 */
export interface AppSettingsEntry extends AppSettingsSection {
  key: string;
  appId: string;
  title: string;
}

/**
 * Flatten a set of manifests into the settings sheet's contribution list.
 * Only apps that declare a `settings` section and are currently installed
 * should be passed in (the host filters by account state before calling).
 */
export function collectAppSettings(
  manifests: AppManifest[],
): AppSettingsEntry[] {
  const entries: AppSettingsEntry[] = [];

  for (const manifest of manifests) {
    if (!manifest.settings) continue;
    entries.push({
      ...manifest.settings,
      key: `${manifest.appId}:${manifest.settings.id}`,
      appId: manifest.appId,
      title: manifest.title,
    });
  }

  return entries;
}
