"use client"

import * as React from "react"
import { Reveal, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { useTemplate } from "../../react.tsx"
import { slotList, slotObject, slotString } from "../../slots.ts"
import { cx } from "./chrome.tsx"
import type { HiveLegalDoc, HiveSectionHead } from "./content.ts"
import { HIVE_LEGAL_DOCS, hiveLegalDocFromAnchor, type HiveLegalDocSlug } from "./routes.ts"

/* ------------------------------------------------------------------ page */

export function HiveLegalPage({ anchor, slug }: { anchor?: string; slug?: string }) {
  const { content } = useTemplate()
  const head = slotObject<HiveSectionHead>(content, "legal.hero")
  const tabsAria = slotString(content, "legal.tabsAria")
  const docs = slotList<HiveLegalDoc>(content, "legal.docs")
  const initialDoc = hiveLegalDocFromAnchor(anchor) ?? HIVE_LEGAL_DOCS.find((doc) => doc === slug) ?? docs[0]?.slug ?? "terms"
  const [docSlug, setDocSlug] = React.useState<HiveLegalDocSlug>(initialDoc)
  const [activeIndex, setActiveIndex] = React.useState(0)
  const doc = docs.find((item) => item.slug === docSlug) ?? docs[0]

  /* Follow hash links (e.g. from the footer: /legal#privacy, /legal#privacy-2) and the slug prop. */
  React.useEffect(() => {
    const next = hiveLegalDocFromAnchor(anchor) ?? HIVE_LEGAL_DOCS.find((item) => item === slug)
    if (!next) return
    setDocSlug(next)
    if (!anchor || anchor === next) setActiveIndex(0)
  }, [anchor, slug])

  /* Scroll to a specific clause when the anchor names one (e.g. `#privacy-2`). */
  React.useEffect(() => {
    if (!anchor || anchor === docSlug) return
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(anchor)
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [anchor, docSlug])

  /* Scroll-spy: highlight the clause currently being read in the "On this page" list. */
  React.useEffect(() => {
    const current = docs.find((item) => item.slug === docSlug)
    if (!current) return
    let frame = 0
    const measure = () => {
      frame = 0
      let next = 0
      current.sections.forEach((_, index) => {
        const el = document.getElementById(`${current.slug}-${index + 1}`)
        if (el && el.getBoundingClientRect().top < 240) next = index
      })
      setActiveIndex(next)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener("scroll", onScroll, true)
    window.addEventListener("resize", onScroll)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll, true)
      window.removeEventListener("resize", onScroll)
    }
  }, [docSlug, docs])

  const selectDoc = (next: HiveLegalDocSlug) => {
    setDocSlug(next)
    setActiveIndex(0)
  }

  if (!head || !doc) return null

  return (
    <>
      <section className="bg-background text-foreground">
        <div className="mx-auto w-full max-w-[1440px] px-5 pt-[120px] lg:px-10">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-foreground/80">
            <Reveal variant="up" as="span" distance={12}>
              {head.eyebrowLeft}
            </Reveal>
            <Reveal variant="up" as="span" distance={12} delay={0.06}>
              {head.eyebrowRight}
            </Reveal>
          </div>
          <div className="mt-6 grid gap-6 lg:mt-7 lg:grid-cols-12 lg:items-end lg:gap-8">
            <TextReveal
              text={head.title}
              as="h1"
              by="word"
              y={34}
              blur={0}
              stagger={0.035}
              duration={0.65}
              className="font-heading text-[clamp(2.5rem,7.2vw,6.5rem)] font-bold leading-[0.92] tracking-[-0.055em] text-foreground lg:col-span-7"
            />
            <div className="lg:col-span-5 lg:justify-self-end">
              {head.body ? (
                <Reveal variant="up" delay={0.1} as="p" className="max-w-[390px] text-lg font-medium leading-[1.45] text-foreground/75">
                  {head.body}
                </Reveal>
              ) : null}
              <Reveal
                variant="up"
                delay={0.16}
                role="group"
                aria-label={tabsAria || undefined}
                className="mt-6 inline-flex w-fit border border-border bg-card p-1"
              >
                {docs.map((item) => {
                  const pressed = item.slug === doc.slug
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => selectDoc(item.slug)}
                      className={cx(
                        "inline-flex h-11 min-w-[92px] items-center justify-center whitespace-nowrap px-5 font-heading text-base font-medium leading-none tracking-[-0.01em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        pressed ? "bg-foreground text-background" : "text-foreground hover:bg-foreground/5",
                      )}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background text-foreground">
        <div className="mx-auto w-full max-w-[1440px] px-5 pb-24 pt-12 lg:px-10 lg:pb-[120px] lg:pt-14">
          <Reveal key={doc.slug} variant="up">
            {/* in short */}
            <div className="border-t border-border pt-7">
              <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary">
                {doc.summaryTitle}
              </p>
              <div className="mt-4 grid gap-6 sm:grid-cols-3 lg:gap-8">
                {doc.summary.map((item) => (
                  <div key={item.title}>
                    <h2 className="font-heading text-[clamp(1.6rem,2.6vw,2.25rem)] font-medium leading-tight tracking-[-0.04em]">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-lg font-medium leading-[1.45] text-foreground/75">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* contents + clauses */}
            <div className="mt-12 border-t border-border pt-8 lg:mt-16 lg:grid lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
              <div className="lg:sticky lg:top-[112px] lg:self-start lg:pr-10">
                <p className="font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-muted-foreground">
                  {doc.tocHeading}
                </p>
                <nav aria-label={doc.tocHeading} className="mt-3">
                  <ul>
                    {doc.sections.map((item, index) => {
                      const id = `${doc.slug}-${index + 1}`
                      const active = index === activeIndex
                      return (
                        <li key={item.title}>
                          <a
                            href={`#${id}`}
                            aria-current={active ? "location" : undefined}
                            onClick={(event) => {
                              event.preventDefault()
                              setActiveIndex(index)
                              document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
                            }}
                            className={cx(
                              "flex min-h-[44px] items-center gap-3.5 font-heading text-lg font-medium leading-tight tracking-[-0.02em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              active ? "text-primary" : "text-foreground hover:text-primary",
                            )}
                          >
                            <span className={cx("font-mono text-[12px] leading-none tracking-[0.02em]", active ? "text-primary" : "text-foreground")}>
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            {item.title}
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                </nav>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="mt-7 inline-flex h-[46px] items-center justify-center whitespace-nowrap border border-foreground/80 px-6 font-heading text-base font-medium leading-none tracking-[-0.01em] text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {doc.pdfLabel}
                </button>
              </div>

              <div>
                {doc.sections.map((item, index) => {
                  const id = `${doc.slug}-${index + 1}`
                  return (
                    <section
                      key={item.title}
                      id={id}
                      className="scroll-mt-[120px] border-t border-border py-8 first:border-t-0 first:pt-0"
                    >
                      <div className="lg:grid lg:grid-cols-[80px_minmax(0,1fr)]">
                        <span className="font-mono text-[13px] leading-none tracking-[0.02em] text-primary">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h3 className="mt-3 font-heading text-[clamp(1.6rem,2.6vw,2.25rem)] font-medium leading-tight tracking-[-0.04em] lg:mt-0">
                            {item.title}
                          </h3>
                          <div className="mt-4 space-y-4">
                            {item.paragraphs.map((paragraph) => (
                              <p key={paragraph} className="max-w-[790px] text-lg font-medium leading-[1.45] text-foreground/80">
                                {paragraph}
                              </p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </section>
                  )
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
