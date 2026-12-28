"use client"

import { useState } from "react"
import { slotList } from "@navin_hill/ui-studio-templates"
import {
  TERMINAL_CONTENT,
  TERMINAL_MANIFEST,
  TERMINAL_PAGE_TITLES,
  TerminalTemplate,
  resolveTerminalRoute,
  terminalDefaultSlug,
  type TerminalPageId,
} from "@navin_hill/ui-studio-templates/terminal"
import { TemplateDemoChrome } from "./template-demo-chrome"

const PAGE_ORDER: TerminalPageId[] = ["home", "writing", "article", "not-found"]
const PAGES = PAGE_ORDER.map((id) => ({ id, label: TERMINAL_PAGE_TITLES[id] }))

const DETAIL_OPTIONS: Partial<Record<TerminalPageId, Array<{ value: string; label: string }>>> = {
  article: slotList<{ slug: string; title: string }>(TERMINAL_CONTENT, "writing.articles").map((item) => ({
    value: item.slug,
    label: item.title,
  })),
}

export function TerminalTemplateDemo() {
  const [page, setPage] = useState<TerminalPageId>("home")
  const [slug, setSlug] = useState<string | undefined>(() => terminalDefaultSlug("home"))
  const detailOptions = DETAIL_OPTIONS[page]

  const selectPage = (next: TerminalPageId) => {
    setPage(next)
    setSlug(terminalDefaultSlug(next))
  }

  const handleNavigate = (href: string) => {
    const next = resolveTerminalRoute(href, TERMINAL_CONTENT)
    setPage(next.page)
    setSlug(next.slug ?? terminalDefaultSlug(next.page))
  }

  return (
    <TemplateDemoChrome
      slug={TERMINAL_MANIFEST.slug}
      pages={PAGES}
      activePage={page}
      onSelectPage={selectPage}
      detailOptions={detailOptions}
      activeDetail={slug}
      onSelectDetail={setSlug}
      suggestedPreset={TERMINAL_MANIFEST.suggestedPreset}
      provenance={TERMINAL_MANIFEST.provenance}
    >
      <TerminalTemplate page={page} slug={slug} onNavigate={handleNavigate} />
    </TemplateDemoChrome>
  )
}

export default TerminalTemplateDemo
