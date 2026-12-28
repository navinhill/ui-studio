"use client"

import { Slot, TemplateLink } from "../../react.tsx"

export function FinNotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center px-5 py-24 text-center">
      <p className="font-mono text-xs tracking-widest text-primary">
        <Slot id="notFound.code" />
      </p>
      <h1 className="mt-2 font-heading text-4xl font-bold">
        <Slot id="notFound.heading" />
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        <Slot id="notFound.body" />
      </p>
      <TemplateLink
        href="/"
        className="mt-6 inline-flex h-10 items-center rounded-sm bg-primary px-5 text-xs font-medium text-primary-foreground"
      >
        <Slot id="notFound.cta" />
      </TemplateLink>
    </section>
  )
}
