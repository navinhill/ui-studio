import { useMemo, useState } from "react"
import {
  Archive,
  Clock,
  Inbox,
  MailOpen,
  PenSquare,
  Reply,
  Search,
  Send,
  Star,
  Tag,
  Trash2,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface MailMessage {
  id: string
  folder: "inbox" | "sent" | "archive" | "trash"
  sender: string
  email: string
  initials: string
  subject: string
  snippet: string
  body: string
  time: string
  unread: boolean
  starred: boolean
  labels: string[]
}

const INITIAL_MAIL: MailMessage[] = [
  {
    id: "ml-1",
    folder: "inbox",
    sender: "Elena Rostova",
    email: "elena@designops.io",
    initials: "ER",
    subject: "Token parity verified for v1.4 release",
    snippet: "All 63 Base UI primitives and 18 EvilCharts passed contrast checks...",
    body: "Hi team,\n\nWe completed the full light and dark contrast sweep across the OKLCH palette presets. Every new primitive — including Pro DataTable, Network Graph, and Workflow Canvas — inherits --chart-1..5 and --ui-radius-panel cleanly.\n\nReady to cut the public registry build whenever you are.\n\nBest,\nElena",
    time: "10:24 AM",
    unread: true,
    starred: true,
    labels: ["Design", "Release"],
  },
  {
    id: "ml-2",
    folder: "inbox",
    sender: "Marcus Vance",
    email: "marcus@platform.dev",
    initials: "MV",
    subject: "App Builder shell switcher feedback",
    snippet: "Tried switching a 3-screen dashboard between Inset and Dual Rail...",
    body: "Just tested the new Shell Switcher inside App Builder.\n\nMoving from Sidebar to Inset Floating and Workstation Split preserves every screen node and exports cleanly to TSX and static HTML.\n\nOne tiny note: let's make sure Dual Rail stays super crisp at tablet width too.",
    time: "9:05 AM",
    unread: true,
    starred: false,
    labels: ["Product"],
  },
  {
    id: "ml-3",
    folder: "inbox",
    sender: "Sora Takahashi",
    email: "sora@eng.studio",
    initials: "ST",
    subject: "CodeMirror 6 & xterm.js bundle check",
    snippet: "Both IDE primitives lazy-load only when opened; main entry stayed lean...",
    body: "Quick update on bundle size:\n\nBecause the IDE Workbench and canvas blocks are dynamically imported through modules.ts, initial Studio load remains fast and responsive.\n\nAll TypeScript checks pass on TS 7.",
    time: "Yesterday",
    unread: false,
    starred: true,
    labels: ["Engineering"],
  },
  {
    id: "ml-4",
    folder: "sent",
    sender: "You → Platform Team",
    email: "team@ui-studio.dev",
    initials: "JH",
    subject: "Bottom-up architecture roadmap",
    snippet: "Sharing our 4-layer cutover order: Primitives, Blocks, Shells, Apps...",
    body: "Sharing the clean 4-layer plan:\n1. Layer 1 Primitives\n2. Layer 2 Composed Blocks\n3. Layer 3 Pure Structural Shells\n4. Layer 4 Curated Generic Apps\n\nZero Next.js or proprietary wrappers in core.",
    time: "2 days ago",
    unread: false,
    starred: false,
    labels: ["Roadmap"],
  },
  {
    id: "ml-5",
    folder: "archive",
    sender: "Cloud Infra Alerts",
    email: "alerts@registry.dev",
    initials: "CI",
    subject: "Open-Code Registry snapshot published",
    snippet: "Published 112 MIT JSON payloads to public/r/index.json...",
    body: "Automated registry build succeeded with zero warnings. All payloads validated against schema.",
    time: "Dec 18",
    unread: false,
    starred: false,
    labels: ["Registry"],
  },
]

const FOLDERS = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "starred", label: "Starred", icon: Star },
  { id: "sent", label: "Sent", icon: Send },
  { id: "archive", label: "Archive", icon: Archive },
  { id: "trash", label: "Trash", icon: Trash2 },
] as const

/**
 * Three-pane Mail App absorbed cleanly from studio-admin/_apps/mail.
 * Zero Next.js / Makerkit / i18n dependencies.
 */
export function MailApp() {
  const [messages, setMessages] = useState<MailMessage[]>(INITIAL_MAIL)
  const [folder, setFolder] = useState<(typeof FOLDERS)[number]["id"]>("inbox")
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string>(INITIAL_MAIL[0]!.id)
  const [replyText, setReplyText] = useState("")
  const [composing, setComposing] = useState(false)
  const [composeTo, setComposeTo] = useState("")
  const [composeSubject, setComposeSubject] = useState("")
  const [composeBody, setComposeBody] = useState("")

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return messages.filter((m) => {
      if (folder === "starred" ? !m.starred || m.folder === "trash" : m.folder !== folder) return false
      if (q && !m.subject.toLowerCase().includes(q) && !m.sender.toLowerCase().includes(q) && !m.snippet.toLowerCase().includes(q)) {
        return false
      }
      return true
    })
  }, [folder, messages, query])

  const active = visible.find((m) => m.id === selectedId) ?? visible[0] ?? null

  const selectMessage = (msg: MailMessage) => {
    setSelectedId(msg.id)
    setComposing(false)
    if (msg.unread) {
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, unread: false } : m)))
    }
  }

  const toggleStar = (id: string) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m)))

  const moveTo = (id: string, target: MailMessage["folder"]) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, folder: target } : m)))

  const sendReply = () => {
    if (!active || !replyText.trim()) return
    const next: MailMessage = {
      id: `ml-${Date.now()}`,
      folder: "sent",
      sender: `You → ${active.sender}`,
      email: active.email,
      initials: "JH",
      subject: `Re: ${active.subject}`,
      snippet: replyText.trim().slice(0, 72),
      body: replyText.trim(),
      time: "Just now",
      unread: false,
      starred: false,
      labels: active.labels,
    }
    setMessages((prev) => [next, ...prev])
    setReplyText("")
  }

  const sendCompose = () => {
    if (!composeSubject.trim() || !composeBody.trim()) return
    const next: MailMessage = {
      id: `ml-${Date.now()}`,
      folder: "sent",
      sender: `You → ${composeTo || "Recipient"}`,
      email: composeTo || "team@ui-studio.dev",
      initials: "JH",
      subject: composeSubject.trim(),
      snippet: composeBody.trim().slice(0, 72),
      body: composeBody.trim(),
      time: "Just now",
      unread: false,
      starred: false,
      labels: ["Sent"],
    }
    setMessages((prev) => [next, ...prev])
    setComposeTo("")
    setComposeSubject("")
    setComposeBody("")
    setComposing(false)
    setFolder("sent")
    setSelectedId(next.id)
  }

  return (
    <div className="bg-background grid min-h-[600px] w-full grid-cols-1 md:grid-cols-[200px_300px_1fr]">
      {/* Folders sidebar */}
      <aside className="border-border bg-[var(--ui-rail,var(--card))] flex flex-col gap-3 border-b p-3 md:border-r md:border-b-0">
        <Button type="button" size="sm" className="w-full gap-1.5" onClick={() => setComposing(true)}>
          <PenSquare className="size-3.5" /> Compose
        </Button>

        <nav className="flex flex-col gap-0.5">
          {FOLDERS.map((f) => {
            const Icon = f.icon
            const count =
              f.id === "starred"
                ? messages.filter((m) => m.starred && m.folder !== "trash").length
                : messages.filter((m) => m.folder === f.id).length
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFolder(f.id)}
                className={cn(
                  "flex items-center justify-between rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs transition-colors",
                  folder === f.id
                    ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                    : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]",
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="size-3.5" />
                  {f.label}
                </span>
                <span className="text-muted-foreground font-mono text-[10px]">{count}</span>
              </button>
            )
          })}
        </nav>

        <Separator />

        <div className="flex flex-col gap-1.5 px-1">
          <span className="workbench-label text-[10px] text-muted-foreground">Labels</span>
          <div className="flex flex-wrap gap-1">
            {["Design", "Release", "Product", "Engineering"].map((lbl) => (
              <Badge key={lbl} variant="outline" className="gap-1 text-[10px]">
                <Tag className="size-2.5" /> {lbl}
              </Badge>
            ))}
          </div>
        </div>
      </aside>

      {/* Message list */}
      <section className="border-border flex flex-col border-b md:border-r md:border-b-0">
        <div className="border-border border-b p-3">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search mail..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-1 flex-col divide-y divide-border overflow-y-auto">
          {visible.length > 0 ? (
            visible.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => selectMessage(msg)}
                className={cn(
                  "flex flex-col gap-1 p-3 text-left transition-colors",
                  active?.id === msg.id ? "bg-[var(--ui-control-active-bg)]" : "hover:bg-muted/40",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate text-xs font-semibold">
                    {msg.unread ? <span className="bg-primary size-1.5 shrink-0 rounded-full" /> : null}
                    <span className="truncate">{msg.sender}</span>
                  </span>
                  <span className="text-muted-foreground shrink-0 text-[10px]">{msg.time}</span>
                </div>
                <span className="truncate text-xs font-medium">{msg.subject}</span>
                <span className="text-muted-foreground line-clamp-2 text-[11px]">{msg.snippet}</span>
              </button>
            ))
          ) : (
            <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 p-6 text-xs">
              <MailOpen className="size-5 opacity-50" />
              No messages in {folder}
            </div>
          )}
        </div>
      </section>

      {/* Reading / Compose pane */}
      <main className="flex min-h-0 flex-col">
        {composing ? (
          <div className="flex flex-1 flex-col gap-3 p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold">New Message</h3>
              <Button type="button" size="xs" variant="ghost" onClick={() => setComposing(false)}>
                Discard
              </Button>
            </div>
            <Input value={composeTo} onChange={(e) => setComposeTo(e.target.value)} placeholder="To: colleague@company.com" className="h-8 text-xs" />
            <Input value={composeSubject} onChange={(e) => setComposeSubject(e.target.value)} placeholder="Subject" className="h-8 text-xs" />
            <Textarea
              value={composeBody}
              onChange={(e) => setComposeBody(e.target.value)}
              placeholder="Write your message..."
              rows={10}
              className="flex-1 resize-none text-sm"
            />
            <div className="flex justify-end">
              <Button type="button" size="icon-sm" aria-label="Send" title="Send" onClick={sendCompose}>
                <Send className="size-3.5" />
              </Button>
            </div>
          </div>
        ) : active ? (
          <>
            <header className="border-border flex items-center justify-between gap-2 border-b px-4 py-2.5">
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="Star"
                  onClick={() => toggleStar(active.id)}
                >
                  <Star className={cn("size-3.5", active.starred && "fill-primary text-primary")} />
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="Archive"
                  onClick={() => moveTo(active.id, "archive")}
                >
                  <Archive className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="Delete"
                  onClick={() => moveTo(active.id, "trash")}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
              <span className="text-muted-foreground flex items-center gap-1 text-[11px]">
                <Clock className="size-3" /> {active.time}
              </span>
            </header>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="flex items-start gap-3">
                <Avatar className="size-9">
                  <AvatarFallback className="text-xs">{active.initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <h2 className="font-heading text-base font-semibold">{active.subject}</h2>
                  <p className="text-muted-foreground text-xs">
                    {active.sender} · {active.email}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {active.labels.map((l) => (
                      <Badge key={l} variant="secondary" className="text-[10px]">
                        {l}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {active.body}
              </div>
            </div>

            <footer className="border-border flex flex-col gap-2 border-t p-4">
              <Textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${active.sender}...`}
                rows={3}
                className="resize-none text-xs"
              />
              <div className="flex justify-end">
                <Button type="button" size="icon-sm" aria-label="Reply" title="Reply" disabled={!replyText.trim()} onClick={sendReply}>
                  <Reply className="size-3.5" />
                </Button>
              </div>
            </footer>
          </>
        ) : (
          <div className="text-muted-foreground flex flex-1 items-center justify-center text-xs">
            Select a conversation to read
          </div>
        )}
      </main>
    </div>
  )
}
