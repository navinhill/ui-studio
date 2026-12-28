"use client"

import { useState } from "react"
import {
  HIVE_CONTENT,
  HIVE_LEGAL_DOCS,
  HIVE_MANIFEST,
  HIVE_PAGE_TITLES,
  HiveTemplate,
  hiveLegalDocFromAnchor,
  resolveHiveRoute,
  type HiveLegalDocSlug,
  type HivePageId,
} from "@navin_hill/ui-studio-templates/hive"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: HivePageId[] = ["home", "about", "pricing", "contact", "legal", "not-found"]
const PAGES = PAGE_ORDER.map((id) => ({ id, label: HIVE_PAGE_TITLES[id] }))

const LEGAL_LABELS: Record<HiveLegalDocSlug, string> = {
  terms: "Terms",
  privacy: "Privacy",
  cookies: "Cookies",
}

const DETAIL_OPTIONS: Partial<Record<HivePageId, Array<{ value: string; label: string }>>> = {
  legal: HIVE_LEGAL_DOCS.map((doc) => ({ value: doc, label: LEGAL_LABELS[doc] })),
}

const DEFAULT_SLUG: Partial<Record<HivePageId, string>> = { legal: "terms" }

/**
 * Hive - converted Framer template demo.
 * Pages switch through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the HIVE_CONTENT slot map.
 */
export function HiveTemplateDemo() {
  const [page, setPage] = useState<HivePageId>("home")
  const [slug, setSlug] = useState<string | undefined>(undefined)
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: HivePageId) => {
    setPage(next)
    setSlug(DEFAULT_SLUG[next])
  }

  const handleNavigate = (href: string) => {
    const next = resolveHiveRoute(href, HIVE_CONTENT)
    setPage(next.page)
    if (next.page === "legal") setSlug(hiveLegalDocFromAnchor(next.anchor) ?? "terms")
    else setSlug(undefined)
  }

  return (
    <TemplateDemoChrome
      slug={HIVE_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={HIVE_MANIFEST.suggestedPreset}
      provenance={HIVE_MANIFEST.provenance}
    >
      <HiveTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default HiveTemplateDemo
