import { z } from "zod"

import {
  BENTO_TILE_VARIANTS,
  BUILDER_SCHEMA_VERSION,
  DOCUMENT_MODES,
  MOTION_PRESETS,
  PADDING_SCALES,
  SHELL_VARIANTS,
  SURFACE_OVERRIDES,
  type BuilderNode,
  type StudioDocument,
} from "./schema.ts"

const responsiveOf = <T extends z.ZodTypeAny>(inner: T) =>
  z.union([inner, z.object({ sm: inner.optional(), md: inner.optional(), lg: inner.optional() })])

const bentoPlacementSchema = z.object({
  colSpan: z.number().int().min(1).max(12),
  rowSpan: z.number().int().min(1).max(8),
  colStart: z.number().int().min(1).max(12).optional(),
  rowStart: z.number().int().min(1).max(24).optional(),
})

export const actionBindingSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("navigate"), screenId: z.string().min(1) }),
  z.object({ kind: z.literal("open-overlay"), overlayId: z.string().min(1) }),
  z.object({ kind: z.literal("close-overlay") }),
  z.object({ kind: z.literal("set-state"), key: z.string().min(1), value: z.unknown() }),
  z.object({ kind: z.literal("mutate-resource"), resource: z.string().min(1), op: z.enum(["put", "remove"]) }),
  z.object({ kind: z.literal("external-link"), href: z.string().min(1) }),
  z.object({ kind: z.literal("custom"), handlerName: z.string().min(1) }),
])

export const dataSourceSchema = z.discriminatedUnion("kind", [
  z.object({ id: z.string().min(1), label: z.string().min(1), kind: z.literal("static"), data: z.array(z.unknown()) }),
  z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    kind: z.literal("resource"),
    resource: z.string().min(1),
    sampleData: z.array(z.unknown()),
  }),
  z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    kind: z.literal("http"),
    url: z.string().min(1),
    method: z.enum(["GET", "POST"]).optional(),
    sampleData: z.array(z.unknown()),
  }),
])

const baseNodeFields = {
  id: z.string().min(1),
  label: z.string().optional(),
  hidden: responsiveOf(z.boolean()).optional(),
  surface: z.enum(SURFACE_OVERRIDES).optional(),
  motion: z
    .object({
      preset: z.enum(MOTION_PRESETS),
      delayMs: z.number().int().min(0).max(2000).optional(),
    })
    .optional(),
}

const containerLayoutSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("stack"),
    direction: responsiveOf(z.enum(["vertical", "horizontal"])),
    gap: z.number().min(0).max(96),
    align: z.enum(["start", "center", "end", "stretch"]).optional(),
    justify: z.enum(["start", "center", "end", "between"]).optional(),
    wrap: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("grid"),
    cols: responsiveOf(z.number().int().min(1).max(12)),
    gap: z.number().min(0).max(96),
  }),
  z.object({
    type: z.literal("split"),
    orientation: z.enum(["horizontal", "vertical"]),
    defaultSizes: z.array(z.number().positive()).min(2),
    minSizes: z.array(z.number().positive()).optional(),
  }),
  z.object({
    type: z.literal("tabs"),
    tabs: z.array(z.object({ id: z.string().min(1), label: z.string().min(1), childId: z.string().min(1) })).min(1),
  }),
  z.object({
    type: z.literal("section"),
    maxWidth: z.enum(["full", "content", "narrow"]),
    paddingY: z.enum(PADDING_SCALES),
    anchor: z.string().optional(),
  }),
])

export const builderNodeSchema = z.discriminatedUnion("kind", [
  z.object({ ...baseNodeFields, kind: z.literal("container"), layout: containerLayoutSchema, children: z.array(z.string()) }),
  z.object({
    ...baseNodeFields,
    kind: z.literal("bento-grid"),
    cols: z.object({ sm: z.number().int().min(1).max(12), md: z.number().int().min(1).max(12), lg: z.number().int().min(1).max(12) }),
    rowHeight: z.number().int().min(48).max(600),
    gap: z.number().int().min(0).max(64),
    dense: z.boolean(),
    children: z.array(z.string()),
  }),
  z.object({
    ...baseNodeFields,
    kind: z.literal("bento-tile"),
    span: z.object({ sm: bentoPlacementSchema, md: bentoPlacementSchema, lg: bentoPlacementSchema }),
    variant: z.enum(BENTO_TILE_VARIANTS),
    padding: z.enum(PADDING_SCALES),
    children: z.array(z.string()),
  }),
  z.object({
    ...baseNodeFields,
    kind: z.literal("widget"),
    blockType: z.string().min(1),
    props: z.record(z.unknown()),
    dataBinding: z.object({ sourceId: z.string().min(1), fieldMap: z.record(z.string()).optional() }).optional(),
    actions: z.record(actionBindingSchema).optional(),
  }),
  z.object({
    ...baseNodeFields,
    kind: z.literal("marketing"),
    blockType: z.string().min(1),
    props: z.record(z.unknown()),
    actions: z.record(actionBindingSchema).optional(),
  }),
  z.object({
    ...baseNodeFields,
    kind: z.literal("slot"),
    slotName: z.string().min(1),
    description: z.string().optional(),
  }),
])

export const studioDocumentSchema = z.object({
  version: z.literal(BUILDER_SCHEMA_VERSION),
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  mode: z.enum(DOCUMENT_MODES),
  theme: z.object({ version: z.literal(1) }).passthrough(),
  app: z.object({
    slug: z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "App slug must be lowercase alphanumeric + hyphens"),
    title: z.string().min(1),
    icon: z.string().optional(),
    baseRoute: z.string().startsWith("/"),
    mount: z.enum(["content-panel", "full-bleed", "route"]),
    capabilities: z.array(z.enum(["data", "storage", "chat"])),
  }),
  chrome: z.object({
    shellVariant: z.enum(SHELL_VARIANTS).optional(),
    brandTitle: z.string(),
    brandBadge: z.string().optional(),
    showHeader: z.boolean(),
    headerMode: z.enum(["full", "minimal", "hidden"]),
    showNav: z.boolean(),
    navMode: z.enum(["full", "compact", "hidden"]),
    showFooter: z.boolean(),
    navGroups: z.array(
      z.object({
        id: z.string().min(1),
        label: z.string(),
        items: z.array(
          z.object({
            id: z.string().min(1),
            label: z.string().min(1),
            icon: z.string().optional(),
            screenId: z.string().min(1),
            badge: z.string().optional(),
          }),
        ),
      }),
    ),
    headerActions: z.array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        icon: z.string().optional(),
        variant: z.enum(["default", "outline", "ghost"]).optional(),
        action: actionBindingSchema,
      }),
    ),
  }),
  screens: z
    .array(
      z.object({
        id: z.string().min(1),
        slug: z.string().min(1),
        title: z.string().min(1),
        route: z.string().startsWith("/"),
        icon: z.string().optional(),
        rootIds: z.array(z.string()),
        layout: z
          .object({
            surface: z.enum(["flat", "elevated"]).optional(),
            density: z.enum(["comfortable", "compact"]).optional(),
            maxWidth: z.enum(["full", "content", "narrow"]).optional(),
            padding: z.enum(PADDING_SCALES).optional(),
          })
          .optional(),
        state: z.record(z.unknown()).optional(),
      }),
    )
    .min(1),
  overlays: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),
      description: z.string().optional(),
      kind: z.enum(["dialog", "sheet", "drawer"]),
      side: z.enum(["left", "right", "bottom"]).optional(),
      rootIds: z.array(z.string()),
    }),
  ),
  nodes: z.record(builderNodeSchema),
  dataSources: z.record(dataSourceSchema),
  updatedAt: z.string(),
})

export function nodeChildren(node: BuilderNode): string[] {
  if (node.kind === "container" || node.kind === "bento-grid" || node.kind === "bento-tile") {
    return node.children
  }
  return []
}

/**
 * Validates both schema shape AND structural graph invariants:
 * - No dangling child/root references
 * - No cycles in the node graph
 * - Every node's map key matches `node.id`
 * - Nav items reference existing screens; widget dataBindings reference existing dataSources
 * - BentoTile spans fit within their parent BentoGrid column counts
 */
export function validateDocument(doc: StudioDocument): string[] {
  const issues: string[] = []
  const parsed = studioDocumentSchema.safeParse(doc)
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      issues.push(`${issue.path.join(".") || "document"}: ${issue.message}`)
    }
    return issues
  }

  const screenIds = new Set(doc.screens.map((s) => s.id))
  const overlayIds = new Set(doc.overlays.map((o) => o.id))

  for (const [key, node] of Object.entries(doc.nodes)) {
    if (key !== node.id) issues.push(`nodes.${key}: map key does not match node.id (${node.id})`)
  }

  // Check nav group screen references
  for (const group of doc.chrome.navGroups) {
    for (const item of group.items) {
      if (!screenIds.has(item.screenId)) {
        issues.push(`chrome.navGroups.${group.id}.${item.id}: missing screenId "${item.screenId}"`)
      }
    }
  }

  // Cycle + dangling reference traversal
  const visiting = new Set<string>()
  const visited = new Set<string>()

  const visit = (id: string, trail: string) => {
    const node = doc.nodes[id]
    if (!node) {
      issues.push(`${trail}: dangling node reference "${id}"`)
      return
    }
    if (visiting.has(id)) {
      issues.push(`${trail}: cycle detected at node "${id}"`)
      return
    }
    if (visited.has(id)) return
    visiting.add(id)

    if (node.kind === "widget") {
      if (node.dataBinding && !doc.dataSources[node.dataBinding.sourceId]) {
        issues.push(`nodes.${id}.dataBinding: missing dataSource "${node.dataBinding.sourceId}"`)
      }
      for (const [event, action] of Object.entries(node.actions ?? {})) {
        if (action.kind === "navigate" && !screenIds.has(action.screenId)) {
          issues.push(`nodes.${id}.actions.${event}: missing screenId "${action.screenId}"`)
        }
        if (action.kind === "open-overlay" && !overlayIds.has(action.overlayId)) {
          issues.push(`nodes.${id}.actions.${event}: missing overlayId "${action.overlayId}"`)
        }
      }
    }

    if (node.kind === "bento-grid") {
      for (const childId of node.children) {
        const child = doc.nodes[childId]
        if (child && child.kind === "bento-tile") {
          for (const bp of ["sm", "md", "lg"] as const) {
            if (child.span[bp].colSpan > node.cols[bp]) {
              issues.push(`nodes.${childId}.span.${bp}.colSpan (${child.span[bp].colSpan}) exceeds parent grid cols (${node.cols[bp]})`)
            }
          }
        }
      }
    }

    for (const childId of nodeChildren(node)) {
      visit(childId, `${trail} -> ${childId}`)
    }
    visiting.delete(id)
    visited.add(id)
  }

  for (const screen of doc.screens) {
    for (const rootId of screen.rootIds) visit(rootId, `screens.${screen.id}`)
  }
  for (const overlay of doc.overlays) {
    for (const rootId of overlay.rootIds) visit(rootId, `overlays.${overlay.id}`)
  }

  return issues
}
