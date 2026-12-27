"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { MorrowFooter, MorrowNav } from "./chrome.tsx"
import { MorrowAboutPage, MorrowContactPage, MorrowLegalPage, MorrowNotFoundPage } from "./company.tsx"
import { MorrowCareersPage, MorrowRoleDetailPage } from "./careers.tsx"
import { MORROW_CONTENT } from "./content.ts"
import { MorrowHomePage } from "./home.tsx"
import { MorrowInsightsPage, MorrowPostDetailPage } from "./insights.tsx"
import { MORROW_MANIFEST } from "./manifest.ts"
import { MorrowPricingPage } from "./pricing.tsx"
import { morrowDefaultSlug, resolveMorrowRoute, type MorrowLocation, type MorrowPageId } from "./routes.ts"
import { MorrowServiceDetailPage, MorrowServicesPage } from "./services.tsx"
import { MorrowCaseDetailPage, MorrowWorkPage } from "./work.tsx"

export {
  MORROW_PAGE_IDS,
  MORROW_PAGE_ROUTES,
  MORROW_PAGE_TITLES,
  morrowDefaultSlug,
  resolveMorrowRoute,
  type MorrowLocation,
  type MorrowPageId,
} from "./routes.ts"

export interface MorrowTemplateProps {
  /** Which page to render. */
  page?: MorrowPageId
  /** Slug for detail pages (`service-detail`, `case-detail`, `post-detail`, `role-detail`); defaults to the first item in content. */
  slug?: string
  /** Replaceable content (defaults to the extracted Morrow content). */
  content?: TemplateContent
  /** Base URL of the media store (defaults to the manifest assetBase). */
  assetBase?: string
  /** Optional navigation hook; when omitted the template switches between its own pages. */
  onNavigate?: (href: string) => void
}

export function MorrowTemplate({ page = "home", slug, content = MORROW_CONTENT, assetBase, onNavigate }: MorrowTemplateProps) {
  const [location, setLocation] = React.useState<MorrowLocation>(() => ({ page, slug: slug ?? morrowDefaultSlug(page, content) }))
  React.useEffect(() => {
    setLocation({ page, slug: slug ?? morrowDefaultSlug(page, content) })
  }, [page, slug, content])
  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      setLocation(resolveMorrowRoute(href, content))
    },
    [onNavigate, content],
  )
  const current = location.page
  const currentSlug = location.slug ?? morrowDefaultSlug(current, content)
  return (
    <TemplateProvider content={content} manifest={MORROW_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <MorrowNav activePage={current} />
        <main>
          {current === "home" ? <MorrowHomePage /> : null}
          {current === "about" ? <MorrowAboutPage /> : null}
          {current === "services" ? <MorrowServicesPage /> : null}
          {current === "service-detail" ? <MorrowServiceDetailPage slug={currentSlug} /> : null}
          {current === "work" ? <MorrowWorkPage /> : null}
          {current === "case-detail" ? <MorrowCaseDetailPage slug={currentSlug} /> : null}
          {current === "pricing" ? <MorrowPricingPage /> : null}
          {current === "insights" ? <MorrowInsightsPage /> : null}
          {current === "post-detail" ? <MorrowPostDetailPage slug={currentSlug} /> : null}
          {current === "careers" ? <MorrowCareersPage /> : null}
          {current === "role-detail" ? <MorrowRoleDetailPage slug={currentSlug} /> : null}
          {current === "contact" ? <MorrowContactPage /> : null}
          {current === "privacy" ? <MorrowLegalPage slotId="privacy.doc" /> : null}
          {current === "terms" ? <MorrowLegalPage slotId="terms.doc" /> : null}
          {current === "not-found" ? <MorrowNotFoundPage /> : null}
        </main>
        <MorrowFooter />
      </div>
    </TemplateProvider>
  )
}

export { MORROW_CONTENT } from "./content.ts"
export type {
  MorrowBlock,
  MorrowCase,
  MorrowCaseLabels,
  MorrowCaseMetric,
  MorrowClient,
  MorrowCompareRow,
  MorrowContactForm,
  MorrowContactInfo,
  MorrowCountStat,
  MorrowCta,
  MorrowFaqHeader,
  MorrowFilterLabels,
  MorrowLegalDoc,
  MorrowLink,
  MorrowNavGroup,
  MorrowNavMenu,
  MorrowNewsletter,
  MorrowPerk,
  MorrowPlan,
  MorrowPlans,
  MorrowPlanSwitch,
  MorrowPost,
  MorrowPostLabels,
  MorrowProcess,
  MorrowQuestion,
  MorrowReview,
  MorrowReviewsHeader,
  MorrowRole,
  MorrowRoleLabels,
  MorrowService,
  MorrowServiceLabels,
  MorrowStat,
  MorrowStep,
  MorrowTeamMember,
  MorrowTimeline,
  MorrowTimelinePhase,
  MorrowTopic,
  MorrowValue,
} from "./content.ts"
export { MORROW_MANIFEST } from "./manifest.ts"
