import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"

import type { PhosphorIconName } from "../icons/phosphor-icons"
import { BrandMark, FilterChip, Glyph, Initials, ProgressLine, ShellCard, ShellSection, SoftBadge, StatusDot, TopBar, cx, softTone, themeFontName, type SoftTone } from "./parts"

const shellRoot = "flex h-[580px] min-h-0 bg-background text-foreground"

/* 8 ─ Day-of timeline ---------------------------------------------------------------------- */
const RUN_OF_SHOW: { time: string; title: string; place: string; owner: string; icon: PhosphorIconName; tone: SoftTone; minutes: number; done: boolean; live?: boolean }[] = [
  { time: "07:30", title: "Hair & makeup", place: "Bridal suite, Rosewood Manor", owner: "Sage & Silk Beauty", icon: "Sparkle", tone: "plum", minutes: 150, done: true },
  { time: "10:00", title: "Florals & décor delivery", place: "The Conservatory", owner: "Fern & Fable Florals", icon: "FlowerLotus", tone: "rose", minutes: 90, done: true },
  { time: "12:30", title: "Bridal party lunch", place: "The Garden Room", owner: "Maid of honor · Camille", icon: "ForkKnife", tone: "gold", minutes: 60, done: true },
  { time: "15:00", title: "Guests arrive & welcome drinks", place: "Cloister garden", owner: "Ushers · Theo & Jonah", icon: "Champagne", tone: "ocean", minutes: 60, done: false, live: true },
  { time: "16:00", title: "Ceremony", place: "The Conservatory aisle", owner: "Officiant · Rev. Adeyemi", icon: "Church", tone: "rose", minutes: 45, done: false },
  { time: "17:00", title: "Cocktail hour & portraits", place: "Terrace & rose walk", owner: "Elowen & Co. Studio", icon: "Camera", tone: "ocean", minutes: 75, done: false },
  { time: "18:30", title: "Dinner & toasts", place: "The Conservatory", owner: "The Conservatory Kitchen", icon: "ForkKnife", tone: "sage", minutes: 90, done: false },
  { time: "20:15", title: "First dance & cake", place: "Dance floor", owner: "The Velvet Hours", icon: "MusicNotes", tone: "gold", minutes: 30, done: false },
  { time: "22:00", title: "Last dance & sparkler send-off", place: "Front courtyard", owner: "Planner · Maya Chen", icon: "Star", tone: "accent", minutes: 20, done: false },
]

export function DayTimelineShell() {
  return (
    <div className={shellRoot} data-shell="day-timeline">
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Day-of timeline" subtitle="Saturday, 26 June 2027 · The Conservatory, Rosewood Manor" leading={<BrandMark label="Eucordia" compact icon="Clock" />}>
          <SoftBadge tone="rose"><Glyph name="Hourglass" className="size-3" /> 45 min to ceremony</SoftBadge>
          <Button variant="outline" size="icon-sm" aria-label="Share run of show" title="Share run of show"><Glyph name="ShareNetwork" className="size-4" /></Button>
          <Button size="icon-sm" aria-label="Print" title="Print"><Glyph name="Printer" className="size-4" /></Button>
        </TopBar>
        <div className="grid min-h-0 flex-1 gap-4 overflow-auto p-4 @xl:grid-cols-[minmax(0,1fr)_250px] @md:p-5">
          <ShellSection id="timeline">
          <section className="grid content-start gap-1">
            {RUN_OF_SHOW.map((event, index) => (
              <div key={event.time} className="grid grid-cols-[46px_22px_minmax(0,1fr)] items-stretch gap-2">
                <div className="pt-3 text-right font-mono text-[11px] font-medium text-muted-foreground">{event.time}</div>
                <div className="relative flex justify-center">
                  <span className={cx("absolute top-0 bottom-0 w-px", index === RUN_OF_SHOW.length - 1 ? "hidden" : "bg-border")} />
                  <span className={cx("relative z-10 mt-4 size-2.5 rounded-full border-2 border-background", event.live ? "bg-primary ring-4 ring-primary/20" : event.done ? "bg-chart-2" : "bg-border")} />
                </div>
                <div className={cx("mb-2 rounded-[var(--ui-radius-panel)] border px-3.5 py-3 transition-colors", event.live ? "border-primary/50 bg-primary/6 shadow-sm" : "border-border bg-card")}>
                  <div className="flex items-start gap-3">
                    <span className={cx("grid size-8 shrink-0 place-items-center rounded-[var(--ui-radius-panel)]", softTone[event.tone])}><Glyph name={event.icon} weight="duotone" className="size-4" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={cx("text-xs font-medium", event.done && "text-muted-foreground")}>{event.title}</span>
                        {event.live ? <SoftBadge tone="accent"><StatusDot tone="accent" pulse /> Now</SoftBadge> : null}
                        {event.done ? <SoftBadge tone="sage"><Glyph name="Check" className="size-2.5" weight="bold" /> Done</SoftBadge> : null}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{event.place} · {event.owner}</div>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">{event.minutes} min</span>
                  </div>
                </div>
              </div>
            ))}
          </section>
          </ShellSection>
          <aside className="grid content-start gap-3">
            <ShellSection id="upnext">
            <ShellCard className="border-primary/40 bg-primary/6 p-4">
              <div className="workbench-label text-[10px] tracking-wider text-primary uppercase">Up next</div>
              <div className="mt-1 font-heading text-lg font-semibold tracking-tight">Guests arrive</div>
              <div className="text-[11px] text-muted-foreground">15:00 · Cloister garden</div>
              <ProgressLine className="mt-3" value={72} tone="accent" />
              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">Ushers have the seating cards and welcome sign. Rain plan moves drinks to the orangery.</p>
            </ShellCard>
            </ShellSection>
            <ShellSection id="contacts">
            <ShellCard className="p-4">
              <h3 className="font-heading text-sm font-semibold tracking-tight">Key contacts</h3>
              <div className="mt-3 grid gap-2">
                {[["Maya Chen", "Lead planner", "MC", "accent"], ["Elowen Brooks", "Photographer", "EB", "ocean"], ["Rev. Adeyemi", "Officiant", "RA", "rose"], ["Theo Hart", "Best man", "TH", "sage"]].map(([name, role, initials, tone]) => (
                  <div key={name} className="flex items-center gap-2.5">
                    <Initials initials={initials!} tone={tone as SoftTone} />
                    <span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium">{name}</span><span className="block truncate text-[10px] text-muted-foreground">{role}</span></span>
                    <Glyph name="ChatCircleDots" className="size-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
            </ShellCard>
            </ShellSection>
            <div className="flex items-center gap-2 rounded-[var(--ui-radius-panel)] border border-dashed border-border px-3.5 py-3 text-[11px] leading-5 text-muted-foreground">
              <Glyph name="Bell" className="size-4 shrink-0 text-primary" />
              Reminders go to the planner and each event owner five minutes before the start time.
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

/* 9 ─ Moodboard ---------------------------------------------------------------------------- */
const PALETTE = [
  { name: "Ivory", value: "var(--background)", ink: "text-foreground" },
  { name: "Sage", value: "var(--chart-2)", ink: "text-background" },
  { name: "Blush", value: "var(--chart-1)", ink: "text-background" },
  { name: "Champagne", value: "var(--chart-3)", ink: "text-background" },
  { name: "Plum", value: "var(--chart-4)", ink: "text-background" },
  { name: "Harbor", value: "var(--chart-5)", ink: "text-background" },
]
const MOOD_PINS: { title: string; tag: string; tone: SoftTone; span?: string; kind: "floral" | "table" | "paper" | "venue" }[] = [
  { title: "Garden aisle", tag: "Ceremony", tone: "sage", kind: "floral", span: "@md:col-span-2" },
  { title: "Olive branch place card", tag: "Stationery", tone: "gold", kind: "paper" },
  { title: "Blush garden roses", tag: "Florals", tone: "rose", kind: "floral" },
  { title: "Candlelit long tables", tag: "Reception", tone: "gold", kind: "table", span: "@md:col-span-2" },
  { title: "Deckled cotton paper", tag: "Paper", tone: "ink", kind: "paper" },
  { title: "Glasshouse at dusk", tag: "Venue", tone: "plum", kind: "venue", span: "@md:col-span-2" },
  { title: "Silk ribbon in sage", tag: "Details", tone: "sage", kind: "paper" },
]
const KIND_BG: Record<string, string> = {
  floral: "radial-gradient(circle at 25% 30%, color-mix(in oklab, var(--chart-1) 70%, var(--card)), transparent 45%), radial-gradient(circle at 70% 60%, color-mix(in oklab, var(--chart-2) 70%, var(--card)), transparent 50%), radial-gradient(circle at 50% 85%, color-mix(in oklab, var(--chart-3) 55%, var(--card)), transparent 55%), var(--card)",
  table: "linear-gradient(180deg, color-mix(in oklab, var(--chart-3) 35%, var(--card)), color-mix(in oklab, var(--chart-4) 22%, var(--card)))",
  paper: "repeating-linear-gradient(0deg, transparent 0 9px, color-mix(in oklab, var(--border) 60%, transparent) 9px 10px), linear-gradient(135deg, var(--card), color-mix(in oklab, var(--chart-3) 25%, var(--card)))",
  venue: "linear-gradient(160deg, color-mix(in oklab, var(--chart-5) 50%, var(--card)) 0%, color-mix(in oklab, var(--chart-4) 35%, var(--card)) 55%, color-mix(in oklab, var(--chart-3) 40%, var(--card)) 100%)",
}

export function MoodboardShell() {
  const [tag, setTag] = useState("All")
  const tags = ["All", "Ceremony", "Florals", "Reception", "Stationery", "Venue"]
  const pins = MOOD_PINS.filter((pin) => tag === "All" || pin.tag === tag || (tag === "Stationery" && pin.tag === "Paper"))
  return (
    <div className={shellRoot} data-shell="moodboard">
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Moodboard" subtitle="Garden romance · ivory, sage & champagne" leading={<BrandMark label="Maison Vows" compact icon="Palette" />}>
          <Button variant="outline" size="icon-sm" aria-label="Share" title="Share"><Glyph name="ShareNetwork" className="size-4" /></Button>
          <Button size="icon-sm" aria-label="Pin inspiration" title="Pin inspiration"><Glyph name="Plus" className="size-4" /></Button>
        </TopBar>
        <div className="min-h-0 flex-1 overflow-auto p-4 @md:p-5">
          <div className="flex flex-wrap gap-1.5">
            {tags.map((entry) => (
              <FilterChip key={entry} active={tag === entry} onClick={() => setTag(entry)}>{entry}</FilterChip>
            ))}
          </div>
          <section className="mt-4 grid gap-3 @md:grid-cols-[220px_minmax(0,1fr)]">
            <ShellSection id="palette">
            <ShellCard className="p-4">
              <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Palette</div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {PALETTE.map((swatch) => (
                  <div key={swatch.name} className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                    <div className={cx("flex h-14 items-end p-1.5 text-[9px] font-semibold", swatch.ink)} style={{ background: swatch.value }}>{swatch.name}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t border-border pt-3">
                <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Typography</div>
                <div className="mt-2 font-heading text-2xl leading-tight font-semibold">Maya & Jordan</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{themeFontName("--font-display")} · {themeFontName("--font-sans")}</div>
                <p className="mt-2 text-[11px] leading-5 text-muted-foreground">Editorial serif headings paired with a light geometric sans for menus and signage.</p>
              </div>
            </ShellCard>
            </ShellSection>
            <ShellSection id="pins">
            <div className="grid auto-rows-[150px] grid-cols-2 gap-3 @md:grid-cols-3">
              {pins.map((pin) => (
                <article key={pin.title} className={cx("group relative flex flex-col justify-end overflow-hidden rounded-[var(--ui-radius-panel)] border border-border p-3", pin.span)} style={{ background: KIND_BG[pin.kind] }}>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-3 pt-8">
                    <span className="mb-1 inline-block rounded-full bg-black/35 px-2 py-0.5 text-[10px] leading-4 font-medium text-white">{pin.tag}</span>
                    <div className="text-xs font-medium text-white">{pin.title}</div>
                  </div>
                </article>
              ))}
            </div>
            </ShellSection>
          </section>
          <div className="mt-4 flex items-center gap-2 rounded-[var(--ui-radius-panel)] border border-dashed border-border px-4 py-3 text-[11px] text-muted-foreground">
            <Glyph name="Feather" className="size-4 text-primary" />
            {pins.length} pins · drag to reorder, or share this board with your planner and florist.
          </div>
        </div>
      </div>
    </div>
  )
}

/* 10 ─ Photo gallery ----------------------------------------------------------------------- */
const SHOTS: { id: string; title: string; note: string; category: string; gradient: string }[] = [
  { id: "01", title: "First look", note: "Rose walk, soft morning light · 85mm", category: "Portraits", gradient: "linear-gradient(135deg, color-mix(in oklab, var(--chart-1) 55%, var(--card)), color-mix(in oklab, var(--chart-3) 45%, var(--card)))" },
  { id: "02", title: "The dress", note: "Bridal suite window light · detail", category: "Details", gradient: "linear-gradient(135deg, color-mix(in oklab, var(--chart-2) 45%, var(--card)), color-mix(in oklab, var(--chart-5) 40%, var(--card)))" },
  { id: "03", title: "Vows under glass", note: "Ceremony wide + tight on hands", category: "Ceremony", gradient: "linear-gradient(135deg, color-mix(in oklab, var(--chart-4) 45%, var(--card)), color-mix(in oklab, var(--chart-1) 40%, var(--card)))" },
  { id: "04", title: "Confetti exit", note: "Shutter 1/1000, guests on both sides", category: "Ceremony", gradient: "linear-gradient(135deg, color-mix(in oklab, var(--chart-3) 50%, var(--card)), color-mix(in oklab, var(--chart-1) 35%, var(--card)))" },
  { id: "05", title: "Table 3 toast", note: "Candid during speeches · flash", category: "Reception", gradient: "linear-gradient(135deg, color-mix(in oklab, var(--chart-3) 45%, var(--card)), color-mix(in oklab, var(--chart-2) 45%, var(--card)))" },
  { id: "06", title: "First dance", note: "Backlit by string lights · 35mm", category: "Reception", gradient: "linear-gradient(135deg, color-mix(in oklab, var(--chart-4) 55%, black), color-mix(in oklab, var(--chart-5) 45%, black))" },
  { id: "07", title: "Golden hour portraits", note: "Terrace edge, 20 minutes before sunset", category: "Portraits", gradient: "linear-gradient(135deg, color-mix(in oklab, var(--chart-3) 60%, var(--card)), color-mix(in oklab, var(--chart-1) 40%, var(--card)))" },
  { id: "08", title: "Place setting", note: "Olive sprig, calligraphy card, linen", category: "Details", gradient: "linear-gradient(135deg, color-mix(in oklab, var(--chart-2) 45%, var(--card)), color-mix(in oklab, var(--chart-3) 40%, var(--card)))" },
]

export function PhotoGalleryShell() {
  const [activeId, setActiveId] = useState("01")
  const [category, setCategory] = useState("All")
  const categories = ["All", "Portraits", "Ceremony", "Reception", "Details"]
  const visible = SHOTS.filter((shot) => category === "All" || shot.category === category)
  const active = SHOTS.find((shot) => shot.id === activeId) ?? SHOTS[0]!
  return (
    <div className={shellRoot} data-shell="photo-gallery">
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Photo gallery" subtitle="Shot list & engagement session · Elowen & Co. Studio" leading={<BrandMark label="Eucordia" compact icon="Camera" />}>
          <Button variant="outline" size="icon-sm" aria-label="Download list" title="Download list"><Glyph name="DownloadSimple" className="size-4" /></Button>
          <Button size="icon-sm" aria-label="Add shot" title="Add shot"><Glyph name="Plus" className="size-4" /></Button>
        </TopBar>
        <div className="grid min-h-0 flex-1 gap-4 overflow-auto p-4 @2xl:grid-cols-[minmax(0,1fr)_260px] @md:p-5">
          <div className="min-w-0">
            <ShellSection id="filters">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((entry) => (
                <FilterChip key={entry} active={category === entry} onClick={() => setCategory(entry)}>{entry}</FilterChip>
              ))}
            </div>
            </ShellSection>
            <ShellSection id="grid">
            <div className="mt-3 grid grid-cols-2 items-start gap-3 @md:grid-cols-3">
              {visible.map((shot) => (
                <Button key={shot.id} type="button" variant="ghost" onClick={() => setActiveId(shot.id)} aria-pressed={activeId === shot.id} className={cx("group h-auto w-full flex-col items-stretch justify-start gap-0 overflow-hidden rounded-[var(--ui-radius-panel)] border p-0 text-left whitespace-normal transition-all hover:bg-transparent", activeId === shot.id ? "border-primary ring-2 ring-primary/25" : "border-border hover:border-primary/50")}>
                  <div className="relative h-40 w-full" style={{ background: shot.gradient }}>
                    <span className="absolute top-2 left-2 rounded-full bg-black/35 px-1.5 py-0.5 font-mono text-[9px] text-white">#{shot.id}</span>
                    <span className="absolute right-2 bottom-2"><Glyph name="Camera" weight="fill" className="size-4 text-white/85" /></span>
                  </div>
                  <div className="bg-card px-2.5 py-2">
                    <div className="truncate text-xs font-medium">{shot.title}</div>
                    <div className="truncate text-[10px] text-muted-foreground">{shot.category}</div>
                  </div>
                </Button>
              ))}
            </div>
            </ShellSection>
          </div>
          <ShellSection id="detail">
          <aside className="flex min-w-0 flex-col gap-3">
            <div className="h-52 w-full overflow-hidden rounded-[var(--ui-radius-panel)] border border-border" style={{ background: active.gradient }}>
              <div className="flex h-full w-full items-end justify-between p-3">
                <span className="rounded-full bg-black/35 px-2 py-0.5 font-mono text-[10px] text-white">Shot #{active.id}</span>
                <span className="rounded-full bg-black/35 px-2 py-0.5 text-[10px] text-white">{active.category}</span>
              </div>
            </div>
            <div>
              <h3 className="font-heading text-lg font-semibold tracking-tight">{active.title}</h3>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{active.note}</p>
            </div>
            <div className="flex items-center gap-2 rounded-[var(--ui-radius-panel)] border border-dashed border-border px-3 py-2.5 text-[11px] text-muted-foreground">
              <Glyph name="Heart" weight="fill" className="size-3.5 text-chart-1" />
              18 photos shortlisted for the album
            </div>
          </aside>
          </ShellSection>
        </div>
      </div>
    </div>
  )
}

/* 11 ─ Ceremony playlist ------------------------------------------------------------------- */
const TRACKS: { id: string; title: string; artist: string; duration: string; section: string; gradient: string }[] = [
  { id: "t1", title: "Canon in D", artist: "Pachelbel · String Quartet", duration: "4:32", section: "Prelude", gradient: "linear-gradient(135deg, var(--chart-2), var(--chart-5))" },
  { id: "t2", title: "Ave Maria", artist: "Schubert · Cello & Piano", duration: "5:18", section: "Prelude", gradient: "linear-gradient(135deg, var(--chart-5), var(--chart-4))" },
  { id: "t3", title: "La Vie en Rose", artist: "Édith Piaf", duration: "3:16", section: "Recessional", gradient: "linear-gradient(135deg, var(--chart-1), var(--chart-3))" },
  { id: "t4", title: "Signed, Sealed, Delivered", artist: "Stevie Wonder", duration: "3:41", section: "Reception", gradient: "linear-gradient(135deg, var(--chart-3), var(--chart-1))" },
  { id: "t5", title: "First Dance · At Last", artist: "Etta James", duration: "3:04", section: "Reception", gradient: "linear-gradient(135deg, var(--chart-4), var(--chart-1))" },
  { id: "t6", title: "Last Dance", artist: "The Velvet Hours", duration: "4:02", section: "Reception", gradient: "linear-gradient(135deg, var(--chart-5), var(--chart-2))" },
]

export function CeremonyPlaylistShell() {
  const [currentId, setCurrentId] = useState("t1")
  const [playing, setPlaying] = useState(true)
  const current = TRACKS.find((track) => track.id === currentId) ?? TRACKS[0]!
  const index = TRACKS.findIndex((track) => track.id === currentId)
  const step = (delta: number) => setCurrentId(TRACKS[(index + delta + TRACKS.length) % TRACKS.length]!.id)
  return (
    <div className={shellRoot} data-shell="ceremony-playlist">
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Ceremony playlist" subtitle="Processional · Recessional · Reception · 24 tracks" leading={<BrandMark label="Eucordia" compact icon="MusicNotes" />}>
          <SoftBadge tone="gold"><Glyph name="Sparkle" className="size-3" /> Shared with band</SoftBadge>
          <Button variant="outline" size="icon-sm" aria-label="Export playlist" title="Export playlist"><Glyph name="ShareNetwork" className="size-4" /></Button>
        </TopBar>
        <div className="grid min-h-0 flex-1 gap-4 overflow-auto p-4 @xl:grid-cols-[280px_minmax(0,1fr)] @md:p-5">
          <ShellSection id="player">
          <ShellCard className="flex flex-col p-4">
            <div className="relative aspect-square w-full overflow-hidden rounded-[var(--ui-radius-panel)]" style={{ background: current.gradient }}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.35),transparent_45%)]" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between text-white">
                <Glyph name="Disc" weight="duotone" className="size-12 opacity-90" />
                <span className="font-mono text-[10px] opacity-85">{current.section}</span>
              </div>
            </div>
            <div className="mt-4">
              <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Now playing</div>
              <h3 className="mt-1 font-heading text-xl leading-tight font-semibold tracking-tight">{current.title}</h3>
              <div className="mt-0.5 text-xs text-muted-foreground">{current.artist}</div>
            </div>
            <div className="mt-4">
              <ProgressLine value={38} tone="accent" />
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted-foreground"><span>1:42</span><span>{current.duration}</span></div>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2">
              <Button type="button" variant="ghost" size="icon" aria-label="Shuffle" className="size-9 rounded-full text-muted-foreground"><Glyph name="Shuffle" /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Previous track" onClick={() => step(-1)} className="size-9 rounded-full"><Glyph name="SkipBack" weight="fill" /></Button>
              <Button type="button" size="icon" aria-label={playing ? "Pause" : "Play"} aria-pressed={playing} onClick={() => setPlaying((value) => !value)} className="size-11 rounded-full shadow-sm">
                <Glyph name={playing ? "Pause" : "Play"} weight="fill" className="size-5" />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Next track" onClick={() => step(1)} className="size-9 rounded-full"><Glyph name="SkipForward" weight="fill" /></Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Repeat" className="size-9 rounded-full text-muted-foreground"><Glyph name="Repeat" /></Button>
            </div>
          </ShellCard>
          </ShellSection>
          <ShellSection id="queue">
          <ShellCard className="min-w-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h3 className="font-heading text-sm font-semibold tracking-tight">Queue</h3>
              <span className="text-[11px] text-muted-foreground">{TRACKS.length} tracks</span>
            </div>
            <div className="divide-y divide-border">
              {TRACKS.map((track, trackIndex) => {
                const active = track.id === currentId
                return (
                  <Button key={track.id} type="button" variant="ghost" onClick={() => { setCurrentId(track.id); setPlaying(true) }} aria-pressed={active} className={cx("h-auto w-full justify-start gap-3 rounded-none px-4 py-2.5 text-left font-normal whitespace-normal transition-colors", active ? "bg-primary/8" : "")}>
                    <span className="w-4 text-center font-mono text-[10px] text-muted-foreground">{active && playing ? <Glyph name="SpeakerHigh" weight="fill" className="mx-auto size-3.5 text-primary" /> : String(trackIndex + 1).padStart(2, "0")}</span>
                    <span className="size-9 shrink-0 rounded-[var(--ui-radius-panel)]" style={{ background: track.gradient }} />
                    <span className="min-w-0 flex-1">
                      <span className={cx("block truncate text-xs font-medium", active && "text-primary")}>{track.title}</span>
                      <span className="block truncate text-[10px] text-muted-foreground">{track.artist}</span>
                    </span>
                    <SoftBadge tone={track.section === "Prelude" ? "sage" : track.section === "Recessional" ? "rose" : "gold"}>{track.section}</SoftBadge>
                    <span className="w-9 text-right font-mono text-[10px] text-muted-foreground">{track.duration}</span>
                  </Button>
                )
              })}
            </div>
          </ShellCard>
          </ShellSection>
        </div>
      </div>
    </div>
  )
}

/* 12 ─ Invitation studio ------------------------------------------------------------------- */
const PAIRINGS = [
  { id: "classic", label: "Classic serif", namesFont: "var(--font-display)", bodyFont: "var(--font-sans)", script: false },
  { id: "script", label: "Romantic script", namesFont: "'Great Vibes', cursive", bodyFont: "var(--font-display)", script: true },
  { id: "modern", label: "Modern editorial", namesFont: "var(--font-display)", bodyFont: "var(--font-sans)", script: false },
] as const

export function InvitationStudioShell() {
  const [pairingId, setPairingId] = useState<"classic" | "script" | "modern">("classic")
  const [stock, setStock] = useState<"ivory" | "blush" | "sage">("ivory")
  const pairing = PAIRINGS.find((entry) => entry.id === pairingId) ?? PAIRINGS[0]
  const stocks: Record<string, { background: string; ink: string }> = {
    ivory: { background: "color-mix(in oklab, var(--background) 92%, white)", ink: "var(--foreground)" },
    blush: { background: "color-mix(in oklab, var(--chart-1) 14%, white)", ink: "color-mix(in oklab, var(--chart-4) 60%, black)" },
    sage: { background: "color-mix(in oklab, var(--chart-2) 14%, white)", ink: "color-mix(in oklab, var(--chart-2) 55%, black)" },
  }
  const paper = stocks[stock] ?? stocks.ivory!
  return (
    <div className={shellRoot} data-shell="invitation-studio">
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Invitation studio" subtitle="Main invitation · Letterpress suite" leading={<BrandMark label="Press & Petal" compact icon="EnvelopeSimple" />}>
          <Button variant="outline" size="icon-sm" aria-label="Proof" title="Proof"><Glyph name="Eye" className="size-4" /></Button>
          <Button size="icon-sm" aria-label="Print" title="Print"><Glyph name="Printer" className="size-4" /></Button>
        </TopBar>
        <div className="grid min-h-0 flex-1 @lg:grid-cols-[250px_minmax(0,1fr)]">
          <ShellSection id="controls">
          <aside className="grid content-start gap-4 overflow-auto border-b border-border bg-card p-4 @lg:border-r @lg:border-b-0">
            <div className="grid gap-2">
              <span className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Font pairing</span>
              {PAIRINGS.map((entry) => (
                <Button key={entry.id} type="button" variant="outline" aria-pressed={pairingId === entry.id} onClick={() => setPairingId(entry.id)} className={cx("h-auto w-full justify-between gap-2 px-3 py-2 text-left text-xs font-medium", pairingId === entry.id ? "border-primary bg-primary/8 text-primary" : "")}>
                  {entry.label}
                  {pairingId === entry.id ? <Glyph name="CheckCircle" weight="fill" className="size-4" /> : null}
                </Button>
              ))}
            </div>
            <div className="grid gap-2">
              <span className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Paper stock</span>
              <div className="flex gap-2">
                {(["ivory", "blush", "sage"] as const).map((entry) => (
                  <Button key={entry} type="button" variant="outline" aria-pressed={stock === entry} aria-label={entry + " paper"} onClick={() => setStock(entry)} className={cx("h-9 flex-1 rounded-[var(--ui-radius-control)] border-2 capitalize", stock === entry ? "border-primary" : "border-border")} style={{ background: stocks[entry]!.background }} />
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              <span className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Details</span>
              <label className="grid gap-1 text-[11px] text-muted-foreground">Couple<Input aria-label="Couple names" defaultValue="Maya & Jordan" className="h-8 text-xs" /></label>
              <label className="grid gap-1 text-[11px] text-muted-foreground">Date<Input aria-label="Wedding date" defaultValue="Saturday, 26 June 2027" className="h-8 text-xs" /></label>
              <label className="grid gap-1 text-[11px] text-muted-foreground">Venue<Input aria-label="Venue" defaultValue="The Conservatory, Rosewood Manor" className="h-8 text-xs" /></label>
            </div>
            <div className="rounded-[var(--ui-radius-panel)] border border-dashed border-border px-3 py-2.5 text-[11px] leading-5 text-muted-foreground">
              <Glyph name="Feather" className="mb-1 size-4 text-primary" />
              Cotton paper, letterpress ink and a hand-tied silk ribbon.
            </div>
          </aside>
          </ShellSection>
          <ShellSection id="preview">
          <div className="flex min-h-0 items-center justify-center overflow-auto bg-[var(--ui-card-section-subtle-bg,var(--card))] p-5">
            <div className="relative w-full max-w-[420px] overflow-hidden rounded-[var(--ui-radius-shell)] border border-border p-8 text-center shadow-[var(--shadow-md)] @md:p-10 @md:py-12" style={{ background: paper.background, color: paper.ink }}>
              <div className="pointer-events-none absolute inset-3 rounded-[calc(var(--ui-radius-shell)-6px)] border" style={{ borderColor: "color-mix(in oklab, currentColor 22%, transparent)" }} />
              <div className="relative">
                <div className="mx-auto grid size-9 place-items-center rounded-full border" style={{ borderColor: "color-mix(in oklab, currentColor 30%, transparent)" }}>
                  <Glyph name="FlowerLotus" weight="duotone" className="size-4" />
                </div>
                <p className="mt-5 text-[10px] tracking-[0.28em] uppercase opacity-70">Together with their families</p>
                <h2
                  className={cx("mt-4 leading-[1.05]", pairing.script ? "text-5xl @md:text-6xl" : pairing.id === "modern" ? "text-3xl font-semibold tracking-[0.08em] uppercase @md:text-4xl" : "text-4xl font-semibold tracking-tight @md:text-5xl")}
                  style={{ fontFamily: pairing.namesFont, fontWeight: pairing.script ? 400 : undefined }}
                >
                  Maya & Jordan
                </h2>
                <div className="mx-auto mt-5 flex max-w-[230px] items-center gap-3 opacity-60">
                  <span className="h-px flex-1" style={{ background: "currentColor" }} />
                  <Glyph name="Heart" weight="fill" className="size-3" />
                  <span className="h-px flex-1" style={{ background: "currentColor" }} />
                </div>
                <p className="mt-5 text-xs leading-6 tracking-wide">
                  request the pleasure of your company<br />
                  at the celebration of their marriage
                </p>
                <p className="mt-5 text-sm font-medium tracking-[0.18em] uppercase" style={{ fontFamily: pairing.bodyFont }}>Saturday, 26 June 2027</p>
                <p className="mt-1 text-[11px] tracking-wide opacity-75">Four o'clock in the afternoon</p>
                <p className="mt-3 text-xs leading-5" style={{ fontFamily: pairing.bodyFont }}>The Conservatory<br />Rosewood Manor · Healdsburg, California</p>
                <p className="mt-6 text-[10px] tracking-[0.22em] uppercase opacity-65">Reception to follow</p>
              </div>
            </div>
          </div>
          </ShellSection>
        </div>
      </div>
    </div>
  )
}

/* 13 ─ Guest portal login ------------------------------------------------------------------ */
export function GuestPortalLoginShell() {
  return (
    <div className={shellRoot} data-shell="guest-portal-login">
      <div className="grid min-h-0 flex-1 @lg:grid-cols-[1.05fr_1fr]">
        <ShellSection id="welcome">
        <section className="relative hidden overflow-hidden p-8 text-primary-foreground @lg:flex @lg:flex-col @lg:justify-between" style={{ background: "linear-gradient(150deg, color-mix(in oklab, var(--primary) 88%, black) 0%, var(--primary) 45%, color-mix(in oklab, var(--chart-4) 55%, var(--primary)) 100%)" }}>
          <div className="absolute -top-16 -right-10 size-64 rounded-full border border-white/15" />
          <div className="absolute top-24 -right-24 size-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-24 -left-16 size-72 rounded-full border border-white/10" />
          <div className="relative flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-full border border-white/40 bg-white/10"><Glyph name="Heart" weight="fill" className="size-4" /></span>
            <span className="font-heading text-lg font-semibold tracking-tight">Maya & Jordan</span>
          </div>
          <div className="relative max-w-sm">
            <div className="flex items-center gap-2 text-xs tracking-[0.22em] uppercase opacity-80"><Glyph name="Cake" className="size-4" /> 26 June 2027</div>
            <h2 className="mt-4 font-heading text-4xl leading-[1.1] font-semibold tracking-tight">We can't wait to celebrate with you.</h2>
            <p className="mt-4 text-sm leading-6 opacity-85">Sign in to view the schedule, find your seat at the table and share your favorite song for the dance floor.</p>
            <div className="mt-7 flex items-center gap-3">
              {(["Church", "Champagne", "MusicNotes", "Camera"] as PhosphorIconName[]).map((icon) => (
                <span key={icon} className="grid size-9 place-items-center rounded-full border border-white/25 bg-white/10"><Glyph name={icon} weight="duotone" className="size-4" /></span>
              ))}
            </div>
          </div>
          <p className="relative text-[11px] opacity-70">Rosewood Manor · Healdsburg, California</p>
        </section>
        </ShellSection>
        <ShellSection id="form">
        <section className="flex min-h-0 flex-col overflow-auto bg-background p-6 @md:p-10">
          <div className="my-auto mx-auto w-full max-w-sm">
            <div className="flex items-center gap-2.5 @lg:hidden">
              <BrandMark label="Maya & Jordan" sub="Guest portal" icon="Heart" />
            </div>
            <div className="mt-6 @lg:mt-0">
              <SoftBadge tone="rose"><Glyph name="EnvelopeSimple" className="size-3" /> Guest portal</SoftBadge>
              <h2 className="mt-3 font-heading text-2xl font-semibold tracking-tight">Welcome, guest</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">Enter the email on your invitation to open your personal wedding guide.</p>
            </div>
            <form className="mt-6 grid gap-3" onSubmit={(event) => event.preventDefault()}>
              <label className="grid gap-1.5 text-xs font-medium">Email address<Input type="email" placeholder="you@example.com" defaultValue="eleanor@example.com" className="h-9 text-xs" /></label>
              <label className="grid gap-1.5 text-xs font-medium">Invitation code<Input placeholder="e.g. ROSE-2627" className="h-9 font-mono text-xs" /></label>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <label className="inline-flex items-center gap-2 text-muted-foreground"><Checkbox defaultChecked /> Remember this device</label>
                <Button type="button" variant="link" size="xs" className="h-auto px-0 text-[11px] font-medium">Need help?</Button>
              </div>
              <Button type="submit" className="mt-1 h-9 w-full"><Glyph name="Church" className="size-4" /> Open my invitation</Button>
            </form>
            <div className="my-5 flex items-center gap-3 text-[10px] tracking-wider text-muted-foreground uppercase"><span className="h-px flex-1 bg-border" />or continue with<span className="h-px flex-1 bg-border" /></div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="h-9"><Glyph name="ChatCircleDots" className="size-4" /> Text a code</Button>
              <Button variant="outline" className="h-9"><Glyph name="UsersThree" className="size-4" /> Find my party</Button>
            </div>
            <div className="mt-6 flex items-center gap-2.5 rounded-[var(--ui-radius-panel)] border border-dashed border-border px-3 py-2.5 text-[11px] leading-5 text-muted-foreground">
              <Glyph name="LockKey" className="size-4 shrink-0 text-primary" />
              Your details stay private and are only used for RSVP and seating.
            </div>
          </div>
        </section>
        </ShellSection>
      </div>
    </div>
  )
}

/* 14 ─ Gift registry ----------------------------------------------------------------------- */
const GIFTS: { id: string; name: string; store: string; price: number; funded: number; category: "Home" | "Experiences" | "Charity"; icon: PhosphorIconName; tone: SoftTone }[] = [
  { id: "g1", name: "Stoneware dinner set for eight", store: "Heath Ceramics", price: 680, funded: 68, category: "Home", icon: "ForkKnife", tone: "sage" },
  { id: "g2", name: "Linen tablecloth & napkins", store: "Maison de Lin", price: 240, funded: 100, category: "Home", icon: "Tote", tone: "gold" },
  { id: "g3", name: "Espresso machine", store: "La Marzocco Home", price: 1450, funded: 42, category: "Home", icon: "Coffee", tone: "ink" },
  { id: "g4", name: "Cooking class in Provence", store: "Le Cordon Bleu", price: 520, funded: 55, category: "Experiences", icon: "ForkKnife", tone: "rose" },
  { id: "g5", name: "Kyoto honeymoon fund", store: "Group gift", price: 2500, funded: 31, category: "Experiences", icon: "AirplaneTilt", tone: "ocean" },
  { id: "g6", name: "Donate to the food bank", store: "Healdsburg Shares", price: 500, funded: 84, category: "Charity", icon: "HandHeart", tone: "plum" },
]

export function GiftRegistryShell() {
  const [category, setCategory] = useState<"All" | "Home" | "Experiences" | "Charity">("All")
  const [funded, setFunded] = useState<Record<string, number>>({})
  const visible = GIFTS.filter((gift) => category === "All" || gift.category === category)
  const totalGifts = GIFTS.length
  const completed = GIFTS.filter((gift) => (funded[gift.id] ?? gift.funded) >= 100).length
  return (
    <div className={shellRoot} data-shell="gift-registry">
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Gift registry" subtitle="Maya & Jordan · 26 June 2027" leading={<BrandMark label="Maya & Jordan" compact icon="Gift" />}>
          <SoftBadge tone="sage"><StatusDot tone="sage" /> {completed} of {totalGifts} gifts funded</SoftBadge>
          <Button variant="outline" size="icon-sm" aria-label="Share registry" title="Share registry"><Glyph name="ShareNetwork" className="size-4" /></Button>
        </TopBar>
        <div className="grid min-h-0 flex-1 gap-4 overflow-auto p-4 @2xl:grid-cols-[minmax(0,1fr)_240px] @md:p-5">
          <div className="min-w-0">
            <ShellSection id="filters">
            <div className="flex flex-wrap gap-1.5">
              {(["All", "Home", "Experiences", "Charity"] as const).map((entry) => (
                <FilterChip key={entry} active={category === entry} onClick={() => setCategory(entry)}>{entry}</FilterChip>
              ))}
            </div>
            </ShellSection>
            <ShellSection id="gifts">
            <div className="mt-3 grid gap-3 @md:grid-cols-2">
              {visible.map((gift) => {
                const percent = funded[gift.id] ?? gift.funded
                const remaining = Math.max(0, gift.price - Math.round((gift.price * percent) / 100))
                const done = percent >= 100
                return (
                  <ShellCard key={gift.id} className="p-4">
                    <div className="flex items-start gap-3">
                      <span className={cx("grid size-10 shrink-0 place-items-center rounded-[var(--ui-radius-panel)]", softTone[gift.tone])}><Glyph name={gift.icon} weight="duotone" className="size-5" /></span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium">{gift.name}</div>
                        <div className="truncate text-[11px] text-muted-foreground">{gift.store} · {gift.category}</div>
                      </div>
                      <span className="shrink-0 font-heading text-sm font-semibold">{"$" + gift.price.toLocaleString("en-US")}</span>
                    </div>
                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center justify-between text-[10px] text-muted-foreground"><span>{done ? "Fully funded" : percent + "% funded"}</span><span>{done ? "Thank you!" : "$" + remaining.toLocaleString("en-US") + " to go"}</span></div>
                      <ProgressLine value={percent} tone={done ? "sage" : gift.tone} />
                    </div>
                    <div className="mt-3">
                      <Button
                        size="sm"
                        variant={done ? "outline" : "default"}
                        className="w-full"
                        disabled={done}
                        onClick={() => setFunded((current) => ({ ...current, [gift.id]: Math.min(100, (current[gift.id] ?? gift.funded) + 25) }))}
                      >
                        <Glyph name={done ? "CheckCircle" : "Gift"} className="size-3.5" /> {done ? "Funded" : "Contribute"}
                      </Button>
                    </div>
                  </ShellCard>
                )
              })}
            </div>
            </ShellSection>
          </div>
          <aside className="grid content-start gap-3">
            <ShellSection id="summary">
            <ShellCard className="p-4">
              <h3 className="font-heading text-sm font-semibold tracking-tight">Registry summary</h3>
              <div className="mt-3 grid gap-2 text-[11px]">
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Gifts</span><span className="font-medium">{totalGifts}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Fully funded</span><span className="font-medium">{completed}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Group gifts</span><span className="font-medium">3</span></div>
              </div>
              <ProgressLine className="mt-3" value={(completed / totalGifts) * 100} tone="sage" />
            </ShellCard>
            <ShellCard className="p-4">
              <h3 className="font-heading text-sm font-semibold tracking-tight">Thank-you notes</h3>
              <div className="mt-3 grid gap-2">
                {[["Eleanor Hart", "Stoneware set", "EH", "rose"], ["Theo & Jonah", "Honeymoon fund", "TJ", "ocean"], ["Priya Raman", "Cooking class", "PR", "sage"]].map(([name, gift, initials, tone]) => (
                  <div key={name} className="flex items-center gap-2.5">
                    <Initials initials={initials!} tone={tone as SoftTone} />
                    <span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium">{name}</span><span className="block truncate text-[10px] text-muted-foreground">Gifted {gift}</span></span>
                    <Glyph name="CheckCircle" weight="fill" className="size-4 text-chart-2" />
                  </div>
                ))}
              </div>
            </ShellCard>
            </ShellSection>
            <div className="flex items-center gap-2 rounded-[var(--ui-radius-panel)] border border-dashed border-border px-3.5 py-3 text-[11px] leading-5 text-muted-foreground">
              <Glyph name="HandHeart" weight="duotone" className="size-5 shrink-0 text-primary" />
              Contributions are pooled toward each gift and shipped to the couple's home after the honeymoon.
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
