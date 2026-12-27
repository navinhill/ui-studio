import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { MORROW_CONTENT } from "./content.ts"
import type { MorrowCase, MorrowPost, MorrowRole, MorrowService } from "./content.ts"

export const MORROW_PAGE_IDS = [
  "home",
  "about",
  "services",
  "service-detail",
  "work",
  "case-detail",
  "pricing",
  "insights",
  "post-detail",
  "careers",
  "role-detail",
  "contact",
  "privacy",
  "terms",
  "not-found",
] as const

export type MorrowPageId = (typeof MORROW_PAGE_IDS)[number]

/** Route pattern per page. Detail pages use `:slug` (see `resolveMorrowRoute`). */
export const MORROW_PAGE_ROUTES: Record<MorrowPageId, string> = {
  home: "/",
  about: "/about",
  services: "/services",
  "service-detail": "/services/:slug",
  work: "/work",
  "case-detail": "/work/:slug",
  pricing: "/pricing",
  insights: "/insights",
  "post-detail": "/insights/:slug",
  careers: "/careers",
  "role-detail": "/careers/:slug",
  contact: "/contact",
  privacy: "/privacy",
  terms: "/terms",
  "not-found": "/404",
}

export const MORROW_PAGE_TITLES: Record<MorrowPageId, string> = {
  home: "Home",
  about: "About",
  services: "Services",
  "service-detail": "Service detail",
  work: "Work",
  "case-detail": "Case study",
  pricing: "Pricing",
  insights: "Insights",
  "post-detail": "Article",
  careers: "Careers",
  "role-detail": "Open role",
  contact: "Contact",
  privacy: "Privacy policy",
  terms: "Terms",
  "not-found": "404",
}

export interface MorrowLocation {
  page: MorrowPageId
  slug?: string
}

/** First item of the collection backing a detail page — the default `slug` when none is given. */
export function morrowDefaultSlug(page: MorrowPageId, content: TemplateContent = MORROW_CONTENT): string | undefined {
  if (page === "service-detail") return slotList<MorrowService>(content, "services.items")[0]?.slug
  if (page === "case-detail") return slotList<MorrowCase>(content, "cases.items")[0]?.slug
  if (page === "post-detail") return slotList<MorrowPost>(content, "posts.items")[0]?.slug
  if (page === "role-detail") return slotList<MorrowRole>(content, "roles.items")[0]?.slug
  return undefined
}

const STATIC_ROUTES: Record<string, MorrowPageId> = {
  "/about": "about",
  "/services": "services",
  "/work": "work",
  "/pricing": "pricing",
  "/insights": "insights",
  "/careers": "careers",
  "/contact": "contact",
  "/privacy": "privacy",
  "/terms": "terms",
  "/404": "not-found",
}

/**
 * Resolve an internal href to a page + slug. Handles static paths, trailing slashes, detail slugs, `#anchors` and
 * query strings; anything unknown lands on `not-found`. Pure data — safe to call on the server.
 */
export function resolveMorrowRoute(href: string, content: TemplateContent = MORROW_CONTENT): MorrowLocation {
  const raw = (href || "").trim()
  // Pure in-page anchors (#top, #faq) belong to the home document.
  if (raw.startsWith("#")) return { page: "home" }
  const rawPath = raw.split("#")[0] ?? raw
  const path = rawPath.split("?")[0] ?? "/"
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path
  if (clean === "/" || clean === "") return { page: "home" }
  const staticMatch = STATIC_ROUTES[clean]
  if (staticMatch) return { page: staticMatch }
  const parts = clean.split("/").filter(Boolean)
  if (parts.length === 2) {
    const [section, rawSlug] = parts
    let slug = rawSlug ?? ""
    try {
      slug = decodeURIComponent(slug)
    } catch {
      /* keep the raw slug when it is not valid percent-encoding */
    }
    if (section === "services") return { page: "service-detail", slug }
    if (section === "work") return { page: "case-detail", slug }
    if (section === "insights") return { page: "post-detail", slug }
    if (section === "careers") return { page: "role-detail", slug }
  }
  return { page: "not-found" }
}
