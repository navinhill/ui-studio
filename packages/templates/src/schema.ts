/**
 * Template model — the framework-agnostic contract behind `@navin_hill/ui-studio-templates`.
 *
 * A template separates three concerns:
 *   1. structure + motion   → React sections compiled from `@navin_hill/ui-studio-motion` and theme tokens
 *   2. content              → `TemplateContent`: navigation + a flat map of slot ids to values (copy and media)
 *   3. identity             → the active `@navin_hill/ui-studio-theme` preset (tokens are never hard-coded)
 */
import { z } from "zod"

export const TEMPLATE_SCHEMA_VERSION = 1 as const

/** Default Cloudflare R2 custom-domain CDN root for ui-studio template media. */
export const TEMPLATE_CDN_BASE = "https://ui-studio-media.navinhill.com/templates" as const

export const templateArchetypeSchema = z.enum(["website", "store", "studio", "apps", "tool"])
export type TemplateArchetype = z.infer<typeof templateArchetypeSchema>

export const mediaStatusSchema = z.enum(["regenerated", "optimized-reference"])
export type MediaStatus = z.infer<typeof mediaStatusSchema>

/** A media slot value. `src` is relative to the template asset base (or an absolute http(s)/data URL). */
export const mediaRefSchema = z.object({
  media: z.enum(["image", "video"]),
  src: z.string().min(1),
  alt: z.string().default(""),
  poster: z.string().optional(),
  aspect: z.string().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  status: mediaStatusSchema.optional(),
})
export type MediaRef = z.infer<typeof mediaRefSchema>

export const navItemSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  description: z.string().optional(),
})
export type NavItem = z.infer<typeof navItemSchema>

export const templatePageKindSchema = z.enum(["page", "collection", "item"])
export type TemplatePageKind = z.infer<typeof templatePageKindSchema>

export const templatePageSchema = z.object({
  id: z.string().min(1),
  route: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  kind: templatePageKindSchema.default("page"),
  /** Sections composed on the page, by section name (documentation + extraction traceability). */
  sections: z.array(z.string()).default([]),
  /** CMS collection backing a list or item page. */
  collection: z.string().optional(),
})
export type TemplatePageDef = z.infer<typeof templatePageSchema>

export const templateProvenanceSchema = z.object({
  origin: z.string().min(1),
  archive: z.string().optional(),
  rebuilt: z.string().optional(),
  originalOwner: z.string().optional(),
  originalUrl: z.string().optional(),
  notice: z.string().optional(),
  notes: z.string().optional(),
})
export type TemplateProvenance = z.infer<typeof templateProvenanceSchema>

export const templateSeoSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  ogImage: z.string().optional(),
})
export type TemplateSeo = z.infer<typeof templateSeoSchema>

export const templateManifestSchema = z.object({
  schemaVersion: z.literal(TEMPLATE_SCHEMA_VERSION).default(TEMPLATE_SCHEMA_VERSION),
  slug: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  name: z.string().min(1),
  version: z.string().min(1),
  description: z.string().min(1),
  tags: z.array(z.string()).default([]),
  category: z.string().optional(),
  vertical: z.string().optional(),
  style: z.string().optional(),
  compatibleArchetypes: z.array(templateArchetypeSchema).optional(),
  defaultArchetype: templateArchetypeSchema.optional(),
  domainStudio: z.string().optional(),
  seo: templateSeoSchema.optional(),
  /** Asset directory or CDN URL holding the template's replaceable media. */
  assetBase: z.string().min(1),
  pages: z.array(templatePageSchema).min(1),
  nav: z.array(navItemSchema),
  /** Motion recipe ids from `@navin_hill/ui-studio-motion` used by the template's sections. */
  motion: z.array(z.string()),
  /** Theme preset suggested for this template (token identity is independent from structure). */
  suggestedPreset: z.string().optional(),
  provenance: templateProvenanceSchema.optional(),
})
export type TemplateManifest = z.infer<typeof templateManifestSchema>

/** Slot values: copy, numbers, media refs, or nested lists/objects of the same. */
export type SlotValue = string | number | boolean | null | MediaRef | SlotValue[] | { [key: string]: SlotValue }

/** A template's replaceable content: navigation plus flat, dot-namespaced slots (e.g. `home.hero.title`). */
export interface TemplateContent {
  nav: NavItem[]
  slots: Record<string, SlotValue>
}

export const templateContentSchema = z.object({
  nav: z.array(navItemSchema),
  slots: z.record(z.string(), z.unknown()),
}) as unknown as z.ZodType<TemplateContent>

/** Entry of the pure template registry: manifest plus content availability. Pure data — no React. */
export interface TemplateRegistryEntry {
  manifest: TemplateManifest
  content: TemplateContent
}
