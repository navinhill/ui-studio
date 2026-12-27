"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  MORROW_CONTENT,
  MORROW_PAGE_IDS,
  MORROW_PAGE_TITLES,
  MorrowTemplate,
  morrowDefaultSlug,
  resolveMorrowRoute,
  type MorrowPageId,
} from "@navin_hill/ui-studio-templates/morrow"

const trim = (value: string, max = 30) => (value.length > max ? value.slice(0, max - 1).trimEnd() + "…" : value)

const DETAIL_OPTIONS: Partial<Record<MorrowPageId, Array<{ value: string; label: string }>>> = {
  "service-detail": slotList<{ slug: string; name: string }>(MORROW_CONTENT, "services.items").map((item) => ({ value: item.slug, label: item.name })),
  "case-detail": slotList<{ slug: string; brand: string }>(MORROW_CONTENT, "cases.items").map((item) => ({ value: item.slug, label: trim(item.brand) })),
  "post-detail": slotList<{ slug: string; title: string }>(MORROW_CONTENT, "posts.items").map((item) => ({ value: item.slug, label: trim(item.title) })),
  "role-detail": slotList<{ slug: string; title: string }>(MORROW_CONTENT, "roles.items").map((item) => ({ value: item.slug, label: trim(item.title) })),
}

/**
 * Morrow — converted Framer template demo.
 * Pages switch through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the MORROW_CONTENT slot map. Detail pages take a slug (unknown slugs render the 404 page).
 */
export function MorrowTemplateDemo() {
  const [page, setPage] = useState<MorrowPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => morrowDefaultSlug("home", MORROW_CONTENT))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: MorrowPageId) => {
    setPage(next)
    setSlug(morrowDefaultSlug(next, MORROW_CONTENT))
  }

  const handleNavigate = (href: string) => {
    const next = resolveMorrowRoute(href, MORROW_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? morrowDefaultSlug(next.page, MORROW_CONTENT))
  }

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {MORROW_PAGE_IDS.map((id) => {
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
              {MORROW_PAGE_TITLES[id]}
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
        <MorrowTemplate page={page} slug={slug} onNavigate={handleNavigate} />
      </div>
    </div>
  )
}

export default MorrowTemplateDemo
