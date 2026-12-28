"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  STUBWORK_CONTENT,
  STUBWORK_MANIFEST,
  STUBWORK_PAGE_TITLES,
  StubworkTemplate,
  resolveStubworkRoute,
  stubworkDefaultSlug,
  type StubworkPageId,
} from "@navin_hill/ui-studio-templates/stubwork"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: StubworkPageId[] = [
  "home",
  "work",
  "work-detail",
  "studio",
  "design-system",
  "not-found",
]

const PAGES = PAGE_ORDER.map((id) => ({ id, label: STUBWORK_PAGE_TITLES[id] }))

const DETAIL_OPTIONS: Partial<Record<StubworkPageId, Array<{ value: string; label: string }>>> = {
  "work-detail": slotList<{ slug: string; title: string }>(STUBWORK_CONTENT, "work.items").map((job) => ({
    value: job.slug,
    label: job.title,
  })),
}

export function StubworkTemplateDemo() {
  const [page, setPage] = useState<StubworkPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => stubworkDefaultSlug("home"))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: StubworkPageId) => {
    setPage(next)
    setSlug(stubworkDefaultSlug(next))
  }

  const handleNavigate = (href: string) => {
    const next = resolveStubworkRoute(href, STUBWORK_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? stubworkDefaultSlug(next.page))
  }

  return (
    <TemplateDemoChrome
      slug={STUBWORK_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={STUBWORK_MANIFEST.suggestedPreset}
      provenance={STUBWORK_MANIFEST.provenance}
    >
      <StubworkTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default StubworkTemplateDemo
