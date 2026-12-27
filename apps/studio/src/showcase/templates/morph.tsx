"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  MORPH_CONTENT,
  MORPH_PAGE_TITLES,
  MorphTemplate,
  morphDefaultSlug,
  resolveMorphRoute,
  type MorphPageId,
} from "@navin_hill/ui-studio-templates/morph"

const PAGE_ORDER: MorphPageId[] = ["home", "work", "work-detail", "about", "guide", "contact", "not-found"]

const DETAIL_OPTIONS: Partial<Record<MorphPageId, Array<{ value: string; label: string }>>> = {
  "work-detail": slotList<{ slug: string; title: string }>(MORPH_CONTENT, "work.items").map((work) => ({ value: work.slug, label: work.title })),
}

/**
 * Morph — converted Framer template demo.
 * Pages switch through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the MORPH_CONTENT slot map. Case-study pages take a slug (unknown slugs render the 404 page).
 */
export function MorphTemplateDemo() {
  const [page, setPage] = useState<MorphPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => morphDefaultSlug("home", MORPH_CONTENT))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: MorphPageId) => {
    setPage(next)
    setSlug(morphDefaultSlug(next, MORPH_CONTENT))
  }

  const handleNavigate = (href: string) => {
    const next = resolveMorphRoute(href, MORPH_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? morphDefaultSlug(next.page, MORPH_CONTENT))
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
              {MORPH_PAGE_TITLES[id]}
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
        <MorphTemplate page={page} slug={slug} onNavigate={handleNavigate} />
      </div>
    </div>
  )
}

export default MorphTemplateDemo
