"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { MenuDock, PreviewPlayer, type MenuDockItem } from "../../harvested/index.ts"
import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { assetUrl, slotList, slotString } from "../../slots.ts"
import type {
  ListeningRoomPressQuote,
  ListeningRoomRecord,
  ListeningRoomShow,
  ListeningRoomStreamingLink,
} from "./content.ts"

interface HotspotDef {
  id: "turntable" | "lamp" | "warm" | "night" | "rain" | "shuffle"
  label: string
  hint: string
  leftPct: number
  topPct: number
}

const HOTSPOTS: HotspotDef[] = [
  { id: "turntable", label: "Turntable", hint: "Play / pause", leftPct: 47.85, topPct: 69.1 },
  { id: "lamp", label: "Lamp", hint: "Warm light on / off", leftPct: 24.8, topPct: 19.4 },
  { id: "warm", label: "Tube Amp", hint: "Warm tone", leftPct: 58.9, topPct: 34.5 },
  { id: "night", label: "Window", hint: "Day / night", leftPct: 5.2, topPct: 34.7 },
  { id: "rain", label: "Plant", hint: "Rain outside", leftPct: 76.3, topPct: 13.7 },
  { id: "shuffle", label: "Record Bin", hint: "Pull a random record", leftPct: 28.6, topPct: 34.7 },
]

export function ListeningRoomHomePage() {
  const { content, assetBase, onNavigate } = useTemplate()
  const records = slotList<ListeningRoomRecord>(content, "home.records.items")
  const shows = slotList<ListeningRoomShow>(content, "home.shows.items")
  const pressQuotes = slotList<ListeningRoomPressQuote>(content, "home.about.press")
  const streamingLinks = slotList<ListeningRoomStreamingLink>(content, "home.about.streaming")
  const bookingHref = slotString(content, "home.shows.bookingHref", "mailto:hello@alimusa.co")

  const [activeIndex, setActiveIndex] = React.useState(0)
  const [spinning, setSpinning] = React.useState(false)
  const [lampOn, setLampOn] = React.useState(true)
  const [warmOn, setWarmOn] = React.useState(false)
  const [nightMode, setNightMode] = React.useState(false)
  const [rainOn, setRainOn] = React.useState(false)
  const [keptIds, setKeptIds] = React.useState<string[]>(["second-light", "slow-orbit"])
  const [filterMode, setFilterMode] = React.useState<"all" | "kept">("all")
  const [activeDockId, setActiveDockId] = React.useState("room")
  const [roomStatus, setRoomStatus] = React.useState<string>("Tap any + hotspot in the room.")

  const activeRecord = records[activeIndex] ?? records[0]

  const toggleKeep = (id: string) => {
    setKeptIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const handleShuffle = () => {
    if (records.length <= 1) return
    let next = activeIndex
    while (next === activeIndex) {
      next = Math.floor(Math.random() * records.length)
    }
    setActiveIndex(next)
    setSpinning(true)
    setRoomStatus(`Pulled "${records[next]?.title}" from the shelf.`)
  }

  const handleHotspot = (id: HotspotDef["id"]) => {
    if (id === "turntable") {
      setSpinning((prev) => {
        const next = !prev
        setRoomStatus(next ? `Spinning ${activeRecord?.title ?? "record"}` : "Turntable paused")
        return next
      })
    } else if (id === "lamp") {
      setLampOn((prev) => {
        const next = !prev
        setRoomStatus(next ? "Lamp switched on" : "Lamp switched off")
        return next
      })
    } else if (id === "warm") {
      setWarmOn((prev) => {
        const next = !prev
        setRoomStatus(next ? "Tube amp warm tone enabled" : "Tube amp neutral")
        return next
      })
    } else if (id === "night") {
      setNightMode((prev) => {
        const next = !prev
        setRoomStatus(next ? "Night window drawn" : "Daylight window")
        return next
      })
    } else if (id === "rain") {
      setRainOn((prev) => {
        const next = !prev
        setRoomStatus(next ? "Rain outside the window" : "Clear skies")
        return next
      })
    } else if (id === "shuffle") {
      handleShuffle()
    }
  }

  const isHotspotActive = (id: HotspotDef["id"]): boolean => {
    if (id === "turntable") return spinning
    if (id === "lamp") return lampOn
    if (id === "warm") return warmOn
    if (id === "night") return nightMode
    if (id === "rain") return rainOn
    return false
  }

  const dockItems: MenuDockItem[] = React.useMemo(
    () => [
      { id: "room", label: "Room", href: "#room" },
      { id: "records", label: `Records (${records.length})`, href: "#records" },
      { id: "shows", label: "Tour", href: "#shows" },
      { id: "about", label: "About", href: "#about" },
      { id: "guide", label: "Guide", href: "/guide" },
    ],
    [records.length],
  )

  const handleDockSelect = (id: string, item: MenuDockItem) => {
    setActiveDockId(id)
    if (item.href === "/guide") {
      onNavigate?.("/guide")
      return
    }
    if (item.href?.startsWith("#")) {
      document.getElementById(item.href.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const displayedRecords = React.useMemo(
    () => (filterMode === "kept" ? records.filter((rec) => keptIds.includes(rec.id)) : records),
    [filterMode, records, keptIds],
  )

  return (
    <div className="pb-20">
      {/* Interactive 16:9 Hi-Fi Room Stage */}
      <section id="room" className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 sm:pt-10">
        <Reveal variant="fade" trigger="mount" className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-muted-foreground">
              <Slot id="common.tagline" />
            </p>
            <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              <Slot id="common.eyebrow" />
            </h1>
          </div>
          <p className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
            {roomStatus}
          </p>
        </Reveal>

        <Reveal
          variant="scale"
          trigger="mount"
          className="relative aspect-[16/9] w-full overflow-hidden rounded-[var(--ui-radius-container,1.5rem)] border border-border bg-card shadow-xl"
        >
          <Media id="home.room.image" priority className="h-full w-full object-cover" />

          {/* Atmospheric overlays using semantic OKLCH tokens */}
          {nightMode ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-foreground/45 transition-opacity duration-500"
            />
          ) : null}

          {lampOn ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[12%] top-[4%] h-[44%] w-[28%] rounded-full bg-highlight/20 blur-3xl transition-opacity duration-500"
            />
          ) : null}

          {warmOn ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[38%] top-[28%] h-[18%] w-[28%] rounded-full bg-highlight/30 blur-2xl transition-opacity duration-500"
            />
          ) : null}

          {rainOn ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-[16%] border-r border-border/20 bg-primary/15 backdrop-blur-[1px]"
            />
          ) : null}

          {/* Now Showing vinyl sleeve inset positioned over the shelf frame */}
          {activeRecord ? (
            <button
              type="button"
              onClick={() => handleHotspot("turntable")}
              aria-label={`Now showing: ${activeRecord.title} by ${activeRecord.artist}. Toggle turntable`}
              className="group absolute left-[46.4%] top-[18.6%] h-[12.3%] w-[7.2%] overflow-hidden rounded-sm border border-background/60 bg-card shadow-lg transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Media media={activeRecord.cover} className="h-full w-full object-cover" />
              {spinning ? (
                <span className="absolute right-1 top-1 size-2 rounded-full bg-highlight shadow" />
              ) : null}
            </button>
          ) : null}

          {/* Interactive Room Hotspots */}
          {HOTSPOTS.map((spot) => {
            const active = isHotspotActive(spot.id)
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => handleHotspot(spot.id)}
                aria-label={`${spot.label}: ${spot.hint}`}
                aria-pressed={spot.id === "shuffle" ? undefined : active}
                title={`${spot.label} — ${spot.hint}`}
                style={{ left: `${spot.leftPct}%`, top: `${spot.topPct}%` }}
                className={
                  "group absolute -translate-x-1/2 -translate-y-1/2 flex size-7 items-center justify-center rounded-full border shadow-md transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring " +
                  (active
                    ? "border-highlight bg-highlight text-highlight-foreground"
                    : "border-border bg-card/95 text-foreground hover:bg-primary hover:text-primary-foreground")
                }
              >
                <span className="text-xs font-bold leading-none" aria-hidden="true">
                  {active && spot.id !== "shuffle" ? "●" : "+"}
                </span>
                <span className="pointer-events-none absolute left-9 top-1/2 z-20 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-border bg-card/95 px-2.5 py-1.5 text-left text-[11px] text-foreground shadow-lg backdrop-blur-md group-hover:block group-focus-visible:block">
                  <strong className="block font-semibold">{spot.label}</strong>
                  <span className="text-muted-foreground">{spot.hint}</span>
                </span>
              </button>
            )
          })}

          {/* Subtle room status pills */}
          <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
            {spinning ? (
              <span className="rounded-full bg-highlight px-2.5 py-1 text-[11px] font-semibold text-highlight-foreground shadow">
                Spinning
              </span>
            ) : null}
            {warmOn ? (
              <span className="rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground backdrop-blur-md">
                Tube Warm
              </span>
            ) : null}
            {nightMode ? (
              <span className="rounded-full bg-foreground/90 px-2.5 py-1 text-[11px] font-medium text-background">
                Night
              </span>
            ) : null}
            {rainOn ? (
              <span className="rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground backdrop-blur-md">
                Rain
              </span>
            ) : null}
          </div>
        </Reveal>

        {/* Harvested PreviewPlayer + MenuDock bar */}
        <div className="mt-5 grid items-center gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {activeRecord ? (
              <PreviewPlayer
                track={{
                  id: activeRecord.id,
                  title: `${activeRecord.title} — ${activeRecord.track}`,
                  artist: `${activeRecord.artist} · ${activeRecord.year}`,
                  durationLabel: activeRecord.durationLabel,
                  durationSec: activeRecord.durationSec,
                  coverSrc: assetUrl(assetBase, activeRecord.cover.src),
                }}
              />
            ) : null}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-5 lg:justify-end">
            <MenuDock items={dockItems} activeId={activeDockId} onSelect={handleDockSelect} ariaLabel="Room dock" />
          </div>
        </div>
      </section>

      {/* 12 Records Shelf with Keep/Favorite Filter */}
      <section id="records" className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <Reveal variant="up" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] uppercase text-muted-foreground">
              <Slot id="home.records.eyebrow" />
            </p>
            <h2 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              <Slot id="home.records.heading" />
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              <Slot id="home.records.subtitle" />
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              aria-pressed={filterMode === "all"}
              className={
                "h-9 rounded-full px-4 text-xs font-semibold transition-colors " +
                (filterMode === "all"
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-foreground hover:bg-secondary")
              }
            >
              All ({records.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("kept")}
              aria-pressed={filterMode === "kept"}
              className={
                "h-9 rounded-full px-4 text-xs font-semibold transition-colors " +
                (filterMode === "kept"
                  ? "bg-highlight text-highlight-foreground"
                  : "border border-border bg-card text-foreground hover:bg-secondary")
              }
            >
              Kept ({keptIds.length})
            </button>
            <button
              type="button"
              onClick={handleShuffle}
              className="h-9 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              Shuffle
            </button>
          </div>
        </Reveal>

        {displayedRecords.length === 0 ? (
          <div className="mt-8 rounded-[var(--ui-radius-component,1rem)] border border-border bg-card p-10 text-center">
            <p className="text-sm text-muted-foreground">No kept records yet. Tap Keep on any record to store it in the cabinet.</p>
          </div>
        ) : (
          <Stagger key={filterMode} className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {displayedRecords.map((rec) => {
              const recIndex = records.findIndex((r) => r.id === rec.id)
              const isSelected = activeRecord?.id === rec.id
              const isKept = keptIds.includes(rec.id)
              return (
                <StaggerItem key={rec.id}>
                  <article
                    className={
                      "group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-component,1rem)] border bg-card transition-all duration-300 hover:-translate-y-0.5 " +
                      (isSelected ? "border-highlight ring-1 ring-highlight" : "border-border")
                    }
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIndex(recIndex)
                        setSpinning(true)
                        setRoomStatus(`Now playing: ${rec.title} by ${rec.artist}`)
                      }}
                      className="relative block overflow-hidden text-left"
                    >
                      <Media
                        media={rec.cover}
                        className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {isSelected ? (
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-highlight px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-highlight-foreground">
                          On Turntable
                        </span>
                      ) : null}
                    </button>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="truncate font-heading text-sm font-semibold text-foreground">
                            {rec.title}
                          </h3>
                          <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{rec.year}</span>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">{rec.artist}</p>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {rec.about}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                        <span className="truncate font-mono text-[11px] text-muted-foreground">{rec.track}</span>
                        <button
                          type="button"
                          onClick={() => toggleKeep(rec.id)}
                          aria-pressed={isKept}
                          className={
                            "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors " +
                            (isKept
                              ? "bg-highlight text-highlight-foreground"
                              : "border border-border bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground")
                          }
                        >
                          {isKept ? "Kept" : "Keep"}
                        </button>
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              )
            })}
          </Stagger>
        )}
      </section>

      {/* Tour Shows */}
      <section id="shows" className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <Reveal variant="up" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] uppercase text-muted-foreground">
              <Slot id="home.shows.eyebrow" />
            </p>
            <h2 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              <Slot id="home.shows.heading" />
            </h2>
          </div>
          <TemplateLink
            href={bookingHref}
            className="text-xs font-semibold text-foreground underline underline-offset-4 hover:text-highlight"
          >
            <Slot id="home.shows.bookingLabel" />
          </TemplateLink>
        </Reveal>

        <div className="mt-8 divide-y divide-border overflow-hidden rounded-[var(--ui-radius-component,1rem)] border border-border bg-card">
          {shows.map((show) => (
            <div
              key={show.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="w-28 shrink-0 font-mono text-xs font-medium text-muted-foreground">
                  {show.dateLabel}
                </span>
                <div>
                  <p className="font-heading text-base font-semibold text-foreground">
                    {show.city}, {show.country}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {show.venue}
                    {show.note ? ` · ${show.note}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {show.status === "Few left" ? (
                  <span className="rounded-full bg-highlight px-3 py-1 text-[11px] font-semibold text-highlight-foreground">
                    Few left
                  </span>
                ) : null}

                {show.status === "Sold out" ? (
                  <span className="px-3 py-1.5 text-xs font-semibold text-muted-foreground line-through">
                    Sold out
                  </span>
                ) : (
                  <TemplateLink
                    href={show.ticketHref}
                    className="inline-flex h-9 items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Get tickets
                  </TemplateLink>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mara Solen Bio & Press */}
      <section id="about" className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal variant="up" className="space-y-4 lg:col-span-6">
            <p className="font-mono text-xs tracking-[0.16em] uppercase text-muted-foreground">
              <Slot id="home.about.eyebrow" />
            </p>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              <Slot id="home.about.heading" />
            </h2>
            <p className="text-sm font-medium text-highlight">
              <Slot id="home.about.subtitle" />
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              <Slot id="home.about.bio1" />
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              <Slot id="home.about.bio2" />
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {streamingLinks.map((link) => (
                <TemplateLink
                  key={link.label}
                  href={link.href}
                  className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {link.label}
                </TemplateLink>
              ))}
            </div>
          </Reveal>

          <Reveal variant="up" delay={0.08} className="space-y-4 lg:col-span-6">
            <p className="font-mono text-xs tracking-[0.16em] uppercase text-muted-foreground">
              <Slot id="home.about.pressHeading" />
            </p>
            <div className="space-y-4">
              {pressQuotes.map((item) => (
                <blockquote
                  key={item.id}
                  className="rounded-[var(--ui-radius-component,1rem)] border border-border bg-card p-6"
                >
                  <p className="font-heading text-lg font-medium leading-snug text-foreground">
                    “{item.quote}”
                  </p>
                  <footer className="mt-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    — {item.outlet}
                  </footer>
                </blockquote>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
