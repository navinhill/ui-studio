'use client';

import { createContext, use, useState } from 'react';

import { type StoreApi, useStore } from 'zustand';

import {
  createWorkstationStore,
  type WorkstationInitialValues,
  type WorkstationState,
} from './workstation-store';

const WorkstationStoreContext =
  createContext<StoreApi<WorkstationState> | null>(null);

export function WorkstationStoreProvider({
  children,
  initialValues,
}: {
  children: React.ReactNode;
  initialValues: WorkstationInitialValues;
}) {
  const [store] = useState<StoreApi<WorkstationState>>(() =>
    createWorkstationStore(initialValues),
  );

  return (
    <WorkstationStoreContext.Provider value={store}>
      {children}
    </WorkstationStoreContext.Provider>
  );
}

export function useWorkstation<T>(selector: (state: WorkstationState) => T): T {
  const store = use(
    WorkstationStoreContext,
  ) as StoreApi<WorkstationState> | null;
  if (!store) throw new Error('Missing WorkstationStoreProvider');
  return useStore(store, selector);
}
