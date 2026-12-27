"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotObject, slotString } from "../../slots.ts"
import {
  BODY,
  GlassAccent,
  LABEL,
  MorphButton,
  MorphHero,
  SHELL,
  STATEMENT,
  TITLE,
  cx,
} from "./chrome.tsx"
import type { MorphContactGroup, MorphLink, MorphStep } from "./content.ts"

const EMAIL_HEADING = "font-heading leading-[1.1] tracking-[-0.02em] text-[1.3125rem] md:text-[2.75rem] xl:text-[4rem]"

/* ---------------------------------------------------------------- reach */

export function ContactReachSection() {
  const { content } = useTemplate()
  const cta = slotObject<MorphLink>(content, "contact.reach.cta")
  const groups = slotList<MorphContactGroup>(content, "contact.reach.groups")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <div className={cx(SHELL, "relative flex min-h-svh flex-col justify-center gap-8 py-24 md:py-[7.5rem]")}>
        <GlassAccent shapeSlot="contact.reach.shape" className="right-[3%] top-[10%] hidden aspect-square w-[14%] md:block" />
        <Reveal variant="up" as="p" className={cx(LABEL, "relative text-foreground/70")}>
          <Slot id="contact.reach.label" />
        </Reveal>
        {cta ? (
          <Reveal variant="up" delay={0.08} className="relative">
            <h2 className={EMAIL_HEADING}>
              <TemplateLink
                href={cta.href}
                className="inline-block max-w-full underline decoration-[2px] underline-offset-[0.16em] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background md:decoration-[3px]"
              >
                {cta.label}
              </TemplateLink>
            </h2>
          </Reveal>
        ) : null}
        <Stagger className="relative grid grid-cols-1 gap-7 border-t border-border pt-8 sm:grid-cols-2 xl:grid-cols-3" stagger={0.07}>
          {groups.map((group) => (
            <StaggerItem key={group.label} variant="up" className="flex flex-col gap-2.5">
              <p className={cx(LABEL, "text-foreground/70")}>{group.label}</p>
              {group.links && group.links.length > 0 ? (
                <ul className="flex flex-col gap-2.5">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <TemplateLink
                        href={link.href}
                        className={cx(BODY, "underline decoration-1 underline-offset-4 transition-colors hover:text-highlight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}
                      >
                        {link.label}
                      </TemplateLink>
                    </li>
                  ))}
                </ul>
              ) : null}
              {group.body ? <p className={cx(BODY, "text-foreground/85")}>{group.body}</p> : null}
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- brief */

export function ContactBriefSection() {
  const { content } = useTemplate()
  const steps = slotList<MorphStep>(content, "contact.brief.steps")
  const cta = slotObject<MorphLink>(content, "contact.brief.cta")
  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <GlassAccent shapeSlot="contact.brief.shape" className="right-[2%] top-[4%] hidden aspect-square w-[13%] md:block" />
      <div className={cx(SHELL, "relative flex flex-col gap-8 py-24 md:py-[7.5rem] xl:py-40")}>
        <Reveal variant="up" as="p" className={cx(LABEL, "text-foreground/70")}>
          <Slot id="contact.brief.label" />
        </Reveal>
        <TextReveal
          as="h2"
          text={slotString(content, "contact.brief.title")}
          by="word"
          stagger={0.05}
          y={18}
          blur={8}
          duration={0.8}
          className={cx(STATEMENT, "relative w-full md:w-[80%]")}
        />
        <Stagger className="grid grid-cols-1 gap-4 xl:grid-cols-3" stagger={0.07}>
          {steps.map((step) => (
            <StaggerItem key={step.n} variant="up" className="flex h-full flex-col gap-4 border border-border p-6 md:p-8">
              <span className={cx(LABEL, "text-foreground/70")}>{step.n}</span>
              <h3 className={TITLE}>{step.title}</h3>
              <p className={cx(BODY, "text-foreground/85")}>{step.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
        {cta ? (
          <Reveal variant="up" delay={0.08} className="relative">
            <MorphButton link={cta} />
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- page */

export function MorphContactPage() {
  return (
    <>
      <MorphHero titleSlot="contact.hero.titleLines" shapeSlot="contact.hero.shape" />
      <ContactReachSection />
      <ContactBriefSection />
    </>
  )
}