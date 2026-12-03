import { createStore } from 'zustand/vanilla';

import {
  DEFAULT_NAV_PREFERENCES,
  readNavPreferences,
  writeNavPreferences,
  type NavPreferences,
} from '../lib/navigation/nav-preferences';

export type NavPreferencesState = NavPreferences & {
  isSynced: boolean;
  setOrder: (order: string[]) => void;
  setGroupOrder: (groupOrder: string[]) => void;
  setHidden: (hidden: string[]) => void;
  toggleHidden: (id: string) => void;
  renameItem: (id: string, title: string) => void;
  setIcon: (id: string, icon: string | undefined) => void;
  renameGroup: (groupId: string, label: string) => void;
  reset: () => void;
};

/** Pick only the persisted NavPreferences fields (exclude runtime `isSynced`). */
function toNavPreferences(state: NavPreferencesState): NavPreferences {
  return {
    order: state.order,
    groupOrder: state.groupOrder,
    hidden: state.hidden,
    overrides: state.overrides,
    groupLabels: state.groupLabels,
  };
}

export const createNavPreferencesStore = () => {
  const initial = readNavPreferences();

  return createStore<NavPreferencesState>()((set, get) => ({
    ...initial,
    isSynced: false,

    setOrder: (order) => {
      writeNavPreferences(toNavPreferences({ ...get(), order }));
      set({ order });
    },

    setGroupOrder: (groupOrder) => {
      writeNavPreferences(toNavPreferences({ ...get(), groupOrder }));
      set({ groupOrder });
    },

    setHidden: (hidden) => {
      writeNavPreferences(toNavPreferences({ ...get(), hidden }));
      set({ hidden });
    },

    toggleHidden: (id) => {
      const hidden = get().hidden.includes(id)
        ? get().hidden.filter((h) => h !== id)
        : [...get().hidden, id];
      get().setHidden(hidden);
    },

    renameItem: (id, title) => {
      const trimmed = title.trim();
      const overrides = { ...get().overrides };
      if (trimmed) {
        overrides[id] = { ...overrides[id], title: trimmed };
      } else if (overrides[id]) {
        delete overrides[id].title;
        if (!overrides[id].icon) delete overrides[id];
      }
      writeNavPreferences(toNavPreferences({ ...get(), overrides }));
      set({ overrides });
    },

    setIcon: (id, icon) => {
      const overrides = { ...get().overrides };
      if (icon) {
        overrides[id] = { ...overrides[id], icon };
      } else if (overrides[id]) {
        delete overrides[id].icon;
        if (!overrides[id].title) delete overrides[id];
      }
      writeNavPreferences(toNavPreferences({ ...get(), overrides }));
      set({ overrides });
    },

    renameGroup: (groupId, label) => {
      const trimmed = label.trim();
      const groupLabels = { ...get().groupLabels };
      if (trimmed) groupLabels[groupId] = trimmed;
      else delete groupLabels[groupId];
      writeNavPreferences(toNavPreferences({ ...get(), groupLabels }));
      set({ groupLabels });
    },

    reset: () => {
      writeNavPreferences(DEFAULT_NAV_PREFERENCES);
      set({ ...DEFAULT_NAV_PREFERENCES });
    },
  }));
};

export type NavPreferencesStore = ReturnType<typeof createNavPreferencesStore>;
