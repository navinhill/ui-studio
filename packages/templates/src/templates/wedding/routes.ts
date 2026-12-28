export type WeddingPageId = "home" | "design-system" | "not-found"

export interface WeddingLocation {
  page: WeddingPageId
  anchor?: string
}

export const WEDDING_PAGE_ROUTES: Record<WeddingPageId, string> = {
  home: "/",
  "design-system": "/design-system",
  "not-found": "/404",
}

export const WEDDING_PAGE_TITLES: Record<WeddingPageId, string> = {
  home: "Home",
  "design-system": "Design System",
  "not-found": "404",
}

export function resolveWeddingRoute(href: string): WeddingLocation {
  const [rawPath, rawAnchor] = href.split("#")
  const clean = (rawPath ?? "").replace(/\/+$/, "") || "/"
  const anchor = rawAnchor?.trim() || undefined
  if (clean === "/") return { page: "home", ...(anchor ? { anchor } : {}) }
  if (clean === "/design-system") return { page: "design-system", ...(anchor ? { anchor } : {}) }
  if (clean === "/404") return { page: "not-found" }
  return { page: "not-found" }
}
