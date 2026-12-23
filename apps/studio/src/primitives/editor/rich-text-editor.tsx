import { useMemo, useRef, useState } from "react"
import {
  Bold,
  Code,
  Eye,
  Heading2,
  Italic,
  List,
  ListChecks,
  PenLine,
  Quote,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const INITIAL_DOC = `## Design System Release Spec

Ship **unified primitives** across our Studio, Visual Builders, and Open-Code Registry without framework lock-in.

> Every surface, chart, and interactive editor inherits live ThemeParams CSS variables.

- Pro DataTable with drag reorder, resize, pinning, and CSV export
- Media cards, lightbox viewer, and transport-agnostic uploader
- CodeMirror 6 editor, FileTree, and xterm.js terminal surface
- MIT Workflow Canvas and D3 Network Graph

Use \`pnpm build:registry\` to emit updated JSON payloads.`

function renderMarkdownPreview(source: string) {
  const lines = source.split("\n")
  return lines.map((line, idx) => {
    if (line.startsWith("## ")) {
      return (
        <h2 key={idx} className="font-heading mt-3 mb-1.5 text-lg font-semibold tracking-tight first:mt-0">
          {line.slice(3)}
        </h2>
      )
    }
    if (line.startsWith("### ")) {
      return (
        <h3 key={idx} className="font-heading mt-2.5 mb-1 text-base font-semibold">
          {line.slice(4)}
        </h3>
      )
    }
    if (line.startsWith("> ")) {
      return (
        <blockquote
          key={idx}
          className="border-primary/50 bg-muted/40 text-muted-foreground my-2 rounded-r-md border-l-2 px-3 py-1.5 text-sm italic"
        >
          {line.slice(2)}
        </blockquote>
      )
    }
    if (line.startsWith("- [x] ") || line.startsWith("- [ ] ")) {
      const checked = line.startsWith("- [x] ")
      return (
        <div key={idx} className="my-1 flex items-center gap-2 text-sm">
          <span
            className={cn(
              "inline-flex size-3.5 items-center justify-center rounded-xs border text-[10px]",
              checked ? "border-primary bg-primary text-primary-foreground" : "border-border",
            )}
          >
            {checked ? "✓" : ""}
          </span>
          <span className={checked ? "text-muted-foreground line-through" : ""}>{line.slice(6)}</span>
        </div>
      )
    }
    if (line.startsWith("- ")) {
      return (
        <li key={idx} className="ml-5 list-disc text-sm leading-relaxed">
          {line.slice(2)}
        </li>
      )
    }
    if (!line.trim()) return <div key={idx} className="h-2" />
    return (
      <p key={idx} className="text-sm leading-relaxed">
        {line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, pIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={pIdx}>{part.slice(2, -2)}</strong>
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code key={pIdx} className="bg-muted rounded px-1 py-0.5 font-mono text-xs">
                {part.slice(1, -1)}
              </code>
            )
          }
          return <span key={pIdx}>{part}</span>
        })}
      </p>
    )
  })
}

export function RichTextEditor({
  initialValue = INITIAL_DOC,
  onChange,
  className,
}: {
  initialValue?: string
  onChange?: (value: string) => void
  className?: string
}) {
  const [value, setValue] = useState(initialValue)
  const [mode, setMode] = useState<"write" | "preview">("write")
  const areaRef = useRef<HTMLTextAreaElement | null>(null)

  const updateValue = (next: string) => {
    setValue(next)
    onChange?.(next)
  }

  const applyWrap = (prefix: string, suffix = prefix, fallback = "text") => {
    const el = areaRef.current
    if (!el) {
      updateValue(`${value}\n${prefix}${fallback}${suffix}`)
      return
    }
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end) || fallback
    const next = `${value.slice(0, start)}${prefix}${selected}${suffix}${value.slice(end)}`
    updateValue(next)
  }

  const stats = useMemo(() => {
    const words = value.trim() ? value.trim().split(/\s+/).length : 0
    return { words, chars: value.length, readMin: Math.max(1, Math.ceil(words / 200)) }
  }, [value])

  return (
    <div className={cn("border-border bg-card flex w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border", className)}>
      <div className="border-border bg-[var(--ui-panel,var(--muted)/40)] flex flex-wrap items-center justify-between gap-2 border-b px-2.5 py-1.5">
        <div className="flex flex-wrap items-center gap-0.5">
          <Button type="button" size="icon-xs" variant="ghost" title="Heading" onClick={() => applyWrap("\n## ", "", "Section title")}>
            <Heading2 className="size-3.5" />
          </Button>
          <Button type="button" size="icon-xs" variant="ghost" title="Bold" onClick={() => applyWrap("**", "**", "bold")}>
            <Bold className="size-3.5" />
          </Button>
          <Button type="button" size="icon-xs" variant="ghost" title="Italic" onClick={() => applyWrap("_", "_", "italic")}>
            <Italic className="size-3.5" />
          </Button>
          <Button type="button" size="icon-xs" variant="ghost" title="Inline code" onClick={() => applyWrap("`", "`", "token")}>
            <Code className="size-3.5" />
          </Button>
          <Button type="button" size="icon-xs" variant="ghost" title="Quote" onClick={() => applyWrap("\n> ", "", "Callout quote")}>
            <Quote className="size-3.5" />
          </Button>
          <Button type="button" size="icon-xs" variant="ghost" title="Bullet list" onClick={() => applyWrap("\n- ", "", "List item")}>
            <List className="size-3.5" />
          </Button>
          <Button type="button" size="icon-xs" variant="ghost" title="Checklist" onClick={() => applyWrap("\n- [ ] ", "", "Task item")}>
            <ListChecks className="size-3.5" />
          </Button>
        </div>

        <div className="inline-flex items-center gap-0.5 rounded-[var(--ui-radius-control)] border border-border bg-background p-0.5">
          <Button
            type="button"
            size="icon-xs"
            variant={mode === "write" ? "secondary" : "ghost"}
            aria-label="Write"
            title="Write"
            aria-pressed={mode === "write"}
            onClick={() => setMode("write")}
          >
            <PenLine className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon-xs"
            variant={mode === "preview" ? "secondary" : "ghost"}
            aria-label="Preview"
            title="Preview"
            aria-pressed={mode === "preview"}
            onClick={() => setMode("preview")}
          >
            <Eye className="size-3.5" />
          </Button>
        </div>
      </div>

      {mode === "write" ? (
        <Textarea
          ref={areaRef}
          value={value}
          onChange={(e) => updateValue(e.target.value)}
          rows={11}
          className="min-h-[240px] resize-y rounded-none border-0 bg-transparent p-4 font-mono text-xs leading-relaxed shadow-none focus-visible:ring-0"
        />
      ) : (
        <div className="min-h-[240px] p-4">{renderMarkdownPreview(value)}</div>
      )}

      <div className="border-border text-muted-foreground flex items-center justify-between gap-2 border-t px-3 py-1.5 text-[11px]">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[10px]">Markdown</Badge>
          <span>{stats.words} words · {stats.chars} chars</span>
        </div>
        <span>~{stats.readMin} min read</span>
      </div>
    </div>
  )
}

export function RichTextEditorDemo() {
  return <RichTextEditor />
}
