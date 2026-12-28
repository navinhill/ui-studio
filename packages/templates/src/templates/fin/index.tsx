"use client"

import * as React from "react"
import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { FinFooter, FinNav } from "./chrome.tsx"
import { FIN_CONTENT } from "./content.ts"
import { FinHomePage } from "./home.tsx"
import { FIN_MANIFEST } from "./manifest.ts"
import { FinNotFoundPage } from "./not-found.tsx"
import { resolveFinRoute, type FinLocation, type FinPageId } from "./routes.ts"

export {
  FIN_PAGE_ROUTES,
  FIN_PAGE_TITLES,
  resolveFinRoute,
  type FinLocation,
  type FinPageId,
} from "./routes.ts"

export interface FinTemplateProps {
  page?: FinPageId
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function FinTemplate({
  page = "home",
  content = FIN_CONTENT,
  assetBase,
  onNavigate,
}: FinTemplateProps) {
  const [location, setLocation] = React.useState<FinLocation>({ page })

  React.useEffect(() => {
    setLocation((current) => (current.page === page ? current : { page }))
  }, [page])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      const next = resolveFinRoute(href)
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
    <TemplateProvider content={content} manifest={FIN_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div id="fin-top" className="min-h-screen bg-background font-sans text-foreground antialiased">
        <FinNav />
        <main>
          {location.page === "home" ? <FinHomePage /> : null}
          {location.page === "not-found" ? <FinNotFoundPage /> : null}
        </main>
        <FinFooter />
      </div>
    </TemplateProvider>
  )
}

export { FIN_CONTENT } from "./content.ts"
export type {
  FinFeatureCard,
  FinFounder,
  FinHighlight,
  FinImpactRow,
  FinInfraStat,
  FinMetric,
  FinTestimonial,
} from "./content.ts"
export { FIN_MANIFEST } from "./manifest.ts"
