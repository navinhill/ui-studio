import { Component, useEffect, useRef, useState, type ReactNode } from "react"
import { Popover } from "@base-ui/react/popover"
import { Check, Code2, Copy, Eye, FileText, Layers, LayoutGrid, MoreHorizontal, RotateCcw, Rows3 } from "lucide-react"

import type { Demo } from "../catalog/types"
import { loadDemoComponent, loadSource } from "./modules"

const ACRONYMS = new Set([
  "ai", "api", "arr", "cli", "crud", "css", "csv", "dom", "esm", "html", "ide",
  "json", "kpi", "mrr", "ohlc", "otp", "rtl", "sla", "sql", "svg", "tsx", "ui", "url", "ux", "zod",
])

/** Converts a technical demo slug into a natural, human-readable heading. */
export function formatDemoLabel(demoId: string, itemTitle?: string): string {
  const cleaned = demoId
    .replace(/^(?:ex|fx|mp|bg|block|primitive|form|app-shell|shell|chart|evil|tanstack|shadcn|bui)-/, "")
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

/** Strips redundant item title prefixes for concise section headings. */
export function formatVariantLabel(demoId: string, itemTitle?: string): string {
  const full = formatDemoLabel(demoId, itemTitle)
  if (!itemTitle) return full
  const titleNorm = itemTitle.trim().toLowerCase()
  const fullNorm = full.toLowerCase()
  if (demoId.endsWith("-demo") && (fullNorm === titleNorm || fullNorm === `${titleNorm} overview`)) return "Overview"
  if (fullNorm === titleNorm || fullNorm === `${titleNorm} overview`) return "Overview"
  if (fullNorm.startsWith(`${titleNorm} `)) {
    const rest = full.slice(itemTitle.length).trim()
    return rest || "Overview"
  }
  const firstWord = titleNorm.split(/\s+/)[0]
  if (firstWord && firstWord.length > 2 && fullNorm.startsWith(`${firstWord} `)) {
    const rest = full.slice(firstWord.length).trim()
    return rest || "Overview"
  }
  return full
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

export interface DemoBlockProps {
  demo: Demo
  inColumns?: boolean
  itemTitle?: string
  itemDescription?: string
  /** Hide the heading above the toolbar when rendered as the page's sole hero stage. */
  hideTitle?: boolean
  /** Optional variation switcher controls rendered cleanly inside the stage. */
  variationBar?: ReactNode
  /** Optional toggle between single-stage and show-all mode in the More options menu. */
  allVariationsOpen?: boolean
  onToggleAllVariations?: () => void
}

/**
 * Unified demo showcase block modeled after BoardUI's clean page flow:
 * - Left toolbar: fused Preview | Code button group
 * - Right toolbar: fused Copy | More options button group
 * - Zero floating copy icons cluttering the preview or code stages below
 */
export function DemoBlock({
  demo,
  inColumns = false,
  itemTitle,
  itemDescription,
  hideTitle = false,
  variationBar,
  allVariationsOpen,
  onToggleAllVariations,
}: DemoBlockProps) {
  const [view, setView] = useState<"preview" | "code">("preview")
  const [Demo, setDemo] = useState<React.ComponentType | null>(null)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [lockedHeight, setLockedHeight] = useState<number | null>(null)
  const [visible, setVisible] = useState(false)
  const [copiedMode, setCopiedMode] = useState<"code" | "markdown" | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [resetTick, setResetTick] = useState(0)
  const sectionRef = useRef<HTMLElement | null>(null)
  const copyTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
  }, [])

  // Reset cached code when active demo changes inside a unified stage.
  useEffect(() => {
    setCode("")
    setError(null)
    setDemo(null)
  }, [demo.file])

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
    demo.file.startsWith("showcase/boardui#") ||
    demo.file.startsWith("showcase/typography#") ||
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

  // Viewport-framed demos (legacy upstream sidebar) use fixed positioning + full-viewport heights.
  const viewportFrame = demo.id.startsWith("sidebar") && !demo.file.startsWith("showcase/boardui#")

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

  const resolveSource = () =>
    code ? Promise.resolve(code) : loadSource(demo.file).then((text) => { setCode(text); return text })

  const triggerCopy = (mode: "code" | "markdown") => {
    void resolveSource()
      .then((src) => {
        const payload =
          mode === "markdown"
            ? `# ${itemTitle ?? formatDemoLabel(demo.id, itemTitle)}\n\n${itemDescription ? `${itemDescription}\n\n` : ""}\`\`\`tsx\n${src}\n\`\`\`\n`
            : src
        return navigator.clipboard?.writeText(payload)
      })
      .then(() => {
        setCopiedMode(mode)
        if (copyTimer.current) window.clearTimeout(copyTimer.current)
        copyTimer.current = window.setTimeout(() => setCopiedMode(null), 1500)
      })
      .catch(() => undefined)
  }

  const pendingCode = view === "code" && !code && !error
  const state = pendingCode ? "code" : error ? "error" : view === "code" ? "code" : Demo ? "ready" : "loading"
  const locked = inColumns && view === "code" && lockedHeight != null
  const label = inColumns ? formatVariantLabel(demo.id, itemTitle) : formatDemoLabel(demo.id, itemTitle)

  return (
    <section
      ref={sectionRef}
      className="flex min-w-0 flex-col gap-3"
      style={locked ? { height: lockedHeight } : undefined}
      data-demo={demo.id}
      data-state={visible ? state : "loading"}
      aria-busy={!visible || state === "loading"}
    >
      {!hideTitle ? (
        <h3 className="text-foreground truncate text-sm font-medium">{label}</h3>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="View mode"
            className="border-border bg-background inline-flex shrink-0 items-center divide-x divide-border overflow-hidden rounded-[var(--ui-radius-control)] border shadow-[var(--shadow-xs)]"
          >
            <button
              type="button"
              aria-label="Preview"
              title="Preview"
              aria-pressed={view === "preview"}
              onClick={() => changeView("preview")}
              className={
                "inline-flex size-8 cursor-pointer items-center justify-center transition-colors " +
                (view === "preview"
                  ? "bg-[var(--ui-control-active-bg)] text-foreground"
                  : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
              }
            >
              <Eye className="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Code"
              title="Code"
              aria-pressed={view === "code"}
              onClick={() => changeView("code")}
              className={
                "inline-flex size-8 cursor-pointer items-center justify-center transition-colors " +
                (view === "code"
                  ? "bg-[var(--ui-control-active-bg)] text-foreground"
                  : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
              }
            >
              <Code2 className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Demo actions"
          className="border-border bg-background inline-flex shrink-0 items-center divide-x divide-border overflow-hidden rounded-[var(--ui-radius-control)] border shadow-[var(--shadow-xs)]"
        >
          <button
            type="button"
            aria-label={copiedMode === "markdown" ? "Copied Markdown" : copiedMode === "code" ? "Copied" : "Copy code"}
            title={copiedMode === "markdown" ? "Copied Markdown" : copiedMode === "code" ? "Copied" : "Copy code"}
            onClick={() => triggerCopy("code")}
            className="text-foreground hover:bg-[var(--ui-control-hover-bg)] inline-flex size-8 cursor-pointer items-center justify-center transition-colors"
          >
            {copiedMode ? <Check className="size-3.5 text-primary" aria-hidden="true" /> : <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />}
          </button>

          <Popover.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <Popover.Trigger
              type="button"
              aria-label="More options"
              className="text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground inline-flex size-8 cursor-pointer items-center justify-center transition-colors"
            >
              <MoreHorizontal className="size-3.5" aria-hidden="true" />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner side="bottom" align="end" sideOffset={6} className="isolate z-[80]">
                <Popover.Popup
                  aria-label="More options"
                  className="border-border bg-[var(--popover)] text-popover-foreground w-52 rounded-[var(--ui-radius-panel)] border p-1 shadow-[var(--shadow-md)] outline-none"
                >
                  <button
                    type="button"
                    onClick={() => { triggerCopy("code"); setMenuOpen(false) }}
                    className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium transition-colors"
                  >
                    <Copy className="text-muted-foreground size-3.5" />
                    Copy code
                  </button>
                  <button
                    type="button"
                    onClick={() => { triggerCopy("markdown"); setMenuOpen(false) }}
                    className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium transition-colors"
                  >
                    <FileText className="text-muted-foreground size-3.5" />
                    Copy page Markdown
                  </button>
                  <button
                    type="button"
                    onClick={() => { setResetTick((t) => t + 1); setMenuOpen(false) }}
                    className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium transition-colors"
                  >
                    <RotateCcw className="text-muted-foreground size-3.5" />
                    Reset preview
                  </button>
                  {onToggleAllVariations ? (
                    <button
                      type="button"
                      onClick={() => { onToggleAllVariations(); setMenuOpen(false) }}
                      className="hover:bg-[var(--ui-control-hover-bg)] flex w-full cursor-pointer items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium transition-colors"
                    >
                      <Rows3 className="text-muted-foreground size-3.5" />
                      {allVariationsOpen ? "Focused stage view" : "Show all variations"}
                    </button>
                  ) : null}
                  <div className="bg-border my-1 h-px" />
                  <a
                    href="#/builders/studio"
                    onClick={() => setMenuOpen(false)}
                    className="hover:bg-[var(--ui-control-hover-bg)] flex w-full items-center gap-2 rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-left text-xs font-medium transition-colors"
                  >
                    <LayoutGrid className="text-muted-foreground size-3.5" />
                    Open in Visual Builder
                  </a>
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </div>

      {variationBar}

      {view === "preview" ? (
        visible ? (
          <div
            className={
              "border-border bg-background relative rounded-[var(--ui-radius-panel)] border " +
              (viewportFrame
                ? ""
                : wide
                  ? "p-6 sm:p-8"
                  : inColumns
                    ? "flex min-h-40 flex-wrap items-center justify-center gap-4 p-6"
                    : "flex min-h-52 flex-wrap items-center justify-center gap-4 p-8 sm:p-10")
            }
            data-preview=""
            data-preview-frame={viewportFrame ? "viewport" : undefined}
          >
            {error ? (
              <pre className="text-destructive text-xs whitespace-pre-wrap">{error}</pre>
            ) : Demo ? (
              <DemoBoundary key={`${demo.file}:${resetTick}`} onError={(reason) => setError(reason.message)}>
                {viewportFrame ? <Demo /> : wide ? <div className="mx-auto w-full"><Demo /></div> : <Demo />}
              </DemoBoundary>
            ) : null}
          </div>
        ) : (
          <div
            className={
              "border-border bg-muted/30 rounded-[var(--ui-radius-panel)] border " +
              (viewportFrame ? "h-[520px]" : wide ? "h-[420px]" : "min-h-60")
            }
            aria-hidden="true"
          />
        )
      ) : pendingCode ? (
        <div className={"bg-muted rounded-[var(--ui-radius-panel)] " + (locked ? "min-h-0 flex-1" : "min-h-60")} aria-hidden="true" />
      ) : (
        <div className={"relative min-h-0 " + (locked ? "flex-1 overflow-hidden" : "")}>
          {error ? (
            <pre className="border-border bg-muted text-destructive overflow-auto rounded-[var(--ui-radius-panel)] border p-5 text-xs leading-relaxed whitespace-pre-wrap"><code>{error}</code></pre>
          ) : (
            <pre className={"border-border bg-muted/60 text-foreground/85 overflow-auto rounded-[var(--ui-radius-panel)] border p-5 text-xs leading-relaxed " + (locked ? "h-full" : "max-h-[540px]")}><code>{code}</code></pre>
          )}
        </div>
      )}
    </section>
  )
}
