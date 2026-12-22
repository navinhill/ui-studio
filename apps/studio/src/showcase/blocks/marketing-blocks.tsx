import { useState } from "react"
import { ArrowRight, Check, Layers, Palette, Shield, Sparkles, Terminal, Zap } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { MediaArtwork } from "@/primitives/media/media-primitives"

const FEATURES = [
  {
    icon: Palette,
    title: "OKLCH Theme Engine",
    description: "Perceptually uniform palettes with automatic WCAG contrast ink calculation and zero-runtime CSS output.",
  },
  {
    icon: Layers,
    title: "Bottom-Up Primitives",
    description: "Base UI components, Pro DataTable, Media Lightbox, IDE tools, and MIT graph canvases in one namespace.",
  },
  {
    icon: Terminal,
    title: "Open-Code Registry",
    description: "Every primitive and block emits clean, framework-agnostic JSON payloads ready for CLI or custom build scripts.",
  },
  {
    icon: Zap,
    title: "Visual App & Bento Builders",
    description: "Drag-and-drop layouts with live previews, coalesced history, and five export targets including static HTML+CSS.",
  },
  {
    icon: Shield,
    title: "Zero Vendor Lock-In",
    description: "No Next.js router assumptions, no proprietary SaaS wrappers, and 100% MIT core dependencies.",
  },
  {
    icon: Sparkles,
    title: "AI & Workflow Ready",
    description: "Built-in streaming chat UI, reasoning traces, artifact previews, and interactive node automation canvases.",
  },
]

const TIERS = [
  {
    name: "Open Core",
    price: "$0",
    cadence: "forever",
    description: "All primitives, ThemeParams CSS, and the Open-Code Registry under MIT.",
    featured: false,
    bullets: ["60+ Base UI primitives", "EvilCharts + TanStack Charts", "Standalone CSS theme export"],
  },
  {
    name: "Studio Team",
    price: "$39",
    cadence: "/ seat / mo",
    description: "Shared theme workspaces, visual builders, and private registry publishing.",
    featured: true,
    bullets: ["Visual App & Bento Builders", "Custom private registry sync", "Multi-brand token presets", "Priority support"],
  },
  {
    name: "Enterprise",
    price: "Custom",
    cadence: "annual",
    description: "Dedicated design system governance, SSO, and custom component migrations.",
    featured: false,
    bullets: ["Unlimited brand themes", "Audit logs & SAML SSO", "Dedicated architecture reviews"],
  },
]

/**
 * Marketing Sections Suite absorbed & cleaned from studio-admin/packages/ui/src/studio/marketing/*.
 * Zero Next.js / next-intl / Makerkit dependencies.
 */
export function MarketingSectionsSuite() {
  const [email, setEmail] = useState("")
  const [subscribed, setSubscribed] = useState(false)

  return (
    <div className="flex w-full flex-col gap-10">
      {/* Hero Section */}
      <section className="border-border bg-card relative overflow-hidden rounded-[var(--ui-radius-panel)] border px-6 py-12 md:px-12 md:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col items-start gap-4">
            <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1">
              <Sparkles className="text-primary size-3" /> ui-studio v1.4 Open Architecture
            </Badge>
            <h2 className="font-heading text-3xl font-semibold tracking-tight md:text-5xl">
              Build production apps from one unified design system.
            </h2>
            <p className="text-muted-foreground max-w-xl text-sm leading-relaxed md:text-base">
              Primitives, charts, shells, full workspace apps, and drag-and-drop builders — all governed by a single OKLCH theme contract.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button type="button" className="gap-1.5">
                Launch App Builder <ArrowRight className="size-4" />
              </Button>
              <Button type="button" variant="outline">
                Browse Open Registry
              </Button>
            </div>
          </div>
          <div className="aspect-[16/11] w-full overflow-hidden rounded-[var(--ui-radius-panel)] border border-border shadow-[var(--shadow-sm)]">
            <MediaArtwork pattern="mesh" toneIndex={2} />
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="flex flex-col gap-5">
        <div className="max-w-2xl">
          <Badge variant="outline">Architecture</Badge>
          <h3 className="font-heading mt-2 text-2xl font-semibold tracking-tight">
            Everything needed to ship cohesive software
          </h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Layered bottom-up from primitives to blocks, shells, and full applications.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon
            return (
              <Card key={feat.title} className="flex flex-col justify-between">
                <CardHeader className="pb-2">
                  <div className="bg-primary/10 text-primary mb-2 flex size-9 items-center justify-center rounded-[var(--ui-radius-control)]">
                    <Icon className="size-4" />
                  </div>
                  <CardTitle className="text-base">{feat.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-xs leading-relaxed">
                  {feat.description}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Pricing Tiers */}
      <section className="flex flex-col gap-5">
        <div className="text-center">
          <Badge variant="secondary">Transparent Licensing</Badge>
          <h3 className="font-heading mt-2 text-2xl font-semibold tracking-tight">
            Start open-source, scale across every team
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TIERS.map((tier) => (
            <Card
              key={tier.name}
              className={tier.featured ? "border-primary shadow-[var(--shadow-sm)]" : ""}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">{tier.name}</CardTitle>
                  {tier.featured ? <Badge>Most popular</Badge> : null}
                </div>
                <div className="flex items-baseline gap-1 pt-2">
                  <span className="font-heading text-3xl font-semibold">{tier.price}</span>
                  <span className="text-muted-foreground text-xs">{tier.cadence}</span>
                </div>
                <CardDescription className="text-xs">{tier.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-xs">
                {tier.bullets.map((b) => (
                  <div key={b} className="flex items-center gap-2">
                    <Check className="text-primary size-3.5 shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </CardContent>
              <CardFooter>
                <Button type="button" variant={tier.featured ? "default" : "outline"} className="w-full">
                  Get started with {tier.name}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {/* Newsletter CTA + Footer */}
      <section className="border-border bg-card flex flex-col gap-6 rounded-[var(--ui-radius-panel)] border p-6 md:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h3 className="font-heading text-lg font-semibold">Stay ahead of each release</h3>
            <p className="text-muted-foreground text-xs">
              Monthly changelog covering new primitives, chart adapters, and builder exports.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!email.trim()) return
              setSubscribed(true)
              setEmail("")
            }}
            className="flex w-full max-w-sm items-center gap-2"
          >
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="h-9 text-xs"
            />
            <Button type="submit" size="sm" className="shrink-0">
              {subscribed ? "Subscribed" : "Subscribe"}
            </Button>
          </form>
        </div>

        <Separator />

        <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-4 text-xs">
          <span className="font-heading font-semibold text-foreground">ui-studio</span>
          <div className="flex flex-wrap gap-4">
            <span>Primitives</span>
            <span>Charts</span>
            <span>Shells</span>
            <span>Builders</span>
            <span>MIT License</span>
          </div>
        </div>
      </section>
    </div>
  )
}
