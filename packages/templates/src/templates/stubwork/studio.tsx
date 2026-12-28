"use client"

import * as React from "react"
import { HoverLift, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, useTemplate } from "../../react.tsx"
import { slotList, slotString } from "../../slots.ts"
import type { StubworkStep, StubworkTeamMember } from "./content.ts"

export function StubworkStudioPage() {
  const { content } = useTemplate()
  const process = slotList<StubworkStep>(content, "studio.process.items")
  const team = slotList<StubworkTeamMember>(content, "studio.team.items")
  const emailAddress = slotString(content, "brand.email", "hello@nodd.studio")

  const [sent, setSent] = React.useState(false)
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [brief, setBrief] = React.useState("")

  return (
    <div>
      {/* Studio Intro */}
      <section className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 sm:py-20">
        <Reveal variant="rise" trigger="mount">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Rotterdam · Since 2014</p>
          <h1 className="mt-2 font-heading text-6xl font-medium leading-[0.94] tracking-tight text-foreground sm:text-8xl">
            <Slot id="studio.header.title" />
          </h1>
          <div className="mt-8 grid gap-8 md:grid-cols-12">
            <p className="font-heading text-2xl font-normal leading-snug text-foreground sm:text-3xl md:col-span-7">
              <Slot id="studio.header.lead" />
            </p>
            <p className="text-base leading-relaxed text-muted-foreground md:col-span-5">
              <Slot id="studio.header.body" />
            </p>
          </div>
        </Reveal>

        <div className="mt-12 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <Media id="studio.hero.image" priority className="aspect-[16/9] w-full object-cover" />
        </div>
      </section>

      {/* How we work */}
      <section className="border-t border-border bg-secondary/45">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
          <div className="max-w-2xl">
            <h2 className="font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
              <Slot id="studio.process.heading" />
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              <Slot id="studio.process.subtitle" />
            </p>
          </div>

          <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((item) => (
              <StaggerItem
                key={item.step}
                className="rounded-[var(--ui-radius-card)] border border-border bg-card p-6 text-card-foreground"
              >
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">{item.step}</p>
                <h3 className="mt-3 font-heading text-2xl font-medium tracking-tight text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Team */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
          <h2 className="font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
            <Slot id="studio.team.heading" />
          </h2>

          <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <StaggerItem key={member.name}>
                <HoverLift y={-4}>
                  <div className="overflow-hidden rounded-[var(--ui-radius-card)] border border-border bg-card">
                    <Media media={member.photo} className="aspect-[4/5] w-full object-cover" />
                    <div className="p-5">
                      <h3 className="font-heading text-2xl font-medium tracking-tight text-foreground">{member.name}</h3>
                      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{member.role}</p>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{member.bio}</p>
                    </div>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Contact */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-[1360px] gap-12 px-5 py-16 sm:px-8 md:grid-cols-12 md:py-24">
          <div className="md:col-span-5">
            <h2 className="font-heading text-4xl font-medium tracking-tight text-foreground">
              <Slot id="studio.contact.heading" />
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              <Slot id="studio.contact.subtitle" />
            </p>
            <div className="mt-8 space-y-2 text-sm text-foreground">
              <p className="font-medium">Nodd Studio</p>
              <p className="text-muted-foreground"><Slot id="brand.address" /></p>
              <p className="text-muted-foreground"><Slot id="brand.phone" /></p>
              <p>
                <a href={`mailto:${emailAddress}`} className="underline underline-offset-4">
                  {emailAddress}
                </a>
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1 font-mono text-xs text-secondary-foreground">
              <span className="inline-block size-2 rounded-full bg-highlight" aria-hidden="true" />
              <Slot id="home.hero.booking" />
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="rounded-[var(--ui-radius-panel)] border border-border bg-background p-6 sm:p-8">
              {sent ? (
                <div className="space-y-3">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Ticket Opened</p>
                  <p className="font-heading text-2xl font-medium text-foreground">
                    Thanks, {name}. We’ll write back to {email} within two working days.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false)
                      setName("")
                      setEmail("")
                      setBrief("")
                    }}
                    className="rounded-full border border-border bg-secondary px-4 py-2 text-xs font-medium text-secondary-foreground"
                  >
                    Write another note
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (name.trim() && email.trim()) setSent(true)
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label htmlFor="nodd-name" className="block font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      Your name
                    </label>
                    <input
                      id="nodd-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Femke Brand"
                      className="mt-1.5 w-full rounded-sm border border-border bg-card px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label htmlFor="nodd-email" className="block font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      Email
                    </label>
                    <input
                      id="nodd-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.nl"
                      className="mt-1.5 w-full rounded-sm border border-border bg-card px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label htmlFor="nodd-brief" className="block font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      What do you make?
                    </label>
                    <textarea
                      id="nodd-brief"
                      rows={4}
                      required
                      value={brief}
                      onChange={(e) => setBrief(e.target.value)}
                      placeholder="Tell us about the product, timeline, and what you need..."
                      className="mt-1.5 w-full rounded-sm border border-border bg-card px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-highlight hover:text-highlight-foreground"
                  >
                    Write to the studio
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
