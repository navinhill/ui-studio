"use client"

import * as React from "react"
import { Reveal, Stagger, StaggerItem, TextReveal } from "@navin_hill/ui-studio-motion/react"

import { useTemplate } from "../../react.tsx"
import { slotList, slotObject } from "../../slots.ts"
import { HiveButton, cx } from "./chrome.tsx"
import type { HiveLink, HiveSectionHead } from "./content.ts"

export function HiveNotFoundPage() {
  const { content } = useTemplate()
  const head = slotObject<HiveSectionHead>(content, "notFound.hero")
  const primary = slotObject<HiveLink>(content, "notFound.primary")
  const secondary = slotObject<HiveLink>(content, "notFound.secondary")
  const glyphs = slotList<string[]>(content, "notFound.glyphs")
  if (!head) return null
  const rows = glyphs[0]?.length ?? 7
  const cols = glyphs.reduce((total, glyph) => total + (glyph[0]?.length ?? 0), 0) + Math.max(0, glyphs.length - 1)

  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-20 pt-[120px] lg:px-10 lg:pb-24">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <Reveal
            variant="up"
            as="span"
            distance={12}
            className="inline-flex items-center bg-background px-2 py-1.5 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary"
          >
            {head.eyebrowLeft}
          </Reveal>
          <Reveal
            variant="up"
            as="span"
            distance={12}
            delay={0.06}
            className="inline-flex items-center bg-background px-2 py-1.5 font-mono text-[13px] uppercase leading-none tracking-[0.04em] text-primary"
          >
            {head.eyebrowRight}
          </Reveal>
        </div>

        <Stagger
          role="img"
          aria-label={`${head.eyebrowLeft} — ${head.eyebrowRight}`}
          stagger={0.012}
          amount={0.1}
          className="mx-auto mt-10 grid w-full max-w-[900px] gap-1.5 sm:mt-14 sm:gap-2"
          style={{ gridTemplateColumns: `repeat(${Math.max(1, cols)}, minmax(0, 1fr))` }}
        >
            {Array.from({ length: rows }).map((_, row) =>
              Array.from({ length: glyphs.length }).map((__, glyphIndex) => {
                const glyph = glyphs[glyphIndex] ?? []
                return (
                  <React.Fragment key={`${row}-${glyphIndex}`}>
                    {glyphIndex > 0 ? <span aria-hidden className="aspect-square" /> : null}
                    {Array.from({ length: glyph[0]?.length ?? 5 }).map((___, col) => {
                      const filled = glyph[row]?.[col] === "X"
                      return filled ? (
                        <StaggerItem
                          key={`${row}-${glyphIndex}-${col}`}
                          variant="up"
                          distance={30}
                          duration={0.55}
                          className="aspect-square bg-foreground"
                        />
                      ) : (
                        <span key={`${row}-${glyphIndex}-${col}`} aria-hidden className="aspect-square" />
                      )
                    })}
                  </React.Fragment>
                )
              }),
            )}
        </Stagger>

        <div className="mt-10 flex flex-col gap-8 border-t border-primary-foreground/40 pt-6 sm:mt-12 lg:mt-16 lg:flex-row lg:items-start lg:justify-between">
          <TextReveal
            text={head.title}
            as="h1"
            by="word"
            y={34}
            blur={0}
            stagger={0.04}
            duration={0.65}
            className={cx(
              "font-heading text-[clamp(2.5rem,7.2vw,6.5rem)] font-bold leading-[0.92] tracking-[-0.055em] text-primary-foreground",
            )}
          />
          <Reveal variant="up" delay={0.1} className="max-w-[400px] lg:ml-auto">
            {head.body ? (
              <p className="text-lg font-medium leading-[1.45] text-primary-foreground/90">{head.body}</p>
            ) : null}
            <div className="mt-7 flex flex-wrap gap-3">
              {primary ? <HiveButton link={primary} variant="paper" /> : null}
              {secondary ? (
                <HiveButton
                  link={secondary}
                  variant="ghost"
                  className="border border-primary-foreground/40 hover:bg-primary-foreground/10"
                />
              ) : null}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
