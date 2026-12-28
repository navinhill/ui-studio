import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { KALMO_CONTENT, type KalmoInfoDoc, type KalmoJournalArticle, type KalmoProduct } from "./content.ts"

export const KALMO_PAGE_IDS = [
  "home",
  "shop",
  "product-detail",
  "rooms",
  "journal",
  "journal-detail",
  "about",
  "contact",
  "info",
  "not-found",
] as const

export type KalmoPageId = (typeof KALMO_PAGE_IDS)[number]

export const KALMO_PAGE_ROUTES: Record<KalmoPageId, string> = {
  home: "/",
  shop: "/shop",
  "product-detail": "/products/:slug",
  rooms: "/rooms",
  journal: "/journal",
  "journal-detail": "/journal/:slug",
  about: "/about",
  contact: "/contact",
  info: "/info/:slug",
  "not-found": "/404",
}

export const KALMO_PAGE_TITLES: Record<KalmoPageId, string> = {
  home: "Home",
  shop: "Shop",
  "product-detail": "Product",
  rooms: "Rooms",
  journal: "Journal",
  "journal-detail": "Article",
  about: "About",
  contact: "Contact",
  info: "Info",
  "not-found": "404",
}

export interface KalmoLocation {
  page: KalmoPageId
  slug?: string
}

export function kalmoDefaultSlug(page: KalmoPageId, content: TemplateContent = KALMO_CONTENT): string | undefined {
  if (page === "product-detail") return slotList<KalmoProduct>(content, "products.items")[0]?.slug
  if (page === "journal-detail") return slotList<KalmoJournalArticle>(content, "journal.items")[0]?.slug
  if (page === "info") return slotList<KalmoInfoDoc>(content, "info.docs")[0]?.slug
  return undefined
}

const STATIC_ROUTES: Record<string, KalmoPageId> = {
  "/shop": "shop",
  "/products": "shop",
  "/rooms": "rooms",
  "/journal": "journal",
  "/about": "about",
  "/contact": "contact",
  "/404": "not-found",
}

export function resolveKalmoRoute(href: string, _content: TemplateContent = KALMO_CONTENT): KalmoLocation {
  const raw = (href || "").trim()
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
      /* preserve raw slug */
    }
    if (section === "products" || section === "shop") return { page: "product-detail", slug }
    if (section === "rooms") return { page: "rooms", slug }
    if (section === "journal") return { page: "journal-detail", slug }
    if (section === "info") return { page: "info", slug }
  }
  return { page: "not-found" }
}
