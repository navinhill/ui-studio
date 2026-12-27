import type { MediaRef, TemplateContent } from "../../schema.ts"

/* ---------------------------------------------------------- slot shapes */

export interface HiveLink {
  label: string
  href: string
}

/** One of the six AIs Hive routes work to. Icons come in an on-cream and an on-blue cut. */
export interface HiveAi {
  id: string
  name: string
  role: string
  tag: string
  blurb: string
  status: string
  statusState: "working" | "slow"
  iconCream: MediaRef
  iconBlue: MediaRef
}

/** A run of brief text; a part with `ai` is highlighted and tagged with that AI. */
export interface HiveBriefPart {
  text: string
  ai?: string
}

export interface HiveSectionHead {
  eyebrowLeft: string
  eyebrowRight: string
  /** Two headline lines separated by a newline. */
  title: string
  body?: string
}

export interface HiveCta {
  eyebrowLeft: string
  eyebrowRight: string
  title: string
  body: string
  briefLabel: string
  briefParts: HiveBriefPart[]
  briefStatus: string
  button: HiveLink
  results: Array<{ ai: string; label: string; text: string }>
  note: string
}

export interface HiveFaq {
  q: string
  a: string
}

export interface HiveFaqs extends HiveSectionHead {
  items: HiveFaq[]
}

export interface HiveFooterColumn {
  id: string
  title: string
  /** Static links for content columns (Product, Legal). */
  links?: HiveLink[]
  /** For the `nav` column: hrefs resolved against `content.nav` so navigation stays single-sourced. */
  hrefs?: string[]
}

export interface HiveOverviewStep {
  n: string
  name: string
  body: string
}

export interface HiveOverviewJob {
  title: string
  ai: string
  time: string
  result: string
}

export interface HiveOverviewDash {
  brand: string
  project: string
  initials: string
  taskLabel: string
  taskTitle: string
  dueLabel: string
  briefLabel: string
  brief: HiveBriefPart[]
  stats: Array<{ label: string; hand: string; hive: string; strike?: boolean }>
  jobsLabel: string
  jobsCount: string
  jobs: HiveOverviewJob[]
  crewLabel: string
  crewNote: string
  resultsLabel: string
  resultsCount: string
  resultsEmpty: string
  statusDone: string
  phases: { new: string; draft: string; splitting: string; sent: string }
  jobStates: { queued: string; running: string; done: string }
}

export interface HiveOverview extends HiveSectionHead {
  steps: HiveOverviewStep[]
  dashboard: HiveOverviewDash
}

export interface HiveProblem {
  head: HiveSectionHead
  manual: {
    label: string
    note: string
    rows: Array<{ n: string; label: string; time: string }>
    totalLabel: string
    totalValue: number
    totalSuffix: string
  }
  hive: {
    label: string
    value: string
    body: string
    cta: HiveLink
  }
}

export interface HiveHow {
  head: HiveSectionHead
  brief: {
    label: string
    text: string
    fields: Array<{ label: string; value: string }>
    sent: string
  }
  jobs: Array<{ n: string; title: string; to: string; ai: string; time: string }>
  results: { label: string; items: string[]; footer: string }
  steps: Array<{ label: string; title: string }>
}

export interface HiveRecordLine {
  label: string
  value: string
  dot?: boolean
}

export interface HiveRecord {
  head: HiveSectionHead
  points: Array<{ label: string; body: string }>
  receipt: {
    brand: string
    meta: string
    title: string
    sub: string
    lines: HiveRecordLine[]
    savedLabel: string
    savedValue: string
    stamp: string
    barcode: Array<[number, number]>
    foot: string
  }
}

export interface HiveSay {
  head: HiveSectionHead
  auto: {
    label: string
    items: Array<{ n: string; text: string }>
    note: string
  }
  waits: {
    label: string
    items: string[]
    card: {
      job: string
      status: string
      question: string
      body: string
      approve: string
      keep: string
    }
  }
}

export interface HiveNumbers {
  head: HiveSectionHead
  count: number
  stats: Array<{ value: string; label: string }>
}

export interface HivePricingSlider {
  head: HiveSectionHead
  sliderLabel: string
  initial: number
  min: number
  max: number
  perRow: number
  points: Array<[number, number]>
  ticks: Array<{ value: number; label: string }>
  ctaTemplate: string
  ctaHref: string
  unitSingular: string
  unitPlural: string
  pricePrefix: string
  priceNote: string
  footNote: string
  footCta: HiveLink
}

export interface HiveHero {
  briefLabel: string
  briefHint: string
  briefParts: HiveBriefPart[]
  briefSend: HiveLink
  brandLine: string
  body: string
  primaryCta: HiveLink
  secondaryCta: HiveLink
}

export interface HiveAboutHero extends HiveSectionHead {
  panel: { tag: string; statement: string; cta: HiveLink }
}

export interface HiveWhy {
  head: HiveSectionHead
  statement: string
}

export interface HiveMilestone {
  when: string
  title: string
  body: string
}

export interface HiveBeliefs {
  head: HiveSectionHead
  rules: Array<{ n: string; title: string; body: string }>
}

export interface HiveTeamMember {
  n: string
  name: string
  role: string
  image: MediaRef
}

export interface HivePeople {
  head: HiveSectionHead
  team: HiveTeamMember[]
  hiring: { question: string; cta: HiveLink }
}

export interface HiveQuote {
  quote: string
  name: string
  role: string
}

export interface HiveVoices {
  head: HiveSectionHead
  featured: HiveQuote
  more: HiveQuote[]
}

export interface HivePlan {
  n: string
  price: string
  period: string
  name: string
  briefs: string
  features: string[]
  billedLabel: string
  billed: string
  featured?: boolean
  badge?: string
}

export interface HivePlans {
  head: HiveSectionHead
  toggleLabel: string
  toggle: Array<{ label: string; value: string }>
  items: HivePlan[]
  barcode: Array<[number, number]>
}

export interface HiveCompare {
  head: HiveSectionHead
  perMonth: string
  columns: Array<{ name: string; price: string; featured?: boolean }>
  rows: Array<{ label: string; values: Array<string | boolean> }>
  ctaLabel: string
  ctaHref: string
}

export interface HiveIncluded {
  head: HiveSectionHead
  compare: { diy: string; hive: string }
}

export interface HiveFree {
  head: HiveSectionHead
  ticket: {
    meta: string
    title: string
    note: string
    claimLabel: string
    cta: HiveLink
    barcode: Array<[number, number]>
  }
}

export interface HiveContactForm {
  nameLabel: string
  nameName: string
  namePlaceholder: string
  emailLabel: string
  emailName: string
  emailPlaceholder: string
  topicLabel: string
  topics: Array<{ label: string; value: string }>
  messageLabel: string
  messageName: string
  messagePlaceholder: string
  messageRows: number
  submitLabel: string
  note: string
}

export interface HiveReplyCard {
  label: string
  value: string
  hours: string
  people: Array<{ name: string; image: MediaRef }>
  note: string
}

export interface HiveContactCard {
  n: string
  glyph: string
  title: string
  body: string
  link: HiveLink
}

export interface HiveOtherWays {
  head: HiveSectionHead
  cards: HiveContactCard[]
  status: { label: string; updated: string }
  press: { question: string; link: HiveLink }
}

export interface HiveLegalSection {
  title: string
  paragraphs: string[]
}

export interface HiveLegalDoc {
  slug: "terms" | "privacy" | "cookies"
  title: string
  label: string
  summaryTitle: string
  summary: Array<{ title: string; body: string }>
  tocHeading: string
  pdfLabel: string
  sections: HiveLegalSection[]
}

export interface HiveLegal {
  head: HiveSectionHead
  tabsAria: string
  docs: HiveLegalDoc[]
}

export interface HiveNotFound {
  head: HiveSectionHead
  primary: HiveLink
  secondary: HiveLink
  /** 5 x 7 pixel glyphs for 4, 0 and 4. */
  glyphs: string[][]
}

export interface HiveFooter {
  tagline: string
  columns: HiveFooterColumn[]
  copyright: string
  madeBy: string
  credit: HiveLink
  watched: string
  backToTop: string
  wordmark: string
}

const img = (src: string, alt: string): MediaRef => ({ media: "image", src, alt })

/* Barcode bar widths from the source site's barcode art (bar, gap in 1/129 units). */
const BARCODE: Array<[number, number]> = [
  [2, 3], [2, 3], [2, 4], [1, 4], [2, 5], [2, 5], [3, 5], [1, 3], [1, 4], [1, 2],
  [1, 2], [1, 3], [2, 4], [2, 5], [2, 4], [1, 4], [2, 4], [3, 6], [2, 5], [3, 5],
  [2, 5], [3, 6], [2, 5], [2, 5], [2, 3], [3, 5], [2, 4], [3, 6], [2, 4], [3, 0],
]

/* --------------------------------------------------------------- content */

/**
 * Replaceable content extracted from the rebuilt Hive site (framer-templates-rebuilt/hive).
 * Media `src` values resolve against the manifest's `assetBase` (`/templates/hive` by default).
 */
export const HIVE_CONTENT: TemplateContent = {
  nav: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Pricing", href: "/pricing" },
    { label: "Contact", href: "/contact" },
    { label: "Legal", href: "/legal" },
  ],
  slots: {
    "brand.name": "hive",
    "nav.menu": "Menu",
    "nav.close": "Close",
    "nav.cta": { label: "Send a brief →", href: "/contact" },

    /* ------------------------------------------------------------ common */
    "common.ais": [
      {
        id: "perplexity",
        name: "Perplexity",
        role: "Research",
        tag: "01 · Research",
        blurb: "Finds facts and checks every source.",
        status: "Working",
        statusState: "working",
        iconCream: img("ai-perplexity-cream.png", "Perplexity pixel mascot"),
        iconBlue: img("ai-perplexity-blue.png", "Perplexity pixel mascot"),
      },
      {
        id: "chatgpt",
        name: "ChatGPT",
        role: "Images",
        tag: "02 · Images",
        blurb: "Draws logos, mockups and product shots.",
        status: "Working",
        statusState: "working",
        iconCream: img("ai-chatgpt-cream.png", "ChatGPT pixel mascot"),
        iconBlue: img("ai-chatgpt-blue.png", "ChatGPT pixel mascot"),
      },
      {
        id: "claude",
        name: "Claude",
        role: "Code and writing",
        tag: "03 · Code and writing",
        blurb: "Writes code, websites and long copy.",
        status: "Working",
        statusState: "working",
        iconCream: img("ai-claude-cream.png", "Claude pixel mascot"),
        iconBlue: img("ai-claude-blue.png", "Claude pixel mascot"),
      },
      {
        id: "gemini",
        name: "Gemini",
        role: "Video",
        tag: "04 · Video",
        blurb: "Makes ads, reels and short video clips.",
        status: "Slow, using a backup",
        statusState: "slow",
        iconCream: img("ai-gemini-cream.png", "Gemini pixel mascot"),
        iconBlue: img("ai-gemini-blue.png", "Gemini pixel mascot"),
      },
      {
        id: "elevenlabs",
        name: "ElevenLabs",
        role: "Voice",
        tag: "05 · Voice",
        blurb: "Turns your script into a natural voice.",
        status: "Working",
        statusState: "working",
        iconCream: img("ai-elevenlabs-cream.png", "ElevenLabs pixel mascot"),
        iconBlue: img("ai-elevenlabs-blue.png", "ElevenLabs pixel mascot"),
      },
      {
        id: "grok",
        name: "Grok",
        role: "Social posts",
        tag: "06 · Social posts",
        blurb: "Writes social posts that fit the feed.",
        status: "Working",
        statusState: "working",
        iconCream: img("ai-grok-cream.png", "Grok pixel mascot"),
        iconBlue: img("ai-grok-blue.png", "Grok pixel mascot"),
      },
    ],
    "common.cta": {
      eyebrowLeft: "Start",
      eyebrowRight: "Free to try",
      title: "Type your brief.\nWatch it split.",
      body: "As you type, Hive marks each part with the AI that will do it. You can change any of them before you hit send.",
      briefLabel: "Your brief",
      briefParts: [
        { text: "I’m opening a bakery. I need " },
        { text: "a name", ai: "Claude" },
        { text: ", " },
        { text: "a logo", ai: "ChatGPT" },
        { text: " and a " },
        { text: "menu video", ai: "Gemini" },
        { text: "." },
      ],
      briefStatus: "3 jobs · 3 AIs · about 6 min",
      button: { label: "Send my brief →", href: "/contact" },
      results: [
        { ai: "Claude", label: "Back from Claude", text: "12 name ideas" },
        { ai: "ChatGPT", label: "Back from ChatGPT", text: "3 logo options" },
        { ai: "Gemini", label: "Back from Gemini", text: "A 20-second menu video" },
      ],
      note: "NO CARD NEEDED. YOUR FIRST 3 BRIEFS ARE FREE.",
    },

    /* -------------------------------------------------------------- home */
    "home.hero": {
      briefLabel: "New brief",
      briefHint: "Hive tags each part as you type",
      briefParts: [
        { text: "Launch Kora Coffee: " },
        { text: "rival research", ai: "Perplexity" },
        { text: ", " },
        { text: "a logo", ai: "ChatGPT" },
        { text: ", " },
        { text: "a landing page", ai: "Claude" },
        { text: ", " },
        { text: "a 15-second ad", ai: "Gemini" },
        { text: " and " },
        { text: "the launch post", ai: "Grok" },
        { text: "." },
      ],
      briefSend: { label: "Send brief →", href: "/contact" },
      brandLine: "One brief.",
      body: "Write one brief. Hive sends each part to the AI that does it best and brings every result into one chat.",
      primaryCta: { label: "Send a brief →", href: "/contact" },
      secondaryCta: { label: "Receipts", href: "/#record" },
    },
    "home.overview": {
      eyebrowLeft: "(01) Overview",
      eyebrowRight: "Scroll to play",
      title: "Watch Hive\ndo the work.",
      body: "Scroll and follow one brief step by step. Hive lights up each part of the dashboard as it works, from task to result.",
      steps: [
        { n: "01", name: "The task", body: "You start with what you need done and the day it is due." },
        { n: "02", name: "The prompt", body: "Write it once, in plain words, the way you’d tell a person." },
        { n: "03", name: "The split", body: "Hive tags each part and sends it to the AI that does it best." },
        { n: "04", name: "The work", body: "The AIs work at the same time. You watch every job move." },
        { n: "05", name: "The results", body: "Every result lands back in one place, ready to use." },
      ],
      dashboard: {
        brand: "hive",
        project: "Kora launch",
        initials: "KC",
        taskLabel: "Task",
        taskTitle: "Launch Kora Coffee by Friday",
        dueLabel: "Due Friday",
        briefLabel: "Brief",
        brief: [
          { text: "Launch Kora Coffee: " },
          { text: "rival research", ai: "Perplexity" },
          { text: ", " },
          { text: "a logo", ai: "ChatGPT" },
          { text: ", " },
          { text: "a landing page", ai: "Claude" },
          { text: ", " },
          { text: "a 15-second ad", ai: "Gemini" },
          { text: " and " },
          { text: "the launch post", ai: "Grok" },
          { text: "." },
        ],
        stats: [
          { label: "Time", hand: "–", hive: "11 min" },
          { label: "By hand", hand: "40 min", hive: "40 min", strike: true },
          { label: "Credits", hand: "–", hive: "40" },
        ],
        jobsLabel: "Jobs",
        jobsCount: "5 sent",
        jobs: [
          { title: "Rival research", ai: "Perplexity", time: "0:52", result: "Notes on 3 rivals" },
          { title: "Logo", ai: "ChatGPT", time: "0:40", result: "3 logo options" },
          { title: "Landing page", ai: "Claude", time: "3:10", result: "Website, live" },
          { title: "Launch post", ai: "Grok", time: "0:31", result: "3 launch posts" },
          { title: "15-second ad", ai: "Gemini", time: "9:48", result: "One 15-second ad" },
        ],
        crewLabel: "Crew",
        crewNote: "6 AIs on your team, each picked for what it does best",
        resultsLabel: "Results",
        resultsCount: "5 of 5",
        resultsEmpty: "0 of 5",
        statusDone: "5 of 5 back · 11 min",
        phases: { new: "New", draft: "Draft", splitting: "Splitting", sent: "5 jobs sent" },
        jobStates: { queued: "Sent", running: "Working", done: "Done" },
      },
    },
    "home.problem": {
      head: {
        eyebrowLeft: "(02) The problem",
        eyebrowRight: "One launch kit, done twice",
        title: "Too many AIs,\ntoo many tabs.",
        body: "One project means a logo from ChatGPT, a site from Claude and a video from Gemini. You explain it all again in every tab.",
      },
      manual: {
        label: "Your afternoon, by hand",
        note: "Kora Coffee launch",
        rows: [
          { n: "01", label: "Explain it to ChatGPT", time: "8 min" },
          { n: "02", label: "Copy the logo to Claude", time: "6 min" },
          { n: "03", label: "Explain it again to Gemini", time: "9 min" },
          { n: "04", label: "Paste it all back", time: "10 min" },
          { n: "05", label: "Fix what doesn’t match", time: "7 min" },
        ],
        totalLabel: "Total",
        totalValue: 40,
        totalSuffix: " min",
      },
      hive: {
        label: "With one brief in Hive",
        value: "0 min",
        body: "Write it once. Five AIs work at the same time. Everything comes back to one chat.",
        cta: { label: "See how it works →", href: "/#how-it-works" },
      },
    },
    "home.how": {
      head: {
        eyebrowLeft: "(03) How it works",
        eyebrowRight: "Four steps, one chat",
        title: "One brief in.\nEvery result back.",
        body: "You write what you need once. Hive splits it into jobs, sends each one to the right AI and brings every result back.",
      },
      brief: {
        label: "Your brief",
        text: "Launch Kora Coffee: a logo, a landing page, a 15-second ad and the launch post.",
        fields: [
          { label: "Brand", value: "Kora Coffee" },
          { label: "Tone", value: "Warm, honest" },
          { label: "Due", value: "Friday" },
        ],
        sent: "Sent 09:14",
      },
      jobs: [
        { n: "01", title: "Research", to: "To Perplexity", ai: "Perplexity", time: "0:52" },
        { n: "02", title: "Logo", to: "To ChatGPT", ai: "ChatGPT", time: "0:40" },
        { n: "03", title: "Website", to: "To Claude", ai: "Claude", time: "3:10" },
        { n: "04", title: "Launch post", to: "To Grok", ai: "Grok", time: "0:31" },
        { n: "05", title: "15-second ad", to: "To Gemini", ai: "Gemini", time: "9:48" },
      ],
      results: {
        label: "Back in one chat",
        items: ["Notes on 3 rivals", "3 logo options", "Website, live", "3 launch posts", "One 15-second ad"],
        footer: "All back at 09:25 · 11 min",
      },
      steps: [
        { label: "01 You write", title: "One brief, in plain words." },
        { label: "02 Hive splits it", title: "Your brief becomes jobs." },
        { label: "03 The AIs work", title: "Each job finds its best AI." },
        { label: "04 It all comes back", title: "Results land in this chat." },
      ],
    },
    "home.ais.head": {
      eyebrowLeft: "(04) The AIs",
      eyebrowRight: "6 AIs, picked per job",
      title: "Each AI does\nwhat it’s best at.",
      body: "No AI is great at everything. Hive knows which one is best at each kind of job and sends that part straight to it.",
    },
    "home.record": {
      head: {
        eyebrowLeft: "(05) The record",
        eyebrowRight: "Every brief ends with one",
        title: "See which AI\ndid each part.",
        body: "When a brief is done, Hive gives you a simple record: every job, the AI that did it, the time it took and anything you paid.",
      },
      points: [
        { label: "01 Who did it", body: "Each line shows which AI did that job and when it finished." },
        { label: "02 Your yes", body: "Anything that used paid credits shows that you said yes." },
        { label: "03 Swap one job", body: "Didn’t like the music? Send that one job to another AI." },
        { label: "04 Time saved", body: "What all that copy-paste between tabs would have cost you." },
      ],
      receipt: {
        brand: "hive",
        meta: "No. 0211 · 16 Dec · 09:14",
        title: "Launch kit for Kora Coffee",
        sub: "1 brief · 5 jobs · 5 AIs",
        lines: [
          { label: "Split into 5 jobs", value: "09:14" },
          { label: "Rivals · Perplexity", value: "09:15", dot: true },
          { label: "Logo x3 · ChatGPT", value: "09:15" },
          { label: "Landing page · Claude", value: "09:17" },
          { label: "Launch post · Grok", value: "09:18" },
          { label: "15s ad · Gemini", value: "09:25" },
          { label: "Prompts you pasted", value: "0" },
          { label: "Paid credits, your yes", value: "40", dot: true },
        ],
        savedLabel: "Time saved",
        savedValue: "29 min",
        stamp: "Done",
        barcode: BARCODE,
        foot: "Saved in your chat · share or export",
      },
    },
    "home.say": {
      head: {
        eyebrowLeft: "(06) Your say",
        eyebrowRight: "Hive asks before it spends",
        title: "Nothing is spent\nwithout your yes.",
        body: "Hive does the busy work on its own. The moment a job needs paid credits, a different AI or your name on it, it stops and asks you.",
      },
      auto: {
        label: "Hive does on its own",
        items: [
          { n: "01", text: "Reads your brief" },
          { n: "02", text: "Splits it into jobs" },
          { n: "03", text: "Picks each AI" },
          { n: "04", text: "Tries again if one fails" },
          { n: "05", text: "Puts it all together" },
        ],
        note: "ONE TAP SAYS YES. IF YOU DON’T ANSWER, NOTHING IS SPENT.",
      },
      waits: {
        label: "Waits for your yes",
        items: ["Using paid credits", "Swapping an AI", "Sharing the result"],
        card: {
          job: "Job 04 · 15-second ad",
          status: "Needs your yes",
          question: "Use Runway for the ad?",
          body: "It makes smoother video than Gemini, and this one job will use 40 of your paid credits.",
          approve: "Yes, use Runway →",
          keep: "Keep Gemini",
        },
      },
    },
    "home.numbers": {
      head: {
        eyebrowLeft: "(07) In numbers",
        eyebrowRight: "Counted live",
        title: "Briefs sent\nthrough Hive.",
        body: "Every brief anyone sends adds one to this count. It runs live, so the number on your screen is already out of date.",
      },
      count: 1284906,
      stats: [
        { value: "11 min", label: "Average time per brief" },
        { value: "4h 50m", label: "Saved per person, each week" },
        { value: "0", label: "Answers you had to copy and paste" },
      ],
    },
    "home.pricing": {
      head: {
        eyebrowLeft: "(08) Pricing",
        eyebrowRight: "Cancel any time",
        title: "Each square is\none brief.",
        body: "One plan covers every AI in Hive. You only choose how many briefs you send. Unused briefs roll over.",
      },
      sliderLabel: "Briefs per month",
      initial: 40,
      min: 0,
      max: 150,
      perRow: 26,
      points: [
        [10, 9],
        [40, 24],
        [150, 49],
      ],
      ticks: [
        { value: 0, label: "0" },
        { value: 10, label: "10" },
        { value: 40, label: "40" },
        { value: 150, label: "150" },
      ],
      ctaTemplate: "Start with {n} →",
      ctaHref: "/pricing",
      unitSingular: "brief",
      unitPlural: "briefs",
      pricePrefix: "$",
      priceNote: "a month, every AI included",
      footNote: "Most people send about two briefs a working day. That’s the 40 plan.",
      footCta: { label: "See every plan", href: "/pricing" },
    },
    "home.faqs": {
      eyebrowLeft: "(09) Questions",
      eyebrowRight: "Still stuck? Write to us",
      title: "Questions,\nanswered simply.",
      body: "Short answers to what people ask before their first brief. If yours isn’t here, write to us and a person will reply.",
      items: [
        {
          q: "What is Hive?",
          a: "Hive is one chat for all your AIs. You write one brief. Hive splits it into jobs, sends each job to the AI that does it best, and brings every result back to the same chat.",
        },
        {
          q: "Do I need my own ChatGPT or Claude account?",
          a: "No. Your Hive plan covers every AI in Hive. You never sign in to them or pay them one by one.",
        },
        {
          q: "Which AIs can Hive use?",
          a: "More than 40, including ChatGPT, Claude, Gemini, Perplexity, Grok and ElevenLabs. We add new ones as they get good.",
        },
        {
          q: "Can I pick the AI myself?",
          a: "Yes. Tap the tag on any part of your brief and choose another AI. Hive uses your pick for that job.",
        },
        {
          q: "What counts as one brief?",
          a: "One message you send, however many parts it has. A logo, a site and an ad in one brief is still one brief.",
        },
        {
          q: "Is my work private?",
          a: "Yes. Your briefs and results are yours. We don’t sell them, and we don’t use them to train any AI.",
        },
      ],
    },

    /* ------------------------------------------------------------- about */
    "about.hero": {
      eyebrowLeft: "About Hive",
      eyebrowRight: "Started in 2025",
      title: "Hive started with\ntoo many AI tabs.",
      body: "One launch, five AI tabs and an afternoon spent pasting the same brief again and again. So we built the chat we wished we had.",
      panel: {
        tag: "What Hive is",
        statement: "One chat that sends each part of your brief to the AI best at it.",
        cta: { label: "See how it works →", href: "/#how-it-works" },
      },
    },
    "about.why": {
      head: {
        eyebrowLeft: "(01) Why we exist",
        eyebrowRight: "Six AIs, one job each",
        title: "Every AI is good\nat something.",
        body: "Perplexity checks facts. ChatGPT draws. Claude writes and codes. Gemini makes video. None of them does it all.",
      },
      statement: "You shouldn’t have to know which one to ask. Tell Hive what you need, and it asks the right AI for you.",
    },
    "about.story": {
      head: {
        eyebrowLeft: "(02) Our story",
        eyebrowRight: "So far",
        title: "From five tabs\nto one chat.",
        body: "Hive grew from one bad afternoon into a tool that more than a million briefs have passed through so far.",
      },
      milestones: [
        {
          when: "SPRING 2025",
          title: "Four hours lost",
          body: "Our founder spends four hours moving one launch kit between five AI tabs.",
        },
        {
          when: "SUMMER 2025",
          title: "The first split",
          body: "A small script sends each part of a brief to a different AI. The kit takes 20 minutes.",
        },
        {
          when: "EARLY 2026",
          title: "Friends ask in",
          body: "Two hundred friends try it with briefs we never planned for, like menus and pitch decks.",
        },
        {
          when: "TODAY",
          title: "Hive",
          body: "Six AIs in one chat, and over 1.2 million briefs sent by people all over the world.",
        },
      ],
    },
    "about.beliefs": {
      head: {
        eyebrowLeft: "(03) What we believe",
        eyebrowRight: "Three rules",
        title: "Three rules we\nbuild Hive by.",
        body: "Every new feature has to pass all three rules before it ships. If it fails even one of them, we leave it out.",
      },
      rules: [
        {
          n: "01",
          title: "You stay in charge.",
          body: "Hive never spends credits, swaps an AI or shares your work until you say yes to it.",
        },
        {
          n: "02",
          title: "Plain words win.",
          body: "Write a brief the way you would explain it to a friend. There are no prompts to learn.",
        },
        {
          n: "03",
          title: "Show the work.",
          body: "Every brief ends with a record of which AI did each part and how long it took.",
        },
      ],
    },
    "about.people": {
      head: {
        eyebrowLeft: "(04) The people",
        eyebrowRight: "We’re hiring",
        title: "A small team\nbehind six AIs.",
        body: "Eleven people across three time zones keep Hive running. Every one of us uses Hive every day to build Hive.",
      },
      team: [
        { n: "01", name: "Maya Ortiz", role: "CO-FOUNDER, PRODUCT", image: img("team-maya.png", "Pixel portrait of Maya Ortiz") },
        { n: "02", name: "Ben Adeyemi", role: "CO-FOUNDER, ENGINEERING", image: img("team-ben.png", "Pixel portrait of Ben Adeyemi") },
        { n: "03", name: "Lena Park", role: "DESIGN", image: img("team-lena.png", "Pixel portrait of Lena Park") },
        { n: "04", name: "Sam Kirsch", role: "AI PARTNERSHIPS", image: img("team-sam.png", "Pixel portrait of Sam Kirsch") },
      ],
      hiring: {
        question: "Want to build the chat for every AI?",
        cta: { label: "See open roles →", href: "/contact" },
      },
    },
    "about.voices": {
      head: {
        eyebrowLeft: "(05) In their words",
        eyebrowRight: "From people who use it",
        title: "Why people\nmoved to Hive.",
      },
      featured: {
        quote: "I used to keep six AI tabs open and a notes file full of prompts. Now I write one message and go make coffee.",
        name: "Priya N.",
        role: "RUNS A TWO-PERSON DESIGN STUDIO",
      },
      more: [
        {
          quote: "“One brief gave me the logo, the website and the ad for my coffee shop, all in the same chat.”",
          name: "Tom R.",
          role: "OPENED A COFFEE SHOP",
        },
        {
          quote: "“I don’t care which AI writes my show notes. I care that they’re done by Monday.”",
          name: "Ana L.",
          role: "HOSTS A WEEKLY PODCAST",
        },
      ],
    },

    /* ----------------------------------------------------------- pricing */
    "pricing.plans": {
      head: {
        eyebrowLeft: "Pricing",
        eyebrowRight: "Cancel any time",
        title: "Pay per brief,\nnot per AI.",
        body: "One price covers every AI in Hive. You only choose how many briefs you send each month. Unused briefs roll over.",
      },
      toggleLabel: "Billing period",
      toggle: [
        { label: "Monthly", value: "monthly" },
        { label: "Yearly, 2 months free", value: "yearly" },
      ],
      barcode: BARCODE,
      items: [
        {
          n: "Plan 01",
          price: "$9",
          period: "/mo",
          name: "Solo",
          briefs: "10 briefs a month",
          features: ["Every AI included", "A record for every brief", "Asks before it spends"],
          billedLabel: "Billed",
          billed: "Every month",
        },
        {
          n: "Plan 02",
          price: "$24",
          period: "/mo",
          name: "Plus",
          briefs: "40 briefs a month",
          features: ["Every AI included", "Swap any AI, any time", "Faster on busy AIs"],
          billedLabel: "Billed",
          billed: "Every month",
          featured: true,
          badge: "Most picked",
        },
        {
          n: "Plan 03",
          price: "$49",
          period: "/mo",
          name: "Team",
          briefs: "150 briefs, shared",
          features: ["Up to 5 people", "Shared brand notes", "Each person approves their own"],
          billedLabel: "Billed",
          billed: "Every month",
        },
      ],
    },
    "pricing.compare": {
      head: {
        eyebrowLeft: "(01) Compare plans",
        eyebrowRight: "Side by side",
        title: "What you get\nin each plan.",
        body: "Every plan has every AI. The difference is how many briefs you send and how many people on your team share them.",
      },
      perMonth: "Per month",
      columns: [
        { name: "Solo", price: "$9" },
        { name: "Plus", price: "$24", featured: true },
        { name: "Team", price: "$49" },
      ],
      rows: [
        { label: "Briefs a month", values: ["10", "40", "150"] },
        { label: "Every AI included", values: [true, true, true] },
        { label: "A record for every brief", values: [true, true, true] },
        { label: "Hive asks before using paid credits", values: [true, true, true] },
        { label: "Unused briefs roll over", values: [true, true, true] },
        { label: "Swap any AI on any job", values: [false, true, true] },
        { label: "Faster when an AI is busy", values: [false, true, true] },
        { label: "Shared brand notes", values: [false, false, true] },
        { label: "People", values: ["1", "1", "Up to 5"] },
      ],
      ctaLabel: "Choose",
      ctaHref: "/contact",
    },
    "pricing.included": {
      head: {
        eyebrowLeft: "(02) Included",
        eyebrowRight: "No extra subscriptions",
        title: "Every AI comes\nwith every plan.",
        body: "You never pay six companies. Hive pays every AI for you and picks the right one for each job inside your brief.",
      },
      compare: {
        diy: "Doing it yourself: six plans, about $120 a month.",
        hive: "Hive: from $9.",
      },
    },
    "pricing.faqs": {
      eyebrowLeft: "(03) Questions",
      eyebrowRight: "Still stuck? Write to us",
      title: "Questions about\npaying for Hive.",
      body: "Short answers to what people ask before their first brief. If yours isn’t here, write to us and a person will reply.",
      items: [
        {
          q: "What counts as one brief?",
          a: "One brief is one message that asks for something, however many AIs it needs. “Launch my coffee brand” is one brief, even when five AIs work on it.",
        },
        {
          q: "What happens to briefs I don’t use?",
          a: "They move to the next month on their own. You keep them for as long as you have a plan.",
        },
        {
          q: "Do any AIs cost extra?",
          a: "No. Every plan covers every AI. If a job needs paid credits, such as a long video, Hive asks you first.",
        },
        {
          q: "Can I change my plan later?",
          a: "Yes. Move up or down whenever you like. The new price starts with your next bill, and your unused briefs come with you.",
        },
        {
          q: "Do I need my own AI subscriptions?",
          a: "No. Your Hive plan covers every AI, so you never sign in to them or pay them one by one.",
        },
        {
          q: "Is there a free trial?",
          a: "Yes. Your first three briefs are free, with every AI included and no card needed. You have 30 days to use them.",
        },
      ],
    },
    "pricing.free": {
      head: {
        eyebrowLeft: "(04) Start",
        eyebrowRight: "No card needed",
        title: "Your first three\nbriefs are free.",
        body: "Use them on anything you like: a logo, a website, a video or a plan. Every AI is included and no card is needed.",
      },
      ticket: {
        meta: "Free pass · No. 0001",
        title: "3 briefs",
        note: "Every AI included · Valid for 30 days",
        claimLabel: "Claim it",
        cta: { label: "Get my 3 briefs →", href: "/contact" },
        barcode: BARCODE,
      },
    },

    /* ----------------------------------------------------------- contact */
    "contact.hero": {
      eyebrowLeft: "Contact",
      eyebrowRight: "A person replies",
      title: "Talk to a person,\nnot a help bot.",
      body: "A brief went wrong, a question about plans or a team bigger than five? Write to us. A real person reads every message.",
    },
    "contact.form": {
      nameLabel: "Your name",
      nameName: "name",
      namePlaceholder: "Priya Nair",
      emailLabel: "Your email",
      emailName: "email",
      emailPlaceholder: "you@studio.com",
      topicLabel: "What is it about?",
      topics: [
        { label: "A brief", value: "A brief" },
        { label: "Billing", value: "Billing" },
        { label: "Team plan", value: "Team plan" },
        { label: "Press", value: "Press" },
        { label: "Something else", value: "Something else" },
      ],
      messageLabel: "Your message",
      messageName: "message",
      messagePlaceholder: "My launch brief sent the logo to the wrong AI. Can I move just that job?",
      messageRows: 5,
      submitLabel: "Send message →",
      note: "We reply by email, always within one working day.",
    },
    "contact.reply": {
      label: "Average reply",
      value: "4h",
      hours: "Monday to Friday,\n9 am to 6 pm CET.",
      people: [
        { name: "Lena", image: img("team-lena.png", "Pixel portrait of Lena") },
        { name: "Sam", image: img("team-sam.png", "Pixel portrait of Sam") },
      ],
      note: "Lena or Sam\nwill answer.",
    },
    "contact.other": {
      head: {
        eyebrowLeft: "(01) Other ways",
        eyebrowRight: "Pick what’s fastest",
        title: "Other ways to\nreach the team.",
        body: "Most answers are one message away. If an AI feels slow, check its status page first, then write to us below.",
      },
      cards: [
        {
          n: "01 · Email",
          glyph: "@",
          title: "Email the team",
          body: "For anything at all, big or small. A person on the team replies within one working day.",
          link: { label: "work.adityadesigns@gmail.com", href: "mailto:work.adityadesigns@gmail.com" },
        },
        {
          n: "02 · Chat in the app",
          glyph: "?",
          title: "Ask inside Hive",
          body: "Open any brief and tap Help. The team sees your brief, so you don’t explain twice.",
          link: { label: "Open Hive →", href: "/contact#contact-form" },
        },
      ],
      status: { label: "03 · AI status, right now", updated: "Updated 1 min ago" },
      press: {
        question: "Press or partnerships?",
        link: { label: "work.adityadesigns@gmail.com", href: "mailto:work.adityadesigns@gmail.com" },
      },
    },

    /* ------------------------------------------------------------- legal */
    "legal.hero": {
      eyebrowLeft: "Legal",
      eyebrowRight: "Updated 1 December 2026",
      title: "The rules, in\nplain words.",
      body: "These are the terms for using Hive. We wrote them to be read, not skipped. Privacy and cookies have their own tabs.",
    },
    "legal.tabsAria": "Choose a document",
    "legal.docs": [
      {
        slug: "terms",
        title: "Terms",
        label: "Terms",
        summaryTitle: "In short",
        summary: [
          { title: "You own your work.", body: "Every brief and result is yours." },
          { title: "Each AI sees only its job.", body: "Not your whole brief." },
          { title: "You approve every cost.", body: "Hive asks before it spends." },
        ],
        tocHeading: "On this page",
        pdfLabel: "Download as PDF",
        sections: [
          {
            title: "What Hive does",
            paragraphs: [
              "Hive takes your brief, splits it into jobs and sends each job to an AI made by another company, such as OpenAI, Anthropic, Google or xAI.",
              "Hive collects the results and shows them in one chat, with a record of which AI did each part of the job.",
            ],
          },
          {
            title: "Your work stays yours",
            paragraphs: [
              "You own your briefs and everything the AIs make for you. You can download, share or delete any of it at any time.",
            ],
          },
          {
            title: "What each AI sees",
            paragraphs: [
              "Each AI only gets the part of your brief it needs for its job. The logo AI never sees your website copy or your launch post.",
              "We ask every AI company we work with not to train on your work.",
            ],
          },
          {
            title: "Paid credits and your yes",
            paragraphs: [
              "Some jobs use paid credits. Hive always asks before it uses them. If you don’t answer, nothing is spent.",
            ],
          },
          {
            title: "Plans and cancelling",
            paragraphs: [
              "You can change or cancel your plan any time in Settings. Your plan keeps working until the end of the month you paid for.",
            ],
          },
          {
            title: "When things go wrong",
            paragraphs: [
              "AIs can make mistakes. Check important results before you use them. If an AI is down, Hive tries a backup and tells you.",
            ],
          },
          {
            title: "Talking to us",
            paragraphs: [
              "Questions about these terms go to work.adityadesigns@gmail.com. A person on the team replies within one working day, every time.",
            ],
          },
        ],
      },
      {
        slug: "privacy",
        title: "Privacy",
        label: "Privacy",
        summaryTitle: "In short",
        summary: [
          { title: "We keep the minimum.", body: "Your account and your briefs." },
          { title: "We never sell your data.", body: "Not to anyone." },
          { title: "You can delete it all.", body: "Any time, in Settings." },
        ],
        tocHeading: "On this page",
        pdfLabel: "Download as PDF",
        sections: [
          {
            title: "What we collect",
            paragraphs: [
              "Your name, your email, your briefs and the results the AIs send back.",
              "If you pay for a plan, our payment company handles your card. We never see the full number.",
            ],
          },
          {
            title: "Why we need it",
            paragraphs: [
              "We use it to run your briefs, show your results and answer you when you write to us. We don’t use it for ads.",
            ],
          },
          {
            title: "Who sees it",
            paragraphs: [
              "Each AI company gets only the part of a brief it needs for its job. People on our team open a brief only when you ask for help with it.",
            ],
          },
          {
            title: "How long we keep it",
            paragraphs: [
              "Your briefs stay until you delete them. When you close your account, we remove your work within 30 days.",
            ],
          },
          {
            title: "Your choices",
            paragraphs: [
              "You can see, download, correct or delete your data at any time. Write to work.adityadesigns@gmail.com and a person on the team replies within one working day.",
            ],
          },
        ],
      },
      {
        slug: "cookies",
        title: "Cookies",
        label: "Cookies",
        summaryTitle: "In short",
        summary: [
          { title: "Two kinds, and no ads.", body: "Needed and optional." },
          { title: "Needed cookies stay on.", body: "They keep you signed in." },
          { title: "You choose the rest.", body: "They stay off until you say yes." },
        ],
        tocHeading: "On this page",
        pdfLabel: "Download as PDF",
        sections: [
          {
            title: "What a cookie is",
            paragraphs: ["A cookie is a small file a website saves in your browser, so it can remember you on your next visit."],
          },
          {
            title: "Cookies Hive needs",
            paragraphs: [
              "These keep you signed in and keep your account safe. Hive doesn’t work without them, so they are always on.",
            ],
          },
          {
            title: "Cookies you can refuse",
            paragraphs: [
              "These count visits, so we can see which pages help and which don’t. They stay off until you say yes.",
            ],
          },
          {
            title: "Changing your mind",
            paragraphs: [
              "You can delete cookies in your browser settings at any time. Deleting the needed ones signs you out of Hive.",
            ],
          },
        ],
      },
    ],

    /* ---------------------------------------------------------- not found */
    "notFound.hero": {
      eyebrowLeft: "(404) Page not found",
      eyebrowRight: "Error 404",
      title: "This page fell\nto pieces.",
      body: "Some links break when pages move. This one broke into 404 bits. Head home and start again from the top.",
    },
    "notFound.primary": { label: "Back to home →", href: "/" },
    "notFound.secondary": { label: "Write a brief", href: "/contact" },
    "notFound.glyphs": [
      ["X...X", "X...X", "X...X", "XXXXX", "....X", "....X", "....X"],
      [".XXX.", "X...X", "X...X", "X...X", "X...X", "X...X", ".XXX."],
      ["X...X", "X...X", "X...X", "XXXXX", "....X", "....X", "....X"],
    ],

    /* ------------------------------------------------------------ footer */
    "footer.tagline": "One chat for\nevery AI you use.",
    "footer.columns": [
      {
        id: "product",
        title: "Product",
        links: [
          { label: "How it works", href: "/#how-it-works" },
          { label: "The AIs", href: "/#ais" },
          { label: "Questions", href: "/#questions" },
        ],
      },
      { id: "nav", title: "Hive", hrefs: ["/pricing", "/about", "/contact"] },
      {
        id: "legal",
        title: "Legal",
        links: [
          { label: "Terms", href: "/legal#terms" },
          { label: "Privacy", href: "/legal#privacy" },
          { label: "Cookies", href: "/legal#cookies" },
        ],
      },
    ],
    "footer.copyright": "© 2026 HIVE LABS",
    "footer.madeBy": "MADE BY",
    "footer.credit": { label: "ADITYA.", href: "https://draafts.framer.ai" },
    "footer.watched": "THE AIS JUST WATCHED",
    "footer.backToTop": "BACK TO TOP ↑",
    "footer.wordmark": "hive",
  },
}
