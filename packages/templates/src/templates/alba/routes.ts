import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { ALBA_CONTENT } from "./content.ts"
import type { AlbaEssay, AlbaProject } from "./content.ts"

export const ALBA_PAGE_IDS = [
  "home",
  "projects",
  "project-detail",
  "journal",
  "journal-detail",
  "studio",
  "contact",
  "privacy",
  "not-found",
] as const

export type AlbaPageId = (typeof ALBA_PAGE_IDS)[number]

export const ALBA_PAGE_ROUTES: Record<AlbaPageId, string> = {
  home: "/",
  projects: "/projects",
  "project-detail": "/projects/:slug",
  journal: "/journal",
  "journal-detail": "/journal/:slug",
  studio: "/studio",
  contact: "/contact",
  privacy: "/privacy",
  "not-found": "/404",
}

export const ALBA_PAGE_TITLES: Record<AlbaPageId, string> = {
  home: "Home",
  projects: "Projects",
  "project-detail": "Project",
  journal: "Journal",
  "journal-detail": "Essay",
  studio: "Studio",
  contact: "Contact",
  privacy: "Privacy",
  "not-found": "404",
}

export interface AlbaLocation {
  page: AlbaPageId
  slug?: string
}

export function albaDefaultSlug(page: AlbaPageId, content: TemplateContent = ALBA_CONTENT): string | undefined {
  if (page === "project-detail") return slotList<AlbaProject>(content, "projects.items")[0]?.slug
  if (page === "journal-detail") return slotList<AlbaEssay>(content, "journal.essays")[0]?.slug
  return undefined
}

const STATIC_ROUTES: Record<string, AlbaPageId> = {
  "/projects": "projects",
  "/journal": "journal",
  "/studio": "studio",
  "/about": "studio",
  "/contact": "contact",
  "/privacy": "privacy",
  "/404": "not-found",
}

export function resolveAlbaRoute(href: string, content: TemplateContent = ALBA_CONTENT): AlbaLocation {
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
    if (section === "projects") {
      const exists = slotList<AlbaProject>(content, "projects.items").some((p) => p.slug === slug)
      return exists ? { page: "project-detail", slug } : { page: "not-found" }
    }
    if (section === "journal") {
      const exists = slotList<AlbaEssay>(content, "journal.essays").some((e) => e.slug === slug)
      return exists ? { page: "journal-detail", slug } : { page: "not-found" }
    }
  }
  return { page: "not-found" }
}
