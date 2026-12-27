"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  PADEL_CLUB_CONTENT,
  PADEL_CLUB_PAGE_TITLES,
  PadelClubTemplate,
  padelClubDefaultSlug,
  resolvePadelClubRoute,
  type PadelClubPageId,
} from "@navin_hill/ui-studio-templates/padel-club"

const PAGE_ORDER: PadelClubPageId[] = [
  "home",
  "courts",
  "coaching",
  "coaches",
  "coach-detail",
  "memberships",
  "events",
  "event-detail",
  "about",
  "visit",
  "legal",
  "not-found",
]

const DETAIL_OPTIONS: Partial<Record<PadelClubPageId, Array<{ value: string; label: string }>>> = {
  "coach-detail": slotList<{ slug: string; name: string }>(PADEL_CLUB_CONTENT, "coachDetail.coaches").map((coach) => ({ value: coach.slug, label: coach.name })),
  "event-detail": slotList<{ slug: string; title: string }>(PADEL_CLUB_CONTENT, "events.items").map((event) => ({ value: event.slug, label: event.title })),
  legal: slotList<{ slug: string; title: string }>(PADEL_CLUB_CONTENT, "legal.documents").map((doc) => ({ value: doc.slug, label: doc.title })),
}

/**
 * Padel Club — converted Framer template demo.
 * Pages switch through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the PADEL_CLUB_CONTENT slot map.
 */
export function PadelClubTemplateDemo() {
  const [page, setPage] = useState<PadelClubPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => padelClubDefaultSlug("home"))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: PadelClubPageId) => {
    setPage(next)
    setSlug(padelClubDefaultSlug(next))
  }

  const handleNavigate = (href: string) => {
    const next = resolvePadelClubRoute(href, PADEL_CLUB_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? padelClubDefaultSlug(next.page))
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
              {PADEL_CLUB_PAGE_TITLES[id]}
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
        <PadelClubTemplate page={page} slug={slug} onNavigate={handleNavigate} />
      </div>
    </div>
  )
}

export default PadelClubTemplateDemo