'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

import { arrayMove } from '@dnd-kit/helpers';

import {
  getLocalStorageValue,
  setLocalStorageValue,
} from '../lib/local-storage.client';
import type {
  DashboardItemLayout,
  DashboardView,
  WidgetSpan,
} from './dashboard-types';

const STORAGE_PREFIX = 'studio_dashboard_v1:';

interface PersistedDashboardState {
  activeViewId: string;
  views: DashboardView[];
}

function cloneViews(views: readonly DashboardView[]): DashboardView[] {
  return views.map((view) => ({
    ...view,
    items: view.items.map((item) => ({ ...item })),
  }));
}

let idCounter = 0;

function createUniqueId(prefix: string): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

function readStoredLayout(
  domainId: string,
  defaultViews: readonly DashboardView[],
  validWidgetIds: ReadonlySet<string>,
): PersistedDashboardState | null {
  if (typeof window === 'undefined') return null;
  const raw = getLocalStorageValue(`${STORAGE_PREFIX}${domainId}`);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<PersistedDashboardState>;
    if (!Array.isArray(parsed.views) || parsed.views.length === 0) {
      return null;
    }

    const sanitizedViews: DashboardView[] = parsed.views
      .filter(
        (v): v is DashboardView =>
          typeof v === 'object' &&
          v !== null &&
          typeof v.id === 'string' &&
          typeof v.title === 'string' &&
          Array.isArray(v.items),
      )
      .map((view) => ({
        id: view.id,
        title: view.title,
        isPreset: Boolean(view.isPreset),
        items: view.items.filter(
          (item): item is DashboardItemLayout =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.instanceId === 'string' &&
            typeof item.widgetId === 'string' &&
            validWidgetIds.has(item.widgetId) &&
            (item.span === 3 ||
              item.span === 4 ||
              item.span === 6 ||
              item.span === 8 ||
              item.span === 12),
        ),
      }));

    if (sanitizedViews.length === 0) return null;

    // Append any newly added preset views from code that weren't in storage yet.
    const existingIds = new Set(sanitizedViews.map((v) => v.id));
    for (const preset of defaultViews) {
      if (!existingIds.has(preset.id)) {
        sanitizedViews.push({
          ...preset,
          items: preset.items.map((item) => ({ ...item })),
        });
      }
    }

    const activeViewId =
      typeof parsed.activeViewId === 'string' &&
      sanitizedViews.some((v) => v.id === parsed.activeViewId)
        ? parsed.activeViewId
        : sanitizedViews[0]!.id;

    return {
      activeViewId,
      views: sanitizedViews,
    };
  } catch {
    return null;
  }
}

const clientCache = new Map<string, PersistedDashboardState>();
const listenersByDomain = new Map<string, Set<() => void>>();

function notifyDomain(domainId: string) {
  const listeners = listenersByDomain.get(domainId);
  if (!listeners) return;
  for (const listener of listeners) {
    listener();
  }
}

function getOrInitClientState(
  domainId: string,
  defaultViews: readonly DashboardView[],
  validWidgetIds: ReadonlySet<string>,
  fallback: PersistedDashboardState,
): PersistedDashboardState {
  const cached = clientCache.get(domainId);
  if (cached) return cached;
  const stored = readStoredLayout(domainId, defaultViews, validWidgetIds);
  const initial = stored ?? fallback;
  clientCache.set(domainId, initial);
  return initial;
}

function writeAndNotify(domainId: string, next: PersistedDashboardState) {
  clientCache.set(domainId, next);
  setLocalStorageValue(`${STORAGE_PREFIX}${domainId}`, JSON.stringify(next));
  notifyDomain(domainId);
}

export function useDashboardLayout(
  domainId: string,
  defaultViews: readonly DashboardView[],
  validWidgetIds: ReadonlySet<string>,
) {
  const serverSnapshot = useMemo<PersistedDashboardState>(
    () => ({
      activeViewId: defaultViews[0]?.id ?? 'overview',
      views: cloneViews(defaultViews),
    }),
    [defaultViews],
  );

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      let set = listenersByDomain.get(domainId);
      if (!set) {
        set = new Set();
        listenersByDomain.set(domainId, set);
      }
      set.add(onStoreChange);

      const handleStorage = (event: StorageEvent) => {
        if (event.key !== `${STORAGE_PREFIX}${domainId}`) return;
        clientCache.delete(domainId);
        onStoreChange();
      };

      window.addEventListener('storage', handleStorage);

      return () => {
        window.removeEventListener('storage', handleStorage);
        set.delete(onStoreChange);
        if (set.size === 0) {
          listenersByDomain.delete(domainId);
        }
      };
    },
    [domainId],
  );

  const getSnapshot = useCallback(
    () =>
      getOrInitClientState(
        domainId,
        defaultViews,
        validWidgetIds,
        serverSnapshot,
      ),
    [domainId, defaultViews, validWidgetIds, serverSnapshot],
  );

  const state = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => serverSnapshot,
  );

  const updateAndPersist = useCallback(
    (updater: (prev: PersistedDashboardState) => PersistedDashboardState) => {
      const current = getOrInitClientState(
        domainId,
        defaultViews,
        validWidgetIds,
        serverSnapshot,
      );
      const next = updater(current);
      writeAndNotify(domainId, next);
    },
    [domainId, defaultViews, validWidgetIds, serverSnapshot],
  );

  const setActiveView = useCallback(
    (viewId: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        activeViewId: viewId,
      }));
    },
    [updateAndPersist],
  );

  const addView = useCallback(
    (title: string, templateItems: readonly DashboardItemLayout[] = []) => {
      const trimmed = title.trim() || 'Custom View';
      const newId = createUniqueId('custom');
      const newView: DashboardView = {
        id: newId,
        title: trimmed,
        isPreset: false,
        items: templateItems.map((item) => ({
          ...item,
          instanceId: createUniqueId(item.widgetId),
        })),
      };

      updateAndPersist((prev) => ({
        activeViewId: newId,
        views: [...prev.views, newView],
      }));

      return newId;
    },
    [updateAndPersist],
  );

  const renameView = useCallback(
    (viewId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      updateAndPersist((prev) => ({
        ...prev,
        views: prev.views.map((view) =>
          view.id === viewId ? { ...view, title: trimmed } : view,
        ),
      }));
    },
    [updateAndPersist],
  );

  const deleteView = useCallback(
    (viewId: string) => {
      updateAndPersist((prev) => {
        if (prev.views.length <= 1) return prev;
        const remaining = prev.views.filter((view) => view.id !== viewId);
        const activeViewId =
          prev.activeViewId === viewId
            ? (remaining[0]?.id ?? '')
            : prev.activeViewId;
        return {
          activeViewId,
          views: remaining,
        };
      });
    },
    [updateAndPersist],
  );

  const reorderItems = useCallback(
    (viewId: string, fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
      updateAndPersist((prev) => ({
        ...prev,
        views: prev.views.map((view) =>
          view.id === viewId
            ? { ...view, items: arrayMove(view.items, fromIndex, toIndex) }
            : view,
        ),
      }));
    },
    [updateAndPersist],
  );

  const setItemSpan = useCallback(
    (viewId: string, instanceId: string, span: WidgetSpan) => {
      updateAndPersist((prev) => ({
        ...prev,
        views: prev.views.map((view) =>
          view.id === viewId
            ? {
                ...view,
                items: view.items.map((item) =>
                  item.instanceId === instanceId ? { ...item, span } : item,
                ),
              }
            : view,
        ),
      }));
    },
    [updateAndPersist],
  );

  const addWidget = useCallback(
    (viewId: string, widgetId: string, span: WidgetSpan) => {
      updateAndPersist((prev) => ({
        ...prev,
        views: prev.views.map((view) =>
          view.id === viewId
            ? {
                ...view,
                items: [
                  ...view.items,
                  {
                    instanceId: createUniqueId(widgetId),
                    widgetId,
                    span,
                  },
                ],
              }
            : view,
        ),
      }));
    },
    [updateAndPersist],
  );

  const removeWidget = useCallback(
    (viewId: string, instanceId: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        views: prev.views.map((view) =>
          view.id === viewId
            ? {
                ...view,
                items: view.items.filter(
                  (item) => item.instanceId !== instanceId,
                ),
              }
            : view,
        ),
      }));
    },
    [updateAndPersist],
  );

  const resetView = useCallback(
    (viewId: string) => {
      const preset = defaultViews.find((v) => v.id === viewId);
      if (!preset) return;
      updateAndPersist((prev) => ({
        ...prev,
        views: prev.views.map((view) =>
          view.id === viewId
            ? {
                ...preset,
                items: preset.items.map((item) => ({ ...item })),
              }
            : view,
        ),
      }));
    },
    [defaultViews, updateAndPersist],
  );

  const resetDomain = useCallback(() => {
    writeAndNotify(domainId, {
      activeViewId: defaultViews[0]?.id ?? 'overview',
      views: cloneViews(defaultViews),
    });
  }, [domainId, defaultViews]);

  const activeView = useMemo(
    () =>
      state.views.find((v) => v.id === state.activeViewId) ?? state.views[0],
    [state.views, state.activeViewId],
  );

  return {
    views: state.views,
    activeViewId: state.activeViewId,
    activeView,
    setActiveView,
    addView,
    renameView,
    deleteView,
    reorderItems,
    setItemSpan,
    addWidget,
    removeWidget,
    resetView,
    resetDomain,
  };
}
