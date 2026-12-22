import type { StudioDocument } from "./schema.ts"

export interface HistoryState {
  past: StudioDocument[]
  present: StudioDocument
  future: StudioDocument[]
  limit: number
}

export function createHistory(initial: StudioDocument, limit = 60): HistoryState {
  return { past: [], present: initial, future: [], limit }
}

export function commitHistory(state: HistoryState, next: StudioDocument): HistoryState {
  if (next === state.present) return state
  const past = [...state.past, state.present]
  if (past.length > state.limit) past.splice(0, past.length - state.limit)
  return { ...state, past, present: next, future: [] }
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
  }
}
