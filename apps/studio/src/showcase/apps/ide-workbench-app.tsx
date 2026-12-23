import { useState } from "react"
import { Bot, Check, Play, Save, Sparkles } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { ChatMessageItem, PromptComposer, type AiChatMessage } from "@/primitives/ai/ai-chat-primitives"
import { CodeEditor } from "@/primitives/ide/code-editor"
import { FileTree, SAMPLE_WORKSPACE_TREE } from "@/primitives/ide/file-tree"
import { TerminalSurface } from "@/primitives/ide/terminal-surface"
import { cn } from "@/lib/utils"

const INITIAL_FILES: Record<string, string> = {
  "src/components/pro-data-table.tsx": `import { useTable, tableFeatures, columnOrderingFeature } from "@tanstack/react-table"

export function DataGridShell<T extends object>({ data }: { data: T[] }) {
  return <section className="rounded-[var(--ui-radius-panel)] border p-4">{data.length} records</section>
}
`,
  "src/components/network-graph.tsx": `import { computeStructuredGraphLayout } from "./graph-layout"

export function layoutSystemGraph(nodes: Array<{ id: string; connections: number }>) {
  return computeStructuredGraphLayout(nodes, [], 960, 540)
}
`,
  "src/components/workflow-canvas.tsx": `import { ReactFlow, Background, Controls } from "@xyflow/react"

export function PipelineCanvas() {
  return <ReactFlow nodes={[]} edges={[]} fitView><Background /><Controls /></ReactFlow>
}
`,
  "src/theme/tokens.css": `:root {
  --ui-radius-panel: 0.75rem;
  --ui-radius-control: 0.5rem;
}
`,
  "src/theme/boot.ts": `import { applyTheme, createDefaultTheme } from "@navin_hill/ui-studio-theme"

applyTheme(createDefaultTheme())
`,
  "src/App.tsx": `export default function App() {
  return <main className="p-8 font-heading">Welcome to ui-studio</main>
}
`,
  "package.json": `{
  "name": "@navin_hill/workspace-app",
  "private": true,
  "license": "MIT"
}
`,
  "README.md": `# Workspace App

Built with ui-studio primitives, CodeMirror 6, and xterm.js.
`,
}

/**
 * Full IDE & AI Workbench App uniting our Layer 1 FileTree, CodeEditor (CodeMirror 6),
 * TerminalSurface (xterm.js), and collapsible AI Chat panel inside resizable split panes.
 */
export function IdeWorkbenchApp() {
  const [files, setFiles] = useState<Record<string, string>>(INITIAL_FILES)
  const [openTabs, setOpenTabs] = useState<string[]>([
    "src/components/pro-data-table.tsx",
    "src/theme/tokens.css",
  ])
  const [activePath, setActivePath] = useState("src/components/pro-data-table.tsx")
  const [dirtyPaths, setDirtyPaths] = useState<Set<string>>(() => new Set())
  const [aiOpen, setAiOpen] = useState(true)
  const [aiDraft, setAiDraft] = useState("")
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([
    {
      id: "ide-ai-1",
      role: "assistant",
      model: "code-agent",
      timestamp: "Now",
      content: "Connected to active workspace buffer. Ask me to explain, refactor, or generate tests for the current file.",
    },
  ])
  const [savedFlash, setSavedFlash] = useState(false)

  const selectFile = (path: string) => {
    setActivePath(path)
    if (!openTabs.includes(path)) setOpenTabs((prev) => [...prev, path])
  }

  const updateBuffer = (next: string) => {
    setFiles((prev) => ({ ...prev, [activePath]: next }))
    setDirtyPaths((prev) => new Set(prev).add(activePath))
  }

  const saveCurrent = () => {
    setDirtyPaths((prev) => {
      const next = new Set(prev)
      next.delete(activePath)
      return next
    })
    setSavedFlash(true)
    window.setTimeout(() => setSavedFlash(false), 1200)
  }

  const sendAiPrompt = () => {
    if (!aiDraft.trim()) return
    const text = aiDraft.trim()
    setAiMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: text, timestamp: "Now" },
      {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        model: "code-agent",
        timestamp: "Now",
        steps: [{ id: "s1", label: `Read ${activePath}`, status: "done" }],
        content: `Reviewed ${activePath} (${(files[activePath] ?? "").split("\n").length} lines). Suggestion for "${text}" is ready to apply.`,
      },
    ])
    setAiDraft("")
  }

  return (
    <div className="bg-background flex h-[640px] w-full flex-col overflow-hidden">
      <header className="border-border bg-[var(--ui-panel,var(--card))] flex h-11 shrink-0 items-center justify-between gap-2 border-b px-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-heading font-semibold">IDE & AI Workbench</span>
          <Badge variant="outline" className="font-mono text-[10px]">
            {activePath}
          </Badge>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="icon-xs"
            variant="outline"
            onClick={saveCurrent}
            aria-label={savedFlash ? "Saved" : "Save"}
            title={savedFlash ? "Saved" : "Save"}
          >
            {savedFlash ? <Check className="size-3.5" /> : <Save className="size-3.5" />}
          </Button>
          <Button type="button" size="icon-xs" variant="secondary" aria-label="Run" title="Run">
            <Play className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon-xs"
            variant={aiOpen ? "default" : "outline"}
            aria-pressed={aiOpen}
            aria-label="Toggle assistant"
            title="Assistant"
            onClick={() => setAiOpen((v) => !v)}
          >
            <Sparkles className="size-3.5" />
          </Button>
        </div>
      </header>

      <div className="min-h-0 flex-1">
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel defaultSize="23%" minSize="18%" maxSize="36%">
            <FileTree
              nodes={SAMPLE_WORKSPACE_TREE}
              selectedPath={activePath}
              onSelect={(node) => selectFile(node.path)}
              className="rounded-none border-0 border-r"
            />
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={aiOpen ? "49%" : "77%"} minSize="35%">
            <ResizablePanelGroup orientation="vertical">
              <ResizablePanel defaultSize="62%" minSize="32%">
                <div className="flex h-full flex-col">
                  <div className="border-border bg-muted/30 flex h-8 shrink-0 items-center gap-1 overflow-x-auto border-b px-2">
                    {openTabs.map((tabPath) => {
                      const label = tabPath.split("/").pop() ?? tabPath
                      const isActive = tabPath === activePath
                      const isDirty = dirtyPaths.has(tabPath)
                      return (
                        <button
                          key={tabPath}
                          type="button"
                          onClick={() => setActivePath(tabPath)}
                          className={cn(
                            "flex items-center gap-1.5 rounded-t px-2.5 py-1 font-mono text-[11px]",
                            isActive
                              ? "bg-background text-foreground font-medium"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <span>{label}</span>
                          {isDirty ? <span className="bg-primary size-1.5 rounded-full" /> : null}
                        </button>
                      )
                    })}
                  </div>
                  <div className="min-h-0 flex-1">
                    <CodeEditor
                      path={activePath}
                      value={files[activePath] ?? ""}
                      onChange={updateBuffer}
                      onSave={saveCurrent}
                      wordWrap
                    />
                  </div>
                </div>
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize="38%" minSize="22%">
                <TerminalSurface
                  title="Workspace Shell"
                  cwd="~/ui-studio"
                  height={190}
                  className="h-full rounded-none border-0 border-t"
                />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>

          {aiOpen ? (
            <>
              <ResizableHandle />
              <ResizablePanel defaultSize="28%" minSize="22%" maxSize="42%">
                <aside className="border-border bg-[var(--ui-panel,var(--card))] flex h-full flex-col border-l">
                  <div className="border-border flex h-8 shrink-0 items-center gap-1.5 border-b px-3 text-xs font-medium">
                    <Bot className="text-primary size-3.5" /> Code Assistant
                  </div>
                  <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
                    {aiMessages.map((msg) => (
                      <ChatMessageItem key={msg.id} message={msg} />
                    ))}
                  </div>
                  <div className="border-border border-t p-2.5">
                    <PromptComposer
                      value={aiDraft}
                      onChange={setAiDraft}
                      onSubmit={sendAiPrompt}
                      placeholder="Ask about this file..."
                    />
                  </div>
                </aside>
              </ResizablePanel>
            </>
          ) : null}
        </ResizablePanelGroup>
      </div>
    </div>
  )
}
