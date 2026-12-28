"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  STERLING_CONTENT,
  STERLING_MANIFEST,
  STERLING_PAGE_TITLES,
  SterlingTemplate,
  resolveSterlingRoute,
  sterlingDefaultSlug,
  type SterlingPageId,
} from "@navin_hill/ui-studio-templates/sterling"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: SterlingPageId[] = [
  "home",
  "about",
  "services",
  "case-studies",
  "case-study-detail",
  "blogs",
  "blog-detail",
  "contact",
  "not-found",
]

const PAGES = PAGE_ORDER.map((id) => ({ id, label: STERLING_PAGE_TITLES[id] }))

const DETAIL_OPTIONS: Partial<Record<SterlingPageId, Array<{ value: string; label: string }>>> = {
  "case-study-detail": slotList<{ slug: string; client: string }>(STERLING_CONTENT, "cases.items").map((item) => ({
    value: item.slug,
    label: item.client,
  })),
  "blog-detail": slotList<{ slug: string; title: string }>(STERLING_CONTENT, "blogs.items").map((post) => ({
    value: post.slug,
    label: post.title,
  })),
}

/**
 * Sterling — executive business consulting agency template demo.
 */
export function SterlingTemplateDemo() {
  const [page, setPage] = useState<SterlingPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => sterlingDefaultSlug("home"))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: SterlingPageId) => {
    setPage(next)
    setSlug(sterlingDefaultSlug(next))
  }

  const handleNavigate = (href: string) => {
    const next = resolveSterlingRoute(href, STERLING_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? sterlingDefaultSlug(next.page))
  }

  return (
    <TemplateDemoChrome
      slug={STERLING_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={STERLING_MANIFEST.suggestedPreset}
      provenance={STERLING_MANIFEST.provenance}
    >
      <SterlingTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default SterlingTemplateDemo
