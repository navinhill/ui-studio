"use client"

import { HoverLift, ImageCurtain, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { AmberAward, AmberStat, AmberTeamMember } from "./content.ts"

export function AmberAboutPage() {
  const { content } = useTemplate()
  const stats = slotList<AmberStat>(content, "about.stats")
  const awards = slotList<AmberAward>(content, "about.awards.items")
  const clients = slotList<string>(content, "about.clients.items")
  const team = slotList<AmberTeamMember>(content, "about.team.items")

  return (
    <div>
      {/* Lead + Studio Hero */}
      <section className="mx-auto max-w-[1400px] px-6 py-16 sm:px-10 sm:py-24">
        <Reveal variant="rise" trigger="mount">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">About Amber Films</p>
          <h1 className="mt-5 max-w-5xl text-3xl font-normal leading-[1.25] tracking-tight text-foreground sm:text-5xl">
            <Slot id="about.hero.lead" />
          </h1>
        </Reveal>

        <div className="mt-12 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <ImageCurtain direction="up" className="aspect-[16/9] w-full overflow-hidden">
            <Media id="about.hero.image" priority className="size-full object-cover" />
          </ImageCurtain>
        </div>
      </section>

      {/* Our Story + Stats */}
      <section className="border-t border-border">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-20 sm:px-10 md:grid-cols-12 md:py-28">
          <Reveal variant="up" className="md:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
              <Slot id="about.story.eyebrow" />
            </p>
            <h2 className="mt-4 font-heading text-4xl uppercase leading-[0.95] tracking-tight text-foreground sm:text-5xl">
              <Slot id="about.story.heading" />
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">
              <Slot id="about.story.body" />
            </p>

            <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-border pt-8">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-heading text-4xl uppercase tracking-tight text-foreground sm:text-5xl">
                    {stat.value}
                  </dt>
                  <dd className="mt-1 text-xs text-muted-foreground">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <div className="md:col-span-6">
            <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
              <ImageCurtain direction="up" className="aspect-[4/5] w-full overflow-hidden">
                <Media id="about.story.image" className="size-full object-cover" />
              </ImageCurtain>
            </div>
          </div>
        </div>
      </section>

      {/* Awards */}
      <section className="border-t border-border bg-card/50">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-20 sm:px-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-heading text-4xl uppercase tracking-tight text-foreground">
              <Slot id="about.awards.heading" />
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              <Slot id="about.awards.subtitle" />
            </p>
          </div>
          <div className="md:col-span-8">
            <ul className="divide-y divide-border border-y border-border">
              {awards.map((award) => (
                <li key={`${award.honor}-${award.source}`} className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center">
                  <span className="font-medium text-foreground">{award.honor}</span>
                  <span className="text-sm text-muted-foreground">{award.source}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Selected Clients */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1400px] px-6 py-20 sm:px-10">
          <div className="max-w-xl">
            <h2 className="font-heading text-4xl uppercase tracking-tight text-foreground">
              <Slot id="about.clients.heading" />
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              <Slot id="about.clients.subtitle" />
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--ui-radius-card)] border border-border bg-border sm:grid-cols-3 md:grid-cols-4">
            {clients.map((client) => (
              <div
                key={client}
                className="flex h-24 items-center justify-center bg-card px-4 text-center text-sm font-medium tracking-wide text-foreground"
              >
                {client}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-[1400px] px-6 py-20 sm:px-10 sm:py-28">
          <div className="max-w-xl">
            <h2 className="font-heading text-4xl uppercase tracking-tight text-foreground sm:text-5xl">
              <Slot id="about.team.heading" />
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              <Slot id="about.team.subtitle" />
            </p>
          </div>

          <Stagger className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <StaggerItem key={member.name}>
                <HoverLift y={-4}>
                  <div className="overflow-hidden rounded-[var(--ui-radius-card)] border border-border bg-card">
                    <Media media={member.photo} className="aspect-[3/4] w-full object-cover" />
                  </div>
                  <h3 className="mt-4 font-heading text-2xl uppercase tracking-tight text-foreground">{member.name}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{member.role}</p>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </div>
  )
}
