import type { MediaRef, TemplateContent } from "../../schema.ts"

/* ---------------------------------------------------------- slot shapes */

export interface MorphLink { label: string; href: string }
export interface MorphClockLocation { label: string; timeZone: string }
export interface MorphClock { prefix: string; locations: MorphClockLocation[]; intervalSeconds: number }
export interface MorphStep { n: string; title: string; body: string }
export interface MorphExperienceRow { period: string; title: string; detail: string }
export interface MorphYoursNext { label: string; title: string; body: string; href: string }
export interface MorphGuideBlock { kind: "p" | "list"; text?: string; items?: string[] }
export interface MorphGuideChapter { id: string; n: string; title: string; blocks: MorphGuideBlock[] }
export interface MorphContactGroup { label: string; body?: string; links?: MorphLink[] }
export type MorphStickerTone = "cream" | "mint" | "ink"
export type MorphStickerIcon = "spark" | "question" | "cursor" | "key" | "brain"
export interface MorphSticker {
  label: string
  kind: "pill" | "badge"
  tone: MorphStickerTone
  icon?: MorphStickerIcon
  href?: string
}
export interface MorphPile { hint: string; stickers: MorphSticker[] }
export interface MorphFooterColumn { title: string; body?: string; links?: MorphLink[] }
export interface MorphFooter {
  marquee: string[]
  columns: MorphFooterColumn[]
  pile: MorphPile
  contact: MorphLink
  backToTop: string
  credit: string
  stairPattern: string[]
}
export interface MorphWorkProcessStep { phase: string; title: string; detail: string }
export interface MorphWorkImage { image: MediaRef; caption: string }
export interface MorphWorkCaseBlock { heading: string; body: string }
export interface MorphWorkResult { value: string; label: string }
export interface MorphWork {
  slug: string
  title: string
  year: string
  services: string
  summary: string
  client: string
  role: string
  timeline: string
  cover: MediaRef
  problem: string
  goal: string
  process: MorphWorkProcessStep[]
  wireframes: MorphWorkImage[]
  workshops: string
  workshopPhotos: MorphWorkImage[]
  caseStudy: MorphWorkCaseBlock[]
  featureImage: MediaRef
  gallery: MediaRef[]
  outcome: string
  results: MorphWorkResult[]
  learnings: string
}
export interface MorphDetailLabels {
  chapters: Array<{ n: string; title: string }>
  problem: string
  goal: string
  back: string
  allWork: string
  facts: { client: string; role: string; timeline: string; year: string }
}
export type MorphShape = "bubble" | "question" | "asterisk" | "cursor" | "key" | "folder" | "toggle"

const img = (src: string, alt: string): MediaRef => ({ media: "image", src, alt })

/* --------------------------------------------------------------- content */

/**
 * Replaceable content extracted from the rebuilt Morph site (Framer archive `Morph (copy)`):
 * page copy, the Work CMS collection (4 case studies with every field) and friendly media names.
 * Media `src` values resolve against the manifest's `assetBase` (`/templates/morph` by default).
 */
export const MORPH_CONTENT: TemplateContent = {
  nav: [
    { label: "About", href: "/about" },
    { label: "Work", href: "/work" },
    { label: "Contact", href: "/contact" },
  ],
  slots: {
    /* ------------------------------------------------------------- chrome */
    "brand.name": "SKN®",
    "brand.href": "/",
    "nav.squareHref": "/contact",
    "nav.themeLabel": "Light and dark mode",
    "common.clock": {
      prefix: "Time in:",
      intervalSeconds: 3,
      locations: [
        { label: "Bengaluru", timeZone: "Asia/Kolkata" },
        { label: "London", timeZone: "Europe/London" },
        { label: "New York", timeZone: "America/New_York" },
      ],
    } satisfies MorphClock,

    "footer.marquee": ["Let’s make it click ✦", "Say hello ✦"],
    "footer.columns": [
      { title: "SKN®", body: "UI/UX designer for insurance, fintech, healthcare and AI products." },
      { title: "Services", body: "UX research · UI design · Prototypes · Design systems" },
      {
        title: "Elsewhere",
        links: [
          { label: "Instagram", href: "https://www.instagram.com/" },
          { label: "Dribbble", href: "https://dribbble.com/" },
          { label: "Behance", href: "https://www.behance.net/" },
          { label: "LinkedIn", href: "https://www.linkedin.com/" },
        ],
      },
      { title: "Based", body: "Bengaluru, India. Working with teams anywhere." },
    ] satisfies MorphFooterColumn[],
    "footer.pile": {
      hint: "( Grab · throw · play )",
      stickers: [
        { label: "Research", kind: "pill", tone: "cream" },
        { label: "User flows", kind: "pill", tone: "mint" },
        { label: "Wireframes", kind: "pill", tone: "cream" },
        { label: "Prototypes", kind: "pill", tone: "ink" },
        { label: "Design systems", kind: "pill", tone: "mint" },
        { label: "Motion", kind: "pill", tone: "cream" },
        { label: "UX writing", kind: "pill", tone: "cream" },
        { label: "Usability tests", kind: "pill", tone: "ink" },
        { label: "Ship it", kind: "pill", tone: "mint" },
        { label: "Dribbble ↗", kind: "pill", tone: "cream", href: "https://dribbble.com/" },
        { label: "LinkedIn ↗", kind: "pill", tone: "ink", href: "https://www.linkedin.com/" },
        { label: "Behance ↗", kind: "pill", tone: "mint", href: "https://www.behance.net/" },
        { label: "Ask why", kind: "badge", tone: "cream", icon: "question" },
        { label: "Drag me", kind: "badge", tone: "mint", icon: "cursor" },
        { label: "Take ctrl", kind: "badge", tone: "ink", icon: "key" },
        { label: "Think", kind: "badge", tone: "cream", icon: "brain" },
      ],
    } satisfies MorphPile,
    "footer.contact": { label: "Say hi to SKN® ↗", href: "mailto:sakinkumar@hotmail.com" },
    "footer.backToTop": "Back to top ↑",
    "footer.credit": "© 2026 SKN®",
    "footer.stairPattern": [
      "000000000000000000000000",
      "000000000000100000010100",
      "000111110001110000011111",
      "111111111111111111111111",
    ],

    /* --------------------------------------------------------------- home */
    "home.hero.titleLines": ["UI you", "can feel."],
    "home.hero.shape": "folder",
    "home.about.label": "Research",
    "home.about.statement": "Good UI answers the question before you ask it",
    "home.about.shape": "question",
    "home.work.label": "Selected work",
    "home.work.shape": "asterisk",
    "home.work.cta": { label: "All work ↗", href: "/work" },
    "home.manifesto.label": "Interaction",
    "home.manifesto.quote": "“If it needs a tooltip, it needs a redesign.”",
    "home.manifesto.shape": "cursor",
    "home.control.label": "What I do",
    "home.control.title": "Flip the switch.",
    "home.control.body":
      "I’m SKN®, a UI/UX designer. I turn messy flows into screens people get on the first try: research, wireframes, prototypes, design systems, and the last ten percent with engineers.",
    "home.control.shape": "toggle",

    /* --------------------------------------------------------------- work */
    "work.hero.titleLines": ["Open the", "folder."],
    "work.hero.shape": "folder",
    "work.projects.label": "Projects",
    "work.projects.shape": "bubble",
    "work.projects.yours": {
      label: "( yours )",
      title: "Your product, next.",
      body: "Got a messy flow? Send it over ↗",
      href: "/contact",
    } satisfies MorphYoursNext,
    "work.reel.label": "Keep scrolling",
    "work.reel.shape": "cursor",
    "work.process.label": "Process",
    "work.process.shape": "toggle",
    "work.process.title": "From fuzzy to Figma to shipped.",
    "work.process.steps": [
      { n: "01", title: "Discover", body: "Interviews, analytics and a hard look at the current flow." },
      { n: "02", title: "Map", body: "User flows and wireframes until the path is obvious." },
      { n: "03", title: "Design", body: "Hi-fi UI, motion and a system that scales." },
      { n: "04", title: "Ship", body: "Dev-ready specs, QA and fixes after launch." },
    ] satisfies MorphStep[],

    /* --------------------------------------------------------------- about */
    "about.hero.titleLines": ["Pixels", "on purpose."],
    "about.hero.shape": "cursor",
    "about.intro.label": "Who I am",
    "about.intro.statement": "I design the part people touch",
    "about.intro.body":
      "SKN® is one UI/UX designer in Bengaluru with 13 years across insurance, fintech, healthcare and agentic AI. I’ve led a team of 14, and I still push my own pixels.",
    "about.intro.shape": "question",
    "about.principles.label": "How I work",
    "about.principles.title": "Four rules I design by.",
    "about.principles.steps": [
      { n: "01", title: "Ask first", body: "Every brief hides a better question. I talk to users before I open Figma." },
      { n: "02", title: "Sketch ugly", body: "Ten rough flows beat one polished guess. Boxes, arrows, repeat." },
      { n: "03", title: "Move with intent", body: "Motion shows where things came from and where they went. If it only decorates, it goes." },
      { n: "04", title: "Stay to the end", body: "Tokens, specs, edge cases, empty states. I sit with engineers until it matches." },
    ] satisfies MorphStep[],
    "about.principles.shape": "asterisk",
    "about.experience.label": "Path",
    "about.experience.title": "Three chapters so far.",
    "about.experience.rows": [
      { period: "2025 — Now", title: "Senior Product Designer", detail: "Agentic AI & SaaS" },
      { period: "2019 — 2025", title: "Creative Designer & Manager", detail: "Led a 14-person design team" },
      { period: "2016 — 2018", title: "Senior UI/UX Designer", detail: "Insurance, fintech & healthcare" },
    ] satisfies MorphExperienceRow[],
    "about.experience.shape": "key",
    "about.toolkit.label": "Toolkit",
    "about.toolkit.title": "Figma, Framer, ProtoPie, After Effects, Rive, Blender, Illustrator, Maze, Notion",
    "about.toolkit.cta": { label: "Let’s talk ↗", href: "/contact" },
    "about.toolkit.shape": "toggle",

    /* -------------------------------------------------------------- contact */
    "contact.hero.titleLines": ["Tap to", "start."],
    "contact.hero.shape": "toggle",
    "contact.reach.label": "Say hello",
    "contact.reach.cta": { label: "Say hi to SKN® ↗", href: "mailto:sakinkumar@hotmail.com" },
    "contact.reach.groups": [
      {
        label: "Socials",
        links: [
          { label: "Dribbble ↗", href: "https://dribbble.com/" },
          { label: "LinkedIn ↗", href: "https://www.linkedin.com/" },
          { label: "Behance ↗", href: "https://www.behance.net/" },
          { label: "Instagram ↗", href: "https://www.instagram.com/" },
        ],
      },
      { label: "Good fit", body: "Product UI, UX research, design systems and prototypes." },
      { label: "Based", body: "Bengaluru, India. Working with teams anywhere." },
    ] satisfies MorphContactGroup[],
    "contact.reach.shape": "key",
    "contact.brief.label": "A good brief has",
    "contact.brief.title": "Send the messy version.",
    "contact.brief.steps": [
      { n: "01", title: "The problem", body: "What’s broken, for whom, and how you know." },
      { n: "02", title: "The timeline", body: "When it needs to ship, and what can’t move." },
      { n: "03", title: "The limits", body: "Budget, tech stack, team. The real edges." },
    ] satisfies MorphStep[],
    "contact.brief.cta": { label: "Email me ↗", href: "mailto:sakinkumar@hotmail.com?subject=New%20project" },
    "contact.brief.shape": "question",

    /* ---------------------------------------------------------------- guide */
    "guide.hero.label": "Template guide",
    "guide.hero.title": "Make it yours.",
    "guide.hero.body":
      "Everything you need to turn this template into your portfolio: colours, fonts, projects, the glass objects and the effects. Delete this page before you publish your own site.",
    "guide.chapters": [
      {
        id: "start-here",
        n: "01",
        title: "Start here",
        blocks: [
          {
            kind: "list",
            items: [
              "1. Remix the template and open it in Framer.",
              "2. Site Settings → General: change the site title, description, favicon and social image.",
              "3. Replace “SKN®” with your name. It sits in the Navigation and Footer components and in page titles.",
              "4. Publish. Connect your own domain in Site Settings → Domains.",
            ],
          },
        ],
      },
      {
        id: "colours-and-dark-mode",
        n: "02",
        title: "Colours and dark mode",
        blocks: [
          {
            kind: "p",
            text: "All colours are tokens in Assets → Colors. Each has a light and a dark value; the switch in the navigation flips between them.",
          },
          {
            kind: "list",
            items: [
              "SKN/Page — page background, glass background, loader",
              "SKN/Text — main text and lines",
              "SKN/Line — thin dividers",
              "SKN/Muted — secondary text",
              "SKN/Surface — cards",
              "SKN/Jelly Pink — accent: buttons, markers, footer, pixel effects",
              "SKN/Mint — second accent",
              "SKN/Ink, SKN/Cream — fixed dark and light for coloured blocks",
            ],
          },
          {
            kind: "p",
            text: "Change a token once and it updates everywhere. The site opens in light mode; to change that, select the theme switch in the Navigation component and set Default to Light, Dark or System.",
          },
        ],
      },
      {
        id: "fonts-and-text-styles",
        n: "03",
        title: "Fonts and text styles",
        blocks: [
          {
            kind: "p",
            text: "Text uses shared styles in Assets → Text Styles. Change the font inside a style and everything using it follows.",
          },
          {
            kind: "list",
            items: [
              "SKN/Display, Statement, Heading, Title — BBH Bartle",
              "SKN/Body — Didact Gothic",
              "SKN/Label — small labels and captions",
            ],
          },
          { kind: "p", text: "All fonts are free Google Fonts." },
        ],
      },
      {
        id: "projects-cms",
        n: "04",
        title: "Projects (CMS)",
        blocks: [
          {
            kind: "p",
            text: "Projects live in the Work collection. Each one becomes a page at /work/your-slug with seven chapters.",
          },
          {
            kind: "list",
            items: [
              "Title, Slug, Summary — name, URL part, one-line description",
              "Services, Year, Client, Role, Timeline — facts under the cover",
              "Cover — main image, about 1600 × 1200",
              "Problem, Goal — chapter 01",
              "Process — chapter 02, one row per step",
              "Wireframes — chapter 03, images with captions",
              "Workshops, Workshop photos — chapter 04",
              "Case study, Feature image, Gallery — chapter 05",
              "Outcome, Results — chapter 06, number cards",
              "Learnings — chapter 07",
            ],
          },
          {
            kind: "p",
            text: "The sticky project showcase on Home and Work is the PixelCycler component. Select it and edit its Items: image, title, subtitle and link. For the link pick Work detail, then the project.",
          },
        ],
      },
      {
        id: "glass-objects",
        n: "05",
        title: "Glass objects",
        blocks: [
          {
            kind: "p",
            text: "Every page has one GlassStory component. It draws a glass object that changes shape as visitors scroll past sections.",
          },
          {
            kind: "list",
            items: [
              "Stages — one row per section: Shape (bubble, question, asterisk, cursor, key, folder, toggle), Section (the section’s Element ID), and X, Y, Scale",
              "Background — keep it on SKN/Page so it matches light and dark mode",
              "Tint — colour of the reflections",
              "Label — text on the key shape",
              "Quality — lower it if older phones feel slow",
            ],
          },
          {
            kind: "p",
            text: "Tablet and phone have their own stages, so you can move the object out of the text on small screens.",
          },
        ],
      },
      {
        id: "effects",
        n: "06",
        title: "Effects",
        blocks: [
          {
            kind: "p",
            text: "Site-wide effects sit in the Site Layout template, in the Global effects frame: SmoothScroll, PixelWipe (link transition), CursorDot and GrainOverlay. Delete any you don’t want.",
          },
          {
            kind: "list",
            items: [
              "PixelLoader — loading screen on Home; set its colour to your page token",
              "LiveClockTicker — “Time in: city”; edit cities and time zones",
              "ScrollWordRoll — headings that roll as you scroll",
              "PixelHoverTrail — blocky trail on the quote",
              "PixelStairEdge — stepped edge above the footer",
              "GravityPlayground — throwable stickers in the footer; edit labels and links",
              "withBackToTop — code override for Back to top links",
            ],
          },
        ],
      },
      {
        id: "navigation-footer-and-seo",
        n: "07",
        title: "Navigation, footer and SEO",
        blocks: [
          {
            kind: "p",
            text: "Navigation, Footer and Button are components: edit once, every page updates. Social links are in the Footer and on Contact.",
          },
          {
            kind: "p",
            text: "Each page has its own title and description in Page Settings. Work detail fills them from the project’s Title and Summary and uses the Cover as the share image.",
          },
        ],
      },
      {
        id: "support",
        n: "08",
        title: "Support",
        blocks: [
          { kind: "p", text: "Morph is free. Questions or bugs: message me on Framer at framer.com/@sakin-kumar." },
        ],
      },
    ] satisfies MorphGuideChapter[],

    /* ------------------------------------------------------------- notFound */
    "notFound.label": "404",
    "notFound.title": "Lost click.",
    "notFound.body": "This page isn’t here. Maybe it never was.",
    "notFound.primary": { label: "Go home ↗", href: "/" },
    "notFound.secondary": { label: "See the work ↗", href: "/work" },
    "notFound.shape": "question",

    /* ---------------------------------------------- work detail chrome copy */
    "workDetail.hero.shape": "folder",
    "workDetail.labels": {
      chapters: [
        { n: "01", title: "Problem and goal" },
        { n: "02", title: "Process" },
        { n: "03", title: "Wireframes" },
        { n: "04", title: "Group discussion and client reviews" },
        { n: "05", title: "Final design" },
        { n: "06", title: "Results" },
        { n: "07", title: "What I learned" },
      ],
      problem: "The problem",
      goal: "The goal",
      back: "Back to",
      allWork: "All work",
      facts: { client: "Type", role: "Role", timeline: "Platform", year: "Year" },
    } satisfies MorphDetailLabels,

    /* ------------------------------------------- CMS: Work (4 case studies) */
    "work.items": [
      {
        slug: "agent-on-shift",
        title: "Agent on Shift",
        year: "2026",
        services: "Agentic UX · Dashboard",
        summary: "An AI agent that does the routine work and knows when to ask a person.",
        client: "Concept project",
        role: "UI/UX designer",
        timeline: "Web app & mobile",
        cover: img("agent-on-shift-cover.jpg", "Agent dashboard on a laptop in a leather chair"),
        problem:
          "AI agent dashboards show everything the agent did. That’s a log, not a product. The person in charge can’t tell what needs them.",
        goal: "Show what’s done and what needs a person, and make every decision one clear click with the reason attached.",
        process: [
          { phase: "Week 1", title: "Listen", detail: "Talked to support leads about how they check automated work today." },
          { phase: "Week 2", title: "Sort", detail: "Grouped agent actions into three piles: routine, needs a check, needs a person." },
          { phase: "Week 3", title: "Sketch", detail: "Compared a full log, charts, and a split between done and needs you." },
          { phase: "Week 4", title: "Test", detail: "Ran a morning shift scenario with a support lead, start to finish." },
        ],
        wireframes: [
          { image: img("agent-on-shift-wireframe-core-flow.jpg", "Lo-fi wireframes of the agent on shift core flow"), caption: "Core flow" },
          { image: img("agent-on-shift-wireframe-explorations.jpg", "Wireframe explorations for agent on shift"), caption: "Explorations, one kept" },
        ],
        workshops:
          "A team session to agree when the agent must stop and ask, then a review with a support lead. She wanted the reason before the button, so every card now says why the agent stopped.",
        workshopPhotos: [
          { image: img("agent-on-shift-workshop-agreeing-when-to-stop.jpg", "Agreeing when the agent must stop"), caption: "Agreeing when the agent must stop" },
          { image: img("agent-on-shift-workshop-paper-sketches.jpg", "Paper sketches with the support team"), caption: "Paper sketches with the support team" },
        ],
        caseStudy: [
          {
            heading: "The question",
            body: "Most AI dashboards show everything the agent did. That’s a log, not a product. What does the person in charge need to see?",
          },
          {
            heading: "The idea",
            body: "Lead with the split: what’s done and what needs you. Finished work shrinks to small green squares. Decisions arrive as cards, with the reason and the proof attached.",
          },
          {
            heading: "The details",
            body: "Each request says why the agent stopped, such as a refund over its limit. You can approve it or change it, and every action stays in the log.",
          },
        ],
        featureImage: img("agent-on-shift-feature-refund-approval.jpg", "Refund approval screen on a phone over ribbed metal"),
        gallery: [
          img("agent-on-shift-gallery-dashboard-on-water.jpg", "Agent dashboard on a laptop resting on water"),
          img("agent-on-shift-gallery-phone-refund.jpg", "Hand holding a phone with a refund approval"),
        ],
        outcome:
          "A dashboard that leads with the split. Finished work shrinks to green squares, and decisions arrive as cards with the reason and the proof.",
        results: [
          { value: "2", label: "Buttons on every decision" },
          { value: "1", label: "Reason shown before you approve" },
          { value: "100%", label: "Of actions logged" },
        ],
        learnings: "With agents, the design job is deciding when to interrupt. Everything else is a log.",
      },
      {
        slug: "three-tap-claim",
        title: "Three-Tap Claim",
        year: "2026",
        services: "UX flow · Mobile UI",
        summary: "File an insurance claim by saying what happened. Three taps, no forms.",
        client: "Concept project",
        role: "UI/UX designer",
        timeline: "iOS app",
        cover: img("three-tap-claim-cover.jpg", "Phone with a claim screen on black stones"),
        problem:
          "Filing a claim means fourteen fields and a policy number most people can’t find. And people file on the worst day of their month, often from the side of a road. Many give up and call the helpline instead.",
        goal: "Get someone from “something happened” to “claim filed” in three taps, without typing, and show them what happens next.",
        process: [
          { phase: "Week 1", title: "Listen", detail: "Listened to recorded support calls and listed every question the claim form asks." },
          { phase: "Week 2", title: "Cut", detail: "Kept only what the insurer needs on day one. Everything else can wait for a follow-up." },
          { phase: "Week 3", title: "Sketch", detail: "Tried four ways in: a long form, a chat bot, a list and tiles with voice." },
          { phase: "Week 4", title: "Test", detail: "Put the tiles and voice version in front of five people, on their own phones." },
        ],
        wireframes: [
          { image: img("three-tap-claim-wireframe-core-flow.jpg", "Lo-fi wireframes of the three tap claim core flow"), caption: "Core flow" },
          { image: img("three-tap-claim-wireframe-explorations.jpg", "Wireframe explorations for three tap claim"), caption: "Explorations, one kept" },
        ],
        workshops:
          "Two crit sessions with designers on the team, then a review with the claims lead. She pushed back on voice: what if the app hears it wrong? So it now reads the claim back before anything is sent.",
        workshopPhotos: [
          { image: img("three-tap-claim-workshop-crit-session.jpg", "Crit session: cutting the form down"), caption: "Crit session: cutting the form down" },
          { image: img("three-tap-claim-workshop-claims-lead-review.jpg", "Review with the claims lead"), caption: "Review with the claims lead" },
        ],
        caseStudy: [
          {
            heading: "The question",
            body: "People file a claim on a bad day, and most claim forms ask for a policy number first. What if the app started with a human question instead?",
          },
          {
            heading: "The idea",
            body: "One screen asks “What happened?” Pick car, health, travel or home, then hold the button and say it out loud. The app turns your words into a claim and shows it back to you.",
          },
          {
            heading: "The details",
            body: "Every status is a plain sentence with a time next to it. The payout is the biggest thing on the screen, because it’s the only thing you came for.",
          },
        ],
        featureImage: img("three-tap-claim-feature-claim-approved.jpg", "Claim approved screen on a phone between metal rails"),
        gallery: [
          img("three-tap-claim-gallery-hold-to-talk.jpg", "Hand pressing the hold-to-talk button"),
          img("three-tap-claim-gallery-approved-claim.jpg", "Hand holding a phone with an approved claim"),
        ],
        outcome:
          "A claim that starts with a human question. Three taps to file, a read-back before sending, and a status screen that answers “when do I get paid?” first.",
        results: [
          { value: "3", label: "Taps from open to filed" },
          { value: "0", label: "Form fields to fill" },
          { value: "4", label: "Plain-word status steps" },
        ],
        learnings: "The form was never the hard part. Trust was. Reading the claim back did more than any visual polish.",
      },
      {
        slug: "safe-to-spend",
        title: "Safe to Spend",
        year: "2026",
        services: "Product design · UI",
        summary: "A money app with one number on the home screen: what you can spend today.",
        client: "Concept project",
        role: "UI/UX designer",
        timeline: "Android & iOS app",
        cover: img("safe-to-spend-cover.jpg", "Dark money app on a phone over ribbed metal"),
        problem:
          "Banking apps show a balance and leave the maths to you. Rent, bills and the trip in March are already spoken for, so the balance quietly lies.",
        goal: "Answer one question on the home screen: how much can I spend today without breaking anything?",
        process: [
          { phase: "Week 1", title: "Listen", detail: "Talked to people about how they decide on a purchase. Most did the maths in their heads, and got it wrong." },
          { phase: "Week 2", title: "Model", detail: "Wrote the rule: balance, minus bills, minus goals, spread over the days until payday." },
          { phase: "Week 3", title: "Sketch", detail: "Tried a pie chart, a list and bars before landing on one number." },
          { phase: "Week 4", title: "Test", detail: "Showed the number cold and asked one question: can you buy these shoes?" },
        ],
        wireframes: [
          { image: img("safe-to-spend-wireframe-core-flow.jpg", "Lo-fi wireframes of the safe to spend core flow"), caption: "Core flow" },
          { image: img("safe-to-spend-wireframe-explorations.jpg", "Wireframe explorations for safe to spend"), caption: "Explorations, one kept" },
        ],
        workshops:
          "A working session with a finance friend to check the rule, then a review with two people who track spending in spreadsheets. They wanted to see the maths, so the number became something you can tap and open.",
        workshopPhotos: [
          { image: img("safe-to-spend-workshop-mapping-promises.jpg", "Mapping where money is already promised"), caption: "Mapping where money is already promised" },
          { image: img("safe-to-spend-workshop-number-review.jpg", "Review: is the number believable?"), caption: "Review: is the number believable?" },
        ],
        caseStudy: [
          {
            heading: "The question",
            body: "Banking apps show a balance, then leave you to do the maths. Rent is due, a trip is coming, and you just want to know if you can buy the shoes.",
          },
          {
            heading: "The idea",
            body: "Take the balance, subtract everything already promised, and show what’s left for today. One number in big type. Tap it to see how it was worked out.",
          },
          {
            heading: "The details",
            body: "Goals fill up square by square, so progress looks like something you built. The app suggests one swap at a time and never scolds.",
          },
        ],
        featureImage: img("safe-to-spend-feature-savings-goal.jpg", "Hand holding a phone with a savings goal"),
        gallery: [
          img("safe-to-spend-gallery-goal-on-stones.jpg", "Savings goal screen on black stones"),
          img("safe-to-spend-gallery-app-between-rails.jpg", "Money app on a phone between metal rails"),
        ],
        outcome: "One number in big type, one tap away from its working, and goals that fill up square by square.",
        results: [
          { value: "1", label: "Number on the home screen" },
          { value: "100", label: "Squares in every goal" },
          { value: "0", label: "Pie charts" },
        ],
        learnings: "People trust a number they can open. Showing the working built more confidence than any chart.",
      },
      {
        slug: "calm-queue",
        title: "Calm Queue",
        year: "2026",
        services: "Service design · UI",
        summary: "A clinic queue that tells you where you stand, so the waiting room gets quieter.",
        client: "Concept project",
        role: "UI/UX designer",
        timeline: "iOS app & web desk",
        cover: img("calm-queue-cover.jpg", "Clinic schedule on a laptop resting on water"),
        problem:
          "Clinic waiting rooms run on guesswork. Patients ask the desk, the desk asks the nurse, and nobody can say how long the wait really is.",
        goal: "Let the queue speak for itself, on the patient’s phone and at the front desk, so the room gets quieter.",
        process: [
          { phase: "Week 1", title: "Observe", detail: "Spent a morning in a waiting room and wrote down every question asked at the desk." },
          { phase: "Week 2", title: "Map", detail: "Mapped one day from both sides: the patient’s and the front desk’s." },
          { phase: "Week 3", title: "Sketch", detail: "Tested token numbers, lists and minutes against simple shapes." },
          { phase: "Week 4", title: "Test", detail: "Showed the patient view to people waiting in a busy room." },
        ],
        wireframes: [
          { image: img("calm-queue-wireframe-core-flow.jpg", "Lo-fi wireframes of the calm queue core flow"), caption: "Core flow" },
          { image: img("calm-queue-wireframe-explorations.jpg", "Wireframe explorations for calm queue"), caption: "Explorations, one kept" },
        ],
        workshops:
          "A whiteboard session to map the front desk’s day, then a review with the clinic manager. She asked for gaps to stay visible, so a free slot can go to a walk-in or stay a break.",
        workshopPhotos: [
          { image: img("calm-queue-workshop-desk-day.jpg", "Mapping the front desk’s day"), caption: "Mapping the front desk’s day" },
          { image: img("calm-queue-workshop-manager-review.jpg", "Review with the clinic manager"), caption: "Review with the clinic manager" },
        ],
        caseStudy: [
          {
            heading: "The question",
            body: "Waiting feels longest when nobody tells you anything. Patients ask the desk, the desk asks the nurse, and everyone loses a minute. Could the queue speak for itself?",
          },
          {
            heading: "The idea",
            body: "Your phone shows two circles and a pink square. The square is you. If the doctor runs late, it says so and tells you to get a coffee.",
          },
          {
            heading: "The details",
            body: "The desk sees the same day as blocks of colour, one column per doctor. Gaps stay visible, so a spare slot can go to someone who needs it or stay a break.",
          },
        ],
        featureImage: img("calm-queue-feature-queue-position.jpg", "Hand holding a phone with a queue position"),
        gallery: [
          img("calm-queue-gallery-queue-on-stones.jpg", "Queue screen on black stones"),
          img("calm-queue-gallery-schedule-in-chair.jpg", "Clinic schedule on a laptop in a chair"),
        ],
        outcome: "Two views of one queue. Patients see where they stand at a glance. The desk sees the whole day as blocks of colour.",
        results: [
          { value: "2", label: "Screens, one shared queue" },
          { value: "1", label: "Pink square, always you" },
          { value: "0", label: "Jargon on the patient side" },
        ],
        learnings: "Shapes beat numbers in a stressful room. “Running late, get a coffee” calmed people more than an exact time.",
      },
    ] satisfies MorphWork[],
  },
}
