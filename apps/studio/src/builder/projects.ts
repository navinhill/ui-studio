import { parseDocumentJson, validateDocument, type StudioDocument } from "@navin_hill/ui-studio-builder"

/**
 * Local-first multi-project persistence engine inspired by m3e-canvas (MIT).
 * Stores project metadata and full StudioDocuments in IndexedDB with localStorage
 * and in-memory fallbacks, non-overlapping atomic saves, and Web Locks multi-tab awareness.
 */

export interface ProjectMeta {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  edited: boolean
  screens: number
  overlays: number
  mode: StudioDocument["mode"]
}

export interface StoredProject {
  meta: ProjectMeta
  doc: StudioDocument | null
}

export interface ProjectBackend {
  readonly kind: "idb" | "storage" | "memory"
  metas(): Promise<ProjectMeta[]>
  meta(id: string): Promise<ProjectMeta | null>
  doc(id: string): Promise<StudioDocument | null>
  write(meta: ProjectMeta, doc?: StudioDocument | null): Promise<void>
  remove(id: string): Promise<void>
}

export const LAST_PROJECT_KEY = "ui-studio:builder:last"
const LEGACY_KEYS = ["ui-studio-builder-v1:app-builder", "ui-studio-builder-v1:bento-builder"] as const
const LEGACY_ADOPTED_KEY = "ui-studio:builder:legacy-adopted"

export const projectLockName = (id: string) => `ui-studio:builder:project:${id}`

const uid = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID().replace(/-/g, "").slice(0, 16)
    : `${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)

const isMeta = (v: unknown): v is ProjectMeta =>
  isRecord(v) &&
  typeof v.id === "string" &&
  typeof v.title === "string" &&
  Number.isFinite(v.createdAt) &&
  Number.isFinite(v.updatedAt) &&
  typeof v.edited === "boolean" &&
  Number.isFinite(v.screens)

export function describeProjectDoc(meta: ProjectMeta, doc: StudioDocument | null): ProjectMeta {
  if (!doc) return meta
  return {
    ...meta,
    title: doc.name?.trim() || meta.title || "Untitled Project",
    screens: doc.screens.length,
    overlays: doc.overlays.length,
    mode: doc.mode,
  }
}

const clone = <T,>(v: T): T => (v === null || v === undefined ? v : structuredClone(v))

export function memoryBackend(): ProjectBackend {
  const metas = new Map<string, ProjectMeta>()
  const docs = new Map<string, StudioDocument | null>()
  return {
    kind: "memory",
    metas: async () => [...metas.values()].map(clone),
    meta: async (id) => clone(metas.get(id) ?? null),
    doc: async (id) => clone(docs.get(id) ?? null),
    write: async (meta, doc) => {
      metas.set(meta.id, clone(meta))
      if (doc !== undefined) docs.set(meta.id, clone(doc))
    },
    remove: async (id) => {
      metas.delete(id)
      docs.delete(id)
    },
  }
}

const INDEX_KEY = "ui-studio:projects:index"
const docKey = (id: string) => `ui-studio:projects:doc:${id}`

export function storageBackend(storage: Pick<Storage, "getItem" | "setItem" | "removeItem">): ProjectBackend {
  const readIndex = (): ProjectMeta[] => {
    try {
      const parsed: unknown = JSON.parse(storage.getItem(INDEX_KEY) ?? "[]")
      return Array.isArray(parsed) ? parsed.filter(isMeta) : []
    } catch {
      return []
    }
  }
  return {
    kind: "storage",
    metas: async () => readIndex(),
    meta: async (id) => readIndex().find((m) => m.id === id) ?? null,
    doc: async (id) => {
      try {
        const raw = storage.getItem(docKey(id))
        if (!raw) return null
        const parsed = parseDocumentJson(raw)
        return parsed.ok ? parsed.doc : null
      } catch {
        return null
      }
    },
    write: async (meta, doc) => {
      if (doc !== undefined) {
        if (doc === null) storage.removeItem(docKey(meta.id))
        else storage.setItem(docKey(meta.id), JSON.stringify(doc))
      }
      const next = [...readIndex().filter((m) => m.id !== meta.id), meta]
      storage.setItem(INDEX_KEY, JSON.stringify(next))
    },
    remove: async (id) => {
      storage.setItem(INDEX_KEY, JSON.stringify(readIndex().filter((m) => m.id !== id)))
      storage.removeItem(docKey(id))
    },
  }
}

const DB_NAME = "ui-studio-builder-v2"
const DB_VERSION = 1
const STORE_META = "meta"
const STORE_DOCS = "doc"

function openDb(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = factory.open(DB_NAME, DB_VERSION)
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      reject(new Error("IndexedDB open timeout"))
    }, 4500)

    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_META)) db.createObjectStore(STORE_META, { keyPath: "id" })
      if (!db.objectStoreNames.contains(STORE_DOCS)) db.createObjectStore(STORE_DOCS)
    }
    req.onsuccess = () => {
      clearTimeout(timer)
      if (timedOut) req.result.close()
      else resolve(req.result)
    }
    req.onerror = () => {
      clearTimeout(timer)
      reject(req.error)
    }
  })
}

function idbBackend(connect: () => Promise<IDBDatabase>): ProjectBackend {
  let held: Promise<IDBDatabase> | null = null
  const open = () =>
    (held ??= connect().then(
      (db) => {
        const current = held
        const drop = () => {
          if (held === current) held = null
        }
        db.onclose = drop
        db.onversionchange = () => {
          db.close()
          drop()
        }
        return db
      },
      (err) => {
        held = null
        throw err
      },
    ))

  const run = async <T,>(
    stores: string[],
    mode: IDBTransactionMode,
    work: (tx: IDBTransaction) => IDBRequest<T> | void,
  ): Promise<T | undefined> => {
    const once = (db: IDBDatabase) =>
      new Promise<T | undefined>((resolve, reject) => {
        const tx = db.transaction(stores, mode)
        let out: T | undefined
        const req = work(tx)
        if (req) req.onsuccess = () => (out = req.result)
        tx.oncomplete = () => resolve(out)
        tx.onerror = () => reject(tx.error)
        tx.onabort = () => reject(tx.error ?? new Error("IDB transaction aborted"))
      })
    const active = open()
    try {
      return await once(await active)
    } catch (err) {
      if ((err as { name?: string } | null)?.name !== "InvalidStateError") throw err
      if (held === active) held = null
      return once(await open())
    }
  }

  return {
    kind: "idb",
    metas: async () => ((await run<ProjectMeta[]>([STORE_META], "readonly", (tx) => tx.objectStore(STORE_META).getAll())) ?? []).filter(isMeta),
    meta: async (id) => {
      const v = await run<unknown>([STORE_META], "readonly", (tx) => tx.objectStore(STORE_META).get(id))
      return isMeta(v) ? v : null
    },
    doc: async (id) => ((await run<StudioDocument | null>([STORE_DOCS], "readonly", (tx) => tx.objectStore(STORE_DOCS).get(id))) ?? null),
    write: async (meta, doc) => {
      await run([STORE_META, STORE_DOCS], "readwrite", (tx) => {
        tx.objectStore(STORE_META).put(meta)
        if (doc !== undefined) {
          if (doc) tx.objectStore(STORE_DOCS).put(doc, meta.id)
          else tx.objectStore(STORE_DOCS).delete(meta.id)
        }
      })
    },
    remove: async (id) => {
      await run([STORE_META, STORE_DOCS], "readwrite", (tx) => {
        tx.objectStore(STORE_META).delete(id)
        tx.objectStore(STORE_DOCS).delete(id)
      })
    },
  }
}

let cachedBackend: Promise<ProjectBackend> | null = null

export function openProjectsBackend(): Promise<ProjectBackend> {
  cachedBackend ??= (async () => {
    if (typeof indexedDB !== "undefined") {
      try {
        let first: IDBDatabase | null = await openDb(indexedDB)
        return idbBackend(() => {
          const db = first
          first = null
          return db ? Promise.resolve(db) : openDb(indexedDB)
        })
      } catch {
        // Fall through to localStorage
      }
    }
    try {
      localStorage.setItem("ui-studio:probe", "1")
      localStorage.removeItem("ui-studio:probe")
      return storageBackend(localStorage)
    } catch {
      return memoryBackend()
    }
  })()
  return cachedBackend
}

export async function listProjects(backend: ProjectBackend): Promise<ProjectMeta[]> {
  return (await backend.metas()).sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt)
}

export async function createProject(
  backend: ProjectBackend,
  doc: StudioDocument,
  opts: { edited?: boolean; now?: number } = {},
): Promise<ProjectMeta> {
  const now = opts.now ?? Date.now()
  const meta = describeProjectDoc(
    {
      id: uid(),
      title: doc.name || "Untitled Project",
      createdAt: now,
      updatedAt: now,
      edited: opts.edited ?? true,
      screens: doc.screens.length,
      overlays: doc.overlays.length,
      mode: doc.mode,
    },
    doc,
  )
  await backend.write(meta, doc)
  return meta
}

export async function loadProject(backend: ProjectBackend, id: string): Promise<StoredProject | null> {
  const meta = await backend.meta(id)
  if (!meta) return null
  const doc = await backend.doc(id)
  return { meta, doc }
}

export async function renameProject(backend: ProjectBackend, id: string, title: string): Promise<ProjectMeta | null> {
  const existing = await loadProject(backend, id)
  if (!existing) return null
  const trimmed = title.trim() || "Untitled Project"
  const nextDoc = existing.doc ? { ...existing.doc, name: trimmed, app: { ...existing.doc.app, title: trimmed } } : null
  const nextMeta = describeProjectDoc({ ...existing.meta, title: trimmed, updatedAt: Date.now(), edited: true }, nextDoc)
  await backend.write(nextMeta, nextDoc ?? undefined)
  return nextMeta
}

export async function duplicateProject(backend: ProjectBackend, id: string): Promise<ProjectMeta | null> {
  const existing = await loadProject(backend, id)
  if (!existing?.doc) return null
  const copyDoc: StudioDocument = {
    ...structuredClone(existing.doc),
    id: uid(),
    name: `${existing.meta.title} Copy`,
    updatedAt: new Date().toISOString(),
  }
  return createProject(backend, copyDoc, { edited: true })
}

/**
 * Receives an incoming design (from a share link or JSON file):
 * overwrites current only if untouched, otherwise creates a fresh project so nothing is lost.
 */
export async function receiveProject(
  backend: ProjectBackend,
  current: ProjectMeta | null,
  doc: StudioDocument,
): Promise<ProjectMeta> {
  if (!current || current.edited) {
    return createProject(backend, doc, { edited: true })
  }
  const nextMeta = describeProjectDoc({ ...current, updatedAt: Date.now(), edited: true }, doc)
  await backend.write(nextMeta, doc)
  return nextMeta
}

/** Adopts any existing v1 localStorage drafts into the multi-project store once. */
export async function adoptLegacyDrafts(backend: ProjectBackend): Promise<void> {
  try {
    if (localStorage.getItem(LEGACY_ADOPTED_KEY)) return
    for (const key of LEGACY_KEYS) {
      const raw = localStorage.getItem(key)
      if (!raw) continue
      const parsed = parseDocumentJson(raw)
      if (parsed.ok && validateDocument(parsed.doc).length === 0) {
        await createProject(backend, parsed.doc, { edited: true })
      }
    }
    localStorage.setItem(LEGACY_ADOPTED_KEY, "1")
  } catch {
    // Ignore storage access errors
  }
}

export async function resolveInitialProject(
  backend: ProjectBackend,
  wantedId: string | null,
  fallbackDoc: () => StudioDocument,
): Promise<StoredProject> {
  await adoptLegacyDrafts(backend)
  let lastId: string | null = null
  try {
    lastId = localStorage.getItem(LAST_PROJECT_KEY)
  } catch {}

  const candidates = [wantedId, lastId, (await listProjects(backend))[0]?.id ?? null]
  for (const id of candidates) {
    if (!id) continue
    const loaded = await loadProject(backend, id)
    if (loaded?.doc) {
      try {
        localStorage.setItem(LAST_PROJECT_KEY, loaded.meta.id)
      } catch {}
      return loaded
    }
  }

  const doc = fallbackDoc()
  const meta = await createProject(backend, doc, { edited: false })
  try {
    localStorage.setItem(LAST_PROJECT_KEY, meta.id)
  } catch {}
  return { meta, doc }
}

export interface ProjectSaver {
  meta(): ProjectMeta
  push(doc: StudioDocument): void
  idle(): Promise<void>
  dispose(): void
}

/** Non-overlapping atomic saver with deduplication and retry. */
export function createProjectSaver(
  backend: ProjectBackend,
  initialMeta: ProjectMeta,
  onWritten?: (meta: ProjectMeta) => void,
): ProjectSaver {
  let meta = initialMeta
  let lastJson: string | null = null
  let pendingDoc: StudioDocument | null = null
  let running: Promise<void> | null = null
  let retryTimer: ReturnType<typeof setTimeout> | null = null
  let disposed = false

  const pump = (): Promise<void> => {
    if (retryTimer) {
      clearTimeout(retryTimer)
      retryTimer = null
    }
    if (running || disposed) return running ?? Promise.resolve()
    running = (async () => {
      await Promise.resolve()
      while (pendingDoc && !disposed) {
        const nextDoc = pendingDoc
        pendingDoc = null
        try {
          await backend.write(meta, nextDoc)
          onWritten?.(meta)
        } catch {
          pendingDoc = pendingDoc ?? nextDoc
          if (!disposed) retryTimer = setTimeout(() => void pump(), 3500)
          break
        }
      }
      running = null
    })()
    return running
  }

  return {
    meta: () => meta,
    push(doc) {
      const json = JSON.stringify(doc)
      if (json === lastJson) return
      const isFirst = lastJson === null
      lastJson = json
      meta = describeProjectDoc(
        isFirst ? meta : { ...meta, edited: true, updatedAt: Date.now() },
        doc,
      )
      if (isFirst) return
      pendingDoc = doc
      void pump()
    },
    idle: () => running ?? Promise.resolve(),
    dispose() {
      disposed = true
      if (retryTimer) clearTimeout(retryTimer)
    },
  }
}

export async function isProjectOpenElsewhere(id: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.locks) return false
  try {
    if (typeof navigator.locks.query === "function") {
      return ((await navigator.locks.query()).held ?? []).some((l) => l.name === projectLockName(id))
    }
    return false
  } catch {
    return false
  }
}
