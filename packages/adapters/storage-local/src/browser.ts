import type {
  StorageAdapter,
  StorageGetResult,
  StorageListOptions,
  StorageListResult,
  StorageObject,
  StoragePutOptions,
} from "@navin_hill/contracts";

export interface IndexedDbStorageOptions {
  dbName?: string;
  storeName?: string;
}

interface StoredRecord {
  key: string;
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

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = bytes.slice();
  const digest = await crypto.subtle.digest("SHA-256", copy.buffer as ArrayBuffer);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed"));
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
  });
}

function describe(key: string, record: StoredRecord): StorageObject {
  return {
    key,
    size: record.size,
    etag: record.etag,
    contentType: record.contentType,
    lastModified: record.lastModified,
    ...(record.metadata ? { metadata: { ...record.metadata } } : {}),
  };
}

/** Browser storage adapter backed by IndexedDB. No Node.js imports. */
export function createIndexedDbStorage(options: IndexedDbStorageOptions = {}): StorageAdapter {
  const dbName = options.dbName ?? "navin-storage";
  const storeName = options.storeName ?? "objects";
  let dbPromise: Promise<IDBDatabase> | null = null;

  function openDb(): Promise<IDBDatabase> {
    if (!dbPromise) {
      dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
        if (typeof indexedDB === "undefined") {
          reject(new Error("IndexedDB is not available in this environment"));
          return;
        }
        const request = indexedDB.open(dbName, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(storeName)) db.createObjectStore(storeName, { keyPath: "key" });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error(`Failed to open IndexedDB database "${dbName}"`));
      });
      dbPromise.catch(() => {
        dbPromise = null;
      });
    }
    return dbPromise;
  }

  async function readRecord(key: string): Promise<StoredRecord | null> {
    const db = await openDb();
    const tx = db.transaction(storeName, "readonly");
    const result = await requestToPromise(tx.objectStore(storeName).get(key));
    return (result as StoredRecord | undefined) ?? null;
  }

  return {
    kind: "indexeddb",

    async put(key: string, body: Uint8Array | string, putOptions?: StoragePutOptions): Promise<StorageObject> {
      const bytes = typeof body === "string" ? encoder.encode(body) : body.slice();
      const record: StoredRecord = {
        key,
        body: bytes,
        contentType: putOptions?.contentType ?? "application/octet-stream",
        ...(putOptions?.metadata ? { metadata: { ...putOptions.metadata } } : {}),
        cacheControl: putOptions?.cacheControl ?? null,
        etag: await sha256Hex(bytes),
        size: bytes.byteLength,
        lastModified: new Date().toISOString(),
      };
      const db = await openDb();
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).put(record);
      await transactionDone(tx);
      return describe(key, record);
    },

    async get(key: string): Promise<StorageGetResult | null> {
      const record = await readRecord(key);
      if (!record) return null;
      return { ...describe(key, record), body: new Uint8Array(record.body).slice() };
    },

    async head(key: string): Promise<StorageObject | null> {
      const record = await readRecord(key);
      return record ? describe(key, record) : null;
    },

    async delete(key: string): Promise<void> {
      const db = await openDb();
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).delete(key);
      await transactionDone(tx);
    },

    async list(listOptions: StorageListOptions = {}): Promise<StorageListResult> {
      const prefix = listOptions.prefix ?? "";
      const limit = Math.max(1, Math.floor(listOptions.limit ?? DEFAULT_LIMIT));
      const db = await openDb();
      const tx = db.transaction(storeName, "readonly");
      const allKeys = (await requestToPromise(tx.objectStore(storeName).getAllKeys())) as IDBValidKey[];
      let keys = allKeys
        .filter((value): value is string => typeof value === "string")
        .filter((key) => key.startsWith(prefix))
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      if (listOptions.cursor) {
        const after = decodeCursor(listOptions.cursor);
        keys = keys.filter((key) => key > after);
      }
      const page = keys.slice(0, limit);
      const objects: StorageObject[] = [];
      for (const key of page) {
        const record = await readRecord(key);
        if (record) objects.push(describe(key, record));
      }
      const last = page[page.length - 1];
      return {
        objects,
        ...(keys.length > limit && last !== undefined ? { nextCursor: encodeCursor(last) } : {}),
      };
    },
  };
}
