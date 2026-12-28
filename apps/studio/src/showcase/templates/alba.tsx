"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  ALBA_CONTENT,
  ALBA_MANIFEST,
  ALBA_PAGE_TITLES,
  AlbaTemplate,
  albaDefaultSlug,
  resolveAlbaRoute,
  type AlbaPageId,
} from "@navin_hill/ui-studio-templates/alba"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: AlbaPageId[] = [
  "home",
  "projects",
  "project-detail",
  "journal",
  "journal-detail",
  "studio",
  "contact",
  "privacy",
  "not-found",
]

const PAGES = PAGE_ORDER.map((id) => ({ id, label: ALBA_PAGE_TITLES[id] }))

const DETAIL_OPTIONS: Partial<Record<AlbaPageId, Array<{ value: string; label: string }>>> = {
  "project-detail": slotList<{ slug: string; title: string }>(ALBA_CONTENT, "projects.items").map((project) => ({
    value: project.slug,
    label: project.title,
  })),
  "journal-detail": slotList<{ slug: string; title: string }>(ALBA_CONTENT, "journal.essays").map((essay) => ({
    value: essay.slug,
    label: essay.title,
  })),
}

export function AlbaTemplateDemo() {
  const [page, setPage] = useState<AlbaPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => albaDefaultSlug("home"))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: AlbaPageId) => {
    setPage(next)
    setSlug(albaDefaultSlug(next))
  }

  const handleNavigate = (href: string) => {
    const next = resolveAlbaRoute(href, ALBA_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? albaDefaultSlug(next.page))
  }

  return (
    <TemplateDemoChrome
      slug={ALBA_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={ALBA_MANIFEST.suggestedPreset}
      provenance={ALBA_MANIFEST.provenance}
    >
      <AlbaTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default AlbaTemplateDemo
