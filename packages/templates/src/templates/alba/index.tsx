"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { AlbaFooter, AlbaNav } from "./chrome.tsx"
import { ALBA_CONTENT } from "./content.ts"
import { AlbaHomePage } from "./home.tsx"
import { AlbaJournalDetailPage, AlbaJournalPage } from "./journal.tsx"
import { ALBA_MANIFEST } from "./manifest.ts"
import { AlbaProjectDetailPage, AlbaProjectsPage } from "./projects.tsx"
import { albaDefaultSlug, resolveAlbaRoute, type AlbaLocation, type AlbaPageId } from "./routes.ts"
import { AlbaContactPage, AlbaNotFoundPage, AlbaPrivacyPage, AlbaStudioPage } from "./studio.tsx"

export {
  ALBA_PAGE_IDS,
  ALBA_PAGE_ROUTES,
  ALBA_PAGE_TITLES,
  albaDefaultSlug,
  resolveAlbaRoute,
  type AlbaLocation,
  type AlbaPageId,
} from "./routes.ts"

export interface AlbaTemplateProps {
  page?: AlbaPageId
  slug?: string
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function AlbaTemplate({
  page = "home",
  slug,
  content = ALBA_CONTENT,
  assetBase,
  onNavigate,
}: AlbaTemplateProps) {
  const [location, setLocation] = React.useState<AlbaLocation>(() => ({
    page,
    slug: slug ?? albaDefaultSlug(page, content),
  }))

  React.useEffect(() => {
    setLocation({ page, slug: slug ?? albaDefaultSlug(page, content) })
  }, [page, slug, content])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      setLocation(resolveAlbaRoute(href, content))
    },
    [onNavigate, content],
  )

  const current = location.page
  const currentSlug = location.slug ?? albaDefaultSlug(current, content)

  return (
    <TemplateProvider content={content} manifest={ALBA_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <AlbaNav activePage={current} />
        <main>
          {current === "home" ? <AlbaHomePage /> : null}
          {current === "projects" ? <AlbaProjectsPage /> : null}
          {current === "project-detail" ? <AlbaProjectDetailPage slug={currentSlug} /> : null}
          {current === "journal" ? <AlbaJournalPage /> : null}
          {current === "journal-detail" ? <AlbaJournalDetailPage slug={currentSlug} /> : null}
          {current === "studio" ? <AlbaStudioPage /> : null}
          {current === "contact" ? <AlbaContactPage /> : null}
          {current === "privacy" ? <AlbaPrivacyPage /> : null}
          {current === "not-found" ? <AlbaNotFoundPage /> : null}
        </main>
        <AlbaFooter />
      </div>
    </TemplateProvider>
  )
}

export { ALBA_CONTENT } from "./content.ts"
export type {
  AlbaEssay,
  AlbaEssaySection,
  AlbaOffice,
  AlbaPrinciple,
  AlbaPrivacyClause,
  AlbaProject,
  AlbaStat,
} from "./content.ts"
export { ALBA_MANIFEST } from "./manifest.ts"
