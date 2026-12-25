import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import { Check, Copy, Search, X } from "lucide-react"

import {
  ensureFontLoaded,
  FONT_OPTIONS,
  type FontCategory,
  type FontOption,
  type FontRole,
} from "@navin_hill/ui-studio-theme"

import { OptionGroup } from "../boardui/OptionGroup"

/* ============================================================================
 * 1. COMPOSITE 13-STEP × 4-WEIGHT TYPE SCALE SPECIMEN
 * ========================================================================== */

type TypeWeightKey = "regular" | "medium" | "semibold" | "bold"

interface TypeStepSpec {
  id: string
  name: string
  metrics: string
  usage: string
  role: "display" | "body"
  sizePx: number
  linePx: number
  tracking?: string
}

const TYPE_STEPS: TypeStepSpec[] = [
  { id: "large-title", name: "Large Title", metrics: "64px / 80px", usage: "Hero numerals and marketing-scale headings.", role: "display", sizePx: 64, linePx: 80, tracking: "-0.02em" },
  { id: "display-1", name: "Display 1", metrics: "56px / 72px", usage: "Full-page hero headings.", role: "display", sizePx: 56, linePx: 72, tracking: "-0.02em" },
  { id: "display-2", name: "Display 2", metrics: "48px / 64px", usage: "Large section heroes.", role: "display", sizePx: 48, linePx: 64, tracking: "-0.015em" },
  { id: "display-3", name: "Display 3", metrics: "40px / 54px", usage: "Prominent stats and page heroes.", role: "display", sizePx: 40, linePx: 54, tracking: "-0.015em" },
  { id: "display-4", name: "Display 4", metrics: "32px / 44px", usage: "Page titles; the largest style used inside the app shell.", role: "display", sizePx: 32, linePx: 44, tracking: "-0.01em" },
  { id: "title-1", name: "Title 1", metrics: "24px / 34px", usage: "Card headline figures and summary totals.", role: "display", sizePx: 24, linePx: 34, tracking: "-0.01em" },
  { id: "title-2", name: "Title 2", metrics: "20px / 26px", usage: "Section headings inside pages and panels.", role: "display", sizePx: 20, linePx: 26, tracking: "-0.005em" },
  { id: "title-3", name: "Title 3", metrics: "18px / 24px", usage: "Sub-section headings and calendar month titles.", role: "display", sizePx: 18, linePx: 24 },
  { id: "headline", name: "Headline", metrics: "16px / 22px", usage: "Emphasized body copy and lead paragraphs.", role: "body", sizePx: 16, linePx: 22 },
  { id: "body", name: "Body", metrics: "14px / 20px", usage: "Default UI text for labels, table cells, and navigation items.", role: "body", sizePx: 14, linePx: 20 },
  { id: "body-2", name: "Body 2", metrics: "13px / 18px", usage: "Dense contexts such as compact tables and secondary descriptions.", role: "body", sizePx: 13, linePx: 18 },
  { id: "caption-1", name: "Caption 1", metrics: "12px / 16px · tracking 0.15px", usage: "Axis labels, unit suffixes, and timestamps.", role: "body", sizePx: 12, linePx: 16, tracking: "0.009375rem" },
  { id: "caption-2", name: "Caption 2", metrics: "11px / 15px · tracking 0.2px", usage: "Smallest legible annotations for badges and fine print.", role: "body", sizePx: 11, linePx: 15, tracking: "0.0125rem" },
]

const WEIGHT_NUMS: Record<TypeWeightKey, number> = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
}

export function TypographyScaleDemo() {
  const [weight, setWeight] = useState<TypeWeightKey>("medium")
  const [sample, setSample] = useState("The five boxing wizards jump quickly.")
  const [copiedClass, setCopiedClass] = useState<string | null>(null)

  const copyToken = (className: string) => {
    void navigator.clipboard?.writeText(className)
    setCopiedClass(className)
    window.setTimeout(() => setCopiedClass((cur) => (cur === className ? null : cur)), 1400)
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <OptionGroup
          label="Weight"
          size="xs"
          value={weight}
          onChange={setWeight}
          options={[
            { value: "regular", label: "Regular · 400" },
            { value: "medium", label: "Medium · 500" },
            { value: "semibold", label: "Semibold · 600" },
            { value: "bold", label: "Bold · 700" },
          ]}
        />
        <input
          type="text"
          aria-label="Preview text"
          value={sample}
          onChange={(e) => setSample(e.target.value)}
          placeholder="Type custom specimen..."
          className="border-border bg-muted/60 focus:bg-background focus:ring-primary/50 h-8 w-full max-w-xs rounded-[var(--ui-radius-control)] border px-3 text-xs outline-none focus:ring-2"
        />
      </div>

      <div className="border-border bg-card divide-border divide-y overflow-hidden rounded-[var(--ui-radius-panel)] border shadow-[var(--shadow-xs)]">
        {TYPE_STEPS.map((step) => {
          const token = `text-${step.id}-${weight}`
          const copied = copiedClass === token
          return (
            <div key={step.id} className="flex flex-col gap-2.5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-foreground text-xs font-semibold">{step.name}</span>
                  <span className="text-muted-foreground font-mono text-[11px]">{step.metrics}</span>
                  <span className="text-muted-foreground hidden text-xs md:inline">{step.usage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToken(token)}
                  className="border-border bg-muted/60 hover:bg-[var(--ui-control-hover-bg)] text-foreground inline-flex h-6.5 cursor-pointer items-center gap-1.5 rounded-[var(--ui-radius-control)] border px-2 font-mono text-[11px] transition-colors"
                >
                  {copied ? <Check className="text-primary size-3" /> : <Copy className="text-muted-foreground size-3" />}
                  <span>{copied ? "Copied" : token}</span>
                </button>
              </div>
              <p
                className="text-foreground overflow-hidden text-ellipsis whitespace-nowrap"
                style={{
                  fontFamily: step.role === "display" ? "var(--font-display)" : "var(--font-sans)",
                  fontSize: `calc(${step.sizePx}px * var(--ui-type-size-scale, 1) * var(--font-${step.role === "display" ? "display" : "ui"}-scale, 1))`,
                  lineHeight: `calc(${step.linePx}px * var(--ui-type-size-scale, 1) * var(--font-${step.role === "display" ? "display" : "ui"}-scale, 1))`,
                  letterSpacing: step.tracking ?? (step.role === "display" ? "var(--font-display-tracking)" : "var(--font-ui-tracking)"),
                  fontWeight: `clamp(100, calc(${WEIGHT_NUMS[weight]} + var(--ui-type-weight-offset, 0)), 900)`,
                }}
              >
                {sample || "The five boxing wizards jump quickly."}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ============================================================================
 * 2. SELF-HOSTED ON-DEMAND FONT LIBRARY BROWSER (ALL 250+ FONTS)
 * ========================================================================== */

const LIBRARY_CATEGORIES: { id: "all" | FontCategory; label: string }[] = [
  { id: "all", label: "All Fonts" },
  { id: "sans", label: "Sans Serif" },
  { id: "serif", label: "Serif" },
  { id: "display", label: "Display" },
  { id: "mono", label: "Monospace" },
  { id: "script", label: "Script" },
]

const ROLE_BUTTONS: { role: FontRole; label: string }[] = [
  { role: "display", label: "Display" },
  { role: "ui", label: "UI Text" },
  { role: "label", label: "Labels" },
  { role: "mono", label: "Mono" },
]

function FontSpecimenCard({
  font,
  sample,
  fontSize,
  appliedRole,
  onApply,
}: {
  font: FontOption
  sample: string
  fontSize: number
  appliedRole: FontRole | null
  onApply: (role: FontRole, fontId: string) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState(!font.selfHosted)

  useEffect(() => {
    if (!font.selfHosted) return
    const node = ref.current
    if (!node || typeof IntersectionObserver === "undefined") {
      ensureFontLoaded(font.id)
      setLoaded(true)
      return
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          ensureFontLoaded(font.id)
          setLoaded(true)
          obs.disconnect()
        }
      },
      { rootMargin: "280px 0px" },
    )
    obs.observe(node)
    return () => obs.disconnect()
  }, [font.id, font.selfHosted])

  const weightCount = font.selfHosted
    ? font.selfHosted.files.length
    : font.source?.files.some((f) => f === "wght.css")
      ? 9
      : (font.source?.files.length ?? 1)

  return (
    <div
      ref={ref}
      className="border-border bg-card flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border p-5 shadow-[var(--shadow-xs)] transition-colors hover:border-primary/35"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-foreground text-sm font-semibold">{font.label}</span>
          <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[10px] font-medium capitalize">
            {font.category}
          </span>
          {font.selfHosted?.variable || font.source?.files.includes("wght.css") ? (
            <span className="bg-primary/12 text-primary rounded px-1.5 py-0.5 text-[10px] font-medium">
              Variable
            </span>
          ) : (
            <span className="text-muted-foreground font-mono text-[10px]">
              {weightCount} {weightCount === 1 ? "weight" : "weights"}
            </span>
          )}
        </div>

        <div
          role="group"
          aria-label={`Apply ${font.label}`}
          className="border-border bg-background inline-flex items-center divide-x divide-border overflow-hidden rounded-[var(--ui-radius-control)] border"
        >
          {ROLE_BUTTONS.map(({ role, label }) => {
            const isApplied = appliedRole === role
            return (
              <button
                key={role}
                type="button"
                onClick={() => {
                  ensureFontLoaded(font.id)
                  onApply(role, font.id)
                }}
                className={
                  "h-6.5 cursor-pointer px-2 text-[11px] font-medium transition-colors " +
                  (isApplied
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-[var(--ui-control-hover-bg)] hover:text-foreground")
                }
              >
                {isApplied ? "Applied" : label}
              </button>
            )
          })}
        </div>
      </div>

      <p
        className="text-foreground overflow-hidden text-ellipsis whitespace-nowrap leading-tight"
        style={{
          fontFamily: loaded ? font.cssValue : undefined,
          fontSize: `${fontSize}px`,
        }}
      >
        {sample || "The five boxing wizards jump quickly."}
      </p>
    </div>
  )
}

export function FontLibraryBrowserDemo() {
  const [category, setCategory] = useState<"all" | FontCategory>("all")
  const [query, setQuery] = useState("")
  const [sample, setSample] = useState("The quick brown fox jumps over the lazy dog")
  const [fontSize, setFontSize] = useState(32)
  const [visibleCount, setVisibleCount] = useState(30)
  const [applied, setApplied] = useState<{ fontId: string; role: FontRole } | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const deferredQuery = useDeferredValue(query.trim().toLowerCase())

  const browsableFonts = useMemo(
    () => FONT_OPTIONS.filter((f) => !f.id.startsWith("system")),
    [],
  )

  const filtered = useMemo(() => {
    return browsableFonts.filter((f) => {
      if (category !== "all" && f.category !== category) return false
      if (!deferredQuery) return true
      return f.label.toLowerCase().includes(deferredQuery) || f.id.toLowerCase().includes(deferredQuery)
    })
  }, [browsableFonts, category, deferredQuery])

  useEffect(() => {
    setVisibleCount(30)
  }, [category, deferredQuery])

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || typeof IntersectionObserver === "undefined") return
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((prev) => Math.min(filtered.length, prev + 30))
        }
      },
      { rootMargin: "400px 0px" },
    )
    obs.observe(node)
    return () => obs.disconnect()
  }, [filtered.length])

  const applyFont = (role: FontRole, fontId: string) => {
    window.dispatchEvent(new CustomEvent("ui-studio:apply-font", { detail: { role, fontId } }))
    setApplied({ role, fontId })
    window.setTimeout(() => setApplied((cur) => (cur?.fontId === fontId && cur?.role === role ? null : cur)), 1600)
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="bg-muted/70 flex h-9 min-w-[220px] flex-1 items-center gap-2 rounded-full px-3.5 sm:max-w-xs">
          <Search className="text-muted-foreground size-4 shrink-0" />
          <input
            type="search"
            aria-label="Search font library"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${browsableFonts.length} fonts...`}
            className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-xs outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        <OptionGroup
          label="Category"
          size="xs"
          value={category}
          onChange={setCategory}
          options={LIBRARY_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          aria-label="Custom specimen sentence"
          value={sample}
          onChange={(e) => setSample(e.target.value)}
          placeholder="Type any sentence to preview across all fonts..."
          className="border-border bg-card focus:ring-primary/50 h-8 min-w-[220px] flex-1 rounded-[var(--ui-radius-control)] border px-3 text-xs outline-none focus:ring-2 sm:max-w-md"
        />
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground font-mono text-xs tabular-nums">{fontSize}px</span>
          <input
            type="range"
            aria-label="Preview font size"
            min={18}
            max={64}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="w-28 accent-primary"
          />
          <span className="text-muted-foreground font-mono text-xs tabular-nums">
            {filtered.length} shown
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border-border bg-card rounded-[var(--ui-radius-panel)] border p-10 text-center text-xs text-muted-foreground">
          No fonts matched your search.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.slice(0, visibleCount).map((font) => (
            <FontSpecimenCard
              key={font.id}
              font={font}
              sample={sample}
              fontSize={fontSize}
              appliedRole={applied?.fontId === font.id ? applied.role : null}
              onApply={applyFont}
            />
          ))}
          {visibleCount < filtered.length ? (
            <div ref={sentinelRef} className="py-4 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => Math.min(filtered.length, prev + 30))}
                className="border-border bg-background hover:bg-[var(--ui-control-hover-bg)] h-8 cursor-pointer rounded-[var(--ui-radius-control)] border px-4 text-xs font-medium"
              >
                Load more fonts
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
