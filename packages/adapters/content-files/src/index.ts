import type { Dirent } from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

import type {
  ContentAdapter,
  ContentEntry,
  ContentQuery,
  ContentStatus,
  ContentUpsertInput,
} from "@navin_hill/contracts";
import matter from "gray-matter";

export interface FilesContentOptions {
  root: string;
  extensions?: string[];
}

const DEFAULT_EXTENSIONS = [".md", ".mdx", ".json"];
const ENVELOPE_KEYS = new Set(["data", "body", "status", "locale", "publishedAt", "updatedAt"]);

function isNotFound(error: unknown): boolean {
  const code = (error as NodeJS.ErrnoException | null)?.code;
  return code === "ENOENT" || code === "ENOTDIR";
}

function normalizeExtension(extension: string): string {
  const trimmed = extension.trim().toLowerCase();
  if (!trimmed) throw new Error("Content file extension must be non-empty");
  return trimmed.startsWith(".") ? trimmed : `.${trimmed}`;
}

function assertSegment(value: string, label: string): void {
  if (typeof value !== "string" || value.length === 0) throw new Error(`Invalid ${label}: must be a non-empty string`);
  if (value.includes("\0") || value.includes("/") || value.includes("\\") || value === "." || value === ".." || value.startsWith(".")) {
    throw new Error(`Invalid ${label}: ${JSON.stringify(value)}`);
  }
}

function toIso(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString();
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return null;
}

function toStatus(value: unknown): ContentStatus {
  return value === "draft" ? "draft" : "published";
}

function toRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function isEnvelope(value: Record<string, unknown>): boolean {
  const keys = Object.keys(value);
  return keys.length > 0 && keys.every((key) => ENVELOPE_KEYS.has(key));
}

function entryId(collection: string, slug: string, locale: string): string {
  return locale === "en" ? `${collection}/${slug}` : `${collection}/${locale}/${slug}`;
}

/**
 * Read-only content adapter over local files:
 * <root>/<collection>/<slug>.<ext> and optional <root>/<collection>/<locale>/<slug>.<ext>.
 */
export function createFilesContentAdapter(options: FilesContentOptions): ContentAdapter {
  const root = path.resolve(options.root);
  const extensions = (options.extensions ?? DEFAULT_EXTENSIONS).map(normalizeExtension);

  function resolvePath(segments: string[]): string {
    const resolved = path.resolve(root, ...segments);
    if (resolved !== root && !resolved.startsWith(root + path.sep)) {
      throw new Error(`Content path escapes root: ${segments.join("/")}`);
    }
    return resolved;
  }

  async function parseFile(filePath: string, collection: string, slug: string, folderLocale: string | undefined): Promise<ContentEntry | null> {
    let text: string;
    let info: Awaited<ReturnType<typeof stat>>;
    try {
      [text, info] = await Promise.all([readFile(filePath, "utf8"), stat(filePath)]);
    } catch (error) {
      if (isNotFound(error)) return null;
      throw error;
    }
    const mtimeIso = info.mtime.toISOString();
    const extension = path.extname(filePath).toLowerCase();

    if (extension === ".json") {
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch (error) {
        throw new Error(`Invalid JSON content file ${filePath}: ${error instanceof Error ? error.message : String(error)}`);
      }
      const record = toRecord(parsed);
      if (isEnvelope(record)) {
        const locale = typeof record.locale === "string" && record.locale.length > 0 ? record.locale : (folderLocale ?? "en");
        return {
          id: entryId(collection, slug, locale),
          collection,
          slug,
          locale,
          status: toStatus(record.status),
          data: toRecord(record.data),
          body: typeof record.body === "string" ? record.body : null,
          publishedAt: toIso(record.publishedAt),
          updatedAt: toIso(record.updatedAt) ?? mtimeIso,
        };
      }
      const locale = folderLocale ?? "en";
      return {
        id: entryId(collection, slug, locale),
        collection,
        slug,
        locale,
        status: "published",
        data: record,
        body: null,
        publishedAt: null,
        updatedAt: mtimeIso,
      };
    }

    const parsed = matter(text);
    const data = toRecord(parsed.data);
    const locale = typeof data.locale === "string" && data.locale.length > 0 ? data.locale : (folderLocale ?? "en");
    return {
      id: entryId(collection, slug, locale),
      collection,
      slug,
      locale,
      status: toStatus(data.status),
      data,
      body: parsed.content,
      publishedAt: toIso(data.publishedAt ?? data.date),
      updatedAt: toIso(data.updatedAt) ?? mtimeIso,
    };
  }

  async function readCollection(collection: string, folderLocale?: string): Promise<ContentEntry[]> {
    const collectionDir = resolvePath(folderLocale ? [collection, folderLocale] : [collection]);
    let entries: Dirent[];
    try {
      entries = await readdir(collectionDir, { withFileTypes: true });
    } catch (error) {
      if (isNotFound(error)) return [];
      throw error;
    }
    const out: ContentEntry[] = [];
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const extension = path.extname(entry.name).toLowerCase();
      if (!extensions.includes(extension)) continue;
      if (entry.name.startsWith(".")) continue;
      const slug = entry.name.slice(0, entry.name.length - path.extname(entry.name).length);
      const parsed = await parseFile(path.join(collectionDir, entry.name), collection, slug, folderLocale);
      if (parsed) out.push(parsed);
    }
    return out;
  }

  async function readAllEntries(collection?: string): Promise<ContentEntry[]> {
    if (collection !== undefined) {
      const entries = await readCollection(collection);
      let children: Dirent[];
      try {
        children = await readdir(resolvePath([collection]), { withFileTypes: true });
      } catch (error) {
        if (isNotFound(error)) return entries;
        throw error;
      }
      for (const child of children) {
        if (!child.isDirectory() || child.name.startsWith(".")) continue;
        entries.push(...(await readCollection(collection, child.name)));
      }
      return entries;
    }

    let collections: Dirent[];
    try {
      collections = await readdir(root, { withFileTypes: true });
    } catch (error) {
      if (isNotFound(error)) return [];
      throw error;
    }
    const out: ContentEntry[] = [];
    for (const child of collections) {
      if (!child.isDirectory() || child.name.startsWith(".")) continue;
      collectFrom: {
        const direct = await readCollection(child.name);
        let nested: Dirent[];
        try {
          nested = await readdir(resolvePath([child.name]), { withFileTypes: true });
        } catch (error) {
          if (isNotFound(error)) break collectFrom;
          throw error;
        }
        for (const localeDir of nested) {
          if (!localeDir.isDirectory() || localeDir.name.startsWith(".")) continue;
          direct.push(...(await readCollection(child.name, localeDir.name)));
        }
        out.push(...direct);
      }
    }
    return out;
  }

  return {
    kind: "files",

    async get(collection, slug, getOptions) {
      assertSegment(collection, "collection");
      assertSegment(slug, "slug");
      if (getOptions?.locale !== undefined) assertSegment(getOptions.locale, "locale");

      const candidates: Array<{ folderLocale: string | undefined; segments: string[] }> = [];
      if (getOptions?.locale) {
        for (const extension of extensions) {
          candidates.push({ folderLocale: getOptions.locale, segments: [collection, getOptions.locale, `${slug}${extension}`] });
        }
      }
      for (const extension of extensions) {
        candidates.push({ folderLocale: undefined, segments: [collection, `${slug}${extension}`] });
      }

      for (const candidate of candidates) {
        const entry = await parseFile(resolvePath(candidate.segments), collection, slug, candidate.folderLocale);
        if (!entry) continue;
        if (getOptions?.locale && entry.locale !== getOptions.locale) continue;
        if (entry.status === "draft" && !getOptions?.includeDrafts) return null;
        return entry;
      }
      return null;
    },

    async list(query: ContentQuery = {}) {
      if (query.collection !== undefined) assertSegment(query.collection, "collection");
      if (query.locale !== undefined) assertSegment(query.locale, "locale");

      let entries = await readAllEntries(query.collection);
      if (query.status !== undefined) entries = entries.filter((entry) => entry.status === query.status);
      if (query.locale !== undefined) entries = entries.filter((entry) => entry.locale === query.locale);
      if (query.slug !== undefined) entries = entries.filter((entry) => entry.slug === query.slug);
      entries.sort((a, b) => {
        if (a.collection !== b.collection) return a.collection < b.collection ? -1 : 1;
        if (a.slug !== b.slug) return a.slug < b.slug ? -1 : 1;
        return a.locale < b.locale ? -1 : a.locale > b.locale ? 1 : 0;
      });

      const offset = Math.max(0, Math.floor(query.offset ?? 0));
      const limit = query.limit !== undefined ? Math.max(0, Math.floor(query.limit)) : undefined;
      return entries.slice(offset, limit !== undefined ? offset + limit : undefined);
    },

    put: undefined as ContentAdapter["put"],
    remove: undefined as ContentAdapter["remove"],
  };
}
