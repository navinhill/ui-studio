"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { PADEL_CLUB_CONTENT } from "./content.ts"
import { PADEL_CLUB_MANIFEST } from "./manifest.ts"
import { PadelFooter, PadelNav } from "./chrome.tsx"
import { PadelEventDetailPage, PadelEventsPage, PadelVisitPage } from "./events.tsx"
import { PadelHomePage } from "./home.tsx"

export type PadelClubPageId = "home" | "events" | "event-detail" | "visit"

export const PADEL_CLUB_PAGE_ROUTES: Record<PadelClubPageId, string> = {
  home: "/",
  events: "/event",
  "event-detail": "/event/spring-doubles-open",
  visit: "/visit",
}

export interface PadelClubTemplateProps {
  /** Which page to render. */
  page?: PadelClubPageId
  /** Replaceable content (defaults to the extracted Padel Club content). */
  content?: TemplateContent
  /** Base URL of the media store (defaults to the manifest assetBase). */
  assetBase?: string
  /** Optional navigation hook; when omitted the template switches between its own pages. */
  onNavigate?: (href: string) => void
}

export function PadelClubTemplate({ page = "home", content = PADEL_CLUB_CONTENT, assetBase, onNavigate }: PadelClubTemplateProps) {
  const [current, setCurrent] = React.useState<PadelClubPageId>(page)
  React.useEffect(() => setCurrent(page), [page])
  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      const route = href.split("#")[0] ?? href
      const match = (Object.entries(PADEL_CLUB_PAGE_ROUTES) as Array<[PadelClubPageId, string]>).find(([, candidate]) => candidate === route)
      if (match) setCurrent(match[0])
    },
    [onNavigate],
  )
  return (
    <TemplateProvider content={content} manifest={PADEL_CLUB_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <PadelNav />
        <main>
          {current === "home" ? <PadelHomePage /> : null}
          {current === "events" ? <PadelEventsPage /> : null}
          {current === "event-detail" ? <PadelEventDetailPage /> : null}
          {current === "visit" ? <PadelVisitPage /> : null}
        </main>
        <PadelFooter />
      </div>
    </TemplateProvider>
  )
}

export { PADEL_CLUB_CONTENT } from "./content.ts"
export type {
  PadelClubCard,
  PadelCoach,
  PadelCta,
  PadelDay,
  PadelEvent,
  PadelEventDetail,
  PadelFaq,
  PadelFaqs,
  PadelLesson,
  PadelLink,
  PadelProgram,
  PadelRule,
  PadelStat,
  PadelStep,
  PadelTestimonial,
  PadelTier,
  PadelWayCard,
} from "./content.ts"
export { PADEL_CLUB_MANIFEST } from "./manifest.ts"