import type {
  StorageAdapter,
  StorageGetResult,
  StorageListOptions,
  StorageListResult,
  StorageObject,
  StoragePutOptions,
} from "@navin_hill/contracts";

interface MemoryRecord {
  body: Uint8Array;
  contentType: string | null;
  metadata?: Record<string, string>;
  cacheControl: string | null;
  etag: string;
  size: number;
  lastModified: string;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const DEFAULT_LIMIT = 1000;

function encodeCursor(key: string): string {
  const bytes = encoder.encode(key);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeCursor(cursor: string): string {
  const base64 = cursor.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return decoder.decode(bytes);
}

/** SHA-256 hex digest via Web Crypto (works in Node 20+, browsers and workers). */
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = bytes.slice();
  const digest = await crypto.subtle.digest("SHA-256", copy.buffer as ArrayBuffer);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function toBytes(body: Uint8Array | string): Uint8Array {
  return typeof body === "string" ? encoder.encode(body) : body.slice();
}

function describe(key: string, record: MemoryRecord): StorageObject {
  return {
    key,
    size: record.size,
    etag: record.etag,
    contentType: record.contentType,
    lastModified: record.lastModified,
    ...(record.metadata ? { metadata: { ...record.metadata } } : {}),
  };
}

/** In-memory, binary-safe storage adapter for tests and ephemeral apps. */
export function createMemoryStorage(): StorageAdapter {
  const objects = new Map<string, MemoryRecord>();

  return {
    kind: "memory",

    async put(key: string, body: Uint8Array | string, options?: StoragePutOptions): Promise<StorageObject> {
      const bytes = toBytes(body);
      const record: MemoryRecord = {
        body: bytes,
        contentType: options?.contentType ?? "application/octet-stream",
        ...(options?.metadata ? { metadata: { ...options.metadata } } : {}),
        cacheControl: options?.cacheControl ?? null,
        etag: await sha256Hex(bytes),
        size: bytes.byteLength,
        lastModified: new Date().toISOString(),
      };
      objects.set(key, record);
      return describe(key, record);
    },

    async get(key: string): Promise<StorageGetResult | null> {
      const record = objects.get(key);
      if (!record) return null;
      return { ...describe(key, record), body: record.body.slice() };
    },

    async head(key: string): Promise<StorageObject | null> {
      const record = objects.get(key);
      return record ? describe(key, record) : null;
    },

    async delete(key: string): Promise<void> {
      objects.delete(key);
    },

    async list(options: StorageListOptions = {}): Promise<StorageListResult> {
      const prefix = options.prefix ?? "";
      const limit = Math.max(1, Math.floor(options.limit ?? DEFAULT_LIMIT));
      const after = options.cursor ? decodeCursor(options.cursor) : null;

      let keys = [...objects.keys()].filter((key) => key.startsWith(prefix)).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      if (after !== null) keys = keys.filter((key) => key > after);

      const page = keys.slice(0, limit);
      const objectsPage: StorageObject[] = [];
      for (const key of page) {
        const record = objects.get(key);
        if (record) objectsPage.push(describe(key, record));
      }
      const last = page[page.length - 1];
      return {
        objects: objectsPage,
        ...(keys.length > limit && last !== undefined ? { nextCursor: encodeCursor(last) } : {}),
      };
    },
  };
}
