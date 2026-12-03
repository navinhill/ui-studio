/**
 * How each preference should be saved.
 *
 * "client-cookie"  → write cookie on the browser only.
 * "server-cookie"  → write cookie through a Server Action.
 * "localStorage"   → save only on the client (non-layout stuff).
 * "none"           → no saving, resets on reload.
 *
 * Layout-critical prefs (siderail_collapse)
 * must stay consistent during SSR → so they can’t use localStorage.
 * Others are flexible and can use any persistence.
 */

import { SIDERAIL_COLLAPSE_VALUES } from './layout';

export type PreferencePersistence =
  | 'none'
  | 'client-cookie'
  | 'server-cookie'
  | 'localStorage';

type LayoutPersistence = Exclude<PreferencePersistence, 'localStorage'>;

type PreferenceDefinition<
  Values extends readonly string[],
  Persistence extends PreferencePersistence,
  Attribute extends `data-${string}`,
> = {
  values: Values;
  defaultValue: Values[number];
  persistence: Persistence;
  attribute: Attribute;
};

function defineSSRPreference<
  const Values extends readonly string[],
  const Persistence extends LayoutPersistence,
  const Attribute extends `data-${string}`,
>(definition: PreferenceDefinition<Values, Persistence, Attribute>) {
  return definition;
}

export const PREFERENCE_REGISTRY = {
  siderail_collapse: defineSSRPreference({
    values: SIDERAIL_COLLAPSE_VALUES,
    defaultValue: 'icons',
    persistence: 'client-cookie',
    attribute: 'data-siderail-collapse',
  }),
} as const;

export type PreferenceKey = keyof typeof PREFERENCE_REGISTRY;

export type PreferenceValueMap = {
  [K in PreferenceKey]: (typeof PREFERENCE_REGISTRY)[K]['values'][number];
};

export const PREFERENCE_KEYS = Object.freeze(
  Object.keys(PREFERENCE_REGISTRY) as PreferenceKey[],
);

export function getPreferencePersistence(
  key: PreferenceKey,
): PreferencePersistence {
  return PREFERENCE_REGISTRY[key].persistence;
}

export const PREFERENCE_DEFAULTS = Object.fromEntries(
  PREFERENCE_KEYS.map((key) => [key, PREFERENCE_REGISTRY[key].defaultValue]),
) as PreferenceValueMap;

export function parsePreference<K extends PreferenceKey>(
  key: K,
  rawValue: string | null | undefined,
): PreferenceValueMap[K] {
  const definition = PREFERENCE_REGISTRY[key];
  const allowedValues = definition.values as readonly string[];

  if (rawValue && allowedValues.includes(rawValue)) {
    return rawValue as PreferenceValueMap[K];
  }

  return definition.defaultValue as PreferenceValueMap[K];
}
