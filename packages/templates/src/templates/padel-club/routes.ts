import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { PADEL_CLUB_CONTENT } from "./content.ts"
import type { PadelCoachProfile, PadelEvent, PadelLegalDoc } from "./content.ts"

export type PadelClubPageId =
  | "home"
  | "courts"
  | "coaching"
  | "coaches"
  | "coach-detail"
  | "memberships"
  | "events"
  | "event-detail"
  | "about"
  | "visit"
  | "legal"
  | "not-found"

/** Route patterns per page. Detail pages use `:slug` (see `resolvePadelClubRoute`). */
export const PADEL_CLUB_PAGE_ROUTES: Record<PadelClubPageId, string> = {
  home: "/",
  courts: "/courts",
  coaching: "/coaching",
  coaches: "/coach",
  "coach-detail": "/coach/:slug",
  memberships: "/memberships",
  events: "/event",
  "event-detail": "/event/:slug",
  about: "/about",
  visit: "/visit",
  legal: "/legal/:slug",
  "not-found": "/404",
}

export const PADEL_CLUB_PAGE_TITLES: Record<PadelClubPageId, string> = {
  home: "Home",
  courts: "Courts",
  coaching: "Coaching",
  coaches: "Coaches",
  "coach-detail": "Coach detail",
  memberships: "Memberships",
  events: "Events",
  "event-detail": "Event detail",
  about: "About",
  visit: "Visit",
  legal: "Legal",
  "not-found": "404",
}

export interface PadelClubLocation {
  page: PadelClubPageId
  slug?: string
}

/** First item of the collection backing a detail page — the default `slug` when none is given. */
export function padelClubDefaultSlug(page: PadelClubPageId, content: TemplateContent = PADEL_CLUB_CONTENT): string | undefined {
  if (page === "coach-detail") return slotList<PadelCoachProfile>(content, "coachDetail.coaches")[0]?.slug
  if (page === "event-detail") return slotList<PadelEvent>(content, "events.items")[0]?.slug
  if (page === "legal") return slotList<PadelLegalDoc>(content, "legal.documents")[0]?.slug
  return undefined
}

/** Resolve an internal href to a page + slug. Unknown paths land on `not-found`. */
export function resolvePadelClubRoute(href: string, content: TemplateContent = PADEL_CLUB_CONTENT): PadelClubLocation {
  const rawPath = href.split("#")[0] ?? href
  const path = rawPath.split("?")[0] ?? "/"
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path
  if (clean === "/" || clean === "") return { page: "home" }
  if (clean === "/404") return { page: "not-found" }
  const staticRoutes: Record<string, PadelClubPageId> = {
    "/courts": "courts",
    "/coaching": "coaching",
    "/coach": "coaches",
    "/memberships": "memberships",
    "/event": "events",
    "/about": "about",
    "/visit": "visit",
  }
  const staticMatch = staticRoutes[clean]
  if (staticMatch) return { page: staticMatch }
  const parts = clean.split("/").filter(Boolean)
  if (parts.length === 2) {
    const [section, rawSlug] = parts
    const slug = decodeURIComponent(rawSlug ?? "")
    if (section === "coach") return { page: "coach-detail", slug }
    if (section === "event") return { page: "event-detail", slug }
    if (section === "legal") {
      // Unknown legal slugs fall back to the empty legal item, matching the source site (/legal/:lfnt3uRpv).
      const known = slotList<PadelLegalDoc>(content, "legal.documents").some((doc) => doc.slug === slug)
      return { page: "legal", slug: known ? slug : "" }
    }
  }
  return { page: "not-found" }
}