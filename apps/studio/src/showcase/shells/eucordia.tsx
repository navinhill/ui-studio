import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

import type { PhosphorIconName } from "../icons/phosphor-icons"
import { BrandMark, Glyph, Initials, ProgressLine, ShellCard, ShellSection, SoftBadge, StatusDot, cx, softTone, type SoftTone } from "./parts"

interface DayEvent {
  label: string
  title: string
  time: string
  venue: string
  tone: SoftTone
  icon: PhosphorIconName
  guests: number
  summary: string
}

const EVENTS: Record<number, DayEvent> = {
  4: { label: "Menu tasting", title: "Menu Tasting", time: "11:00 – 13:00", venue: "The Conservatory Kitchen", tone: "gold", icon: "ForkKnife", guests: 4, summary: "Five-course tasting with the caterer. Bring the allergen sheet and the final guest count estimate." },
  10: { label: "Florist walk", title: "Florist Walkthrough", time: "15:30 – 16:30", venue: "Rosewood Manor Gardens", tone: "sage", icon: "FlowerLotus", guests: 3, summary: "Walk the aisle and reception tables with the florist. Confirm peony and olive branch quantities." },
  12: { label: "Invites", title: "Invitation Proof Approval", time: "All day", venue: "Letterpress studio", tone: "rose", icon: "EnvelopeSimple", guests: 2, summary: "Approve the final proof: paper stock, foil stamp, envelope addressing and the RSVP card." },
  18: { label: "RSVP due", title: "RSVP Deadline", time: "23:59", venue: "Guest portal", tone: "plum", icon: "UsersThree", guests: 142, summary: "Follow up with any guests who have not replied and lock the first headcount for the caterer." },
  24: { label: "Rehearsal", title: "Rehearsal Dinner", time: "18:00 – 21:00", venue: "The Veranda", tone: "ocean", icon: "Champagne", guests: 24, summary: "Run through the ceremony order with the officiant, then dinner for the wedding party and family." },
  26: { label: "Wedding day", title: "Maya & Jordan's Wedding", time: "16:00 ceremony", venue: "The Conservatory, Rosewood Manor", tone: "rose", icon: "Heart", guests: 142, summary: "Garden ceremony followed by dinner and dancing under the glasshouse. Sunset at 20:28." },
}

const MARKED = new Set([4, 10, 12, 18, 24, 26])

const DETAIL_ICONS: { icon: PhosphorIconName; label: string }[] = [
  { icon: "Church", label: "Ceremony" },
  { icon: "FlowerLotus", label: "Florals" },
  { icon: "ForkKnife", label: "Menu" },
  { icon: "Camera", label: "Photos" },
  { icon: "MusicNotes", label: "Music" },
  { icon: "Cake", label: "Cake" },
  { icon: "Champagne", label: "Toast" },
  { icon: "Gift", label: "Registry" },
]

const TASKS = [
  { id: "vows", label: "Finalize vows and readings" },
  { id: "seating", label: "Lock seating chart with venue" },
  { id: "playlist", label: "Send must-play list to band" },
  { id: "transport", label: "Confirm guest shuttle times" },
  { id: "rings", label: "Collect rings and marriage license" },
]

const GUESTS: { name: string; initials: string; status: string; tone: SoftTone; note: string }[] = [
  { name: "Eleanor & Theo Hart", initials: "EH", status: "Attending", tone: "sage", note: "Garden-view table, no nuts" },
  { name: "Priya Raman", initials: "PR", status: "Attending", tone: "sage", note: "Vegetarian menu" },
  { name: "The Alvarez Family", initials: "AF", status: "Attending", tone: "sage", note: "Two children, high chairs" },
  { name: "Marcus Bell", initials: "MB", status: "Pending", tone: "gold", note: "Plus-one TBC" },
  { name: "Sofia Lindqvist", initials: "SL", status: "Declined", tone: "muted", note: "Sends love from Stockholm" },
]

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export default function EucordiaShell() {
  const [selectedDay, setSelectedDay] = useState(26)
  const [done, setDone] = useState<Record<string, boolean>>({ vows: true, seating: false, playlist: false, transport: true, rings: false })
  const event = EVENTS[selectedDay]
  const eventTone = event?.tone ?? "accent"
  const completed = TASKS.filter((task) => done[task.id]).length
  const attending = GUESTS.filter((guest) => guest.status === "Attending").length

  // June 2027 starts on a Tuesday; one leading blank cell aligns the month to a Monday-first grid.
  const cells: Array<number | null> = [null, ...Array.from({ length: 30 }, (_, index) => index + 1)]

  return (
    <div className="flex h-[620px] min-h-0 bg-background text-foreground" data-shell="eucordia">
      <ResizablePanelGroup orientation="horizontal" className="h-full min-h-0">
        <ShellSection id="calendar">
        <ResizablePanel id="eucordia-calendar" defaultSize="44" minSize="30" className="min-h-0">
          <div className="flex h-full min-h-0 flex-col bg-card">
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <BrandMark label="Eucordia" sub="Wedding Studio" icon="HeartStraight" />
              <div className="flex items-center gap-1">
                <Button type="button" variant="outline" size="icon-sm" aria-label="Previous month" className="text-muted-foreground"><Glyph name="CaretLeft" /></Button>
                <Button type="button" variant="outline" size="icon-sm" aria-label="Next month" className="text-muted-foreground"><Glyph name="CaretRight" /></Button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-auto p-4">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">June 2027</div>
                  <div className="font-heading text-xl font-semibold tracking-tight">Wedding month</div>
                </div>
                <SoftBadge tone="rose"><Glyph name="Heart" weight="fill" className="size-3" /> 26 June</SoftBadge>
              </div>
              <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-muted-foreground">
                {WEEKDAYS.map((day) => <div key={day} className="py-1">{day}</div>)}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {cells.map((day, index) => {
                  if (day == null) return <div key={"blank-" + index} />
                  const dayEvent = EVENTS[day]
                  const active = day === selectedDay
                  return (
                    <Button
                      key={day}
                      type="button"
                      variant="ghost"
                      onClick={() => setSelectedDay(day)}
                      aria-pressed={active}
                      aria-label={"June " + day + (dayEvent ? ", " + dayEvent.label : "")}
                      className={cx(
                        "relative h-auto aspect-square w-full flex-col gap-0 rounded-[var(--ui-radius-panel)] border p-0 text-xs font-medium transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
                          : day === 26
                            ? "border-chart-1/60 bg-chart-1/10 text-chart-1 hover:bg-chart-1/15"
                            : "border-transparent hover:border-border hover:bg-muted",
                      )}
                    >
                      <span>{day}</span>
                      {dayEvent ? (
                        <span className={cx("mt-0.5 size-1.5 rounded-full", active ? "bg-primary-foreground" : softTone[dayEvent.tone].split(" ")[0])} />
                      ) : MARKED.has(day) ? <span className="mt-0.5 size-1.5 rounded-full bg-chart-1" /> : null}
                    </Button>
                  )
                })}
              </div>
              <div className="mt-5 grid gap-2">
                <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">June highlights</div>
                {[4, 10, 12, 18, 24, 26].map((day) => {
                  const item = EVENTS[day]!
                  return (
                    <Button variant="ghost" key={day} type="button" onClick={() => setSelectedDay(day)} className={cx("h-auto w-full justify-start gap-2.5 rounded-[var(--ui-radius-panel)] border px-2.5 py-2 text-left font-normal whitespace-normal transition-colors", selectedDay === day ? "border-primary/40 bg-primary/8" : "border-border bg-card hover:bg-muted")}>
                      <span className={cx("grid size-7 shrink-0 place-items-center rounded-[var(--ui-radius-panel)]", softTone[item.tone])}><Glyph name={item.icon} className="size-3.5" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium">{item.label}</span>
                        <span className="block truncate text-[10px] text-muted-foreground">Jun {day} · {item.time}</span>
                      </span>
                    </Button>
                  )
                })}
              </div>
            </div>
            <div className="border-t border-border px-4 py-2.5 text-[10px] leading-4 text-muted-foreground">
              Drag the divider to resize the calendar and context panes.
            </div>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle className="bg-border" />
        </ShellSection>

        <ResizablePanel id="eucordia-context" defaultSize="56" minSize="36" className="min-h-0">
          <div className="flex h-full min-h-0 flex-col bg-background">
            <ResizablePanelGroup orientation="vertical" className="h-full min-h-0">
              <ShellSection id="details">
              <ResizablePanel id="eucordia-detail" defaultSize="48" minSize="38" className="min-h-0">
                <div className="flex h-full min-h-0 flex-col overflow-auto">
                  <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <SoftBadge tone={eventTone}>{event ? event.label : "Open day"}</SoftBadge>
                        <span className="text-[11px] text-muted-foreground">{event ? "June " + selectedDay + ", 2027" : "June " + selectedDay + ", 2027"}</span>
                      </div>
                      <h2 className="mt-2 font-heading text-2xl leading-tight font-semibold tracking-tight">{event ? event.title : "Open planning day"}</h2>
                      <p className="mt-1.5 max-w-xl text-xs leading-5 text-muted-foreground">{event ? event.summary : "No events scheduled. Use this day for vendor calls, thank-you notes or a well-earned rest."}</p>
                    </div>
                    <span className={cx("grid size-10 shrink-0 place-items-center rounded-full", softTone[eventTone])}>
                      <Glyph name={event ? event.icon : "CalendarBlank"} weight="duotone" className="size-5" />
                    </span>
                  </div>
                  <div className="grid gap-4 p-5 @lg:grid-cols-[minmax(0,1fr)_auto]">
                    <div className="grid grid-cols-2 gap-3 @md:grid-cols-3">
                      <ShellCard className="p-3">
                        <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Time</div>
                        <div className="mt-1 text-sm font-medium">{event ? event.time : "Flexible"}</div>
                      </ShellCard>
                      <ShellCard className="p-3">
                        <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Venue</div>
                        <div className="mt-1 truncate text-sm font-medium">{event ? event.venue : "To be decided"}</div>
                      </ShellCard>
                      <ShellCard className="p-3">
                        <div className="workbench-label text-[10px] tracking-wider text-muted-foreground uppercase">Guests</div>
                        <div className="mt-1 text-sm font-medium">{event ? event.guests : 0}</div>
                      </ShellCard>
                    </div>
                    <div className="flex flex-wrap content-start gap-1.5 @lg:max-w-[230px] @lg:justify-end">
                      {DETAIL_ICONS.map((item) => (
                        <span key={item.label} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground" title={item.label}>
                          <Glyph name={item.icon} weight="duotone" className={cx("size-3.5", selectedDay === 26 ? "text-primary" : "text-chart-2")} />
                          {item.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </ResizablePanel>

              <ResizableHandle withHandle className="bg-border" />
              </ShellSection>

              <ResizablePanel id="eucordia-board" defaultSize="52" minSize="34" className="min-h-0">
                <div className="grid h-full min-h-0 gap-4 overflow-auto bg-[var(--ui-card-section-subtle-bg,var(--card))] p-5 @2xl:grid-cols-2">
                  <ShellSection id="checklist">
                  <ShellCard className="min-w-0 gap-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-sm font-semibold tracking-tight">Checklist</h3>
                      <span className="text-[11px] text-muted-foreground">{completed} of {TASKS.length} done</span>
                    </div>
                    <ProgressLine value={(completed / TASKS.length) * 100} tone="sage" />
                    <div className="grid gap-1.5">
                      {TASKS.map((task) => {
                        const checked = Boolean(done[task.id])
                        return (
                          <label
                            key={task.id}
                            className={cx("flex cursor-pointer items-center gap-2.5 rounded-[var(--ui-radius-panel)] border border-border bg-card px-2.5 py-2 text-left text-xs transition-colors hover:bg-muted", checked && "text-muted-foreground")}
                          >
                            <Checkbox
                              checked={checked}
                              onCheckedChange={(next) => setDone((current) => ({ ...current, [task.id]: Boolean(next) }))}
                            />
                            <span className={cx("min-w-0 flex-1 truncate", checked && "line-through")}>{task.label}</span>
                          </label>
                        )
                      })}
                    </div>
                  </ShellCard>
                  </ShellSection>

                  <ShellSection id="guests">
                  <ShellCard className="min-w-0 gap-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-sm font-semibold tracking-tight">Guest list</h3>
                      <SoftBadge tone="sage"><StatusDot tone="sage" /> {attending} attending</SoftBadge>
                    </div>
                    <div className="grid gap-1.5">
                      {GUESTS.map((guest) => (
                        <ShellCard key={guest.name} className="flex-row items-center gap-2.5 rounded-[var(--ui-radius-panel)] px-2.5 py-2">
                          <Initials initials={guest.initials} tone={guest.tone} />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-medium">{guest.name}</div>
                            <div className="truncate text-[10px] text-muted-foreground">{guest.note}</div>
                          </div>
                          <SoftBadge tone={guest.status === "Attending" ? "sage" : guest.status === "Pending" ? "gold" : "muted"}>{guest.status}</SoftBadge>
                        </ShellCard>
                      ))}
                    </div>
                    <div className="mt-1 flex items-center gap-2 rounded-[var(--ui-radius-panel)] border border-dashed border-border px-2.5 py-2 text-[11px] text-muted-foreground">
                      <Glyph name="UsersThree" className="size-3.5 text-primary" />
                      142 invited · 96 attending · 18 pending
                    </div>
                  </ShellCard>
                  </ShellSection>
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
