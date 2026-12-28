/**
 * Streaming JSONL RFC 6902 patch compiler.
 *
 * Agents stream newline-delimited JSON: each line is either a single patch op
 * or an array of ops. Partial chunks are buffered until a newline arrives;
 * malformed lines produce diagnostics and never throw. Feeds a StateStore.
 */

import { z } from "zod"
import { parseJsonSafe, type Diagnostic } from "./security.ts"
import type { StateStore } from "./state-store.ts"

export const PatchOpSchema: z.ZodType<
  | { op: "add"; path: string; value?: unknown }
  | { op: "remove"; path: string }
  | { op: "replace"; path: string; value?: unknown }
  | { op: "move"; from: string; path: string }
  | { op: "copy"; from: string; path: string }
  | { op: "test"; path: string; value?: unknown }
> = z.discriminatedUnion("op", [
  z.object({ op: z.literal("add"), path: z.string(), value: z.unknown() }),
  z.object({ op: z.literal("remove"), path: z.string() }),
  z.object({ op: z.literal("replace"), path: z.string(), value: z.unknown() }),
  z.object({ op: z.literal("move"), from: z.string(), path: z.string() }),
  z.object({ op: z.literal("copy"), from: z.string(), path: z.string() }),
  z.object({ op: z.literal("test"), path: z.string(), value: z.unknown() }),
])

export interface StreamCompilerEvents {
  onDiagnostics?: (diags: Diagnostic[], line: number) => void
  onApplied?: (ops: number, line: number) => void
}

export class JsonlPatchCompiler {
  private buffer = ""
  private lineNo = 0
  readonly store: StateStore
  readonly events: StreamCompilerEvents

  constructor(store: StateStore, events: StreamCompilerEvents = {}) {
    this.store = store
    this.events = events
  }

  /** Feed a (possibly partial) chunk of the JSONL stream. */
  feed(chunk: string): void {
    this.buffer += chunk
    let newline = this.buffer.indexOf("\n")
    while (newline !== -1) {
      const line = this.buffer.slice(0, newline)
      this.buffer = this.buffer.slice(newline + 1)
      this.lineNo += 1
      if (line.trim().length > 0) this.consumeLine(line)
      newline = this.buffer.indexOf("\n")
    }
  }

  /** Flush any trailing line without a final newline. */
  end(): void {
    if (this.buffer.trim().length > 0) {
      this.lineNo += 1
      this.consumeLine(this.buffer)
      this.buffer = ""
    }
  }

  private consumeLine(line: string): void {
    const parsed = parseJsonSafe(line)
    if (!parsed.ok) {
      this.events.onDiagnostics?.([parsed.diagnostic], this.lineNo)
      return
    }
    const raw = parsed.value
    const candidates = Array.isArray(raw) ? raw : [raw]
    const ops: z.infer<typeof PatchOpSchema>[] = []
    const diags: Diagnostic[] = []
    candidates.forEach((candidate, i) => {
      const result = PatchOpSchema.safeParse(candidate)
      if (result.success) ops.push(result.data as z.infer<typeof PatchOpSchema>)
      else
        diags.push({
          code: "patch-invalid",
          message: `Line ${this.lineNo}[${i}]: ${result.error.issues.map((issue) => issue.message).join("; ")}`,
        })
    })
    if (diags.length > 0) this.events.onDiagnostics?.(diags, this.lineNo)
    if (ops.length === 0) return
    const storeDiags = this.store.applyPatch(ops)
    if (storeDiags.length > 0) this.events.onDiagnostics?.(storeDiags, this.lineNo)
    this.events.onApplied?.(ops.length, this.lineNo)
  }
}