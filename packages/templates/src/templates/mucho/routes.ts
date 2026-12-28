export type MuchoPageId = "home" | "privacy" | "terms" | "not-found"

export interface MuchoLocation {
  page: MuchoPageId
  anchor?: string
}

export const MUCHO_PAGE_ROUTES: Record<MuchoPageId, string> = {
  home: "/",
  privacy: "/legal/privacy-policy",
  terms: "/legal/terms-and-conditions",
  "not-found": "/404",
}

export const MUCHO_PAGE_TITLES: Record<MuchoPageId, string> = {
  home: "Home",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
  "not-found": "404",
}

export function resolveMuchoRoute(href: string): MuchoLocation {
  const [rawPath, rawAnchor] = href.split("#")
  const clean = (rawPath ?? "").replace(/\/+$/, "") || "/"
  const anchor = rawAnchor?.trim() || undefined
  if (clean === "/") return { page: "home", ...(anchor ? { anchor } : {}) }
  if (clean === "/legal/privacy-policy" || clean === "/privacy") return { page: "privacy", ...(anchor ? { anchor } : {}) }
  if (clean === "/legal/terms-and-conditions" || clean === "/terms") return { page: "terms", ...(anchor ? { anchor } : {}) }
  if (clean === "/404") return { page: "not-found" }
  return { page: "not-found" }
}
