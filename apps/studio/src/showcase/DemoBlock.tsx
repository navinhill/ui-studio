import { Component, useEffect, useRef, useState, type ReactNode } from "react"

import { CopyIconButton } from "../components/CopyIconButton"
import type { Demo } from "../catalog/types"
import { loadDemoComponent, loadSource } from "./modules"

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
export function DemoBlock({ demo, inColumns = false }: { demo: Demo; inColumns?: boolean }) {
  const [view, setView] = useState<"preview" | "code">("preview")
  const [Demo, setDemo] = useState<React.ComponentType | null>(null)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [lockedHeight, setLockedHeight] = useState<number | null>(null)
  // Demos off screen stay as light placeholders until they come within 2 screens.
  const [visible, setVisible] = useState(false)
  const sectionRef = useRef<HTMLElement | null>(null)
  // Chart, data table, form and typography demos size themselves against their parent; a shrink-wrapped flex row collapses them.
  const wide =
    demo.file.includes("/charts/") ||
    demo.file.startsWith("showcase/forms#") ||
    demo.id.startsWith("chart") ||
    demo.id.startsWith("evil-") ||
    demo.id.startsWith("tanstack-") ||
    demo.id.startsWith("form-") ||
    demo.id.startsWith("data-table") ||
    demo.id.startsWith("typography")
  // Viewport-framed demos (e.g. Sidebar) use fixed positioning + full-viewport heights; trap them in a bounded preview frame.
  const viewportFrame = demo.id.startsWith("sidebar")

  useEffect(() => {
    const node = sectionRef.current
    if (!node || visible) return
    if (typeof IntersectionObserver === "undefined") { setVisible(true); return }
    // Observe against the workspace scroller so the margin reaches below the fold.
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
      className={"rounded-sm px-2 py-1 font-medium text-xs transition-colors " + (view === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}
    >
      {label}
    </button>
  )
  const copySource = () => code
    ? Promise.resolve(code)
    : loadSource(demo.file).then((text) => { setCode(text); return text })
  const copyButton = (
    <CopyIconButton label="Copy code" resolveValue={copySource} className="absolute top-1.5 right-1.5 z-20" />
  )
  const pendingCode = view === "code" && !code && !error
  const state = pendingCode ? "code" : error ? "error" : view === "code" ? "code" : Demo ? "ready" : "loading"
  const locked = inColumns && view === "code" && lockedHeight != null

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
        <h3 className="font-medium text-muted-foreground text-sm">{demo.id}</h3>
        <div className="flex gap-1">{tab("preview", "Preview")}{tab("code", "Code")}</div>
      </div>
      {view === "preview" ? (
        visible ? (
          <div
            className={
              "relative border-border bg-background rounded-md border " +
              (viewportFrame ? "" : wide ? "p-6" : "flex min-h-44 flex-wrap items-center justify-center gap-4 p-6")
            }
            data-preview=""
            data-preview-frame={viewportFrame ? "viewport" : undefined}
          >
            {copyButton}
            {error ? (
              <pre className="text-destructive text-xs whitespace-pre-wrap">{error}</pre>
            ) : Demo ? (
              <DemoBoundary key={demo.file} onError={(reason) => setError(reason.message)}>
                {viewportFrame ? <Demo /> : wide ? <div className="mx-auto w-full max-w-3xl"><Demo /></div> : <Demo />}
              </DemoBoundary>
            ) : null}
          </div>
        ) : (
          <div
            className={
              "border-border bg-muted/30 rounded-md border " +
              (viewportFrame ? "h-[520px]" : wide ? "h-[460px]" : "min-h-44")
            }
            aria-hidden="true"
          />
        )
      ) : pendingCode ? (
        <div className={"bg-muted rounded-md " + (locked ? "min-h-0 flex-1" : "min-h-44")} aria-hidden="true" />
      ) : (
        <div className={"relative min-h-0 " + (locked ? "flex-1 overflow-hidden" : "")}>
          {copyButton}
          {error ? (
            <pre className="bg-muted text-destructive overflow-auto rounded-md p-4 pr-12 text-xs leading-relaxed whitespace-pre-wrap"><code>{error}</code></pre>
          ) : (
            <pre className={"bg-muted text-muted-foreground overflow-auto rounded-md p-4 pr-12 text-xs leading-relaxed " + (locked ? "h-full" : "")}><code>{code}</code></pre>
          )}
        </div>
      )}
    </section>
  )
}
