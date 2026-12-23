import { useState, type KeyboardEvent, type ReactNode } from "react"
import {
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Check,
  Loader2,
  Paperclip,
  Send,
  Sparkles,
  Square,
  User,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export interface AiReasoningStep {
  id: string
  label: string
  status: "done" | "running" | "pending"
  detail?: string
}

export interface AiArtifact {
  id: string
  title: string
  language: string
  code: string
}

export interface AiChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp?: string
  model?: string
  steps?: AiReasoningStep[]
  artifact?: AiArtifact
  streaming?: boolean
}

export function ReasoningTrace({
  steps,
  defaultOpen = false,
}: {
  steps: AiReasoningStep[]
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const completed = steps.filter((s) => s.status === "done").length
  const running = steps.some((s) => s.status === "running")

  return (
    <div className="border-border bg-muted/35 overflow-hidden rounded-[var(--ui-radius-control)] border text-xs">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="hover:bg-muted/60 flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left"
      >
        <span className="flex items-center gap-1.5 font-medium">
          {running ? (
            <Loader2 className="text-primary size-3.5 animate-spin" />
          ) : (
            <Sparkles className="text-primary size-3.5" />
          )}
          {running ? "Reasoning & calling tools..." : `Completed ${completed} steps`}
        </span>
        {open ? (
          <ChevronDown className="text-muted-foreground size-3.5" />
        ) : (
          <ChevronRight className="text-muted-foreground size-3.5" />
        )}
      </button>
      {open ? (
        <div className="border-border flex flex-col gap-1.5 border-t px-3 py-2">
          {steps.map((step) => (
            <div key={step.id} className="flex items-start gap-2">
              {step.status === "done" ? (
                <CheckCircle2 className="text-primary mt-0.5 size-3.5 shrink-0" />
              ) : step.status === "running" ? (
                <Loader2 className="text-primary mt-0.5 size-3.5 shrink-0 animate-spin" />
              ) : (
                <span className="border-muted-foreground/40 mt-1 size-2.5 shrink-0 rounded-full border" />
              )}
              <div className="min-w-0 flex-1">
                <div className="font-medium">{step.label}</div>
                {step.detail ? <div className="text-muted-foreground text-[11px]">{step.detail}</div> : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function ArtifactCard({ artifact }: { artifact: AiArtifact }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="border-border bg-card overflow-hidden rounded-[var(--ui-radius-control)] border text-xs">
      <div className="border-border bg-muted/40 flex items-center justify-between gap-2 border-b px-3 py-1.5">
        <span className="flex items-center gap-1.5 font-medium">
          <Code2 className="text-primary size-3.5" />
          {artifact.title}
        </span>
        <div className="flex items-center gap-1.5">
          <Badge variant="outline" className="font-mono text-[10px]">
            {artifact.language}
          </Badge>
          <Button
            type="button"
            size="icon-xs"
            variant="ghost"
            aria-label="Copy artifact code"
            onClick={() => {
              navigator.clipboard?.writeText(artifact.code).catch(() => undefined)
              setCopied(true)
              window.setTimeout(() => setCopied(false), 1200)
            }}
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          </Button>
        </div>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[11.5px] leading-relaxed">
        <code>{artifact.code}</code>
      </pre>
    </div>
  )
}

export function ChatMessageItem({ message }: { message: AiChatMessage }) {
  const isUser = message.role === "user"
  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <Avatar className="size-7 shrink-0 border border-border">
        <AvatarFallback className={cn("text-[11px]", isUser ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
          {isUser ? <User className="size-3.5" /> : <Bot className="size-3.5" />}
        </AvatarFallback>
      </Avatar>

      <div className={cn("flex max-w-[85%] flex-col gap-2", isUser && "items-end")}>
        <div className="text-muted-foreground flex items-center gap-2 text-[11px]">
          <span className="font-medium text-foreground">{isUser ? "You" : "Studio Assistant"}</span>
          {message.model ? <Badge variant="outline" className="px-1.5 py-0 text-[10px]">{message.model}</Badge> : null}
          {message.timestamp ? <span>{message.timestamp}</span> : null}
        </div>

        {message.steps && message.steps.length > 0 ? <ReasoningTrace steps={message.steps} /> : null}

        <div
          className={cn(
            "rounded-[var(--ui-radius-panel)] px-3.5 py-2.5 text-sm leading-relaxed",
            isUser
              ? "bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground border",
          )}
        >
          {message.content}
          {message.streaming ? (
            <span className="bg-primary ml-1 inline-block h-3.5 w-1.5 animate-pulse align-middle" />
          ) : null}
        </div>

        {message.artifact ? <ArtifactCard artifact={message.artifact} /> : null}
      </div>
    </div>
  )
}

export function PromptComposer({
  value,
  onChange,
  onSubmit,
  onStop,
  streaming = false,
  model = "studio-pro",
  onModelChange,
  suggestions = [],
  onSelectSuggestion,
  placeholder = "Ask anything or describe a component...",
  extraControls,
  className,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onStop?: () => void
  streaming?: boolean
  model?: string
  onModelChange?: (model: string) => void
  suggestions?: string[]
  onSelectSuggestion?: (prompt: string) => void
  placeholder?: string
  extraControls?: ReactNode
  className?: string
}) {
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (value.trim() && !streaming) onSubmit()
    }
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {suggestions.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onSelectSuggestion?.(suggestion)}
              className="border-border bg-card hover:border-primary/50 hover:bg-[var(--ui-control-hover-bg)] rounded-full border px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {suggestion}
            </button>
          ))}
        </div>
      ) : null}

      <div className="border-border bg-card focus-within:border-primary/60 flex flex-col gap-2 rounded-[var(--ui-radius-panel)] border p-2.5 shadow-[var(--shadow-xs)] transition-colors">
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={2}
          className="min-h-[48px] resize-none border-0 bg-transparent p-1 text-sm shadow-none focus-visible:ring-0"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {onModelChange ? (
              <Select value={model} onValueChange={(v) => v && onModelChange(v)}>
                <SelectTrigger className="h-7 w-36 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="studio-pro">Studio Pro</SelectItem>
                  <SelectItem value="studio-fast">Studio Fast</SelectItem>
                  <SelectItem value="code-agent">Code Agent</SelectItem>
                </SelectContent>
              </Select>
            ) : null}
            <Button type="button" size="icon-xs" variant="ghost" aria-label="Attach context">
              <Paperclip className="size-3.5" />
            </Button>
            {extraControls}
          </div>

          {streaming ? (
            <Button type="button" size="icon-xs" variant="destructive" aria-label="Stop" title="Stop" onClick={onStop}>
              <Square className="size-3 fill-current" />
            </Button>
          ) : (
            <Button
              type="button"
              size="icon-xs"
              aria-label="Send"
              title="Send"
              disabled={!value.trim()}
              onClick={onSubmit}
            >
              <Send className="size-3" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

const INITIAL_DEMO_MESSAGES: AiChatMessage[] = [
  {
    id: "msg-1",
    role: "user",
    content: "Generate a token-aware KPI card using Base UI and our semantic radius variables.",
    timestamp: "10:42",
  },
  {
    id: "msg-2",
    role: "assistant",
    model: "studio-pro",
    timestamp: "10:42",
    steps: [
      { id: "s1", label: "Read ThemeParams token contract", status: "done", detail: "--ui-radius-panel, --chart-1..5" },
      { id: "s2", label: "Verify WCAG AA ink contrast", status: "done", detail: "Pass 7.2:1 on card surface" },
    ],
    content:
      "Here is a self-contained KPI card primitive wired directly to ui-studio semantic surface and radius tokens.",
    artifact: {
      id: "art-1",
      title: "kpi-metric-card.tsx",
      language: "tsx",
      code: `export function KpiMetricCard({ label, value, delta }: Props) {\n  return (\n    <div className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-4">\n      <div className="text-xs text-muted-foreground">{label}</div>\n      <div className="mt-1 font-heading text-2xl font-semibold">{value}</div>\n      <span className="text-xs text-primary">{delta}</span>\n    </div>\n  )\n}`,
    },
  },
]

export function AiChatPrimitivesDemo() {
  const [messages, setMessages] = useState<AiChatMessage[]>(INITIAL_DEMO_MESSAGES)
  const [draft, setDraft] = useState("")
  const [model, setModel] = useState("studio-pro")

  const sendMessage = (text = draft) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: now,
    }
    const replyMsg: AiChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      model,
      timestamp: now,
      steps: [{ id: "r1", label: "Analyzed prompt against registry tokens", status: "done" }],
      content: `Drafted a clean Base UI pattern for "${trimmed}". Ready to drop directly into the App Builder or export via the Open-Code Registry.`,
    }
    setMessages((prev) => [...prev, userMsg, replyMsg])
    setDraft("")
  }

  return (
    <div className="border-border bg-background flex w-full max-w-2xl flex-col gap-4 rounded-[var(--ui-radius-panel)] border p-4">
      <div className="flex max-h-[360px] flex-col gap-4 overflow-y-auto pr-1">
        {messages.map((msg) => (
          <ChatMessageItem key={msg.id} message={msg} />
        ))}
      </div>
      <PromptComposer
        value={draft}
        onChange={setDraft}
        onSubmit={() => sendMessage()}
        model={model}
        onModelChange={setModel}
        suggestions={["Add a column pin action", "Switch chart palette to ECharts", "Export static HTML"]}
        onSelectSuggestion={(prompt) => sendMessage(prompt)}
      />
    </div>
  )
}
