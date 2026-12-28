"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { DentaoAboutPage } from "./about.tsx"
import { DentaoBlogPage, DentaoPostDetailPage } from "./blog.tsx"
import { DentaoFooter, DentaoNav } from "./chrome.tsx"
import { DentaoContactPage, DentaoNotFoundPage } from "./contact.tsx"
import { DENTAO_CONTENT } from "./content.ts"
import { DentaoHomePage } from "./home.tsx"
import { DENTAO_MANIFEST } from "./manifest.ts"
import { dentaoDefaultSlug, resolveDentaoRoute, type DentaoLocation, type DentaoPageId } from "./routes.ts"
import { DentaoServiceDetailPage, DentaoServicesPage } from "./services.tsx"

export {
  DENTAO_PAGE_IDS,
  DENTAO_PAGE_ROUTES,
  DENTAO_PAGE_TITLES,
  dentaoDefaultSlug,
  resolveDentaoRoute,
  type DentaoLocation,
  type DentaoPageId,
} from "./routes.ts"

export interface DentaoTemplateProps {
  page?: DentaoPageId
  slug?: string
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function DentaoTemplate({
  page = "home",
  slug,
  content = DENTAO_CONTENT,
  assetBase,
  onNavigate,
}: DentaoTemplateProps) {
  const [location, setLocation] = React.useState<DentaoLocation>(() => ({
    page,
    slug: slug ?? dentaoDefaultSlug(page, content),
  }))

  React.useEffect(() => {
    setLocation({ page, slug: slug ?? dentaoDefaultSlug(page, content) })
  }, [page, slug, content])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      setLocation(resolveDentaoRoute(href, content))
    },
    [onNavigate, content],
  )

  const current = location.page
  const currentSlug = location.slug ?? dentaoDefaultSlug(current, content)

  return (
    <TemplateProvider content={content} manifest={DENTAO_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <DentaoNav activePage={current} />
        <main>
          {current === "home" ? <DentaoHomePage /> : null}
          {current === "about" ? <DentaoAboutPage /> : null}
          {current === "services" ? <DentaoServicesPage /> : null}
          {current === "service-detail" ? <DentaoServiceDetailPage slug={currentSlug} /> : null}
          {current === "blog" ? <DentaoBlogPage /> : null}
          {current === "post-detail" ? <DentaoPostDetailPage slug={currentSlug} /> : null}
          {current === "contact" ? <DentaoContactPage /> : null}
          {current === "not-found" ? <DentaoNotFoundPage /> : null}
        </main>
        <DentaoFooter />
      </div>
    </TemplateProvider>
  )
}

export { DENTAO_CONTENT } from "./content.ts"
export type {
  DentaoContactChannel,
  DentaoDoctor,
  DentaoPillar,
  DentaoPost,
  DentaoPostSection,
  DentaoService,
  DentaoServiceIncluded,
} from "./content.ts"
export { DENTAO_MANIFEST } from "./manifest.ts"
