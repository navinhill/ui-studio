import type { MediaRef, SlotValue, TemplateContent, TemplateManifest } from "./schema.ts"

const CDN_ORIGIN = "https://ui-studio-media.navinhill.com"
const RASTER_EXT_RE = /\.(?:jpe?g|png|webp|avif)(?:[?#].*)?$/i

export function isMediaRef(value: unknown): value is MediaRef {
  return (
    typeof value === "object" &&
    value !== null &&
    "media" in value &&
    "src" in value &&
    ((value as MediaRef).media === "image" || (value as MediaRef).media === "video") &&
    typeof (value as MediaRef).src === "string"
  )
}

export function getSlot(content: TemplateContent | undefined, id: string): SlotValue | undefined {
  if (!content) return undefined
  if (id in content.slots) return content.slots[id]
  // Allow nested lookup for dotted ids whose value is an object tree (e.g. slot "home.hero" -> { title, body }).
  const parts = id.split(".")
  let current: unknown = content.slots
  for (const part of parts) {
    if (typeof current !== "object" || current === null || !(part in (current as Record<string, unknown>))) return undefined
    current = (current as Record<string, unknown>)[part]
  }
  return current as SlotValue
}

export function slotString(content: TemplateContent | undefined, id: string, fallback = ""): string {
  const value = getSlot(content, id)
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "boolean") return String(value)
  return fallback
}

export function slotNumber(content: TemplateContent | undefined, id: string, fallback = 0): number {
  const value = getSlot(content, id)
  if (typeof value === "number") return value
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) return Number(value)
  return fallback
}

/** Typed list accessor for object-shaped slots (e.g. pricing tiers, events, FAQs). */
export function slotList<T = Record<string, SlotValue>>(content: TemplateContent | undefined, id: string): T[] {
  const value = getSlot(content, id)
  return Array.isArray(value) ? (value as unknown as T[]) : []
}

/** Typed object accessor for structured slot groups. */
export function slotObject<T = Record<string, SlotValue>>(content: TemplateContent | undefined, id: string): T | undefined {
  const value = getSlot(content, id)
  return typeof value === "object" && value !== null && !Array.isArray(value) && !isMediaRef(value) ? (value as unknown as T) : undefined
}

export function slotMedia(content: TemplateContent | undefined, id: string): MediaRef | undefined {
  const value = getSlot(content, id)
  return isMediaRef(value) ? value : undefined
}

/** Join the template asset base with a media ref src (absolute URLs and data URIs pass through). */
export function assetUrl(base: string, src: string): string {
  if (/^(?:https?:|data:|blob:|\/)/i.test(src)) return src
  const left = base.endsWith("/") ? base : base + "/"
  return left + src.replace(/^\.?\//, "")
}

/**
 * Build a Cloudflare Image Transformations URL (`/cdn-cgi/image/...`) for raster images hosted
 * on `ui-studio-media.navinhill.com`. Returns `null` for SVGs, GIFs, local paths, or other origins.
 */
export function cloudflareImageUrl(
  src: string,
  opts: { width: number; quality?: number; format?: "auto" | "avif" | "webp" },
): string | null {
  if (!src.startsWith(`${CDN_ORIGIN}/`) || src.includes("/cdn-cgi/image/")) return null
  if (!RASTER_EXT_RE.test(src)) return null
  const relPath = src.slice(CDN_ORIGIN.length + 1)
  const params = [`width=${Math.round(opts.width)}`, `quality=${opts.quality ?? 82}`, `format=${opts.format ?? "auto"}`, "fit=scale-down"]
  return `${CDN_ORIGIN}/cdn-cgi/image/${params.join(",")}/${relPath}`
}

/** Collect every slot id in insertion order (for editors, validation, docs). */
export function listSlotIds(content: TemplateContent): string[] {
  return Object.keys(content.slots)
}

/** Collect all media refs found anywhere in the content (including nested lists/objects). */
export function collectMediaRefs(content: TemplateContent): Array<{ id: string; media: MediaRef }> {
  const out: Array<{ id: string; media: MediaRef }> = []
  const visit = (id: string, value: unknown) => {
    if (isMediaRef(value)) out.push({ id, media: value })
    else if (Array.isArray(value)) value.forEach((item, index) => visit(`${id}.${index}`, item))
    else if (value && typeof value === "object") for (const [key, child] of Object.entries(value)) visit(`${id}.${key}`, child)
  }
  for (const [id, value] of Object.entries(content.slots)) visit(id, value)
  return out
}

export interface TemplateIssue {
  level: "error" | "warning"
  message: string
}

/**
 * Validate a manifest + content pair. `hasAsset` is optional: when provided, every media ref is checked
 * against the template's asset store or media manifest so missing replacement media is caught at build time.
 */
export function validateTemplate(
  manifest: TemplateManifest,
  content: TemplateContent,
  options: { hasAsset?: (src: string) => boolean } = {},
): TemplateIssue[] {
  const issues: TemplateIssue[] = []
  if (content.nav.length === 0) issues.push({ level: "warning", message: "template nav is empty" })
  const hrefs = new Set(manifest.nav.map((item) => item.href))
  for (const item of content.nav) if (!hrefs.has(item.href)) issues.push({ level: "warning", message: `nav item ${item.href} is not declared in the manifest nav` })
  for (const page of manifest.pages) if (!page.route.startsWith("/")) issues.push({ level: "error", message: `page ${page.id} route must start with "/"` })
  for (const id of manifest.motion) if (!/^[a-z0-9-]+$/.test(id)) issues.push({ level: "error", message: `invalid motion recipe id ${id}` })
  for (const { id, media } of collectMediaRefs(content)) {
    if (!media.alt && media.media === "image") issues.push({ level: "warning", message: `media slot ${id} has no alt text` })
    if (options.hasAsset && !/^(?:https?:|data:|blob:)/i.test(media.src) && !options.hasAsset(media.src)) {
      issues.push({ level: "error", message: `media slot ${id} references missing asset ${media.src}` })
    }
  }
  return issues
}
