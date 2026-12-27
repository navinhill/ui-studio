"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { slotList, slotMedia, slotObject, slotString } from "../../slots.ts"
import { TemplateLink, useTemplate } from "../../react.tsx"
import {
  DetailHeader,
  MorrowCtaBand,
  PageHeader,
  RichText,
  SECTION_Y,
  SHELL,
  SectionHeading,
  SquareGlyph,
  WidePhoto,
  cx,
} from "./chrome.tsx"
import type { MorrowLink, MorrowPerk, MorrowRole, MorrowRoleLabels } from "./content.ts"
import { MorrowNotFoundPage } from "./company.tsx"

/* ------------------------------------------------------------- perks block */

function PerksSection() {
  const { content } = useTemplate()
  const title = slotString(content, "careers.perks.title")
  const subtitle = slotString(content, "careers.perks.subtitle")
  const perks = slotList<MorrowPerk>(content, "careers.perks.items")
  if (!title || perks.length === 0) return null
  return (
    <section className={cx("bg-background text-foreground", SECTION_Y)}>
      <div className={SHELL}>
        <SectionHeading title={title} subtitle={subtitle} />
        <Stagger className="mt-12 grid gap-x-10 sm:grid-cols-2" stagger={0.07}>
          {perks.map((perk) => (
            <StaggerItem key={perk.title} variant="up" className="border-t border-border py-6 lg:py-7">
              <h3 className="text-[24px] font-medium leading-[1.25] tracking-[-0.022em]">{perk.title}</h3>
              <p className="mt-3 max-w-[530px] text-base leading-[1.6] text-muted-foreground">{perk.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- roles block */

function RolesSection() {
  const { content } = useTemplate()
  const title = slotString(content, "careers.roles.title")
  const subtitle = slotString(content, "careers.roles.subtitle")
  const action = slotObject<MorrowLink>(content, "careers.roles.action")
  const roles = slotList<MorrowRole>(content, "roles.items")
  if (!title || roles.length === 0) return null
  return (
    <section className={cx("bg-secondary text-secondary-foreground", SECTION_Y)}>
      <div className={SHELL}>
        <SectionHeading title={title} subtitle={subtitle} action={action} />
        <Stagger className="mt-12 border-t border-border" stagger={0.07}>
          {roles.map((role) => (
            <StaggerItem key={role.slug} variant="up">
              <TemplateLink
                href={"/careers/" + role.slug}
                className="group flex flex-col gap-3 border-b border-border py-6 transition-colors hover:bg-background/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring lg:flex-row lg:items-center lg:justify-between lg:gap-8"
              >
                <div className="min-w-0 max-w-[760px]">
                  <h3 className="font-heading text-[24px] font-medium leading-[1.25] tracking-[-0.022em]">{role.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.5] text-muted-foreground">{role.summary}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-1">
                  <span className="text-[15px] leading-[1.5] text-muted-foreground lg:w-[190px] lg:text-right">{role.location}</span>
                  <span className="text-[15px] font-medium leading-[1.5] lg:w-[220px] lg:text-right">{role.salary}</span>
                  <SquareGlyph className="hidden size-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 lg:block" />
                </div>
              </TemplateLink>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ careers page */

export function MorrowCareersPage() {
  const { content } = useTemplate()
  const photo = slotMedia(content, "careers.photo")
  return (
    <>
      <PageHeader
        title={slotString(content, "careers.hero.title")}
        body={slotString(content, "careers.hero.body")}
        status={slotString(content, "careers.hero.status")}
      />
      {photo ? (
        <section className="bg-background pb-4 text-foreground">
          <div className={SHELL}>
            <WidePhoto media={photo} aspectClass="aspect-[16/10] sm:aspect-[21/10]" />
          </div>
        </section>
      ) : null}
      <PerksSection />
      <RolesSection />
      <MorrowCtaBand slotId="careers.cta" />
    </>
  )
}

/* ------------------------------------------------------------ role detail */

const FIELD_INPUT =
  "h-[52px] w-full rounded-sm border border-border bg-background px-4 text-[15px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
const FIELD_LABEL = "mb-2 block text-[15px] font-medium leading-[1.4] text-foreground"

export function MorrowRoleDetailPage({ slug }: { slug?: string } = {}) {
  const { content } = useTemplate()
  const roles = slotList<MorrowRole>(content, "roles.items")
  const labels = slotObject<MorrowRoleLabels>(content, "roleDetail")
  const baseId = React.useId()
  const selected = slug ? roles.find((item) => item.slug === slug) : roles[0]
  if (!selected || !labels) return <MorrowNotFoundPage />

  const facts = [
    { label: labels.facts.team, value: selected.team },
    { label: labels.facts.location, value: selected.location },
    { label: labels.facts.type, value: selected.type },
    { label: labels.facts.salary, value: selected.salary },
  ]
  const apply = labels.apply

  return (
    <>
      <DetailHeader back={labels.back} title={selected.title} body={selected.summary} facts={facts} columns={4} />

      <section className="bg-background pb-16 pt-2 text-foreground lg:pb-24 lg:pt-6">
        <div className={cx(SHELL, "grid gap-12 lg:grid-cols-[minmax(0,520px)_minmax(0,460px)] lg:justify-between lg:gap-16")}>
          <Reveal variant="up">
            <RichText blocks={selected.body} />
          </Reveal>

          <Reveal variant="up" delay={0.1} className="rounded-[var(--ui-radius-panel)] bg-secondary p-6 text-secondary-foreground sm:p-8">
            <h2 className="font-heading text-[24px] font-medium leading-[1.25] tracking-[-0.022em] text-foreground">{apply.title}</h2>
            <form className="mt-6 space-y-5" onSubmit={(event) => event.preventDefault()}>
              <div>
                <label htmlFor={baseId + "-name"} className={FIELD_LABEL}>
                  {apply.nameLabel}
                </label>
                <input id={baseId + "-name"} name="Name" type="text" autoComplete="name" placeholder={apply.namePlaceholder} className={FIELD_INPUT} />
              </div>
              <div>
                <label htmlFor={baseId + "-email"} className={FIELD_LABEL}>
                  {apply.emailLabel}
                </label>
                <input id={baseId + "-email"} name="Email" type="email" autoComplete="email" placeholder={apply.emailPlaceholder} className={FIELD_INPUT} />
              </div>
              <div>
                <label htmlFor={baseId + "-link"} className={FIELD_LABEL}>
                  {apply.linkLabel}
                </label>
                <input id={baseId + "-link"} name="Link" type="url" placeholder={apply.linkPlaceholder} className={FIELD_INPUT} />
              </div>
              <div>
                <label htmlFor={baseId + "-message"} className={FIELD_LABEL}>
                  {apply.messageLabel}
                </label>
                <textarea
                  id={baseId + "-message"}
                  name="Message"
                  rows={4}
                  placeholder={apply.messagePlaceholder}
                  className="min-h-[132px] w-full resize-y rounded-sm border border-border bg-background px-4 py-3.5 text-[15px] leading-[1.5] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <button
                type="submit"
                className="h-[52px] w-full rounded-sm bg-primary text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
              >
                {apply.submit}
              </button>
            </form>
          </Reveal>
        </div>
      </section>

      <MorrowCtaBand slotId="roleDetail.cta" />
    </>
  )
}
