"use client"

import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { slotList, slotString } from "../../slots.ts"
import { useTemplate } from "../../react.tsx"
import { FaqSection, MorrowCtaBand, PageHeader, PlansSection, SECTION_Y, SHELL, SectionHeading, cx } from "./chrome.tsx"
import type { MorrowCompareRow } from "./content.ts"

/* ------------------------------------------------------------ pricing page */

export function MorrowPricingPage() {
  const { content } = useTemplate()
  return (
    <>
      <PageHeader title={slotString(content, "pricing.hero.title")} body={slotString(content, "pricing.hero.body")} />
      <PlansSection />
      <PricingCompareSection />
      <FaqSection slotId="pricing.faq" />
      <MorrowCtaBand />
    </>
  )
}

/** "What each one includes" comparison table on the muted secondary band. */
export function PricingCompareSection() {
  const { content } = useTemplate()
  const title = slotString(content, "pricing.compare.title")
  const subtitle = slotString(content, "pricing.compare.subtitle")
  const columns = slotList<string>(content, "pricing.compare.columns")
  const rows = slotList<MorrowCompareRow>(content, "pricing.compare.rows")
  if (!title || columns.length === 0 || rows.length === 0) return null
  return (
    <section className={cx("bg-secondary text-secondary-foreground", SECTION_Y)}>
      <div className={SHELL}>
        <SectionHeading title={title} subtitle={subtitle} />
        <Reveal variant="up" delay={0.1} className="mt-12 overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse text-left text-[15px] leading-[1.5]">
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="w-[22%] py-4 pr-4">
                  <span className="sr-only">{title}</span>
                </th>
                {columns.map((column) => (
                  <th key={column} scope="col" className="px-4 py-4 font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-border">
                  <th scope="row" className="py-5 pr-4 align-top font-medium">
                    {row.label}
                  </th>
                  {row.values.map((value, index) => (
                    <td key={columnKey(value, index)} className="px-4 py-5 align-top text-secondary-foreground/80">
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  )
}

function columnKey(value: string, index: number): string {
  return String(index) + "-" + value
}
