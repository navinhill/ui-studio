"use client"

import * as React from "react"

export interface FormaProjectDiagramProps {
  slug: string
  className?: string
}

/**
 * Tokenized product UI diagrams for each Forma case study.
 * Uses semantic OKLCH tokens exclusively so diagrams adapt cleanly across light/dark and theme presets.
 */
export function FormaProjectDiagram({ slug, className = "" }: FormaProjectDiagramProps) {
  switch (slug) {
    case "northbank-mobile":
      return (
        <div
          aria-hidden="true"
          className={`flex aspect-[16/10] w-full items-center justify-center rounded-[var(--ui-radius-control)] border border-border bg-muted/60 p-6 ${className}`}
        >
          <div className="flex w-full max-w-[300px] flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <span>Transfer</span>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">Instant · $0 fee</span>
            </div>
            <div className="space-y-0.5 py-1">
              <div className="font-mono text-xs text-muted-foreground">Amount</div>
              <div className="font-display text-2xl font-medium tracking-tight text-foreground">$1,420.00</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-[var(--ui-radius-control)] border border-border bg-muted/50 p-2">
                <div className="text-muted-foreground">From</div>
                <div className="font-medium text-foreground">Checking · 4412</div>
              </div>
              <div className="rounded-[var(--ui-radius-control)] border border-border bg-muted/50 p-2">
                <div className="text-muted-foreground">Arrives</div>
                <div className="font-medium text-foreground">Today, 14:05</div>
              </div>
            </div>
            <div className="rounded-[var(--ui-radius-control)] bg-primary px-3 py-2 text-center font-mono text-xs font-medium text-primary-foreground">
              Confirm & send
            </div>
          </div>
        </div>
      )

    case "atelier-commerce":
      return (
        <div
          aria-hidden="true"
          className={`flex aspect-[16/10] w-full items-center justify-center rounded-[var(--ui-radius-control)] border border-border bg-muted/60 p-6 ${className}`}
        >
          <div className="grid w-full max-w-[400px] grid-cols-12 gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 shadow-sm">
            <div className="col-span-5 flex flex-col justify-between rounded-[var(--ui-radius-control)] bg-secondary p-3">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Oak · Linen</span>
              <div className="mx-auto my-3 h-14 w-16 rounded-t-full border-2 border-foreground/70 bg-background/70" />
              <span className="font-mono text-[10px] text-secondary-foreground">82 × 74 cm</span>
            </div>
            <div className="col-span-7 flex flex-col justify-between gap-2.5">
              <div className="space-y-1">
                <div className="font-mono text-[10px] text-muted-foreground">Atelier Edition</div>
                <div className="text-sm font-medium text-foreground">Sora Lounge Chair</div>
                <div className="font-mono text-xs text-muted-foreground">Ships in 10 days · Free white-glove</div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-4 rounded-full border border-border bg-background" />
                <span className="size-4 rounded-full border border-border bg-muted" />
                <span className="size-4 rounded-full border border-border bg-foreground" />
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2">
                <span className="font-mono text-xs font-medium text-foreground">$1,890</span>
                <span className="rounded-[var(--ui-radius-control)] bg-highlight px-2.5 py-1 font-mono text-[10px] font-medium text-highlight-foreground">
                  Add to bag
                </span>
              </div>
            </div>
          </div>
        </div>
      )

    case "pulse-analytics":
      return (
        <div
          aria-hidden="true"
          className={`flex aspect-[16/10] w-full items-center justify-center rounded-[var(--ui-radius-control)] border border-border bg-muted/60 p-6 ${className}`}
        >
          <div className="flex w-full max-w-[400px] flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] text-muted-foreground">Question · Activation</div>
                <div className="text-xs font-medium text-foreground">Time to first insight</div>
              </div>
              <span className="rounded-full bg-highlight px-2 py-0.5 font-mono text-[10px] font-medium text-highlight-foreground">
                −41%
              </span>
            </div>
            <div className="flex h-24 items-end gap-2 border-b border-border pb-2">
              {[42, 58, 51, 70, 64, 86, 94].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className={`flex-1 rounded-t-sm ${i >= 5 ? "bg-highlight" : "bg-secondary"}`}
                />
              ))}
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
              <span>Mon</span>
              <span>Annotation: Guided onboarding shipped</span>
              <span>Sun</span>
            </div>
          </div>
        </div>
      )

    case "forma-design-system":
      return (
        <div
          aria-hidden="true"
          className={`flex aspect-[16/10] w-full items-center justify-center rounded-[var(--ui-radius-control)] border border-border bg-muted/60 p-6 ${className}`}
        >
          <div className="grid w-full max-w-[400px] grid-cols-2 gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 shadow-sm">
            <div className="space-y-2 rounded-[var(--ui-radius-control)] border border-border bg-background p-3">
              <div className="font-mono text-[10px] text-muted-foreground">Tokens</div>
              <div className="flex items-center gap-1.5">
                <span className="h-5 flex-1 rounded-sm bg-foreground" />
                <span className="h-5 flex-1 rounded-sm bg-highlight" />
                <span className="h-5 flex-1 rounded-sm bg-secondary" />
              </div>
              <div className="font-mono text-[10px] text-foreground">--radius: 0.75rem</div>
            </div>
            <div className="space-y-2 rounded-[var(--ui-radius-control)] border border-border bg-background p-3">
              <div className="font-mono text-[10px] text-muted-foreground">Primitives</div>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-[var(--ui-radius-control)] bg-primary px-2 py-0.5 font-mono text-[10px] text-primary-foreground">
                  Button
                </span>
                <span className="rounded-[var(--ui-radius-control)] border border-border px-2 py-0.5 font-mono text-[10px] text-foreground">
                  Field
                </span>
              </div>
              <div className="font-mono text-[10px] text-muted-foreground">5 brands · 1 core</div>
            </div>
          </div>
        </div>
      )

    case "healthloop-care":
      return (
        <div
          aria-hidden="true"
          className={`flex aspect-[16/10] w-full items-center justify-center rounded-[var(--ui-radius-control)] border border-border bg-muted/60 p-6 ${className}`}
        >
          <div className="flex w-full max-w-[320px] flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground">Weekly rhythm</span>
              <span className="font-mono text-[10px] text-muted-foreground">5 of 7 days</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {["M", "T", "W", "T", "F", "S", "S"].map((day, idx) => (
                <div
                  key={`${day}-${idx}`}
                  className={`flex h-9 flex-col items-center justify-center rounded-[var(--ui-radius-control)] font-mono text-[10px] ${
                    idx < 5
                      ? "bg-highlight text-highlight-foreground"
                      : "border border-border bg-muted/50 text-muted-foreground"
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="rounded-[var(--ui-radius-control)] border border-border bg-background px-3 py-2 text-[11px] text-muted-foreground">
              Morning walk · 15 min · Gentle check-in
            </div>
          </div>
        </div>
      )

    case "museum-website-redesign":
    default:
      return (
        <div
          aria-hidden="true"
          className={`flex aspect-[16/10] w-full items-center justify-center rounded-[var(--ui-radius-control)] border border-border bg-muted/60 p-6 ${className}`}
        >
          <div className="flex w-full max-w-[400px] flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-border pb-2 font-mono text-[10px] text-muted-foreground">
              <span>Open today · 10:00–18:00</span>
              <span className="text-foreground">Timed entry</span>
            </div>
            <div className="grid grid-cols-12 items-center gap-3">
              <div className="col-span-5 h-20 rounded-[var(--ui-radius-control)] bg-secondary p-2.5">
                <div className="h-full w-full rounded-sm border border-border bg-background/80" />
              </div>
              <div className="col-span-7 space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Now showing</div>
                <div className="text-sm font-medium text-foreground">Light & Architecture</div>
                <div className="inline-block rounded-[var(--ui-radius-control)] bg-primary px-2.5 py-1 font-mono text-[10px] text-primary-foreground">
                  Book tickets
                </div>
              </div>
            </div>
          </div>
        </div>
      )
  }
}
