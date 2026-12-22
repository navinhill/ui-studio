import { Component, useEffect, useRef, useState, type ReactNode } from "react"

import { CopyIconButton } from "../components/CopyIconButton"
import type { Demo } from "../catalog/types"
import { loadDemoComponent, loadSource } from "./modules"

const ACRONYMS = new Set(["ai", "api", "arr", "cli", "crud", "css", "csv", "dom", "esm", "html", "ide", "json", "kpi", "mrr", "ohlc", "otp", "rtl", "sla", "sql", "svg", "tsx", "ui", "url", "ux", "zod"])

/** Converts a technical demo slug into a natural, human-readable heading. */
export function formatDemoLabel(demoId: string, itemTitle?: string): string {
  const cleaned = demoId
    .replace(/^(?:ex|fx|mp|bg|block|primitive|form|app-shell|shell|chart|evil|tanstack|shadcn)-/, "")
    .replace(/^(?:recharts|echarts)-/, "")
  if (!cleaned || cleaned === "demo") return itemTitle ? `${itemTitle} Overview` : "Overview"

  const words = cleaned.split("-").filter(Boolean)
  const formatted = words
    .map((word) => {
      const lower = word.toLowerCase()
      if (lower === "3d") return "3D"
      if (lower === "2d") return "2D"
      if (ACRONYMS.has(lower)) return lower.toUpperCase()
      if (lower === "echarts") return "ECharts"
      if (lower === "recharts") return "Recharts"
      if (lower === "tanstack") return "TanStack"
      if (lower === "tablecn") return "Table"
      if (lower === "shadcn") return "Chart"
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(" ")

  if (formatted === "Demo") return itemTitle ? `${itemTitle} Overview` : "Overview"
  if (formatted.endsWith(" Demo")) return formatted.slice(0, -5)
  return formatted
}

class DemoBoundary extends Component<{ children: ReactNode; onError: (error: Error) => void }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error) {
    this.props.onError(error)
  }

  render() {
    if (!this.state.error) return this.props.children
    return <pre className="text-destructive text-xs whitespace-pre-wrap">{String(this.state.error.message)}</pre>
  }
}

/**
 * One demo: Preview / Code toggle, lazily mounted near the viewport, and cached
 * module + source loads so revisits are instant. In column grids the block keeps
 * its preview height when Code opens and the code scrolls inside the block.
 */
export function DemoBlock({ demo, inColumns = false, itemTitle }: { demo: Demo; inColumns?: boolean; itemTitle?: string }) {
  const [view, setView] = useState<"preview" | "code">("preview")
  const [Demo, setDemo] = useState<React.ComponentType | null>(null)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [lockedHeight, setLockedHeight] = useState<number | null>(null)
  const [visible, setVisible] = useState(false)
  const sectionRef = useRef<HTMLElement | null>(null)

  // Full-width containers for charts, tables, forms, AI workspaces, motion, backgrounds, blocks, shells, and developer surfaces.
  const wide =
    demo.file.includes("/charts/") ||
    demo.file.startsWith("showcase/forms#") ||
    demo.file.startsWith("showcase/tables#") ||
    demo.file.startsWith("showcase/ai#") ||
    demo.file.startsWith("showcase/motion#") ||
    demo.file.startsWith("showcase/backgrounds#") ||
    demo.file.startsWith("showcase/blocks#") ||
    demo.file.startsWith("showcase/app-shells#") ||
    demo.file.startsWith("showcase/hooks#") ||
    demo.file.startsWith("showcase/effects#") ||
    demo.file.startsWith("primitives/") ||
    demo.id.startsWith("chart") ||
    demo.id.startsWith("evil-") ||
    demo.id.startsWith("tanstack-") ||
    demo.id.startsWith("shadcn-") ||
    demo.id.startsWith("form-") ||
    demo.id.startsWith("data-table") ||
    demo.id.startsWith("typography") ||
    demo.id.startsWith("ex-alerts") ||
    demo.id.startsWith("ex-tabs") ||
    demo.id.startsWith("ex-plus-minus")

  // Viewport-framed demos (Sidebar) use fixed positioning + full-viewport heights; trap them in a bounded preview frame.
  const viewportFrame = demo.id.startsWith("sidebar")

  useEffect(() => {
    const node = sectionRef.current
    if (!node || visible) return
    if (typeof IntersectionObserver === "undefined") { setVisible(true); return }
    const root = node.closest(".studio-workspace-main")
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { setVisible(true); observer.disconnect() }
    }, { root, rootMargin: "640px 0px" })
    observer.observe(node)
    return () => observer.disconnect()
  }, [visible])

  useEffect(() => {
    if (!visible) return
    let alive = true
    setError(null)
    loadDemoComponent(demo.file)
      .then((component) => { if (alive) setDemo(() => component) })
      .catch((reason: unknown) => { if (alive) setError(String((reason as Error)?.message ?? reason)) })
    return () => { alive = false }
  }, [visible, demo.file])

  useEffect(() => {
    if (view !== "code" || code) return
    let alive = true
    setError(null)
    loadSource(demo.file)
      .then((text) => { if (alive) setCode(text) })
      .catch((reason: unknown) => { if (alive) setError(String((reason as Error)?.message ?? reason)) })
    return () => { alive = false }
  }, [view, code, demo.file])

  const changeView = (next: "preview" | "code") => {
    if (next === view) return
    if (next === "code" && inColumns && sectionRef.current) {
      setLockedHeight(Math.round(sectionRef.current.getBoundingClientRect().height))
    } else {
      setLockedHeight(null)
    }
    setView(next)
  }

  const tab = (id: "preview" | "code", label: string) => (
    <button
      type="button"
      aria-pressed={view === id}
      onClick={() => changeView(id)}
      className={"rounded-[var(--ui-radius-control)] px-2.5 py-1 text-xs font-medium transition-colors " + (view === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}
    >
      {label}
    </button>
  )
  const copySource = () => code
    ? Promise.resolve(code)
    : loadSource(demo.file).then((text) => { setCode(text); return text })
  const copyButton = (
    <CopyIconButton label="Copy code" resolveValue={copySource} className="absolute top-2 right-2 z-20" />
  )
  const pendingCode = view === "code" && !code && !error
  const state = pendingCode ? "code" : error ? "error" : view === "code" ? "code" : Demo ? "ready" : "loading"
  const locked = inColumns && view === "code" && lockedHeight != null
  const label = formatDemoLabel(demo.id, itemTitle)

  return (
    <section
      ref={sectionRef}
      className="flex min-w-0 flex-col gap-3"
      style={locked ? { height: lockedHeight } : undefined}
      data-demo={demo.id}
      data-state={visible ? state : "loading"}
      aria-busy={!visible || state === "loading"}
    >
      <div className="flex shrink-0 items-center justify-between gap-3">
        <h3 className="text-muted-foreground truncate text-sm font-medium">{label}</h3>
        <div className="flex shrink-0 gap-1">{tab("preview", "Preview")}{tab("code", "Code")}</div>
      </div>
      {view === "preview" ? (
        visible ? (
          <div
            className={
              "border-border bg-background relative rounded-[var(--ui-radius-panel)] border " +
              (viewportFrame ? "" : wide ? "p-6" : "flex min-h-48 flex-wrap items-center justify-center gap-4 p-6")
            }
            data-preview=""
            data-preview-frame={viewportFrame ? "viewport" : undefined}
          >
            {copyButton}
            {error ? (
              <pre className="text-destructive text-xs whitespace-pre-wrap">{error}</pre>
            ) : Demo ? (
              <DemoBoundary key={demo.file} onError={(reason) => setError(reason.message)}>
                {viewportFrame ? <Demo /> : wide ? <div className="mx-auto w-full"><Demo /></div> : <Demo />}
              </DemoBoundary>
            ) : null}
          </div>
        ) : (
          <div
            className={
              "border-border bg-muted/30 rounded-[var(--ui-radius-panel)] border " +
              (viewportFrame ? "h-[520px]" : wide ? "h-[420px]" : "min-h-48")
            }
            aria-hidden="true"
          />
        )
      ) : pendingCode ? (
        <div className={"bg-muted rounded-[var(--ui-radius-panel)] " + (locked ? "min-h-0 flex-1" : "min-h-48")} aria-hidden="true" />
      ) : (
        <div className={"relative min-h-0 " + (locked ? "flex-1 overflow-hidden" : "")}>
          {copyButton}
          {error ? (
            <pre className="bg-muted text-destructive overflow-auto rounded-[var(--ui-radius-panel)] p-4 pr-12 text-xs leading-relaxed whitespace-pre-wrap"><code>{error}</code></pre>
          ) : (
            <pre className={"bg-muted text-muted-foreground overflow-auto rounded-[var(--ui-radius-panel)] p-4 pr-12 text-xs leading-relaxed " + (locked ? "h-full" : "")}><code>{code}</code></pre>
          )}
        </div>
      )}
    </section>
  )
}
