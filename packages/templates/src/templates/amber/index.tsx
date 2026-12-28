"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { AmberAboutPage } from "./about.tsx"
import { AmberFooter, AmberNav } from "./chrome.tsx"
import { AmberContactPage } from "./contact.tsx"
import { AMBER_CONTENT } from "./content.ts"
import { AmberHomePage } from "./home.tsx"
import { AMBER_MANIFEST } from "./manifest.ts"
import { AmberNotFoundPage } from "./not-found.tsx"
import { AmberProjectDetailPage } from "./project-detail.tsx"
import { AmberProjectsPage } from "./projects.tsx"
import {
  amberDefaultSlug,
  amberProjectBySlug,
  resolveAmberRoute,
  type AmberLocation,
  type AmberPageId,
} from "./routes.ts"

export {
  AMBER_PAGE_ROUTES,
  AMBER_PAGE_TITLES,
  amberDefaultSlug,
  amberProjectBySlug,
  resolveAmberRoute,
  type AmberLocation,
  type AmberPageId,
} from "./routes.ts"

export interface AmberTemplateProps {
  page?: AmberPageId
  slug?: string
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function AmberTemplate({
  page = "home",
  slug,
  content = AMBER_CONTENT,
  assetBase,
  onNavigate,
}: AmberTemplateProps) {
  const [location, setLocation] = React.useState<AmberLocation>(() => ({
    page,
    slug: slug ?? amberDefaultSlug(page, content),
  }))

  React.useEffect(() => {
    setLocation({ page, slug: slug ?? amberDefaultSlug(page, content) })
  }, [page, slug, content])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      const next = resolveAmberRoute(href, content)
      setLocation(next)
    },
    [onNavigate, content],
  )

  const current = location.page
  const currentSlug = location.slug ?? amberDefaultSlug(current, content)
  const project = current === "project-detail" ? amberProjectBySlug(currentSlug, content) : undefined

  return (
    <TemplateProvider content={content} manifest={AMBER_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <AmberNav activePage={current} />
        <main>
          {current === "home" ? <AmberHomePage /> : null}
          {current === "projects" ? <AmberProjectsPage /> : null}
          {current === "project-detail" ? (
            project ? <AmberProjectDetailPage project={project} /> : <AmberNotFoundPage />
          ) : null}
          {current === "about" ? <AmberAboutPage /> : null}
          {current === "contact" ? <AmberContactPage /> : null}
          {current === "not-found" ? <AmberNotFoundPage /> : null}
        </main>
        <AmberFooter />
      </div>
    </TemplateProvider>
  )
}

export { AMBER_CONTENT } from "./content.ts"
export type {
  AmberAward,
  AmberCredit,
  AmberFaqItem,
  AmberProject,
  AmberStat,
  AmberTeamMember,
} from "./content.ts"
export { AMBER_MANIFEST } from "./manifest.ts"
