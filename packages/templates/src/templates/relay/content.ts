import type { MediaRef, TemplateContent } from "../../schema.ts"

/* ---------------------------------------------------------- slot shapes */

export interface RelayLink {
  label: string
  href: string
}

/**
 * Pastel tone vocabulary mapped to semantic tokens in chrome.tsx:
 * brand = pale lime (secondary), soft = sky (chart-3), neutral = peach (chart-2),
 * blush = blush pink (chart-4), muted = neutral grey (muted).
 */
export type RelayTone = "brand" | "soft" | "neutral" | "blush" | "muted"
export type RelayStatus = "todo" | "progress" | "done"
export type RelayMenuIcon = "inbox" | "calendar" | "dashboard" | "users"

export interface RelayBenefitCard {
  title: string
  body: string
}

export interface RelayLaunchRow {
  label: string
  /** Bar width as a percentage of the track (0–100). */
  width: number
  tone: RelayTone
}

export interface RelayLaunchVisual {
  title: string
  badge: string
  rows: RelayLaunchRow[]
}

export interface RelayComment {
  initials: string
  name: string
  time: string
  text: string
  tone: RelayTone
}

export interface RelayDiscussionVisual {
  title: string
  comments: RelayComment[]
  reply: string
}

export interface RelayHealthStat {
  value: string
  label: string
  tone: RelayTone
}

export interface RelayHealthVisual {
  title: string
  /** Completion percentage rendered with the Counter recipe. */
  value: number
  badge: string
  caption: string
  stats: RelayHealthStat[]
}

export interface RelayFeature<Visual> {
  label: string
  title: string
  body: string
  visual: Visual
}

export interface RelayTask {
  title: string
  tag: string
  tagTone: RelayTone
  due: string
  owner: string
  ownerTone: RelayTone
}

export interface RelayColumn {
  status: RelayStatus
  label: string
  tasks: RelayTask[]
}

export interface RelayMenuEntry {
  icon: RelayMenuIcon
  label: string
  active?: boolean
}

export interface RelayProjectEntry {
  label: string
  tone: RelayTone
}

export interface RelayMember {
  initials: string
  tone: RelayTone
}

/** Timeline row geometry — `start` and `span` are percentages of the sprint track (0–100). */
export interface RelaySprintRow {
  label: string
  start: number
  span: number
  tone: RelayTone
}

/** Everything inside the interactive workspace preview (sidebar, project header, Board / List / Timeline views). */
export interface RelayWorkspace {
  workspace: { initial: string; name: string; kind: string }
  menu: RelayMenuEntry[]
  projectsLabel: string
  projects: RelayProjectEntry[]
  breadcrumb: string
  title: string
  members: RelayMember[]
  sampleBadge: string
  tabs: { board: string; list: string; timeline: string }
  columns: RelayColumn[]
  statusLabels: Record<RelayStatus, string>
  listHeaders: { task: string; status: string; due: string; owner: string }
  timeline: { title: string; range: string; taskHeader: string; days: string[]; rows: RelaySprintRow[] }
}

export interface RelayPlan {
  name: string
  price: string
  period: string
  description: string
  features: string[]
  cta: RelayLink
  featured?: boolean
  badge?: string
}

export interface RelayFaq {
  q: string
  a: string
}

export interface RelayCta {
  title: string
  body: string
  cta: RelayLink
}

export interface RelayFooterColumn {
  title: string
  links: RelayLink[]
}

export interface RelayNotFound {
  code: string
  title: string
  body: string
  cta: RelayLink
}

const img = (src: string, alt: string): MediaRef => ({ media: "image", src, alt })

/* --------------------------------------------------------------- content */

/**
 * Replaceable content extracted from the rebuilt Relay site (desktop, tablet and phone breakpoints).
 * Copy is verbatim from the oracle; media `src` values resolve against the manifest's `assetBase`
 * (`/templates/relay` by default). The home page renders no photography — the hero product preview is a
 * live DOM mockup — so the archive's four source images live here as meta / canonical reference media.
 */
export const RELAY_CONTENT: TemplateContent = {
  nav: [
    { label: "Product", href: "#product" },
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ],
  slots: {
    /* ------------------------------------------------------------- brand */
    "brand.name": "relay.",
    "brand.href": "#top",
    "brand.homeLabel": "Relay home",

    /* --------------------------------------------------------------- nav */
    "nav.cta": { label: "Explore Relay", href: "#pricing" },

    /* -------------------------------------------------------------- hero */
    "home.hero.label": "The workspace for moving teams",
    "home.hero.title": "Make work move.",
    "home.hero.body":
      "Turn scattered work into shared momentum. Plan projects, stay aligned, and get things done with Relay.",
    "home.hero.primary": { label: "See plans", href: "#pricing" },
    "home.hero.secondary": { label: "Tour product", href: "#product" },
    "home.showcase.tagline": "One workspace. Every moving part.",
    "home.showcase.badge": "Interactive preview",
    "home.showcase.workspace": {
      workspace: { initial: "N", name: "Studio North", kind: "Workspace" },
      menu: [
        { icon: "inbox", label: "Inbox" },
        { icon: "calendar", label: "My tasks" },
        { icon: "dashboard", label: "Projects", active: true },
        { icon: "users", label: "Team" },
      ],
      projectsLabel: "YOUR PROJECTS",
      projects: [
        { label: "Website refresh", tone: "brand" },
        { label: "Product launch", tone: "soft" },
        { label: "Brand studio", tone: "neutral" },
      ],
      breadcrumb: "Projects / Website refresh",
      title: "Website refresh",
      members: [
        { initials: "AM", tone: "blush" },
        { initials: "JS", tone: "soft" },
        { initials: "MK", tone: "neutral" },
      ],
      sampleBadge: "Sample data",
      tabs: { board: "Board", list: "List", timeline: "Timeline" },
      columns: [
        {
          status: "todo",
          label: "To do",
          tasks: [
            { title: "Audit landing pages", tag: "Research", tagTone: "soft", due: "Dec 20", owner: "AM", ownerTone: "blush" },
            { title: "Map onboarding flow", tag: "Design", tagTone: "blush", due: "Dec 22", owner: "JS", ownerTone: "soft" },
          ],
        },
        {
          status: "progress",
          label: "In progress",
          tasks: [
            { title: "Design new hero", tag: "Design", tagTone: "blush", due: "Dec 18", owner: "MK", ownerTone: "neutral" },
            { title: "Build components", tag: "Dev", tagTone: "brand", due: "Dec 21", owner: "AM", ownerTone: "blush" },
          ],
        },
        {
          status: "done",
          label: "Done",
          tasks: [
            { title: "Kick-off workshop", tag: "Team", tagTone: "neutral", due: "Dec 12", owner: "JS", ownerTone: "soft" },
            { title: "Define success metrics", tag: "Strategy", tagTone: "brand", due: "Dec 14", owner: "MK", ownerTone: "neutral" },
          ],
        },
      ],
      statusLabels: { todo: "To do", progress: "In progress", done: "Done" },
      listHeaders: { task: "Task", status: "Status", due: "Due date", owner: "Owner" },
      timeline: {
        title: "December sprint",
        range: "Dec 12–22",
        taskHeader: "Task",
        days: ["12", "14", "16", "18", "20", "22"],
        rows: [
          { label: "Kick-off", start: 0, span: 25, tone: "brand" },
          { label: "Research", start: 10, span: 40, tone: "soft" },
          { label: "Design", start: 24, span: 54, tone: "blush" },
          { label: "Development", start: 50, span: 40, tone: "neutral" },
          { label: "Launch", start: 82, span: 18, tone: "brand" },
        ],
      },
    },

    /* --------------------------------------------------- value proposition */
    "home.value.label": "Built for the way teams work",
    "home.value.title": "Less busywork. More breakthrough.",
    "home.value.body": "One clear place for priorities, ownership, and the progress that matters.",
    "home.value.cards": [
      { title: "Clarity from day one", body: "See who owns what and what needs attention." },
      { title: "Momentum, not meetings", body: "Move work forward without another status call." },
      { title: "Everyone in the loop", body: "Give the whole team one shared source of truth." },
    ],

    /* ----------------------------------------------------------- features */
    "home.features.label": "A better way to work",
    "home.features.title": "Everything connects.",
    "home.features.body": "A single home for planning the big picture and getting the little things done.",
    "home.features.plan": {
      label: "Plan",
      title: "From idea to done, in one view.",
      body: "Make priorities visible. Build timelines, sort work into boards, and set clear milestones without losing the details.",
      visual: {
        title: "Launch timeline",
        badge: "December",
        rows: [
          { label: "Research", width: 86, tone: "soft" },
          { label: "Design", width: 64, tone: "blush" },
          { label: "Development", width: 48, tone: "brand" },
          { label: "Launch", width: 28, tone: "neutral" },
        ],
      },
    },
    "home.features.collaborate": {
      label: "Collaborate",
      title: "Keep the conversation with the work.",
      body: "Comments, files, and decisions live alongside the tasks they belong to, so your team can pick up right where they left off.",
      visual: {
        title: "Design review",
        comments: [
          { initials: "AM", name: "Amelia", time: "10:24", text: "Updated the hero direction. Ready for feedback.", tone: "blush" },
          { initials: "JS", name: "Jordan", time: "10:32", text: "Looks great! I’ll review the responsive layouts.", tone: "brand" },
        ],
        reply: "Write a reply…",
      },
    },
    "home.features.track": {
      label: "Track",
      title: "Know what’s moving. And what’s not.",
      body: "Get a real-time view of project health, workloads, and what’s at risk. Spend your energy where it makes a difference.",
      visual: {
        title: "Project health",
        value: 72,
        badge: "On track",
        caption: "Tasks completed this sprint",
        stats: [
          { value: "18", label: "Done", tone: "brand" },
          { value: "5", label: "In progress", tone: "neutral" },
          { value: "2", label: "To do", tone: "muted" },
        ],
      },
    },

    /* ------------------------------------------------------- integrations */
    "home.integrations.title": "Your workflows, together.",
    "home.integrations.body": "Bring your team’s everyday workflows into one organized workspace.",
    "home.integrations.items": ["Team chat", "Design", "Files", "Documents", "Development", "Workflows"],

    /* ------------------------------------------------------------ pricing */
    "home.pricing.label": "Simple pricing",
    "home.pricing.title": "A plan for every pace.",
    "home.pricing.body": "Start small. Scale when you’re ready. No complicated tiers.",
    "home.pricing.plans": [
      {
        name: "Starter",
        price: "$0",
        period: "/ seat / mo",
        description: "For individuals finding their flow.",
        features: ["Up to 3 projects", "Board and list views", "My tasks and deadlines", "Community support"],
        cta: { label: "Explore features", href: "#features" },
      },
      {
        name: "Team",
        price: "$12",
        period: "/ seat / mo",
        description: "For teams building great things together.",
        features: ["Unlimited projects", "Timeline and workload views", "Comments and file sharing", "Priority support"],
        cta: { label: "Explore features", href: "#features" },
        featured: true,
        badge: "Popular",
      },
      {
        name: "Studio",
        price: "$24",
        period: "/ seat / mo",
        description: "For growing teams with bigger ambitions.",
        features: ["Everything in Team", "Advanced reporting", "Custom workflows", "Dedicated onboarding"],
        cta: { label: "Explore features", href: "#features" },
      },
    ],

    /* ---------------------------------------------------------------- faq */
    "home.faq.label": "Good to know",
    "home.faq.title": "A few answers.",
    "home.faq.body": "Everything you might want to know before getting started.",
    "home.faq.items": [
      {
        q: "What is Relay?",
        a: "Relay is a project management workspace for planning projects, coordinating teammates, and tracking progress in one place.",
      },
      {
        q: "Who is Relay designed for?",
        a: "From independent designers to growing creative and product teams, Relay is built for anyone who wants to make work simpler.",
      },
      {
        q: "Can I use Relay without a technical setup?",
        a: "Yes. Create a workspace, add your first project, and invite your team. Your workflow can grow as you do.",
      },
      {
        q: "What is included in each plan?",
        a: "The Starter plan focuses on essentials. Team unlocks collaboration and planning, while Studio adds advanced reporting and workflows.",
      },
    ],

    /* -------------------------------------------------------- closing cta */
    "home.cta": {
      title: "Make room for better work.",
      body: "Give your projects a place to thrive, and your team the clarity to move together.",
      cta: { label: "Find your plan", href: "#pricing" },
    },

    /* ------------------------------------------------------------- footer */
    "footer.tagline": "Good work happens together.",
    "footer.columns": [
      {
        title: "Product",
        links: [
          { label: "Overview", href: "#product" },
          { label: "Features", href: "#features" },
          { label: "Pricing", href: "#pricing" },
        ],
      },
      {
        title: "Resources",
        links: [
          { label: "FAQ", href: "#faq" },
          { label: "Back to top", href: "#top" },
        ],
      },
    ],
    "footer.copyright": "© 2026 Relay. All rights reserved.",
    "footer.note": "A clearer way to work.",

    /* ---------------------------------------------------------- not found */
    "notFound.code": "404",
    "notFound.title": "Looks like this task went missing.",
    "notFound.body": "Let’s get you back on track.",
    "notFound.cta": { label: "Back to homepage", href: "/" },

    /* ----------------------------------------- meta / reference media */
    "common.socialPreview": img("social-preview.jpg", "Relay — Make work move. Project management for moving teams."),
    "common.favicon": img("favicon.jpg", "Relay app icon"),
    "common.previewDesktop": img("product-preview-desktop.jpg", "Relay landing page with the Website refresh workspace preview on desktop"),
    "common.previewMobile": img("product-preview-mobile.jpg", "Relay landing page with the Website refresh workspace preview on mobile"),
  },
}
