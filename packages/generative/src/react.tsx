/**
 * React bindings for @navin_hill/ui-studio-generative (Plane 1 renderer).
 *
 * Provides <GenerativeSurface />, <StreamingProseSurface />, and
 * useGenerativeSurface() for rendering resolved surface trees and prose
 * token streams with React. Component catalog IDs are mapped to React
 * components via a registry; unknown IDs render as inert text with a console
 * warning (fail-closed by default).
 */

import * as React from "react"
import type { JSX } from "react"
import {
  resolveSurface,
  type ResolvedComponent,
  type ResolveContext,
  type SurfaceModel,
} from "./surface.ts"
import { coerceDisplayString } from "./security.ts"
import type { ProseToken } from "./prose.ts"

/** Default React component implementations for the default catalog. */
export const DEFAULT_COMPONENT_REGISTRY: ReadonlyMap<string, React.ComponentType<Record<string, unknown>>> = new Map([
  ["heading", Heading],
  ["text", Text],
  ["button", Button],
  ["badge", Badge],
  ["metric", Metric],
  ["progress", Progress],
  ["list", List],
  ["table", Table],
  ["chart", Chart],
  ["form", Form],
  ["alert", Alert],
  ["image", Image],
  ["divider", Divider],
  ["stack", Stack],
  ["card", Card],
])

function Heading(props: Record<string, unknown>): React.ReactElement {
  const level = (typeof props["level"] === "number" ? props["level"] : 2) as 1 | 2 | 3
  const Tag = level <= 1 ? "h1" : level === 2 ? "h2" : "h3"
  return React.createElement(Tag, { className: "us-heading" }, coerceDisplayString(props["text"]))
}

function Text(props: Record<string, unknown>): JSX.Element {
  return React.createElement("p", { className: "us-text" }, coerceDisplayString(props["text"]))
}

function Button(props: Record<string, unknown>): JSX.Element {
  const onClick = () => {
    const action = coerceDisplayString(props["action"])
    if (action) {
      // eslint-disable-next-line no-console
      console.warn(`[ui-studio-generative] Button action: ${action}`)
    }
  }
  return React.createElement(
    "button",
    { className: "us-button", onClick },
    coerceDisplayString(props["label"]),
  )
}

function Badge(props: Record<string, unknown>): JSX.Element {
  return React.createElement("span", { className: "us-badge" }, coerceDisplayString(props["text"]))
}

function Metric(props: Record<string, unknown>): JSX.Element {
  return React.createElement(
    "div",
    { className: "us-metric" },
    React.createElement("div", { className: "us-metric-label" }, coerceDisplayString(props["label"])),
    React.createElement("div", { className: "us-metric-value" }, coerceDisplayString(props["value"])),
    props["delta"] ? React.createElement("div", { className: "us-metric-delta" }, coerceDisplayString(props["delta"])) : null,
  )
}

function Progress(props: Record<string, unknown>): JSX.Element {
  const value = typeof props["value"] === "number" ? props["value"] : 0
  const max = typeof props["max"] === "number" ? props["max"] : 100
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0
  return React.createElement(
    "div",
    { className: "us-progress" },
    React.createElement("div", { className: "us-progress-label" }, coerceDisplayString(props["label"])),
    React.createElement("div", { className: "us-progress-bar" },
      React.createElement("div", { className: "us-progress-fill", style: { width: `${pct}%` } }),
    ),
    React.createElement("div", { className: "us-progress-pct" }, `${pct}%`),
  )
}

function List(props: Record<string, unknown>): JSX.Element {
  const items = Array.isArray(props["items"]) ? props["items"] : []
  return React.createElement(
    "ul",
    { className: "us-list" },
    items.map((item, i) => React.createElement("li", { key: i }, coerceDisplayString(item))),
  )
}

function Table(props: Record<string, unknown>): JSX.Element {
  const columns = Array.isArray(props["columns"]) ? props["columns"] : []
  const rows = Array.isArray(props["rows"]) ? props["rows"] : []
  return React.createElement(
    "table",
    { className: "us-table" },
    React.createElement("thead", null,
      React.createElement("tr", null, columns.map((c, i) => React.createElement("th", { key: i }, c))),
    ),
    React.createElement("tbody", null,
      rows.map((row, ri) => React.createElement("tr", { key: ri },
        row.map((cell: unknown, ci: number) => React.createElement("td", { key: ci }, coerceDisplayString(cell))),
      )),
    ),
  )
}

function Chart(props: Record<string, unknown>): JSX.Element {
  return React.createElement("div", { className: "us-chart" }, coerceDisplayString(props["title"] ?? "Chart"))
}

function Form(props: Record<string, unknown>): JSX.Element {
  return React.createElement("div", { className: "us-form" }, coerceDisplayString(props["submitLabel"] ?? "Submit"))
}

function Alert(props: Record<string, unknown>): JSX.Element {
  return React.createElement("div", { className: "us-alert" }, coerceDisplayString(props["text"]))
}

function Image(props: Record<string, unknown>): JSX.Element {
  const src = typeof props["src"] === "string" ? props["src"] : ""
  return React.createElement("img", { src, alt: coerceDisplayString(props["alt"]), className: "us-image" })
}

function Divider(): JSX.Element {
  return React.createElement("hr", { className: "us-divider" })
}

function Stack(props: Record<string, unknown>): JSX.Element {
  return React.createElement("div", { className: "us-stack" })
}

function Card(props: Record<string, unknown> & { children?: React.ReactNode }): JSX.Element {
  return React.createElement("div", { className: "us-card" },
    props["title"] ? React.createElement("div", { className: "us-card-title" }, coerceDisplayString(props["title"])) : null,
    props.children,
  )
}

/** Registry of catalog component ID → React component. */
export interface ComponentRegistry extends ReadonlyMap<string, React.ComponentType<Record<string, unknown>>> {}

/** Props for <GenerativeSurface />. */
export interface GenerativeSurfaceProps {
  surface: SurfaceModel | null
  context: ResolveContext
  registry?: ComponentRegistry
  /** Fallback rendered when a node fails validation (fail-closed). */
  onNodeError?: (component: string, diagnostics: { code: string; message: string }[]) => void
}

/** Renders a resolved surface tree as React elements. */
export function GenerativeSurface(props: GenerativeSurfaceProps): React.ReactElement | null {
  const { surface, context, registry = DEFAULT_COMPONENT_REGISTRY, onNodeError } = props
  if (!surface) return null
  const { tree } = resolveSurface(surface, context)
  if (!tree) return null
  return <SurfaceTree node={tree} context={context} registry={registry} onNodeError={onNodeError} />
}

function SurfaceTree(props: {
  node: ResolvedComponent
  context: ResolveContext
  registry: ComponentRegistry
  onNodeError?: (component: string, diagnostics: { code: string; message: string }[]) => void
}): JSX.Element {
  const { node, context, registry, onNodeError } = props
  const Component = registry.get(node.component)
  if (!Component) {
    onNodeError?.(node.component, [{ code: "unknown-component", message: `No React component registered for "${node.component}"` }])
    return React.createElement("span", { className: "us-unknown" }, `[${node.component}]`)
  }
  const childElements = node.children.map((child) => (
    <SurfaceTree key={child.id} node={child} context={context} registry={registry} onNodeError={onNodeError} />
  ))
  return React.createElement(Component, {
    ...node.props,
    children: childElements.length > 0 ? childElements : undefined,
  })
}

/** Props for <StreamingProseSurface />. */
export interface StreamingProseSurfaceProps {
  tokens: ProseToken[]
  registry?: ComponentRegistry
}

/** Renders prose tokens (text + inline component tags) as React elements. */
export function StreamingProseSurface(props: StreamingProseSurfaceProps): JSX.Element {
  const { tokens, registry = DEFAULT_COMPONENT_REGISTRY } = props
  return React.createElement("div", { className: "us-prose-surface" },
    tokens.map((token, i) => {
      if (token.type === "text") {
        return React.createElement("span", { key: `t-${i}`, className: "us-prose-text" }, token.text)
      }
      const Component = registry.get(token.node.name)
      if (!Component) {
        return React.createElement("span", { key: `c-${i}`, className: "us-prose-unknown" }, `{${token.node.name}}`)
      }
      return React.createElement(Component, { key: `c-${i}`, ...token.node.props })
    }),
  )
}

/** Hook to manage a generative surface's lifecycle. */
export function useGenerativeSurface(initialModel: SurfaceModel | null = null) {
  const [model, setModel] = React.useState<SurfaceModel | null>(initialModel)
  const setSurface = React.useCallback((next: SurfaceModel | null) => setModel(next), [])
  const clear = React.useCallback(() => setModel(null), [])
  return { surface: model, setSurface, clear }
}

/** Default export convenience: default registry. */
export { DEFAULT_COMPONENT_REGISTRY as componentRegistry }