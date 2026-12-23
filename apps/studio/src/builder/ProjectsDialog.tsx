import { useEffect, useRef, useState } from "react"
import { Copy, Download, FolderOpen, Layers, Plus, Search, Trash2, Upload } from "lucide-react"

import { BUILDER_PRESETS, createPresetDocument, type StudioDocument } from "@navin_hill/ui-studio-builder"
import type { ThemeParams } from "@navin_hill/ui-studio-theme"
import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/registry/bases/base/ui/dialog"
import { Input } from "@/registry/bases/base/ui/input"

import { collectProjectsBackup, downloadProjectsBackup, parseProjectsUpload, restoreProjectsBackup } from "./backup"
import {
  createProject,
  duplicateProject,
  listProjects,
  renameProject,
  type ProjectBackend,
  type ProjectMeta,
} from "./projects"

function formatRelative(ts: number): string {
  const sec = Math.max(0, Math.round((Date.now() - ts) / 1000))
  if (sec < 45) return "just now"
  if (sec < 3600) return `${Math.round(sec / 60)}m ago`
  if (sec < 86400) return `${Math.round(sec / 3600)}h ago`
  return `${Math.round(sec / 86400)}d ago`
}

export function ProjectsDialog({
  open,
  onOpenChange,
  backend,
  activeProjectId,
  activeTheme,
  onSelectProject,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  backend: ProjectBackend | null
  activeProjectId: string | null
  activeTheme: ThemeParams
  onSelectProject: (meta: ProjectMeta, doc: StudioDocument) => void
}) {
  const [projects, setProjects] = useState<ProjectMeta[]>([])
  const [query, setQuery] = useState("")
  const [showNew, setShowNew] = useState(false)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameDraft, setRenameDraft] = useState("")
  const [notice, setNotice] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const refresh = async () => {
    if (!backend) return
    setProjects(await listProjects(backend))
  }

  useEffect(() => {
    if (open) {
      setNotice(null)
      setShowNew(false)
      void refresh()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, backend])

  const filtered = query.trim()
    ? projects.filter((p) => p.title.toLowerCase().includes(query.trim().toLowerCase()))
    : projects

  const handleOpen = async (meta: ProjectMeta) => {
    if (!backend) return
    const doc = await backend.doc(meta.id)
    if (!doc) return
    onSelectProject(meta, doc)
    onOpenChange(false)
  }

  const handleCreateFromPreset = async (presetId: string) => {
    if (!backend) return
    const doc = createPresetDocument(presetId, activeTheme)
    const meta = await createProject(backend, doc, { edited: true })
    await refresh()
    onSelectProject(meta, doc)
    onOpenChange(false)
  }

  const handleDuplicate = async (id: string) => {
    if (!backend) return
    await duplicateProject(backend, id)
    await refresh()
  }

  const handleDelete = async (id: string) => {
    if (!backend) return
    await backend.remove(id)
    await refresh()
  }

  const handleCommitRename = async (id: string) => {
    if (!backend) return
    await renameProject(backend, id, renameDraft)
    setRenamingId(null)
    await refresh()
  }

  const handleExportAll = async () => {
    if (!backend) return
    const backup = await collectProjectsBackup(backend)
    downloadProjectsBackup(backup)
    setNotice(`Exported ${backup.projects.length} project${backup.projects.length === 1 ? "" : "s"} to backup file.`)
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file || !backend) return
    const parsed = parseProjectsUpload(await file.text())
    if (!parsed || parsed.entries.length === 0) {
      setNotice("Could not read project file. Choose a .ui-studio.json or projects backup file.")
      return
    }
    const result = await restoreProjectsBackup(backend, parsed.entries)
    await refresh()
    setNotice(`Imported ${result.added} project${result.added === 1 ? "" : "s"}${result.skipped ? ` (${result.skipped} already present)` : ""}.`)
    if (!parsed.isBackup && result.created[0]) {
      const opened = await backend.doc(result.created[0].id)
      if (opened) {
        onSelectProject(result.created[0], opened)
        onOpenChange(false)
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[84vh] max-w-3xl flex-col gap-4 overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderOpen className="size-4" />
            Builder Projects
          </DialogTitle>
          <DialogDescription>
            Stored locally in your browser via IndexedDB. Create from any starter, import JSON files, or export a full backup.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative min-w-48 flex-1">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects..."
              className="h-8 pl-8 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImportFile} />
            <Button type="button" size="icon-sm" variant="outline" aria-label="Import JSON" title="Import JSON" onClick={() => fileRef.current?.click()}>
              <Upload className="size-3.5" />
            </Button>
            <Button type="button" size="icon-sm" variant="outline" aria-label="Export all projects" title="Export all projects" onClick={handleExportAll}>
              <Download className="size-3.5" />
            </Button>
            <Button type="button" size="icon-sm" aria-label={showNew ? "Back to list" : "New project"} title={showNew ? "Back to list" : "New project"} onClick={() => setShowNew((v) => !v)}>
              <Plus className="size-3.5" />
            </Button>
          </div>
        </div>

        {notice ? <div className="bg-muted text-foreground rounded-md px-3 py-2 text-xs">{notice}</div> : null}

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {showNew ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {BUILDER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => void handleCreateFromPreset(preset.id)}
                  className="border-border bg-card hover:border-primary flex flex-col gap-1.5 rounded-[var(--ui-radius-panel)] border p-3.5 text-left transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading text-sm font-semibold">{preset.title}</span>
                    <Badge variant="secondary" className="text-[10px] uppercase">{preset.mode}</Badge>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">{preset.description}</p>
                </button>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border-border text-muted-foreground flex flex-col items-center justify-center gap-2 rounded-[var(--ui-radius-panel)] border border-dashed py-12 text-xs">
              <Layers className="size-5 opacity-60" />
              <span>No projects match your filter.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filtered.map((proj) => {
                const isActive = proj.id === activeProjectId
                return (
                  <div
                    key={proj.id}
                    className={
                      "border-border bg-card flex flex-col justify-between gap-3 rounded-[var(--ui-radius-panel)] border p-3.5 transition-colors " +
                      (isActive ? "border-primary ring-1 ring-primary/30" : "hover:border-primary/45")
                    }
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        {renamingId === proj.id ? (
                          <form
                            className="flex flex-1 items-center gap-1"
                            onSubmit={(e) => {
                              e.preventDefault()
                              void handleCommitRename(proj.id)
                            }}
                          >
                            <Input
                              autoFocus
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              onBlur={() => void handleCommitRename(proj.id)}
                              className="h-7 text-xs"
                            />
                          </form>
                        ) : (
                          <button
                            type="button"
                            onDoubleClick={() => {
                              setRenamingId(proj.id)
                              setRenameDraft(proj.title)
                            }}
                            onClick={() => void handleOpen(proj)}
                            className="font-heading truncate text-left text-sm font-semibold hover:underline"
                          >
                            {proj.title || "Untitled Project"}
                          </button>
                        )}
                        {isActive ? <Badge variant="secondary" className="text-[10px]">Current</Badge> : null}
                      </div>
                      <div className="text-muted-foreground text-[11px]">
                        {proj.screens} screen{proj.screens === 1 ? "" : "s"}
                        {proj.overlays > 0 ? ` · ${proj.overlays} overlay${proj.overlays === 1 ? "" : "s"}` : ""}
                        {" · "}
                        {formatRelative(proj.updatedAt)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <Button type="button" size="sm" variant={isActive ? "secondary" : "default"} className="h-7 px-3 text-xs" onClick={() => void handleOpen(proj)}>
                        {isActive ? "Continue" : "Open"}
                      </Button>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-[11px]"
                          onClick={() => {
                            setRenamingId(proj.id)
                            setRenameDraft(proj.title)
                          }}
                        >
                          Rename
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7"
                          title="Duplicate"
                          onClick={() => void handleDuplicate(proj.id)}
                        >
                          <Copy className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="text-destructive size-7"
                          title="Delete"
                          disabled={projects.length <= 1}
                          onClick={() => void handleDelete(proj.id)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
