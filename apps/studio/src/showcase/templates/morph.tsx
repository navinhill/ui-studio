"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  MORPH_CONTENT,
  MORPH_MANIFEST,
  MORPH_PAGE_TITLES,
  MorphTemplate,
  morphDefaultSlug,
  resolveMorphRoute,
  type MorphPageId,
} from "@navin_hill/ui-studio-templates/morph"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: MorphPageId[] = ["home", "work", "work-detail", "about", "guide", "contact", "not-found"]
const PAGES = PAGE_ORDER.map((id) => ({ id, label: MORPH_PAGE_TITLES[id] }))

const DETAIL_OPTIONS: Partial<Record<MorphPageId, Array<{ value: string; label: string }>>> = {
  "work-detail": slotList<{ slug: string; title: string }>(MORPH_CONTENT, "work.items").map((work) => ({ value: work.slug, label: work.title })),
}

/**
 * Morph - converted Framer template demo.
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
    <TemplateDemoChrome
      slug={MORPH_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={MORPH_MANIFEST.suggestedPreset}
      provenance={MORPH_MANIFEST.provenance}
    >
      <MorphTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default MorphTemplateDemo
