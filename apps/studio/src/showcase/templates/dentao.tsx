"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  DENTAO_CONTENT,
  DENTAO_MANIFEST,
  DENTAO_PAGE_TITLES,
  DentaoTemplate,
  dentaoDefaultSlug,
  resolveDentaoRoute,
  type DentaoPageId,
} from "@navin_hill/ui-studio-templates/dentao"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: DentaoPageId[] = [
  "home",
  "about",
  "services",
  "service-detail",
  "blog",
  "post-detail",
  "contact",
  "not-found",
]

const PAGES = PAGE_ORDER.map((id) => ({ id, label: DENTAO_PAGE_TITLES[id] }))

const DETAIL_OPTIONS: Partial<Record<DentaoPageId, Array<{ value: string; label: string }>>> = {
  "service-detail": slotList<{ slug: string; title: string }>(DENTAO_CONTENT, "services.items").map((service) => ({
    value: service.slug,
    label: service.title,
  })),
  "post-detail": slotList<{ slug: string; title: string }>(DENTAO_CONTENT, "blog.posts").map((post) => ({
    value: post.slug,
    label: post.title,
  })),
}

export function DentaoTemplateDemo() {
  const [page, setPage] = useState<DentaoPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => dentaoDefaultSlug("home"))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: DentaoPageId) => {
    setPage(next)
    setSlug(dentaoDefaultSlug(next))
  }

  const handleNavigate = (href: string) => {
    const next = resolveDentaoRoute(href, DENTAO_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? dentaoDefaultSlug(next.page))
  }

  return (
    <TemplateDemoChrome
      slug={DENTAO_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={DENTAO_MANIFEST.suggestedPreset}
      provenance={DENTAO_MANIFEST.provenance}
    >
      <DentaoTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default DentaoTemplateDemo
