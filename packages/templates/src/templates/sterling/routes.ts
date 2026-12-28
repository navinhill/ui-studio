import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { STERLING_CONTENT, type SterlingBlogPost, type SterlingCaseStudy } from "./content.ts"

export const STERLING_PAGE_IDS = [
  "home",
  "about",
  "services",
  "case-studies",
  "case-study-detail",
  "blogs",
  "blog-detail",
  "contact",
  "not-found",
] as const

export type SterlingPageId = (typeof STERLING_PAGE_IDS)[number]

export const STERLING_PAGE_ROUTES: Record<SterlingPageId, string> = {
  home: "/",
  about: "/about",
  services: "/services",
  "case-studies": "/case-studies",
  "case-study-detail": "/case-studies/:slug",
  blogs: "/blogs",
  "blog-detail": "/blogs/:slug",
  contact: "/contact",
  "not-found": "/404",
}

export const STERLING_PAGE_TITLES: Record<SterlingPageId, string> = {
  home: "Home",
  about: "About",
  services: "Services",
  "case-studies": "Case Studies",
  "case-study-detail": "Case Study",
  blogs: "Blog",
  "blog-detail": "Article",
  contact: "Contact",
  "not-found": "404",
}

export interface SterlingLocation {
  page: SterlingPageId
  slug?: string
}

export function sterlingDefaultSlug(page: SterlingPageId, content: TemplateContent = STERLING_CONTENT): string | undefined {
  if (page === "case-study-detail") return slotList<SterlingCaseStudy>(content, "cases.items")[0]?.slug
  if (page === "blog-detail") return slotList<SterlingBlogPost>(content, "blogs.items")[0]?.slug
  return undefined
}

const STATIC_ROUTES: Record<string, SterlingPageId> = {
  "/about": "about",
  "/services": "services",
  "/case-studies": "case-studies",
  "/blogs": "blogs",
  "/contact": "contact",
  "/404": "not-found",
}

export function resolveSterlingRoute(href: string, _content: TemplateContent = STERLING_CONTENT): SterlingLocation {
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
    if (section === "case-studies") return { page: "case-study-detail", slug }
    if (section === "blogs") return { page: "blog-detail", slug }
    if (section === "services") return { page: "services" }
  }
  return { page: "not-found" }
}
