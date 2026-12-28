export type ListeningRoomPageId = "home" | "guide" | "not-found"

export interface ListeningRoomLocation {
  page: ListeningRoomPageId
  anchor?: string
}

export const LISTENING_ROOM_PAGE_ROUTES: Record<ListeningRoomPageId, string> = {
  home: "/",
  guide: "/guide",
  "not-found": "/404",
}

export const LISTENING_ROOM_PAGE_TITLES: Record<ListeningRoomPageId, string> = {
  home: "Listening Room",
  guide: "Template Guide",
  "not-found": "404",
}

export function resolveListeningRoomRoute(href: string): ListeningRoomLocation {
  const [rawPath, rawAnchor] = href.split("#")
  const clean = (rawPath ?? "").replace(/\/+$/, "") || "/"
  const anchor = rawAnchor?.trim() || undefined
  if (clean === "/") return { page: "home", ...(anchor ? { anchor } : {}) }
  if (clean === "/guide") return { page: "guide", ...(anchor ? { anchor } : {}) }
  if (clean === "/404") return { page: "not-found" }
  return { page: "not-found" }
}
