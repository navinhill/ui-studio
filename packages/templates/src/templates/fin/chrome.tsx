"use client"

import { Slot, TemplateLink, useTemplate } from "../../react.tsx"

export function FinNav() {
  const { content } = useTemplate()
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex items-center gap-8">
          <TemplateLink href="/" className="font-heading text-xl font-bold tracking-tight text-foreground underline decoration-primary decoration-2 underline-offset-4">
            <Slot id="common.brand" />
          </TemplateLink>
          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            {content.nav.map((item) => (
              <TemplateLink key={item.href} href={item.href} className="transition-colors hover:text-foreground">
                {item.label}
              </TemplateLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <TemplateLink
            href="/#features"
            className="inline-flex h-9 items-center rounded-sm border border-border bg-card px-3.5 text-xs font-medium text-foreground hover:bg-muted"
          >
            <Slot id="common.loginLabel" />
          </TemplateLink>
          <TemplateLink
            href="/#cta"
            className="inline-flex h-9 items-center rounded-sm bg-primary px-4 text-xs font-medium text-primary-foreground hover:opacity-90"
          >
            <Slot id="common.primaryCta" />
          </TemplateLink>
        </div>
      </div>
    </header>
  )
}

export function FinFooter() {
  const { content } = useTemplate()
  return (
    <footer className="border-t border-border bg-secondary/45">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-12 sm:flex-row sm:items-center sm:px-8">
        <div>
          <p className="font-heading text-xl font-bold tracking-tight text-foreground">
            <Slot id="common.brand" />
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            <Slot id="footer.note" />
          </p>
        </div>
        <div className="flex flex-wrap gap-5 text-xs text-muted-foreground">
          {content.nav.map((item) => (
            <TemplateLink key={item.href} href={item.href} className="hover:text-foreground">
              {item.label}
            </TemplateLink>
          ))}
        </div>
      </div>
    </footer>
  )
}
