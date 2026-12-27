"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { PadelFooter, PadelNav } from "./chrome.tsx"
import { PadelAboutPage, PadelLegalPage, PadelMembershipsPage } from "./club.tsx"
import { PadelCoachDetailPage, PadelCoachesPage, PadelCoachingPage } from "./coaching.tsx"
import { PADEL_CLUB_CONTENT } from "./content.ts"
import { PadelCourtsPage } from "./courts.tsx"
import { PadelEventDetailPage, PadelEventsPage, PadelVisitPage } from "./events.tsx"
import { PadelHomePage } from "./home.tsx"
import { PADEL_CLUB_MANIFEST } from "./manifest.ts"
import { PadelNotFoundPage } from "./not-found.tsx"
import { padelClubDefaultSlug, resolvePadelClubRoute, type PadelClubLocation, type PadelClubPageId } from "./routes.ts"

export {
  PADEL_CLUB_PAGE_ROUTES,
  PADEL_CLUB_PAGE_TITLES,
  padelClubDefaultSlug,
  resolvePadelClubRoute,
  type PadelClubLocation,
  type PadelClubPageId,
} from "./routes.ts"

export interface PadelClubTemplateProps {
  /** Which page to render. */
  page?: PadelClubPageId
  /** Slug for detail pages (`coach-detail`, `event-detail`, `legal`); defaults to the first item in content. */
  slug?: string
  /** Replaceable content (defaults to the extracted Padel Club content). */
  content?: TemplateContent
  /** Base URL of the media store (defaults to the manifest assetBase). */
  assetBase?: string
  /** Optional navigation hook; when omitted the template switches between its own pages. */
  onNavigate?: (href: string) => void
}

export function PadelClubTemplate({ page = "home", slug, content = PADEL_CLUB_CONTENT, assetBase, onNavigate }: PadelClubTemplateProps) {
  const [location, setLocation] = React.useState<PadelClubLocation>(() => ({ page, slug: slug ?? padelClubDefaultSlug(page, content) }))
  React.useEffect(() => {
    setLocation({ page, slug: slug ?? padelClubDefaultSlug(page, content) })
  }, [page, slug, content])
  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      setLocation(resolvePadelClubRoute(href, content))
    },
    [onNavigate, content],
  )
  const current = location.page
  const currentSlug = location.slug ?? padelClubDefaultSlug(current, content)
  return (
    <TemplateProvider content={content} manifest={PADEL_CLUB_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <PadelNav />
        <main>
          {current === "home" ? <PadelHomePage /> : null}
          {current === "courts" ? <PadelCourtsPage /> : null}
          {current === "coaching" ? <PadelCoachingPage /> : null}
          {current === "coaches" ? <PadelCoachesPage /> : null}
          {current === "coach-detail" ? <PadelCoachDetailPage slug={currentSlug} /> : null}
          {current === "memberships" ? <PadelMembershipsPage /> : null}
          {current === "events" ? <PadelEventsPage /> : null}
          {current === "event-detail" ? <PadelEventDetailPage slug={currentSlug} /> : null}
          {current === "about" ? <PadelAboutPage /> : null}
          {current === "visit" ? <PadelVisitPage /> : null}
          {current === "legal" ? <PadelLegalPage slug={currentSlug} /> : null}
          {current === "not-found" ? <PadelNotFoundPage /> : null}
        </main>
        <PadelFooter />
      </div>
    </TemplateProvider>
  )
}

export { PADEL_CLUB_CONTENT } from "./content.ts"
export type {
  PadelAmenityCard,
  PadelClubCard,
  PadelCoach,
  PadelCoachLabels,
  PadelCoachProfile,
  PadelCompareRow,
  PadelCourtCard,
  PadelCta,
  PadelDay,
  PadelEvent,
  PadelEventDetail,
  PadelExpectStep,
  PadelFaq,
  PadelFaqs,
  PadelFeaturedLabels,
  PadelGroupCallout,
  PadelHeroStat,
  PadelJuniorCard,
  PadelLegalBlock,
  PadelLegalDoc,
  PadelLesson,
  PadelLessonCard,
  PadelLink,
  PadelMilestone,
  PadelPlanCard,
  PadelProgram,
  PadelRate,
  PadelRule,
  PadelStaffStat,
  PadelStatCard,
  PadelStat,
  PadelStep,
  PadelTestimonial,
  PadelTier,
  PadelValueCard,
  PadelWayCard,
} from "./content.ts"
export { PADEL_CLUB_MANIFEST } from "./manifest.ts"