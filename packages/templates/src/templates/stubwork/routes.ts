import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { STUBWORK_CONTENT, type StubworkJob } from "./content.ts"

export type StubworkPageId = "home" | "work" | "work-detail" | "studio" | "design-system" | "not-found"

export const STUBWORK_PAGE_ROUTES: Record<StubworkPageId, string> = {
  home: "/",
  work: "/work",
  "work-detail": "/work/:slug",
  studio: "/studio",
  "design-system": "/design-system",
  "not-found": "/404",
}

export const STUBWORK_PAGE_TITLES: Record<StubworkPageId, string> = {
  home: "Home",
  work: "Work",
  "work-detail": "Job detail",
  studio: "Studio",
  "design-system": "Design System",
  "not-found": "404",
}

export interface StubworkLocation {
  page: StubworkPageId
  slug?: string
}

export function stubworkDefaultSlug(
  page: StubworkPageId,
  content: TemplateContent = STUBWORK_CONTENT,
): string | undefined {
  if (page === "work-detail") return slotList<StubworkJob>(content, "work.items")[0]?.slug
  return undefined
}

export function stubworkWorkBySlug(
  slug?: string,
  content: TemplateContent = STUBWORK_CONTENT,
): StubworkJob | undefined {
  const items = slotList<StubworkJob>(content, "work.items")
  if (items.length === 0) return undefined
  if (!slug) return items[0]
  return items.find((item) => item.slug === slug)
}

export function resolveStubworkRoute(
  href: string,
  content: TemplateContent = STUBWORK_CONTENT,
): StubworkLocation {
  const rawPath = href.split("#")[0] ?? href
  const path = rawPath.split("?")[0] ?? "/"
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path
  if (clean === "/" || clean === "") return { page: "home" }
  if (clean === "/404") return { page: "not-found" }
  const staticRoutes: Record<string, StubworkPageId> = {
    "/work": "work",
    "/studio": "studio",
    "/design-system": "design-system",
  }
  const match = staticRoutes[clean]
  if (match) return { page: match }
  const parts = clean.split("/").filter(Boolean)
  if (parts.length === 2 && parts[0] === "work") {
    const slug = decodeURIComponent(parts[1] ?? "")
    const known = slotList<StubworkJob>(content, "work.items").some((item) => item.slug === slug)
    return known ? { page: "work-detail", slug } : { page: "not-found" }
  }
  return { page: "not-found" }
}
