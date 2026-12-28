"use client"

import { useState } from "react"
import {
  MUCHO_MANIFEST,
  MUCHO_PAGE_TITLES,
  MuchoTemplate,
  resolveMuchoRoute,
  type MuchoPageId,
} from "@navin_hill/ui-studio-templates/mucho"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: MuchoPageId[] = ["home", "privacy", "terms", "not-found"]
const PAGES = PAGE_ORDER.map((id) => ({ id, label: MUCHO_PAGE_TITLES[id] }))

/**
 * Mucho - converted Framer template demo.
 * Pages switch through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the MUCHO_CONTENT slot map.
 */
export function MuchoTemplateDemo() {
  const [page, setPage] = useState<MuchoPageId>("home")

  const handleNavigate = (href: string) => {
    const next = resolveMuchoRoute(href)
    setPage(next.page)
    if (next.anchor) {
      window.requestAnimationFrame(() => {
        document.getElementById(next.anchor!)?.scrollIntoView({ behavior: "smooth", block: "start" })
      })
    }
  }

  return (
    <TemplateDemoChrome
      slug={MUCHO_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={setPage}
      suggestedPreset={MUCHO_MANIFEST.suggestedPreset}
      provenance={MUCHO_MANIFEST.provenance}
    >
      <MuchoTemplate page={page} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default MuchoTemplateDemo
