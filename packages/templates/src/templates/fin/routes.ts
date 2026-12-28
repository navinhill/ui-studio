export type FinPageId = "home" | "not-found"

export interface FinLocation {
  page: FinPageId
  anchor?: string
}

export const FIN_PAGE_ROUTES: Record<FinPageId, string> = {
  home: "/",
  "not-found": "/404",
}

export const FIN_PAGE_TITLES: Record<FinPageId, string> = {
  home: "Home",
  "not-found": "404",
}

export function resolveFinRoute(href: string): FinLocation {
  const [rawPath, rawAnchor] = href.split("#")
  const clean = (rawPath ?? "").replace(/\/+$/, "") || "/"
  const anchor = rawAnchor?.trim() || undefined
  if (clean === "/") return { page: "home", ...(anchor ? { anchor } : {}) }
  return { page: "not-found" }
}
