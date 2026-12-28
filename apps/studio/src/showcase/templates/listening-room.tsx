"use client"

import { useState } from "react"
import {
  LISTENING_ROOM_MANIFEST,
  LISTENING_ROOM_PAGE_TITLES,
  ListeningRoomTemplate,
  resolveListeningRoomRoute,
  type ListeningRoomPageId,
} from "@navin_hill/ui-studio-templates/listening-room"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: ListeningRoomPageId[] = ["home", "guide", "not-found"]
const PAGES = PAGE_ORDER.map((id) => ({ id, label: LISTENING_ROOM_PAGE_TITLES[id] }))

/**
 * Listening Room - converted Framer template demo.
 * Pages switch through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the LISTENING_ROOM_CONTENT slot map.
 */
export function ListeningRoomTemplateDemo() {
  const [page, setPage] = useState<ListeningRoomPageId>("home")

  const handleNavigate = (href: string) => {
    const next = resolveListeningRoomRoute(href)
    setPage(next.page)
    if (next.anchor) {
      window.requestAnimationFrame(() => {
        document.getElementById(next.anchor!)?.scrollIntoView({ behavior: "smooth", block: "start" })
      })
    }
  }

  return (
    <TemplateDemoChrome
      slug={LISTENING_ROOM_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={setPage}
      suggestedPreset={LISTENING_ROOM_MANIFEST.suggestedPreset}
      provenance={LISTENING_ROOM_MANIFEST.provenance}
    >
      <ListeningRoomTemplate page={page} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default ListeningRoomTemplateDemo
