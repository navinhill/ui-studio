"use client"

/**
 * TileField — interactive proximity-lit tile surface harvested from Framer archive `Stubwork [Lb1lrgPyh2kK2SBkMGsJ]/code/TileField.tsx`.
 * Adapted to ui-studio semantic OKLCH tokens and `prefers-reduced-motion`.
 */
import * as React from "react"
import { useReducedMotion } from "motion/react"

export interface TileFieldProps {
  cols?: number
  rows?: number
  className?: string
  children?: React.ReactNode
}

export function TileField({ cols = 10, rows = 5, className = "", children }: TileFieldProps) {
  const reduce = useReducedMotion()
  const [active, setActive] = React.useState<{ c: number; r: number } | null>(null)
  const total = cols * rows

  return (
    <div
      onMouseLeave={() => setActive(null)}
      className={`relative overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card ${className}`}
    >
      <div
        aria-hidden="true"
        className="grid size-full"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: total }).map((_, idx) => {
          const c = idx % cols
          const r = Math.floor(idx / cols)
          const dist = active ? Math.hypot(c - active.c, r - active.r) : 99
          const intensity = reduce || dist > 2.2 ? 0 : Math.max(0, 1 - dist / 2.2)
          return (
            <div
              key={idx}
              onMouseEnter={() => { if (!reduce) setActive({ c, r }) }}
              className="aspect-square border-b border-r border-border/50 transition-colors duration-200"
              style={{
                backgroundColor: intensity > 0 ? `color-mix(in oklch, var(--highlight) ${Math.round(intensity * 42)}%, transparent)` : undefined,
              }}
            />
          )
        })}
      </div>
      {children ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          <div className="pointer-events-auto">{children}</div>
        </div>
      ) : null}
    </div>
  )
}
