"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  KALMO_CONTENT,
  KALMO_MANIFEST,
  KALMO_PAGE_TITLES,
  KalmoTemplate,
  kalmoDefaultSlug,
  resolveKalmoRoute,
  type KalmoPageId,
} from "@navin_hill/ui-studio-templates/kalmo"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: KalmoPageId[] = [
  "home",
  "shop",
  "product-detail",
  "rooms",
  "journal",
  "journal-detail",
  "about",
  "contact",
  "info",
  "not-found",
]

const PAGES = PAGE_ORDER.map((id) => ({ id, label: KALMO_PAGE_TITLES[id] }))

const DETAIL_OPTIONS: Partial<Record<KalmoPageId, Array<{ value: string; label: string }>>> = {
  "product-detail": slotList<{ slug: string; name: string }>(KALMO_CONTENT, "products.items").map((item) => ({
    value: item.slug,
    label: item.name,
  })),
  "journal-detail": slotList<{ slug: string; title: string }>(KALMO_CONTENT, "journal.items").map((article) => ({
    value: article.slug,
    label: article.title,
  })),
  info: slotList<{ slug: string; title: string }>(KALMO_CONTENT, "info.docs").map((doc) => ({
    value: doc.slug,
    label: doc.title,
  })),
}

/**
 * Kalmo — solid-wood made-to-order Scandinavian furniture storefront demo.
 */
export function KalmoTemplateDemo() {
  const [page, setPage] = useState<KalmoPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => kalmoDefaultSlug("home"))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: KalmoPageId) => {
    setPage(next)
    setSlug(kalmoDefaultSlug(next))
  }

  const handleNavigate = (href: string) => {
    const next = resolveKalmoRoute(href, KALMO_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? kalmoDefaultSlug(next.page))
  }

  return (
    <TemplateDemoChrome
      slug={KALMO_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={KALMO_MANIFEST.suggestedPreset}
      provenance={KALMO_MANIFEST.provenance}
    >
      <KalmoTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default KalmoTemplateDemo
