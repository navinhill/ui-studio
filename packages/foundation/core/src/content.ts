import type {
  ContentAdapter,
  ContentEntry,
  ContentQuery,
  ContentUpsertInput,
} from "@navin_hill/contracts";
import { z } from "zod";

import { DomainError } from "./errors.ts";

export interface CollectionDefinition<T = Record<string, unknown>> {
  name: string;
  /** Zod schema validating entry data on read/write (typed collections). */
  schema: z.ZodType<T>;
  /** Default route prefix for SEO helpers, e.g. "/blog". */
  routePrefix?: string;
  seo?: {
    titleField?: string;
    descriptionField?: string;
    imageField?: string;
    dateField?: string;
  };
}

export function defineCollection<T>(definition: CollectionDefinition<T>): CollectionDefinition<T> {
  if (!/^[a-z0-9][a-z0-9_-]*$/.test(definition.name)) {
    throw new Error(`Invalid collection name "${definition.name}"`);
  }
  return definition;
}

export type ContentCollections = Record<string, CollectionDefinition<unknown>>;

export function createContentService(
  adapter: ContentAdapter,
  collections: readonly CollectionDefinition<unknown>[] = [],
  options: { scope?: string } = {},
) {
  const registry = new Map(collections.map((collection) => [collection.name, collection]));
  const scope = options.scope;

  function validate<T>(definition: CollectionDefinition<T> | undefined, entry: ContentEntry): ContentEntry<T> {
    if (!definition) return entry as ContentEntry<T>;
    const parsed = definition.schema.safeParse(entry.data);
    if (!parsed.success) {
      throw DomainError.validation(
        `Content "${entry.collection}/${entry.slug}" failed schema validation: ${parsed.error.issues
          .map((issue) => `${issue.path.join(".") || "data"}: ${issue.message}`)
          .join("; ")}`,
      );
    }
    return { ...entry, data: parsed.data };
  }

  return {
    adapter,
    collections: registry,

    async list<T = Record<string, unknown>>(collection: string, query: Omit<ContentQuery, "collection"> = {}): Promise<ContentEntry<T>[]> {
      const entries = await adapter.list({ ...query, collection, scope: query.scope ?? scope });
      const definition = registry.get(collection) as CollectionDefinition<T> | undefined;
      return entries
        .filter((entry) => query.status !== undefined || entry.status === "published")
        .map((entry) => validate(definition, entry));
    },

    async get<T = Record<string, unknown>>(
      collection: string,
      slug: string,
      options: { locale?: string; includeDrafts?: boolean } = {},
    ): Promise<ContentEntry<T> | null> {
      const entry = await adapter.get(collection, slug, { ...options, scope });
      if (!entry) return null;
      if (!options.includeDrafts && entry.status !== "published") return null;
      const definition = registry.get(collection) as CollectionDefinition<T> | undefined;
      return validate(definition, entry);
    },

    async upsert<T = Record<string, unknown>>(input: ContentUpsertInput<T>): Promise<ContentEntry<T>> {
      if (!adapter.put) throw DomainError.validation(`Content adapter "${adapter.kind}" is read-only`);
      const inputWithScope = { ...input, scope: input.scope ?? scope };
      const definition = registry.get(input.collection) as CollectionDefinition<T> | undefined;
      if (definition) {
        const parsed = definition.schema.safeParse(input.data);
        if (!parsed.success) {
          throw DomainError.validation(
            `Invalid content data: ${parsed.error.issues.map((issue) => `${issue.path.join(".") || "data"}: ${issue.message}`).join("; ")}`,
          );
        }
        inputWithScope.data = parsed.data;
      }
      return validate(definition, await adapter.put(inputWithScope as ContentUpsertInput));
    },

    async remove(collection: string, slug: string, options: { locale?: string } = {}): Promise<void> {
      if (!adapter.remove) throw DomainError.validation(`Content adapter "${adapter.kind}" is read-only`);
      await adapter.remove(collection, slug, { ...options, scope });
    },

    async related<T = Record<string, unknown>>(collection: string, slug: string, limit = 3): Promise<ContentEntry<T>[]> {
      const entries = await this.list<T>(collection, { limit: limit + 1 });
      return entries.filter((entry) => entry.slug !== slug).slice(0, limit);
    },
  };
}

/* -------------------------------------------------------------------------- */
/* SEO helpers                                                                 */
/* -------------------------------------------------------------------------- */

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function absoluteUrl(baseUrl: string, pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${path}`;
}

export interface SitemapEntry {
  loc: string;
  lastmod?: string | null;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
  alternates?: Array<{ hreflang: string; href: string }>;
}

export function buildSitemap(entries: readonly SitemapEntry[]): string {
  const urls = entries.map((entry) => {
    const parts = [`<loc>${escapeXml(entry.loc)}</loc>`];
    if (entry.lastmod) parts.push(`<lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    if (entry.changefreq) parts.push(`<changefreq>${entry.changefreq}</changefreq>`);
    if (entry.priority !== undefined) parts.push(`<priority>${Math.max(0, Math.min(1, entry.priority)).toFixed(1)}</priority>`);
    for (const alt of entry.alternates ?? []) {
      parts.push(`<xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`);
    }
    return `  <url>${parts.join("")}</url>`;
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

export function buildRobots(options: { sitemapUrl?: string; userAgent?: string; allow?: readonly string[]; disallow?: readonly string[] } = {}): string {
  const lines = [`User-agent: ${options.userAgent ?? "*"}`];
  for (const path of options.allow ?? ["/"]) lines.push(`Allow: ${path}`);
  for (const path of options.disallow ?? []) lines.push(`Disallow: ${path}`);
  if (options.sitemapUrl) lines.push("", `Sitemap: ${options.sitemapUrl}`);
  return `${lines.join("\n")}\n`;
}

export interface RssItem {
  title: string;
  link: string;
  description?: string | null;
  pubDate?: string | Date | null;
  guid?: string;
  author?: string;
}

export function buildRss(options: {
  title: string;
  description: string;
  siteUrl: string;
  feedUrl?: string;
  language?: string;
  items: readonly RssItem[];
}): string {
  const items = options.items.map((item) => {
    const date = item.pubDate ? new Date(item.pubDate) : null;
    const parts = [
      `<title>${escapeXml(item.title)}</title>`,
      `<link>${escapeXml(absoluteUrl(options.siteUrl, item.link))}</link>`,
      `<guid isPermaLink="true">${escapeXml(item.guid ?? absoluteUrl(options.siteUrl, item.link))}</guid>`,
    ];
    if (item.description) parts.push(`<description>${escapeXml(item.description)}</description>`);
    if (date && !Number.isNaN(date.getTime())) parts.push(`<pubDate>${date.toUTCString()}</pubDate>`);
    if (item.author) parts.push(`<author>${escapeXml(item.author)}</author>`);
    return `    <item>${parts.join("")}</item>`;
  });
  const lastBuild = options.items[0]?.pubDate ? new Date(options.items[0].pubDate) : new Date(0);
  const channel = [
    `<title>${escapeXml(options.title)}</title>`,
    `<link>${escapeXml(options.siteUrl)}</link>`,
    `<description>${escapeXml(options.description)}</description>`,
    options.feedUrl ? `<atom:link href="${escapeXml(options.feedUrl)}" rel="self" type="application/rss+xml" />` : null,
    `<language>${escapeXml(options.language ?? "en")}</language>`,
    `<lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>`,
  ].filter(Boolean);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    ...channel.map((line) => `    ${line}`),
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

export function buildJsonLd(type: string, data: Record<string, unknown>): string {
  const payload = { "@context": "https://schema.org", "@type": type, ...data };
  // Escape < to prevent script-tag breakout in embedded JSON-LD.
  return `<script type="application/ld+json">${JSON.stringify(payload).replace(/</g, "\\u003c")}</script>`;
}

export interface PageMetadataInput {
  title: string;
  description?: string;
  url?: string;
  image?: string;
  type?: "website" | "article" | "product";
  siteName?: string;
  publishedAt?: string;
  author?: string;
  noIndex?: boolean;
}

export function renderMetaTags(input: PageMetadataInput): string {
  const tags: string[] = [`<title>${escapeXml(input.title)}</title>`];
  const meta = (attr: "name" | "property", key: string, content: string | undefined) => {
    if (content) tags.push(`<meta ${attr}="${escapeXml(key)}" content="${escapeXml(content)}" />`);
  };
  meta("name", "description", input.description);
  if (input.noIndex) meta("name", "robots", "noindex, nofollow");
  if (input.url) tags.push(`<link rel="canonical" href="${escapeXml(input.url)}" />`);
  meta("property", "og:title", input.title);
  meta("property", "og:description", input.description);
  meta("property", "og:type", input.type ?? "website");
  meta("property", "og:url", input.url);
  meta("property", "og:image", input.image);
  meta("property", "og:site_name", input.siteName);
  meta("property", "article:published_time", input.publishedAt);
  meta("property", "article:author", input.author);
  meta("name", "twitter:card", input.image ? "summary_large_image" : "summary");
  meta("name", "twitter:title", input.title);
  meta("name", "twitter:description", input.description);
  meta("name", "twitter:image", input.image);
  return tags.join("\n");
}

/** Build sitemap entries from content entries using each collection's routePrefix. */
export function contentSitemapEntries(
  baseUrl: string,
  entries: ReadonlyArray<{ collection: string; slug: string; updatedAt: string; publishedAt: string | null; locale?: string }>,
  collections: readonly CollectionDefinition<unknown>[],
): SitemapEntry[] {
  const byName = new Map(collections.map((collection) => [collection.name, collection]));
  return entries.map((entry) => {
    const prefix = byName.get(entry.collection)?.routePrefix ?? `/${entry.collection}`;
    return {
      loc: absoluteUrl(baseUrl, `${prefix}/${entry.slug}`),
      lastmod: entry.updatedAt,
      changefreq: "weekly" as const,
      priority: 0.7,
    };
  });
}
