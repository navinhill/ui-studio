import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { AMBER_CONTENT, type AmberProject } from "./content.ts"

export type AmberPageId = "home" | "projects" | "project-detail" | "about" | "contact" | "not-found"

export const AMBER_PAGE_ROUTES: Record<AmberPageId, string> = {
  home: "/",
  projects: "/projects",
  "project-detail": "/projects/:slug",
  about: "/about",
  contact: "/contact",
  "not-found": "/404",
}

export const AMBER_PAGE_TITLES: Record<AmberPageId, string> = {
  home: "Home",
  projects: "Projects",
  "project-detail": "Film detail",
  about: "About",
  contact: "Contact",
  "not-found": "404",
}

export interface AmberLocation {
  page: AmberPageId
  slug?: string
}

export function amberDefaultSlug(page: AmberPageId, content: TemplateContent = AMBER_CONTENT): string | undefined {
  if (page === "project-detail") return slotList<AmberProject>(content, "projects.items")[0]?.slug
  return undefined
}

export function amberProjectBySlug(slug?: string, content: TemplateContent = AMBER_CONTENT): AmberProject | undefined {
  const items = slotList<AmberProject>(content, "projects.items")
  if (items.length === 0) return undefined
  if (!slug) return items[0]
  return items.find((item) => item.slug === slug)
}

export function resolveAmberRoute(href: string, content: TemplateContent = AMBER_CONTENT): AmberLocation {
  const rawPath = href.split("#")[0] ?? href
  const path = rawPath.split("?")[0] ?? "/"
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path
  if (clean === "/" || clean === "") return { page: "home" }
  if (clean === "/404") return { page: "not-found" }
  const staticRoutes: Record<string, AmberPageId> = {
    "/projects": "projects",
    "/about": "about",
    "/contact": "contact",
  }
  const match = staticRoutes[clean]
  if (match) return { page: match }
  const parts = clean.split("/").filter(Boolean)
  if (parts.length === 2 && parts[0] === "projects") {
    const slug = decodeURIComponent(parts[1] ?? "")
    const known = slotList<AmberProject>(content, "projects.items").some((item) => item.slug === slug)
    return known ? { page: "project-detail", slug } : { page: "not-found" }
  }
  return { page: "not-found" }
}
