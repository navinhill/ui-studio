"use client"

import { useMemo, useRef, useState } from "react"
import { ArrowUpRight, Check, Copy, Search } from "lucide-react"
import { TEMPLATE_CATALOG, type TemplateArchetype } from "@navin_hill/ui-studio-templates"

const ARCHETYPE_FILTERS: ReadonlyArray<{ id: "all" | TemplateArchetype; label: string }> = [
  { id: "all", label: "All" },
  { id: "website", label: "Website" },
  { id: "store", label: "Store" },
  { id: "studio", label: "Studio" },
]

export function TemplatesCatalogHubDemo() {
  const [query, setQuery] = useState("")
  const [archetype, setArchetype] = useState<"all" | TemplateArchetype>("all")
  const [vertical, setVertical] = useState<string>("all")
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const verticals = useMemo(() => {
    const unique = [...new Set(TEMPLATE_CATALOG.map((entry) => entry.vertical))].sort()
    return ["all", ...unique]
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TEMPLATE_CATALOG.filter((entry) => {
      if (archetype !== "all" && !entry.compatibleArchetypes.includes(archetype)) return false
      if (vertical !== "all" && entry.vertical !== vertical) return false
      if (!q) return true
      return `${entry.slug} ${entry.name} ${entry.vertical} ${entry.style} ${entry.category}`.toLowerCase().includes(q)
    })
  }, [query, archetype, vertical])

  const copyCli = async (slug: string) => {
    const cmd = `navin init my-site --template ${slug}`
    try {
      await navigator.clipboard.writeText(cmd)
      setCopiedSlug(slug)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopiedSlug(null), 1500)
    } catch {
      // Clipboard unavailable in sandboxed contexts
    }
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter templates by name, vertical, or style"
            aria-label="Filter templates"
            className="h-9 w-full rounded-[var(--ui-radius-control)] border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="inline-flex items-center gap-1 rounded-[var(--ui-radius-control)] border border-border bg-card p-0.5" role="group" aria-label="Archetype filter">
          {ARCHETYPE_FILTERS.map((opt) => {
            const active = archetype === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setArchetype(opt.id)}
                className={
                  "h-8 rounded-[calc(var(--ui-radius-control)-2px)] px-3 text-xs font-medium transition-colors " +
                  (active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")
                }
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {verticals.length > 2 ? (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Vertical filter">
          {verticals.map((v) => {
            const active = vertical === v
            return (
              <button
                key={v}
                type="button"
                aria-pressed={active}
                onClick={() => setVertical(v)}
                className={
                  "h-7 rounded-full border px-3 text-xs transition-colors " +
                  (active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-foreground")
                }
              >
                {v === "all" ? "All verticals" : v}
              </button>
            )
          })}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((entry) => {
          const isCopied = copiedSlug === entry.slug
          const cli = `navin init my-site --template ${entry.slug}`
          return (
            <article
              key={entry.slug}
              className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5 text-card-foreground transition-colors hover:border-primary/40"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading text-base font-semibold tracking-tight">{entry.name}</h3>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">{entry.pageCount} pages</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {entry.vertical} · {entry.style}
                </p>
                {entry.suggestedPreset ? (
                  <p className="mt-1 font-mono text-[11px] text-muted-foreground">preset: {entry.suggestedPreset}</p>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <a
                  href={`#/templates/${entry.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:text-primary"
                >
                  Open demo
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => void copyCli(entry.slug)}
                  aria-label={`Copy CLI command: ${cli}`}
                  title={cli}
                  className="inline-flex size-8 items-center justify-center rounded-sm border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {isCopied ? <Check className="size-3.5 text-primary" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          No templates match the current filter.
        </p>
      ) : null}

      <p className="text-xs text-muted-foreground">
        Templates are adapted from the Framer archive to ui-studio semantic OKLCH tokens, replaceable content slots, and Cloudflare R2 CDN media. Original authors are credited on each template page.
      </p>
    </div>
  )
}

export default TemplatesCatalogHubDemo
