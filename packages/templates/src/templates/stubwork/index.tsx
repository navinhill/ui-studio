"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { StubworkFooter, StubworkNav } from "./chrome.tsx"
import { STUBWORK_CONTENT } from "./content.ts"
import { StubworkDesignSystemPage } from "./design-system.tsx"
import { StubworkHomePage } from "./home.tsx"
import { STUBWORK_MANIFEST } from "./manifest.ts"
import { StubworkNotFoundPage } from "./not-found.tsx"
import {
  resolveStubworkRoute,
  stubworkDefaultSlug,
  stubworkWorkBySlug,
  type StubworkLocation,
  type StubworkPageId,
} from "./routes.ts"
import { StubworkStudioPage } from "./studio.tsx"
import { StubworkWorkDetailPage } from "./work-detail.tsx"
import { StubworkWorkPage } from "./work.tsx"

export {
  STUBWORK_PAGE_ROUTES,
  STUBWORK_PAGE_TITLES,
  resolveStubworkRoute,
  stubworkDefaultSlug,
  stubworkWorkBySlug,
  type StubworkLocation,
  type StubworkPageId,
} from "./routes.ts"

export interface StubworkTemplateProps {
  page?: StubworkPageId
  slug?: string
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function StubworkTemplate({
  page = "home",
  slug,
  content = STUBWORK_CONTENT,
  assetBase,
  onNavigate,
}: StubworkTemplateProps) {
  const [location, setLocation] = React.useState<StubworkLocation>(() => ({
    page,
    slug: slug ?? stubworkDefaultSlug(page, content),
  }))

  React.useEffect(() => {
    setLocation({ page, slug: slug ?? stubworkDefaultSlug(page, content) })
  }, [page, slug, content])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      const next = resolveStubworkRoute(href, content)
      setLocation(next)
    },
    [onNavigate, content],
  )

  const current = location.page
  const currentSlug = location.slug ?? stubworkDefaultSlug(current, content)
  const job = current === "work-detail" ? stubworkWorkBySlug(currentSlug, content) : undefined

  return (
    <TemplateProvider content={content} manifest={STUBWORK_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <StubworkNav activePage={current} />
        <main>
          {current === "home" ? <StubworkHomePage /> : null}
          {current === "work" ? <StubworkWorkPage /> : null}
          {current === "work-detail" ? (
            job ? <StubworkWorkDetailPage job={job} /> : <StubworkNotFoundPage />
          ) : null}
          {current === "studio" ? <StubworkStudioPage /> : null}
          {current === "design-system" ? <StubworkDesignSystemPage /> : null}
          {current === "not-found" ? <StubworkNotFoundPage /> : null}
        </main>
        <StubworkFooter />
      </div>
    </TemplateProvider>
  )
}

export { STUBWORK_CONTENT } from "./content.ts"
export type {
  StubworkJob,
  StubworkMetric,
  StubworkOutcome,
  StubworkService,
  StubworkStep,
  StubworkTeamMember,
} from "./content.ts"
export { STUBWORK_MANIFEST } from "./manifest.ts"
