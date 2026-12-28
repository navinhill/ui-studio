"use client"

import { useState } from "react"
import {
  WEDDING_MANIFEST,
  WEDDING_PAGE_TITLES,
  WeddingTemplate,
  resolveWeddingRoute,
  type WeddingPageId,
} from "@navin_hill/ui-studio-templates/wedding"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: WeddingPageId[] = ["home", "design-system", "not-found"]
const PAGES = PAGE_ORDER.map((id) => ({ id, label: WEDDING_PAGE_TITLES[id] }))

/**
 * Wedding - converted Framer template demo.
 * Pages switch through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the WEDDING_CONTENT slot map.
 */
export function WeddingTemplateDemo() {
  const [page, setPage] = useState<WeddingPageId>("home")

  const handleNavigate = (href: string) => {
    const next = resolveWeddingRoute(href)
    setPage(next.page)
    if (next.anchor) {
      window.requestAnimationFrame(() => {
        document.getElementById(next.anchor!)?.scrollIntoView({ behavior: "smooth", block: "start" })
      })
    }
  }

  return (
    <TemplateDemoChrome
      slug={WEDDING_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={setPage}
      suggestedPreset={WEDDING_MANIFEST.suggestedPreset}
      provenance={WEDDING_MANIFEST.provenance}
    >
      <WeddingTemplate page={page} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default WeddingTemplateDemo
