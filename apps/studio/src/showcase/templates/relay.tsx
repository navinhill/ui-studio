"use client"

import { useState } from "react"
import {
  RELAY_PAGE_TITLES,
  RelayTemplate,
  resolveRelayRoute,
  type RelayPageId,
} from "@navin_hill/ui-studio-templates/relay"

const PAGE_ORDER: RelayPageId[] = ["home", "not-found"]

/**
 * Relay — converted Framer template demo.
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
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {PAGE_ORDER.map((id) => {
          const active = page === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setPage(id)}
              className={
                active
                  ? "h-9 rounded-full bg-foreground px-4 text-sm font-medium text-background"
                  : "h-9 rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {RELAY_PAGE_TITLES[id]}
            </button>
          )
        })}
        <span className="ml-auto text-xs text-muted-foreground">Template · semantic tokens · motion library · replaceable slots</span>
      </div>
      <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-background">
        <RelayTemplate page={page} onNavigate={handleNavigate} />
      </div>
    </div>
  )
}

export default RelayTemplateDemo
