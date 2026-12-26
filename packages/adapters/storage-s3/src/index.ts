import type {
  StorageAdapter,
  StorageGetResult,
  StorageListOptions,
  StorageListResult,
  StorageObject,
  StoragePutOptions,
} from "@navin_hill/contracts";
import { AwsClient, AwsV4Signer } from "aws4fetch";

export type S3Fetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export interface S3StorageOptions {
  /** S3-compatible endpoint, e.g. https://s3.us-east-1.amazonaws.com or https://<account>.r2.cloudflarestorage.com. */
  endpoint: string;
  /** Signing region (default "auto", which works for Cloudflare R2 and most S3-compatible stores). */
  region?: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
  /** Path-style URLs (endpoint/bucket/key). Default true. */
  forcePathStyle?: boolean;
  /** Custom fetch implementation (tests, proxies). Defaults to globalThis.fetch. */
  fetch?: S3Fetch;
  /** Optional public CDN/base URL used by getPublicUrl. */
  publicBaseUrl?: string;
}

const DEFAULT_LIMIT = 1000;
const encoder = new TextEncoder();

function encodeKey(key: string): string {
  // Reject empty/relative segments: URL normalization would otherwise collapse them and
  // silently address a different object than the caller asked for.
  if (!key || key.includes("\0")) throw new Error(`Invalid storage key "${key}"`);
  const segments = key.split("/");
  for (const segment of segments) {
    if (segment === "" || segment === "." || segment === "..") {
      throw new Error(`Invalid storage key "${key}"`);
    }
  }
  return segments.map(encodeURIComponent).join("/");
}

function stripQuotes(value: string | null): string | null {
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed.startsWith('"') && trimmed.endsWith('"') ? trimmed.slice(1, -1) : trimmed;
}

function decodeXml(value: string): string {
  return value.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (match, entity: string) => {
    switch (entity) {
      case "amp":
        return "&";
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default: {
        const code = entity.startsWith("#x") || entity.startsWith("#X") ? Number.parseInt(entity.slice(2), 16) : Number.parseInt(entity.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
    }
  });
}

function xmlTag(xml: string, tag: string): string | undefined {
  const match = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`).exec(xml);
  return match?.[1];
}

function parseListObjectsXml(xml: string): { objects: StorageObject[]; nextCursor?: string } {
  const objects: StorageObject[] = [];
  const contentsPattern = /<Contents>([\s\S]*?)<\/Contents>/g;
  let match: RegExpExecArray | null = contentsPattern.exec(xml);
  while (match !== null) {
    const block = match[1] ?? "";
    const rawKey = xmlTag(block, "Key");
    if (rawKey !== undefined) {
      const key = decodeXml(rawKey);
      const rawSize = xmlTag(block, "Size");
      const rawEtag = xmlTag(block, "ETag");
      const rawLastModified = xmlTag(block, "LastModified");
      objects.push({
        key,
        size: rawSize !== undefined ? Number.parseInt(decodeXml(rawSize), 10) || 0 : 0,
        etag: rawEtag !== undefined ? stripQuotes(decodeXml(rawEtag)) : null,
        contentType: null,
        lastModified: rawLastModified !== undefined ? decodeXml(rawLastModified) : null,
      });
    }
    match = contentsPattern.exec(xml);
  }
  const rawNext = xmlTag(xml, "NextContinuationToken");
  const next = rawNext !== undefined && rawNext.length > 0 ? decodeXml(rawNext) : undefined;
  return { objects, ...(next !== undefined ? { nextCursor: next } : {}) };
}

function parseUserMetadata(headers: Headers): Record<string, string> | undefined {
  const metadata: Record<string, string> = {};
  headers.forEach((value, name) => {
    const lower = name.toLowerCase();
    if (lower.startsWith("x-amz-meta-")) metadata[lower.slice("x-amz-meta-".length)] = value;
  });
  return Object.keys(metadata).length > 0 ? metadata : undefined;
}

async function failure(response: Response, action: string): Promise<Error> {
  let detail = "";
  try {
    detail = (await response.text()).slice(0, 300);
  } catch {
    detail = "";
  }
  return new Error(`S3 ${action} failed with status ${response.status}${detail ? `: ${detail}` : ""}`);
}

/** S3-compatible storage adapter (AWS S3, Cloudflare R2, MinIO) signed with SigV4 via aws4fetch. */
export function createS3Storage(options: S3StorageOptions): StorageAdapter {
  const endpoint = options.endpoint.replace(/\/+$/, "");
  const region = options.region ?? "auto";
  const forcePathStyle = options.forcePathStyle ?? true;
  const fetchImpl: S3Fetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
  const publicBaseUrl = options.publicBaseUrl ? options.publicBaseUrl.replace(/\/+$/, "") : null;
  const client = new AwsClient({
    accessKeyId: options.accessKeyId,
    secretAccessKey: options.secretAccessKey,
    sessionToken: options.sessionToken,
    service: "s3",
    region,
  });

  function bucketUrl(): URL {
    const url = new URL(endpoint);
    if (forcePathStyle) {
      const prefix = url.pathname.replace(/\/+$/, "");
      url.pathname = `${prefix}/${options.bucket}`;
    } else {
      url.hostname = `${options.bucket}.${url.hostname}`;
    }
    url.search = "";
    return url;
  }

  function objectUrl(key: string): URL {
    const base = bucketUrl().toString().replace(/\/+$/, "");
    return new URL(`${base}/${encodeKey(key)}`);
  }

  async function send(method: string, url: URL, init: { headers?: Headers; body?: BodyInit } = {}): Promise<Response> {
    // Cloudflare R2 (and some CDNs in front of S3) gzip responses on the fly when the client
    // advertises gzip. Compressed responses drop content-length, use chunked encoding and weaken
    // the ETag, which breaks head().size. S3 SDKs request the raw bytes with identity encoding.
    const headers = new Headers(init.headers);
    if (!headers.has("accept-encoding")) headers.set("accept-encoding", "identity");
    const request = await client.sign(url.toString(), {
      method,
      headers,
      ...(init.body ? { body: init.body } : {}),
    });
    return fetchImpl(request);
  }

  /** Last-resort size lookup for servers that omit content-length on HEAD: range GET + Content-Range total. */
  async function sizeFromRange(url: URL): Promise<number> {
    const headers = new Headers({ range: "bytes=0-0" });
    const response = await send("GET", url, { headers });
    try {
      if (response.status === 206) {
        const match = /\/(\d+)\s*$/.exec(response.headers.get("content-range") ?? "");
        if (match) return Number(match[1]);
      }
      const length = response.headers.get("content-length");
      if (length !== null && Number.isFinite(Number(length))) return Number(length);
      return 0;
    } finally {
      await response.body?.cancel().catch(() => {});
    }
  }

  const adapter: StorageAdapter = {
    kind: "s3",

    async put(key: string, body: Uint8Array | string, putOptions?: StoragePutOptions): Promise<StorageObject> {
      const bytes = typeof body === "string" ? encoder.encode(body) : body.slice();
      const contentType = putOptions?.contentType ?? "application/octet-stream";
      const headers = new Headers({ "content-type": contentType });
      if (putOptions?.cacheControl) headers.set("cache-control", putOptions.cacheControl);
      if (putOptions?.metadata) {
        for (const [name, value] of Object.entries(putOptions.metadata)) {
          headers.set(`x-amz-meta-${name.toLowerCase()}`, value);
        }
      }
      const response = await send("PUT", objectUrl(key), { headers, body: bytes as unknown as BodyInit });
      if (!response.ok) throw await failure(response, `PUT ${key}`);
      const etag = stripQuotes(response.headers.get("etag"));
      return {
        key,
        size: bytes.byteLength,
        etag,
        contentType,
        lastModified: new Date().toISOString(),
        ...(putOptions?.metadata ? { metadata: { ...putOptions.metadata } } : {}),
      };
    },

    async get(key: string): Promise<StorageGetResult | null> {
      const response = await send("GET", objectUrl(key));
      if (response.status === 404) return null;
      if (!response.ok) throw await failure(response, `GET ${key}`);
      const body = new Uint8Array(await response.arrayBuffer());
      const metadata = parseUserMetadata(response.headers);
      const contentLength = response.headers.get("content-length");
      return {
        key,
        body,
        size: contentLength !== null && Number.isFinite(Number(contentLength)) ? Number(contentLength) : body.byteLength,
        etag: stripQuotes(response.headers.get("etag")),
        contentType: response.headers.get("content-type"),
        lastModified: response.headers.get("last-modified"),
        ...(metadata ? { metadata } : {}),
      };
    },

    async head(key: string): Promise<StorageObject | null> {
      const response = await send("HEAD", objectUrl(key));
      if (response.status === 404) return null;
      if (!response.ok) throw await failure(response, `HEAD ${key}`);
      const metadata = parseUserMetadata(response.headers);
      const contentLength = response.headers.get("content-length");
      const size =
        contentLength !== null && Number.isFinite(Number(contentLength))
          ? Number(contentLength)
          : await sizeFromRange(objectUrl(key));
      return {
        key,
        size,
        etag: stripQuotes(response.headers.get("etag")),
        contentType: response.headers.get("content-type"),
        lastModified: response.headers.get("last-modified"),
        ...(metadata ? { metadata } : {}),
      };
    },

    async delete(key: string): Promise<void> {
      const response = await send("DELETE", objectUrl(key));
      if (response.status === 404 || response.ok) return;
      throw await failure(response, `DELETE ${key}`);
    },

    async list(listOptions: StorageListOptions = {}): Promise<StorageListResult> {
      const url = bucketUrl();
      url.searchParams.set("list-type", "2");
      if (listOptions.prefix !== undefined) url.searchParams.set("prefix", listOptions.prefix);
      url.searchParams.set("max-keys", String(Math.max(1, Math.floor(listOptions.limit ?? DEFAULT_LIMIT))));
      if (listOptions.cursor) url.searchParams.set("continuation-token", listOptions.cursor);
      const response = await send("GET", url);
      if (!response.ok) throw await failure(response, "ListObjectsV2");
      return parseListObjectsXml(await response.text());
    },

    async getSignedUrl(key: string, urlOptions?: { expiresInSeconds?: number; method?: "GET" | "PUT" }): Promise<string | null> {
      const expiresInSeconds = Math.max(1, Math.floor(urlOptions?.expiresInSeconds ?? 3600));
      const method = urlOptions?.method ?? "GET";
      const url = objectUrl(key);
      url.searchParams.set("X-Amz-Expires", String(expiresInSeconds));
      const signer = new AwsV4Signer({
        method,
        url: url.toString(),
        accessKeyId: options.accessKeyId,
        secretAccessKey: options.secretAccessKey,
        sessionToken: options.sessionToken,
        service: "s3",
        region,
        signQuery: true,
      });
      const signed = await signer.sign();
      return signed.url.toString();
    },
  };

  return Object.assign(adapter, {
    getPublicUrl(key: string): string | null {
      return publicBaseUrl ? `${publicBaseUrl}/${encodeKey(key)}` : null;
    },
  });
}
