import type { StudioDocument } from "@navin_hill/ui-studio-builder"

export interface AgentBuildRecord {
  id: string
  title: string
  mode: "app" | "bento"
  updatedAt: string
  updatedBy: "agent" | "user"
  doc: StudioDocument
}

export function readBuildQueryParam(): string | null {
  if (typeof window === "undefined") return null
  const idx = window.location.hash.indexOf("?")
  if (idx === -1) return null
  const params = new URLSearchParams(window.location.hash.slice(idx + 1))
  return params.get("build")
}

export async function fetchAgentBuilds(): Promise<AgentBuildRecord[]> {
  try {
    const response = await fetch("/__studio_api/builds", { cache: "no-store" })
    if (!response.ok) return []
    const contentType = response.headers.get("content-type") ?? ""
    if (!contentType.includes("application/json")) return []
    const payload = (await response.json()) as { builds?: AgentBuildRecord[] }
    return Array.isArray(payload.builds) ? payload.builds : []
  } catch {
    return []
  }
}

export function subscribeAgentBuilds(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof EventSource === "undefined") return () => undefined
  let source: EventSource | null = null
  try {
    source = new EventSource("/__studio_api/events")
    source.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as { type?: string }
        if (msg.type === "builds-changed") onChange()
      } catch {
        // ignore keepalive frames
      }
    }
    source.onerror = () => {
      // Static builds without the dev bridge will close silently.
      source?.close()
    }
  } catch {
    return () => undefined
  }
  return () => {
    source?.close()
  }
}
