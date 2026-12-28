"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  FORMA_CONTENT,
  FORMA_MANIFEST,
  FORMA_PAGE_TITLES,
  FormaTemplate,
  formaDefaultSlug,
  resolveFormaRoute,
  type FormaPageId,
} from "@navin_hill/ui-studio-templates/forma"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: FormaPageId[] = ["home", "work", "work-detail", "not-found"]
const PAGES = PAGE_ORDER.map((id) => ({ id, label: FORMA_PAGE_TITLES[id] }))

const DETAIL_OPTIONS: Partial<Record<FormaPageId, Array<{ value: string; label: string }>>> = {
  "work-detail": slotList<{ slug: string; title: string }>(FORMA_CONTENT, "work.items").map((item) => ({
    value: item.slug,
    label: item.title,
  })),
}

export function FormaTemplateDemo() {
  const [page, setPage] = useState<FormaPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => formaDefaultSlug("home"))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: FormaPageId) => {
    setPage(next)
    setSlug(formaDefaultSlug(next))
  }

  const handleNavigate = (href: string) => {
    const next = resolveFormaRoute(href, FORMA_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? formaDefaultSlug(next.page))
  }

  return (
    <TemplateDemoChrome
      slug={FORMA_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={FORMA_MANIFEST.suggestedPreset}
      provenance={FORMA_MANIFEST.provenance}
    >
      <FormaTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default FormaTemplateDemo
