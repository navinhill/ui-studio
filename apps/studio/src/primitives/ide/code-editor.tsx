import { useEffect, useRef, useState } from "react"
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands"
import { searchKeymap } from "@codemirror/search"
import { EditorState } from "@codemirror/state"
import { EditorView, keymap } from "@codemirror/view"
import { basicSetup } from "codemirror"
import { Check, Copy, Save, WrapText } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { languageFor, studioEditorTheme } from "./editor-config"

export interface CodeEditorProps {
  path: string
  value: string
  onChange?: (next: string) => void
  onSave?: (value: string) => void
  readOnly?: boolean
  tabSize?: number
  wordWrap?: boolean
  className?: string
}

/**
 * CodeMirror 6 editor absorbed cleanly from studio-admin and wired to ui-studio semantic tokens.
 * Uncontrolled per-keystroke for zero-latency editing; syncs external value changes safely.
 */
export function CodeEditor({
  path,
  value,
  onChange,
  onSave,
  readOnly = false,
  tabSize = 2,
  wordWrap = false,
  className,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  const onSaveRef = useRef(onSave)

  onChangeRef.current = onChange
  onSaveRef.current = onSave

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const view = new EditorView({
      parent: container,
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          history(),
          keymap.of([
            {
              key: "Mod-s",
              preventDefault: true,
              run: (currentView) => {
                onSaveRef.current?.(currentView.state.doc.toString())
                return true
              },
            },
            indentWithTab,
            ...defaultKeymap,
            ...historyKeymap,
            ...searchKeymap,
          ]),
          languageFor(path),
          studioEditorTheme(),
          EditorState.tabSize.of(tabSize),
          EditorState.readOnly.of(Boolean(readOnly)),
          wordWrap ? EditorView.lineWrapping : [],
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current?.(update.state.doc.toString())
            }
          }),
        ],
      }),
    })

    viewRef.current = view

    return () => {
      view.destroy()
      viewRef.current = null
    }
    // `value` is intentionally synchronized in the dedicated effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, readOnly, tabSize, wordWrap])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const current = view.state.doc.toString()
    if (current === value) return
    view.dispatch({
      changes: { from: 0, to: current.length, insert: value },
    })
  }, [value])

  return <div ref={containerRef} className={cn("h-full min-h-0 w-full overflow-auto", className)} />
}

const SAMPLE_TSX = `import { applyTheme, defaultTheme } from "@navin_hill/ui-studio-theme"

export function bootDesignSystem() {
  const theme = {
    ...defaultTheme,
    shell: {
      ...defaultTheme.shell,
      navPlacement: "side" as const,
      selectChevrons: false,
    },
  }

  applyTheme(theme)
  return theme
}
`

export function CodeEditorDemo() {
  const [code, setCode] = useState(SAMPLE_TSX)
  const [wrap, setWrap] = useState(true)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSave = () => {
    setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }))
  }

  return (
    <div className="border-border bg-card flex w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border">
      <div className="border-border bg-[var(--ui-panel,var(--muted)/40)] flex items-center justify-between gap-2 border-b px-3 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono font-medium">src/theme/boot.ts</span>
          <Badge variant="secondary" className="text-[10px]">TypeScript</Badge>
          {savedAt ? <span className="text-muted-foreground text-[11px]">Saved {savedAt}</span> : null}
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="icon-xs"
            variant={wrap ? "secondary" : "ghost"}
            aria-label="Toggle word wrap"
            title="Word wrap"
            aria-pressed={wrap}
            onClick={() => setWrap((w) => !w)}
          >
            <WrapText className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon-xs"
            variant="ghost"
            aria-label={copied ? "Copied" : "Copy code"}
            title={copied ? "Copied" : "Copy code"}
            onClick={() => {
              navigator.clipboard?.writeText(code).catch(() => undefined)
              setCopied(true)
              window.setTimeout(() => setCopied(false), 1200)
            }}
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          </Button>
          <Button type="button" size="icon-xs" variant="outline" aria-label="Save" title="Save" onClick={handleSave}>
            <Save className="size-3.5" />
          </Button>
        </div>
      </div>
      <div className="h-[280px]">
        <CodeEditor path="src/theme/boot.ts" value={code} onChange={setCode} onSave={handleSave} wordWrap={wrap} />
      </div>
    </div>
  )
}
