/**
 * Generative → Studio bridge: compiles a resolved surface tree (the common
 * IR every generative format converges on) into a `StudioDocument` that the
 * builder canvas, validators, and the 5 exporters already understand.
 *
 * Fail-closed: unmapped components produce a diagnostic and are skipped;
 * theme is caller-supplied (never guessed); the output is re-validated with
 * the builder's own `validateDocument` before it is returned.
 */

import {
  BUILDER_SCHEMA_VERSION,
  validateDocument,
  type AppProjectMeta,
  type BuilderNode,
  type ContainerNode,
  type DocumentMode,
  type ShellChromeConfig,
  type StudioDocument,
  type WidgetNode,
} from "@navin_hill/ui-studio-builder"
import type { ThemeParams } from "@navin_hill/ui-studio-theme"
import type { Diagnostic } from "./security.ts"
import type { ResolvedComponent } from "./surface.ts"
import { coerceDisplayString } from "./security.ts"

export interface SurfaceToStudioOptions {
  /** Caller-supplied theme params — required, the bridge never guesses. */
  theme: ThemeParams
  /** Document name (also seeds slug/screen title). */
  name?: string
  /** Explicit document id (deterministic output for tests/snapshots). */
  id?: string
  /** App slug override; derived from `name` when omitted. */
  slug?: string
  /** Screen title override. */
  screenTitle?: string
  mode?: DocumentMode
  /**
   * Per-component block overrides: catalog component id → builder block type.
   * Unknown/absent components are fail-closed (diagnostic + skip).
   */
  componentBlockMap?: Record<string, string>
}

export interface SurfaceToStudioResult {
  document: StudioDocument
  diagnostics: Diagnostic[]
  /** Builder validation errors (empty when the document is structurally sound). */
  validationErrors: string[]
}

const TONE_TO_BADGE_VARIANT: Record<string, "default" | "secondary" | "destructive"> = {
  neutral: "secondary",
  accent: "default",
  success: "secondary",
  warning: "secondary",
  danger: "destructive",
}

function slugify(input: string): string {
  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  return slug.length > 0 ? slug.slice(0, 48) : "generated-surface"
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : coerceDisplayString(v ?? fallback) || fallback
}

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback
}

interface MappedNode {
  node: BuilderNode
  /** Optional synthesized heading widget emitted before real children (card). */
  leadTitle?: string
}

/** Map one resolved component to a builder node (or null = fail-closed skip). */
function mapComponent(
  comp: ResolvedComponent,
  options: SurfaceToStudioOptions,
  diags: Diagnostic[],
): MappedNode | null {
  const override = options.componentBlockMap?.[comp.component]
  const p = comp.props
  const push = (code: string, message: string) =>
    diags.push({ code, message, path: `/${comp.id}` })

  switch (comp.component) {
    case "heading": {
      const level = num(p["level"], 2)
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "ui-text",
        props: {
          text: str(p["text"]),
          role: level <= 1 ? "display" : level === 2 ? "heading" : "title",
          align: "left",
          muted: false,
        },
      }
      return { node: widget }
    }
    case "text": {
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "ui-text",
        props: { text: str(p["text"]), role: "body", align: "left", muted: false },
      }
      return { node: widget }
    }
    case "button": {
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "ui-button",
        props: { label: str(p["label"]), icon: "", variant: "default", size: "sm", fullWidth: false, pill: false },
        actions: {
          click: { kind: "custom", handlerName: str(p["action"], "unnamed") },
        },
      }
      return { node: widget }
    }
    case "badge": {
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "ui-badge",
        props: {
          label: str(p["text"]),
          icon: "",
          variant: TONE_TO_BADGE_VARIANT[str(p["tone"], "neutral")] ?? "secondary",
          checked: false,
        },
      }
      return { node: widget }
    }
    case "metric": {
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "kpi-card",
        props: {
          label: str(p["label"]),
          value: str(p["value"]),
          delta: str(p["delta"]),
          positive: true,
          note: "",
        },
      }
      return { node: widget }
    }
    case "progress": {
      const value = num(p["value"], 0)
      const max = num(p["max"], 100)
      const percent = max > 0 ? Math.round((value / max) * 100) : 0
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "stat-progress",
        props: {
          title: str(p["label"], "Progress"),
          current: `${value}${max !== 100 ? ` / ${max}` : ""}`,
          percent: Math.min(100, Math.max(0, percent)),
          hint: "",
        },
      }
      return { node: widget }
    }
    case "list": {
      // activity-feed has no items field in its propSchema; items ride through
      // as an extra prop (zod object schemas ignore unknown keys) and the
      // degradation is flagged so docs/tests record it honestly.
      const items = Array.isArray(p["items"]) ? p["items"].map((i) => coerceDisplayString(i)) : []
      push(
        "bridge-degraded",
        `Component "list" mapped to "activity-feed"; ${items.length} item(s) carried as non-schema prop "items"`,
      )
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "activity-feed",
        props: { title: "", subtitle: "", dense: false, items },
      }
      return { node: widget }
    }
    case "table": {
      const columns = Array.isArray(p["columns"]) ? p["columns"] : []
      const rows = Array.isArray(p["rows"]) ? p["rows"] : []
      push(
        "bridge-degraded",
        `Component "table" mapped to "data-table-card"; columns/rows carried as non-schema props`,
      )
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "data-table-card",
        props: { title: "", subtitle: "", resource: "", showSearch: true, columns, rows },
      }
      return { node: widget }
    }
    case "chart": {
      const kind = str(p["kind"], "bar")
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "chart-tanstack-series",
        props: {
          title: str(p["title"], "Chart"),
          subtitle: "",
          variant: kind === "area" ? "area" : kind === "line" ? "area" : "grouped-bar",
          series: Array.isArray(p["series"]) ? p["series"] : [],
        },
      }
      return { node: widget }
    }
    case "form": {
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "form-card",
        props: {
          title: "",
          description: "",
          submitLabel: str(p["submitLabel"], "Submit"),
          fields: Array.isArray(p["fields"]) ? p["fields"] : [],
        },
        actions: { submit: { kind: "custom", handlerName: str(p["action"], "unnamed") } },
      }
      return { node: widget }
    }
    case "alert": {
      const title = str(p["title"])
      const text = str(p["text"])
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "ui-text",
        props: {
          text: title.length > 0 ? `${title}: ${text}` : text,
          role: "caption",
          align: "left",
          muted: false,
          tone: p["tone"],
        },
      }
      return { node: widget }
    }
    case "image": {
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "ui-image",
        props: { src: str(p["src"]), alt: str(p["alt"]), height: 180, fit: "cover" },
      }
      return { node: widget }
    }
    case "divider": {
      const widget: WidgetNode = {
        id: comp.id,
        kind: "widget",
        blockType: override ?? "ui-divider",
        props: { label: "" },
      }
      return { node: widget }
    }
    case "stack": {
      const container: ContainerNode = {
        id: comp.id,
        kind: "container",
        layout: {
          type: "stack",
          direction: p["direction"] === "horizontal" ? "horizontal" : "vertical",
          gap: num(p["gap"], 4),
        },
        children: [],
      }
      return { node: container }
    }
    case "card": {
      // card is a titled container: emit a stack, optionally with a synthesized
      // heading widget as its first child.
      const container: ContainerNode = {
        id: comp.id,
        kind: "container",
        layout: { type: "stack", direction: "vertical", gap: 3 },
        children: [],
      }
      const title = str(p["title"])
      return title.length > 0 ? { node: container, leadTitle: title } : { node: container }
    }
    default: {
      push("bridge-unmapped", `Component "${comp.component}" has no builder mapping — skipped`)
      return null
    }
  }
}

/**
 * Compile a resolved surface tree into a StudioDocument.
 * `tree` comes from `resolveSurface` (or any equivalent IR).
 */
export function surfaceToStudioDocument(
  tree: ResolvedComponent | null,
  options: SurfaceToStudioOptions,
): SurfaceToStudioResult {
  const diagnostics: Diagnostic[] = []
  if (tree === null) {
    return {
      document: emptyDocument(options),
      diagnostics: [{ code: "bridge-empty", message: "Surface resolved to no tree; empty document emitted" }],
      validationErrors: [],
    }
  }

  const nodes: Record<string, BuilderNode> = {}
  const leadNodes: Record<string, BuilderNode> = {}

  const visit = (comp: ResolvedComponent): string | null => {
    const mapped = mapComponent(comp, options, diagnostics)
    if (mapped === null) return null
    let childIds: string[] = []
    for (const child of comp.children) {
      const childId = visit(child)
      if (childId !== null) childIds.push(childId)
    }
    if (mapped.leadTitle !== undefined) {
      // card-with-title: splice the synthesized heading before real children.
      const headingId = `${comp.id}-title`
      leadNodes[headingId] = {
        id: headingId,
        kind: "widget",
        blockType: "ui-text",
        props: { text: mapped.leadTitle, role: "title", align: "left", muted: false },
      }
      childIds = [headingId, ...childIds]
    }
    const node = mapped.node
    if (node.kind === "container") node.children = childIds
    nodes[node.id] = node
    return node.id
  }

  const rootId = visit(tree)
  const name = options.name ?? "Generated Surface"
  const slug = options.slug ?? slugify(name)
  const screenTitle = options.screenTitle ?? name
  const screenId = "screen-main"
  const rootIds = rootId !== null ? [rootId] : []
  if (rootId === null) {
    diagnostics.push({ code: "bridge-empty", message: "No mappable components; document has an empty screen" })
  }

  const document: StudioDocument = {
    version: BUILDER_SCHEMA_VERSION,
    id: options.id ?? `gen-${slug}`,
    name,
    mode: options.mode ?? "app",
    theme: options.theme,
    app: {
      slug,
      title: name,
      baseRoute: `/${slug}`,
      mount: "content-panel",
      capabilities: ["data"],
    } satisfies AppProjectMeta,
    chrome: defaultChrome(name) satisfies ShellChromeConfig,
    screens: [
      {
        id: screenId,
        slug,
        title: screenTitle,
        route: "/",
        rootIds,
      },
    ],
    overlays: [],
    nodes: { ...nodes, ...leadNodes },
    dataSources: {},
    updatedAt: new Date().toISOString(),
  }

  const validationErrors = validateDocument(document)
  return { document, diagnostics, validationErrors }
}

function defaultChrome(brandTitle: string): ShellChromeConfig {
  return {
    shellVariant: "minimal",
    brandTitle,
    showHeader: true,
    headerMode: "minimal",
    showNav: false,
    navMode: "hidden",
    showFooter: false,
    navGroups: [],
    headerActions: [],
  }
}

function emptyDocument(options: SurfaceToStudioOptions): StudioDocument {
  const name = options.name ?? "Generated Surface"
  const slug = options.slug ?? slugify(name)
  return {
    version: BUILDER_SCHEMA_VERSION,
    id: options.id ?? `gen-${slug}`,
    name,
    mode: options.mode ?? "app",
    theme: options.theme,
    app: { slug, title: name, baseRoute: `/${slug}`, mount: "content-panel", capabilities: ["data"] },
    chrome: defaultChrome(name),
    screens: [{ id: "screen-main", slug, title: options.screenTitle ?? name, route: "/", rootIds: [] }],
    overlays: [],
    nodes: {},
    dataSources: {},
    updatedAt: new Date().toISOString(),
  }
}