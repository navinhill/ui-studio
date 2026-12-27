"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotObject } from "../../slots.ts"
import { HiveSectionIntro, cx } from "./chrome.tsx"
import type {
  HiveAi,
  HiveContactForm,
  HiveOtherWays,
  HiveReplyCard,
  HiveSectionHead,
} from "./content.ts"

/* --------------------------------------------------------------- contact */

export function ContactSection() {
  const { content } = useTemplate()
  const hero = slotObject<HiveSectionHead>(content, "contact.hero")
  const form = slotObject<HiveContactForm>(content, "contact.form")
  const reply = slotObject<HiveReplyCard>(content, "contact.reply")
  const [topic, setTopic] = React.useState<string | null>(null)
  if (!hero || !form || !reply) return null
  const activeTopic = topic ?? form.topics[0]?.value ?? ""
  const fieldClass =
    "mt-3 w-full border border-border bg-card px-5 font-heading text-lg font-medium leading-relaxed text-card-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  const labelClass = "block font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-muted-foreground"

  return (
    <section id="contact-form" className="scroll-mt-[88px] bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-[120px] lg:px-10">
        <HiveSectionIntro head={hero} as="h1" />
        <div className="mt-12 grid gap-8 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:items-start lg:gap-14">
          <Reveal variant="up" className="order-2 lg:order-1">
            <form onSubmit={(event) => event.preventDefault()} className="grid gap-7">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="hive-contact-name" className={labelClass}>
                    {form.nameLabel}
                  </label>
                  <input
                    id="hive-contact-name"
                    name={form.nameName}
                    type="text"
                    autoComplete="name"
                    placeholder={form.namePlaceholder}
                    className={cx(fieldClass, "h-[68px]")}
                  />
                </div>
                <div>
                  <label htmlFor="hive-contact-email" className={labelClass}>
                    {form.emailLabel}
                  </label>
                  <input
                    id="hive-contact-email"
                    name={form.emailName}
                    type="email"
                    autoComplete="email"
                    placeholder={form.emailPlaceholder}
                    className={cx(fieldClass, "h-[68px]")}
                  />
                </div>
              </div>

              <fieldset>
                <legend className={labelClass}>{form.topicLabel}</legend>
                <div className="mt-2 flex flex-wrap gap-x-1 gap-y-1">
                  {form.topics.map((option) => {
                    const id = `hive-topic-${option.value.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`
                    const checked = activeTopic === option.value
                    return (
                      <label key={option.value} htmlFor={id} className="cursor-pointer">
                        <input
                          id={id}
                          type="radio"
                          name="topic"
                          value={option.value}
                          checked={checked}
                          onChange={() => setTopic(option.value)}
                          className="peer sr-only"
                        />
                        <span className="inline-flex h-11 items-center px-3 font-heading text-base font-medium leading-none tracking-[-0.01em] text-foreground underline-offset-4 transition-colors hover:text-primary peer-checked:text-primary peer-checked:underline peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                          {option.label}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="hive-contact-message" className={labelClass}>
                  {form.messageLabel}
                </label>
                <textarea
                  id="hive-contact-message"
                  name={form.messageName}
                  rows={form.messageRows}
                  placeholder={form.messagePlaceholder}
                  className={cx(fieldClass, "min-h-[150px] resize-y py-5")}
                />
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                <button
                  type="submit"
                  className="inline-flex h-[46px] items-center justify-center whitespace-nowrap bg-primary px-6 font-heading text-base font-medium leading-none tracking-[-0.01em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {form.submitLabel}
                </button>
                <p className="font-mono text-[12px] leading-none tracking-[0.02em] text-muted-foreground">{form.note}</p>
              </div>
            </form>
          </Reveal>

          <Reveal variant="up" delay={0.1} className="order-1 bg-primary p-7 text-primary-foreground lg:order-2 lg:sticky lg:top-[112px]">
            <span className="inline-flex items-center bg-background px-2 py-1.5 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary">
              {reply.label}
            </span>
            <p className="mt-4 font-heading text-[clamp(5.5rem,9.2vw,8.25rem)] font-medium leading-[1.1] tracking-[-0.065em]">
              {reply.value}
            </p>
            <p className="whitespace-pre-line font-heading text-[22px] font-medium leading-[1.2] tracking-[-0.03em]">
              {reply.hours}
            </p>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {reply.people.map((person) => (
                  <span key={person.name} className="block size-[76px] bg-background p-1 sm:size-[80px]">
                    <Media media={person.image} decorative className="size-full object-cover" />
                  </span>
                ))}
              </div>
              <p className="whitespace-pre-line pb-1 font-mono text-[12px] uppercase leading-[1.3] tracking-[0.02em]">
                {reply.note}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ other ways */

export function OtherWaysSection() {
  const { content } = useTemplate()
  const data = slotObject<HiveOtherWays>(content, "contact.other")
  const ais = slotList<HiveAi>(content, "common.ais")
  if (!data) return null
  return (
    <section className="bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-24 pb-28 lg:px-10 lg:py-[120px]">
        <HiveSectionIntro head={data.head} />
        <Stagger
          className="mt-12 grid gap-5 md:grid-cols-2 lg:mt-14 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,1.55fr)]"
          stagger={0.08}
        >
          {data.cards.map((card) => (
            <StaggerItem
              key={card.n}
              variant="up"
              className="flex flex-col border border-border bg-card p-6 text-card-foreground sm:p-7"
            >
              <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-muted-foreground">{card.n}</p>
              <p
                aria-hidden
                className="mt-5 font-heading text-[clamp(4.75rem,8vw,8.25rem)] font-medium leading-[1.05] tracking-[-0.06em] text-primary"
              >
                {card.glyph}
              </p>
              <h3 className="mt-8 font-heading text-[clamp(1.75rem,2.6vw,2.25rem)] font-medium leading-tight tracking-[-0.04em]">
                {card.title}
              </h3>
              <p className="mt-3 text-lg font-medium leading-[1.45] text-foreground/75">{card.body}</p>
              <TemplateLink
                href={card.link.href}
                className="mt-auto pt-8 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary underline-offset-4 transition-opacity hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {card.link.label}
              </TemplateLink>
            </StaggerItem>
          ))}

          <StaggerItem variant="up" className="border border-border bg-card p-6 text-card-foreground sm:p-7 md:col-span-2 xl:col-span-1">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-muted-foreground">
              <p>{data.status.label}</p>
              <p>{data.status.updated}</p>
            </div>
            <ul className="mt-5">
              {ais.map((ai) => (
                <li key={ai.id} className="flex items-center gap-3.5 border-t border-border py-3">
                  <Media media={ai.iconCream} decorative className="size-9 shrink-0 sm:size-10" />
                  <h3 className="min-w-0 flex-1 font-heading text-[clamp(1.25rem,2.1vw,1.875rem)] font-medium leading-none tracking-[-0.035em]">
                    {ai.name}
                  </h3>
                  <span className="flex shrink-0 items-center gap-2 font-heading text-[15px] font-medium leading-none text-foreground sm:text-lg">
                    <span
                      aria-hidden
                      className={cx("size-2.5 shrink-0", ai.statusState === "slow" ? "bg-muted-foreground" : "bg-primary")}
                    />
                    {ai.status}
                  </span>
                </li>
              ))}
            </ul>
          </StaggerItem>
        </Stagger>

        <Reveal
          variant="up"
          className="mt-12 flex flex-col gap-4 border-t border-border pt-7 sm:flex-row sm:items-baseline sm:justify-between"
        >
          <p className="font-heading text-[clamp(1.6rem,2.6vw,2.25rem)] font-medium leading-tight tracking-[-0.04em]">
            {data.press.question}
          </p>
          <TemplateLink
            href={data.press.link.href}
            className="break-all font-heading text-[clamp(1.1rem,1.8vw,1.4rem)] font-medium leading-none tracking-[-0.03em] text-primary underline-offset-4 transition-opacity hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {data.press.link.label}
          </TemplateLink>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ page */

export function HiveContactPage() {
  return (
    <>
      <ContactSection />
      <OtherWaysSection />
    </>
  )
}
