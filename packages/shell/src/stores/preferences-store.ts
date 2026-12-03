import { createStore } from 'zustand/vanilla';

import {
  PREFERENCE_DEFAULTS,
  PREFERENCE_KEYS,
  PREFERENCE_REGISTRY,
  type PreferenceKey,
  type PreferenceValueMap,
} from '../lib/preferences/preferences-config';
import { persistPreference } from '../lib/preferences/preferences-storage';

export type PreferencesState = {
  values: PreferenceValueMap;
  isSynced: boolean;
  setPreference: <K extends PreferenceKey>(
    key: K,
    value: PreferenceValueMap[K],
  ) => void;
  resetPreferences: () => void;
};

export const createPreferencesStore = (
  initialValues: Partial<PreferenceValueMap> = {},
) => {
  const values: PreferenceValueMap = {
    ...PREFERENCE_DEFAULTS,
    ...initialValues,
  };

  return createStore<PreferencesState>()((set) => ({
    values,
    isSynced: false,

    setPreference: (key, value) => {
      // Apply the data-* attribute immediately so layout prefs (shell style,
      // content layout, sidebar, etc.) take effect, then persist.
      document.documentElement.setAttribute(
        PREFERENCE_REGISTRY[key].attribute,
        value,
      );

      set((state) => ({
        values: {
          ...state.values,
          [key]: value,
        } as PreferenceValueMap,
      }));

      void persistPreference(key, value);
    },

    resetPreferences: () => {
      for (const key of PREFERENCE_KEYS) {
        const value = PREFERENCE_DEFAULTS[key];
        document.documentElement.setAttribute(
          PREFERENCE_REGISTRY[key].attribute,
          value,
        );
        void persistPreference(key, value);
      }

      set({
        values: { ...PREFERENCE_DEFAULTS },
      });
    },
  }));
};
