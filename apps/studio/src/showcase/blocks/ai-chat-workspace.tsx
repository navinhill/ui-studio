import { useState } from "react"
import { MessageSquare, Plus, Sparkles } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ChatMessageItem,
  PromptComposer,
  type AiChatMessage,
} from "@/primitives/ai/ai-chat-primitives"
import { cn } from "@/lib/utils"

interface Thread {
  id: string
  title: string
  updated: string
  messages: AiChatMessage[]
}

const INITIAL_THREADS: Thread[] = [
  {
    id: "t-1",
    title: "Design System Cutover",
    updated: "2m ago",
    messages: [
      {
        id: "m-1",
        role: "user",
        content: "Audit our data table requirements and outline the v9 feature bundle.",
        timestamp: "09:14",
      },
      {
        id: "m-2",
        role: "assistant",
        model: "studio-pro",
        timestamp: "09:14",
        steps: [
          { id: "s1", label: "Inspected packages/shell/src/lib/data-table-features.ts", status: "done" },
          { id: "s2", label: "Added columnOrderingFeature, columnPinningFeature, columnResizingFeature", status: "done" },
        ],
        content:
          "Configured a single tree-shakeable TanStack Table v9 feature registry supporting drag-reorder, drag-resize, pinning, faceted filters, pagination, and CSV export.",
        artifact: {
          id: "a-1",
          title: "pro-data-table-features.ts",
          language: "ts",
          code: `export const proDataTableFeatures = tableFeatures({\n  columnOrderingFeature,\n  columnPinningFeature,\n  columnResizingFeature,\n  rowSortingFeature,\n  rowPaginationFeature,\n})`,
        },
      },
    ],
  },
  {
    id: "t-2",
    title: "Shell Switcher Architecture",
    updated: "1h ago",
    messages: [
      {
        id: "m-3",
        role: "user",
        content: "Which content-agnostic shells should App Builder support?",
        timestamp: "08:05",
      },
      {
        id: "m-4",
        role: "assistant",
        model: "code-agent",
        timestamp: "08:05",
        content:
          "Seven structural shells cover 95% of apps: Sidebar, Inset Sidebar, Dual Rail, Top Nav, Hybrid, Workstation IDE Split, and Minimal Focus.",
      },
    ],
  },
]

export function AiChatWorkspaceBlock() {
  const [threads, setThreads] = useState<Thread[]>(INITIAL_THREADS)
  const [activeId, setActiveId] = useState(INITIAL_THREADS[0]!.id)
  const [draft, setDraft] = useState("")
  const [model, setModel] = useState("studio-pro")

  const activeThread = threads.find((t) => t.id === activeId) ?? threads[0]!

  const handleSend = (text = draft) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: now,
    }
    const aiMsg: AiChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      model,
      timestamp: now,
      steps: [
        { id: "r1", label: "Loaded active ThemeParams & registry catalog", status: "done" },
        { id: "r2", label: "Synthesized Base UI implementation", status: "done" },
      ],
      content: `Prepared a clean, token-aligned solution for "${trimmed}". Ready to copy or drop into your active screen.`,
    }
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id ? { ...t, updated: "Just now", messages: [...t.messages, userMsg, aiMsg] } : t,
      ),
    )
    setDraft("")
  }

  const createThread = () => {
    const id = `t-${Date.now().toString(36)}`
    const next: Thread = {
      id,
      title: `New Thread ${threads.length + 1}`,
      updated: "Just now",
      messages: [
        {
          id: `welcome-${id}`,
          role: "assistant",
          model,
          timestamp: "Now",
          content: "Started a fresh conversation. Ask about components, shells, charts, or builder schemas.",
        },
      ],
    }
    setThreads((prev) => [next, ...prev])
    setActiveId(id)
  }

  return (
    <div className="border-border bg-card grid min-h-[540px] w-full grid-cols-1 overflow-hidden rounded-[var(--ui-radius-panel)] border md:grid-cols-[240px_1fr]">
      <aside className="border-border bg-[var(--ui-panel,var(--muted)/30)] flex flex-col border-b md:border-r md:border-b-0">
        <div className="border-border flex items-center justify-between gap-2 border-b px-3 py-2.5">
          <span className="flex items-center gap-1.5 text-xs font-semibold">
            <Sparkles className="text-primary size-3.5" /> AI Threads
          </span>
          <Button type="button" size="icon-xs" variant="outline" aria-label="New thread" onClick={createThread}>
            <Plus className="size-3.5" />
          </Button>
        </div>
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
          {threads.map((thread) => (
            <button
              key={thread.id}
              type="button"
              onClick={() => setActiveId(thread.id)}
              className={cn(
                "flex flex-col gap-0.5 rounded-[var(--ui-radius-control)] px-2.5 py-2 text-left text-xs transition-colors",
                thread.id === activeThread.id
                  ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                  : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]",
              )}
            >
              <span className="flex items-center gap-1.5 truncate">
                <MessageSquare className="size-3 shrink-0 opacity-70" />
                <span className="truncate">{thread.title}</span>
              </span>
              <span className="text-muted-foreground pl-4.5 text-[10px]">{thread.updated}</span>
            </button>
          ))}
        </div>
      </aside>

      <section className="bg-background flex min-h-0 flex-col">
        <header className="border-border flex items-center justify-between gap-2 border-b px-4 py-2.5">
          <span className="truncate text-sm font-medium">{activeThread.title}</span>
          <Badge variant="secondary" className="text-[10px]">
            {activeThread.messages.length} messages
          </Badge>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
          {activeThread.messages.map((msg) => (
            <ChatMessageItem key={msg.id} message={msg} />
          ))}
        </div>

        <div className="border-border border-t p-3">
          <PromptComposer
            value={draft}
            onChange={setDraft}
            onSubmit={() => handleSend()}
            model={model}
            onModelChange={setModel}
            suggestions={["Generate an inset shell", "Build a Kanban column", "Draft a changelog entry"]}
            onSelectSuggestion={(s) => handleSend(s)}
          />
        </div>
      </section>
    </div>
  )
}
