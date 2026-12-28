"use client"

/**
 * CaseStack — interactive stacked case-study card deck harvested from Framer archive `Stubwork [Lb1lrgPyh2kK2SBkMGsJ]/code/CaseStack.tsx`.
 * Adapted to ui-studio semantic OKLCH tokens, `motion/react`, keyboard cycling, and `prefers-reduced-motion`.
 */
import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

export interface CaseStackItem {
  id: string
  title: string
  subtitle?: string
  meta?: string
  imageSrc?: string
}

export interface CaseStackProps {
  items: readonly CaseStackItem[]
  className?: string
  onSelect?: (item: CaseStackItem) => void
}

export function CaseStack({ items, className = "", onSelect }: CaseStackProps) {
  const reduce = useReducedMotion()
  const [activeIndex, setActiveIndex] = React.useState(0)
  const count = items.length

  const next = () => setActiveIndex((i) => (count > 0 ? (i + 1) % count : 0))
  const prev = () => setActiveIndex((i) => (count > 0 ? (i - 1 + count) % count : 0))

  if (count === 0) return null

  const ordered = Array.from({ length: Math.min(4, count) }, (_, offset) => {
    const idx = (activeIndex + offset) % count
    return { item: items[idx]!, offset }
  }).reverse()

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Case study card stack"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); next() }
        else if (e.key === "ArrowLeft") { e.preventDefault(); prev() }
      }}
      className={`flex flex-col gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <div className="relative h-72 w-full sm:h-80">
        {ordered.map(({ item, offset }) => {
          const isTop = offset === 0
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => (isTop ? (onSelect ? onSelect(item) : next()) : setActiveIndex(items.indexOf(item)))}
              initial={false}
              animate={{
                y: offset * 12,
                scale: 1 - offset * 0.045,
                opacity: 1 - offset * 0.16,
                rotate: offset === 0 ? 0 : offset % 2 === 1 ? -1.2 : 1.2,
              }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 280, damping: 28 }}
              style={{ zIndex: 10 - offset }}
              className="absolute inset-0 flex w-full flex-col justify-between overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card p-6 text-left text-card-foreground shadow-lg"
            >
              {item.imageSrc ? (
                <img
                  src={item.imageSrc}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 size-full object-cover opacity-20"
                />
              ) : null}
              <div className="relative flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="font-mono uppercase tracking-wider">{item.meta ?? `0${items.indexOf(item) + 1}`}</span>
                <span className="font-mono tabular-nums">
                  {activeIndex + 1} / {count}
                </span>
              </div>
              <div className="relative">
                <h3 className="font-heading text-2xl font-semibold tracking-tight">{item.title}</h3>
                {item.subtitle ? <p className="mt-1.5 text-sm text-muted-foreground">{item.subtitle}</p> : null}
              </div>
            </motion.button>
          )
        })}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={prev} className="rounded-sm border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground">
          Previous
        </button>
        <button type="button" onClick={next} className="rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
          Next card
        </button>
      </div>
    </div>
  )
}
