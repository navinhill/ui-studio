import type { Dirent } from "node:fs";
import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import type {
  StorageAdapter,
  StorageGetResult,
  StorageListOptions,
  StorageListResult,
  StorageObject,
  StoragePutOptions,
} from "@navin_hill/contracts";

const META_DIR = ".navin-meta";
const DEFAULT_LIMIT = 1000;

const MIME_TYPES: Record<string, string> = {
  ".avif": "image/avif",
  ".bin": "application/octet-stream",
  ".css": "text/css; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".gif": "image/gif",
  ".htm": "text/html; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".webm": "video/webm",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".zip": "application/zip",
};

export interface LocalStorageOptions {
  /** Directory that holds every stored object. Created on first write. */
  root: string;
  /** Optional public base URL; when set, getSignedUrl returns baseUrl + "/" + encoded key. */
  baseUrl?: string;
}

interface MetaSidecar {
  contentType?: string;
  metadata?: Record<string, string>;
  cacheControl?: string;
}

function isNotFound(error: unknown): boolean {
  const code = (error as NodeJS.ErrnoException | null)?.code;
  return code === "ENOENT" || code === "ENOTDIR";
}

function inferContentType(key: string): string {
  const ext = path.posix.extname(key).toLowerCase();
  return MIME_TYPES[ext] ?? "application/octet-stream";
}

function sha256Hex(data: Uint8Array | string): string {
  return createHash("sha256").update(data).digest("hex");
}

function toBytes(body: Uint8Array | string): Uint8Array {
  return typeof body === "string" ? new TextEncoder().encode(body) : body.slice();
}

/** Validate and normalize an object key to a safe posix relative path. */
export function normalizeStorageKey(key: string): string {
  if (typeof key !== "string" || key.length === 0) throw new Error("Storage key must be a non-empty string");
  if (key.includes("\0")) throw new Error(`Invalid storage key (contains NUL): ${JSON.stringify(key)}`);
  const slashed = key.replace(/\\/g, "/");
  if (slashed.startsWith("/") || /^[a-zA-Z]:/.test(slashed)) {
    throw new Error(`Storage key must be relative: ${JSON.stringify(key)}`);
  }
  const segments = slashed.split("/");
  for (const segment of segments) {
    if (segment === "" || segment === "." || segment === "..") {
      throw new Error(`Invalid storage key: ${JSON.stringify(key)}`);
    }
  }
  if (segments[0] === META_DIR) {
    throw new Error(`Storage key uses reserved prefix "${META_DIR}": ${JSON.stringify(key)}`);
  }
  return segments.join("/");
}

function encodeCursor(key: string): string {
  return Buffer.from(key, "utf8").toString("base64url");
}

function decodeCursor(cursor: string): string {
  return Buffer.from(cursor, "base64url").toString("utf8");
}

function encodeKeyPath(key: string): string {
  return key.split("/").map(encodeURIComponent).join("/");
}

/** Filesystem-backed storage adapter for Node (local dev, self-hosting, tests). */
export function createLocalStorage(options: LocalStorageOptions): StorageAdapter {
  const root = path.resolve(options.root);
  const metaDir = path.join(root, META_DIR);
  const baseUrl = options.baseUrl ? options.baseUrl.replace(/\/+$/, "") : null;

  function resolveKey(key: string): { normalized: string; fullPath: string; metaPath: string } {
    const normalized = normalizeStorageKey(key);
    const fullPath = path.resolve(root, ...normalized.split("/"));
    if (fullPath !== root && !fullPath.startsWith(root + path.sep)) {
      throw new Error(`Storage key escapes root: ${JSON.stringify(key)}`);
    }
    const metaPath = path.join(metaDir, `${sha256Hex(normalized)}.json`);
    return { normalized, fullPath, metaPath };
  }

  async function readMeta(metaPath: string): Promise<MetaSidecar> {
    try {
      const parsed: unknown = JSON.parse(await readFile(metaPath, "utf8"));
      return parsed && typeof parsed === "object" ? (parsed as MetaSidecar) : {};
    } catch (error) {
      if (isNotFound(error) || error instanceof SyntaxError) return {};
      throw error;
    }
  }

  async function describeObject(normalized: string, fullPath: string, metaPath: string): Promise<StorageObject | null> {
    let info: Awaited<ReturnType<typeof stat>>;
    try {
      info = await stat(fullPath);
    } catch (error) {
      if (isNotFound(error)) return null;
      throw error;
    }
    if (!info.isFile()) return null;
    const bytes = await readFile(fullPath);
    const meta = await readMeta(metaPath);
    return {
      key: normalized,
      size: bytes.byteLength,
      etag: sha256Hex(bytes),
      contentType: meta.contentType ?? inferContentType(normalized),
      lastModified: info.mtime.toISOString(),
      ...(meta.metadata ? { metadata: { ...meta.metadata } } : {}),
    };
  }

  async function walk(dir: string, relative: string, out: string[]): Promise<void> {
    let entries: Dirent[];
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch (error) {
      if (isNotFound(error)) return;
      throw error;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (entry.name === META_DIR) continue;
        await walk(path.join(dir, entry.name), relative ? `${relative}/${entry.name}` : entry.name, out);
      } else if (entry.isFile()) {
        out.push(relative ? `${relative}/${entry.name}` : entry.name);
      }
    }
  }

  const adapter: StorageAdapter = {
    kind: "local",

    async put(key: string, body: Uint8Array | string, putOptions?: StoragePutOptions): Promise<StorageObject> {
      const { normalized, fullPath, metaPath } = resolveKey(key);
      const bytes = toBytes(body);
      const now = new Date();
      await mkdir(path.dirname(fullPath), { recursive: true });
      const tmpPath = `${fullPath}.${randomBytes(6).toString("hex")}.tmp`;
      try {
        await writeFile(tmpPath, bytes);
        await rename(tmpPath, fullPath);
      } catch (error) {
        await rm(tmpPath, { force: true }).catch(() => undefined);
        throw error;
      }
      const meta: MetaSidecar = {
        ...(putOptions?.contentType !== undefined ? { contentType: putOptions.contentType } : {}),
        ...(putOptions?.metadata !== undefined ? { metadata: { ...putOptions.metadata } } : {}),
        ...(putOptions?.cacheControl !== undefined ? { cacheControl: putOptions.cacheControl } : {}),
      };
      await mkdir(metaDir, { recursive: true });
      await writeFile(metaPath, JSON.stringify(meta));
      return {
        key: normalized,
        size: bytes.byteLength,
        etag: sha256Hex(bytes),
        contentType: meta.contentType ?? inferContentType(normalized),
        lastModified: now.toISOString(),
        ...(meta.metadata ? { metadata: { ...meta.metadata } } : {}),
      };
    },

    async get(key: string): Promise<StorageGetResult | null> {
      const { normalized, fullPath, metaPath } = resolveKey(key);
      let bytes: Buffer;
      try {
        bytes = await readFile(fullPath);
      } catch (error) {
        if (isNotFound(error)) return null;
        throw error;
      }
      const meta = await readMeta(metaPath);
      const info = await stat(fullPath);
      return {
        key: normalized,
        body: new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength).slice(),
        size: bytes.byteLength,
        etag: sha256Hex(bytes),
        contentType: meta.contentType ?? inferContentType(normalized),
        lastModified: info.mtime.toISOString(),
        ...(meta.metadata ? { metadata: { ...meta.metadata } } : {}),
      };
    },

    async head(key: string): Promise<StorageObject | null> {
      const { normalized, fullPath, metaPath } = resolveKey(key);
      return describeObject(normalized, fullPath, metaPath);
    },

    async delete(key: string): Promise<void> {
      const { fullPath, metaPath } = resolveKey(key);
      await unlink(fullPath).catch((error: unknown) => {
        if (!isNotFound(error)) throw error;
      });
      await unlink(metaPath).catch((error: unknown) => {
        if (!isNotFound(error)) throw error;
      });
    },

    async list(listOptions: StorageListOptions = {}): Promise<StorageListResult> {
      const prefix = listOptions.prefix ?? "";
      const limit = Math.max(1, Math.floor(listOptions.limit ?? DEFAULT_LIMIT));
      const collected: string[] = [];
      await walk(root, "", collected);
      let keys = collected.filter((key) => key.startsWith(prefix)).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      if (listOptions.cursor) {
        const after = decodeCursor(listOptions.cursor);
        keys = keys.filter((key) => key > after);
      }
      const page = keys.slice(0, limit);
      const objects: StorageObject[] = [];
      for (const key of page) {
        const described = await describeObject(key, path.resolve(root, ...key.split("/")), path.join(metaDir, `${sha256Hex(key)}.json`));
        if (described) objects.push(described);
      }
      const last = page[page.length - 1];
      return {
        objects,
        ...(keys.length > limit && last !== undefined ? { nextCursor: encodeCursor(last) } : {}),
      };
    },

    async getSignedUrl(key: string, _urlOptions?: { expiresInSeconds?: number; method?: "GET" | "PUT" }): Promise<string | null> {
      if (!baseUrl) return null;
      const normalized = normalizeStorageKey(key);
      return `${baseUrl}/${encodeKeyPath(normalized)}`;
    },
  };

  return adapter;
}
