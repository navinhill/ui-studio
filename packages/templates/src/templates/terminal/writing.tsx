"use client"

import * as React from "react"
import { HoverLift, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { WindowFrame } from "../../harvested/index.ts"
import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { TerminalArticle } from "./content.ts"

export function TerminalWritingPage() {
  const { content, onNavigate } = useTemplate()
  const articles = slotList<TerminalArticle>(content, "writing.articles")
  const lead = articles[0]

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <Reveal variant="up" trigger="mount" duration={0.65}>
        <WindowFrame
          title="writing — essays & notes"
          onClose={onNavigate ? () => onNavigate("/") : undefined}
        >
          <div className="space-y-8 p-5 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
              <div className="max-w-2xl space-y-2">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  ~/writing ({articles.length} essays)
                </p>
                <h1 className="font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                  <Slot id="writing.title" />
                </h1>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  <Slot id="writing.subtitle" />
                </p>
              </div>
              <TemplateLink
                href="/"
                className="rounded-[var(--ui-radius-control)] border border-border bg-background px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:bg-muted"
              >
                ← Desktop
              </TemplateLink>
            </div>

            {lead ? (
              <TemplateLink
                href={`/writing/${lead.slug}`}
                className="group grid grid-cols-1 gap-6 overflow-hidden rounded-[var(--ui-radius-control)] border border-border bg-background p-4 transition-colors hover:border-foreground/30 md:grid-cols-12 md:p-5"
              >
                <div className="overflow-hidden rounded-[var(--ui-radius-control)] border border-border bg-muted md:col-span-6">
                  <Media
                    media={lead.cover}
                    priority
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="flex flex-col justify-between gap-4 md:col-span-6">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                      <span className="rounded-full bg-highlight px-2 py-0.5 text-[10px] font-medium text-highlight-foreground">
                        Latest
                      </span>
                      <span>{lead.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lead.readTime}</span>
                    </div>
                    <h2 className="font-display text-2xl font-medium leading-snug text-foreground">
                      {lead.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">{lead.excerpt}</p>
                  </div>
                  <span className="font-mono text-xs font-medium text-foreground">Open essay →</span>
                </div>
              </TemplateLink>
            ) : null}

            <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {articles.map((article, index) => (
                <StaggerItem key={article.slug}>
                  <HoverLift y={-2}>
                    <TemplateLink
                      href={`/writing/${article.slug}`}
                      className="flex h-full flex-col justify-between gap-4 rounded-[var(--ui-radius-control)] border border-border bg-background p-5 transition-colors hover:border-foreground/30"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                          <span>0{index + 1} · {article.date}</span>
                          <span>{article.readTime}</span>
                        </div>
                        <h3 className="font-display text-lg font-medium leading-snug text-foreground">
                          {article.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>
                      </div>
                      <span className="font-mono text-xs text-foreground">open {article.slug}.md →</span>
                    </TemplateLink>
                  </HoverLift>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </WindowFrame>
      </Reveal>
    </div>
  )
}
