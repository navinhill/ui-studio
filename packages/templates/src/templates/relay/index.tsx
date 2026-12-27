"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { RelayFooter, RelayNav } from "./chrome.tsx"
import { RELAY_CONTENT } from "./content.ts"
import { RelayHomePage } from "./home.tsx"
import { RELAY_MANIFEST } from "./manifest.ts"
import { RelayNotFoundPage } from "./not-found.tsx"
import { resolveRelayRoute, type RelayLocation, type RelayPageId } from "./routes.ts"

export interface RelayTemplateProps {
  /** Which page to render: the landing page (`home`) or the standalone 404. */
  page?: RelayPageId
  /** Unused — Relay has no detail routes; kept for parity with the other templates' props. */
  slug?: string
  /** Replaceable content (defaults to the extracted Relay content). */
  content?: TemplateContent
  /** Base URL of the media store (defaults to the manifest assetBase). */
  assetBase?: string
  /** Optional navigation hook; when omitted the template resolves internal routes and anchors itself. */
  onNavigate?: (href: string) => void
}

function preferredScrollBehavior(): ScrollBehavior {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return "auto"
  }
  return "smooth"
}

export function RelayTemplate({ page = "home", content = RELAY_CONTENT, assetBase, onNavigate }: RelayTemplateProps) {
  const [location, setLocation] = React.useState<RelayLocation>(() => ({ page }))
  const pendingAnchor = React.useRef<string | undefined>(undefined)
  const [scrollKey, setScrollKey] = React.useState(0)
  const rootRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    setLocation({ page })
  }, [page, content])

  const handleNavigate = React.useCallback(
    (href: string) => {
      const next = resolveRelayRoute(href, content)
      pendingAnchor.current = next.anchor
      if (onNavigate) onNavigate(href)
      else setLocation(next)
      setScrollKey((value) => value + 1)
    },
    [onNavigate, content],
  )

  const currentPage = location.page

  // Scroll the target anchor (or the top of the template) into view after a navigation.
  React.useEffect(() => {
    if (scrollKey === 0) return
    const root = rootRef.current
    if (!root || currentPage === "not-found") return
    const anchor = pendingAnchor.current
    pendingAnchor.current = undefined
    const behavior = preferredScrollBehavior()
    if (!anchor || anchor === "top") {
      root.scrollIntoView({ behavior, block: "start" })
      return
    }
    const safe = anchor.replace(/[^a-zA-Z0-9_-]/g, "")
    const target = safe ? root.querySelector<HTMLElement>(`[data-relay-anchor="${safe}"]`) : null
    ;(target ?? root).scrollIntoView({ behavior, block: "start" })
  }, [scrollKey, currentPage])

  const showChrome = currentPage !== "not-found"

  return (
    <TemplateProvider content={content} manifest={RELAY_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div ref={rootRef} className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        {showChrome ? <RelayNav /> : null}
        <main className={showChrome ? undefined : "flex min-h-screen flex-col"}>
          {currentPage === "home" ? <RelayHomePage /> : null}
          {currentPage === "not-found" ? <RelayNotFoundPage /> : null}
        </main>
        {showChrome ? <RelayFooter /> : null}
      </div>
    </TemplateProvider>
  )
}

export { RELAY_CONTENT } from "./content.ts"
export type {
  RelayBenefitCard,
  RelayColumn,
  RelayComment,
  RelayCta,
  RelayDiscussionVisual,
  RelayFaq,
  RelayFeature,
  RelayFooterColumn,
  RelayHealthStat,
  RelayHealthVisual,
  RelayLaunchRow,
  RelayLaunchVisual,
  RelayLink,
  RelayMember,
  RelayMenuEntry,
  RelayMenuIcon,
  RelayNotFound,
  RelayPlan,
  RelayProjectEntry,
  RelaySprintRow,
  RelayStatus,
  RelayTask,
  RelayTone,
  RelayWorkspace,
} from "./content.ts"
export { RELAY_MANIFEST } from "./manifest.ts"
export {
  RELAY_ANCHORS,
  RELAY_PAGE_ROUTES,
  RELAY_PAGE_TITLES,
  resolveRelayRoute,
  type RelayLocation,
  type RelayPageId,
} from "./routes.ts"
