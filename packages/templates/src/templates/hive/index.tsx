"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { HiveAboutPage } from "./about.tsx"
import { HiveCtaSection, HiveFooter, HiveNav } from "./chrome.tsx"
import { HiveContactPage } from "./contact.tsx"
import { HIVE_CONTENT } from "./content.ts"
import { HiveHomePage } from "./home.tsx"
import { HiveLegalPage } from "./legal.tsx"
import { HIVE_MANIFEST } from "./manifest.ts"
import { HiveNotFoundPage } from "./not-found.tsx"
import { HivePricingPage } from "./pricing.tsx"
import {
  HIVE_LEGAL_DOCS,
  resolveHiveRoute,
  type HiveLegalDocSlug,
  type HiveLocation,
  type HivePageId,
} from "./routes.ts"

export {
  HIVE_LEGAL_DOCS,
  HIVE_PAGE_ROUTES,
  HIVE_PAGE_TITLES,
  hiveLegalDocFromAnchor,
  resolveHiveRoute,
  type HiveLegalDocSlug,
  type HiveLocation,
  type HivePageId,
} from "./routes.ts"

export interface HiveTemplateProps {
  /** Which page to render. */
  page?: HivePageId
  /** Optional Legal document slug (`terms`, `privacy`, `cookies`); other pages have no slugs. */
  slug?: string
  /** Replaceable content (defaults to the extracted Hive content). */
  content?: TemplateContent
  /** Base URL of the media store (defaults to the manifest assetBase). */
  assetBase?: string
  /** Optional navigation hook; when omitted the template switches between its own pages. */
  onNavigate?: (href: string) => void
}

function locationFor(page: HivePageId, slug: string | undefined): HiveLocation {
  if (page === "legal" && slug && (HIVE_LEGAL_DOCS as readonly string[]).includes(slug)) {
    return { page, anchor: slug as HiveLegalDocSlug }
  }
  return { page }
}

export function HiveTemplate({
  page = "home",
  slug,
  content = HIVE_CONTENT,
  assetBase,
  onNavigate,
}: HiveTemplateProps) {
  const [location, setLocation] = React.useState<HiveLocation>(() => locationFor(page, slug))
  const [navigationCount, setNavigationCount] = React.useState(0)

  React.useEffect(() => {
    setLocation((current) => {
      const next = locationFor(page, slug)
      return current.page === next.page && current.anchor === next.anchor ? current : next
    })
  }, [page, slug])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      setLocation(resolveHiveRoute(href, content))
      setNavigationCount((count) => count + 1)
    },
    [onNavigate, content],
  )

  // After an internal (uncontrolled) navigation, land on the anchor or the top of the new page.
  // When the host supplies `onNavigate` it owns scroll restoration, so embedded use never moves the host's scroll container.
  React.useEffect(() => {
    if (navigationCount === 0) return
    const frame = window.requestAnimationFrame(() => {
      const target = location.anchor ? document.getElementById(location.anchor) : null
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" })
        return
      }
      const root = document.getElementById("hive-top")
      if (root) root.scrollIntoView({ block: "start" })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [navigationCount, location])

  const current = location.page
  const navTone = current === "home" || current === "not-found" ? "blue" : "cream"

  return (
    <TemplateProvider content={content} manifest={HIVE_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div id="hive-top" className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <HiveNav tone={navTone} />
        <main>
          {current === "home" ? <HiveHomePage /> : null}
          {current === "about" ? <HiveAboutPage /> : null}
          {current === "pricing" ? <HivePricingPage /> : null}
          {current === "contact" ? <HiveContactPage /> : null}
          {current === "legal" ? <HiveLegalPage anchor={location.anchor} slug={slug} /> : null}
          {current === "not-found" ? <HiveNotFoundPage /> : null}
        </main>
        <HiveCtaSection />
        <HiveFooter />
      </div>
    </TemplateProvider>
  )
}

export { HIVE_CONTENT } from "./content.ts"
export type {
  HiveAboutHero,
  HiveAi,
  HiveBeliefs,
  HiveBriefPart,
  HiveCompare,
  HiveContactCard,
  HiveContactForm,
  HiveCta,
  HiveFaq,
  HiveFaqs,
  HiveFooter,
  HiveFooterColumn,
  HiveFree,
  HiveHero,
  HiveHow,
  HiveIncluded,
  HiveLegal,
  HiveLegalDoc,
  HiveLegalSection,
  HiveLink,
  HiveMilestone,
  HiveNotFound,
  HiveNumbers,
  HiveOtherWays,
  HiveOverview,
  HiveOverviewDash,
  HiveOverviewJob,
  HiveOverviewStep,
  HivePeople,
  HivePlan,
  HivePlans,
  HivePricingSlider,
  HiveProblem,
  HiveQuote,
  HiveRecord,
  HiveRecordLine,
  HiveReplyCard,
  HiveSay,
  HiveSectionHead,
  HiveTeamMember,
  HiveVoices,
  HiveWhy,
} from "./content.ts"
export { HIVE_MANIFEST } from "./manifest.ts"
