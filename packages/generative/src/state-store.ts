/**
 * Reactive JSON-Pointer StateStore (harvested `json-render` pattern).
 *
 * Holds one plain-JSON document per surface. Components bind into it with
 * `{"@path": "/pointer"}` (RFC 6901); agents mutate it with `set` or streams
 * of RFC 6902 JSON Patch ops. Subscribers fire on every mutation that
 * actually changes a value. Zero dependencies, zero DOM.
 */

import { findPrototypeKeys, type Diagnostic } from "./security.ts"

export type PatchOp =
  | { op: "add"; path: string; value?: unknown }
  | { op: "remove"; path: string }
  | { op: "replace"; path: string; value?: unknown }
  | { op: "move"; from: string; path: string }
  | { op: "copy"; from: string; path: string }
  | { op: "test"; path: string; value?: unknown }

export type StoreListener = (snapshot: unknown, changedPaths: string[]) => void

/** Split an RFC 6901 pointer into unescaped reference tokens. `""` → root. */
export function parsePointer(pointer: string): string[] {
  if (pointer === "" || pointer === "/") return []
  if (!pointer.startsWith("/")) throw new Error(`Invalid JSON Pointer: ${pointer}`)
  return pointer
    .slice(1)
    .split("/")
    .map((token) => token.replaceAll("~1", "/").replaceAll("~0", "~"))
}

export function joinPointer(base: string, ...tokens: Array<string | number>): string {
  const escaped = tokens.map((t) =>
    String(t).replaceAll("~", "~0").replaceAll("/", "~1"),
  )
  const basePart = base.replace(/^\/+/, "")
  const parts = [basePart, ...escaped].filter((p) => p.length > 0)
  return "/" + parts.join("/")
}

function isContainer(value: unknown): value is Record<string, unknown> | unknown[] {
  return typeof value === "object" && value !== null
}

export class StateStore {
  private root: unknown
  private listeners = new Set<StoreListener>()

  constructor(initial: unknown = {}) {
    const bad = findPrototypeKeys(initial)
    if (bad.length > 0) throw new Error(`StateStore initial data rejected: ${bad[0]!.message}`)
    this.root = initial
  }

  /** Current document (do not mutate directly — use set/applyPatch). */
  snapshot(): unknown {
    return this.root
  }

  /** Read a value by RFC 6901 pointer. Returns undefined when absent. */
  get(pointer: string): unknown {
    let current: unknown = this.root
    for (const token of parsePointer(pointer)) {
      if (!isContainer(current)) return undefined
      current = (current as Record<string, unknown>)[token]
      if (current === undefined && Array.isArray(current)) return undefined
    }
    return current
  }

  has(pointer: string): boolean {
    return this.get(pointer) !== undefined
  }

  /** Write a value at a pointer, creating intermediate objects/arrays. */
  set(pointer: string, value: unknown): Diagnostic[] {
    const bad = findPrototypeKeys(value)
    if (bad.length > 0) return bad
    const tokens = parsePointer(pointer)
    if (tokens.length === 0) {
      this.root = value
      this.notify([pointer])
      return []
    }
    const diagnostics: Diagnostic[] = []
    let parent: unknown = this.root
    for (let i = 0; i < tokens.length - 1; i += 1) {
      const token = tokens[i]!
      if (!isContainer(parent)) {
        diagnostics.push({ code: "path-unreachable", message: `Cannot descend into non-container at "${token}"`, path: pointer })
        return diagnostics
      }
      if ((parent as Record<string, unknown>)[token] === undefined) {
        const nextIsIndex = /^\d+$/.test(tokens[i + 1] ?? "")
        ;(parent as Record<string, unknown>)[token] = nextIsIndex ? [] : {}
      }
      parent = (parent as Record<string, unknown>)[token]
    }
    const leaf = tokens[tokens.length - 1]!
    if (!isContainer(parent)) {
      diagnostics.push({ code: "path-unreachable", message: `Parent of "${leaf}" is not a container`, path: pointer })
      return diagnostics
    }
    ;(parent as Record<string, unknown>)[leaf] = value
    this.notify([pointer])
    return diagnostics
  }

  /** Remove a value at a pointer. */
  remove(pointer: string): boolean {
    const tokens = parsePointer(pointer)
    if (tokens.length === 0) {
      this.root = {}
      this.notify([pointer])
      return true
    }
    let parent: unknown = this.root
    for (let i = 0; i < tokens.length - 1; i += 1) {
      if (!isContainer(parent)) return false
      parent = (parent as Record<string, unknown>)[tokens[i]!]
    }
    if (!isContainer(parent)) return false
    const leaf = tokens[tokens.length - 1]!
    if (Array.isArray(parent)) parent.splice(Number(leaf), 1)
    else delete (parent as Record<string, unknown>)[leaf]
    this.notify([pointer])
    return true
  }

  /** Apply RFC 6902 ops in order. Returns diagnostics for malformed/failed ops. */
  applyPatch(ops: readonly PatchOp[]): Diagnostic[] {
    const diagnostics: Diagnostic[] = []
    const changed: string[] = []
    for (const op of ops) {
      const result = this.applyOne(op)
      if (result.diagnostics.length > 0) diagnostics.push(...result.diagnostics)
      else if (result.changed) changed.push(result.changed)
    }
    if (changed.length > 0) this.notify(changed)
    return diagnostics
  }

  private applyOne(op: PatchOp): { diagnostics: Diagnostic[]; changed?: string } {
    switch (op.op) {
      case "add":
      case "replace": {
        const bad = findPrototypeKeys(op.value)
        if (bad.length > 0) return { diagnostics: bad }
        if (op.op === "replace" && !this.has(op.path)) {
          return { diagnostics: [{ code: "patch-failed", message: `replace target missing: ${op.path}`, path: op.path }] }
        }
        const diags = this.set(op.path, op.value)
        return diags.length > 0 ? { diagnostics: diags } : { diagnostics: [], changed: op.path }
      }
      case "remove": {
        if (!this.has(op.path)) {
          return { diagnostics: [{ code: "patch-failed", message: `remove target missing: ${op.path}`, path: op.path }] }
        }
        this.remove(op.path)
        return { diagnostics: [], changed: op.path }
      }
      case "move":
      case "copy": {
        const value = this.get(op.from)
        if (value === undefined) {
          return { diagnostics: [{ code: "patch-failed", message: `${op.op} source missing: ${op.from}`, path: op.from }] }
        }
        const clone = op.op === "copy" ? structuredClone(value) : value
        const diags = this.set(op.path, clone)
        if (diags.length > 0) return { diagnostics: diags }
        if (op.op === "move") this.remove(op.from)
        return { diagnostics: [], changed: op.path }
      }
      case "test": {
        const actual = this.get(op.path)
        const pass = JSON.stringify(actual) === JSON.stringify(op.value)
        return pass
          ? { diagnostics: [] }
          : { diagnostics: [{ code: "patch-failed", message: `test failed at ${op.path}`, path: op.path }] }
      }
      default:
        return { diagnostics: [{ code: "patch-unknown-op", message: `Unknown patch op` }] }
    }
  }

  subscribe(listener: StoreListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private notify(changedPaths: string[]): void {
    const snapshot = this.root
    for (const listener of this.listeners) listener(snapshot, changedPaths)
  }
}