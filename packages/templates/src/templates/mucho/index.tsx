"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { MuchoFooter, MuchoNav } from "./chrome.tsx"
import { MUCHO_CONTENT } from "./content.ts"
import { MuchoHomePage } from "./home.tsx"
import { MuchoPrivacyPage, MuchoTermsPage } from "./legal.tsx"
import { MUCHO_MANIFEST } from "./manifest.ts"
import { MuchoNotFoundPage } from "./not-found.tsx"
import { resolveMuchoRoute, type MuchoLocation, type MuchoPageId } from "./routes.ts"

export {
  MUCHO_PAGE_ROUTES,
  MUCHO_PAGE_TITLES,
  resolveMuchoRoute,
  type MuchoLocation,
  type MuchoPageId,
} from "./routes.ts"

export interface MuchoTemplateProps {
  page?: MuchoPageId
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function MuchoTemplate({
  page = "home",
  content = MUCHO_CONTENT,
  assetBase,
  onNavigate,
}: MuchoTemplateProps) {
  const [location, setLocation] = React.useState<MuchoLocation>({ page })

  React.useEffect(() => {
    setLocation((current) => (current.page === page ? current : { page }))
  }, [page])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      const next = resolveMuchoRoute(href)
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
    <TemplateProvider content={content} manifest={MUCHO_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div id="mucho-top" className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <MuchoNav />
        <main>
          {location.page === "home" ? <MuchoHomePage /> : null}
          {location.page === "privacy" ? <MuchoPrivacyPage /> : null}
          {location.page === "terms" ? <MuchoTermsPage /> : null}
          {location.page === "not-found" ? <MuchoNotFoundPage /> : null}
        </main>
        <MuchoFooter />
      </div>
    </TemplateProvider>
  )
}

export { MUCHO_CONTENT } from "./content.ts"
export type {
  MuchoFaqItem,
  MuchoLegalSection,
  MuchoLocationItem,
  MuchoMenuCategoryId,
  MuchoMenuItem,
  MuchoSocialItem,
} from "./content.ts"
export { MUCHO_MANIFEST } from "./manifest.ts"
