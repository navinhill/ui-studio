"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { WindowFrame } from "../../harvested/index.ts"
import { Media, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"
import type { TerminalArticle } from "./content.ts"

export function TerminalArticlePage({ article }: { article: TerminalArticle }) {
  const { content, onNavigate } = useTemplate()
  const articles = slotList<TerminalArticle>(content, "writing.articles")
  const index = articles.findIndex((item) => item.slug === article.slug)
  const prev = index > 0 ? articles[index - 1] : articles[articles.length - 1]
  const next = index >= 0 && index < articles.length - 1 ? articles[index + 1] : articles[0]

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Reveal variant="up" trigger="mount" duration={0.65}>
        <WindowFrame
          title={`writing/${article.slug}.md`}
          onClose={onNavigate ? () => onNavigate("/writing") : undefined}
        >
          <article className="space-y-8 p-5 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
              <TemplateLink
                href="/writing"
                className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                ← Back to Writing Desk
              </TemplateLink>
              <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <span>{article.date}</span>
                <span aria-hidden="true">·</span>
                <span>{article.readTime}</span>
              </div>
            </div>

            <header className="space-y-4">
              <h1 className="font-display text-3xl font-medium leading-tight tracking-tight text-foreground sm:text-4xl">
                {article.title}
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">{article.excerpt}</p>
            </header>

            <div className="overflow-hidden rounded-[var(--ui-radius-control)] border border-border bg-muted">
              <Media
                media={article.cover}
                priority
                sizes="(max-width: 768px) 100vw, 800px"
                className="aspect-[5/2] w-full object-cover"
              />
            </div>

            <div className="space-y-5 text-base leading-relaxed text-foreground/90">
              {article.intro.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="space-y-8 border-t border-border pt-8">
              {article.sections.map((section) => (
                <section key={section.heading} className="space-y-4">
                  <h2 className="font-display text-xl font-medium tracking-tight text-foreground sm:text-2xl">
                    {section.heading}
                  </h2>
                  {section.quote ? (
                    <blockquote className="rounded-[var(--ui-radius-control)] border-l-2 border-highlight bg-muted/50 px-4 py-3 text-sm italic leading-relaxed text-foreground">
                      {section.quote}
                    </blockquote>
                  ) : null}
                  {section.paragraphs.map((para, pIdx) => (
                    <p key={pIdx} className="text-base leading-relaxed text-muted-foreground">
                      {para}
                    </p>
                  ))}
                </section>
              ))}
            </div>

            <nav
              aria-label="Essay pagination"
              className="grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-2"
            >
              {prev && prev.slug !== article.slug ? (
                <TemplateLink
                  href={`/writing/${prev.slug}`}
                  className="flex flex-col gap-1 rounded-[var(--ui-radius-control)] border border-border bg-background p-4 transition-colors hover:bg-muted"
                >
                  <span className="font-mono text-[11px] text-muted-foreground">← Previous</span>
                  <span className="text-sm font-medium text-foreground">{prev.title}</span>
                </TemplateLink>
              ) : null}
              {next && next.slug !== article.slug ? (
                <TemplateLink
                  href={`/writing/${next.slug}`}
                  className="flex flex-col gap-1 rounded-[var(--ui-radius-control)] border border-border bg-background p-4 text-left transition-colors hover:bg-muted sm:text-right"
                >
                  <span className="font-mono text-[11px] text-muted-foreground">Next →</span>
                  <span className="text-sm font-medium text-foreground">{next.title}</span>
                </TemplateLink>
              ) : null}
            </nav>
          </article>
        </WindowFrame>
      </Reveal>
    </div>
  )
}
