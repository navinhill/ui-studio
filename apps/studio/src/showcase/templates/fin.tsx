"use client"

import { useState } from "react"
import {
  FIN_MANIFEST,
  FIN_PAGE_TITLES,
  FinTemplate,
  resolveFinRoute,
  type FinPageId,
} from "@navin_hill/ui-studio-templates/fin"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: FinPageId[] = ["home", "not-found"]
const PAGES = PAGE_ORDER.map((id) => ({ id, label: FIN_PAGE_TITLES[id] }))

/**
 * Fin - converted Framer template demo.
 * Pages switch through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the FIN_CONTENT slot map.
 */
export function FinTemplateDemo() {
  const [page, setPage] = useState<FinPageId>("home")

  const handleNavigate = (href: string) => {
    const next = resolveFinRoute(href)
    setPage(next.page)
    if (next.anchor) {
      window.requestAnimationFrame(() => {
        document.getElementById(next.anchor!)?.scrollIntoView({ behavior: "smooth", block: "start" })
      })
    }
  }

  return (
    <TemplateDemoChrome
      slug={FIN_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={setPage}
      suggestedPreset={FIN_MANIFEST.suggestedPreset}
      provenance={FIN_MANIFEST.provenance}
    >
      <FinTemplate page={page} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default FinTemplateDemo
