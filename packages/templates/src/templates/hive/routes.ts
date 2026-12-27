import type { TemplateContent } from "../../schema.ts"
import { HIVE_CONTENT } from "./content.ts"

export type HivePageId = "home" | "about" | "pricing" | "contact" | "legal" | "not-found"

/** Route pattern per page. Hive has no detail pages; every page is static. */
export const HIVE_PAGE_ROUTES: Record<HivePageId, string> = {
  home: "/",
  about: "/about",
  pricing: "/pricing",
  contact: "/contact",
  legal: "/legal",
  "not-found": "/404",
}

export const HIVE_PAGE_TITLES: Record<HivePageId, string> = {
  home: "Home",
  about: "About",
  pricing: "Pricing",
  contact: "Contact",
  legal: "Legal",
  "not-found": "404",
}

/** The three documents shown as tabs on the Legal page. */
export const HIVE_LEGAL_DOCS = ["terms", "privacy", "cookies"] as const
export type HiveLegalDocSlug = (typeof HIVE_LEGAL_DOCS)[number]

export interface HiveLocation {
  page: HivePageId
  /** Hash without the leading `#` (e.g. `how-it-works`, `record`, `privacy`, `privacy-2`). */
  anchor?: string
}

/** Map a hash (e.g. `privacy` or `privacy-2`) to the Legal document it belongs to. */
export function hiveLegalDocFromAnchor(anchor: string | undefined): HiveLegalDocSlug | undefined {
  if (!anchor) return undefined
  return HIVE_LEGAL_DOCS.find((doc) => anchor === doc || anchor.startsWith(doc + "-"))
}

const STATIC_ROUTES: Record<string, HivePageId> = {
  "/about": "about",
  "/pricing": "pricing",
  "/contact": "contact",
  "/legal": "legal",
}

/**
 * Resolve an internal href to a page + optional anchor. Static routes and `#anchors` resolve;
 * everything else lands on `not-found`. `content` is accepted for parity with other templates
 * (Hive has no CMS slugs to look up).
 */
export function resolveHiveRoute(href: string, _content: TemplateContent = HIVE_CONTENT): HiveLocation {
  void _content
  const hashIndex = href.indexOf("#")
  const rawPath = hashIndex >= 0 ? href.slice(0, hashIndex) : href
  const rawAnchor = hashIndex >= 0 ? href.slice(hashIndex + 1) : ""
  let anchor: string | undefined
  if (rawAnchor) {
    try {
      anchor = decodeURIComponent(rawAnchor)
    } catch {
      anchor = rawAnchor
    }
  }
  const pathOnly = rawPath.split("?")[0] ?? "/"
  const clean = pathOnly.length > 1 ? pathOnly.replace(/\/+$/, "") || "/" : pathOnly || "/"
  if (clean === "/") return anchor ? { page: "home", anchor } : { page: "home" }
  if (clean === "/404") return anchor ? { page: "not-found", anchor } : { page: "not-found" }
  const page = STATIC_ROUTES[clean]
  if (page) return anchor ? { page, anchor } : { page }
  return { page: "not-found" }
}
