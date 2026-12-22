import { useMemo, useState } from "react"
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileJson,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  FilePlus,
  Search,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export interface FileTreeNode {
  path: string
  name: string
  kind: "file" | "folder"
  dirty?: boolean
  children?: FileTreeNode[]
}

function fileIcon(name: string) {
  if (name.endsWith(".json")) return FileJson
  if (name.endsWith(".ts") || name.endsWith(".tsx") || name.endsWith(".css") || name.endsWith(".py")) {
    return FileCode2
  }
  return FileText
}

function filterTree(nodes: FileTreeNode[], query: string): FileTreeNode[] {
  const q = query.trim().toLowerCase()
  if (!q) return nodes
  const next: FileTreeNode[] = []
  for (const node of nodes) {
    if (node.kind === "folder") {
      const children = filterTree(node.children ?? [], q)
      if (children.length > 0 || node.name.toLowerCase().includes(q)) {
        next.push({ ...node, children })
      }
    } else if (node.name.toLowerCase().includes(q) || node.path.toLowerCase().includes(q)) {
      next.push(node)
    }
  }
  return next
}

function collectFolderPaths(nodes: FileTreeNode[]): string[] {
  const out: string[] = []
  for (const node of nodes) {
    if (node.kind === "folder") {
      out.push(node.path)
      out.push(...collectFolderPaths(node.children ?? []))
    }
  }
  return out
}

export function FileTree({
  nodes,
  selectedPath,
  onSelect,
  onCreateFile,
  onCreateFolder,
  title = "Explorer",
  className,
}: {
  nodes: FileTreeNode[]
  selectedPath?: string | null
  onSelect?: (node: FileTreeNode) => void
  onCreateFile?: () => void
  onCreateFolder?: () => void
  title?: string
  className?: string
}) {
  const [query, setQuery] = useState("")
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(collectFolderPaths(nodes)))

  const visibleNodes = useMemo(() => filterTree(nodes, query), [nodes, query])

  const toggleFolder = (path: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const renderNodes = (list: FileTreeNode[], depth: number) =>
    list.map((node) => {
      const isFolder = node.kind === "folder"
      const isOpen = Boolean(query.trim()) || expanded.has(node.path)
      const isSelected = selectedPath === node.path
      const Icon = isFolder ? (isOpen ? FolderOpen : Folder) : fileIcon(node.name)

      return (
        <div key={node.path}>
          <button
            type="button"
            onClick={() => {
              if (isFolder) toggleFolder(node.path)
              else onSelect?.(node)
            }}
            style={{ paddingLeft: `${10 + depth * 14}px` }}
            className={cn(
              "flex w-full items-center gap-1.5 rounded-[var(--ui-radius-control)] py-1 pr-2 text-left text-xs transition-colors",
              isSelected
                ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                : "text-foreground/85 hover:bg-[var(--ui-control-hover-bg)]",
            )}
          >
            {isFolder ? (
              isOpen ? (
                <ChevronDown className="text-muted-foreground size-3.5 shrink-0" />
              ) : (
                <ChevronRight className="text-muted-foreground size-3.5 shrink-0" />
              )
            ) : (
              <span className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <Icon className="text-muted-foreground size-3.5 shrink-0" />
            <span className="truncate">{node.name}</span>
            {node.dirty ? (
              <span className="bg-primary ml-auto size-1.5 shrink-0 rounded-full" title="Unsaved changes" />
            ) : null}
          </button>
          {isFolder && isOpen && node.children?.length ? renderNodes(node.children, depth + 1) : null}
        </div>
      )
    })

  return (
    <div className={cn("border-border bg-card flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border", className)}>
      <div className="border-border flex items-center justify-between gap-2 border-b px-3 py-2">
        <span className="workbench-label text-[10px] text-muted-foreground">{title}</span>
        <div className="flex items-center gap-0.5">
          {onCreateFile ? (
            <Button type="button" size="icon-xs" variant="ghost" aria-label="New file" onClick={onCreateFile}>
              <FilePlus className="size-3.5" />
            </Button>
          ) : null}
          {onCreateFolder ? (
            <Button type="button" size="icon-xs" variant="ghost" aria-label="New folder" onClick={onCreateFolder}>
              <FolderPlus className="size-3.5" />
            </Button>
          ) : null}
        </div>
      </div>

      <div className="border-border border-b p-2">
        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter files..."
            className="h-7 pl-7 text-xs"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
        {visibleNodes.length > 0 ? (
          renderNodes(visibleNodes, 0)
        ) : (
          <div className="text-muted-foreground py-8 text-center text-xs">No matching files</div>
        )}
      </div>
    </div>
  )
}

export const SAMPLE_WORKSPACE_TREE: FileTreeNode[] = [
  {
    path: "src",
    name: "src",
    kind: "folder",
    children: [
      {
        path: "src/components",
        name: "components",
        kind: "folder",
        children: [
          { path: "src/components/pro-data-table.tsx", name: "pro-data-table.tsx", kind: "file", dirty: true },
          { path: "src/components/network-graph.tsx", name: "network-graph.tsx", kind: "file" },
          { path: "src/components/workflow-canvas.tsx", name: "workflow-canvas.tsx", kind: "file" },
        ],
      },
      {
        path: "src/theme",
        name: "theme",
        kind: "folder",
        children: [
          { path: "src/theme/tokens.css", name: "tokens.css", kind: "file" },
          { path: "src/theme/boot.ts", name: "boot.ts", kind: "file" },
        ],
      },
      { path: "src/App.tsx", name: "App.tsx", kind: "file" },
    ],
  },
  { path: "package.json", name: "package.json", kind: "file" },
  { path: "README.md", name: "README.md", kind: "file" },
]

export function FileTreeDemo() {
  const [selected, setSelected] = useState("src/components/pro-data-table.tsx")
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-[260px_1fr]">
      <FileTree
        nodes={SAMPLE_WORKSPACE_TREE}
        selectedPath={selected}
        onSelect={(node) => setSelected(node.path)}
        className="h-[300px]"
      />
      <div className="border-border bg-card flex flex-col justify-between rounded-[var(--ui-radius-panel)] border p-4 text-xs">
        <div className="space-y-1">
          <span className="workbench-label text-[10px] text-muted-foreground">Active selection</span>
          <p className="font-mono text-sm font-medium">{selected}</p>
          <p className="text-muted-foreground pt-1 leading-relaxed">
            Pluggable file tree primitive designed for local filesystems, Git repos, or virtual workspace adapters without backend lock-in.
          </p>
        </div>
      </div>
    </div>
  )
}
