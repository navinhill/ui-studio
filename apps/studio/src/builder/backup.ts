import { parseDocumentJson, type StudioDocument } from "@navin_hill/ui-studio-builder"

import { createProject, listProjects, type ProjectBackend, type ProjectMeta } from "./projects"

/**
 * Single-file backup export & deduplicated restore ported from m3e-canvas (MIT).
 */

export const BACKUP_KIND = "ui-studio-projects"

export interface BackupEntry {
  title: string
  createdAt: number
  updatedAt: number
  doc: StudioDocument
}

export interface ProjectsBackup {
  kind: typeof BACKUP_KIND
  version: 1
  exportedAt: number
  projects: BackupEntry[]
}

export async function collectProjectsBackup(backend: ProjectBackend, now = Date.now()): Promise<ProjectsBackup> {
  const projects: BackupEntry[] = []
  for (const meta of await listProjects(backend)) {
    const doc = await backend.doc(meta.id)
    if (doc) {
      projects.push({ title: meta.title, createdAt: meta.createdAt, updatedAt: meta.updatedAt, doc })
    }
  }
  return { kind: BACKUP_KIND, version: 1, exportedAt: now, projects }
}

export function downloadProjectsBackup(backup: ProjectsBackup, now = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0")
  const filename = `ui-studio-projects-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function parseProjectsUpload(raw: string, now = Date.now()): { isBackup: boolean; entries: BackupEntry[] } | null {
  try {
    const parsed = JSON.parse(raw) as unknown
    if (typeof parsed === "object" && parsed !== null && (parsed as Record<string, unknown>).kind === BACKUP_KIND) {
      const list = (parsed as { projects?: unknown }).projects
      if (!Array.isArray(list)) return null
      const entries: BackupEntry[] = []
      for (const item of list) {
        if (typeof item !== "object" || item === null) continue
        const rec = item as Record<string, unknown>
        const checked = parseDocumentJson(JSON.stringify(rec.doc))
        if (!checked.ok) continue
        const updatedAt = typeof rec.updatedAt === "number" && Number.isFinite(rec.updatedAt) ? rec.updatedAt : now
        const createdAt = typeof rec.createdAt === "number" && Number.isFinite(rec.createdAt) ? Math.min(rec.createdAt, updatedAt) : updatedAt
        entries.push({
          title: typeof rec.title === "string" && rec.title.trim() ? rec.title.trim() : checked.doc.name,
          createdAt,
          updatedAt,
          doc: checked.doc,
        })
      }
      return { isBackup: true, entries }
    }
    const single = parseDocumentJson(raw)
    if (single.ok) {
      return {
        isBackup: false,
        entries: [{ title: single.doc.name, createdAt: now, updatedAt: now, doc: single.doc }],
      }
    }
    return null
  } catch {
    return null
  }
}

const markOf = (m: Pick<ProjectMeta, "title" | "createdAt" | "updatedAt">) =>
  `${m.createdAt}/${m.updatedAt}/${m.title.trim()}`

export async function restoreProjectsBackup(
  backend: ProjectBackend,
  entries: BackupEntry[],
): Promise<{ added: number; skipped: number; created: ProjectMeta[] }> {
  const existing = new Set((await backend.metas()).map(markOf))
  let added = 0
  let skipped = 0
  const created: ProjectMeta[] = []
  for (const entry of entries) {
    const key = markOf(entry)
    if (existing.has(key)) {
      skipped += 1
      continue
    }
    const meta = await createProject(backend, entry.doc, { edited: true, now: entry.updatedAt })
    existing.add(key)
    created.push(meta)
    added += 1
  }
  return { added, skipped, created }
}
