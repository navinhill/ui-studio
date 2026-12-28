"use client"

import * as React from "react"
import { HoverLift, ImageCurtain, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import { AlbaCtaBand } from "./chrome.tsx"
import type { AlbaEssay } from "./content.ts"

const CATEGORIES = ["All", "Process", "Notes", "Materials"] as const

export function AlbaJournalPage() {
  const { content } = useTemplate()
  const essays = slotList<AlbaEssay>(content, "journal.essays")
  const [category, setCategory] = React.useState<(typeof CATEGORIES)[number]>("All")

  const featured = essays.find((e) => e.featured) ?? essays[0]
  const filtered = category === "All" ? essays : essays.filter((e) => e.category === category)

  return (
    <div className="flex flex-col">
      <section className="mx-auto w-full max-w-6xl px-5 pt-14 pb-10 sm:px-8 sm:pt-20">
        <Reveal variant="rise" className="max-w-3xl">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-highlight">
            (<Slot id="journal.hero.eyebrow" />)
          </p>
          <h1 className="mt-3 font-heading text-4xl font-normal tracking-tight text-foreground sm:text-6xl">
            <Slot id="journal.hero.title" />
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            <Slot id="journal.hero.lead" />
          </p>
        </Reveal>
      </section>

      {featured ? (
        <section className="mx-auto w-full max-w-6xl px-5 pb-14 sm:px-8">
          <Reveal variant="up">
            <TemplateLink
              href={`/journal/${featured.slug}`}
              className="group grid overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card lg:grid-cols-[1.15fr_0.85fr]"
            >
              <div className="overflow-hidden">
                <Media
                  media={featured.image}
                  priority
                  className="aspect-[16/10] size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col justify-between p-8 sm:p-10">
                <div>
                  <p className="font-mono text-[11px] uppercase text-highlight">
                    (Featured story · {featured.index} / 07)
                  </p>
                  <p className="mt-4 font-mono text-xs text-muted-foreground">
                    {featured.category} · {featured.published} · {featured.readTime}
                  </p>
                  <h2 className="mt-2 font-heading text-3xl font-normal text-foreground group-hover:text-highlight">
                    {featured.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{featured.excerpt}</p>
                </div>
                <span className="mt-8 inline-flex text-xs font-medium tracking-[0.14em] uppercase text-foreground">
                  Read article →
                </span>
              </div>
            </TemplateLink>
          </Reveal>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={
                category === cat
                  ? "rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground"
                  : "rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {cat}
            </button>
          ))}
        </div>

        <Stagger className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((essay) => (
            <StaggerItem key={essay.slug}>
              <HoverLift>
                <TemplateLink href={`/journal/${essay.slug}`} className="group flex h-full flex-col">
                  <div className="overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
                    <Media
                      media={essay.image}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4 flex flex-1 flex-col">
                    <p className="font-mono text-[11px] uppercase text-muted-foreground">
                      {essay.category} · {essay.published} · {essay.readTime}
                    </p>
                    <h3 className="mt-2 font-heading text-xl font-normal text-foreground group-hover:text-highlight">
                      {essay.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{essay.excerpt}</p>
                    <p className="mt-3 font-mono text-[11px] text-muted-foreground">Words · {essay.author}</p>
                  </div>
                </TemplateLink>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <AlbaCtaBand />
    </div>
  )
}

export function AlbaJournalDetailPage({ slug }: { slug?: string }) {
  const { content } = useTemplate()
  const essays = slotList<AlbaEssay>(content, "journal.essays")
  const essay = essays.find((e) => e.slug === slug) ?? essays[0]
  if (!essay) return null
  const related = essays.filter((e) => e.slug !== essay.slug).slice(0, 3)

  return (
    <div className="flex flex-col">
      <article className="mx-auto w-full max-w-3xl px-5 pt-12 pb-16 sm:px-8 sm:pt-16">
        <TemplateLink href="/journal" className="font-mono text-xs uppercase text-muted-foreground hover:text-foreground">
          ← All stories
        </TemplateLink>

        <Reveal variant="rise" className="mt-6">
          <h1 className="font-heading text-4xl font-normal tracking-tight text-foreground sm:text-5xl">
            {essay.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{essay.excerpt}</p>

          <div className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-4 text-xs sm:grid-cols-4">
            <div>
              <p className="font-mono uppercase text-muted-foreground">Category</p>
              <p className="mt-1 font-medium text-foreground">{essay.category}</p>
            </div>
            <div>
              <p className="font-mono uppercase text-muted-foreground">Published</p>
              <p className="mt-1 font-medium text-foreground">{essay.published}</p>
            </div>
            <div>
              <p className="font-mono uppercase text-muted-foreground">Reading time</p>
              <p className="mt-1 font-medium text-foreground">{essay.readTime}</p>
            </div>
            <div>
              <p className="font-mono uppercase text-muted-foreground">Words</p>
              <p className="mt-1 font-medium text-foreground">{essay.author}</p>
            </div>
          </div>
        </Reveal>

        <ImageCurtain className="mt-8 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
          <Media media={essay.image} priority className="aspect-[16/10] w-full object-cover" />
        </ImageCurtain>

        <div className="mt-10 space-y-6 text-base leading-relaxed text-muted-foreground">
          {essay.intro.map((p) => (
            <p key={p} className="text-foreground">
              {p}
            </p>
          ))}
          {essay.sections.map((section) => (
            <section key={section.heading} className="space-y-4 pt-4">
              <p className="font-mono text-[11px] uppercase text-highlight">({section.eyebrow})</p>
              <h2 className="font-heading text-2xl font-normal text-foreground">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
      </article>

      <section className="border-t border-border bg-secondary/35">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <p className="font-mono text-[11px] uppercase text-highlight">(Continue reading)</p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <TemplateLink
                key={item.slug}
                href={`/journal/${item.slug}`}
                className="group rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 transition-colors hover:border-highlight/60"
              >
                <p className="font-mono text-[11px] uppercase text-muted-foreground">
                  {item.category} · {item.readTime}
                </p>
                <h3 className="mt-2 font-heading text-xl font-normal text-foreground group-hover:text-highlight">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs text-muted-foreground">{item.author}</p>
              </TemplateLink>
            ))}
          </div>
        </div>
      </section>

      <AlbaCtaBand />
    </div>
  )
}
