import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import { Check, Search, X } from "lucide-react"

import type { CatalogItem } from "../../catalog/types"
import { PopoverSelect } from "../../components/PopoverSelect"
import {
  applyStrokeOverride,
  buildJsxMarkup,
  buildSvgMarkup,
  getCachedLibrary,
  ICON_LIBRARIES,
  ICON_LIBRARY_MAP,
  INDUSTRY_FILTERS,
  loadIconLibrary,
  type IconLibraryMeta,
  type ParsedIconEntry,
} from "./icon-registry"

const COLOR_SWATCHES = [
  { id: "accent", label: "Accent", value: "var(--primary)" },
  { id: "ink", label: "Ink", value: "var(--foreground)" },
  { id: "muted", label: "Muted Ink", value: "var(--muted-foreground)" },
  { id: "rose", label: "Chart 1", value: "var(--chart-1)" },
  { id: "sage", label: "Chart 2", value: "var(--chart-2)" },
  { id: "gold", label: "Chart 3", value: "var(--chart-3)" },
  { id: "plum", label: "Chart 4", value: "var(--chart-4)" },
  { id: "ocean", label: "Chart 5", value: "var(--chart-5)" },
] as const
type ColorId = (typeof COLOR_SWATCHES)[number]["id"]

const SIZES = [
  { value: 20, label: "S" },
  { value: 28, label: "M" },
  { value: 40, label: "L" },
] as const

const STROKE_OPTIONS = [1, 1.25, 1.5, 1.75, 2] as const
const COPY_FORMATS = [
  { value: "svg", label: "SVG" },
  { value: "jsx", label: "JSX" },
  { value: "name", label: "Name" },
] as const
type CopyFormat = (typeof COPY_FORMATS)[number]["value"]

const PAGE_BATCH = 120

const IconTile = memo(function IconTile({
  icon,
  size,
  strokeWidth,
  copied,
  showLibrary,
  onCopy,
}: {
  icon: ParsedIconEntry
  size: number
  strokeWidth?: number
  copied: boolean
  showLibrary: boolean
  onCopy: (icon: ParsedIconEntry) => void
}) {
  const body = strokeWidth ? applyStrokeOverride(icon.body, strokeWidth) : icon.body
  return (
    <button
      type="button"
      onClick={() => onCopy(icon)}
      title={`Copy ${icon.label}`}
      aria-label={`Copy ${icon.label}`}
      className={
        "group relative flex min-w-0 flex-col items-center gap-2 rounded-[var(--ui-radius-panel)] border p-3 text-center transition-colors " +
        (copied
          ? "border-primary bg-[var(--ui-control-active-bg)]"
          : "border-border bg-card hover:border-primary/50 hover:bg-[var(--ui-control-hover-bg)]")
      }
    >
      {copied ? (
        <span className="bg-primary text-primary-foreground absolute top-1.5 right-1.5 inline-flex size-4 items-center justify-center rounded-full">
          <Check className="size-2.5" />
        </span>
      ) : null}
      <span className="grid h-11 w-11 place-items-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${icon.width} ${icon.height}`}
          fill="none"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: body }}
        />
      </span>
      <span className="text-muted-foreground w-full truncate text-[11px] leading-4">
        {icon.label}
      </span>
      {showLibrary ? (
        <span className="text-muted-foreground/65 w-full truncate font-mono text-[9px]">
          {ICON_LIBRARY_MAP.get(icon.libraryId)?.title ?? icon.libraryId}
        </span>
      ) : null}
    </button>
  )
})

function SingleLibraryBrowser({ meta }: { meta: IconLibraryMeta }) {
  const [icons, setIcons] = useState<ParsedIconEntry[]>(() => getCachedLibrary(meta.id) ?? [])
  const [loading, setLoading] = useState(() => !getCachedLibrary(meta.id))
  const [query, setQuery] = useState("")
  const deferredQuery = useDeferredValue(query)
  const [colorId, setColorId] = useState<ColorId>("accent")
  const [size, setSize] = useState<number>(28)
  const [variant, setVariant] = useState<string>(meta.defaultVariant ?? "all")
  const [stroke, setStroke] = useState<number>(meta.defaultStroke ?? 1.5)
  const [copyFormat, setCopyFormat] = useState<CopyFormat>("svg")
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setVariant(meta.defaultVariant ?? "all")
    setStroke(meta.defaultStroke ?? 1.5)
    setQuery("")
    setVisibleCount(PAGE_BATCH)
    const cached = getCachedLibrary(meta.id)
    if (cached) {
      setIcons(cached)
      setLoading(false)
      return
    }
    let alive = true
    setLoading(true)
    loadIconLibrary(meta.id)
      .then((loaded) => {
        if (alive) {
          setIcons(loaded)
          setLoading(false)
        }
      })
      .catch(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [meta.id, meta.defaultVariant, meta.defaultStroke])

  const filtered = useMemo(() => {
    const terms = deferredQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return icons.filter((entry) => {
      if (meta.variants && variant !== "all" && entry.variant !== variant) return false
      if (terms.length && !terms.every((t) => entry.searchText.includes(t))) return false
      return true
    })
  }, [icons, meta.variants, variant, deferredQuery])

  useEffect(() => {
    setVisibleCount(PAGE_BATCH)
  }, [deferredQuery, variant, meta.id])

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || visibleCount >= filtered.length) return
    if (typeof IntersectionObserver === "undefined") return
    const root = node.closest(".studio-workspace-main")
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((c) => Math.min(filtered.length, c + PAGE_BATCH))
        }
      },
      { root, rootMargin: "480px 0px" },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [visibleCount, filtered.length])

  const swatch = COLOR_SWATCHES.find((entry) => entry.id === colorId) ?? COLOR_SWATCHES[0]
  const activeStroke = meta.supportsStroke && variant !== "filled" && variant !== "solid" ? stroke : undefined
  const displayed = filtered.slice(0, visibleCount)

  const handleCopy = (icon: ParsedIconEntry) => {
    const payload =
      copyFormat === "jsx"
        ? buildJsxMarkup(icon, size, activeStroke)
        : copyFormat === "name"
          ? `${icon.prefix}:${icon.name}`
          : buildSvgMarkup(icon, size, activeStroke)
    void navigator.clipboard?.writeText(payload).catch(() => undefined)
    const key = `${icon.libraryId}:${icon.name}`
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1400)
  }

  return (
    <section className="flex flex-col gap-5" data-demo={"icons-" + meta.id} data-state={loading ? "loading" : "ready"}>
      <div className="flex flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-bg)] p-4" data-preview="">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.currentTarget.value)}
              placeholder={`Search ${meta.title} icons...`}
              aria-label={`Search ${meta.title} icons`}
              className="border-border bg-background text-foreground placeholder:text-muted-foreground h-9 w-full rounded-[var(--ui-radius-control)] border pr-8 pl-9 text-sm outline-none focus-visible:border-primary"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 p-1"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
            {!meta.multicolor ? (
              <div className="grid gap-2">
                <span className="workbench-label">Color</span>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Icon color">
                  {COLOR_SWATCHES.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      title={entry.label}
                      aria-label={entry.label + " icons"}
                      aria-pressed={colorId === entry.id}
                      onClick={() => setColorId(entry.id)}
                      className={
                        "size-7 rounded-full border-2 transition-transform " +
                        (colorId === entry.id ? "scale-110 border-foreground" : "border-border hover:scale-105")
                      }
                      style={{ background: entry.value }}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            <PopoverSelect
              label="Size"
              ariaLabel="Icon size"
              value={String(size)}
              options={SIZES.map((entry) => ({ value: String(entry.value), label: `${entry.label} · ${entry.value}` }))}
              onChange={(next) => setSize(Number(next))}
            />

            {meta.variants ? (
              <PopoverSelect
                label={meta.id === "phosphor" ? "Weight" : "Style"}
                ariaLabel={meta.id === "phosphor" ? "Icon weight" : "Icon style"}
                value={variant}
                options={meta.variants.map((v) => ({ value: v.id, label: v.label }))}
                onChange={(next) => setVariant(next)}
              />
            ) : null}

            {meta.supportsStroke ? (
              <PopoverSelect
                label="Stroke"
                ariaLabel="Icon stroke"
                value={String(stroke)}
                options={STROKE_OPTIONS.map((v) => ({ value: String(v), label: String(v) }))}
                onChange={(next) => setStroke(Number(next))}
              />
            ) : null}

            <PopoverSelect
              label="Copy"
              ariaLabel="Copy format"
              value={copyFormat}
              options={COPY_FORMATS.map((f) => ({ value: f.value, label: f.label }))}
              onChange={(next) => setCopyFormat(next as CopyFormat)}
            />
          </div>
        </div>

        <div className="text-muted-foreground flex items-center justify-between border-t border-border/60 pt-3 text-xs">
          <span>
            {loading
              ? `Loading ${meta.title} collection...`
              : `${filtered.length.toLocaleString()} ${filtered.length === 1 ? "icon" : "icons"} · ${meta.license} License`}
          </span>
          <span>Click any icon to copy {copyFormat.toUpperCase()}</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {Array.from({ length: 24 }).map((_, idx) => (
              <div key={idx} className="bg-muted/40 h-24 animate-pulse rounded-[var(--ui-radius-panel)]" />
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="text-muted-foreground py-12 text-center text-sm">
            No icons matched "{query}". Try a broader term.
          </div>
        ) : (
          <>
            <div
              className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8"
              style={meta.multicolor ? undefined : { color: swatch.value }}
            >
              {displayed.map((icon) => (
                <IconTile
                  key={icon.name}
                  icon={icon}
                  size={size}
                  strokeWidth={activeStroke}
                  copied={copiedKey === `${icon.libraryId}:${icon.name}`}
                  showLibrary={false}
                  onCopy={handleCopy}
                />
              ))}
            </div>
            {visibleCount < filtered.length ? (
              <div ref={sentinelRef} className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => Math.min(filtered.length, c + PAGE_BATCH))}
                  className="border-border bg-card hover:bg-[var(--ui-control-hover-bg)] rounded-[var(--ui-radius-control)] border px-4 py-1.5 text-xs font-medium"
                >
                  Load more · {(filtered.length - visibleCount).toLocaleString()} remaining
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  )
}

function AllIconsSearchBrowser() {
  const [query, setQuery] = useState("")
  const deferredQuery = useDeferredValue(query)
  const [industryId, setIndustryId] = useState<string>("medical")
  const [colorId, setColorId] = useState<ColorId>("accent")
  const [size, setSize] = useState<number>(28)
  const [copyFormat, setCopyFormat] = useState<CopyFormat>("svg")
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [loadedMap, setLoadedMap] = useState<Record<string, ParsedIconEntry[]>>(() => {
    const initial: Record<string, ParsedIconEntry[]> = {}
    for (const lib of ICON_LIBRARIES) {
      const cached = getCachedLibrary(lib.id)
      if (cached) initial[lib.id] = cached
    }
    return initial
  })
  const [loading, setLoading] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  const activeIndustry = useMemo(
    () => INDUSTRY_FILTERS.find((f) => f.id === industryId) ?? null,
    [industryId],
  )

  // Load only the libraries needed for the active industry filter, or all libraries when searching globally.
  const targetLibraryIds = useMemo(() => {
    if (deferredQuery.trim().length > 0) return ICON_LIBRARIES.map((l) => l.id)
    if (activeIndustry) return activeIndustry.libraries
    return ["lucide", "healthicons", "temaki", "maki", "fluent-color"]
  }, [deferredQuery, activeIndustry])

  useEffect(() => {
    const missing = targetLibraryIds.filter((id) => !loadedMap[id])
    if (!missing.length) return
    let alive = true
    setLoading(true)
    Promise.all(missing.map((id) => loadIconLibrary(id).then((entries) => [id, entries] as const)))
      .then((results) => {
        if (!alive) return
        setLoadedMap((prev) => {
          const next = { ...prev }
          for (const [id, entries] of results) next[id] = entries
          return next
        })
        setLoading(false)
      })
      .catch(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [targetLibraryIds, loadedMap])

  const filtered = useMemo(() => {
    const terms = deferredQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const results: ParsedIconEntry[] = []
    for (const libId of targetLibraryIds) {
      const entries = loadedMap[libId]
      if (!entries) continue
      const meta = ICON_LIBRARY_MAP.get(libId)
      const preferredVariant = meta?.defaultVariant
      for (const entry of entries) {
        if (preferredVariant && preferredVariant !== "all" && entry.variant !== preferredVariant) continue
        if (terms.length > 0) {
          if (terms.every((t) => entry.searchText.includes(t))) results.push(entry)
        } else if (activeIndustry) {
          if (libId === activeIndustry.libraries[0] || activeIndustry.keywords.some((kw) => entry.searchText.includes(kw))) {
            results.push(entry)
          }
        } else {
          results.push(entry)
        }
        if (results.length >= 600) break
      }
      if (results.length >= 600) break
    }
    return results
  }, [targetLibraryIds, loadedMap, deferredQuery, activeIndustry])

  useEffect(() => {
    setVisibleCount(PAGE_BATCH)
  }, [deferredQuery, industryId])

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || visibleCount >= filtered.length) return
    if (typeof IntersectionObserver === "undefined") return
    const root = node.closest(".studio-workspace-main")
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((c) => Math.min(filtered.length, c + PAGE_BATCH))
        }
      },
      { root, rootMargin: "480px 0px" },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [visibleCount, filtered.length])

  const swatch = COLOR_SWATCHES.find((entry) => entry.id === colorId) ?? COLOR_SWATCHES[0]
  const displayed = filtered.slice(0, visibleCount)

  const handleCopy = (icon: ParsedIconEntry) => {
    const payload =
      copyFormat === "jsx"
        ? buildJsxMarkup(icon, size)
        : copyFormat === "name"
          ? `${icon.prefix}:${icon.name}`
          : buildSvgMarkup(icon, size)
    void navigator.clipboard?.writeText(payload).catch(() => undefined)
    const key = `${icon.libraryId}:${icon.name}`
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1400)
  }

  return (
    <section className="flex flex-col gap-5" data-demo="icons-all-icons" data-state={loading ? "loading" : "ready"}>
      <div className="flex flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-[var(--ui-card-section-bg)] p-4" data-preview="">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="relative min-w-[240px] flex-1 max-w-md">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.currentTarget.value)}
              placeholder="Search across all 13 icon libraries..."
              aria-label="Search all icon libraries"
              className="border-border bg-background text-foreground placeholder:text-muted-foreground h-9 w-full rounded-[var(--ui-radius-control)] border pr-8 pl-9 text-sm outline-none focus-visible:border-primary"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 p-1"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
            <div className="grid gap-2">
              <span className="workbench-label">Color</span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Icon color">
                {COLOR_SWATCHES.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    title={entry.label}
                    aria-label={entry.label + " icons"}
                    aria-pressed={colorId === entry.id}
                    onClick={() => setColorId(entry.id)}
                    className={
                      "size-7 rounded-full border-2 transition-transform " +
                      (colorId === entry.id ? "scale-110 border-foreground" : "border-border hover:scale-105")
                    }
                    style={{ background: entry.value }}
                  />
                ))}
              </div>
            </div>
            <PopoverSelect
              label="Size"
              ariaLabel="Icon size"
              value={String(size)}
              options={SIZES.map((entry) => ({ value: String(entry.value), label: `${entry.label} · ${entry.value}` }))}
              onChange={(next) => setSize(Number(next))}
            />
            <PopoverSelect
              label="Copy"
              ariaLabel="Copy format"
              value={copyFormat}
              options={COPY_FORMATS.map((f) => ({ value: f.value, label: f.label }))}
              onChange={(next) => setCopyFormat(next as CopyFormat)}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Industry collections">
          {INDUSTRY_FILTERS.map((ind) => {
            const active = !query.trim() && industryId === ind.id
            return (
              <button
                key={ind.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setQuery("")
                  setIndustryId(ind.id)
                }}
                className={
                  "rounded-[var(--ui-radius-pill)] border px-3 py-1 text-xs font-medium transition-colors " +
                  (active
                    ? "border-primary bg-[var(--ui-control-active-bg)] text-primary"
                    : "border-border bg-card text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                }
              >
                {ind.label}
              </button>
            )
          })}
        </div>

        <div className="text-muted-foreground flex items-center justify-between border-t border-border/60 pt-3 text-xs">
          <span>
            {loading
              ? "Loading icon libraries..."
              : `${filtered.length.toLocaleString()} matching icons across ${targetLibraryIds.length} ${targetLibraryIds.length === 1 ? "library" : "libraries"}`}
          </span>
          <span>Click any icon to copy {copyFormat.toUpperCase()}</span>
        </div>

        {loading && displayed.length === 0 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {Array.from({ length: 24 }).map((_, idx) => (
              <div key={idx} className="bg-muted/40 h-24 animate-pulse rounded-[var(--ui-radius-panel)]" />
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="text-muted-foreground py-12 text-center text-sm">
            No icons matched "{query}". Try another keyword.
          </div>
        ) : (
          <>
            <div
              className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8"
              style={{ color: swatch.value }}
            >
              {displayed.map((icon) => (
                <IconTile
                  key={`${icon.libraryId}:${icon.name}`}
                  icon={icon}
                  size={size}
                  copied={copiedKey === `${icon.libraryId}:${icon.name}`}
                  showLibrary
                  onCopy={handleCopy}
                />
              ))}
            </div>
            {visibleCount < filtered.length ? (
              <div ref={sentinelRef} className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => Math.min(filtered.length, c + PAGE_BATCH))}
                  className="border-border bg-card hover:bg-[var(--ui-control-hover-bg)] rounded-[var(--ui-radius-control)] border px-4 py-1.5 text-xs font-medium"
                >
                  Load more · {(filtered.length - visibleCount).toLocaleString()} remaining
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  )
}

export function IconPage({ item, breadcrumb }: { item: CatalogItem; breadcrumb?: string[] }) {
  const meta = ICON_LIBRARY_MAP.get(item.name)
  return (
    <article className="studio-content mx-auto flex flex-col gap-8 px-8 py-10">
      <header className="flex flex-col gap-2">
        {breadcrumb?.length ? (
          <p className="workbench-label text-muted-foreground">{breadcrumb.join(" · ")}</p>
        ) : null}
        <h1 className="studio-page-title font-heading font-semibold">{item.title}</h1>
        {item.description ? (
          <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">{item.description}</p>
        ) : null}
      </header>
      {meta ? <SingleLibraryBrowser meta={meta} /> : <AllIconsSearchBrowser />}
    </article>
  )
}
