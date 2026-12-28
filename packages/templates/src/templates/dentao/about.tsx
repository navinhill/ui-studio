"use client"

import * as React from "react"
import { HoverLift, ImageCurtain, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { SectionVideo } from "../../harvested/index.ts"
import { Media, Slot, useTemplate } from "../../react.tsx"
import { assetUrl, getSlot, isMediaRef, slotList } from "../../slots.ts"
import { DentaoAppointmentBanner } from "./chrome.tsx"
import type { DentaoDoctor, DentaoPillar } from "./content.ts"

export function DentaoAboutPage() {
  const { content, assetBase } = useTemplate()
  const pillars = slotList<DentaoPillar>(content, "about.approach.pillars")
  const doctors = slotList<DentaoDoctor>(content, "about.doctors.items")
  const videoSlot = getSlot(content, "about.video.media")
  const videoRef = isMediaRef(videoSlot) ? videoSlot : undefined
  const videoSrc = videoRef ? assetUrl(assetBase, videoRef.src) : undefined
  const posterSrc = videoRef?.poster ? assetUrl(assetBase, videoRef.poster) : undefined

  return (
    <div className="flex flex-col">
      {/* 01 · Hero */}
      <section className="mx-auto w-full max-w-6xl px-5 pt-14 pb-10 sm:px-8 sm:pt-20">
        <Reveal variant="rise" className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
            <Slot id="about.hero.eyebrow" />
          </p>
          <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
            <Slot id="about.hero.title" />
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            <Slot id="about.hero.lead" />
          </p>
        </Reveal>
      </section>

      {/* 02 · Harvested SectionVideo Clinic Tour */}
      <section className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <Reveal variant="up">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
                <Slot id="about.video.eyebrow" />
              </p>
              <h2 className="mt-1 font-heading text-2xl font-medium text-foreground sm:text-3xl">
                <Slot id="about.video.title" />
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              <Slot id="about.video.caption" />
            </p>
          </div>
          <SectionVideo
            videoSrc={videoSrc}
            posterSrc={posterSrc}
            posterAlt={videoRef?.alt ?? "Dentao clinic tour"}
            aspectClass="aspect-video"
          />
        </Reveal>
      </section>

      {/* 03 · The Dentao Approach */}
      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1fr_1fr]">
          <div>
            <Reveal variant="up">
              <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
                <Slot id="about.approach.eyebrow" />
              </p>
              <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                <Slot id="about.approach.title" />
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                <Slot id="about.approach.lead" />
              </p>
            </Reveal>

            <Stagger className="mt-8 space-y-4">
              {pillars.map((pillar) => (
                <StaggerItem key={pillar.number}>
                  <div className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
                    <p className="font-mono text-xs text-primary">
                      {pillar.number} / {pillar.title.toUpperCase()}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.description}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <ImageCurtain className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
            <Media id="about.approach.image" className="aspect-[4/5] w-full object-cover" />
          </ImageCurtain>
        </div>
      </section>

      {/* 04 · Doctors */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <Reveal variant="up" className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
            <Slot id="about.doctors.eyebrow" />
          </p>
          <h2 className="mt-2 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            <Slot id="about.doctors.title" />
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <Slot id="about.doctors.lead" />
          </p>
        </Reveal>

        <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.map((doctor) => (
            <StaggerItem key={doctor.name}>
              <HoverLift>
                <div className="flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
                  <Media media={doctor.image} className="aspect-[4/5] w-full object-cover" />
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-heading text-lg font-medium text-foreground">{doctor.name}</h3>
                    <p className="mt-1 font-mono text-[11px] text-primary">{doctor.role}</p>
                    <p className="mt-3 flex-1 text-xs leading-relaxed text-muted-foreground">{doctor.bio}</p>
                  </div>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <DentaoAppointmentBanner />
    </div>
  )
}
