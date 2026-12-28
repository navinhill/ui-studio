"use client"

import * as React from "react"
import { ScrollProgress } from "@navin_hill/ui-studio-motion/react"

import { TemplateProvider } from "../../react.tsx"
import type { TemplateContent } from "../../schema.ts"
import { ListeningRoomFooter, ListeningRoomNav } from "./chrome.tsx"
import { LISTENING_ROOM_CONTENT } from "./content.ts"
import { ListeningRoomGuidePage } from "./guide.tsx"
import { ListeningRoomHomePage } from "./home.tsx"
import { LISTENING_ROOM_MANIFEST } from "./manifest.ts"
import { ListeningRoomNotFoundPage } from "./not-found.tsx"
import {
  resolveListeningRoomRoute,
  type ListeningRoomLocation,
  type ListeningRoomPageId,
} from "./routes.ts"

export {
  LISTENING_ROOM_PAGE_ROUTES,
  LISTENING_ROOM_PAGE_TITLES,
  resolveListeningRoomRoute,
  type ListeningRoomLocation,
  type ListeningRoomPageId,
} from "./routes.ts"

export interface ListeningRoomTemplateProps {
  page?: ListeningRoomPageId
  content?: TemplateContent
  assetBase?: string
  onNavigate?: (href: string) => void
}

export function ListeningRoomTemplate({
  page = "home",
  content = LISTENING_ROOM_CONTENT,
  assetBase,
  onNavigate,
}: ListeningRoomTemplateProps) {
  const [location, setLocation] = React.useState<ListeningRoomLocation>({ page })

  React.useEffect(() => {
    setLocation((current) => (current.page === page ? current : { page }))
  }, [page])

  const handleNavigate = React.useCallback(
    (href: string) => {
      if (onNavigate) {
        onNavigate(href)
        return
      }
      const next = resolveListeningRoomRoute(href)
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
    <TemplateProvider
      content={content}
      manifest={LISTENING_ROOM_MANIFEST}
      assetBase={assetBase}
      onNavigate={handleNavigate}
    >
      <div id="listening-room-top" className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <ListeningRoomNav />
        <main>
          {location.page === "home" ? <ListeningRoomHomePage /> : null}
          {location.page === "guide" ? <ListeningRoomGuidePage /> : null}
          {location.page === "not-found" ? <ListeningRoomNotFoundPage /> : null}
        </main>
        <ListeningRoomFooter />
      </div>
    </TemplateProvider>
  )
}

export { LISTENING_ROOM_CONTENT } from "./content.ts"
export type {
  ListeningRoomGuideStep,
  ListeningRoomPressQuote,
  ListeningRoomRecord,
  ListeningRoomShow,
  ListeningRoomShowStatus,
  ListeningRoomStreamingLink,
} from "./content.ts"
export { LISTENING_ROOM_MANIFEST } from "./manifest.ts"
