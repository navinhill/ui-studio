"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { DentaoContactChannel, DentaoService } from "./content.ts"

export function DentaoContactPage() {
  const { content } = useTemplate()
  const channels = slotList<DentaoContactChannel>(content, "contact.channels")
  const services = slotList<DentaoService>(content, "services.items")
  const [submitted, setSubmitted] = React.useState(false)

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal variant="rise" className="max-w-2xl">
        <p className="font-mono text-xs tracking-[0.18em] uppercase text-primary">
          <Slot id="contact.hero.eyebrow" />
        </p>
        <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          <Slot id="contact.hero.title" />
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          <Slot id="contact.hero.lead" />
        </p>
      </Reveal>

      <div className="mt-12 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {channels.map((channel) => (
            <div key={channel.label} className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6">
              <p className="font-mono text-[11px] uppercase text-primary">{channel.label}</p>
              {channel.href ? (
                <TemplateLink
                  href={channel.href}
                  className="mt-2 block font-heading text-lg font-medium text-foreground hover:text-primary"
                >
                  {channel.value}
                </TemplateLink>
              ) : (
                <p className="mt-2 font-heading text-lg font-medium text-foreground">{channel.value}</p>
              )}
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{channel.note}</p>
            </div>
          ))}
        </div>

        <div className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-7 sm:p-10">
          <h2 className="font-heading text-2xl font-medium text-foreground">
            <Slot id="contact.form.title" />
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            <Slot id="contact.form.subtitle" />
          </p>

          {submitted ? (
            <div className="mt-8 rounded-[var(--ui-radius-panel)] border border-primary/40 bg-secondary/50 p-6 text-sm text-foreground">
              <Slot id="contact.form.confirmed" />
            </div>
          ) : (
            <form
              className="mt-7 space-y-5"
              onSubmit={(event) => {
                event.preventDefault()
                setSubmitted(true)
              }}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Your Name
                  <input
                    type="text"
                    required
                    placeholder="Alex Morgan"
                    className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </label>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Phone Number
                  <input
                    type="tel"
                    placeholder="509-555-0192"
                    className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </label>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Email Address
                  <input
                    type="email"
                    required
                    placeholder="alex@example.com"
                    className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  />
                </label>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Select Service
                  <select
                    defaultValue={services[0]?.slug ?? ""}
                    className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                  >
                    {services.map((service) => (
                      <option key={service.slug} value={service.slug}>
                        {service.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Message
                <textarea
                  rows={4}
                  placeholder="Tell us about your preferred days or any questions for your visit..."
                  className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>

              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Slot id="contact.form.submit" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export function DentaoNotFoundPage() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-5 py-24 text-center sm:px-8 sm:py-32">
      <p className="font-mono text-sm tracking-[0.2em] uppercase text-primary">
        <Slot id="notFound.code" />
      </p>
      <h1 className="mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
        <Slot id="notFound.title" />
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        <Slot id="notFound.body" />
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <TemplateLink
          href="/"
          className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          <Slot id="notFound.primary" />
        </TemplateLink>
        <TemplateLink
          href="/services"
          className="rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-foreground hover:bg-secondary"
        >
          <Slot id="notFound.secondary" />
        </TemplateLink>
      </div>
    </section>
  )
}
