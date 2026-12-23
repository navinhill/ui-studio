import { useState, type KeyboardEvent } from "react"
import { Hash, Info, Paperclip, Search, Send, Smile, Users } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

interface ChannelMessage {
  id: string
  author: string
  initials: string
  time: string
  text: string
  reactions?: Array<{ emoji: string; count: number }>
}

interface Channel {
  id: string
  name: string
  kind: "channel" | "dm"
  role?: string
  status?: string
  unread?: number
  messages: ChannelMessage[]
}

const INITIAL_CHANNELS: Channel[] = [
  {
    id: "ch-design",
    name: "design-system",
    kind: "channel",
    status: "14 members",
    messages: [
      {
        id: "cm-1",
        author: "Elena Rostova",
        initials: "ER",
        time: "09:12",
        text: "Just landed the Pro DataTable column pinning & drag-reorder polish. Feels super snappy.",
        reactions: [{ emoji: "🔥", count: 4 }, { emoji: "🚀", count: 2 }],
      },
      {
        id: "cm-2",
        author: "Marcus Vance",
        initials: "MV",
        time: "09:18",
        text: "Verified against dark mode and Rosewood Manor preset — sticky borders align pixel-for-pixel.",
      },
    ],
  },
  {
    id: "ch-builders",
    name: "visual-builders",
    kind: "channel",
    status: "9 members",
    unread: 2,
    messages: [
      {
        id: "cm-3",
        author: "Sora Takahashi",
        initials: "ST",
        time: "10:02",
        text: "Shell Switcher is live in App Builder. All 7 pure shells render cleanly inside the viewport switcher.",
        reactions: [{ emoji: "✨", count: 3 }],
      },
    ],
  },
  {
    id: "dm-elena",
    name: "Elena Rostova",
    kind: "dm",
    role: "Design Systems Lead",
    status: "Active now",
    messages: [
      {
        id: "cm-4",
        author: "Elena Rostova",
        initials: "ER",
        time: "11:15",
        text: "Ready to review the new Media Lightbox and Changelog blocks whenever you have 5 minutes.",
      },
    ],
  },
  {
    id: "dm-marcus",
    name: "Marcus Vance",
    kind: "dm",
    role: "Staff Frontend Engineer",
    status: "In a focus block",
    messages: [
      {
        id: "cm-5",
        author: "Marcus Vance",
        initials: "MV",
        time: "Yesterday",
        text: "Ported Sherlock's structured graph layout cleanly — zero OSINT types or CSS variables left.",
      },
    ],
  },
]

/**
 * Team Messages & Chat App absorbed cleanly from studio-admin/_apps/chat.
 */
export function MessagesApp() {
  const [channels, setChannels] = useState<Channel[]>(INITIAL_CHANNELS)
  const [activeId, setActiveId] = useState(INITIAL_CHANNELS[0]!.id)
  const [search, setSearch] = useState("")
  const [draft, setDraft] = useState("")
  const [detailsOpen, setDetailsOpen] = useState(true)

  const active = channels.find((c) => c.id === activeId) ?? channels[0]!

  const filteredChannels = channels.filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  const sendMessage = () => {
    const trimmed = draft.trim()
    if (!trimmed) return
    const nextMsg: ChannelMessage = {
      id: `cm-${Date.now()}`,
      author: "You",
      initials: "JH",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: trimmed,
    }
    setChannels((prev) =>
      prev.map((c) => (c.id === active.id ? { ...c, unread: 0, messages: [...c.messages, nextMsg] } : c)),
    )
    setDraft("")
  }

  const bumpReaction = (msgId: string, emoji: string) => {
    setChannels((prev) =>
      prev.map((c) =>
        c.id !== active.id
          ? c
          : {
              ...c,
              messages: c.messages.map((m) => {
                if (m.id !== msgId) return m
                const existing = (m.reactions ?? []).find((r) => r.emoji === emoji)
                const reactions = existing
                  ? (m.reactions ?? []).map((r) => (r.emoji === emoji ? { ...r, count: r.count + 1 } : r))
                  : [...(m.reactions ?? []), { emoji, count: 1 }]
                return { ...m, reactions }
              }),
            },
      ),
    )
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="bg-background grid min-h-[580px] w-full grid-cols-1 md:grid-cols-[230px_1fr] lg:grid-cols-[230px_1fr_230px]">
      <aside className="border-border bg-[var(--ui-rail,var(--card))] flex flex-col border-b md:border-r md:border-b-0">
        <div className="border-border border-b p-3">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Jump to channel..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-2.5">
          <div>
            <span className="workbench-label px-2 text-[10px] text-muted-foreground">Channels</span>
            <div className="mt-1 flex flex-col gap-0.5">
              {filteredChannels
                .filter((c) => c.kind === "channel")
                .map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveId(ch.id)}
                    className={cn(
                      "flex items-center justify-between rounded-[var(--ui-radius-control)] px-2 py-1.5 text-xs transition-colors",
                      ch.id === active.id
                        ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                        : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]",
                    )}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Hash className="size-3.5 opacity-60" />
                      {ch.name}
                    </span>
                    {ch.unread ? <Badge className="h-4 px-1.5 text-[10px]">{ch.unread}</Badge> : null}
                  </button>
                ))}
            </div>
          </div>

          <div>
            <span className="workbench-label px-2 text-[10px] text-muted-foreground">Direct Messages</span>
            <div className="mt-1 flex flex-col gap-0.5">
              {filteredChannels
                .filter((c) => c.kind === "dm")
                .map((dm) => (
                  <button
                    key={dm.id}
                    type="button"
                    onClick={() => setActiveId(dm.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-[var(--ui-radius-control)] px-2 py-1.5 text-xs transition-colors",
                      dm.id === active.id
                        ? "bg-[var(--ui-control-active-bg)] font-medium text-primary"
                        : "text-foreground/80 hover:bg-[var(--ui-control-hover-bg)]",
                    )}
                  >
                    <span className="bg-primary size-2 shrink-0 rounded-full" />
                    <span className="truncate">{dm.name}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      </aside>

      <section className="flex min-h-0 flex-col">
        <header className="border-border flex h-12 shrink-0 items-center justify-between gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            {active.kind === "channel" ? (
              <Hash className="text-muted-foreground size-4" />
            ) : (
              <Users className="text-muted-foreground size-4" />
            )}
            <span className="text-sm font-semibold">{active.name}</span>
            {active.status ? <span className="text-muted-foreground text-xs">· {active.status}</span> : null}
          </div>
          <Button
            type="button"
            size="icon-xs"
            variant={detailsOpen ? "secondary" : "ghost"}
            aria-label="Toggle details"
            onClick={() => setDetailsOpen((v) => !v)}
          >
            <Info className="size-3.5" />
          </Button>
        </header>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          {active.messages.map((msg) => (
            <div key={msg.id} className="group flex items-start gap-3">
              <Avatar className="size-8 shrink-0">
                <AvatarFallback className="text-[11px]">{msg.initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-semibold">{msg.author}</span>
                  <span className="text-muted-foreground text-[10px]">{msg.time}</span>
                </div>
                <p className="mt-0.5 text-sm leading-relaxed text-foreground/90">{msg.text}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1">
                  {(msg.reactions ?? []).map((r) => (
                    <button
                      key={r.emoji}
                      type="button"
                      onClick={() => bumpReaction(msg.id, r.emoji)}
                      className="border-border bg-card hover:border-primary/50 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px]"
                    >
                      <span>{r.emoji}</span>
                      <span className="font-mono text-[10px]">{r.count}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label="Add thumbs up reaction"
                    onClick={() => bumpReaction(msg.id, "👍")}
                    className="text-muted-foreground hover:text-foreground inline-flex size-5 items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <Smile className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <footer className="border-border flex items-center gap-2 border-t p-3">
          <Button type="button" size="icon-xs" variant="ghost" aria-label="Attach file">
            <Paperclip className="size-3.5" />
          </Button>
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${active.kind === "channel" ? "#" : ""}${active.name}...`}
            className="h-8 flex-1 text-xs"
          />
          <Button type="button" size="icon-sm" aria-label="Send" title="Send" disabled={!draft.trim()} onClick={sendMessage}>
            <Send className="size-3.5" />
          </Button>
        </footer>
      </section>

      {detailsOpen ? (
        <aside className="border-border bg-[var(--ui-panel,var(--card))] hidden flex-col gap-3 border-l p-4 text-xs lg:flex">
          <span className="workbench-label text-[10px] text-muted-foreground">Thread Details</span>
          <div className="space-y-1">
            <div className="font-semibold">{active.name}</div>
            <div className="text-muted-foreground">{active.role ?? active.status}</div>
          </div>
          <Separator />
          <div className="space-y-1.5">
            <span className="workbench-label text-[10px] text-muted-foreground">Pinned Artifacts</span>
            <div className="border-border bg-background rounded-[var(--ui-radius-control)] border p-2 text-[11px]">
              pro-data-table.tsx · v9
            </div>
            <div className="border-border bg-background rounded-[var(--ui-radius-control)] border p-2 text-[11px]">
              public/r/index.json
            </div>
          </div>
        </aside>
      ) : null}
    </div>
  )
}
