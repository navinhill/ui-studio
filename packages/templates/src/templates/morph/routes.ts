import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { MORPH_CONTENT } from "./content.ts"
import type { MorphWork } from "./content.ts"

export type MorphPageId = "home" | "work" | "work-detail" | "about" | "guide" | "contact" | "not-found"

/** Route patterns per page. Detail pages use `:slug` (see `resolveMorphRoute`). */
export const MORPH_PAGE_ROUTES: Record<MorphPageId, string> = {
  home: "/",
  work: "/work",
  "work-detail": "/work/:slug",
  about: "/about",
  guide: "/guide",
  contact: "/contact",
  "not-found": "/404",
}

export const MORPH_PAGE_TITLES: Record<MorphPageId, string> = {
  home: "Home",
  work: "Work",
  "work-detail": "Work detail",
  about: "About",
  guide: "Guide",
  contact: "Contact",
  "not-found": "404",
}

export interface MorphLocation {
  page: MorphPageId
  slug?: string
}

/** First item of the Work collection — the default `slug` when none is given. */
export function morphDefaultSlug(page: MorphPageId, content: TemplateContent = MORPH_CONTENT): string | undefined {
  if (page === "work-detail") return slotList<MorphWork>(content, "work.items")[0]?.slug
  return undefined
}

/** Look up a case study by slug; an omitted slug selects the first item, an unknown slug returns undefined. */
export function morphWorkBySlug(slug?: string, content: TemplateContent = MORPH_CONTENT): MorphWork | undefined {
  const items = slotList<MorphWork>(content, "work.items")
  if (items.length === 0) return undefined
  if (!slug) return items[0]
  return items.find((item) => item.slug === slug)
}

/** Resolve an internal href to a page + slug. Anchors and queries are ignored; unknown paths and slugs land on `not-found`. */
export function resolveMorphRoute(href: string, content: TemplateContent = MORPH_CONTENT): MorphLocation {
  const rawPath = href.split("#")[0] ?? href
  const path = rawPath.split("?")[0] ?? "/"
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path
  if (clean === "/" || clean === "") return { page: "home" }
  if (clean === "/404") return { page: "not-found" }
  const staticRoutes: Record<string, MorphPageId> = {
    "/work": "work",
    "/about": "about",
    "/guide": "guide",
    "/contact": "contact",
  }
  const staticMatch = staticRoutes[clean]
  if (staticMatch) return { page: staticMatch }
  const parts = clean.split("/").filter(Boolean)
  if (parts.length === 2 && parts[0] === "work") {
    const slug = decodeURIComponent(parts[1] ?? "")
    const known = slotList<MorphWork>(content, "work.items").some((item) => item.slug === slug)
    return known ? { page: "work-detail", slug } : { page: "not-found" }
  }
  return { page: "not-found" }
}
