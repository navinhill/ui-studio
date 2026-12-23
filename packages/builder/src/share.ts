import type { StudioDocument } from "./schema.ts"
import { validateDocument } from "./validate.ts"

/**
 * Zero-backend share link codec ported from m3e-canvas (MIT).
 * Compresses a StudioDocument with raw deflate + base64url into a query/hash param (`docz=`),
 * falling back to plain encoded JSON (`doc=`) when CompressionStream is unavailable.
 */

export const DOC_PARAM = "doc"
export const DOCZ_PARAM = "docz"

function toBase64Url(bytes: Uint8Array): string {
  let bin = ""
  for (const b of bytes) bin += String.fromCharCode(b)
  if (typeof btoa === "function") {
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
  }
  return Buffer.from(bytes).toString("base64url")
}

function fromBase64Url(encoded: string): Uint8Array {
  if (typeof atob === "function") {
    const b64 = encoded.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (encoded.length % 4)) % 4)
    const bin = atob(b64)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  }
  return new Uint8Array(Buffer.from(encoded, "base64url"))
}

async function pipeStream(
  bytes: Uint8Array,
  stream: { readable: ReadableStream; writable: WritableStream },
): Promise<Uint8Array> {
  const writer = stream.writable.getWriter()
  writer.write(bytes).catch(() => {})
  writer.close().catch(() => {})
  return new Uint8Array(await new Response(stream.readable).arrayBuffer())
}

/** Strips large inline data-URL images so share links remain compact and safe to copy. */
export function shareableDocument(doc: StudioDocument): StudioDocument {
  const copy = structuredClone(doc)
  for (const screen of copy.screens) {
    if (screen.backdrop?.imageUrl && !/^https?:\/\//i.test(screen.backdrop.imageUrl)) {
      screen.backdrop = { ...screen.backdrop, imageUrl: undefined }
    }
  }
  for (const node of Object.values(copy.nodes)) {
    if (node.backdrop?.imageUrl && !/^https?:\/\//i.test(node.backdrop.imageUrl)) {
      node.backdrop = { ...node.backdrop, imageUrl: undefined }
    }
    if ((node.kind === "widget" || node.kind === "marketing") && typeof node.props.src === "string") {
      if (!/^https?:\/\//i.test(node.props.src)) {
        node.props = { ...node.props, src: "" }
      }
    }
  }
  return copy
}

export async function encodeShareParam(doc: StudioDocument): Promise<{ param: typeof DOCZ_PARAM | typeof DOC_PARAM; value: string }> {
  const json = JSON.stringify(shareableDocument(doc))
  if (typeof CompressionStream !== "undefined") {
    try {
      const packed = await pipeStream(new TextEncoder().encode(json), new CompressionStream("deflate-raw"))
      return { param: DOCZ_PARAM, value: toBase64Url(packed) }
    } catch {
      // Fall through to plain JSON encoding
    }
  }
  return { param: DOC_PARAM, value: encodeURIComponent(json) }
}

/** Builds a clickable Studio Builder share URL carrying the entire document in the hash query. */
export async function createShareLink(doc: StudioDocument, baseUrl: string): Promise<string> {
  const cleanBase = baseUrl.split("#")[0]!.replace(/\/$/, "")
  const { param, value } = await encodeShareParam(doc)
  return `${cleanBase}/#/builders/studio?${param}=${value}`
}

/** Extracts query params from either a full URL, hash fragment, or raw query string. */
function extractParams(input: string): URLSearchParams {
  const hashPart = input.includes("#") ? input.slice(input.indexOf("#") + 1) : input
  const queryPart = hashPart.includes("?") ? hashPart.slice(hashPart.indexOf("?") + 1) : hashPart
  return new URLSearchParams(queryPart)
}

export function hasSharePayload(input: string): boolean {
  const params = extractParams(input)
  return params.has(DOCZ_PARAM) || params.has(DOC_PARAM)
}

export async function decodeShareLink(input: string): Promise<StudioDocument | null> {
  const params = extractParams(input)
  try {
    let json: string | null = null
    const packed = params.get(DOCZ_PARAM)?.replace(/\s+/g, "").replace(/=+$/, "") ?? null
    if (packed) {
      if (!/^[A-Za-z0-9_/-]+$/.test(packed)) return null
      if (typeof DecompressionStream !== "undefined") {
        const bytes = await pipeStream(fromBase64Url(packed), new DecompressionStream("deflate-raw"))
        json = new TextDecoder().decode(bytes)
      }
    } else {
      json = params.get(DOC_PARAM)
    }
    if (!json) return null
    const parsed = JSON.parse(json) as StudioDocument
    return validateDocument(parsed).length === 0 ? parsed : null
  } catch {
    return null
  }
}
