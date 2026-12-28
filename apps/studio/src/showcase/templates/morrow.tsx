"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  MORROW_CONTENT,
  MORROW_MANIFEST,
  MORROW_PAGE_IDS,
  MORROW_PAGE_TITLES,
  MorrowTemplate,
  morrowDefaultSlug,
  resolveMorrowRoute,
  type MorrowPageId,
} from "@navin_hill/ui-studio-templates/morrow"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGES = MORROW_PAGE_IDS.map((id) => ({ id, label: MORROW_PAGE_TITLES[id] }))

const trim = (value: string, max = 30) => (value.length > max ? value.slice(0, max - 1).trimEnd() + "." : value)

const DETAIL_OPTIONS: Partial<Record<MorrowPageId, Array<{ value: string; label: string }>>> = {
  "service-detail": slotList<{ slug: string; name: string }>(MORROW_CONTENT, "services.items").map((item) => ({ value: item.slug, label: item.name })),
  "case-detail": slotList<{ slug: string; brand: string }>(MORROW_CONTENT, "cases.items").map((item) => ({ value: item.slug, label: trim(item.brand) })),
  "post-detail": slotList<{ slug: string; title: string }>(MORROW_CONTENT, "posts.items").map((item) => ({ value: item.slug, label: trim(item.title) })),
  "role-detail": slotList<{ slug: string; title: string }>(MORROW_CONTENT, "roles.items").map((item) => ({ value: item.slug, label: trim(item.title) })),
}

/**
 * Morrow - converted Framer template demo.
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
    <TemplateDemoChrome
      slug={MORROW_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={MORROW_MANIFEST.suggestedPreset}
      provenance={MORROW_MANIFEST.provenance}
    >
      <MorrowTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default MorrowTemplateDemo
