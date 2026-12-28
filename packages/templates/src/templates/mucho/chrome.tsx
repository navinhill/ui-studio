"use client"

import * as React from "react"
import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList } from "../../slots.ts"

export function MuchoNav() {
  const { content } = useTemplate()
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <TemplateLink
          href="/"
          className="font-heading text-2xl font-black tracking-tight text-primary transition-opacity hover:opacity-85"
        >
          <Slot id="common.brand" />
        </TemplateLink>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 text-xs font-bold tracking-[0.14em] uppercase text-foreground/80 md:flex"
        >
          {content.nav.map((item) => (
            <TemplateLink key={item.href} href={item.href} className="transition-colors hover:text-primary">
              {item.label}
            </TemplateLink>
          ))}
        </nav>

        <TemplateLink
          href="/#locations"
          className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-xs font-bold tracking-[0.12em] uppercase text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Slot id="common.orderCta" />
        </TemplateLink>
      </div>
    </header>
  )
}

export function MuchoFooter() {
  const { content } = useTemplate()
  const connectLinks = slotList<{ label: string; href: string }>(content, "footer.connectLinks")
  const categories = slotList<string>(content, "home.menu.categories")

  return (
    <footer className="border-t border-border bg-foreground text-background">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-1">
            <TemplateLink href="/" className="font-heading text-3xl font-black tracking-tight text-background">
              <Slot id="common.brand" />
            </TemplateLink>
            <p className="text-sm text-background/75">
              <Slot id="footer.tagline" />
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-[0.16em] uppercase text-background/60">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {content.nav.map((item) => (
                <li key={item.href}>
                  <TemplateLink href={item.href} className="text-background/85 transition-colors hover:text-background">
                    {item.label}
                  </TemplateLink>
                </li>
              ))}
              <li>
                <TemplateLink href="/#taco-tuesday" className="text-background/85 transition-colors hover:text-background">
                  Taco Tuesday
                </TemplateLink>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-[0.16em] uppercase text-background/60">Menu</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat}>
                  <TemplateLink href="/#menu" className="text-background/85 transition-colors hover:text-background">
                    {cat}
                  </TemplateLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-[0.16em] uppercase text-background/60">Connect</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {connectLinks.map((link) => (
                <li key={link.label}>
                  <TemplateLink href={link.href} className="text-background/85 transition-colors hover:text-background">
                    {link.label}
                  </TemplateLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-background/15 pt-6 text-xs text-background/70 sm:flex-row">
          <p>
            <Slot id="footer.copyright" />
          </p>
          <div className="flex items-center gap-4">
            <TemplateLink href="/legal/privacy-policy" className="transition-colors hover:text-background">
              <Slot id="footer.privacyLabel" />
            </TemplateLink>
            <span aria-hidden="true">|</span>
            <TemplateLink href="/legal/terms-and-conditions" className="transition-colors hover:text-background">
              <Slot id="footer.termsLabel" />
            </TemplateLink>
          </div>
        </div>
      </div>
    </footer>
  )
}
