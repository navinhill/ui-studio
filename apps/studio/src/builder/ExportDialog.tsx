import { useMemo, useState } from "react"
import { Download, Upload } from "lucide-react"

import {
  exportAppManifest,
  exportCliInstall,
  exportDocumentJson,
  exportScreenTsx,
  exportStaticHtml,
  parseDocumentJson,
  type ScreenId,
  type StudioDocument,
} from "@navin_hill/ui-studio-builder"
import { Button } from "@/registry/bases/base/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/registry/bases/base/ui/dialog"
import { Textarea } from "@/registry/bases/base/ui/textarea"

import { CopyIconButton } from "../components/CopyIconButton"

type ExportTab = "tsx" | "html" | "cli" | "manifest" | "json" | "mcp"

const TABS: Array<{ id: ExportTab; label: string; ext: string; mime: string }> = [
  { id: "tsx", label: "React TSX", ext: "tsx", mime: "text/plain" },
  { id: "html", label: "Static HTML + CSS", ext: "html", mime: "text/html" },
  { id: "cli", label: "CLI / Registry", ext: "sh", mime: "text/plain" },
  { id: "manifest", label: "AppManifest", ext: "ts", mime: "text/plain" },
  { id: "json", label: "Project JSON", ext: "ui-studio.json", mime: "application/json" },
  { id: "mcp", label: "Agent MCP", ext: "mcp.json", mime: "application/json" },
]

const MCP_CONFIG_SNIPPET = JSON.stringify(
  {
    mcpServers: {
      "ui-studio": {
        command: "node",
        args: ["packages/mcp/src/cli.ts"],
      },
    },
  },
  null,
  2,
)

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function ExportDialog({
  open,
  onOpenChange,
  doc,
  screenId,
  dark,
  onImportDocument,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  doc: StudioDocument
  screenId?: ScreenId
  dark: boolean
  onImportDocument: (next: StudioDocument) => void
}) {
  const [tab, setTab] = useState<ExportTab>("tsx")
  const [htmlDark, setHtmlDark] = useState(dark)
  const [importOpen, setImportOpen] = useState(false)
  const [importDraft, setImportDraft] = useState("")
  const [importError, setImportError] = useState<string | null>(null)

  const content = useMemo(() => {
    if (!open) return ""
    switch (tab) {
      case "tsx":
        return exportScreenTsx(doc, screenId)
      case "html":
        return exportStaticHtml(doc, { screenId, dark: htmlDark })
      case "cli":
        return exportCliInstall(doc)
      case "manifest":
        return exportAppManifest(doc)
      case "json":
        return exportDocumentJson(doc)
      case "mcp":
        return MCP_CONFIG_SNIPPET
    }
  }, [open, tab, doc, screenId, htmlDark])

  const activeTabMeta = TABS.find((t) => t.id === tab) ?? TABS[0]!
  const filename = `${doc.app.slug || "ui-studio-export"}.${activeTabMeta.ext}`

  const handleImport = () => {
    const parsed = parseDocumentJson(importDraft)
    if (!parsed.ok) {
      setImportError(parsed.errors.slice(0, 3).join(" · "))
      return
    }
    setImportError(null)
    setImportOpen(false)
    setImportDraft("")
    onImportDocument(parsed.doc)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] max-w-4xl flex-col gap-4 overflow-hidden">
        <DialogHeader>
          <DialogTitle>Export {doc.name}</DialogTitle>
          <DialogDescription>
            Copy or download clean React TSX, standalone HTML and CSS, registry install commands, or project JSON.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {TABS.map((t) => (
              <Button
                key={t.id}
                type="button"
                size="sm"
                variant={tab === t.id && !importOpen ? "default" : "outline"}
                onClick={() => { setImportOpen(false); setTab(t.id) }}
              >
                {t.label}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {tab === "html" && !importOpen ? (
              <Button type="button" size="sm" variant="outline" onClick={() => setHtmlDark((v) => !v)}>
                HTML Mode: {htmlDark ? "Dark" : "Light"}
              </Button>
            ) : null}
            <Button
              type="button"
              size="icon-sm"
              variant={importOpen ? "default" : "ghost"}
              aria-label="Import JSON"
              title="Import JSON"
              onClick={() => setImportOpen((v) => !v)}
            >
              <Upload className="size-3.5" />
            </Button>
            {!importOpen ? (
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                aria-label="Download"
                title={`Download ${filename}`}
                onClick={() => downloadText(filename, content, activeTabMeta.mime)}
              >
                <Download className="size-3.5" />
              </Button>
            ) : null}
          </div>
        </div>

        {importOpen ? (
          <div className="flex flex-col gap-3">
            <Textarea
              rows={12}
              value={importDraft}
              onChange={(e) => setImportDraft(e.target.value)}
              placeholder="Paste a .ui-studio.json project document..."
              className="font-mono text-xs"
            />
            {importError ? <p className="text-destructive text-xs">{importError}</p> : null}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setImportOpen(false)}>
                Cancel
              </Button>
              <Button type="button" size="sm" onClick={handleImport}>
                Load Project
              </Button>
            </div>
          </div>
        ) : (
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-md border">
            <CopyIconButton
              label={`Copy ${activeTabMeta.label}`}
              resolveValue={() => Promise.resolve(content)}
              className="absolute top-2 right-2 z-10"
            />
            <pre className="bg-muted text-muted-foreground h-[420px] overflow-auto p-4 pr-12 font-mono text-xs leading-relaxed">
              <code>{content}</code>
            </pre>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
