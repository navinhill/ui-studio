'use client';

import { createContext, use, useEffect, useState } from 'react';

import { useStore, type StoreApi } from 'zustand';

import {
  createNavPreferencesStore,
  type NavPreferencesState,
} from './nav-preferences-store';

const NavPreferencesContext =
  createContext<StoreApi<NavPreferencesState> | null>(null);

export function NavPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [store] = useState(() => createNavPreferencesStore());

  useEffect(() => {
    store.setState({ isSynced: true });
  }, [store]);

  return (
    <NavPreferencesContext.Provider value={store}>
      {children}
    </NavPreferencesContext.Provider>
  );
}

export function useNavPreferencesStore<T>(
  selector: (state: NavPreferencesState) => T,
): T {
  const store = use(
    NavPreferencesContext,
  ) as StoreApi<NavPreferencesState> | null;
  if (!store) throw new Error('Missing NavPreferencesProvider');
  return useStore(store, selector);
}
