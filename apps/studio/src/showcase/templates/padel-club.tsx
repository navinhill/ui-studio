"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  PADEL_CLUB_CONTENT,
  PADEL_CLUB_MANIFEST,
  PADEL_CLUB_PAGE_TITLES,
  PadelClubTemplate,
  padelClubDefaultSlug,
  resolvePadelClubRoute,
  type PadelClubPageId,
} from "@navin_hill/ui-studio-templates/padel-club"
import { TemplateDemoChrome } from "./template-demo-chrome"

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

const PAGES = PAGE_ORDER.map((id) => ({ id, label: PADEL_CLUB_PAGE_TITLES[id] }))

const DETAIL_OPTIONS: Partial<Record<PadelClubPageId, Array<{ value: string; label: string }>>> = {
  "coach-detail": slotList<{ slug: string; name: string }>(PADEL_CLUB_CONTENT, "coachDetail.coaches").map((coach) => ({ value: coach.slug, label: coach.name })),
  "event-detail": slotList<{ slug: string; title: string }>(PADEL_CLUB_CONTENT, "events.items").map((event) => ({ value: event.slug, label: event.title })),
  legal: slotList<{ slug: string; title: string }>(PADEL_CLUB_CONTENT, "legal.documents").map((doc) => ({ value: doc.slug, label: doc.title })),
}

/**
 * Padel Club - converted Framer template demo.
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
    <TemplateDemoChrome
      slug={PADEL_CLUB_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={PADEL_CLUB_MANIFEST.suggestedPreset}
      provenance={PADEL_CLUB_MANIFEST.provenance}
    >
      <PadelClubTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default PadelClubTemplateDemo
