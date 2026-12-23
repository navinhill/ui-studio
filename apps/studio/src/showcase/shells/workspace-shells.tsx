import { useState } from "react"
import { Bell, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import type { PhosphorIconName, PhosphorWeight } from "../icons/phosphor-icons"
import { BrandMark, FilterChip, Glyph, Initials, ProgressLine, ShellCard, ShellSection, SideNav, SoftBadge, StatusDot, TopBar, cx, softTone, type SoftTone } from "./parts"

const shellRoot = "flex h-[580px] min-h-0 bg-background text-foreground"

/* 1 ─ Planning dashboard ------------------------------------------------------------------ */
export function PlanningDashboardShell() {
  const stats: { label: string; value: string; hint: string; icon: PhosphorIconName; tone: SoftTone }[] = [
    { label: "Days to go", value: "189", hint: "Saturday, 26 June 2027", icon: "Hourglass", tone: "rose" },
    { label: "Budget used", value: "$38,400", hint: "of $55,000 committed", icon: "CurrencyDollar", tone: "gold" },
    { label: "Guests confirmed", value: "96", hint: "of 142 invited", icon: "UsersThree", tone: "sage" },
    { label: "Tasks complete", value: "18 / 24", hint: "6 due this month", icon: "ListChecks", tone: "plum" },
  ]
  const categories = [
    { name: "Venue & catering", amount: "$30,400", percent: 74, tone: "sage" as SoftTone },
    { name: "Photography", amount: "$4,800", percent: 52, tone: "ocean" as SoftTone },
    { name: "Florals & decor", amount: "$3,200", percent: 38, tone: "rose" as SoftTone },
    { name: "Music & entertainment", amount: "$2,600", percent: 28, tone: "gold" as SoftTone },
  ]
  const schedule: { day: string; month: string; title: string; meta: string; icon: PhosphorIconName; tone: SoftTone }[] = [
    { day: "04", month: "Jun", title: "Menu tasting", meta: "11:00 · The Conservatory Kitchen", icon: "ForkKnife", tone: "gold" },
    { day: "10", month: "Jun", title: "Florist walkthrough", meta: "15:30 · Rosewood Manor Gardens", icon: "FlowerLotus", tone: "sage" },
    { day: "18", month: "Jun", title: "RSVP deadline", meta: "23:59 · Guest portal", icon: "EnvelopeSimple", tone: "plum" },
    { day: "26", month: "Jun", title: "Maya & Jordan's wedding", meta: "16:00 · The Conservatory", icon: "Heart", tone: "rose" },
  ]
  const tasks = [
    { label: "Approve invitation proof", done: true },
    { label: "Confirm shuttle for guests", done: true },
    { label: "Send final playlist to band", done: false },
    { label: "Write vows and readings", done: false },
  ]
  return (
    <div className={shellRoot} data-shell="planning-dashboard">
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Planning overview" subtitle="Maya & Jordan · 26 June 2027" leading={<BrandMark label="Aurelia" compact icon="Heart" />}>
          <div className="hidden items-center gap-2 @md:flex">
            <div className="relative">
              <Glyph name="MagnifyingGlass" className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input aria-label="Search planning" placeholder="Search guests, vendors, tasks" className="h-8 w-56 pl-8 text-xs" />
            </div>
          </div>
          <Button size="icon" variant="outline" aria-label="Notifications" className="relative size-8"><Bell className="size-4" /><span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-chart-1" /></Button>
          <Button size="icon-sm" aria-label="New task" title="New task"><Plus className="size-4" /></Button>
        </TopBar>
        <div className="min-h-0 flex-1 overflow-auto p-4 @md:p-5">
          <ShellSection id="hero">
          <ShellCard className="relative overflow-hidden rounded-[var(--ui-radius-shell)] bg-gradient-to-br from-primary/12 via-card to-chart-1/10 p-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <SoftBadge tone="rose"><Glyph name="Heart" weight="fill" className="size-3" /> 189 days to go</SoftBadge>
                <h2 className="mt-2 font-heading text-3xl leading-tight font-semibold tracking-tight">Maya & Jordan</h2>
                <p className="mt-1 text-xs text-muted-foreground">Saturday, 26 June 2027 · The Conservatory, Rosewood Manor · 142 guests</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon-sm" aria-label="Share plan" title="Share plan"><Glyph name="ShareNetwork" className="size-4" /></Button>
                <Button size="icon-sm" aria-label="Open calendar" title="Open calendar"><Glyph name="CalendarHeart" className="size-4" /></Button>
              </div>
            </div>
          </ShellCard>
          </ShellSection>

          <ShellSection id="stats">
          <div className="mt-4 grid gap-3 @md:grid-cols-2 @3xl:grid-cols-4">
            {stats.map((stat) => (
              <ShellCard key={stat.label} className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">{stat.label}</span>
                  <span className={cx("grid size-7 place-items-center rounded-[var(--ui-radius-panel)]", softTone[stat.tone])}><Glyph name={stat.icon} weight="duotone" className="size-4" /></span>
                </div>
                <div className="mt-3 font-heading text-2xl font-semibold tracking-tight">{stat.value}</div>
                <div className="mt-1 text-[11px] text-muted-foreground">{stat.hint}</div>
              </ShellCard>
            ))}
          </div>
          </ShellSection>

          <div className="mt-4 grid gap-4 @2xl:grid-cols-[1.15fr_1fr]">
            <ShellSection id="budget">
            <ShellCard className="p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-semibold tracking-tight">Budget by category</h3>
                <SoftBadge tone="gold">70% allocated</SoftBadge>
              </div>
              <div className="mt-4 grid gap-3.5">
                {categories.map((category) => (
                  <div key={category.name} className="grid gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium">{category.name}</span>
                      <span className="text-muted-foreground">{category.amount}</span>
                    </div>
                    <ProgressLine value={category.percent} tone={category.tone} />
                  </div>
                ))}
              </div>
            </ShellCard>
            </ShellSection>
            <ShellSection id="upcoming">
            <ShellCard className="p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-semibold tracking-tight">Upcoming</h3>
                <Button variant="ghost" size="xs">View all</Button>
              </div>
              <div className="mt-3 grid gap-2">
                {schedule.map((event) => (
                  <div key={event.title} className="flex items-center gap-3 rounded-[var(--ui-radius-panel)] border border-border px-2.5 py-2">
                    <span className="grid w-9 shrink-0 place-items-center rounded-[var(--ui-radius-panel)] bg-muted py-1 leading-none">
                      <span className="text-[10px] font-medium text-muted-foreground">{event.month}</span>
                      <span className="text-sm font-semibold">{event.day}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium">{event.title}</span>
                      <span className="block truncate text-[10px] text-muted-foreground">{event.meta}</span>
                    </span>
                    <Glyph name={event.icon} weight="duotone" className={cx("size-4", softTone[event.tone].split(" ").slice(1).join(" "))} />
                  </div>
                ))}
              </div>
            </ShellCard>
            </ShellSection>
          </div>
          <ShellSection id="tasks">
          <ShellCard className="mt-4 flex-row flex-wrap items-center gap-2 px-4 py-3">
            <span className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Next up</span>
            {tasks.map((task) => (
              <span key={task.label} className={cx("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px]", task.done ? "border-border text-muted-foreground line-through" : "border-border text-foreground")}>
                <Glyph name={task.done ? "CheckCircle" : "Clock"} weight={task.done ? "fill" : "regular"} className={cx("size-3.5", task.done ? "text-chart-2" : "text-muted-foreground")} />
                {task.label}
              </span>
            ))}
          </ShellCard>
          </ShellSection>
        </div>
      </div>
    </div>
  )
}

/* 2 ─ Expanded sidebar workspace ----------------------------------------------------------- */
const GUEST_ROWS: { name: string; initials: string; party: number; meal: string; status: string; tone: SoftTone; table: string }[] = [
  { name: "Eleanor & Theo Hart", initials: "EH", party: 2, meal: "Herb chicken", status: "Attending", tone: "sage", table: "Table 3" },
  { name: "Priya Raman", initials: "PR", party: 1, meal: "Garden risotto", status: "Attending", tone: "sage", table: "Table 5" },
  { name: "The Alvarez Family", initials: "AF", party: 4, meal: "Kids pasta", status: "Attending", tone: "sage", table: "Table 1" },
  { name: "Marcus Bell", initials: "MB", party: 2, meal: "—", status: "Pending", tone: "gold", table: "Unseated" },
  { name: "Sofia Lindqvist", initials: "SL", party: 1, meal: "—", status: "Declined", tone: "muted", table: "—" },
  { name: "Jonah & Camille Reed", initials: "JR", party: 2, meal: "Seared salmon", status: "Attending", tone: "sage", table: "Table 2" },
]

export function SidebarWorkspaceShell() {
  return (
    <div className={shellRoot} data-shell="sidebar-workspace">
      <SideNav
        brand="Maison Vows"
        sub="Planning studio"
        className="hidden @lg:flex"
        entries={[
          { label: "Overview", icon: "CalendarHeart" },
          { label: "Guests", icon: "UsersThree", badge: "142", active: true },
          { label: "Seating", icon: "Cake" },
          { label: "Schedule", icon: "Clock" },
          { label: "Budget", icon: "Wallet" },
          { label: "Vendors", icon: "HandHeart" },
          { label: "Moodboard", icon: "Palette" },
          { label: "Gallery", icon: "Camera" },
        ]}
        footer={<div className="flex items-center gap-2"><Initials initials="MC" tone="accent" /><span className="min-w-0"><span className="block truncate text-xs font-medium">Maya Chen</span><span className="block truncate text-[10px] text-muted-foreground">Lead planner</span></span></div>}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Guests" subtitle="142 invited · 96 attending · 18 pending">
          <div className="hidden @md:block"><Input aria-label="Search guests" placeholder="Search guests" className="h-8 w-44 text-xs" /></div>
          <Button size="icon-sm" aria-label="Add guest" title="Add guest"><Plus className="size-4" /></Button>
        </TopBar>
        <div className="min-h-0 flex-1 overflow-auto p-4 @md:p-5">
          <ShellSection id="stats">
          <div className="grid gap-3 @md:grid-cols-3">
            {[{ label: "Attending", value: "96", tone: "sage" as SoftTone, icon: "CheckCircle" as PhosphorIconName }, { label: "Awaiting reply", value: "18", tone: "gold" as SoftTone, icon: "Hourglass" as PhosphorIconName }, { label: "Declined", value: "28", tone: "muted" as SoftTone, icon: "EnvelopeSimple" as PhosphorIconName }].map((item) => (
              <ShellCard key={item.label} className="flex-row items-center justify-between px-4 py-3">
                <div><div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">{item.label}</div><div className="mt-1 font-heading text-xl font-semibold">{item.value}</div></div>
                <span className={cx("grid size-8 place-items-center rounded-full", softTone[item.tone])}><Glyph name={item.icon} weight="duotone" className="size-4" /></span>
              </ShellCard>
            ))}
          </div>
          </ShellSection>
          <ShellSection id="guests">
          <ShellCard className="mt-4 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guest</TableHead>
                  <TableHead>Party</TableHead>
                  <TableHead className="hidden @lg:table-cell">Meal</TableHead>
                  <TableHead className="hidden @md:table-cell">Table</TableHead>
                  <TableHead>RSVP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {GUEST_ROWS.map((guest) => (
                  <TableRow key={guest.name}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Initials initials={guest.initials} tone={guest.tone === "muted" ? "muted" : "accent"} />
                        <span className="font-medium">{guest.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{guest.party}</TableCell>
                    <TableCell className="hidden text-muted-foreground @lg:table-cell">{guest.meal}</TableCell>
                    <TableCell className="hidden text-muted-foreground @md:table-cell">{guest.table}</TableCell>
                    <TableCell><SoftBadge tone={guest.tone}>{guest.status}</SoftBadge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ShellCard>
          </ShellSection>
          <p className="mt-3 text-[11px] text-muted-foreground">Showing 6 of 142 guests. Meal choices sync with the caterer's tasting sheet.</p>
        </div>
      </div>
    </div>
  )
}

/* 3 ─ Collapsed sidebar -------------------------------------------------------------------- */
const TABLES = [
  { id: 1, name: "Peony", seats: 8, capacity: 10, guests: ["EH", "AF", "JR", "PR", "MB", "SL", "KT", "LO"], tone: "rose" as SoftTone },
  { id: 2, name: "Olive", seats: 10, capacity: 10, guests: ["AM", "BD", "CH", "DF", "EG", "FH", "GI", "HJ", "IK", "JL"], tone: "sage" as SoftTone },
  { id: 3, name: "Champagne", seats: 7, capacity: 10, guests: ["KM", "LN", "MO", "NP", "OQ", "PR", "QS"], tone: "gold" as SoftTone },
  { id: 4, name: "Ivory", seats: 9, capacity: 10, guests: ["RT", "SU", "TV", "UW", "VX", "WY", "XZ", "YA", "ZB"], tone: "ink" as SoftTone },
  { id: 5, name: "Lavender", seats: 6, capacity: 8, guests: ["AC", "BD", "CE", "DF", "EG", "FH"], tone: "plum" as SoftTone },
  { id: 6, name: "Harbor", seats: 4, capacity: 8, guests: ["GI", "HJ", "IK", "JL"], tone: "ocean" as SoftTone },
]

export function CollapsedSidebarShell() {
  return (
    <div className={shellRoot} data-shell="collapsed-sidebar">
      <SideNav
        compact
        brand="Maison Vows"
        entries={[
          { label: "Overview", icon: "CalendarHeart" },
          { label: "Guests", icon: "UsersThree" },
          { label: "Seating", icon: "Cake", active: true },
          { label: "Schedule", icon: "Clock" },
          { label: "Budget", icon: "Wallet" },
          { label: "Vendors", icon: "HandHeart" },
          { label: "Moodboard", icon: "Palette" },
          { label: "Gallery", icon: "Camera" },
        ]}
        footer={<Initials initials="MC" tone="accent" />}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Seating chart" subtitle="Reception · Rosewood Manor · 44 of 56 seats placed">
          <SoftBadge tone="sage"><StatusDot tone="sage" /> Auto-saved</SoftBadge>
          <Button variant="outline" size="icon-sm" aria-label="Layout" title="Layout"><Glyph name="SlidersHorizontal" className="size-4" /></Button>
          <Button size="icon-sm" aria-label="Auto-seat" title="Auto-seat"><Glyph name="Sparkle" className="size-4" /></Button>
        </TopBar>
        <div className="min-h-0 flex-1 overflow-auto bg-[var(--ui-card-section-subtle-bg,var(--card))] p-4 @md:p-5">
          <div className="grid gap-4 @2xl:grid-cols-[1fr_250px]">
            <ShellSection id="tables">
            <div className="grid gap-3 @md:grid-cols-2 @2xl:grid-cols-3">
              {TABLES.map((table) => (
                <ShellCard key={table.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Table {table.id}</div>
                      <div className="font-heading text-base font-semibold tracking-tight">{table.name}</div>
                    </div>
                    <span className={cx("grid size-9 place-items-center rounded-full text-xs font-semibold", softTone[table.tone])}>{table.seats}<span className="text-[9px] opacity-70">/{table.capacity}</span></span>
                  </div>
                  <ProgressLine className="mt-3" value={(table.seats / table.capacity) * 100} tone={table.tone} />
                  <div className="mt-3 flex flex-wrap gap-1">
                    {table.guests.map((initials, index) => <Initials key={initials + index} initials={initials} tone={table.tone} className="size-6 text-[9px]" />)}
                    {Array.from({ length: table.capacity - table.seats }, (_, index) => <span key={"open" + index} className="grid size-6 place-items-center rounded-full border border-dashed border-border text-[10px] text-muted-foreground">+</span>)}
                  </div>
                </ShellCard>
              ))}
            </div>
            </ShellSection>
            <ShellSection id="unseated">
            <ShellCard className="flex min-w-0 flex-col gap-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-semibold tracking-tight">Unseated guests</h3>
                <SoftBadge tone="gold">12 left</SoftBadge>
              </div>
              <div className="grid gap-1.5">
                {[["Noah Bennett", "NB"], ["Ava Sinclair", "AS"], ["Liam Okafor", "LO"], ["Zoe Marchetti", "ZM"], ["Ethan Park", "EP"]].map(([name, initials]) => (
                  <div key={name} className="flex items-center gap-2 rounded-[var(--ui-radius-panel)] border border-border px-2.5 py-1.5">
                    <Initials initials={initials!} tone="muted" />
                    <span className="min-w-0 flex-1 truncate text-xs font-medium">{name}</span>
                    <Glyph name="DotsThree" className="size-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
              <div className="mt-auto rounded-[var(--ui-radius-panel)] border border-dashed border-border p-3 text-[11px] leading-5 text-muted-foreground">
                <Glyph name="UsersThree" className="mb-1 size-4 text-primary" />
                Drag guests onto a table, or use Auto-seat to fill open chairs while keeping families together.
              </div>
            </ShellCard>
            </ShellSection>
          </div>
        </div>
      </div>
    </div>
  )
}

/* 4 ─ RSVP tracker ------------------------------------------------------------------------- */
const RSVPS: { name: string; initials: string; party: number; meal: string; status: "Attending" | "Pending" | "Declined"; tone: SoftTone; note: string }[] = [
  { name: "Eleanor & Theo Hart", initials: "EH", party: 2, meal: "Herb chicken", status: "Attending", tone: "sage", note: "Garden-view table" },
  { name: "Priya Raman", initials: "PR", party: 1, meal: "Garden risotto", status: "Attending", tone: "sage", note: "Vegetarian" },
  { name: "The Alvarez Family", initials: "AF", party: 4, meal: "Kids pasta", status: "Attending", tone: "sage", note: "Two high chairs" },
  { name: "Marcus Bell", initials: "MB", party: 2, meal: "—", status: "Pending", tone: "gold", note: "Plus-one TBC" },
  { name: "Sofia Lindqvist", initials: "SL", party: 1, meal: "—", status: "Declined", tone: "muted", note: "Sends love from Stockholm" },
  { name: "Jonah & Camille Reed", initials: "JR", party: 2, meal: "Seared salmon", status: "Attending", tone: "sage", note: "Gluten free" },
  { name: "Devon & Wren Clarke", initials: "DC", party: 2, meal: "—", status: "Pending", tone: "gold", note: "Awaiting reply" },
  { name: "Hannah & Leo Fischer", initials: "HF", party: 2, meal: "Herb chicken", status: "Attending", tone: "sage", note: "No nuts" },
]

export function RsvpTrackerShell() {
  const [filter, setFilter] = useState<"All" | "Attending" | "Pending" | "Declined">("All")
  const filtered = RSVPS.filter((rsvp) => filter === "All" || rsvp.status === filter)
  // Headline totals mirror the invite list above; the list shows a sample of households.
  const counts = { All: 142, Attending: 96, Pending: 18, Declined: 28 }
  return (
    <div className={shellRoot} data-shell="rsvp-tracker">
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="RSVP tracker" subtitle="Maya & Jordan · RSVP deadline 18 June 2027" leading={<BrandMark label="Aurelia" compact icon="EnvelopeSimple" />}>
          <Button variant="outline" size="icon-sm" aria-label="Export" title="Export"><Glyph name="DownloadSimple" className="size-4" /></Button>
          <Button size="icon-sm" aria-label="Send reminders" title="Send reminders"><Glyph name="Bell" className="size-4" /></Button>
        </TopBar>
        <div className="min-h-0 flex-1 overflow-auto p-4 @md:p-5">
          <ShellSection id="stats">
          <div className="grid gap-3 @md:grid-cols-4">
            {([["Total invited", "142", "ink"], ["Attending", "96", "sage"], ["Awaiting reply", "18", "gold"], ["Declined", "28", "muted"]] as [string, string, SoftTone][]).map(([label, value, tone]) => (
              <ShellCard key={label} className="p-4">
                <div className="flex items-center gap-2"><StatusDot tone={tone} /><span className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">{label}</span></div>
                <div className="mt-2 font-heading text-2xl font-semibold tracking-tight">{value}</div>
              </ShellCard>
            ))}
          </div>
          </ShellSection>
          <ShellSection id="filters">
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {(["All", "Attending", "Pending", "Declined"] as const).map((option) => (
              <FilterChip key={option} active={filter === option} badge={counts[option]} onClick={() => setFilter(option)}>{option}</FilterChip>
            ))}
            <span className="ml-auto text-[11px] text-muted-foreground">Showing {filtered.length} of 142 invited households</span>
          </div>
          </ShellSection>
          <ShellSection id="list">
          <div className="mt-3 grid gap-2">
            {filtered.map((rsvp) => (
              <ShellCard key={rsvp.name} className="flex-row flex-wrap items-center gap-3 px-3.5 py-3">
                <Initials initials={rsvp.initials} tone={rsvp.tone === "muted" ? "muted" : rsvp.tone} className="size-9 text-xs" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{rsvp.name}</div>
                  <div className="truncate text-[11px] text-muted-foreground">{rsvp.note}</div>
                </div>
                <div className="hidden text-right @md:block">
                  <div className="text-xs font-medium">{rsvp.meal}</div>
                  <div className="text-[10px] text-muted-foreground">Party of {rsvp.party}</div>
                </div>
                <SoftBadge tone={rsvp.tone}>{rsvp.status}</SoftBadge>
              </ShellCard>
            ))}
          </div>
          </ShellSection>
        </div>
      </div>
    </div>
  )
}

/* 5 ─ Budget ledger ------------------------------------------------------------------------ */
const BUDGET_LINES: { name: string; vendor: string; total: number; paid: number; tone: SoftTone; icon: PhosphorIconName; status: string }[] = [
  { name: "Venue & catering", vendor: "Rosewood Manor · The Conservatory", total: 30000, paid: 24000, tone: "sage", icon: "Church", status: "Deposit & interim paid" },
  { name: "Photography", vendor: "Elowen & Co. Studio", total: 4800, paid: 2400, tone: "ocean", icon: "Camera", status: "50% retainer paid" },
  { name: "Florals & decor", vendor: "Fern & Fable Florals", total: 6200, paid: 1550, tone: "rose", icon: "FlowerLotus", status: "25% deposit paid" },
  { name: "Music & entertainment", vendor: "The Velvet Hours Band", total: 3200, paid: 800, tone: "gold", icon: "MusicNotes", status: "25% deposit paid" },
  { name: "Stationery", vendor: "Press & Petal Letterpress", total: 1800, paid: 1800, tone: "plum", icon: "EnvelopeSimple", status: "Paid in full" },
]

const money = (value: number) => "$" + value.toLocaleString("en-US")

export function BudgetLedgerShell() {
  const [selected, setSelected] = useState(2)
  const total = BUDGET_LINES.reduce((sum, line) => sum + line.total, 0)
  const paid = BUDGET_LINES.reduce((sum, line) => sum + line.paid, 0)
  const line = BUDGET_LINES[selected] ?? BUDGET_LINES[0]!
  return (
    <div className={shellRoot} data-shell="budget-ledger">
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Budget ledger" subtitle={"Wedding budget · " + money(total) + " across 5 categories"} leading={<BrandMark label="Aurelia" compact icon="Wallet" />}>
          <Button variant="outline" size="icon-sm" aria-label="Download statement" title="Download statement"><Glyph name="DownloadSimple" className="size-4" /></Button>
          <Button size="icon-sm" aria-label="Add payment" title="Add payment"><Glyph name="Plus" className="size-4" /></Button>
        </TopBar>
        <div className="min-h-0 flex-1 overflow-auto p-4 @md:p-5">
          <div className="grid gap-4 @2xl:grid-cols-[1.35fr_1fr]">
            <div className="grid gap-4">
              <ShellSection id="summary">
              <ShellCard className="p-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Paid to date</div>
                    <div className="mt-1 font-heading text-3xl font-semibold tracking-tight">{money(paid)}</div>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    <div>Committed <span className="font-medium text-foreground">{money(total)}</span></div>
                    <div>Remaining <span className="font-medium text-foreground">{money(total - paid)}</span></div>
                  </div>
                </div>
                <ProgressLine className="mt-4 h-2" value={(paid / total) * 100} tone="accent" />
                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground"><span>{Math.round((paid / total) * 100)}% funded</span><span>Target budget $55,000</span></div>
              </ShellCard>
              </ShellSection>
              <ShellSection id="categories">
              <ShellCard className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <h3 className="font-heading text-sm font-semibold tracking-tight">Categories</h3>
                  <SoftBadge tone="sage">On track</SoftBadge>
                </div>
                <div className="divide-y divide-border">
                  {BUDGET_LINES.map((item, index) => {
                    const active = index === selected
                    return (
                      <Button key={item.name} type="button" variant="ghost" onClick={() => setSelected(index)} aria-pressed={active} className={cx("h-auto w-full justify-start gap-3 rounded-none px-4 py-3 text-left font-normal transition-colors", active ? "bg-primary/8" : "")}>
                        <span className={cx("grid size-8 shrink-0 place-items-center rounded-[var(--ui-radius-panel)]", softTone[item.tone])}><Glyph name={item.icon} weight="duotone" className="size-4" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-medium">{item.name}</span>
                          <span className="mt-1 block"><ProgressLine value={(item.paid / item.total) * 100} tone={item.tone} /></span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-xs font-semibold">{money(item.paid)}</span>
                          <span className="block text-[10px] text-muted-foreground">of {money(item.total)}</span>
                        </span>
                      </Button>
                    )
                  })}
                </div>
              </ShellCard>
              </ShellSection>
            </div>
            <aside className="flex min-w-0 flex-col gap-3">
              <ShellSection id="detail">
              <ShellCard className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Selected category</div>
                    <h3 className="mt-1 font-heading text-lg font-semibold tracking-tight">{line.name}</h3>
                    <p className="text-[11px] text-muted-foreground">{line.vendor}</p>
                  </div>
                  <span className={cx("grid size-9 shrink-0 place-items-center rounded-full", softTone[line.tone])}><Glyph name={line.icon} weight="duotone" className="size-4" /></span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-[var(--ui-radius-panel)] border border-border p-2.5"><div className="text-[10px] text-muted-foreground">Paid</div><div className="mt-0.5 text-sm font-semibold">{money(line.paid)}</div></div>
                  <div className="rounded-[var(--ui-radius-panel)] border border-border p-2.5"><div className="text-[10px] text-muted-foreground">Balance</div><div className="mt-0.5 text-sm font-semibold">{money(line.total - line.paid)}</div></div>
                </div>
                <div className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground"><Glyph name="CheckCircle" className="size-3.5 text-chart-2" /> {line.status}</div>
              </ShellCard>
              </ShellSection>
              <ShellSection id="upcoming">
              <ShellCard className="p-4">
                <h3 className="font-heading text-sm font-semibold tracking-tight">Upcoming payments</h3>
                <div className="mt-3 grid gap-2">
                  {[{ due: "15 May", label: "Catering balance", amount: 6000 }, { due: "01 Jun", label: "Florals final", amount: 4650 }, { due: "10 Jun", label: "Band balance", amount: 2400 }].map((payment) => (
                    <div key={payment.label} className="flex items-center gap-2.5 rounded-[var(--ui-radius-panel)] border border-border px-3 py-2">
                      <span className="grid size-8 shrink-0 place-items-center rounded-[var(--ui-radius-panel)] bg-muted text-muted-foreground"><Glyph name="Receipt" className="size-3.5" /></span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium">{payment.label}</span><span className="block text-[10px] text-muted-foreground">Due {payment.due}</span></span>
                      <span className="text-xs font-semibold">{money(payment.amount)}</span>
                    </div>
                  ))}
                </div>
              </ShellCard>
              </ShellSection>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}

/* 6 ─ Vendor CRM --------------------------------------------------------------------------- */
const VENDORS: { id: string; name: string; category: string; initials: string; tone: SoftTone; status: string; contact: string; phone: string; total: string; icon: PhosphorIconName; note: string; timeline: { when: string; text: string }[] }[] = [
  { id: "photo", name: "Elowen & Co. Studio", category: "Photography", initials: "EC", tone: "ocean", status: "Booked", contact: "hello@elowen.co", phone: "(415) 555-0134", total: "$4,800", icon: "Camera", note: "Engagement session edited; final gallery delivered six weeks after the wedding.", timeline: [{ when: "2 weeks ago", text: "Sent shot-list template and golden-hour timeline" }, { when: "Mar 12", text: "Contract countersigned, 50% retainer paid" }, { when: "Feb 28", text: "Discovery call: documentary style, two shooters" }] },
  { id: "florals", name: "Fern & Fable Florals", category: "Florals & decor", initials: "FF", tone: "rose", status: "Proposal", contact: "studio@fernandfable.com", phone: "(415) 555-0188", total: "$6,200", icon: "FlowerLotus", note: "Lush garden palette: blush garden roses, olive branch, trailing jasmine.", timeline: [{ when: "3 days ago", text: "Revised proposal: arch + 12 tables, seasonal blooms" }, { when: "Apr 02", text: "Site walkthrough at Rosewood Manor" }] },
  { id: "catering", name: "The Conservatory Kitchen", category: "Catering", initials: "CK", tone: "sage", status: "Booked", contact: "events@conservatorykitchen.com", phone: "(415) 555-0110", total: "$30,000", icon: "ForkKnife", note: "Family-style dinner with a seasonal vegetarian menu and late-night espresso cart.", timeline: [{ when: "Last week", text: "Tasting menu approved: heirloom tomato, herb chicken, olive oil cake" }, { when: "Mar 20", text: "Deposit invoice paid" }] },
  { id: "band", name: "The Velvet Hours", category: "Music", initials: "VH", tone: "gold", status: "Hold", contact: "bookings@velvethours.band", phone: "(415) 555-0176", total: "$3,200", icon: "MusicNotes", note: "Six-piece band with jazz trio for cocktail hour and DJ set after midnight.", timeline: [{ when: "5 days ago", text: "Held date for 7 days pending deposit" }, { when: "Apr 08", text: "Showcase invitation sent" }] },
  { id: "beauty", name: "Sage & Silk Beauty", category: "Hair & makeup", initials: "SS", tone: "plum", status: "Trial booked", contact: "team@sageandsilk.com", phone: "(415) 555-0142", total: "$1,400", icon: "Sparkle", note: "Bridal party of six; trial scheduled for 14 May at 10:00.", timeline: [{ when: "Yesterday", text: "Trial appointment confirmed for the bride and maid of honor" }, { when: "Apr 04", text: "Moodboard shared: soft glam, luminous skin" }] },
]

export function VendorCrmShell() {
  const [activeId, setActiveId] = useState("photo")
  const vendor = VENDORS.find((item) => item.id === activeId) ?? VENDORS[0]!
  return (
    <div className={shellRoot} data-shell="vendor-crm">
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Vendors" subtitle="5 partners · 2 contracts awaiting signature" leading={<BrandMark label="Maison Vows" compact icon="HandHeart" />}>
          <Button variant="outline" size="icon-sm" aria-label="Find vendor" title="Find vendor"><Glyph name="MagnifyingGlass" className="size-4" /></Button>
          <Button size="icon-sm" aria-label="Add vendor" title="Add vendor"><Glyph name="Plus" className="size-4" /></Button>
        </TopBar>
        <div className="grid min-h-0 flex-1 @lg:grid-cols-[280px_minmax(0,1fr)]">
          <ShellSection id="team">
          <aside className="hidden min-h-0 flex-col gap-1.5 overflow-auto border-r border-border bg-card p-3 @lg:flex">
            <div className="workbench-label px-1 pb-1 text-[10px] tracking-wider text-muted-foreground uppercase">Your team</div>
            {VENDORS.map((item) => {
              const active = item.id === activeId
              return (
                <Button key={item.id} type="button" variant="ghost" onClick={() => setActiveId(item.id)} aria-pressed={active} className={cx("h-auto w-full items-start justify-start gap-2.5 rounded-[var(--ui-radius-panel)] border px-2.5 py-2 text-left font-normal whitespace-normal transition-colors", active ? "border-primary/40 bg-primary/8" : "border-transparent")}>
                  <Initials initials={item.initials} tone={item.tone} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium">{item.name}</span>
                    <span className="mt-0.5 flex items-center gap-1.5">
                      <span className="truncate text-[10px] text-muted-foreground">{item.category}</span>
                      <SoftBadge tone={item.status === "Booked" ? "sage" : item.status === "Hold" ? "gold" : "muted"} className="shrink-0">{item.status}</SoftBadge>
                    </span>
                  </span>
                </Button>
              )
            })}
          </aside>
          </ShellSection>
          <div className="min-h-0 overflow-auto p-4 @md:p-5">
            <div className="flex flex-wrap items-start gap-3">
              <span className={cx("grid size-12 shrink-0 place-items-center rounded-[var(--ui-radius-panel)]", softTone[vendor.tone])}><Glyph name={vendor.icon} weight="duotone" className="size-6" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-xl font-semibold tracking-tight">{vendor.name}</h2>
                  <SoftBadge tone={vendor.status === "Booked" ? "sage" : vendor.status === "Hold" ? "gold" : "muted"}>{vendor.status}</SoftBadge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{vendor.category} · {vendor.contact} · {vendor.phone}</p>
              </div>
              <Button variant="outline" size="icon-sm" aria-label="Message" title="Message"><Glyph name="ChatCircleDots" className="size-4" /></Button>
            </div>
            <div className="mt-4 grid gap-4 @xl:grid-cols-[1.15fr_1fr]">
              <ShellSection id="overview">
              <div className="grid gap-4">
                <ShellCard className="p-4">
                  <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Contract value</div>
                  <div className="mt-1 flex items-baseline gap-2"><span className="font-heading text-2xl font-semibold tracking-tight">{vendor.total}</span><span className="text-[11px] text-muted-foreground">estimated total</span></div>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">{vendor.note}</p>
                </ShellCard>
                <ShellCard className="p-4">
                  <h3 className="font-heading text-sm font-semibold tracking-tight">Activity</h3>
                  <div className="mt-3 grid gap-3">
                    {vendor.timeline.map((entry, index) => (
                      <div key={entry.text} className="flex gap-3">
                        <span className="mt-1 flex flex-col items-center gap-1"><span className={cx("size-2 rounded-full", index === 0 ? "bg-primary" : "bg-border")} />{index < vendor.timeline.length - 1 ? <span className="h-full w-px flex-1 bg-border" /> : null}</span>
                        <span className="min-w-0 pb-1"><span className="block text-[10px] text-muted-foreground">{entry.when}</span><span className="block text-xs leading-5">{entry.text}</span></span>
                      </div>
                    ))}
                  </div>
                </ShellCard>
              </div>
              </ShellSection>
              <ShellSection id="checklist">
              <div className="grid content-start gap-3">
                <ShellCard className="p-4">
                  <h3 className="font-heading text-sm font-semibold tracking-tight">Booking checklist</h3>
                  <div className="mt-3 grid gap-2">
                    {[["Proposal approved", true], ["Contract signed", vendor.status === "Booked"], ["Deposit paid", vendor.status === "Booked"], ["Final details confirmed", false]].map(([label, checked]) => (
                      <div key={String(label)} className="flex items-center gap-2.5 text-xs">
                        <span className={cx("grid size-4 place-items-center rounded-[4px] border", checked ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{checked ? <Glyph name="Check" weight="bold" className="size-3" /> : null}</span>
                        <span className={checked ? "text-muted-foreground line-through" : ""}>{label}</span>
                      </div>
                    ))}
                  </div>
                </ShellCard>
                <div className="flex items-center gap-2 rounded-[var(--ui-radius-panel)] border border-dashed border-border px-3.5 py-3 text-[11px] leading-5 text-muted-foreground">
                  <Glyph name="SealCheck" weight="duotone" className="size-5 shrink-0 text-primary" />
                  Keep contracts, invoices and inspiration links attached to each vendor for a single source of truth.
                </div>
              </div>
              </ShellSection>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


/* 7 ─ Seating chart floor plan ------------------------------------------------------------ */
const ROUND_TABLES: { id: number; name: string; capacity: number; tone: SoftTone; seats: string[] }[] = [
  { id: 1, name: "Peony", capacity: 10, tone: "rose", seats: ["EH", "AF", "JR", "PR", "MB", "SL", "KT", "LO", "", ""] },
  { id: 2, name: "Olive", capacity: 10, tone: "sage", seats: ["AM", "BD", "CH", "DF", "EG", "FH", "GI", "HJ", "IK", "JL"] },
  { id: 3, name: "Champagne", capacity: 8, tone: "gold", seats: ["KM", "LN", "MO", "NP", "OQ", "PR", "QS", ""] },
  { id: 4, name: "Ivory", capacity: 10, tone: "ink", seats: ["RT", "SU", "TV", "UW", "VX", "WY", "XZ", "YA", "ZB", ""] },
  { id: 5, name: "Lavender", capacity: 8, tone: "plum", seats: ["AC", "BD", "CE", "DF", "EG", "FH", "", ""] },
  { id: 6, name: "Harbor", capacity: 10, tone: "ocean", seats: ["GI", "HJ", "IK", "JL", "KM", "LN", "", "", "", ""] },
]

export function SeatingChartShell() {
  const [activeTable, setActiveTable] = useState(2)
  const table = ROUND_TABLES.find((item) => item.id === activeTable) ?? ROUND_TABLES[0]!
  const filled = table.seats.filter(Boolean).length
  const totalSeated = ROUND_TABLES.reduce((sum, item) => sum + item.seats.filter(Boolean).length, 0)
  const totalSeats = ROUND_TABLES.reduce((sum, item) => sum + item.capacity, 0)
  return (
    <div className={shellRoot} data-shell="seating-chart">
      <SideNav
        brand="Maison Vows"
        sub="Reception plan"
        compact
        entries={[
          { label: "Overview", icon: "CalendarHeart" },
          { label: "Guests", icon: "UsersThree" },
          { label: "Seating", icon: "Cake", active: true },
          { label: "Schedule", icon: "Clock" },
          { label: "Budget", icon: "Wallet" },
          { label: "Vendors", icon: "HandHeart" },
        ]}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title="Reception floor plan" subtitle={"The Conservatory · " + totalSeated + " of " + totalSeats + " seats placed"}>
          <SoftBadge tone="gold">12 guests unseated</SoftBadge>
          <Button variant="outline" size="icon-sm" aria-label="Preview" title="Preview"><Glyph name="Eye" className="size-4" /></Button>
          <Button size="icon-sm" aria-label="Auto-seat" title="Auto-seat"><Glyph name="Sparkle" className="size-4" /></Button>
        </TopBar>
        <div className="grid min-h-0 flex-1 gap-4 overflow-auto p-4 @2xl:grid-cols-[minmax(0,1fr)_260px] @md:p-5">
          <ShellSection id="floor">
          <section className="rounded-[var(--ui-radius-panel)] border border-border bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:18px_18px] p-3 @md:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Main room</div>
                <div className="text-xs font-medium">Round tables · 6 of 8 placed</div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><span className="size-2 rounded-full bg-primary" /> Head table</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><span className="size-2 rounded-full border border-dashed border-border" /> Open seat</span>
              </div>
            </div>
            <div className="grid gap-4 @md:grid-cols-2 @3xl:grid-cols-3">
              {ROUND_TABLES.map((item) => {
                const active = item.id === activeTable
                const count = item.seats.filter(Boolean).length
                return (
                  <div key={item.id} className="flex justify-center">
                    <div className="relative aspect-square w-full max-w-[190px]">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setActiveTable(item.id)}
                        aria-pressed={active}
                        aria-label={"Table " + item.id + ", " + item.name + ", " + count + " of " + item.capacity + " seats filled"}
                        className={cx(
                          "absolute top-1/2 left-1/2 grid size-[46%] h-auto -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 p-0 text-center whitespace-normal transition-colors",
                          active ? "border-primary bg-primary/10 text-primary shadow-sm hover:bg-primary/10" : "border-border bg-card hover:border-primary/50",
                        )}
                      >
                        <span>
                          <span className="block text-[10px] font-medium tracking-wide text-muted-foreground uppercase">Table {item.id}</span>
                          <span className="block font-heading text-sm leading-tight font-semibold">{item.name}</span>
                          <span className="block text-[10px] text-muted-foreground">{count}/{item.capacity}</span>
                        </span>
                      </Button>
                      {item.seats.map((initials, index) => {
                        const angle = (index / item.capacity) * Math.PI * 2 - Math.PI / 2
                        const left = 50 + Math.cos(angle) * 39
                        const top = 50 + Math.sin(angle) * 39
                        return (
                          <span
                            key={index}
                            title={initials ? "Guest " + initials : "Open seat"}
                            className={cx(
                              "absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-[8px] font-semibold",
                              initials ? cx(softTone[item.tone], "border-transparent") : "border-dashed border-border bg-card text-muted-foreground",
                              active && initials ? "ring-2 ring-primary/25" : "",
                            )}
                            style={{ left: left + "%", top: top + "%" }}
                          >
                            {initials || "+"}
                          </span>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
          </ShellSection>
          <aside className="flex min-w-0 flex-col gap-3">
            <ShellSection id="table-detail">
            <ShellCard className="p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-semibold tracking-tight">Table {table.id} · {table.name}</h3>
                <SoftBadge tone={table.tone}>{filled}/{table.capacity}</SoftBadge>
              </div>
              <ProgressLine className="mt-3" value={(filled / table.capacity) * 100} tone={table.tone} />
              <div className="mt-3 flex flex-wrap gap-1.5">
                {table.seats.filter(Boolean).map((initials, index) => <Initials key={initials + index} initials={initials} tone={table.tone} />)}
                {Array.from({ length: table.capacity - filled }, (_, index) => <span key={"empty" + index} className="grid size-7 place-items-center rounded-full border border-dashed border-border text-xs text-muted-foreground">+</span>)}
              </div>
            </ShellCard>
            </ShellSection>
            <ShellSection id="unseated">
            <ShellCard className="flex min-h-0 flex-1 flex-col border-dashed p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-sm font-semibold tracking-tight">Unseated</h3>
                <SoftBadge tone="gold">12</SoftBadge>
              </div>
              <div className="mt-3 grid gap-1.5">
                {[["Noah Bennett", "NB"], ["Ava Sinclair", "AS"], ["Liam Okafor", "LO"], ["Zoe Marchetti", "ZM"]].map(([name, initials]) => (
                  <div key={name} className="flex items-center gap-2 rounded-[var(--ui-radius-panel)] border border-border bg-background px-2.5 py-1.5">
                    <Initials initials={initials!} tone="muted" />
                    <span className="min-w-0 flex-1 truncate text-xs font-medium">{name}</span>
                    <Glyph name="Plus" className="size-3.5 text-primary" />
                  </div>
                ))}
              </div>
              <p className="mt-auto pt-3 text-[11px] leading-5 text-muted-foreground">Select a table to inspect its seats, then tap a guest to assign them.</p>
            </ShellCard>
            </ShellSection>
          </aside>
        </div>
      </div>
    </div>
  )
}
