import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { DENTAO_CONTENT } from "./content.ts"
import type { DentaoPost, DentaoService } from "./content.ts"

export const DENTAO_PAGE_IDS = [
  "home",
  "about",
  "services",
  "service-detail",
  "blog",
  "post-detail",
  "contact",
  "not-found",
] as const

export type DentaoPageId = (typeof DENTAO_PAGE_IDS)[number]

export const DENTAO_PAGE_ROUTES: Record<DentaoPageId, string> = {
  home: "/",
  about: "/about",
  services: "/services",
  "service-detail": "/services/:slug",
  blog: "/blog",
  "post-detail": "/blog/:slug",
  contact: "/contact",
  "not-found": "/404",
}

export const DENTAO_PAGE_TITLES: Record<DentaoPageId, string> = {
  home: "Home",
  about: "About",
  services: "Services",
  "service-detail": "Service detail",
  blog: "Blog",
  "post-detail": "Article",
  contact: "Contact",
  "not-found": "404",
}

export interface DentaoLocation {
  page: DentaoPageId
  slug?: string
}

export function dentaoDefaultSlug(page: DentaoPageId, content: TemplateContent = DENTAO_CONTENT): string | undefined {
  if (page === "service-detail") return slotList<DentaoService>(content, "services.items")[0]?.slug
  if (page === "post-detail") return slotList<DentaoPost>(content, "blog.posts")[0]?.slug
  return undefined
}

const STATIC_ROUTES: Record<string, DentaoPageId> = {
  "/about": "about",
  "/services": "services",
  "/blog": "blog",
  "/contact": "contact",
  "/404": "not-found",
}

export function resolveDentaoRoute(href: string, content: TemplateContent = DENTAO_CONTENT): DentaoLocation {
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
    if (section === "services") {
      const exists = slotList<DentaoService>(content, "services.items").some((s) => s.slug === slug)
      return exists ? { page: "service-detail", slug } : { page: "not-found" }
    }
    if (section === "blog") {
      const exists = slotList<DentaoPost>(content, "blog.posts").some((p) => p.slug === slug)
      return exists ? { page: "post-detail", slug } : { page: "not-found" }
    }
  }
  return { page: "not-found" }
}
