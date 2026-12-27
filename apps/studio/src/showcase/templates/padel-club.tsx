"use client"

import { useState } from "react"
import { PadelClubTemplate, type PadelClubPageId } from "@navin_hill/ui-studio-templates/padel-club"

const PAGES: Array<{ id: PadelClubPageId; label: string }> = [
  { id: "home", label: "Home" },
  { id: "events", label: "Events" },
  { id: "event-detail", label: "Event detail" },
  { id: "visit", label: "Visit" },
]

/**
 * Padel Club — converted Framer template demo.
 * Pages switch internally through TemplateLink → template routing; copy, media and navigation are replaceable
 * via the PADEL_CLUB_CONTENT slot map.
 */
export function PadelClubTemplateDemo() {
  const [page, setPage] = useState<PadelClubPageId>("home")
  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {PAGES.map((item) => {
          const active = page === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setPage(item.id)}
              className={
                active
                  ? "h-9 rounded-full bg-foreground px-4 text-sm font-medium text-background"
                  : "h-9 rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {item.label}
            </button>
          )
        })}
        <span className="ml-auto text-xs text-muted-foreground">Template · semantic tokens · motion library · replaceable slots</span>
      </div>
      <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-background">
        <PadelClubTemplate page={page} />
      </div>
    </div>
  )
}

export default PadelClubTemplateDemo
