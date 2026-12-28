"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  AMBER_CONTENT,
  AMBER_MANIFEST,
  AMBER_PAGE_TITLES,
  AmberTemplate,
  amberDefaultSlug,
  resolveAmberRoute,
  type AmberPageId,
} from "@navin_hill/ui-studio-templates/amber"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: AmberPageId[] = [
  "home",
  "projects",
  "project-detail",
  "about",
  "contact",
  "not-found",
]

const PAGES = PAGE_ORDER.map((id) => ({ id, label: AMBER_PAGE_TITLES[id] }))

const DETAIL_OPTIONS: Partial<Record<AmberPageId, Array<{ value: string; label: string }>>> = {
  "project-detail": slotList<{ slug: string; title: string }>(AMBER_CONTENT, "projects.items").map((project) => ({
    value: project.slug,
    label: project.title,
  })),
}

export function AmberTemplateDemo() {
  const [page, setPage] = useState<AmberPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => amberDefaultSlug("home"))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: AmberPageId) => {
    setPage(next)
    setSlug(amberDefaultSlug(next))
  }

  const handleNavigate = (href: string) => {
    const next = resolveAmberRoute(href, AMBER_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? amberDefaultSlug(next.page))
  }

  return (
    <TemplateDemoChrome
      slug={AMBER_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={AMBER_MANIFEST.suggestedPreset}
      provenance={AMBER_MANIFEST.provenance}
    >
      <AmberTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default AmberTemplateDemo
