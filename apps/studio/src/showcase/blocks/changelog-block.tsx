import { ArrowUpRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MediaArtwork, type MediaPattern } from "@/primitives/media/media-primitives"
import { cn } from "@/lib/utils"

export interface ChangelogEntry {
  version: string
  date: string
  title: string
  category: string
  description: string
  items?: string[]
  tags?: string[]
  artwork?: { pattern: MediaPattern; toneIndex: 1 | 2 | 3 | 4 | 5; caption: string }
  ctaLabel?: string
}

export interface ChangelogBlockProps {
  heading?: string
  description?: string
  entries?: ChangelogEntry[]
  className?: string
}

const DEFAULT_ENTRIES: ChangelogEntry[] = [
  {
    version: "v1.4.0",
    date: "22 December 2026",
    title: "Bottom-Up Primitives, Shells & Visual Builders",
    category: "Release",
    description:
      "Introduced the Pro DataTable, Media Gallery & Lightbox, CodeMirror 6 + xterm.js IDE primitives, MIT Workflow Canvas, and D3 Network Graph.",
    items: [
      "Drag-to-reorder, edge-resize, column pinning, faceted filters, and CSV export in Pro DataTable",
      "Dedicated content-agnostic Shells group wired into App Builder's live shell switcher",
      "Natural screen-aware Select popups with optional chevrons controlled by ThemeParams",
    ],
    tags: ["Primitives", "Builders", "Registry"],
    artwork: {
      pattern: "aurora",
      toneIndex: 1,
      caption: "Live theme-reactive system architecture preview",
    },
    ctaLabel: "Read release notes",
  },
  {
    version: "v1.3.0",
    date: "14 December 2026",
    title: "Unified Charting Suite & Open-Code Registry",
    category: "Feature",
    description:
      "Added EvilCharts across Recharts and ECharts alongside TanStack Charts, all reacting live to OKLCH ThemeParams and exportable via JSON registry.",
    items: [
      "18 EvilCharts visualizations with automatic OKLCH dark/light synchronization",
      "5 TanStack Charts D3 grammar recipes with shared tooltip & palette bindings",
      "Framework-agnostic public/r/ registry compatible with CLI and custom fetchers",
    ],
    tags: ["Charts", "Tokens"],
  },
  {
    version: "v1.2.0",
    date: "28 November 2026",
    title: "Visual App Builder & 12-Column Bento Grid",
    category: "Milestone",
    description:
      "Launched drag-and-drop Bento and App composition backed by coalesced undo/redo history and five export targets including static HTML+CSS.",
    items: [
      "Blank Page blueprint slots with direct drag-from-palette placement",
      "Live virtualized miniature previews across every Studio component and chart",
    ],
    tags: ["Bento", "Export"],
  },
]

/**
 * Clean vertical timeline Changelog block normalized from _ops/changelog1.tsx.
 * Zero external CDN dependencies; uses live theme tokens and procedural artwork.
 */
export function ChangelogBlock({
  heading = "Changelog",
  description = "Latest releases, primitives, and design system improvements.",
  entries = DEFAULT_ENTRIES,
  className,
}: ChangelogBlockProps) {
  return (
    <section
      className={cn(
        "border-border bg-card w-full rounded-[var(--ui-radius-panel)] border px-6 py-8 md:px-10 md:py-10",
        className,
      )}
    >
      <div className="max-w-3xl">
        <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">{heading}</h2>
        <p className="text-muted-foreground mt-2 text-sm md:text-base">{description}</p>
      </div>

      <div className="mt-10 space-y-12">
        {entries.map((entry) => (
          <article
            key={entry.version}
            className="border-border relative flex flex-col gap-4 border-t pt-8 first:border-t-0 first:pt-0 md:flex-row md:gap-12"
          >
            <div className="flex h-min shrink-0 flex-row items-center gap-3 md:sticky md:top-6 md:w-48 md:flex-col md:items-start md:gap-1.5">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="font-mono text-xs">
                  {entry.version}
                </Badge>
                <Badge variant="outline" className="text-[10px]">
                  {entry.category}
                </Badge>
              </div>
              <time className="text-muted-foreground text-xs font-medium">{entry.date}</time>
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-heading text-lg font-semibold tracking-tight md:text-xl">
                {entry.title}
              </h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                {entry.description}
              </p>

              {entry.items && entry.items.length > 0 ? (
                <ul className="text-muted-foreground mt-4 ml-4 space-y-1.5 text-sm">
                  {entry.items.map((bullet) => (
                    <li key={bullet} className="list-disc leading-relaxed">
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}

              {entry.artwork ? (
                <figure className="mt-6 overflow-hidden rounded-[var(--ui-radius-panel)] border border-border">
                  <div className="aspect-[21/9] w-full">
                    <MediaArtwork
                      pattern={entry.artwork.pattern}
                      toneIndex={entry.artwork.toneIndex}
                    />
                  </div>
                  <figcaption className="border-border bg-muted/30 text-muted-foreground border-t px-3 py-1.5 text-[11px]">
                    {entry.artwork.caption}
                  </figcaption>
                </figure>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(entry.tags ?? []).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-[10px]">
                      {tag}
                    </Badge>
                  ))}
                </div>
                {entry.ctaLabel ? (
                  <Button type="button" variant="ghost" size="xs" className="gap-1 text-xs">
                    {entry.ctaLabel}
                    <ArrowUpRight className="size-3.5" />
                  </Button>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
