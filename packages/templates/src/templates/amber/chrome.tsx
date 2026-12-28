"use client"

import * as React from "react"
import { Slot, TemplateLink, useTemplate } from "../../react.tsx"
import { slotList, slotString } from "../../slots.ts"
import type { AmberSocialLink } from "./content.ts"

function useLosAngelesClock() {
  const [time, setTime] = React.useState("")
  React.useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Los_Angeles",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date())
    setTime(format())
    const id = window.setInterval(() => setTime(format()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  return time
}

export function AmberNav({ activePage }: { activePage: string }) {
  const { content } = useTemplate()
  const [open, setOpen] = React.useState(false)
  const laTime = useLosAngelesClock()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6 sm:px-10">
        <TemplateLink
          href="/"
          className="font-heading text-xl font-medium uppercase tracking-[0.06em] text-foreground transition-opacity hover:opacity-75"
        >
          <Slot id="brand.name" fallback="Amber Films" />
        </TemplateLink>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {content.nav.map((item) => {
            const isActive =
              (item.href === "/" && activePage === "home") ||
              (item.href === "/projects" && (activePage === "projects" || activePage === "project-detail")) ||
              (item.href === "/about" && activePage === "about") ||
              (item.href === "/contact" && activePage === "contact")
            return (
              <TemplateLink
                key={item.href}
                href={item.href}
                className={`text-xs uppercase tracking-[0.14em] transition-colors ${
                  isActive ? "text-foreground underline underline-offset-8" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </TemplateLink>
            )
          })}
        </nav>

        <div className="hidden items-center gap-3 font-mono text-xs text-muted-foreground md:flex">
          <span className="inline-block size-1.5 rounded-full bg-highlight" aria-hidden="true" />
          <span>LA {laTime || "10:00 AM"}</span>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle menu"
          className="rounded-sm border border-border px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-foreground md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border bg-background px-6 py-6 md:hidden">
          <nav className="flex flex-col gap-4">
            {content.nav.map((item) => (
              <TemplateLink
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="font-heading text-3xl uppercase tracking-wide text-foreground"
              >
                {item.label}
              </TemplateLink>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  )
}

export function AmberFooter() {
  const { content } = useTemplate()
  const socials = slotList<AmberSocialLink>(content, "brand.socials")
  const email = slotString(content, "brand.email")

  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="mx-auto max-w-[1400px] px-6 py-16 sm:px-10 sm:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="font-heading text-[clamp(3.2rem,8vw,6.5rem)] uppercase leading-[0.88] tracking-tight text-foreground">
              <Slot id="brand.wordmark" fallback="AMBER STUDIO" />
            </p>
            <p className="mt-4 max-w-md text-sm text-muted-foreground">
              <Slot id="brand.tagline" /> · <Slot id="brand.location" />
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Studio</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {content.nav.map((item) => (
                  <li key={item.href}>
                    <TemplateLink href={item.href} className="text-foreground transition-colors hover:text-muted-foreground">
                      {item.label}
                    </TemplateLink>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Connect</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {socials.map((s) => (
                  <li key={s.label}>
                    <TemplateLink href={s.href} className="text-foreground transition-colors hover:text-muted-foreground">
                      {s.label}
                    </TemplateLink>
                  </li>
                ))}
                {email ? (
                  <li className="pt-2">
                    <a
                      href={`mailto:${email}`}
                      className="font-mono text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                    >
                      {email}
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-4 border-t border-border pt-6 font-mono text-xs text-muted-foreground sm:flex-row">
          <Slot id="brand.copyright" />
          <Slot id="brand.location" />
        </div>
      </div>
    </footer>
  )
}
