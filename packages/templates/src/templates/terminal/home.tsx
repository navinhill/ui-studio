"use client"

import * as React from "react"
import { HoverLift, Reveal, Stagger, StaggerItem } from "@navin_hill/ui-studio-motion/react"

import { WindowFrame } from "../../harvested/index.ts"
import { Media, Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotString } from "../../slots.ts"
import type {
  TerminalArticle,
  TerminalClientItem,
  TerminalEraItem,
  TerminalHistoryItem,
  TerminalPhotoItem,
  TerminalProjectItem,
} from "./content.ts"

export function TerminalHomePage() {
  const { content } = useTemplate()
  const projects = slotList<TerminalProjectItem>(content, "home.work.items")
  const photos = slotList<TerminalPhotoItem>(content, "home.photos.items")
  const history = slotList<TerminalHistoryItem>(content, "home.history.items")
  const eras = slotList<TerminalEraItem>(content, "home.eras.items")
  const partners = slotList<TerminalClientItem>(content, "home.partners.items")
  const articles = slotList<TerminalArticle>(content, "writing.articles")
  const windowTitle = slotString(content, "home.window.title", "zac — desktop — workspace")

  const [selectedProjectId, setSelectedProjectId] = React.useState<string>(() => projects[0]?.id ?? "")
  const [selectedEraId, setSelectedEraId] = React.useState<string>(() => eras[0]?.id ?? "now")
  const [inquirySent, setInquirySent] = React.useState(false)
  const [inquiryName, setInquiryName] = React.useState("")
  const [inquiryBrand, setInquiryBrand] = React.useState("")
  const [inquiryTopic, setInquiryTopic] = React.useState("")

  const activeProject = projects.find((item) => item.id === selectedProjectId) ?? projects[0]
  const activeEra = eras.find((item) => item.id === selectedEraId) ?? eras[0]

  const handleInquirySubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!inquiryName.trim() || !inquiryBrand.trim()) return
    setInquirySent(true)
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6 sm:py-14">
      {/* Desktop Intro + Primary macOS Finder Window */}
      <section aria-labelledby="terminal-hero-heading" className="flex flex-col gap-8">
        <Reveal variant="up" trigger="mount" duration={0.7}>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                <Slot id="home.hero.eyebrow" />
              </p>
              <h1
                id="terminal-hero-heading"
                className="font-display text-4xl font-medium tracking-tight text-foreground sm:text-5xl"
              >
                <Slot id="home.hero.headline" />
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                <Slot id="home.hero.lead" />
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <TemplateLink
                href="/writing"
                className="inline-flex items-center gap-2 rounded-[var(--ui-radius-control)] bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Read essays ({articles.length})
              </TemplateLink>
              <TemplateLink
                href="/#contact"
                className="inline-flex items-center gap-2 rounded-[var(--ui-radius-control)] border border-border bg-card px-4 py-2 font-mono text-xs text-foreground transition-colors hover:bg-muted"
              >
                Partner inquiry
              </TemplateLink>
            </div>
          </div>
        </Reveal>

        <Reveal variant="up" trigger="mount" delay={0.1} duration={0.75}>
          <div id="work" className="scroll-mt-16">
            <WindowFrame title={windowTitle}>
              <div className="grid min-h-[460px] grid-cols-1 md:grid-cols-[240px_1fr]">
                {/* Finder Sidebar */}
                <aside className="flex flex-col justify-between border-b border-border bg-muted/35 p-3 md:border-b-0 md:border-r">
                  <div className="space-y-4">
                    <div>
                      <div className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        Folders
                      </div>
                      <ul className="space-y-1">
                        {projects.map((item) => {
                          const selected = activeProject?.id === item.id
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => setSelectedProjectId(item.id)}
                                className={`flex w-full items-center justify-between rounded-[var(--ui-radius-control)] px-2.5 py-2 text-left text-xs transition-colors ${
                                  selected
                                    ? "bg-card font-medium text-foreground shadow-xs ring-1 ring-border"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                }`}
                              >
                                <span className="truncate">{item.name}</span>
                                <span className="font-mono text-[10px] text-muted-foreground">{item.meta}</span>
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </div>

                    <div className="border-t border-border pt-3">
                      <div className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        Shortcuts
                      </div>
                      <div className="flex flex-col gap-1">
                        <TemplateLink
                          href="/writing"
                          className="flex items-center justify-between rounded-[var(--ui-radius-control)] px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <span>Writing Desk</span>
                          <span className="font-mono text-[10px]">{articles.length} files</span>
                        </TemplateLink>
                        <TemplateLink
                          href="/404"
                          className="flex items-center justify-between rounded-[var(--ui-radius-control)] px-2.5 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <span>zsh — 404</span>
                          <span className="text-[10px]">tty</span>
                        </TemplateLink>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 hidden border-t border-border pt-3 font-mono text-[11px] leading-relaxed text-muted-foreground md:block">
                    <Slot id="brand.name" /> · <Slot id="brand.role" />
                  </div>
                </aside>

                {/* Active Folder Dossier */}
                {activeProject ? (
                  <div className="flex flex-col justify-between gap-6 p-5 sm:p-7">
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                            <span>{activeProject.kind}</span>
                            <span aria-hidden="true">/</span>
                            <span>{activeProject.role}</span>
                          </div>
                          <h2 className="font-display text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
                            {activeProject.name}
                          </h2>
                        </div>
                        <span className="rounded-full bg-highlight px-3 py-1 font-mono text-[11px] font-medium text-highlight-foreground">
                          {activeProject.meta}
                        </span>
                      </div>

                      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {activeProject.blurb}
                      </p>

                      {activeProject.image ? (
                        <div className="overflow-hidden rounded-[var(--ui-radius-control)] border border-border bg-muted">
                          <Media
                            media={activeProject.image}
                            priority
                            sizes="(max-width: 768px) 100vw, 720px"
                            className="aspect-[16/10] w-full object-cover"
                          />
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                      <div className="flex flex-wrap gap-2">
                        {activeProject.highlights.map((item) => (
                          <span
                            key={item}
                            className="rounded-[var(--ui-radius-control)] border border-border bg-secondary px-2.5 py-1 font-mono text-[11px] text-secondary-foreground"
                          >
                            {item}
                          </span>
                        ))}
                      </div>

                      {activeProject.href ? (
                        <TemplateLink
                          href={activeProject.href}
                          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-75"
                        >
                          Open external →
                        </TemplateLink>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </WindowFrame>
          </div>
        </Reveal>
      </section>

      {/* Writing Desk Preview */}
      <section aria-labelledby="terminal-writing-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">Writing</p>
            <h2 id="terminal-writing-heading" className="font-display text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              <Slot id="writing.title" />
            </h2>
          </div>
          <TemplateLink
            href="/writing"
            className="font-mono text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
          >
            Open all {articles.length} essays →
          </TemplateLink>
        </div>

        <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {articles.map((article) => (
            <StaggerItem key={article.slug}>
              <HoverLift y={-3}>
                <TemplateLink
                  href={`/writing/${article.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card transition-colors hover:border-foreground/30"
                >
                  <div className="overflow-hidden border-b border-border bg-muted">
                    <Media
                      media={article.cover}
                      sizes="(max-width: 768px) 100vw, 520px"
                      className="aspect-[5/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                        <span>{article.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readTime}</span>
                      </div>
                      <h3 className="font-display text-lg font-medium leading-snug text-foreground">
                        {article.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{article.excerpt}</p>
                    </div>
                    <span className="font-mono text-xs font-medium text-foreground">Read essay →</span>
                  </div>
                </TemplateLink>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Photography Contact Sheet Window */}
      <section aria-labelledby="terminal-photos-heading" className="space-y-5">
        <Reveal variant="up">
          <WindowFrame title="photography — contact-sheet">
            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="terminal-photos-heading" className="font-display text-xl font-medium text-foreground">
                    <Slot id="home.photos.title" />
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    <Slot id="home.photos.subtitle" />
                  </p>
                </div>
                <span className="font-mono text-xs text-muted-foreground">{photos.length} frames</span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {photos.map((photo) => (
                  <figure
                    key={photo.title}
                    className="overflow-hidden rounded-[var(--ui-radius-control)] border border-border bg-background"
                  >
                    <Media
                      media={photo.media}
                      sizes="(max-width: 640px) 100vw, 240px"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <figcaption className="flex items-center justify-between px-2.5 py-2 font-mono text-[10px] text-muted-foreground">
                      <span className="text-foreground">{photo.title}</span>
                      <span>{photo.camera}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </WindowFrame>
        </Reveal>
      </section>

      {/* Career History & Design Eras */}
      <section id="history" aria-labelledby="terminal-history-heading" className="scroll-mt-16 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Reveal variant="up" className="lg:col-span-7">
          <WindowFrame title="history — 2012..2026" className="h-full">
            <div className="space-y-4 p-5 sm:p-6">
              <div className="space-y-1">
                <h2 id="terminal-history-heading" className="font-display text-xl font-medium text-foreground">
                  <Slot id="home.history.title" />
                </h2>
                <p className="text-sm text-muted-foreground">
                  <Slot id="home.history.subtitle" />
                </p>
              </div>
              <ol className="divide-y divide-border">
                {history.map((row) => (
                  <li key={`${row.title}-${row.when}`} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between">
                    <div className="space-y-0.5">
                      <div className="text-sm font-medium text-foreground">{row.title}</div>
                      <p className="text-xs leading-relaxed text-muted-foreground">{row.text}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">{row.when}</span>
                  </li>
                ))}
              </ol>
            </div>
          </WindowFrame>
        </Reveal>

        <Reveal variant="up" delay={0.08} className="lg:col-span-5">
          <WindowFrame title="eras — interface-study" className="h-full">
            <div className="flex h-full flex-col justify-between gap-5 p-5 sm:p-6">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {eras.map((era) => {
                    const selected = activeEra?.id === era.id
                    return (
                      <button
                        key={era.id}
                        type="button"
                        onClick={() => setSelectedEraId(era.id)}
                        className={`rounded-[var(--ui-radius-control)] px-2.5 py-1 font-mono text-xs transition-colors ${
                          selected
                            ? "bg-primary text-primary-foreground"
                            : "border border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {era.mark}
                      </button>
                    )
                  })}
                </div>

                {activeEra ? (
                  <div className="space-y-3 rounded-[var(--ui-radius-control)] border border-border bg-background p-4">
                    <div className="font-mono text-xs text-muted-foreground">{activeEra.years}</div>
                    <h3 className="font-display text-xl font-medium text-foreground">{activeEra.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{activeEra.note}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {activeEra.traits.map((trait) => (
                        <span
                          key={trait}
                          className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] text-secondary-foreground"
                        >
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <p className="font-mono text-[11px] leading-relaxed text-muted-foreground">
                <Slot id="brand.bio" />
              </p>
            </div>
          </WindowFrame>
        </Reveal>
      </section>

      {/* Partners & Inquiry Window */}
      <section id="contact" aria-labelledby="terminal-partners-heading" className="scroll-mt-16">
        <Reveal variant="up">
          <WindowFrame title="partners — brand-inquiries">
            <div className="grid grid-cols-1 gap-8 p-5 sm:p-7 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="space-y-1">
                  <h2 id="terminal-partners-heading" className="font-display text-2xl font-medium text-foreground">
                    <Slot id="home.partners.title" />
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    <Slot id="home.partners.subtitle" />
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {partners.map((partner) => (
                    <TemplateLink
                      key={partner.name}
                      href={partner.url}
                      className="flex flex-col justify-between gap-2 rounded-[var(--ui-radius-control)] border border-border bg-background p-3 transition-colors hover:bg-muted"
                    >
                      <span className="text-sm font-medium text-foreground">{partner.name}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{partner.scope}</span>
                    </TemplateLink>
                  ))}
                </div>
              </div>

              <div className="rounded-[var(--ui-radius-control)] border border-border bg-background p-5 lg:col-span-5">
                {inquirySent ? (
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-foreground">
                      <span aria-hidden="true" className="size-2 rounded-full bg-highlight" />
                      Brief logged
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Thanks, {inquiryName}. Your partnership note for {inquiryBrand} is queued.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setInquirySent(false)
                        setInquiryName("")
                        setInquiryBrand("")
                        setInquiryTopic("")
                      }}
                      className="rounded-[var(--ui-radius-control)] border border-border bg-card px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:bg-muted"
                    >
                      Send another
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleInquirySubmit} className="space-y-3">
                    <div className="font-mono text-xs text-muted-foreground">$ partner-brief --new</div>
                    <div className="space-y-1">
                      <label htmlFor="terminal-name" className="block font-mono text-[11px] text-muted-foreground">
                        Your name
                      </label>
                      <input
                        id="terminal-name"
                        type="text"
                        required
                        value={inquiryName}
                        onChange={(e) => setInquiryName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full rounded-[var(--ui-radius-control)] border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="terminal-brand" className="block font-mono text-[11px] text-muted-foreground">
                        Brand
                      </label>
                      <input
                        id="terminal-brand"
                        type="text"
                        required
                        value={inquiryBrand}
                        onChange={(e) => setInquiryBrand(e.target.value)}
                        placeholder="Acme Design Tools"
                        className="w-full rounded-[var(--ui-radius-control)] border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="terminal-topic" className="block font-mono text-[11px] text-muted-foreground">
                        Launch or post topic
                      </label>
                      <input
                        id="terminal-topic"
                        type="text"
                        value={inquiryTopic}
                        onChange={(e) => setInquiryTopic(e.target.value)}
                        placeholder="Single post, launch demo, or thread"
                        className="w-full rounded-[var(--ui-radius-control)] border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-[var(--ui-radius-control)] bg-primary px-4 py-2 font-mono text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
                    >
                      Submit brief
                    </button>
                  </form>
                )}
              </div>
            </div>
          </WindowFrame>
        </Reveal>
      </section>
    </div>
  )
}
