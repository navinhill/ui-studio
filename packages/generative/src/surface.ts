/**
 * Declarative surface model: the catalog-bound flat adjacency structure that
 * every generative format (A2UI 1.0, prose tags, mock scenarios) compiles
 * down to before rendering. Pure data — renderers (React or otherwise) read
 * it, they never mutate it.
 */

import { ActionBudget, coerceDisplayString, sanitizeUrl, type Diagnostic } from "./security.ts"
import type { StateStore } from "./state-store.ts"
import { validateComponentProps, type UiCatalog } from "./catalog.ts"

export interface SurfaceComponent {
  id: string
  component: string
  props: Record<string, unknown>
  /** Ordered child component ids (containers only). */
  children: string[]
  /** Catalog component ids this instance was cloned from (template expansion). */
  templateOf?: string
}

export interface SurfaceModel {
  id: string
  catalogId?: string
  rootId: string
  components: Map<string, SurfaceComponent>
  /** Insertion order for deterministic rendering/export. */
  order: string[]
  sendDataModel: boolean
}

export function createSurfaceModel(id: string, opts: { catalogId?: string; sendDataModel?: boolean } = {}): SurfaceModel {
  return {
    id,
    catalogId: opts.catalogId,
    rootId: "root",
    components: new Map(),
    order: [],
    sendDataModel: opts.sendDataModel ?? false,
  }
}

/** Add or replace a component (updateComponents semantics). */
export function upsertComponent(
  surface: SurfaceModel,
  component: SurfaceComponent,
): Diagnostic[] {
  const diags: Diagnostic[] = []
  if (component.id === "root" && surface.components.has("root")) {
    // Allowed to update props, but id is stable.
  }
  if (!surface.components.has(component.id)) surface.order.push(component.id)
  surface.components.set(component.id, component)
  // Reject dangling child references (validator integrity rule).
  for (const childId of component.children) {
    if (!surface.components.has(childId)) {
      diags.push({
        code: "dangling-child",
        message: `Component "${component.id}" references unknown child "${childId}"`,
        path: `/${component.id}/children`,
      })
    }
  }
  return diags
}

export interface ResolvedComponent {
  id: string
  component: string
  props: Record<string, unknown>
  children: ResolvedComponent[]
}

export interface ResolveContext {
  store: StateStore
  catalog: UiCatalog
  budget?: ActionBudget
  /** Handler for {"@call": ...} function calls; absence makes them unresolved. */
  onFunctionCall?: (name: string, args: Record<string, unknown>) => unknown
}

type DynamicValue = unknown | { "@path": string } | { "@call": string; args?: Record<string, unknown>; catalogId?: string }

function isBinding(value: unknown): value is { "@path": string } | { "@call": string; args?: Record<string, unknown> } {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    ("@path" in value || "@call" in value)
  )
}

/** Resolve one dynamic value: literal | @path (RFC 6901) | @call (budgeted). */
export function resolveDynamic(value: unknown, ctx: ResolveContext, basePath = ""): { value: unknown; diags: Diagnostic[] } {
  const diags: Diagnostic[] = []
  if (isBinding(value)) {
    if ("@path" in value) {
      const pointer = (value as { "@path": string })["@path"]
      return { value: ctx.store.get(pointer), diags }
    }
    const call = value as { "@call": string; args?: Record<string, unknown> }
    if (!ctx.budget || !ctx.budget.consume()) {
      return {
        value: undefined,
        diags: [{ code: "action-budget", message: `Action/function-call budget exhausted at ${basePath || "(root)"}`, path: basePath }],
      }
    }
    if (!ctx.onFunctionCall) {
      return { value: undefined, diags: [{ code: "unresolved-call", message: `No function handler for "${call["@call"]}"`, path: basePath }] }
    }
    return { value: ctx.onFunctionCall(call["@call"], call.args ?? {}), diags }
  }
  if (Array.isArray(value)) {
    return value.reduce<{ value: unknown[]; diags: Diagnostic[] }>(
      (acc, item, i) => {
        const resolved = resolveDynamic(item, ctx, `${basePath}/${i}`)
        acc.value.push(resolved.value)
        acc.diags.push(...resolved.diags)
        return acc
      },
      { value: [], diags },
    )
  }
  if (typeof value === "object" && value !== null) {
    const out: Record<string, unknown> = {}
    for (const [key, child] of Object.entries(value)) {
      const resolved = resolveDynamic(child, ctx, `${basePath}/${key}`)
      out[key] = resolved.value
      diags.push(...resolved.diags)
    }
    return { value: out, diags }
  }
  return { value, diags }
}

/** Resolve a full surface into a renderable tree. Fail-closed per node. */
export function resolveSurface(
  surface: SurfaceModel,
  ctx: ResolveContext,
): { tree: ResolvedComponent | null; diags: Diagnostic[] } {
  const diags: Diagnostic[] = []
  const root = surface.components.get(surface.rootId)
  if (!root) return { tree: null, diags: [{ code: "missing-root", message: `Surface "${surface.id}" has no "root" component` }] }

  const seen = new Set<string>()
  const visit = (component: SurfaceComponent, rebasedPointer?: string): ResolvedComponent | null => {
    if (seen.has(component.id)) {
      diags.push({ code: "cycle", message: `Component cycle at "${component.id}"` })
      return null
    }
    seen.add(component.id)
    const validation = validateComponentProps(component.component, component.props, ctx.catalog)
    if (!validation.ok) {
      diags.push(...validation.diagnostics)
      return null // fail closed: node renders nothing, siblings survive
    }
    const resolvedProps: Record<string, unknown> = {}
    void rebasedPointer
    for (const [key, raw] of Object.entries(validation.value)) {
      const resolved = resolveDynamic(raw, ctx, `/${component.id}/${key}`)
      resolvedProps[key] = resolved.value
      diags.push(...resolved.diags)
    }
    // URL sinks are always sanitized, resolved or not.
    if (typeof resolvedProps["src"] === "string") {
      const safe = sanitizeUrl(resolvedProps["src"], { allowImageData: true })
      if (safe === null) diags.push({ code: "unsafe-url", message: `Blocked URL on "${component.id}".src`, path: `/${component.id}/src` })
      resolvedProps["src"] = safe
    }
    const children: ResolvedComponent[] = []
    for (const childId of component.children) {
      const child = surface.components.get(childId)
      if (!child) continue
      const resolved = visit(child, rebasedPointer)
      if (resolved !== null) children.push(resolved)
    }
    return { id: component.id, component: component.component, props: resolvedProps, children }
  }

  return { tree: visit(root), diags }
}

/**
 * Expand a ChildList template `{ componentId, path }` into one child per list
 * item, cloning the template component with props rebased to the item subtree
 * (bindings inside the template resolve against each item).
 */
export function expandTemplate(
  surface: SurfaceModel,
  template: { componentId: string; path: string },
  ctx: ResolveContext,
  instancePrefix: string,
): Diagnostic[] {
  const diags: Diagnostic[] = []
  const templateComponent = surface.components.get(template.componentId)
  if (!templateComponent) {
    return [{ code: "template-missing", message: `Template component "${template.componentId}" not found`, path: template.path }]
  }
  const list = ctx.store.get(template.path)
  if (!Array.isArray(list)) {
    return [{ code: "template-list", message: `Template path "${template.path}" is not a list`, path: template.path }]
  }
  list.forEach((item, index) => {
    const instanceId = `${instancePrefix}-${index}`
    const itemPointer = `${template.path}/${index}`
    const props: Record<string, unknown> = {}
    for (const [key, raw] of Object.entries(templateComponent.props)) {
      // Rebase any @path binding that pointed at the item root marker "/self".
      if (isBinding(raw) && "@path" in raw && (raw as { "@path": string })["@path"] === "/self") {
        props[key] = { "@path": itemPointer }
      } else {
        props[key] = raw
      }
    }
    const diags2 = upsertComponent(surface, {
      id: instanceId,
      component: templateComponent.component,
      props,
      children: templateComponent.children.map((cid) => cid),
      templateOf: template.componentId,
    })
    diags.push(...diags2)
    void item
  })
  return diags
}

export { coerceDisplayString }