import { useMemo, useState } from "react"
import { Folder, LayoutGrid, List, Search, Star, UploadCloud } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  FileDropzone,
  MediaGrid,
  MediaLightbox,
  SAMPLE_MEDIA_ITEMS,
  type MediaItem,
  type MediaKind,
} from "@/primitives/media/media-primitives"
import { cn } from "@/lib/utils"

const FOLDERS = [
  { id: "all", label: "All Assets", count: 6 },
  { id: "brand", label: "Brand & Heroes", count: 2 },
  { id: "motion", label: "Motion & Audio", count: 2 },
  { id: "docs", label: "Specs & Diagrams", count: 2 },
] as const

/**
 * Media Gallery & Asset Manager block (inspired by studio-admin/file-manager),
 * built with MediaGrid, MediaLightbox, and transport-agnostic FileDropzone.
 */
export function MediaGalleryBlock() {
  const [items, setItems] = useState<MediaItem[]>(SAMPLE_MEDIA_ITEMS)
  const [folder, setFolder] = useState<string>("all")
  const [kindFilter, setKindFilter] = useState<MediaKind | "all">("all")
  const [query, setQuery] = useState("")
  const [view, setView] = useState<"grid" | "list">("grid")
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const [uploadOpen, setUploadOpen] = useState(false)
  const [listLightboxId, setListLightboxId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (folder === "brand" && !item.tags?.some((t) => ["Brand", "Shader"].includes(t))) return false
      if (folder === "motion" && item.kind !== "video" && item.kind !== "audio") return false
      if (folder === "docs" && item.kind !== "document" && !item.tags?.includes("Docs")) return false
      if (kindFilter !== "all" && item.kind !== kindFilter) return false
      if (q && !item.title.toLowerCase().includes(q) && !(item.subtitle ?? "").toLowerCase().includes(q)) return false
      return true
    })
  }, [folder, items, kindFilter, query])

  const toggleSelect = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const toggleStar = (id: string) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, starred: !it.starred } : it)))

  const handleUpload = (files: File[]) => {
    const added: MediaItem[] = files.map((file, idx) => ({
      id: `upload-${Date.now()}-${idx}`,
      title: file.name.replace(/\.[^.]+$/, ""),
      subtitle: file.type || "Uploaded asset",
      kind: file.type.startsWith("video/")
        ? "video"
        : file.type.startsWith("audio/")
          ? "audio"
          : file.type.startsWith("image/")
            ? "image"
            : "document",
      pattern: "mesh",
      toneIndex: (((items.length + idx) % 5) + 1) as 1 | 2 | 3 | 4 | 5,
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      updatedAt: "Just now",
      tags: ["Uploaded"],
    }))
    setItems((prev) => [...added, ...prev])
  }

  return (
    <div className="border-border bg-card flex w-full flex-col gap-5 rounded-[var(--ui-radius-panel)] border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-base font-semibold tracking-tight">Media Library</h3>
          <p className="text-muted-foreground text-xs">
            Browse folders, inspect assets in the keyboard-enabled lightbox, or upload via the dropzone.
          </p>
        </div>

        <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
          <DialogTrigger render={<Button type="button" size="sm" className="h-8 gap-1.5 text-xs" />}>
            <UploadCloud className="size-3.5" /> Upload assets
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Upload Media Assets</DialogTitle>
              <DialogDescription>
                Files are validated client-side and added directly to the gallery preview.
              </DialogDescription>
            </DialogHeader>
            <FileDropzone onUpload={handleUpload} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {FOLDERS.map((f) => {
          const active = folder === f.id
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFolder(f.id)}
              className={cn(
                "flex items-center gap-2.5 rounded-[var(--ui-radius-control)] border px-3 py-2.5 text-left transition-colors",
                active
                  ? "border-primary bg-primary/8 text-foreground"
                  : "border-border bg-background hover:border-primary/40",
              )}
            >
              <Folder className={cn("size-4 shrink-0", active ? "text-primary" : "text-muted-foreground")} />
              <div className="min-w-0">
                <div className="truncate text-xs font-medium">{f.label}</div>
                <div className="text-muted-foreground text-[11px]">{f.count} items</div>
              </div>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] max-w-xs flex-1">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search assets..."
              className="h-8 pl-8 text-xs"
            />
          </div>
          {(["all", "image", "video", "audio", "document"] as const).map((k) => (
            <Button
              key={k}
              type="button"
              size="xs"
              variant={kindFilter === k ? "secondary" : "ghost"}
              onClick={() => setKindFilter(k)}
              className="capitalize"
            >
              {k}
            </Button>
          ))}
        </div>

        <div className="inline-flex items-center gap-0.5 rounded-[var(--ui-radius-control)] border border-border bg-background p-0.5">
          <Button
            type="button"
            size="icon-xs"
            variant={view === "grid" ? "secondary" : "ghost"}
            aria-label="Grid view"
            onClick={() => setView("grid")}
          >
            <LayoutGrid className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon-xs"
            variant={view === "list" ? "secondary" : "ghost"}
            aria-label="List view"
            onClick={() => setView("list")}
          >
            <List className="size-3.5" />
          </Button>
        </div>
      </div>

      {view === "grid" ? (
        <MediaGrid
          items={filtered}
          columns={3}
          selectedIds={selected}
          onSelect={toggleSelect}
          onToggleStar={toggleStar}
        />
      ) : (
        <div className="border-border divide-border divide-y overflow-hidden rounded-[var(--ui-radius-panel)] border bg-background">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setListLightboxId(item.id)}
              className="hover:bg-muted/40 flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <div className="truncate font-medium">{item.title}</div>
                <div className="text-muted-foreground truncate text-[11px]">{item.subtitle}</div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge variant="outline" className="capitalize text-[10px]">
                  {item.kind}
                </Badge>
                <span className="text-muted-foreground w-16 text-right font-mono tabular-nums">
                  {item.size}
                </span>
                <button
                  type="button"
                  aria-label="Toggle star"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleStar(item.id)
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Star className={cn("size-3.5", item.starred && "fill-primary text-primary")} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <MediaLightbox
        items={filtered}
        activeId={listLightboxId}
        onClose={() => setListLightboxId(null)}
        onChangeActive={setListLightboxId}
      />
    </div>
  )
}
