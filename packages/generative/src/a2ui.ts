/**
 * A2UI v1.0 translator (https://a2ui.org/specification/v1.0-a2ui/).
 *
 * Pure TS: validates the catalog-agnostic wire envelopes with Zod 4 and
 * applies them to internal SurfaceModels + StateStores. Emits typed action
 * intents out — never permissions, never persistence (separation principle).
 * A2UI 0.9 envelopes (`surfaceUpdate` / `beginRendering`) are rejected with a
 * clear diagnostic (C2: out of scope as authority).
 */

import { z } from "zod"
import { findPrototypeKeys, parseJsonSafe, ActionBudget, type Diagnostic } from "./security.ts"
import { StateStore } from "./state-store.ts"
import {
  createSurfaceModel,
  expandTemplate,
  upsertComponent,
  type SurfaceComponent,
  type SurfaceModel,
  type ResolveContext,
} from "./surface.ts"
import { DEFAULT_UI_CATALOG, type UiCatalog } from "./catalog.ts"

export const A2UI_PROTOCOL_VERSION = "1.0"

/** 0.9-era envelope keys — rejected, not silently mapped. */
const LEGACY_09_KEYS = ["surfaceUpdate", "beginRendering"] as const

const DataBindingSchema = z.object({ "@path": z.string() })
const FunctionCallSchema = z.object({
  "@call": z.string(),
  args: z.record(z.string(), z.unknown()).optional(),
  catalogId: z.string().optional(),
})

/** Wire component: catalog-agnostic base (id + non-"Surface" discriminator). */
const ComponentWireSchema = z.looseObject({
  id: z.string().min(1),
  component: z.string().min(1).refine((v) => v !== "Surface", { message: "Surface is implicit; do not send it" }),
})

const ChildListSchema = z.union([
  z.array(z.string()),
  z.object({ componentId: z.string(), path: z.string() }),
])

const ComponentsListSchema = z.array(ComponentWireSchema)

export const CreateSurfaceSchema = z.looseObject({
  surfaceId: z.string().min(1),
  catalogId: z.string().optional(),
  sendDataModel: z.boolean().optional(),
  components: ComponentsListSchema.optional(),
  dataModel: z.unknown().optional(),
  metadata: z.looseObject({ extensions: z.record(z.string(), z.unknown()).optional() }).optional(),
})

export const UpdateComponentsSchema = z.looseObject({
  surfaceId: z.string().min(1),
  components: ComponentsListSchema,
})

export const UpdateDataModelSchema = z.looseObject({
  surfaceId: z.string().min(1),
  path: z.string().optional(),
  value: z.unknown().optional(),
})

export const DeleteSurfaceSchema = z.looseObject({ surfaceId: z.string().min(1) })

export const CallRendererFunctionSchema = z.looseObject({
  surfaceId: z.string().optional(),
  name: z.string(),
  args: z.record(z.string(), z.unknown()).optional(),
  callId: z.string().optional(),
})

const AgentFunctionResponseSchema = z.looseObject({
  surfaceId: z.string().optional(),
  callId: z.string().optional(),
  result: z.unknown().optional(),
  error: z.unknown().optional(),
})

/** renderer→agent: user interaction intent. */
export const ActionMessageSchema = z.looseObject({
  action: z.looseObject({
    name: z.string(),
    surfaceId: z.string().optional(),
    context: z.record(z.string(), z.unknown()).optional(),
  }),
})

const EnvelopeSchema = z.union([
  CreateSurfaceSchema,
  UpdateComponentsSchema,
  UpdateDataModelSchema,
  DeleteSurfaceSchema,
  CallRendererFunctionSchema,
  AgentFunctionResponseSchema,
])
type Envelope = z.infer<typeof EnvelopeSchema>

export interface ActionIntent {
  actionId: string
  params: Record<string, unknown>
  surfaceId?: string
}

export interface A2UiSurface {
  model: SurfaceModel
  store: StateStore
}

export interface A2UiTranslatorOptions {
  catalog?: UiCatalog
  onAction?: (intent: ActionIntent) => void
  onDiagnostic?: (diags: Diagnostic[]) => void
  onFunctionCall?: (name: string, args: Record<string, unknown>) => unknown
}

export class A2UiTranslator {
  readonly catalog: UiCatalog
  private surfaces = new Map<string, A2UiSurface>()
  private budget = new ActionBudget()
  private opts: A2UiTranslatorOptions

  constructor(options: A2UiTranslatorOptions = {}) {
    this.opts = options
    this.catalog = options.catalog ?? DEFAULT_UI_CATALOG
  }

  getSurface(surfaceId: string): A2UiSurface | undefined {
    return this.surfaces.get(surfaceId)
  }

  listSurfaces(): A2UiSurface[] {
    return [...this.surfaces.values()]
  }

  /** Ingest one envelope (object or JSON string). Returns diagnostics; never throws. */
  ingest(input: unknown): Diagnostic[] {
    let payload: unknown = input
    if (typeof input === "string") {
      const parsed = parseJsonSafe(input)
      if (!parsed.ok) return this.report([parsed.diagnostic])
      payload = parsed.value
    }
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
      return this.report([{ code: "a2ui-envelope", message: "Envelope must be a JSON object" }])
    }
    const protoDiags = findPrototypeKeys(payload)
    if (protoDiags.length > 0) return this.report(protoDiags)

    const record = payload as Record<string, unknown>
    const legacy = LEGACY_09_KEYS.find((key) => key in record)
    if (legacy) {
      return this.report([
        {
          code: "a2ui-legacy",
          message: `A2UI 0.9 envelope "${legacy}" is not supported — this translator implements v${A2UI_PROTOCOL_VERSION} only`,
        },
      ])
    }

    const result = EnvelopeSchema.safeParse(payload)
    if (!result.success) {
      return this.report(
        result.error.issues.map((issue) => ({
          code: "a2ui-invalid",
          message: issue.message,
          path: issue.path.length > 0 ? `/${issue.path.join("/")}` : undefined,
        })),
      )
    }
    return this.apply(result.data as Envelope)
  }

  /** Dispatch a renderer→agent action message through the chain budget. */
  dispatchAction(message: unknown): Diagnostic[] {
    const result = ActionMessageSchema.safeParse(message)
    if (!result.success) return this.report([{ code: "a2ui-action", message: "Malformed action message" }])
    if (!this.budget.consume()) {
      return this.report([{ code: "action-budget", message: "64-step action-chain budget exhausted" }])
    }
    const { name, surfaceId, context } = result.data.action
    this.opts.onAction?.({ actionId: name, params: context ?? {}, surfaceId })
    return []
  }

  /** Build a resolve context for a surface (templates already expanded). */
  resolveContext(surfaceId: string): ResolveContext | null {
    const surface = this.surfaces.get(surfaceId)
    if (!surface) return null
    return {
      store: surface.store,
      catalog: this.catalog,
      budget: this.budget,
      onFunctionCall: this.opts.onFunctionCall,
    }
  }

  /**
   * Envelope dispatch by characteristic keys. `createSurface` vs
   * `updateComponents` is disambiguated by surface liveness: components on an
   * unknown surfaceId create the surface (single-message instantiation).
   */
  private apply(envelope: Envelope): Diagnostic[] {
    const any = envelope as Record<string, unknown>
    if ("components" in any && Array.isArray(any.components)) {
      const surfaceId = any.surfaceId as string
      if (!this.surfaces.has(surfaceId)) {
        return this.applyCreateSurface(any as z.infer<typeof CreateSurfaceSchema>)
      }
      return this.applyUpdateComponents(any as z.infer<typeof UpdateComponentsSchema>)
    }
    if (("path" in any || "value" in any) && !("catalogId" in any)) {
      return this.applyUpdateDataModel(any as z.infer<typeof UpdateDataModelSchema>)
    }
    if ("dataModel" in any || "catalogId" in any || "sendDataModel" in any || "metadata" in any) {
      return this.applyCreateSurface(any as z.infer<typeof CreateSurfaceSchema>)
    }
    if ("name" in any) return [] // callRendererFunction: acknowledged, no state
    if ("callId" in any) return [] // agentFunctionResponse: acknowledged, no state
    return this.applyDeleteSurface(any as z.infer<typeof DeleteSurfaceSchema>)
  }

  private applyCreateSurface(msg: z.infer<typeof CreateSurfaceSchema>): Diagnostic[] {
    if (this.surfaces.has(msg.surfaceId)) {
      return this.report([
        { code: "INTEGRITY_ERROR", message: `Surface "${msg.surfaceId}" is already active; deleteSurface first` },
      ])
    }
    const store = new StateStore(msg.dataModel ?? {})
    const model = createSurfaceModel(msg.surfaceId, {
      catalogId: msg.catalogId,
      sendDataModel: msg.sendDataModel,
    })
    this.surfaces.set(msg.surfaceId, { model, store })
    const diags: Diagnostic[] = []
    if (msg.components) diags.push(...this.addComponentWire(msg.surfaceId, msg.components))
    return this.report(diags)
  }

  private applyUpdateComponents(msg: z.infer<typeof UpdateComponentsSchema>): Diagnostic[] {
    const surface = this.surfaces.get(msg.surfaceId)
    if (!surface) return this.report([{ code: "unknown-surface", message: `Surface "${msg.surfaceId}" does not exist` }])
    return this.report(this.addComponentWire(msg.surfaceId, msg.components))
  }

  private addComponentWire(surfaceId: string, wires: z.infer<typeof ComponentsListSchema>): Diagnostic[] {
    const surface = this.surfaces.get(surfaceId)!
    const diags: Diagnostic[] = []
    for (const wire of wires) {
      const { id, component, ...rest } = wire as { id: string; component: string } & Record<string, unknown>
      const protoDiags = findPrototypeKeys(rest)
      if (protoDiags.length > 0) {
        diags.push(...protoDiags)
        continue
      }
      let children: string[] = []
      const templates: Array<{ componentId: string; path: string }> = []
      const props: Record<string, unknown> = {}
      for (const [key, value] of Object.entries(rest)) {
        if (key === "children") {
          const parsed = ChildListSchema.safeParse(value)
          if (!parsed.success) {
            diags.push({ code: "a2ui-childlist", message: `Invalid ChildList on "${id}"`, path: `/${id}/children` })
            continue
          }
          if (Array.isArray(parsed.data)) children = parsed.data
          else templates.push(parsed.data)
          continue
        }
        if (key === "child" && typeof value === "string") {
          children = [value]
          continue
        }
        props[key] = value
      }
      diags.push(...upsertComponent(surface.model, { id, component, props, children }))
      // Templates expand lazily at resolve time; record them on the owner.
      if (templates.length > 0) {
        ;(surface.model.components.get(id) as SurfaceComponent & { __templates?: unknown }).__templates = templates
      }
    }
    return diags
  }

  private applyUpdateDataModel(msg: z.infer<typeof UpdateDataModelSchema>): Diagnostic[] {
    const surface = this.surfaces.get(msg.surfaceId)
    if (!surface) return this.report([{ code: "unknown-surface", message: `Surface "${msg.surfaceId}" does not exist` }])
    const protoDiags = findPrototypeKeys(msg.value)
    if (protoDiags.length > 0) return this.report(protoDiags)
    const path = msg.path ?? ""
    return this.report(surface.store.set(path, msg.value))
  }

  private applyDeleteSurface(msg: z.infer<typeof DeleteSurfaceSchema>): Diagnostic[] {
    if (!this.surfaces.has(msg.surfaceId)) {
      return this.report([{ code: "unknown-surface", message: `Surface "${msg.surfaceId}" does not exist` }])
    }
    this.surfaces.delete(msg.surfaceId)
    return []
  }

  private report(diags: Diagnostic[]): Diagnostic[] {
    if (diags.length > 0) this.opts.onDiagnostic?.(diags)
    return diags
  }
}