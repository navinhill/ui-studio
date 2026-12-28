/**
 * Canonical UiCatalog — the single registry of components an agent (or a
 * human) may ask a generative renderer to produce.
 *
 * Zod 4 is the source of truth; `getCatalogSchemas` exports JSON Schema
 * 2020-12 for tool/function-calling prompts. Progressive disclosure mirrors
 * the harvested `search_components` summary→detail pattern:
 *   listCatalogSummary() → getCatalogSchemas(ids) → renderCatalogPrompt({verbosity}).
 */

import { z } from "zod"
import type { Diagnostic } from "./security.ts"

export const CATALOG_TONES = ["neutral", "accent", "success", "warning", "danger"] as const
export type CatalogTone = (typeof CATALOG_TONES)[number]

const toneSchema = z.enum(CATALOG_TONES)

/** Per-component prop schemas. Keys are catalog component ids. */
export const CATALOG_PROP_SCHEMAS = {
  heading: z.object({ text: z.string(), level: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional() }),
  text: z.object({ text: z.string() }),
  button: z.object({ label: z.string(), action: z.string() }),
  badge: z.object({ text: z.string(), tone: toneSchema.optional() }),
  metric: z.object({ label: z.string(), value: z.string(), delta: z.string().optional() }),
  progress: z.object({ label: z.string().optional(), value: z.number(), max: z.number().optional() }),
  list: z.object({ items: z.array(z.string()) }),
  table: z.object({
    columns: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
  chart: z.object({
    kind: z.enum(["line", "bar", "area"]),
    title: z.string().optional(),
    series: z.array(z.object({ name: z.string(), points: z.array(z.number()) })),
  }),
  form: z.object({
    fields: z.array(
      z.object({
        name: z.string(),
        label: z.string(),
        type: z.enum(["text", "number", "email", "textarea", "select"]),
        options: z.array(z.string()).optional(),
      }),
    ),
    submitLabel: z.string().optional(),
    action: z.string(),
  }),
  alert: z.object({ title: z.string().optional(), text: z.string(), tone: toneSchema.optional() }),
  image: z.object({ src: z.string(), alt: z.string() }),
  divider: z.object({}),
  stack: z.object({
    direction: z.enum(["vertical", "horizontal"]).optional(),
    gap: z.number().optional(),
  }),
  card: z.object({ title: z.string().optional() }),
} satisfies Record<string, z.ZodType>

export type CatalogComponentId = keyof typeof CATALOG_PROP_SCHEMAS

export interface CatalogComponentDef {
  id: CatalogComponentId
  description: string
  /** Components that accept children (rendered into a slot). */
  container?: boolean
  /** Action names this component may dispatch (intent-out). */
  actions?: string[]
}

export const DEFAULT_CATALOG_COMPONENTS: readonly CatalogComponentDef[] = [
  { id: "heading", description: "Section heading (h1–h3)." },
  { id: "text", description: "Paragraph of body text." },
  { id: "button", description: "Action button; dispatches the named action.", actions: ["*"] },
  { id: "badge", description: "Small status pill with a tone." },
  { id: "metric", description: "Single KPI figure with optional delta." },
  { id: "progress", description: "Numeric progress bar (value/max)." },
  { id: "list", description: "Simple bulleted list of strings." },
  { id: "table", description: "Rows × columns text table." },
  { id: "chart", description: "Line/bar/area chart over numeric series.", actions: ["*"] },
  { id: "form", description: "Input form collecting field values; dispatches its action on submit.", actions: ["*"] },
  { id: "alert", description: "Callout banner with a tone.", actions: ["*"] },
  { id: "image", description: "Image with alt text (sanitized src)." },
  { id: "divider", description: "Horizontal rule." },
  { id: "stack", description: "Container laying out children vertically or horizontally.", container: true },
  { id: "card", description: "Panel container with optional title.", container: true, actions: ["*"] },
]

export interface UiCatalog {
  id: string
  description?: string
  components: readonly CatalogComponentDef[]
}

export const DEFAULT_UI_CATALOG: UiCatalog = {
  id: "ui-studio/default@1",
  description: "Default ui-studio generative catalog (Base UI + OKLCH tokens).",
  components: DEFAULT_CATALOG_COMPONENTS,
}

export interface CatalogSummaryEntry {
  id: string
  description: string
  container: boolean
}

/** Level 1 disclosure: ids + one-liners only. */
export function listCatalogSummary(catalog: UiCatalog = DEFAULT_UI_CATALOG): CatalogSummaryEntry[] {
  return catalog.components.map((c) => ({ id: c.id, description: c.description, container: c.container ?? false }))
}

/** Level 2 disclosure: JSON Schema 2020-12 prop schemas for the given ids. */
export function getCatalogSchemas(
  ids: readonly string[],
  catalog: UiCatalog = DEFAULT_UI_CATALOG,
): Record<string, unknown> {
  const known = new Set<string>(catalog.components.map((c) => c.id))
  const out: Record<string, unknown> = {}
  // zod v4's `toJSONSchema` exists at runtime (draft-2020-12) but its .d.ts
  // overloads don't resolve cleanly against the catalog's indexed schema
  // types, so work through a plain Record + `any` callee cast.
  const schemas = CATALOG_PROP_SCHEMAS as unknown as Record<string, unknown>
  for (const id of ids) {
    if (!known.has(id)) continue
    out[id] = (z.toJSONSchema as any)(schemas[id], { io: "input" })
  }
  return out
}

export type CatalogVerbosity = "summary" | "standard" | "full"

/** Level 3 disclosure: a ready-to-paste prompt fragment for an LLM. */
export function renderCatalogPrompt(
  options: { verbosity?: CatalogVerbosity; catalog?: UiCatalog } = {},
): string {
  const verbosity = options.verbosity ?? "standard"
  const catalog = options.catalog ?? DEFAULT_UI_CATALOG
  const lines: string[] = [
    `You may compose UI from the "${catalog.id}" catalog. Emit A2UI 1.0 envelopes (createSurface / updateComponents / updateDataModel / deleteSurface) whose components use ONLY these ids:`,
  ]
  for (const entry of listCatalogSummary(catalog)) {
    lines.push(`- ${entry.id}${entry.container ? " (container: accepts children)" : ""}: ${entry.description}`)
  }
  if (verbosity !== "summary") {
    lines.push("", "Prop schemas (JSON Schema 2020-12):")
    lines.push(JSON.stringify(getCatalogSchemas(catalog.components.map((c) => c.id), catalog), null, 2))
  }
  if (verbosity === "full") {
    lines.push(
      "",
      "Rules: unknown component ids or invalid props are rejected fail-closed; URLs are sanitized (no javascript:/data:); data bindings use {\"@path\": \"/json/pointer\"}; never emit raw HTML or executable code.",
    )
  }
  return lines.join("\n")
}

export interface PropValidationResult {
  ok: true
  value: Record<string, unknown>
}
export interface PropValidationFailure {
  ok: false
  diagnostics: Diagnostic[]
}

/**
 * Fail-closed prop validation. Unknown components and invalid props both
 * reject — a generative surface never renders a guess.
 */
export function validateComponentProps(
  componentId: string,
  props: Record<string, unknown>,
  catalog: UiCatalog = DEFAULT_UI_CATALOG,
): PropValidationResult | PropValidationFailure {
  const known = catalog.components.some((c) => c.id === componentId)
  if (!known) {
    return { ok: false, diagnostics: [{ code: "unknown-component", message: `Component "${componentId}" is not in catalog "${catalog.id}"` }] }
  }
  const schema = CATALOG_PROP_SCHEMAS[componentId as CatalogComponentId]
  const result = schema.safeParse(props)
  if (!result.success) {
    return {
      ok: false,
      diagnostics: result.error.issues.map((issue) => ({
        code: "invalid-props",
        message: `${componentId}: ${issue.path.join("/") || "(root)"} — ${issue.message}`,
      })),
    }
  }
  return { ok: true, value: result.data as Record<string, unknown> }
}