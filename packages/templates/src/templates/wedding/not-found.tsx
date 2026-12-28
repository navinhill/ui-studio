"use client"

import { Slot, TemplateLink } from "../../react.tsx"

export function WeddingNotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 py-24 text-center">
      <p className="font-heading text-2xl tracking-widest text-primary">
        <Slot id="common.monogram" />
      </p>
      <p className="mt-4 font-mono text-xs tracking-[0.22em] text-muted-foreground">
        <Slot id="notFound.code" />
      </p>
      <h1 className="mt-2 font-heading text-5xl font-normal">
        <Slot id="notFound.heading" />
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        <Slot id="notFound.body" />
      </p>
      <TemplateLink
        href="/"
        className="mt-8 inline-flex h-10 items-center rounded-sm bg-primary px-6 text-xs font-medium tracking-[0.18em] uppercase text-primary-foreground"
      >
        <Slot id="notFound.cta" />
      </TemplateLink>
    </section>
  )
}
