"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import type { MediaRef } from "../../schema.ts"
import { slotList, slotMedia, slotObject, slotString } from "../../slots.ts"
import { TemplateLink, useTemplate } from "../../react.tsx"
import {
  FaqSection,
  MorrowButton,
  MorrowCtaBand,
  PageHeader,
  ReviewsSection,
  SECTION_Y,
  SHELL,
  SectionHeading,
  SquareGlyph,
  TeamGrid,
  WidePhoto,
  cx,
} from "./chrome.tsx"
import type {
  MorrowContactForm,
  MorrowContactInfo,
  MorrowLegalDoc,
  MorrowLink,
  MorrowStat,
  MorrowStep,
  MorrowTeamMember,
  MorrowValue,
} from "./content.ts"

/* --------------------------------------------------------------- about page */

export function MorrowAboutPage() {
  const { content } = useTemplate()
  const photo = slotMedia(content, "about.photo")
  const storyTitle = slotString(content, "about.story.title")
  const storyParagraphs = slotList<string>(content, "about.story.paragraphs")
  const stats = slotList<MorrowStat>(content, "about.numbers.stats")
  const values = slotList<MorrowValue>(content, "about.values.items")
  const photos = slotList<MediaRef>(content, "about.photos")
  const team = slotList<MorrowTeamMember>(content, "team.items")
  return (
    <>
      <PageHeader
        title={slotString(content, "about.hero.title")}
        body={slotString(content, "about.hero.body")}
        primary={slotObject<MorrowLink>(content, "about.hero.primary")}
        secondary={slotObject<MorrowLink>(content, "about.hero.secondary")}
      />

      {photo ? (
        <section className="bg-background pb-4 text-foreground">
          <div className={SHELL}>
            <WidePhoto media={photo} aspectClass="aspect-[16/10] sm:aspect-[19/10]" />
          </div>
        </section>
      ) : null}

      {storyTitle && storyParagraphs.length > 0 ? (
        <section className="bg-background py-16 text-foreground lg:py-24">
          <div className={cx(SHELL, "grid gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,490px)] lg:justify-between lg:gap-12")}>
            <Reveal variant="up" as="h2" className="max-w-[340px] font-heading text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.036em]">
              {storyTitle}
            </Reveal>
            <Stagger className="space-y-6" stagger={0.1}>
              {storyParagraphs.map((paragraph) => (
                <StaggerItem key={paragraph} variant="up">
                  <p className="text-[19px] leading-[1.55] tracking-[-0.008em] text-muted-foreground">{paragraph}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      {stats.length > 0 ? (
        <section className="bg-background pb-12 pt-2 text-foreground lg:pb-16">
          <div className={SHELL}>
            <Stagger className="grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
              {stats.map((stat) => (
                <StaggerItem key={stat.label} variant="up">
                  <p className="font-heading text-[clamp(2.75rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.045em]">{stat.value}</p>
                  <p className="mt-5 text-[19px] leading-[1.55] tracking-[-0.008em] text-muted-foreground">{stat.label}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      {values.length > 0 ? (
        <section className={cx("bg-secondary text-secondary-foreground", SECTION_Y)}>
          <div className={SHELL}>
            <SectionHeading title={slotString(content, "about.values.title")} subtitle={slotString(content, "about.values.subtitle")} />
            <Stagger className="mt-12 grid gap-x-10 sm:grid-cols-2" stagger={0.07}>
              {values.map((value) => (
                <StaggerItem key={value.title} variant="up" className="border-t border-border py-6 lg:py-7">
                  <h3 className="text-[24px] font-medium leading-[1.25] tracking-[-0.022em]">{value.title}</h3>
                  <p className="mt-3 max-w-[530px] text-base leading-[1.6] text-muted-foreground">{value.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      {team.length > 0 ? (
        <section className={cx("bg-background text-foreground", SECTION_Y)}>
          <div className={SHELL}>
            <SectionHeading
              title={slotString(content, "about.team.title")}
              subtitle={slotString(content, "about.team.subtitle")}
              action={slotObject<MorrowLink>(content, "about.team.action")}
            />
            <div className="mt-12">
              <TeamGrid members={team} />
            </div>
          </div>
        </section>
      ) : null}

      {photos.length > 0 ? (
        <section className="bg-background pb-4 text-foreground lg:pb-8">
          <div className={cx(SHELL, "grid gap-5 sm:grid-cols-2")}>
            {photos.slice(0, 2).map((item, index) => (
              <WidePhoto key={item.src} media={item} aspectClass="aspect-[6/5]" delay={index * 0.08} />
            ))}
          </div>
        </section>
      ) : null}

      <ReviewsSection />
      <MorrowCtaBand />
    </>
  )
}

/* ------------------------------------------------------------- contact page */

const FIELD_INPUT =
  "h-[50px] w-full rounded-sm border border-border bg-background px-4 text-[15px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
const FIELD_LABEL = "mb-2 block text-[15px] font-medium leading-[1.4] text-foreground"

export function MorrowContactPage() {
  const { content } = useTemplate()
  const form = slotObject<MorrowContactForm>(content, "contact.form")
  const info = slotObject<MorrowContactInfo>(content, "common.contact")
  const steps = slotList<MorrowStep>(content, "contact.next.steps")
  const baseId = React.useId()
  return (
    <>
      <PageHeader
        title={slotString(content, "contact.hero.title")}
        body={slotString(content, "contact.hero.body")}
        status={slotString(content, "contact.hero.status")}
      />

      <section className="bg-background pb-16 pt-2 text-foreground lg:pb-24">
        <div className={cx(SHELL, "grid gap-12 lg:grid-cols-[minmax(0,580px)_minmax(0,320px)] lg:justify-between lg:gap-16")}>
          {form ? (
            <Reveal variant="up" className="rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 text-card-foreground sm:p-8">
              <form className="grid gap-x-4 gap-y-5 sm:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
                <div>
                  <label htmlFor={baseId + "-name"} className={FIELD_LABEL}>
                    {form.nameLabel}
                  </label>
                  <input id={baseId + "-name"} name="Name" type="text" autoComplete="name" placeholder={form.namePlaceholder} className={FIELD_INPUT} />
                </div>
                <div>
                  <label htmlFor={baseId + "-email"} className={FIELD_LABEL}>
                    {form.emailLabel}
                  </label>
                  <input id={baseId + "-email"} name="Email" type="email" autoComplete="email" placeholder={form.emailPlaceholder} className={FIELD_INPUT} />
                </div>
                <div>
                  <label htmlFor={baseId + "-company"} className={FIELD_LABEL}>
                    {form.companyLabel}
                  </label>
                  <input id={baseId + "-company"} name="Company" type="text" autoComplete="organization" placeholder={form.companyPlaceholder} className={FIELD_INPUT} />
                </div>
                <div>
                  <label htmlFor={baseId + "-size"} className={FIELD_LABEL}>
                    {form.sizeLabel}
                  </label>
                  <select id={baseId + "-size"} name="Company size" defaultValue="" className={cx(FIELD_INPUT, "pr-8")}>
                    {form.sizeOptions.map((option, index) => (
                      <option key={option} value={index === 0 ? "" : option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={baseId + "-message"} className={FIELD_LABEL}>
                    {form.messageLabel}
                  </label>
                  <textarea
                    id={baseId + "-message"}
                    name="Message"
                    rows={5}
                    placeholder={form.messagePlaceholder}
                    className="min-h-[168px] w-full resize-y rounded-sm border border-border bg-background px-4 py-3.5 text-[15px] leading-[1.5] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="h-[50px] w-full rounded-sm bg-primary text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    {form.submit}
                  </button>
                </div>
              </form>
            </Reveal>
          ) : null}

          {info ? (
            <Reveal variant="up" delay={0.1}>
              <dl className="text-[15px] leading-[1.5]">
                <div className="border-b border-border py-4 first:pt-0">
                  <dt className="text-muted-foreground">{info.labels.email}</dt>
                  <dd className="mt-1.5">
                    <TemplateLink
                      href={"mailto:" + info.email}
                      className="group/inline inline-flex items-center gap-2.5 border-b border-foreground/25 pb-0.5 font-medium text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {info.email}
                      <SquareGlyph className="size-2.5 transition-transform duration-200 group-hover/inline:scale-125" />
                    </TemplateLink>
                  </dd>
                </div>
                <div className="border-b border-border py-4">
                  <dt className="text-muted-foreground">{info.labels.phone}</dt>
                  <dd className="mt-1.5">
                    <TemplateLink
                      href={"tel:" + info.phone.replace(/[^+\d]/g, "")}
                      className="group/inline inline-flex items-center gap-2.5 border-b border-foreground/25 pb-0.5 font-medium text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {info.phone}
                      <SquareGlyph className="size-2.5 transition-transform duration-200 group-hover/inline:scale-125" />
                    </TemplateLink>
                  </dd>
                </div>
                <div className="border-b border-border py-4">
                  <dt className="text-muted-foreground">{info.labels.office}</dt>
                  <dd className="mt-1.5 font-medium text-foreground">{info.office}</dd>
                </div>
                <div className="border-b border-border py-4">
                  <dt className="text-muted-foreground">{info.labels.hours}</dt>
                  <dd className="mt-1.5 font-medium text-foreground">{info.hours}</dd>
                </div>
              </dl>
            </Reveal>
          ) : null}
        </div>
      </section>

      {steps.length > 0 ? (
        <section className={cx("bg-secondary text-secondary-foreground", SECTION_Y)}>
          <div className={SHELL}>
            <SectionHeading title={slotString(content, "contact.next.title")} subtitle={slotString(content, "contact.next.subtitle")} />
            <Stagger as="ol" className="mt-12 grid gap-8 sm:grid-cols-3" stagger={0.09}>
              {steps.map((step) => (
                <StaggerItem key={step.title} as="li" variant="up" className="border-t border-border pt-5">
                  <p className="text-[15px] leading-[1.5] text-muted-foreground">{step.meta}</p>
                  <h3 className="mt-2.5 text-[24px] font-medium leading-[1.25] tracking-[-0.022em]">{step.title}</h3>
                  <p className="mt-3 max-w-[340px] text-base leading-[1.6] text-muted-foreground">{step.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      <FaqSection slotId="contact.faq" />
    </>
  )
}

/* ---------------------------------------------------------------- legal pages */

export function MorrowLegalPage({ slotId }: { slotId: "privacy.doc" | "terms.doc" }) {
  const { content } = useTemplate()
  const doc = slotObject<MorrowLegalDoc>(content, slotId)
  if (!doc) return null
  return (
    <>
      <section className="bg-background pb-8 pt-14 text-foreground lg:pb-10 lg:pt-[100px]">
        <div className={SHELL}>
          <Reveal variant="rise" as="h1" className="font-heading text-[clamp(2.4rem,4.6vw,4rem)] font-medium leading-[1.04] tracking-[-0.04em]">
            {doc.title}
          </Reveal>
          <Reveal variant="rise" as="p" delay={0.12} className="mt-6 max-w-[620px] text-[19px] leading-[1.55] tracking-[-0.008em] text-muted-foreground">
            {doc.updated}
          </Reveal>
        </div>
      </section>
      <section className="bg-background pb-20 pt-6 text-foreground lg:pb-28">
        <div className={SHELL}>
          <div className="max-w-[760px]">
            {doc.blocks.map((block, index) => (
              <Reveal key={index} variant="up" delay={Math.min(index, 6) * 0.03} className={block.kind === "h2" ? "mt-8 first:mt-0" : "mt-3"}>
                {block.kind === "h2" ? (
                  <h2 className="font-heading text-[28px] font-medium leading-[1.25] tracking-[-0.022em]">{block.text}</h2>
                ) : block.kind === "ul" ? (
                  <ul className="space-y-2.5">
                    {block.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-base leading-[1.65] text-muted-foreground">
                        <span aria-hidden className="mt-[9px] size-2 shrink-0 bg-foreground" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-base leading-[1.65] text-muted-foreground">{block.text}</p>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------ not found */

export function MorrowNotFoundPage() {
  const { content } = useTemplate()
  const primary = slotObject<MorrowLink>(content, "notFound.primary")
  const secondary = slotObject<MorrowLink>(content, "notFound.secondary")
  return (
    <section className="bg-background pb-20 pt-16 text-foreground lg:pb-36 lg:pt-[120px]">
      <div className={SHELL}>
        <Reveal variant="rise" as="h1" className="max-w-[820px] font-heading text-[clamp(2.4rem,4.6vw,4rem)] font-medium leading-[1.04] tracking-[-0.04em]">
          {slotString(content, "notFound.title")}
        </Reveal>
        <Reveal variant="rise" as="p" delay={0.12} className="mt-6 max-w-[560px] text-[19px] leading-[1.55] tracking-[-0.008em] text-muted-foreground">
          {slotString(content, "notFound.body")}
        </Reveal>
        {primary || secondary ? (
          <Reveal variant="rise" delay={0.2} className="mt-9 flex flex-wrap items-center gap-2.5">
            {primary ? <MorrowButton link={primary} variant="primary" /> : null}
            {secondary ? <MorrowButton link={secondary} variant="secondary" chroma={false} /> : null}
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}
