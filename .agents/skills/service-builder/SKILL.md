---
name: service-builder
description: Build pure, interface-agnostic TypeScript services with injected dependencies. Use when creating business logic in packages/{theme,builder,mcp} or studio tooling that must work identically across MCP tools, CLI commands, UI components, and tests.
---

# Service Builder

Build pure, testable TypeScript services that are completely decoupled from their I/O transport.

## North Star

**Every service is decoupled from its interface.** A service accepts plain typed data, performs work via injected dependencies, and returns plain typed data. It never knows whether it was invoked by an MCP tool (`packages/mcp`), a CLI script, a Vite plugin, a React UI (`apps/studio`), or a Node test (`node:test`). Callers are thin adapters.

## Workflow

### 1. Define the Contract (Zod + Plain Types)

Define inputs, outputs, and error shapes using plain TypeScript interfaces and Zod schemas — no transport or UI types.

```ts
import { z } from "zod"

export const CreateBuildInputSchema = z.object({
  buildId: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  mode: z.enum(["app", "bento"]).default("app"),
})

export type CreateBuildInput = z.infer<typeof CreateBuildInputSchema>

export interface BuildStore {
  read(id: string): BuildRecord | null
  write(record: BuildRecord): void
  list(): BuildRecord[]
  remove(id: string): boolean
}
```

### 2. Build the Pure Service (Constructor Injection)

Inject storage, clocks, loggers, or external clients as small interfaces — never import global singletons, filesystem paths, or HTTP/MCP transport objects directly inside domain logic.

```ts
export function createBuildService(store: BuildStore) {
  return new BuildService(store)
}

export class BuildService {
  constructor(private readonly store: BuildStore) {}

  create(rawInput: CreateBuildInput): BuildRecord {
    const input = CreateBuildInputSchema.parse(rawInput)
    const existing = this.store.read(input.buildId)
    if (existing) throw new Error(`Build '${input.buildId}' already exists`)
    const record: BuildRecord = {
      id: input.buildId,
      title: input.title,
      mode: input.mode,
      updatedAt: new Date().toISOString(),
    }
    this.store.write(record)
    return record
  }

  list(): BuildRecord[] {
    return this.store.list()
  }

  delete(id: string): boolean {
    return this.store.remove(id)
  }
}
```

### 3. Write Thin Adapters

Keep every caller minimal — parse transport args, call the service, format the response:

- **MCP Tool (`packages/mcp/src/index.ts`):** Register Zod schema with `server.tool(...)`, delegate to `service.create(args)`, serialize result as MCP content.
- **CLI / Build Script:** Parse `process.argv`, construct store adapter, call service, print output.
- **React UI (`apps/studio`):** Call via hook/callback adapter; keep domain mutations out of React components.

### 4. Test Directly with In-Memory Fakes

Test services with Node's native test runner (`node --test`) and in-memory dependency fakes — fast, deterministic, zero network or filesystem flakiness.

## Checklist

- [ ] Inputs validated with Zod at the boundary; outputs are plain serializable objects.
- [ ] All I/O (filesystem, HTTP, storage, telemetry) injected through small interfaces.
- [ ] Zero React, Vite, DOM, or MCP SDK imports inside service modules.
- [ ] Thin adapters for MCP / CLI / UI with no duplicated business rules.
- [ ] Unit tests cover happy paths, validation errors, and edge cases using `node:test`.
