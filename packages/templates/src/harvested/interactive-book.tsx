"use client"

/**
 * InteractiveBook — 3D page-flip book harvested from Framer archive `First Apps [8Xd9Lcmdfe6DnAvFgoSc]/code/InteractiveBook.tsx`.
 * Adapted to ui-studio semantic OKLCH tokens, `motion/react`, keyboard navigation, and `prefers-reduced-motion`.
 * Original concept credited to its Framer author; modified for framework-agnostic ui-studio consumption.
 */
import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

export interface BookPage {
  title?: string
  caption?: string
  src?: string
  content?: React.ReactNode
}

export interface InteractiveBookProps {
  pages: readonly BookPage[]
  width?: number
  height?: number
  className?: string
  /** Optional label for assistive technologies. */
  ariaLabel?: string
}

export function InteractiveBook({
  pages,
  width = 320,
  height = 420,
  className = "",
  ariaLabel = "Interactive flip book",
}: InteractiveBookProps) {
  const reduce = useReducedMotion()
  const leaves = React.useMemo(() => {
    const out: Array<[BookPage | null, BookPage | null]> = []
    for (let i = 0; i < pages.length; i += 2) {
      out.push([pages[i] ?? null, pages[i + 1] ?? null])
    }
    return out
  }, [pages])

  const [flippedCount, setFlippedCount] = React.useState(0)
  const totalLeaves = leaves.length

  const flipNext = React.useCallback(() => {
    setFlippedCount((prev) => (prev < totalLeaves ? prev + 1 : 0))
  }, [totalLeaves])

  const flipPrev = React.useCallback(() => {
    setFlippedCount((prev) => (prev > 0 ? prev - 1 : totalLeaves))
  }, [totalLeaves])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === " " || event.key === "Enter") {
      event.preventDefault()
      flipNext()
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      flipPrev()
    }
  }

  const renderFace = (page: BookPage | null, fallbackIndex: number) => {
    if (!page) {
      return (
        <div className="flex size-full items-center justify-center bg-muted/40 text-xs text-muted-foreground">
          {fallbackIndex + 1}
        </div>
      )
    }
    if (page.content) return <div className="size-full overflow-hidden p-5">{page.content}</div>
    return (
      <div className="relative flex size-full flex-col justify-between overflow-hidden bg-card text-card-foreground">
        {page.src ? (
          <img src={page.src} alt={page.title ?? page.caption ?? ""} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        ) : null}
        <div className={page.src ? "relative mt-auto bg-background/85 p-4 backdrop-blur-sm" : "flex size-full flex-col justify-between p-6"}>
          {page.title ? <p className="font-heading text-lg font-semibold leading-tight">{page.title}</p> : null}
          {page.caption ? <p className="mt-1 text-xs text-muted-foreground">{page.caption}</p> : null}
        </div>
      </div>
    )
  }

  const isClosed = flippedCount === 0

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`flex flex-col items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <div
        onClick={flipNext}
        style={{ perspective: 2200, width: isClosed ? width : width * 2, height, maxWidth: "100%" }}
        className="relative flex cursor-pointer items-center justify-center transition-[width] duration-500"
      >
        <div
          style={{
            width,
            height,
            position: "relative",
            transformStyle: "preserve-3d",
            transform: isClosed ? "translateX(0)" : `translateX(${width / 2}px)`,
            transition: reduce ? "none" : "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="rounded-[var(--ui-radius-panel)] shadow-xl"
        >
          {leaves.map(([front, back], index) => {
            const isFlipped = index < flippedCount
            const zIndex = isFlipped ? index + 1 : totalLeaves - index + 1
            return (
              <motion.div
                key={index}
                initial={false}
                animate={{ rotateY: isFlipped ? -180 : 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: "absolute",
                  inset: 0,
                  transformOrigin: "left center",
                  transformStyle: "preserve-3d",
                  zIndex,
                }}
              >
                <div
                  style={{ backfaceVisibility: "hidden" }}
                  className="absolute inset-0 overflow-hidden rounded-r-[var(--ui-radius-panel)] border border-border bg-card"
                >
                  {renderFace(front, index * 2)}
                </div>
                <div
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  className="absolute inset-0 overflow-hidden rounded-l-[var(--ui-radius-panel)] border border-border bg-card"
                >
                  {renderFace(back, index * 2 + 1)}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <button
          type="button"
          onClick={flipPrev}
          aria-label="Previous spread"
          className="rounded-sm border border-border px-2.5 py-1 hover:bg-muted hover:text-foreground"
        >
          Prev
        </button>
        <span className="font-mono tabular-nums">
          {flippedCount} / {totalLeaves}
        </span>
        <button
          type="button"
          onClick={flipNext}
          aria-label="Next spread"
          className="rounded-sm border border-border px-2.5 py-1 hover:bg-muted hover:text-foreground"
        >
          Next
        </button>
      </div>
    </div>
  )
}
