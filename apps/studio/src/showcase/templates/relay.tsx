"use client"

import { useState } from "react"
import {
  RELAY_MANIFEST,
  RELAY_PAGE_TITLES,
  RelayTemplate,
  resolveRelayRoute,
  type RelayPageId,
} from "@navin_hill/ui-studio-templates/relay"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: RelayPageId[] = ["home", "not-found"]
const PAGES = PAGE_ORDER.map((id) => ({ id, label: RELAY_PAGE_TITLES[id] }))

/**
 * Relay - converted Framer template demo.
 * Pages switch through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the RELAY_CONTENT slot map.
 */
export function RelayTemplateDemo() {
  const [page, setPage] = useState<RelayPageId>("home")

  const handleNavigate = (href: string) => {
    const next = resolveRelayRoute(href)
    setPage(next.page)
  }

  return (
    <TemplateDemoChrome
      slug={RELAY_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={setPage}
      suggestedPreset={RELAY_MANIFEST.suggestedPreset}
      provenance={RELAY_MANIFEST.provenance}
    >
      <RelayTemplate page={page} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default RelayTemplateDemo
