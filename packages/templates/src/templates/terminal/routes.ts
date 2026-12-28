import type { TemplateContent } from "../../schema.ts"
import { slotList } from "../../slots.ts"
import { TERMINAL_CONTENT } from "./content.ts"
import type { TerminalArticle } from "./content.ts"

export type TerminalPageId = "home" | "writing" | "article" | "not-found"

export interface TerminalLocation {
  page: TerminalPageId
  slug?: string
  anchor?: string
}

export const TERMINAL_PAGE_ROUTES: Record<TerminalPageId, string> = {
  home: "/",
  writing: "/writing",
  article: "/writing/:slug",
  "not-found": "/404",
}

export const TERMINAL_PAGE_TITLES: Record<TerminalPageId, string> = {
  home: "Desktop",
  writing: "Writing",
  article: "Article",
  "not-found": "404",
}

/** First essay of the Writing collection — default `slug` for `article`. */
export function terminalDefaultSlug(page: TerminalPageId, content: TemplateContent = TERMINAL_CONTENT): string | undefined {
  if (page === "article") return slotList<TerminalArticle>(content, "writing.articles")[0]?.slug
  return undefined
}

/** Look up a writing essay by slug; an omitted slug returns the first essay, an unknown slug returns undefined. */
export function terminalArticleBySlug(slug?: string, content: TemplateContent = TERMINAL_CONTENT): TerminalArticle | undefined {
  const articles = slotList<TerminalArticle>(content, "writing.articles")
  if (articles.length === 0) return undefined
  if (!slug) return articles[0]
  return articles.find((item) => item.slug === slug)
}

/** Resolve an internal href to a page + optional slug/anchor; unknown routes land on `not-found`. */
export function resolveTerminalRoute(href: string, content: TemplateContent = TERMINAL_CONTENT): TerminalLocation {
  const [rawPath, rawAnchor] = href.split("#")
  const path = (rawPath ?? "").split("?")[0] ?? "/"
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path
  const anchor = rawAnchor?.trim() || undefined

  if (clean === "/" || clean === "") return { page: "home", ...(anchor ? { anchor } : {}) }
  if (clean === "/writing") return { page: "writing", ...(anchor ? { anchor } : {}) }
  if (clean === "/404") return { page: "not-found" }

  const parts = clean.split("/").filter(Boolean)
  if (parts.length === 2 && parts[0] === "writing") {
    const slug = decodeURIComponent(parts[1] ?? "")
    const known = slotList<TerminalArticle>(content, "writing.articles").some((item) => item.slug === slug)
    return known ? { page: "article", slug } : { page: "not-found" }
  }

  return { page: "not-found" }
}
