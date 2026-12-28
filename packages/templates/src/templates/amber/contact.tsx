"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotString } from "../../slots.ts"
import type { AmberFaqItem, AmberSocialLink } from "./content.ts"

export function AmberContactPage() {
  const { content } = useTemplate()
  const faqs = slotList<AmberFaqItem>(content, "contact.faq.items")
  const socials = slotList<AmberSocialLink>(content, "brand.socials")
  const emailAddress = slotString(content, "brand.email", "hello@amberfilms.studio")
  const [openIdx, setOpenIdx] = React.useState<number | null>(0)
  const [submitted, setSubmitted] = React.useState(false)
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [message, setMessage] = React.useState("")

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !email.trim()) return
    setSubmitted(true)
  }

  return (
    <div>
      {/* Header & Contact Grid */}
      <section className="mx-auto max-w-[1400px] px-6 py-16 sm:px-10 sm:py-24">
        <Reveal variant="rise" trigger="mount" className="border-b border-border pb-10">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Inquiries</p>
          <h1 className="mt-3 max-w-4xl font-heading text-6xl uppercase leading-[0.88] tracking-tight text-foreground sm:text-8xl">
            <Slot id="contact.header.title" />
          </h1>
        </Reveal>

        <div className="mt-14 grid gap-14 md:grid-cols-12">
          {/* Coordinates */}
          <div className="space-y-8 md:col-span-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Email</p>
              <a
                href={`mailto:${emailAddress}`}
                className="mt-2 inline-block text-lg text-foreground underline underline-offset-4 hover:opacity-75"
              >
                {emailAddress}
              </a>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Phone</p>
              <p className="mt-2 text-lg text-foreground">
                <Slot id="brand.phone" />
              </p>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Location</p>
              <p className="mt-2 max-w-xs text-base text-muted-foreground">
                <Slot id="brand.address" />
              </p>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Follow us</p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                {socials.map((s) => (
                  <TemplateLink key={s.label} href={s.href} className="text-foreground underline underline-offset-4 hover:opacity-75">
                    {s.label}
                  </TemplateLink>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="md:col-span-7">
            <div className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 sm:p-10">
              <h2 className="font-heading text-3xl uppercase tracking-tight text-foreground">
                <Slot id="contact.form.heading" />
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                <Slot id="contact.form.subtitle" />
              </p>

              {submitted ? (
                <div className="mt-8 rounded-[var(--ui-radius-card)] border border-border bg-secondary p-6 text-secondary-foreground">
                  <p className="font-mono text-xs uppercase tracking-[0.16em]">Inquiry Received</p>
                  <p className="mt-2 text-base">
                    Thank you, {name}. Our producer will respond to {email} within two business days.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false)
                      setName("")
                      setEmail("")
                      setMessage("")
                    }}
                    className="mt-4 rounded-sm border border-border px-4 py-2 font-mono text-xs uppercase tracking-wider text-foreground hover:bg-background"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div>
                    <label htmlFor="amber-name" className="block font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      Name *
                    </label>
                    <input
                      id="amber-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label htmlFor="amber-email" className="block font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      Email *
                    </label>
                    <input
                      id="amber-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@studio.com"
                      className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label htmlFor="amber-message" className="block font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      Message *
                    </label>
                    <textarea
                      id="amber-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your film, timeline, and location..."
                      className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-sm bg-primary px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-primary-foreground transition-opacity hover:opacity-90 sm:w-auto"
                  >
                    Send Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="border-t border-border bg-card/50">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-20 sm:px-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-heading text-4xl uppercase tracking-tight text-foreground">
              <Slot id="contact.faq.heading" />
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              <Slot id="contact.faq.subtitle" />
            </p>
          </div>
          <div className="md:col-span-8">
            <div className="divide-y divide-border border-y border-border">
              {faqs.map((faq, idx) => {
                const isOpen = openIdx === idx
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-foreground transition-colors hover:text-muted-foreground"
                    >
                      <span>{faq.question}</span>
                      <span className="font-mono text-sm text-muted-foreground">{isOpen ? "−" : "+"}</span>
                    </button>
                    {isOpen ? (
                      <p className="pb-5 pr-8 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
