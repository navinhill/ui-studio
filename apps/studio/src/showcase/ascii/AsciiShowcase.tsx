import { useEffect, useMemo, useRef, useState } from "react"
import { Dialog } from "@base-ui/react/dialog"
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Pause,
  Play,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"

import {
  load,
  names,
  type AsciiColorMode,
  type Category,
  type Piece,
  type PieceName,
  type PieceParam,
} from "@navin_hill/ascii"
import { Ascii } from "@navin_hill/ascii/react"
import { svg as renderPieceSvg } from "@navin_hill/ascii/svg"

import { RangeField, SelectField, SwitchField } from "../../workbench/controls"

interface PieceSummary {
  slug: PieceName
  name: string
  category: Category
  note: string
  cols: number
  rows: number
  colored: boolean
}

let catalogPromise: Promise<PieceSummary[]> | null = null
function loadAsciiCatalog(): Promise<PieceSummary[]> {
  if (!catalogPromise) {
    catalogPromise = Promise.all(
      names.map(async (slug) => {
        const mod = await load[slug]()
        const palette = "palette" in mod.meta && Array.isArray(mod.meta.palette) ? mod.meta.palette : undefined
        return {
          slug,
          name: mod.meta.name,
          category: mod.meta.category,
          note: mod.meta.note,
          cols: mod.meta.cols,
          rows: mod.meta.rows,
          colored: Boolean(palette?.length),
        }
      }),
    )
  }
  return catalogPromise
}

function AsciiPieceCard({
  item,
  colorMode,
  globalPlaying,
  onInspect,
}: {
  item: PieceSummary
  colorMode: AsciiColorMode
  globalPlaying: boolean
  onInspect: (slug: PieceName) => void
}) {
  const cardRef = useRef<HTMLElement | null>(null)
  const [visible, setVisible] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const el = cardRef.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setVisible(entries[0].isIntersecting)
      },
      { rootMargin: "120px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const copySnippet = async () => {
    const snippet = `import { Ascii } from "@navin_hill/ascii/react"\n\n<Ascii piece="${item.slug}"${colorMode === "native" ? "" : ` colorMode="${colorMode}"`} />`
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      // ignore
    }
  }

  return (
    <article
      ref={cardRef}
      data-ascii-card={item.slug}
      className="border-[var(--ui-divider)] bg-[var(--ui-card-section-bg)] flex flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border transition-colors hover:border-primary/40"
    >
      <div className="bg-background/60 flex h-44 w-full items-center justify-center overflow-hidden p-3">
        <Ascii
          piece={item.slug}
          colorMode={colorMode}
          paused={!globalPlaying || !visible}
          className="max-h-full max-w-full overflow-hidden font-mono text-[9px] leading-[1.1]"
        />
      </div>
      <div className="border-[var(--ui-divider)] flex items-center justify-between gap-2 border-t px-3 py-2">
        <div className="min-w-0">
          <div className="truncate text-xs font-medium capitalize text-foreground">{item.name}</div>
          <div className="truncate font-mono text-[10px] text-muted-foreground">{item.category}</div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => void copySnippet()}
            aria-label={`Copy ${item.name}`}
            title="Copy JSX"
            className="studio-icon-button size-7"
          >
            {copied ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onInspect(item.slug)}
            aria-label={`Inspect ${item.name}`}
            title="Inspect & code"
            className="studio-icon-button size-7"
          >
            <SlidersHorizontal className="size-3.5" />
          </button>
          <a
            href={`#/builders/ascii?piece=${encodeURIComponent(item.slug)}`}
            aria-label={`Open ${item.name} in ASCII Studio`}
            title="Open in ASCII Studio"
            className="studio-icon-button size-7"
          >
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>
    </article>
  )
}

function AsciiSectionView({
  categories,
  sectionKey,
}: {
  categories: readonly Category[]
  sectionKey: string
}) {
  const [catalog, setCatalog] = useState<PieceSummary[]>([])
  const [query, setQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [colorMode, setColorMode] = useState<AsciiColorMode>("native")
  const [playing, setPlaying] = useState(true)
  const [inspectSlug, setInspectSlug] = useState<PieceName | null>(null)
  const [inspectPiece, setInspectPiece] = useState<Piece | null>(null)
  const [inspectOpts, setInspectOpts] = useState<Record<string, unknown>>({})
  const [inspectTab, setInspectTab] = useState<"react" | "html" | "svg" | "cli">("react")
  const [copiedCode, setCopiedCode] = useState(false)

  useEffect(() => {
    let live = true
    loadAsciiCatalog().then((items) => {
      if (live) setCatalog(items)
    })
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    if (!inspectSlug) {
      setInspectPiece(null)
      return
    }
    let live = true
    load[inspectSlug]().then((mod) => {
      if (!live) return
      setInspectPiece(mod)
      const opts = "options" in mod.meta && mod.meta.options ? mod.meta.options : {}
      setInspectOpts({ ...opts })
    })
    return () => {
      live = false
    }
  }, [inspectSlug])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return catalog.filter((item) => {
      if (!categories.includes(item.category)) return false
      if (selectedCategory !== "all" && item.category !== selectedCategory) return false
      if (q && !`${item.slug} ${item.name} ${item.note} ${item.category}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [catalog, categories, selectedCategory, query])

  const inspectSnippet = useMemo(() => {
    if (!inspectSlug) return ""
    if (inspectTab === "react") {
      const optStr = Object.keys(inspectOpts).length > 0 ? ` options={${JSON.stringify(inspectOpts)}}` : ""
      const cmStr = colorMode === "native" ? "" : ` colorMode="${colorMode}"`
      return `import { Ascii } from "@navin_hill/ascii/react"\n\n<Ascii piece="${inspectSlug}"${optStr}${cmStr} />`
    }
    if (inspectTab === "html") {
      return `<script type="module" src="https://unpkg.com/@navin_hill/ascii/dist/ascii.js"></script>\n<ascii-art name="${inspectSlug}"></ascii-art>`
    }
    if (inspectTab === "cli") {
      return `npx @navin_hill/ascii play ${inspectSlug}`
    }
    if (inspectPiece) {
      try {
        return renderPieceSvg(inspectPiece, { options: inspectOpts })
      } catch {
        return "<!-- SVG unavailable -->"
      }
    }
    return ""
  }, [inspectSlug, inspectTab, inspectOpts, colorMode, inspectPiece])

  return (
    <div className="flex flex-col gap-5" data-ascii-section={sectionKey}>
      {/* Compact filter & color-mode toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="border-border/60 bg-muted/65 flex h-9 w-full max-w-xs items-center gap-2 rounded-[var(--ui-radius-control)] border px-2.5">
            <Search className="text-muted-foreground size-3.5 shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${filtered.length} pieces...`}
              aria-label="Search ASCII pieces"
              className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-xs outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
                <X className="size-3 text-muted-foreground" />
              </button>
            ) : null}
          </div>

          {categories.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={
                  "rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs capitalize transition-colors cursor-pointer " +
                  (selectedCategory === "all"
                    ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                    : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)]")
                }
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={
                    "rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs capitalize transition-colors cursor-pointer " +
                    (selectedCategory === cat
                      ? "bg-[var(--ui-control-active-bg)] text-primary font-medium"
                      : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)]")
                  }
                >
                  {cat}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="ASCII color mode"
            className="bg-muted/70 flex items-center gap-0.5 rounded-[var(--ui-radius-control)] p-0.5"
          >
            {(
              [
                { id: "native", label: "Native" },
                { id: "theme-ink", label: "Ink" },
                { id: "theme-palette", label: "Theme" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={colorMode === opt.id}
                onClick={() => setColorMode(opt.id)}
                className={
                  "rounded-[calc(var(--ui-radius-control)-2px)] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer " +
                  (colorMode === opt.id ? "bg-background text-primary shadow-xs" : "text-muted-foreground hover:text-foreground")
                }
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause all" : "Play all"}
            aria-pressed={playing}
            title={playing ? "Pause all" : "Play all"}
            className="studio-icon-button"
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Piece Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <AsciiPieceCard
            key={item.slug}
            item={item}
            colorMode={colorMode}
            globalPlaying={playing}
            onInspect={setInspectSlug}
          />
        ))}
      </div>

      {/* Inspect / Parameter / Code Dialog */}
      <Dialog.Root open={Boolean(inspectSlug)} onOpenChange={(open) => { if (!open) setInspectSlug(null) }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs" />
          <Dialog.Popup className="border-border bg-popover text-popover-foreground fixed top-1/2 left-1/2 z-50 flex max-h-[85vh] w-[min(780px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[var(--ui-radius-shell)] border shadow-[var(--shadow-lg)]">
            <div className="border-border flex items-center justify-between border-b px-4 py-3">
              <div className="flex items-center gap-2">
                <Dialog.Title className="text-sm font-semibold capitalize">
                  {inspectPiece?.meta.name ?? inspectSlug}
                </Dialog.Title>
                {inspectPiece ? (
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {inspectPiece.meta.cols}×{inspectPiece.meta.rows}
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-1">
                {inspectSlug ? (
                  <a
                    href={`#/builders/ascii?piece=${encodeURIComponent(inspectSlug)}`}
                    aria-label="Open in ASCII Studio"
                    title="Open in ASCII Studio"
                    onClick={() => setInspectSlug(null)}
                    className="studio-icon-button size-7"
                  >
                    <ExternalLink className="size-3.5" />
                  </a>
                ) : null}
                <Dialog.Close aria-label="Close" className="studio-icon-button size-7">
                  <X className="size-4" />
                </Dialog.Close>
              </div>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 md:grid-cols-[1fr_240px]">
              <div className="flex flex-col gap-3">
                <div className="border-border bg-background/70 flex min-h-56 items-center justify-center overflow-hidden rounded-[var(--ui-radius-panel)] border p-4">
                  {inspectPiece ? (
                    <Ascii
                      piece={inspectPiece}
                      options={inspectOpts}
                      colorMode={colorMode}
                      paused={!playing}
                      className="max-h-72 max-w-full overflow-hidden font-mono text-[10px] leading-[1.12]"
                    />
                  ) : null}
                </div>

                <div className="border-border bg-muted/40 flex flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border">
                  <div className="border-border flex items-center justify-between border-b px-2.5 py-1.5">
                    <div className="flex items-center gap-1">
                      {(["react", "html", "svg", "cli"] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setInspectTab(t)}
                          className={
                            "rounded-[var(--ui-radius-control)] px-2 py-0.5 font-mono text-[10px] uppercase cursor-pointer " +
                            (inspectTab === t ? "bg-[var(--ui-control-active-bg)] text-primary font-medium" : "text-muted-foreground")
                          }
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      aria-label="Copy snippet"
                      title="Copy"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(inspectSnippet)
                          setCopiedCode(true)
                          window.setTimeout(() => setCopiedCode(false), 1200)
                        } catch {
                          // ignore
                        }
                      }}
                      className="studio-icon-button size-6"
                    >
                      {copiedCode ? <Check className="size-3 text-primary" /> : <Code2 className="size-3" />}
                    </button>
                  </div>
                  <pre className="max-h-36 overflow-auto p-3 font-mono text-[11px] leading-relaxed">
                    {inspectSnippet}
                  </pre>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {inspectPiece?.meta.params && Object.keys(inspectPiece.meta.params).length > 0 ? (
                  Object.entries(inspectPiece.meta.params).map(([key, spec]: [string, PieceParam]) => {
                    const val = inspectOpts[key] ?? inspectPiece.meta.options?.[key]
                    const label = spec.label ?? key
                    if (spec.type === "boolean") {
                      return (
                        <SwitchField
                          key={key}
                          label={label}
                          checked={Boolean(val)}
                          onChange={(next) => setInspectOpts((cur) => ({ ...cur, [key]: next }))}
                        />
                      )
                    }
                    if (spec.type === "select") {
                      return (
                        <SelectField
                          key={key}
                          label={label}
                          value={String(val ?? spec.options[0]?.value ?? "")}
                          options={spec.options}
                          onValueChange={(next) => setInspectOpts((cur) => ({ ...cur, [key]: next }))}
                        />
                      )
                    }
                    if (spec.type === "color") {
                      return (
                        <label key={key} className="flex items-center justify-between gap-2 text-xs">
                          <span className="workbench-label">{label}</span>
                          <input
                            type="color"
                            value={String(val ?? "#2e6d6e")}
                            onChange={(e) => setInspectOpts((cur) => ({ ...cur, [key]: e.target.value }))}
                            className="h-7 w-10 cursor-pointer rounded-[var(--ui-radius-control)] border border-border bg-transparent p-0.5"
                          />
                        </label>
                      )
                    }
                    return (
                      <RangeField
                        key={key}
                        label={label}
                        value={Number(val ?? spec.min ?? 0)}
                        min={spec.min ?? 0}
                        max={spec.max ?? 100}
                        step={spec.step ?? 1}
                        formatValue={(v) => `${Number(v.toFixed(2))}${spec.unit ?? ""}`}
                        onChange={(next) => setInspectOpts((cur) => ({ ...cur, [key]: next }))}
                      />
                    )
                  })
                ) : (
                  <div className="text-muted-foreground font-mono text-xs">
                    {inspectPiece?.meta.note}
                  </div>
                )}
              </div>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}

export function AsciiScenesShowcase() {
  return <AsciiSectionView sectionKey="scenes" categories={["scenes"]} />
}

export function AsciiComponentsShowcase() {
  return <AsciiSectionView sectionKey="components" categories={["ui", "type"]} />
}

export function AsciiChartsShowcase() {
  return <AsciiSectionView sectionKey="charts" categories={["data"]} />
}

export function AsciiLogosShowcase() {
  return <AsciiSectionView sectionKey="logos" categories={["logos", "companies", "distros"]} />
}

export function AsciiGenerativeShowcase() {
  return (
    <AsciiSectionView
      sectionKey="generative"
      categories={["shapes", "space", "physics", "nature", "creatures", "objects", "generative", "effects"]}
    />
  )
}
