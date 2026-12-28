import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { FORMA_CONTENT } from "./content.ts"
import type { FormaWorkItem } from "./content.ts"

export type FormaPageId = "home" | "work" | "work-detail" | "not-found"

export interface FormaLocation {
  page: FormaPageId
  slug?: string
  anchor?: string
}

export const FORMA_PAGE_ROUTES: Record<FormaPageId, string> = {
  home: "/",
  work: "/work",
  "work-detail": "/work/:slug",
  "not-found": "/404",
}

export const FORMA_PAGE_TITLES: Record<FormaPageId, string> = {
  home: "Home",
  work: "Work",
  "work-detail": "Case Study",
  "not-found": "404",
}

/** First case study of the Work collection — default `slug` for `work-detail`. */
export function formaDefaultSlug(page: FormaPageId, content: TemplateContent = FORMA_CONTENT): string | undefined {
  if (page === "work-detail") return slotList<FormaWorkItem>(content, "work.items")[0]?.slug
  return undefined
}

/** Look up a case study by slug; an omitted slug returns the first item, an unknown slug returns undefined. */
export function formaWorkBySlug(slug?: string, content: TemplateContent = FORMA_CONTENT): FormaWorkItem | undefined {
  const items = slotList<FormaWorkItem>(content, "work.items")
  if (items.length === 0) return undefined
  if (!slug) return items[0]
  return items.find((item) => item.slug === slug)
}

/** Resolve an internal href to a page + optional slug/anchor; unknown paths land on `not-found`. */
export function resolveFormaRoute(href: string, content: TemplateContent = FORMA_CONTENT): FormaLocation {
  const [rawPath, rawAnchor] = href.split("#")
  const path = (rawPath ?? "").split("?")[0] ?? "/"
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path
  const anchor = rawAnchor?.trim() || undefined

  if (clean === "/" || clean === "") return { page: "home", ...(anchor ? { anchor } : {}) }
  if (clean === "/work") return { page: "work", ...(anchor ? { anchor } : {}) }
  if (clean === "/404") return { page: "not-found" }

  const parts = clean.split("/").filter(Boolean)
  if (parts.length === 2 && parts[0] === "work") {
    const slug = decodeURIComponent(parts[1] ?? "")
    const known = slotList<FormaWorkItem>(content, "work.items").some((item) => item.slug === slug)
    return known ? { page: "work-detail", slug } : { page: "not-found" }
  }

  return { page: "not-found" }
}
