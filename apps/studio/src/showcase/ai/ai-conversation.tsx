import { useRef, useState } from "react"
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ExternalLink, FileCode2, FileText, Globe, Paperclip, Send, Sparkles, X } from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Input } from "@/registry/bases/base/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/bases/base/ui/popover"

// 1. Chat & Message Bubble + Scroller
export function AiChatBubbleScrollerDemo() {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [messages, setMessages] = useState([
    { id: 1, role: "user" as const, text: "Compare OKLCH contrast across our light and dark themes." },
    { id: 2, role: "assistant" as const, text: "Both modes pass WCAG AA (≥ 4.5:1) on primary ink and panel surfaces. I also verified chart-1..5 luminance separation." },
    { id: 3, role: "user" as const, text: "Can you generate a summary badge for the builder header?" },
    { id: 4, role: "assistant" as const, text: "Done — attached `ContrastBadge.tsx` wired directly to `--ui-status-success`." },
  ])
  const [draft, setDraft] = useState("")

  const send = () => {
    const t = draft.trim()
    if (!t) return
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "user", text: t },
      { id: Date.now() + 1, role: "assistant", text: `Processed request: "${t}" using active ThemeParams tokens.` },
    ])
    setDraft("")
    window.setTimeout(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }, 30)
  }

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5 text-xs">
        <span className="font-medium">AI Chat, Message, Bubble &amp; Message Scroller</span>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 gap-1 text-xs"
          onClick={() => {
            if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
          }}
        >
          <ArrowDown className="size-3" /> Jump to latest
        </Button>
      </div>
      <div ref={scrollRef} className="flex max-h-64 flex-col gap-3 overflow-y-auto p-4">
        {messages.map((m) => (
          <div key={m.id} className={"flex " + (m.role === "user" ? "justify-end" : "justify-start")}>
            <div
              className={
                "max-w-[78%] rounded-[var(--ui-radius-panel)] px-3.5 py-2 text-xs leading-relaxed " +
                (m.role === "user" ? "bg-primary text-primary-foreground" : "border border-border bg-background text-foreground")
              }
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t border-border p-3">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Message assistant..."
          className="h-8 text-xs"
        />
        <Button size="icon-sm" aria-label="Send" title="Send" onClick={send}>
          <Send className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}

// 2. Message Branch + Prompt Input + Suggestions + Attachments
export function AiBranchPromptAttachmentsDemo() {
  const branches = [
    "Option A: Use `@tanstack/charts` polar marks with `scaleOrdinal` bound to `--chart-1..5`.",
    "Option B: Use EvilCharts ECharts renderer for smooth WebGL/canvas transitions on large datasets.",
    "Option C: Combine both behind a shared responsive card wrapper with zero-chevron selectors.",
  ]
  const [branchIdx, setBranchIdx] = useState(0)
  const [prompt, setPrompt] = useState("")
  const [attachments, setAttachments] = useState([
    { id: "a1", name: "theme-tokens.json", size: "12 KB", kind: "code" },
    { id: "a2", name: "architecture.md", size: "8.4 KB", kind: "doc" },
  ])
  const suggestions = [
    "Audit WCAG contrast ratios",
    "Generate tablecn columns",
    "Export React TSX bundle",
    "Add dark mode preset",
  ]

  return (
    <div className="flex w-full flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      {/* Message Branch */}
      <div className="space-y-2 rounded-[var(--ui-radius-control)] border border-border bg-background p-4">
        <div className="flex items-center justify-between text-xs">
          <Badge variant="outline">MessageBranch</Badge>
          <div className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
            <Button size="sm" variant="ghost" className="size-6 p-0" onClick={() => setBranchIdx((i) => (i + branches.length - 1) % branches.length)}>
              <ChevronLeft className="size-3.5" />
            </Button>
            <span>{branchIdx + 1} / {branches.length}</span>
            <Button size="sm" variant="ghost" className="size-6 p-0" onClick={() => setBranchIdx((i) => (i + 1) % branches.length)}>
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
        <p className="text-sm leading-relaxed">{branches[branchIdx]}</p>
      </div>

      {/* Suggestion Chips */}
      <div className="flex flex-wrap gap-1.5">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setPrompt(s)}
            className="inline-flex items-center gap-1.5 rounded-[var(--ui-radius-pill)] border border-border bg-background px-3 py-1 text-xs transition-colors hover:bg-[var(--ui-control-hover-bg)]"
          >
            <Sparkles className="size-3 text-primary" /> {s}
          </button>
        ))}
      </div>

      {/* Prompt Input + Attachment Chips */}
      <div className="rounded-[var(--ui-radius-panel)] border border-border bg-background p-3">
        {attachments.length > 0 ? (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {attachments.map((att) => (
              <span key={att.id} className="inline-flex items-center gap-1.5 rounded-[var(--ui-radius-control)] border border-border bg-muted/50 px-2 py-1 text-[11px]">
                {att.kind === "code" ? <FileCode2 className="size-3 text-primary" /> : <FileText className="size-3 text-muted-foreground" />}
                <span className="font-medium">{att.name}</span>
                <span className="text-muted-foreground">{att.size}</span>
                <button
                  type="button"
                  aria-label={`Remove ${att.name}`}
                  onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== att.id))}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={2}
          placeholder="Ask anything or pick a suggestion chip above..."
          className="w-full resize-none bg-transparent text-xs outline-none"
        />
        <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2">
          <Button
            size="icon-xs"
            variant="ghost"
            aria-label="Attach file"
            title="Attach file"
            onClick={() =>
              setAttachments((prev) => [...prev, { id: String(Date.now()), name: `spec-${prev.length + 1}.tsx`, size: "4.1 KB", kind: "code" }])
            }
          >
            <Paperclip className="size-3.5" />
          </Button>
          <Button size="icon-xs" aria-label="Send" title="Send" onClick={() => setPrompt("")}>
            <ArrowUp className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// 3. Inline Citation + Sources + Open In Chat
export function AiCitationsSourcesDemo() {
  const sources = [
    { id: 1, title: "Parametric OKLCH Theme Architecture", domain: "docs.navinhill.com", excerpt: "Derives semantic surfaces, dividers, and WCAG-verified ink pairs from a single ThemeParams object." },
    { id: 2, title: "TanStack Charts Grammar Reference", domain: "tanstack.com/charts", excerpt: "Composable marks, responsive scale ranges, and native polar/spatial/hierarchy encodings." },
    { id: 3, title: "Base UI Accessibility Contracts", domain: "base-ui.com", excerpt: "Unstyled accessible primitives with full keyboard navigation and ARIA state wiring." },
  ]
  const [openSources, setOpenSources] = useState(true)

  return (
    <div className="flex w-full flex-col gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="outline">InlineCitation · Sources · OpenInChat</Badge>
        <div className="flex items-center gap-1.5">
          {["ChatGPT", "Claude", "v0"].map((target) => (
            <Button key={target} size="sm" variant="outline" className="h-7 gap-1 text-[11px]">
              Open in {target} <ExternalLink className="size-3" />
            </Button>
          ))}
        </div>
      </div>

      <p className="text-sm leading-relaxed">
        The studio resolves every semantic color token through an OKLCH pipeline
        {sources.map((src) => (
          <Popover key={src.id}>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  className="mx-1 inline-flex size-5 items-center justify-center rounded-full border border-primary/40 bg-primary/10 font-mono text-[10px] font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
                />
              }
            >
              {src.id}
            </PopoverTrigger>
            <PopoverContent className="w-72 space-y-1.5 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Globe className="size-3" /> {src.domain}
              </div>
              <div className="text-xs font-semibold">{src.title}</div>
              <p className="text-muted-foreground text-xs leading-relaxed">{src.excerpt}</p>
            </PopoverContent>
          </Popover>
        ))}
        so dark mode, chart palettes, and exported bundles stay 100% synchronized.
      </p>

      <div className="rounded-[var(--ui-radius-control)] border border-border bg-background p-3">
        <button
          type="button"
          onClick={() => setOpenSources((v) => !v)}
          className="flex w-full items-center justify-between text-xs font-medium"
        >
          <span>Used {sources.length} verified sources</span>
          <span className="text-muted-foreground">{openSources ? "Hide" : "Show"}</span>
        </button>
        {openSources ? (
          <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
            {sources.map((src) => (
              <div key={src.id} className="rounded-[var(--ui-radius-control)] border border-border/70 p-2.5 text-xs">
                <div className="font-mono text-[10px] text-primary">[{src.id}] {src.domain}</div>
                <div className="mt-1 font-medium leading-snug">{src.title}</div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
