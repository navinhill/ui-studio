"use client"

import * as React from "react"
import {
  Handwriting,
  HoverLift,
  ImageCurtain,
  Reveal,
  Stagger,
  StaggerItem,
} from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotString } from "../../slots.ts"
import type { MediaRef } from "../../schema.ts"
import type {
  WeddingFaqItem,
  WeddingHotelItem,
  WeddingScheduleItem,
  WeddingSwatch,
} from "./content.ts"

function useCountdown(targetIso: string) {
  const [parts, setParts] = React.useState({ days: 263, hours: 12, minutes: 36, seconds: 0 })
  React.useEffect(() => {
    const target = Date.parse(targetIso)
    if (Number.isNaN(target)) return
    const update = () => {
      const diff = Math.max(0, target - Date.now())
      const days = Math.floor(diff / 86_400_000)
      const hours = Math.floor((diff % 86_400_000) / 3_600_000)
      const minutes = Math.floor((diff % 3_600_000) / 60_000)
      const seconds = Math.floor((diff % 60_000) / 1000)
      setParts({ days, hours, minutes, seconds })
    }
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [targetIso])
  return parts
}

export function WeddingHomePage() {
  const { content } = useTemplate()
  const targetIso = slotString(content, "home.countdown.targetIso", "2027-09-18T16:00:00+02:00")
  const countdown = useCountdown(targetIso)
  const paragraphs = slotList<string>(content, "home.story.paragraphs")
  const gallery = slotList<MediaRef>(content, "home.story.gallery")
  const schedule = slotList<WeddingScheduleItem>(content, "home.schedule.items")
  const addressLines = slotList<string>(content, "home.travel.addressLines")
  const hotels = slotList<WeddingHotelItem>(content, "home.travel.hotels")
  const shuttleLines = slotList<string>(content, "home.travel.shuttleLines")
  const swatches = slotList<WeddingSwatch>(content, "home.dress.swatches")
  const faqs = slotList<WeddingFaqItem>(content, "home.faq.items")

  const [openFaq, setOpenFaq] = React.useState<number | null>(0)
  const [attending, setAttending] = React.useState<"yes" | "no">("yes")
  const [submitted, setSubmitted] = React.useState(false)

  return (
    <div className="flex flex-col">
      {/* 01 · Hero */}
      <section className="relative overflow-hidden border-b border-border bg-secondary/40">
        <Media id="home.hero.sky" priority decorative className="absolute inset-0 size-full object-cover opacity-85" />
        <div className="relative mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-between px-5 pt-8 pb-0 sm:px-8">
          <div className="flex items-start justify-between text-[11px] font-medium tracking-[0.2em] uppercase text-foreground/90">
            <div>
              <p><Slot id="home.hero.dateDay" /></p>
              <p><Slot id="home.hero.dateFull" /></p>
            </div>
            <div className="text-right">
              <p><Slot id="home.hero.placeTop" /></p>
              <p><Slot id="home.hero.placeBottom" /></p>
            </div>
          </div>

          <Reveal variant="rise" className="my-6 text-center">
            <h1 className="font-heading text-6xl font-normal tracking-tight text-background drop-shadow-sm sm:text-8xl lg:text-[9.5rem] lg:leading-[0.9]">
              <Slot id="home.hero.firstName" />{" "}
              <span className="italic font-light"><Slot id="home.hero.ampersand" /></span>{" "}
              <Slot id="home.hero.secondName" />
            </h1>
          </Reveal>

          <div className="relative mx-auto w-full max-w-xl">
            <Media
              id="home.hero.couple"
              priority
              className="mx-auto max-h-[540px] w-full object-contain object-bottom"
            />
          </div>
        </div>
      </section>

      {/* 02 · Layered Invitation Announcement */}
      <section className="mx-auto w-full max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
        <Reveal variant="up">
          <div className="grid items-center gap-8 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 shadow-sm sm:p-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="flex flex-col items-center text-center">
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-muted-foreground">
                <Slot id="home.announcement.stampTop" /> · <Slot id="home.announcement.stampMid" /> · <Slot id="home.announcement.stampBottom" />
              </p>
              <div className="my-5 flex items-center gap-3 font-heading text-5xl font-light text-primary sm:text-6xl">
                <Slot id="home.announcement.monogramLeft" />
                <span className="text-3xl italic text-highlight">&amp;</span>
                <Slot id="home.announcement.monogramRight" />
              </div>
              <Handwriting
                d="M12 24 C45 6, 85 42, 128 20 C156 8, 182 32, 208 18"
                viewBox="0 0 220 44"
                className="mb-5 h-7 w-44 text-primary/70"
              />
              <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
                <Slot id="home.announcement.eyebrow" />
              </p>
              <h2 className="mt-3 font-heading text-4xl font-normal tracking-tight text-foreground sm:text-5xl">
                <Slot id="common.coupleNames" />
              </h2>
              <p className="mt-3 text-xs tracking-[0.18em] uppercase text-muted-foreground">
                <Slot id="home.announcement.dateLine" />
              </p>
            </div>
            <div className="grid gap-4">
              <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                <Media id="home.announcement.lakePhoto" className="aspect-[4/5] w-full object-cover" />
              </ImageCurtain>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 03 · Countdown */}
      <section className="border-y border-border bg-secondary/45 py-14">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
            <Slot id="home.countdown.eyebrow" />
          </p>
          <div className="mt-6 grid grid-cols-4 gap-3 sm:gap-6">
            {[
              { label: "DAYS", value: countdown.days },
              { label: "HOURS", value: countdown.hours },
              { label: "MINUTES", value: countdown.minutes },
              { label: "SECONDS", value: countdown.seconds },
            ].map((unit) => (
              <div key={unit.label} className="rounded-[var(--ui-radius-control)] border border-border bg-card px-3 py-5">
                <p className="font-heading text-3xl font-normal tabular-nums text-foreground sm:text-5xl">
                  {String(unit.value).padStart(2, "0")}
                </p>
                <p className="mt-2 font-mono text-[10px] tracking-[0.2em] text-muted-foreground">{unit.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04 · Our Story */}
      <section id="story" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <Reveal variant="up" className="space-y-6">
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
              <Slot id="home.story.eyebrow" />
            </p>
            <h2 className="font-heading text-4xl font-normal leading-[1.05] tracking-tight sm:text-6xl">
              <Slot id="home.story.heading" />
            </h2>
            <blockquote className="border-l-2 border-primary pl-5 font-heading text-2xl italic text-foreground/90 sm:text-3xl">
              <Slot id="home.story.quote" />
            </blockquote>
            <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="pt-2">
              <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                <Media id="home.story.ringPhoto" className="aspect-[16/10] w-full object-cover" />
              </ImageCurtain>
            </div>
          </Reveal>

          <div className="space-y-5">
            <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
              <Media id="home.story.cafePhoto" className="aspect-[4/5] w-full object-cover" />
            </ImageCurtain>
            <div className="grid grid-cols-3 gap-3">
              {gallery.map((photo, idx) => (
                <HoverLift key={idx}>
                  <div className="overflow-hidden rounded-[var(--ui-radius-control)] border border-border">
                    <Media media={photo} className="aspect-[3/4] w-full object-cover" />
                  </div>
                </HoverLift>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05 · Order of the Day */}
      <section id="schedule" className="border-y border-border bg-secondary/35 py-20 sm:py-28">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <Reveal variant="up" className="mb-12 text-center">
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
              <Slot id="home.schedule.eyebrow" />
            </p>
            <h2 className="mt-3 font-heading text-4xl font-normal tracking-tight sm:text-6xl">
              <Slot id="home.schedule.heading" />
            </h2>
          </Reveal>

          <Stagger className="divide-y divide-border rounded-[var(--ui-radius-panel)] border border-border bg-card">
            {schedule.map((item) => (
              <StaggerItem
                key={`${item.time}-${item.title}`}
                className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8"
              >
                <div className="flex items-center gap-5">
                  <span className="w-20 shrink-0 font-mono text-xs tracking-wider text-primary">{item.time}</span>
                  <div>
                    <h3 className="font-heading text-xl font-medium text-foreground sm:text-2xl">{item.title}</h3>
                    {item.location ? (
                      <p className="mt-0.5 text-[11px] tracking-[0.16em] uppercase text-muted-foreground">
                        {item.location}
                      </p>
                    ) : null}
                  </div>
                </div>
                <Media
                  media={item.illustration}
                  className="size-14 shrink-0 rounded-sm object-contain sm:size-16"
                />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 06 · Venue & Travel */}
      <section id="travel" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal variant="up" className="space-y-8">
            <div>
              <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
                <Slot id="home.travel.eyebrow" />
              </p>
              <h2 className="mt-3 font-heading text-5xl font-normal tracking-tight sm:text-6xl">
                <Slot id="home.travel.heading" />
              </h2>
              <p className="mt-2 font-mono text-xs tracking-wider text-primary">
                <Slot id="home.travel.date" />
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-[var(--ui-radius-control)] border border-border bg-card p-5">
                <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-muted-foreground">
                  <Slot id="home.travel.addressLabel" />
                </h3>
                <div className="mt-2 space-y-1 text-sm text-foreground">
                  {addressLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <TemplateLink
                  href={slotString(content, "home.travel.mapsHref", "https://maps.google.com")}
                  className="mt-3 inline-block text-xs font-medium text-primary underline underline-offset-4"
                >
                  <Slot id="home.travel.mapsLabel" />
                </TemplateLink>
              </div>

              <div className="rounded-[var(--ui-radius-control)] border border-border bg-card p-5">
                <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-muted-foreground">
                  <Slot id="home.travel.stayLabel" />
                </h3>
                <ul className="mt-2 space-y-3">
                  {hotels.map((hotel) => (
                    <li key={hotel.name}>
                      <TemplateLink href={hotel.href} className="text-sm font-medium text-primary hover:underline">
                        {hotel.name}
                      </TemplateLink>
                      <p className="text-xs text-muted-foreground">{hotel.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-[var(--ui-radius-control)] border border-border bg-secondary/40 p-5">
              <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-muted-foreground">
                <Slot id="home.travel.shuttleLabel" />
              </h3>
              <ul className="mt-2 space-y-1 text-sm text-foreground">
                {shuttleLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">
                <Slot id="home.travel.airportNote" />
              </p>
            </div>
          </Reveal>

          <div className="grid gap-4">
            <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
              <Media id="home.travel.villaPhoto" className="aspect-[16/10] w-full object-cover" />
            </ImageCurtain>
            <div className="grid grid-cols-2 gap-4">
              <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                <Media id="home.travel.shorePhoto" className="aspect-[4/3] w-full object-cover" />
              </ImageCurtain>
              <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                <Media id="home.travel.terracePhoto" className="aspect-[4/3] w-full object-cover" />
              </ImageCurtain>
            </div>
          </div>
        </div>
      </section>

      {/* 07 · Dress Code */}
      <section className="border-y border-border bg-card py-16">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
            <Slot id="home.dress.eyebrow" />
          </p>
          <h2 className="mt-2 font-heading text-4xl font-normal sm:text-5xl">
            <Slot id="home.dress.heading" />
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {swatches.map((swatch) => (
              <div
                key={swatch.name}
                className={`flex h-24 items-end justify-center rounded-[var(--ui-radius-control)] border border-border p-3 font-mono text-[10px] tracking-[0.18em] ${swatch.tokenClass}`}
              >
                {swatch.name}
              </div>
            ))}
          </div>
          <p className="mt-5 text-xs italic text-muted-foreground">
            <Slot id="home.dress.note" />
          </p>
        </div>
      </section>

      {/* 08 · Good to Know FAQ */}
      <section className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
        <Reveal variant="up" className="mb-10 text-center">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
            <Slot id="home.faq.eyebrow" />
          </p>
          <h2 className="mt-2 font-heading text-4xl font-normal sm:text-5xl">
            <Slot id="home.faq.heading" />
          </h2>
        </Reveal>
        <div className="divide-y divide-border rounded-[var(--ui-radius-panel)] border border-border bg-card">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={faq.question} className="px-6 py-4">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left font-heading text-xl font-normal text-foreground"
                >
                  <span>{faq.question}</span>
                  <span className="font-mono text-lg text-muted-foreground" aria-hidden="true">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p> : null}
              </div>
            )
          })}
        </div>
      </section>

      {/* 09 · RSVP Form */}
      <section id="rsvp" className="border-t border-border bg-secondary/45 py-20 sm:py-28">
        <div className="mx-auto max-w-2xl px-5 sm:px-8">
          <Reveal variant="up" className="text-center">
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
              <Slot id="home.rsvp.eyebrow" />
            </p>
            <h2 className="mt-3 font-heading text-5xl font-normal sm:text-6xl">
              <Slot id="home.rsvp.heading" />
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              <Slot id="home.rsvp.body" />
            </p>
          </Reveal>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              setSubmitted(true)
            }}
            className="mt-10 space-y-5 rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 sm:p-10"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-xs tracking-wider uppercase text-muted-foreground">
                Full name
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Clara Rossi"
                  className="h-10 rounded-sm border border-border bg-background px-3 text-sm normal-case tracking-normal text-foreground"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs tracking-wider uppercase text-muted-foreground">
                Email
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="clara@example.com"
                  className="h-10 rounded-sm border border-border bg-background px-3 text-sm normal-case tracking-normal text-foreground"
                />
              </label>
            </div>

            <div className="flex flex-col gap-1.5 text-xs tracking-wider uppercase text-muted-foreground">
              Attendance
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={attending === "yes"}
                  onClick={() => setAttending("yes")}
                  className={`h-10 rounded-sm border text-xs font-medium tracking-normal normal-case ${
                    attending === "yes"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground"
                  }`}
                >
                  Joyfully accepts
                </button>
                <button
                  type="button"
                  aria-pressed={attending === "no"}
                  onClick={() => setAttending("no")}
                  className={`h-10 rounded-sm border text-xs font-medium tracking-normal normal-case ${
                    attending === "no"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground"
                  }`}
                >
                  Regretfully declines
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-xs tracking-wider uppercase text-muted-foreground">
                Main course
                <select
                  name="meal"
                  defaultValue="sea-bass"
                  className="h-10 rounded-sm border border-border bg-background px-3 text-sm normal-case tracking-normal text-foreground"
                >
                  <option value="sea-bass">Ligurian Sea Bass</option>
                  <option value="risotto">Saffron &amp; Truffle Risotto (V)</option>
                  <option value="lamb">Herb-Crusted Lamb</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-xs tracking-wider uppercase text-muted-foreground">
                Song request
                <input
                  type="text"
                  name="song"
                  placeholder="What gets you on the dance floor?"
                  className="h-10 rounded-sm border border-border bg-background px-3 text-sm normal-case tracking-normal text-foreground"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5 text-xs tracking-wider uppercase text-muted-foreground">
              Dietary notes
              <textarea
                name="dietary"
                rows={3}
                placeholder="Allergies or preferences"
                className="rounded-sm border border-border bg-background p-3 text-sm normal-case tracking-normal text-foreground"
              />
            </label>

            <button
              type="submit"
              className="h-11 w-full rounded-sm bg-primary px-5 text-xs font-medium tracking-[0.18em] uppercase text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Slot id="home.rsvp.submitLabel" />
            </button>

            {submitted ? (
              <p role="status" className="text-center text-sm text-primary">
                <Slot id="home.rsvp.confirmText" />
              </p>
            ) : null}
          </form>
        </div>
      </section>
    </div>
  )
}
