import type { TemplateContent } from "../../schema.ts"
import { RELAY_CONTENT } from "./content.ts"

export type RelayPageId = "home" | "not-found"

/** Route patterns per page. Relay is a one-page site plus its 404. */
export const RELAY_PAGE_ROUTES: Record<RelayPageId, string> = {
  home: "/",
  "not-found": "/404",
}

export const RELAY_PAGE_TITLES: Record<RelayPageId, string> = {
  home: "Home",
  "not-found": "404",
}

/** In-page anchors exposed by the home route (used by nav, CTAs and footer links). */
export const RELAY_ANCHORS = ["top", "product", "features", "pricing", "faq"] as const

export interface RelayLocation {
  page: RelayPageId
  /** In-page anchor id (without `#`), when the href targets a section on the home page. */
  anchor?: string
}

/**
 * Resolve an internal href to a page + anchor. Pure and React-free.
 *   "/" | ""            → home
 *   "/404"              → not-found
 *   "#pricing" | "/#pricing" → home + anchor "pricing"
 *   anything else       → not-found
 */
export function resolveRelayRoute(href: string, _content: TemplateContent = RELAY_CONTENT): RelayLocation {
  const raw = (href ?? "").trim()
  const hashIndex = raw.indexOf("#")
  const beforeHash = hashIndex === -1 ? raw : raw.slice(0, hashIndex)
  const afterHash = hashIndex === -1 ? "" : raw.slice(hashIndex + 1)
  const anchor = afterHash ? decodeAnchor(afterHash) : undefined

  // Pure hash link (e.g. "#pricing") always points at the home page.
  if (hashIndex === 0) return anchor ? { page: "home", anchor } : { page: "home" }

  const path = (beforeHash.split("?")[0] ?? "").trim()
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path

  if (clean === "" || clean === "/") return anchor ? { page: "home", anchor } : { page: "home" }
  if (clean === "/404") return { page: "not-found" }
  return { page: "not-found" }
}

function decodeAnchor(raw: string): string | undefined {
  const value = raw.split("?")[0] ?? raw
  try {
    const decoded = decodeURIComponent(value).trim()
    return decoded.length > 0 ? decoded : undefined
  } catch {
    const trimmed = value.trim()
    return trimmed.length > 0 ? trimmed : undefined
  }
}
