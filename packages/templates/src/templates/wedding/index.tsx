"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { WeddingFooter, WeddingNav } from "./chrome.tsx"
import { WEDDING_CONTENT } from "./content.ts"
import { WeddingDesignSystemPage } from "./design-system.tsx"
import { WeddingHomePage } from "./home.tsx"
import { WEDDING_MANIFEST } from "./manifest.ts"
import { WeddingNotFoundPage } from "./not-found.tsx"
import { resolveWeddingRoute, type WeddingLocation, type WeddingPageId } from "./routes.ts"

export {
  WEDDING_PAGE_ROUTES,
  WEDDING_PAGE_TITLES,
  resolveWeddingRoute,
  type WeddingLocation,
  type WeddingPageId,
} from "./routes.ts"

export interface WeddingTemplateProps {
  page?: WeddingPageId
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function WeddingTemplate({
  page = "home",
  content = WEDDING_CONTENT,
  assetBase,
  onNavigate,
}: WeddingTemplateProps) {
  const [location, setLocation] = React.useState<WeddingLocation>({ page })

  React.useEffect(() => {
    setLocation((current) => (current.page === page ? current : { page }))
  }, [page])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      const next = resolveWeddingRoute(href)
      setLocation(next)
      if (next.anchor) {
        window.requestAnimationFrame(() => {
          document.getElementById(next.anchor!)?.scrollIntoView({ behavior: "smooth", block: "start" })
        })
      }
    },
    [onNavigate],
  )

  return (
    <TemplateProvider content={content} manifest={WEDDING_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div id="wedding-top" className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <WeddingNav />
        <main>
          {location.page === "home" ? <WeddingHomePage /> : null}
          {location.page === "design-system" ? <WeddingDesignSystemPage /> : null}
          {location.page === "not-found" ? <WeddingNotFoundPage /> : null}
        </main>
        <WeddingFooter />
      </div>
    </TemplateProvider>
  )
}

export { WEDDING_CONTENT } from "./content.ts"
export type {
  WeddingFaqItem,
  WeddingHotelItem,
  WeddingScheduleItem,
  WeddingSwatch,
} from "./content.ts"
export { WEDDING_MANIFEST } from "./manifest.ts"
