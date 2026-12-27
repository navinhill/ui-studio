"use client"

import * as React from "react"
import { Grain, PixelWipe, ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { MorphAboutPage } from "./about.tsx"
import { MorphFooter, MorphNav, scrollToTop } from "./chrome.tsx"
import { MorphContactPage } from "./contact.tsx"
import { MORPH_CONTENT } from "./content.ts"
import { MorphGuidePage } from "./guide.tsx"
import { MorphHomePage } from "./home.tsx"
import { MORPH_MANIFEST } from "./manifest.ts"
import { MorphNotFoundPage } from "./not-found.tsx"
import { MorphWorkDetailPage } from "./work-detail.tsx"
import { MorphWorkPage } from "./work.tsx"
import {
  morphDefaultSlug,
  morphWorkBySlug,
  resolveMorphRoute,
  type MorphLocation,
  type MorphPageId,
} from "./routes.ts"

export {
  MORPH_PAGE_ROUTES,
  MORPH_PAGE_TITLES,
  morphDefaultSlug,
  morphWorkBySlug,
  resolveMorphRoute,
  type MorphLocation,
  type MorphPageId,
} from "./routes.ts"

export interface MorphTemplateProps {
  /** Which page to render. */
  page?: MorphPageId
  /** Case-study slug for \`work-detail\`; defaults to the first item in content. */
  slug?: string
  /** Replaceable content (defaults to the extracted Morph content). */
  content?: TemplateContent
  /** Base URL of the media store (defaults to the manifest assetBase). */
  assetBase?: string
  /** Optional navigation hook; when omitted the template switches between its own pages with a pixel wipe. */
  onNavigate?: (href: string) => void
}

export function MorphTemplate({ page = "home", slug, content = MORPH_CONTENT, assetBase, onNavigate }: MorphTemplateProps) {
  const [location, setLocation] = React.useState<MorphLocation>(() => ({ page, slug: slug ?? morphDefaultSlug(page, content) }))
  const [wipeActive, setWipeActive] = React.useState(false)
  const pendingRef = React.useRef<MorphLocation | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    setLocation({ page, slug: slug ?? morphDefaultSlug(page, content) })
  }, [page, slug, content])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      const next = resolveMorphRoute(href, content)
      const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      if (reduce) {
        pendingRef.current = null
        setLocation(next)
        setWipeActive(false)
        scrollToTop(rootRef.current, "auto")
        return
      }
      pendingRef.current = next
      setWipeActive(true)
    },
    [onNavigate, content],
  )

  const handleCovered = React.useCallback(() => {
    const next = pendingRef.current
    if (!next) return
    pendingRef.current = null
    setLocation(next)
    scrollToTop(rootRef.current, "auto")
    setWipeActive(false)
  }, [])

  const current = location.page
  const currentSlug = location.slug ?? morphDefaultSlug(current, content)
  const work = current === "work-detail" ? morphWorkBySlug(currentSlug, content) : undefined

  return (
    <TemplateProvider content={content} manifest={MORPH_MANIFEST} assetBase={assetBase} onNavigate={handleNavigate}>
      <div className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <Grain fixed opacity={0.09} density={0.14} fps={12} scale={1.4} frames={6} blend="overlay" className="z-[70]" />
        <div ref={rootRef} className="relative">
          <MorphNav />
          <main>
            {current === "home" ? <MorphHomePage /> : null}
            {current === "work" ? <MorphWorkPage /> : null}
            {current === "work-detail" ? work ? <MorphWorkDetailPage work={work} /> : <MorphNotFoundPage /> : null}
            {current === "about" ? <MorphAboutPage /> : null}
            {current === "guide" ? <MorphGuidePage /> : null}
            {current === "contact" ? <MorphContactPage /> : null}
            {current === "not-found" ? <MorphNotFoundPage /> : null}
          </main>
          <MorphFooter />
        </div>
        <PixelWipe active={wipeActive} cols={6} spread={0.42} hold={0.12} color="var(--highlight)" onCovered={handleCovered} zIndex={80} />
      </div>
    </TemplateProvider>
  )
}

export { MORPH_CONTENT } from "./content.ts"
export type {
  MorphClock,
  MorphClockLocation,
  MorphContactGroup,
  MorphDetailLabels,
  MorphExperienceRow,
  MorphFooter,
  MorphFooterColumn,
  MorphGuideBlock,
  MorphGuideChapter,
  MorphLink,
  MorphPile,
  MorphShape,
  MorphStep,
  MorphSticker,
  MorphStickerIcon,
  MorphStickerTone,
  MorphWork,
  MorphWorkCaseBlock,
  MorphWorkImage,
  MorphWorkProcessStep,
  MorphWorkResult,
  MorphYoursNext,
} from "./content.ts"
export { MORPH_MANIFEST } from "./manifest.ts"