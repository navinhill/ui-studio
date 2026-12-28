"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { FormaFooter, FormaNav } from "./chrome.tsx"
import { FORMA_CONTENT } from "./content.ts"
import { FormaHomePage } from "./home.tsx"
import { FORMA_MANIFEST } from "./manifest.ts"
import { FormaNotFoundPage } from "./not-found.tsx"
import {
  formaDefaultSlug,
  formaWorkBySlug,
  resolveFormaRoute,
  type FormaLocation,
  type FormaPageId,
} from "./routes.ts"
import { FormaWorkDetailPage } from "./work-detail.tsx"
import { FormaWorkPage } from "./work.tsx"

export {
  FORMA_PAGE_ROUTES,
  FORMA_PAGE_TITLES,
  formaDefaultSlug,
  formaWorkBySlug,
  resolveFormaRoute,
  type FormaLocation,
  type FormaPageId,
} from "./routes.ts"

export interface FormaTemplateProps {
  page?: FormaPageId
  slug?: string
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function FormaTemplate({
  page = "home",
  slug,
  content = FORMA_CONTENT,
  assetBase,
  onNavigate,
}: FormaTemplateProps) {
  const [location, setLocation] = React.useState<FormaLocation>(() => ({
    page,
    slug: slug ?? formaDefaultSlug(page, content),
  }))

  React.useEffect(() => {
    setLocation({ page, slug: slug ?? formaDefaultSlug(page, content) })
  }, [page, slug, content])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      const next = resolveFormaRoute(href, content)
      setLocation(next)
      if (next.anchor) {
        window.requestAnimationFrame(() => {
          document.getElementById(next.anchor!)?.scrollIntoView({ behavior: "smooth", block: "start" })
        })
      }
    },
    [onNavigate, content],
  )

  const currentSlug = location.slug ?? formaDefaultSlug(location.page, content)
  const work = location.page === "work-detail" ? formaWorkBySlug(currentSlug, content) : undefined

  return (
    <TemplateProvider content={content} manifest={FORMA_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div id="forma-top" className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <FormaNav activePage={location.page} />
        <main>
          {location.page === "home" ? <FormaHomePage /> : null}
          {location.page === "work" ? <FormaWorkPage /> : null}
          {location.page === "work-detail" ? (
            work ? <FormaWorkDetailPage work={work} /> : <FormaNotFoundPage />
          ) : null}
          {location.page === "not-found" ? <FormaNotFoundPage /> : null}
        </main>
        <FormaFooter />
      </div>
    </TemplateProvider>
  )
}

export { FORMA_CONTENT } from "./content.ts"
export type { FormaExperienceItem, FormaProcessStep, FormaWorkItem } from "./content.ts"
export { FORMA_MANIFEST } from "./manifest.ts"
