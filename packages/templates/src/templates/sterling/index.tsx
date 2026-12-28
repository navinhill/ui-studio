"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { SterlingFooter, SterlingNav } from "./chrome.tsx"
import { STERLING_CONTENT } from "./content.ts"
import { STERLING_MANIFEST } from "./manifest.ts"
import {
  SterlingAboutPage,
  SterlingBlogDetailPage,
  SterlingBlogsPage,
  SterlingCaseStudiesPage,
  SterlingCaseStudyDetailPage,
  SterlingContactPage,
  SterlingHomePage,
  SterlingNotFoundPage,
  SterlingServicesPage,
} from "./pages.tsx"
import { resolveSterlingRoute, sterlingDefaultSlug, type SterlingLocation, type SterlingPageId } from "./routes.ts"

export {
  STERLING_PAGE_IDS,
  STERLING_PAGE_ROUTES,
  STERLING_PAGE_TITLES,
  resolveSterlingRoute,
  sterlingDefaultSlug,
  type SterlingLocation,
  type SterlingPageId,
} from "./routes.ts"

export interface SterlingTemplateProps {
  page?: SterlingPageId
  slug?: string
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function SterlingTemplate({
  page = "home",
  slug,
  content = STERLING_CONTENT,
  assetBase,
  onNavigate,
}: SterlingTemplateProps) {
  const [location, setLocation] = React.useState<SterlingLocation>(() => ({
    page,
    slug: slug ?? sterlingDefaultSlug(page, content),
  }))

  React.useEffect(() => {
    setLocation({ page, slug: slug ?? sterlingDefaultSlug(page, content) })
  }, [page, slug, content])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      setLocation(resolveSterlingRoute(href, content))
    },
    [onNavigate, content],
  )

  const current = location.page
  const currentSlug = location.slug ?? sterlingDefaultSlug(current, content)

  return (
    <TemplateProvider content={content} manifest={STERLING_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <SterlingNav activePage={current} />
        <main>
          {current === "home" ? <SterlingHomePage /> : null}
          {current === "about" ? <SterlingAboutPage /> : null}
          {current === "services" ? <SterlingServicesPage /> : null}
          {current === "case-studies" ? <SterlingCaseStudiesPage /> : null}
          {current === "case-study-detail" ? <SterlingCaseStudyDetailPage slug={currentSlug} /> : null}
          {current === "blogs" ? <SterlingBlogsPage /> : null}
          {current === "blog-detail" ? <SterlingBlogDetailPage slug={currentSlug} /> : null}
          {current === "contact" ? <SterlingContactPage /> : null}
          {current === "not-found" ? <SterlingNotFoundPage /> : null}
        </main>
        <SterlingFooter />
      </div>
    </TemplateProvider>
  )
}

export { STERLING_CONTENT } from "./content.ts"
export type {
  SterlingBlogPost,
  SterlingCaseStudy,
  SterlingLink,
  SterlingOfficeChannel,
  SterlingService,
  SterlingStat,
  SterlingTeamMember,
  SterlingValue,
} from "./content.ts"
export { STERLING_MANIFEST } from "./manifest.ts"
