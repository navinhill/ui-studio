"use client"

import * as React from "react"
import { ImageCurtain, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import { AlbaCtaBand } from "./chrome.tsx"
import type { AlbaOffice, AlbaPrinciple, AlbaPrivacyClause, AlbaStat } from "./content.ts"

export function AlbaStudioPage() {
  const { content } = useTemplate()
  const stats = slotList<AlbaStat>(content, "studio.stats")
  const beliefs = slotList<AlbaPrinciple>(content, "studio.beliefs")
  const disciplines = slotList<AlbaPrinciple>(content, "studio.disciplines")

  return (
    <div className="flex flex-col">
      <section className="mx-auto w-full max-w-6xl px-5 pt-14 pb-12 sm:px-8 sm:pt-20">
        <Reveal variant="rise" className="max-w-4xl">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">
            (<Slot id="studio.hero.eyebrow" />)
          </p>
          <h1 className="mt-4 font-heading text-4xl font-normal leading-tight tracking-tight text-foreground sm:text-5xl">
            <Slot id="studio.hero.title" />
          </h1>
        </Reveal>

        <ImageCurtain className="mt-10 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <Media id="studio.hero.image" priority className="aspect-[16/9] w-full object-cover" />
        </ImageCurtain>
        <p className="mt-3 font-mono text-[11px] uppercase text-muted-foreground">
          <Slot id="studio.hero.caption" />
        </p>
      </section>

      {/* Mission & Stats */}
      <section className="border-y border-border bg-secondary/35">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.45fr_1fr]">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">
              (<Slot id="studio.mission.eyebrow" />)
            </p>
            <div>
              <h2 className="font-heading text-2xl font-normal leading-snug text-foreground sm:text-3xl">
                <Slot id="studio.mission.title" />
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                <Slot id="studio.mission.body" />
              </p>
            </div>
          </div>

          <Stagger className="mt-14 grid grid-cols-2 gap-6 border-t border-border pt-10 sm:grid-cols-4">
            {stats.map((stat) => (
              <StaggerItem key={stat.label}>
                <p className="font-heading text-4xl font-normal text-foreground sm:text-5xl">{stat.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{stat.label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Beliefs + Craft Image */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">(What we believe)</p>
          <h2 className="mt-3 font-heading text-3xl font-normal text-foreground">Four ideas we return to</h2>
          <div className="mt-8 space-y-6">
            {beliefs.map((belief) => (
              <div key={belief.number} className="border-t border-border pt-4">
                <p className="font-mono text-xs text-highlight">
                  {belief.number} · {belief.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{belief.body}</p>
              </div>
            ))}
          </div>
        </div>

        <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <Media id="studio.craftImage" className="aspect-[4/5] w-full object-cover" />
        </ImageCurtain>
      </section>

      {/* Four Disciplines */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">(Disciplines)</p>
          <h2 className="mt-2 font-heading text-3xl font-normal text-foreground">Four disciplines under one roof</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {disciplines.map((item) => (
              <div key={item.number} className="rounded-[var(--ui-radius-panel)] border border-border bg-background p-6">
                <p className="font-mono text-xs text-highlight">({item.number})</p>
                <h3 className="mt-3 font-heading text-xl font-normal text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AlbaCtaBand />
    </div>
  )
}

export function AlbaContactPage() {
  const { content } = useTemplate()
  const offices = slotList<AlbaOffice>(content, "contact.offices")
  const [submitted, setSubmitted] = React.useState(false)

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal variant="rise" className="max-w-2xl">
        <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">
          (<Slot id="contact.hero.eyebrow" />)
        </p>
        <h1 className="mt-3 font-heading text-4xl font-normal tracking-tight text-foreground sm:text-6xl">
          <Slot id="contact.hero.title" />
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          <Slot id="contact.hero.lead" />
        </p>
      </Reveal>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-7 sm:p-10">
          <p className="font-mono text-[11px] uppercase text-highlight">(Project details)</p>

          {submitted ? (
            <div className="mt-6 rounded-[var(--ui-radius-panel)] border border-highlight/40 bg-secondary/40 p-6 text-sm text-foreground">
              <Slot id="contact.form.confirmed" />
            </div>
          ) : (
            <form
              className="mt-6 space-y-5"
              onSubmit={(event) => {
                event.preventDefault()
                setSubmitted(true)
              }}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-xs uppercase tracking-wider text-muted-foreground">
                  Name
                  <input
                    type="text"
                    required
                    placeholder="Clara Mendes"
                    className="mt-2 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </label>
                <label className="block text-xs uppercase tracking-wider text-muted-foreground">
                  Email
                  <input
                    type="email"
                    required
                    placeholder="clara@example.com"
                    className="mt-2 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </label>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-xs uppercase tracking-wider text-muted-foreground">
                  Site location
                  <input
                    type="text"
                    placeholder="Comporta, Portugal"
                    className="mt-2 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </label>
                <label className="block text-xs uppercase tracking-wider text-muted-foreground">
                  Project type
                  <select className="mt-2 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary">
                    <option>Residential</option>
                    <option>Hospitality</option>
                    <option>Cultural</option>
                    <option>Interiors</option>
                    <option>Restoration</option>
                  </select>
                </label>
              </div>

              <label className="block text-xs uppercase tracking-wider text-muted-foreground">
                Message
                <textarea
                  rows={4}
                  placeholder="Tell us about your site, your brief, and your hoped-for timing..."
                  className="mt-2 w-full rounded-md border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>

              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-primary px-7 py-3 text-xs font-medium tracking-[0.14em] uppercase text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Slot id="contact.form.submit" />
              </button>
            </form>
          )}
        </div>

        <div className="space-y-6">
          <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
            <Media id="contact.image" className="aspect-[16/10] w-full object-cover" />
          </ImageCurtain>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {offices.map((office) => (
              <div key={office.city} className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-heading text-xl font-normal text-foreground">{office.city}</h2>
                  <span className="font-mono text-[11px] text-muted-foreground">{office.hours}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{office.address}</p>
                <p className="text-sm text-muted-foreground">{office.postal}</p>
                <p className="mt-2 font-mono text-xs text-foreground">{office.phone}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function AlbaPrivacyPage() {
  const { content } = useTemplate()
  const clauses = slotList<AlbaPrivacyClause>(content, "privacy.clauses")

  return (
    <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <Reveal variant="rise">
        <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">
          (<Slot id="privacy.eyebrow" />)
        </p>
        <h1 className="mt-3 font-heading text-4xl font-normal tracking-tight text-foreground sm:text-5xl">
          <Slot id="privacy.title" />
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          <Slot id="privacy.lead" />
        </p>
        <p className="mt-3 font-mono text-xs text-muted-foreground">
          <Slot id="privacy.updated" />
        </p>
      </Reveal>

      <div className="mt-12 divide-y divide-border border-y border-border">
        {clauses.map((clause) => (
          <div key={clause.number} className="grid gap-4 py-7 sm:grid-cols-[64px_1fr]">
            <span className="font-mono text-xs text-highlight">{clause.number}</span>
            <div>
              <h2 className="font-heading text-xl font-normal text-foreground">{clause.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{clause.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function AlbaNotFoundPage() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-5 py-24 text-center sm:px-8 sm:py-32">
      <p className="font-mono text-xs tracking-[0.2em] uppercase text-highlight">
        <Slot id="notFound.code" />
      </p>
      <h1 className="mt-3 font-heading text-4xl font-normal tracking-tight text-foreground sm:text-5xl">
        <Slot id="notFound.title" />
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        <Slot id="notFound.body" />
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <TemplateLink
          href="/"
          className="rounded-full bg-primary px-6 py-3 text-xs font-medium tracking-[0.12em] uppercase text-primary-foreground hover:opacity-90"
        >
          <Slot id="notFound.primary" />
        </TemplateLink>
        <TemplateLink
          href="/projects"
          className="rounded-full border border-border bg-card px-6 py-3 text-xs font-medium tracking-[0.12em] uppercase text-foreground hover:bg-secondary"
        >
          <Slot id="notFound.secondary" />
        </TemplateLink>
      </div>
    </section>
  )
}
