"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { KalmoCartProvider, KalmoFooter, KalmoNav } from "./chrome.tsx"
import { KALMO_CONTENT } from "./content.ts"
import { KALMO_MANIFEST } from "./manifest.ts"
import {
  KalmoAboutPage,
  KalmoContactPage,
  KalmoHomePage,
  KalmoInfoPage,
  KalmoJournalDetailPage,
  KalmoJournalPage,
  KalmoNotFoundPage,
  KalmoProductDetailPage,
  KalmoRoomsPage,
  KalmoShopPage,
} from "./pages.tsx"
import { kalmoDefaultSlug, resolveKalmoRoute, type KalmoLocation, type KalmoPageId } from "./routes.ts"

export {
  KALMO_PAGE_IDS,
  KALMO_PAGE_ROUTES,
  KALMO_PAGE_TITLES,
  kalmoDefaultSlug,
  resolveKalmoRoute,
  type KalmoLocation,
  type KalmoPageId,
} from "./routes.ts"

export interface KalmoTemplateProps {
  page?: KalmoPageId
  slug?: string
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function KalmoTemplate({
  page = "home",
  slug,
  content = KALMO_CONTENT,
  assetBase,
  onNavigate,
}: KalmoTemplateProps) {
  const [location, setLocation] = React.useState<KalmoLocation>(() => ({
    page,
    slug: slug ?? kalmoDefaultSlug(page, content),
  }))

  React.useEffect(() => {
    setLocation({ page, slug: slug ?? kalmoDefaultSlug(page, content) })
  }, [page, slug, content])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      setLocation(resolveKalmoRoute(href, content))
    },
    [onNavigate, content],
  )

  const current = location.page
  const currentSlug = location.slug ?? kalmoDefaultSlug(current, content)

  return (
    <TemplateProvider content={content} manifest={KALMO_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <KalmoCartProvider>
        <div className="min-h-screen bg-background font-sans text-foreground antialiased">
          <ScrollProgress />
          <KalmoNav activePage={current} />
          <main>
            {current === "home" ? <KalmoHomePage /> : null}
            {current === "shop" ? <KalmoShopPage /> : null}
            {current === "product-detail" ? <KalmoProductDetailPage slug={currentSlug} /> : null}
            {current === "rooms" ? <KalmoRoomsPage slug={currentSlug} /> : null}
            {current === "journal" ? <KalmoJournalPage /> : null}
            {current === "journal-detail" ? <KalmoJournalDetailPage slug={currentSlug} /> : null}
            {current === "about" ? <KalmoAboutPage /> : null}
            {current === "contact" ? <KalmoContactPage /> : null}
            {current === "info" ? <KalmoInfoPage slug={currentSlug} /> : null}
            {current === "not-found" ? <KalmoNotFoundPage /> : null}
          </main>
          <KalmoFooter />
        </div>
      </KalmoCartProvider>
    </TemplateProvider>
  )
}

export { KALMO_CONTENT } from "./content.ts"
export type {
  KalmoHeroSlide,
  KalmoInfoDoc,
  KalmoJournalArticle,
  KalmoLink,
  KalmoProduct,
  KalmoRoom,
  KalmoRule,
  KalmoWorkshop,
} from "./content.ts"
export { KALMO_MANIFEST } from "./manifest.ts"
