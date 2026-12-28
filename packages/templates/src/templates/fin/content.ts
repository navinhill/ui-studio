import type { MediaRef, TemplateContent } from "../../schema.ts"
import { FIN_MANIFEST } from "./manifest.ts"

export interface FinHighlight {
  label: string
  value: string
}

export interface FinInfraStat {
  title: string
  detail: string
}

export interface FinFeatureCard {
  title: string
  description: string
  image: MediaRef
}

export interface FinFounder {
  name: string
  role: string
  bio: string
  image: MediaRef
}

export interface FinMetric {
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  label: string
}

export interface FinTestimonial {
  quote: string
  author: string
  role: string
  avatar: MediaRef
}

export interface FinImpactRow {
  rank: string
  metric: string
  detail: string
}

const img = (src: string, alt: string): MediaRef => ({ media: "image", src, alt, status: "optimized-reference" })

export const FIN_CONTENT: TemplateContent = {
  nav: FIN_MANIFEST.nav,
  slots: {
    "common.brand": "Fin",
    "common.loginLabel": "Login",
    "common.primaryCta": "Get Free Trial",

    "home.hero.eyebrow": "Web Design & Development Service",
    "home.hero.titleLead": "A landing page your visitors",
    "home.hero.titleAccent": "will actually remember",
    "home.hero.body":
      "We design and build fully responsive, modern landing pages that look sharp on every screen crafted for clarity, speed, and results.",
    "home.hero.cta": "Get Free Trial →",
    "home.hero.highlights": [
      { label: "Accessible", value: "Starts free" },
      { label: "Worked with", value: "Big 4s and 5 Unicorns" },
      { label: "Trusted by", value: "Design X community" },
    ] satisfies FinHighlight[],

    "home.logos.items": [
      "Acme Corp",
      "45 Degrees",
      "AlphaWave",
      "Quixotic",
      "Alt+Shift",
      "Biosynthesia",
      "BuildingBlocks",
    ],

    "home.infra.eyebrow": "Connected Systems",
    "home.infra.heading": "Modern infrastructure for moving money",
    "home.infra.body": "Trusted by companies scaling across markets and millions of transactions.",
    "home.infra.cta": "Get Started",
    "home.infra.storyTitle": "A global company unifies payment",
    "home.infra.storyBody": "Enabling commerce without borders with instant settlement and transparent routing.",
    "home.infra.stats": [
      { title: "50million+ active users", detail: "Active users across 6+ continents" },
      { title: "Presence in 100+ countries", detail: "Connecting businesses across 100+ countries" },
      { title: "Fortune 500 customers served", detail: "Enterprise-grade reliability and audit trails" },
    ] satisfies FinInfraStat[],

    "home.features.eyebrow": "Features",
    "home.features.heading": "Everything in one place, nothing in the way",
    "home.features.body":
      "Clear data, smart layout, zero clutter. Everything your team needs to stay on top of performance and make faster, better-informed decisions, all from one view.",
    "home.features.banner": "Build faster, think clearer, deliver better. Less complexity. More momentum.",
    "home.features.cta": "Book Demo",
    "home.features.cards": [
      {
        title: "Intelligent Automation",
        description:
          "Build workflows that run themselves. From task assignment to approval chains, automate the processes that drain your team’s time.",
        image: img("screen-automation.png", "Intelligent automation workflow interface"),
      },
      {
        title: "Live Performance Insights",
        description:
          "Turn raw data into clear direction. Real-time dashboards give you a full picture of what’s working.",
        image: img("screen-insights.png", "Real-time performance analytics dashboard"),
      },
      {
        title: "Built for Teamwork",
        description:
          "Collaboration shouldn’t feel like coordination overhead. Shared tools, live updates and contextual comments keep everyone aligned.",
        image: img("screen-teamwork.png", "Collaborative team workspace view"),
      },
    ] satisfies FinFeatureCard[],

    "home.founders.eyebrow": "From the Founders",
    "home.founders.heading": "The Visionary Behind the Mission",
    "home.founders.people": [
      {
        name: "Alex Morgan",
        role: "Co-founder · Product Design",
        bio: "Alex brings 10+ years of product design experience across fintech, healthtech, and SaaS. He believes design is the most powerful business tool.",
        image: img("founder-alex.png", "Portrait of Alex Morgan"),
      },
      {
        name: "Cindrella",
        role: "Co-founder · Systems & UX",
        bio: "Cindrella is a systems thinker with an artist’s eye. With a background in psychology and UX research, she ensures every product feels human.",
        image: img("founder-cindrella.png", "Portrait of Cindrella"),
      },
    ] satisfies FinFounder[],

    "home.testimonials.eyebrow": "Testimonials",
    "home.testimonials.heading": "Users. Backed by Results.",
    "home.testimonials.cta": "Try Fin",
    "home.testimonials.metrics": [
      { value: 40, prefix: "$", suffix: "Mn", label: "Total funding raised" },
      { value: 4.8, decimals: 1, label: "Average product rating" },
      { value: 98, suffix: "%", label: "Customer retention rate" },
      { value: 3, suffix: "×", label: "Faster team workflows" },
      { value: 120, suffix: "K+", label: "Active users worldwide" },
    ] satisfies FinMetric[],
    "home.testimonials.items": [
      {
        quote:
          "We tried three tools before this one. Nothing stuck. Within the first week our team had stopped asking where things were and started actually getting things done.",
        author: "Charles Rosie",
        role: "Senior Designer",
        avatar: img("avatar-1.png", "Charles Rosie avatar"),
      },
      {
        quote:
          "Our finance and product squads share the exact same live dashboard now. Reviews take fifteen minutes instead of two days.",
        author: "Elena Vance",
        role: "VP Operations",
        avatar: img("avatar-2.png", "Elena Vance avatar"),
      },
      {
        quote:
          "Settlement visibility across every corridor gave us confidence to expand into twelve new markets in a single quarter.",
        author: "Marcus Chen",
        role: "Head of Platform",
        avatar: img("avatar-3.png", "Marcus Chen avatar"),
      },
      {
        quote:
          "Clean defaults, zero visual noise, and every workflow maps cleanly onto our existing stack.",
        author: "Nadia Okafor",
        role: "Staff Product Lead",
        avatar: img("avatar-4.png", "Nadia Okafor avatar"),
      },
    ] satisfies FinTestimonial[],

    "home.integrations.eyebrow": "Integrations",
    "home.integrations.heading": "Works With the Tools You Already Love",
    "home.integrations.body":
      "No switching, no learning curve. Fin plugs straight into your existing workflow, connecting seamlessly with the tools your team uses every day.",
    "home.integrations.cta": "Get Starter Version",
    "home.integrations.tools": [
      "Stripe",
      "Linear",
      "Slack",
      "GitHub",
      "PostHog",
      "Notion",
      "Cloudflare",
      "PostgreSQL",
    ],

    "home.numbers.eyebrow": "By the Numbers",
    "home.numbers.heading": "Results That Speak for Themselves",
    "home.numbers.body": "Every number tells a story of trust, hard work, and real impact delivered for our clients.",
    "home.numbers.rows": [
      { rank: "01", metric: "5x more faster", detail: "From idea to live production rollout with zero handoff drag." },
      { rank: "02", metric: "98% lovingness", detail: "Sustained satisfaction across enterprise and startup teams." },
      { rank: "03", metric: "30+ Countries", detail: "Cross-border rails active across Americas, EMEA, and APAC." },
      { rank: "04", metric: "10M+ Fundings", detail: "Backed by operators building modern financial infrastructure." },
      { rank: "05", metric: "60% Savings", detail: "Lower reconciliation overhead and automated reporting." },
    ] satisfies FinImpactRow[],

    "home.cta.heading": "Ready to ship a sharper product surface?",
    "home.cta.body": "Start free and connect your team in minutes.",
    "home.cta.primary": "Get Free Trial",
    "home.cta.secondary": "Book Demo",

    "notFound.code": "404",
    "notFound.heading": "Page not found",
    "notFound.body": "The page you requested does not exist.",
    "notFound.cta": "Return home",

    "footer.note": "Fin · Modern infrastructure for moving money and building sharper web products.",
  },
}
