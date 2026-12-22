import type { ComponentType } from "react"
import catalog from "../catalog/generated.json"
import curated from "./curated-groups.json"
import type { CatalogGroup } from "../catalog/types"
import { demoModules, demoSources } from "./generated-modules"

type Loader = () => Promise<unknown>

const components = demoModules as Record<string, Loader>
const sources = demoSources as Record<string, Loader>

// Demo modules and their source text are cached for the whole session: the
// browser caches the chunks, and these maps skip re-resolving the module and
// re-reading source on every page visit.
const componentCache = new Map<string, Promise<ComponentType>>()
const sourceCache = new Map<string, Promise<string>>()

/** Loads a mounted demo module from the generated, catalog-backed import map. Cached. */
export function preloadDemo(file: string): Promise<ComponentType> {
  const cached = componentCache.get(file)
  if (cached) return cached
  const loader = components[file]
  if (!loader) return Promise.reject(new Error("No mounted module for " + file))
  const promise = loader().then((loaded) => {
    const mod = loaded as Record<string, unknown>
    const named = Object.entries(mod).find(
      ([key, value]) =>
        key !== "default" &&
        /^[A-Z]/.test(key) &&
        (typeof value === "function" || (typeof value === "object" && value !== null)),
    )
    const component = (mod.default ?? named?.[1]) as ComponentType | undefined
    if (!component) throw new Error("No component export in " + file)
    return component
  })
  componentCache.set(file, promise)
  promise.catch(() => componentCache.delete(file))
  return promise
}

export const loadDemoComponent = preloadDemo

/** Loads the source text of a mounted vendor file. Cached; call only when code is shown. */
export function loadSource(file: string): Promise<string> {
  const cached = sourceCache.get(file)
  if (cached) return cached
  const loader = sources[file]
  const promise = loader ? loader().then((text) => String(text)) : Promise.resolve("")
  sourceCache.set(file, promise)
  promise.catch(() => sourceCache.delete(file))
  return promise
}

/**
 * Warms demo modules when the browser is idle. Used for the current page's
 * remaining demos and for link hover intent so scrolling and revisits are instant.
 */
export function preloadDemos(files: string[], timeout = 1800) {
  if (!files.length || typeof window === "undefined") return
  const run = () => {
    for (const file of files) {
      if (!components[file] || componentCache.has(file)) continue
      void preloadDemo(file).catch(() => undefined)
    }
  }
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number }).requestIdleCallback
  if (typeof idle === "function") idle(run, { timeout })
  else window.setTimeout(run, 250)
}

export type CuratedKind = "shells" | "icons"
export type StudioGroup = CatalogGroup & { kind?: CuratedKind }

/** Upstream shadcn groups plus the studio's curated shells and icons groups. */
export const groups: StudioGroup[] = [
  ...(catalog.groups as StudioGroup[]),
  ...(curated as unknown as { groups: StudioGroup[] }).groups,
]
