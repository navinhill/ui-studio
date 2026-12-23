import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react"
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  FileAudio,
  FileText,
  Film,
  Image as ImageIcon,
  Play,
  Star,
  Trash2,
  UploadCloud,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

export type MediaKind = "image" | "video" | "audio" | "document"
export type MediaPattern = "aurora" | "mesh" | "editorial" | "grid" | "waves" | "prism"

export interface MediaItem {
  id: string
  title: string
  subtitle?: string
  kind: MediaKind
  aspect?: "square" | "video" | "portrait"
  pattern?: MediaPattern
  toneIndex?: 1 | 2 | 3 | 4 | 5
  src?: string
  size?: string
  dimensions?: string
  duration?: string
  tags?: string[]
  updatedAt?: string
  starred?: boolean
}

const TONE_VARS: Record<number, [string, string]> = {
  1: ["var(--chart-1)", "var(--chart-2)"],
  2: ["var(--chart-2)", "var(--chart-3)"],
  3: ["var(--chart-3)", "var(--chart-4)"],
  4: ["var(--chart-4)", "var(--chart-5)"],
  5: ["var(--chart-5)", "var(--chart-1)"],
}

/**
 * Self-contained, theme-reactive procedural visual canvas used whenever a
 * MediaItem has no external URL so cards & galleries stay crisp offline.
 */
export function MediaArtwork({
  pattern = "aurora",
  toneIndex = 1,
  className,
}: {
  pattern?: MediaPattern
  toneIndex?: 1 | 2 | 3 | 4 | 5
  className?: string
}) {
  const [c1, c2] = TONE_VARS[toneIndex] ?? ["var(--chart-1)", "var(--chart-2)"]
  return (
    <div
      className={cn("relative h-full w-full overflow-hidden", className)}
      style={{
        background:
          pattern === "mesh"
            ? `radial-gradient(circle at 20% 25%, color-mix(in oklab, ${c1} 65%, transparent), transparent 55%), radial-gradient(circle at 80% 75%, color-mix(in oklab, ${c2} 65%, transparent), transparent 58%), var(--muted)`
            : pattern === "editorial"
              ? `linear-gradient(135deg, color-mix(in oklab, ${c1} 42%, var(--card)) 0%, color-mix(in oklab, ${c2} 28%, var(--muted)) 100%)`
              : pattern === "prism"
                ? `conic-gradient(from 120deg at 55% 45%, color-mix(in oklab, ${c1} 50%, var(--card)), color-mix(in oklab, ${c2} 45%, var(--muted)), color-mix(in oklab, ${c1} 35%, var(--background)))`
                : `linear-gradient(155deg, color-mix(in oklab, ${c1} 52%, var(--background)) 0%, color-mix(in oklab, ${c2} 42%, var(--card)) 100%)`,
      }}
    >
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="none"
        className="h-full w-full opacity-55"
        aria-hidden="true"
      >
        {pattern === "grid" ? (
          <>
            <defs>
              <pattern id={`grid-${toneIndex}`} width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="320" height="200" fill={`url(#grid-${toneIndex})`} />
            <circle cx="220" cy="74" r="52" fill={c1} fillOpacity="0.35" />
            <rect x="44" y="96" width="112" height="64" rx="10" fill={c2} fillOpacity="0.35" />
          </>
        ) : pattern === "waves" ? (
          <>
            <path d="M0,120 C75,70 155,175 240,115 C275,90 300,98 320,108 L320,200 L0,200 Z" fill={c1} fillOpacity="0.35" />
            <path d="M0,152 C95,112 185,188 320,134 L320,200 L0,200 Z" fill={c2} fillOpacity="0.45" />
          </>
        ) : (
          <>
            <circle cx="88" cy="68" r="56" fill={c1} fillOpacity="0.32" />
            <circle cx="238" cy="136" r="68" fill={c2} fillOpacity="0.28" />
            <path d="M30,175 L138,88 L204,142 L292,62" fill="none" stroke="currentColor" strokeOpacity="0.24" strokeWidth="2" />
          </>
        )}
      </svg>
    </div>
  )
}

const KIND_ICON: Record<MediaKind, typeof ImageIcon> = {
  image: ImageIcon,
  video: Film,
  audio: FileAudio,
  document: FileText,
}

export function MediaCard({
  item,
  selected,
  onSelect,
  onPreview,
  onToggleStar,
  className,
}: {
  item: MediaItem
  selected?: boolean
  onSelect?: (id: string) => void
  onPreview?: (item: MediaItem) => void
  onToggleStar?: (id: string) => void
  className?: string
}) {
  const Icon = KIND_ICON[item.kind]
  const aspectClass =
    item.aspect === "square"
      ? "aspect-square"
      : item.aspect === "portrait"
        ? "aspect-[3/4]"
        : "aspect-[16/10]"

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border bg-card transition-all",
        selected ? "border-primary ring-2 ring-primary/25" : "border-border hover:border-primary/50",
        className,
      )}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onPreview?.(item)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onPreview?.(item)
          }
        }}
        className={cn("relative w-full cursor-pointer overflow-hidden bg-muted", aspectClass)}
      >
        {item.src ? (
          <img
            src={item.src}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <MediaArtwork
            pattern={item.pattern}
            toneIndex={item.toneIndex}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}

        {item.kind === "video" || item.kind === "audio" ? (
          <div className="bg-background/80 text-foreground absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm">
            <Play className="size-2.5 fill-current" />
            {item.duration ?? "0:42"}
          </div>
        ) : null}

        <div className="absolute top-2 right-2 left-2 flex items-center justify-between gap-1">
          {onSelect ? (
            <button
              type="button"
              aria-label={selected ? `Deselect ${item.title}` : `Select ${item.title}`}
              onClick={(e) => {
                e.stopPropagation()
                onSelect(item.id)
              }}
              className={cn(
                "inline-flex size-6 items-center justify-center rounded-md border backdrop-blur-sm transition-opacity",
                selected
                  ? "border-primary bg-primary text-primary-foreground opacity-100"
                  : "border-border/70 bg-background/80 text-foreground opacity-0 group-hover:opacity-100",
              )}
            >
              {selected ? <Check className="size-3.5" /> : null}
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            {onToggleStar ? (
              <button
                type="button"
                aria-label={item.starred ? "Remove star" : "Star item"}
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleStar(item.id)
                }}
                className="border-border/70 bg-background/80 text-foreground hover:bg-background inline-flex size-6 items-center justify-center rounded-md border backdrop-blur-sm"
              >
                <Star className={cn("size-3.5", item.starred && "fill-primary text-primary")} />
              </button>
            ) : null}
            {onPreview ? (
              <button
                type="button"
                aria-label={`Inspect ${item.title}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onPreview(item)
                }}
                className="border-border/70 bg-background/80 text-foreground hover:bg-background inline-flex size-6 items-center justify-center rounded-md border backdrop-blur-sm"
              >
                <Expand className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium">{item.title}</span>
          <Icon className="text-muted-foreground size-3.5 shrink-0" />
        </div>
        <div className="text-muted-foreground flex items-center justify-between gap-2 text-[11px]">
          <span className="truncate">{item.subtitle ?? item.dimensions ?? item.kind}</span>
          {item.size ? <span className="shrink-0 font-mono tabular-nums">{item.size}</span> : null}
        </div>
        {item.tags && item.tags.length > 0 ? (
          <div className="mt-1 flex flex-wrap gap-1">
            {item.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="px-1.5 py-0 text-[10px]">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function MediaLightbox({
  items,
  activeId,
  onClose,
  onChangeActive,
}: {
  items: MediaItem[]
  activeId: string | null
  onClose: () => void
  onChangeActive: (id: string) => void
}) {
  const [zoomed, setZoomed] = useState(false)
  const index = activeId ? items.findIndex((item) => item.id === activeId) : -1
  const active = index >= 0 ? items[index] : null

  const goPrev = useCallback(() => {
    if (index <= 0) return
    setZoomed(false)
    onChangeActive(items[index - 1]!.id)
  }, [index, items, onChangeActive])

  const goNext = useCallback(() => {
    if (index < 0 || index >= items.length - 1) return
    setZoomed(false)
    onChangeActive(items[index + 1]!.id)
  }, [index, items, onChangeActive])

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev()
      if (e.key === "ArrowRight") goNext()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, goNext, goPrev])

  return (
    <Dialog open={Boolean(active)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl gap-4 p-5">
        {active ? (
          <>
            <DialogHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
              <div>
                <DialogTitle className="font-heading text-base">{active.title}</DialogTitle>
                <DialogDescription className="text-xs">
                  {[active.kind.toUpperCase(), active.dimensions, active.size, active.updatedAt]
                    .filter(Boolean)
                    .join(" · ")}
                </DialogDescription>
              </div>
              <div className="flex items-center gap-1 pr-6">
                <Button
                  type="button"
                  size="icon-xs"
                  variant="outline"
                  aria-label={zoomed ? "Zoom out" : "Zoom in"}
                  onClick={() => setZoomed((z) => !z)}
                >
                  {zoomed ? <ZoomOut className="size-3.5" /> : <ZoomIn className="size-3.5" />}
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="outline"
                  aria-label="Previous item"
                  disabled={index <= 0}
                  onClick={goPrev}
                >
                  <ChevronLeft className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="outline"
                  aria-label="Next item"
                  disabled={index >= items.length - 1}
                  onClick={goNext}
                >
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>
            </DialogHeader>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-muted">
              <div
                className={cn(
                  "h-full w-full transition-transform duration-300",
                  zoomed && "scale-125",
                )}
              >
                {active.src ? (
                  <img src={active.src} alt={active.title} className="h-full w-full object-cover" />
                ) : (
                  <MediaArtwork pattern={active.pattern} toneIndex={active.toneIndex} />
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {(active.tags ?? []).map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground tabular-nums">
                  {index + 1} / {items.length}
                </span>
                <Button type="button" size="icon-sm" variant="outline" aria-label="Download" title="Download" onClick={onClose}>
                  <Download className="size-3.5" />
                </Button>
              </div>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

export function MediaGrid({
  items,
  columns = 3,
  selectedIds,
  onSelect,
  onToggleStar,
  className,
}: {
  items: MediaItem[]
  columns?: 2 | 3 | 4
  selectedIds?: Set<string>
  onSelect?: (id: string) => void
  onToggleStar?: (id: string) => void
  className?: string
}) {
  const [lightboxId, setLightboxId] = useState<string | null>(null)
  const colClass =
    columns === 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : columns === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"

  return (
    <>
      <div className={cn("grid gap-4", colClass, className)}>
        {items.map((item) => (
          <MediaCard
            key={item.id}
            item={item}
            selected={selectedIds?.has(item.id)}
            onSelect={onSelect}
            onToggleStar={onToggleStar}
            onPreview={(it) => setLightboxId(it.id)}
          />
        ))}
      </div>
      <MediaLightbox
        items={items}
        activeId={lightboxId}
        onClose={() => setLightboxId(null)}
        onChangeActive={setLightboxId}
      />
    </>
  )
}

export interface QueuedUpload {
  id: string
  name: string
  size: number
  type: string
  progress: number
  status: "uploading" | "done" | "error"
  error?: string
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Transport-agnostic file dropzone and upload queue.
 * Accepts an optional `onUpload` handler; falls back to an instant local progress simulation in previews.
 */
export function FileDropzone({
  accept = "image/*,video/*,.pdf,.json",
  maxSizeBytes = 10 * 1024 * 1024,
  maxFiles = 6,
  onUpload,
  className,
}: {
  accept?: string
  maxSizeBytes?: number
  maxFiles?: number
  onUpload?: (files: File[]) => Promise<void> | void
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)
  const [queue, setQueue] = useState<QueuedUpload[]>([])

  const enqueueFiles = useCallback(
    (incoming: File[]) => {
      const slice = incoming.slice(0, maxFiles)
      const created: QueuedUpload[] = slice.map((file) => {
        const tooBig = file.size > maxSizeBytes
        return {
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          size: file.size,
          type: file.type || "application/octet-stream",
          progress: tooBig ? 0 : 18,
          status: tooBig ? "error" : "uploading",
          error: tooBig ? `Exceeds ${formatBytes(maxSizeBytes)} limit` : undefined,
        }
      })

      setQueue((prev) => [...created, ...prev].slice(0, maxFiles))

      const validFiles = slice.filter((f) => f.size <= maxSizeBytes)
      if (validFiles.length > 0 && onUpload) {
        Promise.resolve(onUpload(validFiles))
          .then(() => {
            const validNames = new Set(validFiles.map((f) => f.name))
            setQueue((prev) =>
              prev.map((q) => (validNames.has(q.name) && q.status === "uploading" ? { ...q, progress: 100, status: "done" } : q)),
            )
          })
          .catch(() => {
            setQueue((prev) =>
              prev.map((q) => (q.status === "uploading" ? { ...q, status: "error", error: "Upload failed" } : q)),
            )
          })
        return
      }

      // Clean client-side completion animation when no external transport is wired
      for (const item of created) {
        if (item.status !== "uploading") continue
        window.setTimeout(() => {
          setQueue((prev) => prev.map((q) => (q.id === item.id ? { ...q, progress: 68 } : q)))
        }, 220)
        window.setTimeout(() => {
          setQueue((prev) => prev.map((q) => (q.id === item.id ? { ...q, progress: 100, status: "done" } : q)))
        }, 520)
      }
    },
    [maxFiles, maxSizeBytes, onUpload],
  )

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    enqueueFiles(Array.from(e.dataTransfer.files))
  }

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) enqueueFiles(Array.from(e.target.files))
    e.target.value = ""
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--ui-radius-panel)] border-2 border-dashed px-6 py-8 text-center transition-colors",
          dragging
            ? "border-primary bg-primary/5"
            : "border-border bg-muted/20 hover:border-primary/50 hover:bg-muted/35",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          onChange={handleFileInput}
          className="hidden"
        />
        <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-full">
          <UploadCloud className="size-5" />
        </div>
        <div className="space-y-0.5">
          <p className="text-sm font-medium">Drop files here or click to browse</p>
          <p className="text-muted-foreground text-xs">
            Up to {maxFiles} files · Max {formatBytes(maxSizeBytes)} each · Transport-agnostic
          </p>
        </div>
      </div>

      {queue.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Upload queue ({queue.length})</span>
            <button
              type="button"
              onClick={() => setQueue([])}
              aria-label="Clear upload queue"
              title="Clear queue"
              className="hover:text-foreground inline-flex size-6 items-center justify-center rounded-[var(--ui-radius-control)]"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
          {queue.map((item) => (
            <div
              key={item.id}
              className="border-border bg-card flex flex-col gap-1.5 rounded-[var(--ui-radius-control)] border px-3 py-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{item.name}</span>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-muted-foreground font-mono text-[11px]">
                    {formatBytes(item.size)}
                  </span>
                  <Badge
                    variant={
                      item.status === "done"
                        ? "secondary"
                        : item.status === "error"
                          ? "destructive"
                          : "outline"
                    }
                    className="text-[10px]"
                  >
                    {item.status === "done" ? "Ready" : item.status === "error" ? "Error" : `${item.progress}%`}
                  </Badge>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => setQueue((prev) => prev.filter((q) => q.id !== item.id))}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </div>
              {item.error ? (
                <p className="text-destructive text-[11px]">{item.error}</p>
              ) : (
                <Progress value={item.progress} className="h-1.5" />
              )}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export const SAMPLE_MEDIA_ITEMS: MediaItem[] = [
  {
    id: "m-1",
    title: "Rosewood Editorial Hero",
    subtitle: "Campaign key visual",
    kind: "image",
    pattern: "aurora",
    toneIndex: 1,
    dimensions: "2400 × 1500",
    size: "1.8 MB",
    updatedAt: "2h ago",
    tags: ["Brand", "Hero"],
    starred: true,
  },
  {
    id: "m-2",
    title: "Product Walkthrough Reel",
    subtitle: "Launch teaser cut",
    kind: "video",
    pattern: "waves",
    toneIndex: 2,
    dimensions: "1920 × 1080",
    duration: "1:24",
    size: "14.2 MB",
    updatedAt: "5h ago",
    tags: ["Motion", "Launch"],
  },
  {
    id: "m-3",
    title: "Design Token Architecture",
    subtitle: "System diagram export",
    kind: "image",
    pattern: "grid",
    toneIndex: 3,
    dimensions: "1800 × 1200",
    size: "840 KB",
    updatedAt: "Yesterday",
    tags: ["System", "Docs"],
  },
  {
    id: "m-4",
    title: "Ambient Studio Theme",
    subtitle: "Interactive demo audio",
    kind: "audio",
    pattern: "prism",
    toneIndex: 4,
    duration: "2:08",
    size: "4.6 MB",
    updatedAt: "2d ago",
    tags: ["Audio"],
  },
  {
    id: "m-5",
    title: "Mesh Shader Backdrop",
    subtitle: "Surface preset texture",
    kind: "image",
    pattern: "mesh",
    toneIndex: 5,
    dimensions: "3200 × 2000",
    size: "2.4 MB",
    updatedAt: "3d ago",
    tags: ["Shader", "Surface"],
    starred: true,
  },
  {
    id: "m-6",
    title: "Q4 Release Spec",
    subtitle: "Product brief deck",
    kind: "document",
    pattern: "editorial",
    toneIndex: 2,
    dimensions: "18 pages",
    size: "3.1 MB",
    updatedAt: "4d ago",
    tags: ["Spec", "PDF"],
  },
]

export function MediaPrimitivesDemo() {
  const [items, setItems] = useState(SAMPLE_MEDIA_ITEMS)
  const [selected, setSelected] = useState<Set<string>>(() => new Set(["m-1"]))

  const toggleSelect = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const toggleStar = (id: string) =>
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, starred: !item.starred } : item)))

  return (
    <div className="flex w-full flex-col gap-6">
      <MediaGrid
        items={items}
        columns={3}
        selectedIds={selected}
        onSelect={toggleSelect}
        onToggleStar={toggleStar}
      />
      <FileDropzone />
    </div>
  )
}
