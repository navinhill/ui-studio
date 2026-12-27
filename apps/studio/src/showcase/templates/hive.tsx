"use client"

import { useState } from "react"
import {
  HIVE_CONTENT,
  HIVE_LEGAL_DOCS,
  HIVE_PAGE_TITLES,
  HiveTemplate,
  hiveLegalDocFromAnchor,
  resolveHiveRoute,
  type HiveLegalDocSlug,
  type HivePageId,
} from "@navin_hill/ui-studio-templates/hive"

const PAGE_ORDER: HivePageId[] = ["home", "about", "pricing", "contact", "legal", "not-found"]

const LEGAL_LABELS: Record<HiveLegalDocSlug, string> = {
  terms: "Terms",
  privacy: "Privacy",
  cookies: "Cookies",
}

const DETAIL_OPTIONS: Partial<Record<HivePageId, Array<{ value: string; label: string }>>> = {
  legal: HIVE_LEGAL_DOCS.map((doc) => ({ value: doc, label: LEGAL_LABELS[doc] })),
}

const DEFAULT_SLUG: Partial<Record<HivePageId, string>> = { legal: "terms" }

/**
 * Hive — converted Framer template demo.
 * Pages switch through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the HIVE_CONTENT slot map.
 */
export function HiveTemplateDemo() {
  const [page, setPage] = useState<HivePageId>("home")
  const [slug, setSlug] = useState<string | undefined>(undefined)
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: HivePageId) => {
    setPage(next)
    setSlug(DEFAULT_SLUG[next])
  }

  const handleNavigate = (href: string) => {
    const next = resolveHiveRoute(href, HIVE_CONTENT)
    setPage(next.page)
    if (next.page === "legal") setSlug(hiveLegalDocFromAnchor(next.anchor) ?? "terms")
    else setSlug(undefined)
  }

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {PAGE_ORDER.map((id) => {
          const active = page === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => selectPage(id)}
              className={
                active
                  ? "h-9 rounded-full bg-foreground px-4 text-sm font-medium text-background"
                  : "h-9 rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {HIVE_PAGE_TITLES[id]}
            </button>
          )
        })}
        <span className="ml-auto text-xs text-muted-foreground">Template · semantic tokens · motion library · replaceable slots</span>
      </div>
      {detailOptions && detailOptions.length > 0 ? (
        <div className="mb-4 flex flex-wrap items-center gap-2" aria-label="Detail item">
          {detailOptions.map((option) => {
            const active = slug === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setSlug(option.value)}
                className={
                  active
                    ? "h-8 rounded-sm bg-primary px-3 text-xs font-medium text-primary-foreground"
                    : "h-8 rounded-sm border border-border px-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {option.label}
              </button>
            )
          })}
        </div>
      ) : null}
      <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-background">
        <HiveTemplate page={page} slug={slug} onNavigate={handleNavigate} />
      </div>
    </div>
  )
}

export default HiveTemplateDemo
