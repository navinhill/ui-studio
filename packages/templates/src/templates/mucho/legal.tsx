"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { MuchoLegalSection } from "./content.ts"

function MuchoLegalDocument({ prefix }: { prefix: "privacy" | "terms" }) {
  const { content } = useTemplate()
  const sections = slotList<MuchoLegalSection>(content, `${prefix}.sections`)

  return (
    <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 lg:py-24">
      <Reveal variant="up" trigger="mount" className="space-y-4 border-b border-border pb-8">
        <p className="text-xs font-bold tracking-[0.18em] uppercase text-primary">
          <Slot id={`${prefix}.eyebrow`} />
        </p>
        <h1 className="font-heading text-4xl font-black tracking-tight text-foreground sm:text-6xl">
          <Slot id={`${prefix}.heading`} />
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          <Slot id={`${prefix}.intro`} />
        </p>
        <p className="font-mono text-xs text-muted-foreground">
          <Slot id={`${prefix}.updated`} />
        </p>
      </Reveal>

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.heading} className="space-y-2.5">
            <h2 className="font-heading text-xl font-extrabold tracking-tight text-foreground">
              {section.heading}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-12 border-t border-border pt-8">
        <TemplateLink
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-xs font-bold tracking-[0.14em] uppercase text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Slot id="common.backHome" />
        </TemplateLink>
      </div>
    </article>
  )
}

export function MuchoPrivacyPage() {
  return <MuchoLegalDocument prefix="privacy" />
}

export function MuchoTermsPage() {
  return <MuchoLegalDocument prefix="terms" />
}
