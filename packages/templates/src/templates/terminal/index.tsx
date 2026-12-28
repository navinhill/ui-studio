"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { TerminalArticlePage } from "./article.tsx"
import { TerminalFooter, TerminalMenuBar } from "./chrome.tsx"
import { TERMINAL_CONTENT } from "./content.ts"
import { TerminalHomePage } from "./home.tsx"
import { TERMINAL_MANIFEST } from "./manifest.ts"
import { TerminalNotFoundPage } from "./not-found.tsx"
import {
  resolveTerminalRoute,
  terminalArticleBySlug,
  terminalDefaultSlug,
  type TerminalLocation,
  type TerminalPageId,
} from "./routes.ts"
import { TerminalWritingPage } from "./writing.tsx"

export {
  TERMINAL_PAGE_ROUTES,
  TERMINAL_PAGE_TITLES,
  resolveTerminalRoute,
  terminalArticleBySlug,
  terminalDefaultSlug,
  type TerminalLocation,
  type TerminalPageId,
} from "./routes.ts"

export interface TerminalTemplateProps {
  page?: TerminalPageId
  slug?: string
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function TerminalTemplate({
  page = "home",
  slug,
  content = TERMINAL_CONTENT,
  assetBase,
  onNavigate,
}: TerminalTemplateProps) {
  const [location, setLocation] = React.useState<TerminalLocation>(() => ({
    page,
    slug: slug ?? terminalDefaultSlug(page, content),
  }))

  React.useEffect(() => {
    setLocation({ page, slug: slug ?? terminalDefaultSlug(page, content) })
  }, [page, slug, content])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      const next = resolveTerminalRoute(href, content)
      setLocation(next)
      if (next.anchor) {
        window.requestAnimationFrame(() => {
          document.getElementById(next.anchor!)?.scrollIntoView({ behavior: "smooth", block: "start" })
        })
      }
    },
    [onNavigate, content],
  )

  const currentSlug = location.slug ?? terminalDefaultSlug(location.page, content)
  const article = location.page === "article" ? terminalArticleBySlug(currentSlug, content) : undefined

  return (
    <TemplateProvider content={content} manifest={TERMINAL_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div id="terminal-top" className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <TerminalMenuBar activePage={location.page} />
        <main>
          {location.page === "home" ? <TerminalHomePage /> : null}
          {location.page === "writing" ? <TerminalWritingPage /> : null}
          {location.page === "article" ? (
            article ? <TerminalArticlePage article={article} /> : <TerminalNotFoundPage />
          ) : null}
          {location.page === "not-found" ? <TerminalNotFoundPage /> : null}
        </main>
        <TerminalFooter />
      </div>
    </TemplateProvider>
  )
}

export { TERMINAL_CONTENT } from "./content.ts"
export type {
  TerminalArticle,
  TerminalArticleSection,
  TerminalClientItem,
  TerminalCommandLinkItem,
  TerminalEraItem,
  TerminalHistoryItem,
  TerminalPhotoItem,
  TerminalProjectItem,
} from "./content.ts"
export { TERMINAL_MANIFEST } from "./manifest.ts"
