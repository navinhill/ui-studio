import type { StudioDocument } from "./schema.ts"

export interface HistoryState {
  past: StudioDocument[]
  present: StudioDocument
  future: StudioDocument[]
  limit: number
  lastGroupKey: string | null
  lastCommittedAt: number
}

export interface CommitHistoryOptions {
  /** Coalesce consecutive commits with the same groupKey within windowMs into one undo step. */
  groupKey?: string
  /** Time window in ms for coalescing rapid edits (e.g. typing or pointer-drag resize). Defaults to 800ms. */
  windowMs?: number
  /** Timestamp override for deterministic testing. */
  now?: number
}

export function createHistory(initial: StudioDocument, limit = 60): HistoryState {
  return { past: [], present: initial, future: [], limit, lastGroupKey: null, lastCommittedAt: 0 }
}

export function commitHistory(
  state: HistoryState,
  next: StudioDocument,
  options?: CommitHistoryOptions,
): HistoryState {
  if (next === state.present) return state
  const now = options?.now ?? Date.now()
  const groupKey = options?.groupKey ?? null
  const windowMs = options?.windowMs ?? 800

  if (groupKey && state.lastGroupKey === groupKey && now - state.lastCommittedAt <= windowMs) {
    return {
      ...state,
      present: next,
      future: [],
      lastCommittedAt: now,
    }
  }

  const past = [...state.past, state.present]
  if (past.length > state.limit) past.splice(0, past.length - state.limit)
  return {
    ...state,
    past,
    present: next,
    future: [],
    lastGroupKey: groupKey,
    lastCommittedAt: now,
  }
}

export function flushHistoryGroup(state: HistoryState): HistoryState {
  if (state.lastGroupKey === null) return state
  return { ...state, lastGroupKey: null, lastCommittedAt: 0 }
}

export function replacePresent(state: HistoryState, next: StudioDocument): HistoryState {
  return { ...state, present: next }
}

export function canUndo(state: HistoryState): boolean {
  return state.past.length > 0
}

export function canRedo(state: HistoryState): boolean {
  return state.future.length > 0
}

export function undoHistory(state: HistoryState): HistoryState {
  if (!state.past.length) return state
  const previous = state.past[state.past.length - 1]!
  return {
    ...state,
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future],
    lastGroupKey: null,
    lastCommittedAt: 0,
  }
}

export function redoHistory(state: HistoryState): HistoryState {
  if (!state.future.length) return state
  const next = state.future[0]!
  return {
    ...state,
    past: [...state.past, state.present],
    present: next,
    future: state.future.slice(1),
    lastGroupKey: null,
    lastCommittedAt: 0,
  }
}
