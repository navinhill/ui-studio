import type { MediaRef, TemplateContent } from "../../schema.ts"

/* ---------------------------------------------------------- slot shapes */

export type MorrowLink = { label: string; href: string }
export type MorrowBlock =
  | { kind: "p"; text: string }
  | { kind: "h2"; text: string }
  | { kind: "ul"; items: string[] }

export type MorrowNavGroup = { title: string; items: MorrowLink[] }
export type MorrowNavMenu = {
  groups: MorrowNavGroup[]
  featured: {
    eyebrow: string
    name: string
    metric: string
    label: string
    cta: MorrowLink
    art: MediaRef
  }
}

export type MorrowCta = {
  eyebrow: string
  title: string
  body: string
  primary: MorrowLink
  secondary: MorrowLink
  avatars: MediaRef[]
}

export type MorrowStep = { meta: string; title: string; body: string }
export type MorrowProcess = { title: string; subtitle: string; steps: MorrowStep[] }

export type MorrowFaqHeader = { title: string; subtitle: string; action: MorrowLink; slugs: string[] }

export type MorrowPlan = {
  name: string
  tagline: string
  prices: string[]
  unit: string
  badge: string
  featured: boolean
  lengthLabel: string
  length: string
  lengthPercent: number
  features: string[]
  cta: MorrowLink
}
export type MorrowPlanSwitch = { lead: string; options: string[]; note: string }
export type MorrowPlans = {
  title: string
  subtitle: string
  action: MorrowLink
  switch: MorrowPlanSwitch
  plans: MorrowPlan[]
  footnote: string
}

export type MorrowCompareRow = { label: string; values: string[] }

export type MorrowStat = { value: string; label: string }
export type MorrowCountStat = { value: number; prefix: string; suffix: string; label: string }
export type MorrowValue = { title: string; body: string }
export type MorrowPerk = { title: string; body: string }

export type MorrowReview = {
  slug: string
  quote: string
  name: string
  role: string
  company: string
  result: string
  resultLabel: string
  caseSlug: string
  featured: boolean
  order: number
  avatar: MediaRef
  portrait: MediaRef
  logo: MediaRef
}
export type MorrowReviewsHeader = {
  title: string
  subtitle: string
  action: MorrowLink
  labels: { result: string; client: string }
}

export type MorrowTeamMember = {
  slug: string
  name: string
  role: string
  bio: string
  linkedin: string
  order: number
  photo: MediaRef
}

export type MorrowClient = { name: string; slug: string; order: number; logo: MediaRef }
export type MorrowTopic = { name: string; slug: string; order: number }

export type MorrowQuestion = {
  slug: string
  question: string
  answer: string
  group: string
  home: boolean
  order: number
}

export type MorrowService = {
  slug: string
  name: string
  summary: string
  audience: string
  deliverables: string[]
  duration: string
  from: string
  order: number
  art: MediaRef
  body: MorrowBlock[]
}
export type MorrowServiceLabels = {
  back: MorrowLink
  facts: { duration: string; from: string; audience: string }
  includedTitle: string
  includedNote: string
  cta: MorrowLink
  related: { title: string; subtitle: string; action: MorrowLink }
  other: { title: string; subtitle: string; action: MorrowLink }
}

export type MorrowCaseMetric = { value: string; label: string }
export type MorrowCase = {
  slug: string
  brand: string
  title: string
  summary: string
  industry: string
  service: string
  serviceSlug: string
  size: string
  duration: string
  year: string
  featured: boolean
  order: number
  metrics: MorrowCaseMetric[]
  art: MediaRef
  photo: MediaRef
  challenge: string[]
  approach: string[]
  result: string[]
  quote: string
  quoteName: string
  quoteRole: string
}
export type MorrowCaseLabels = {
  facts: { industry: string; service: string; size: string; length: string }
  story: { challenge: string; approach: string; result: string }
  more: { title: string; subtitle: string; action: MorrowLink }
}

export type MorrowPost = {
  slug: string
  title: string
  excerpt: string
  date: string
  dateISO: string
  readMinutes: number
  readTime: string
  topic: string
  topicSlug: string
  cover: MediaRef
  body: MorrowBlock[]
}
export type MorrowPostLabels = {
  back: MorrowLink
  publishedLabel: string
  readingLabel: string
  readUnit: string
  aside: { title: string; body: string; cta: MorrowLink }
  more: { title: string; subtitle: string; action: MorrowLink }
}

export type MorrowFilterLabels = {
  searchLabel: string
  searchPlaceholder: string
  topicLabel: string
  topicAll: string
  clearLabel: string
  empty: string
}

export type MorrowRole = {
  slug: string
  title: string
  team: string
  location: string
  type: string
  salary: string
  summary: string
  order: number
  body: MorrowBlock[]
}
export type MorrowRoleLabels = {
  back: MorrowLink
  facts: { team: string; location: string; type: string; salary: string }
  apply: {
    title: string
    nameLabel: string
    namePlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    linkLabel: string
    linkPlaceholder: string
    messageLabel: string
    messagePlaceholder: string
    submit: string
  }
}

export type MorrowContactForm = {
  nameLabel: string
  namePlaceholder: string
  emailLabel: string
  emailPlaceholder: string
  companyLabel: string
  companyPlaceholder: string
  sizeLabel: string
  sizeOptions: string[]
  messageLabel: string
  messagePlaceholder: string
  submit: string
}
export type MorrowContactInfo = {
  email: string
  phone: string
  office: string
  hours: string
  labels: { email: string; phone: string; office: string; hours: string }
}

export type MorrowTimelinePhase = { title: string }
export type MorrowTimeline = {
  result: number
  prefix: string
  suffix: string
  weeks: number
  projectWeeks: number
  installWeeks: number
  weekWord: string
  rangeText: string
  oneText: string
  phases: MorrowTimelinePhase[]
  ariaLabel: string
}

export type MorrowLegalDoc = { title: string; updated: string; blocks: MorrowBlock[] }

export type MorrowNewsletter = { title: string; label: string; placeholder: string; cta: string }

const img = (src: string, alt: string): MediaRef => ({ media: "image", src, alt })

/* --------------------------------------------------------------- content */

/**
 * Replaceable content extracted from the rebuilt Morrow site (framer-templates-rebuilt/morrow) and its archive
 * (9 CMS collections, 66 media files). Media `src` values resolve against the manifest `assetBase`
 * (`/templates/morrow` by default).
 */
export const MORROW_CONTENT: TemplateContent = {
  nav: [
    { label: "Services", href: "/services" },
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
    { label: "Insights", href: "/insights" },
    { label: "Pricing", href: "/pricing" },
  ],
  slots: {
    /* ------------------------------------------------------------- brand & nav */
    "brand.name": "Morrow",
    "nav.locale": "EN",
    "nav.localeIconLabel": "Language",
    "nav.menuLabel": "Menu",
    "nav.pagesLabel": "Pages",
    "nav.cta": { label: "Book a call", href: "/contact" },
    "nav.menu": {
      groups: [
        {
          title: "Main pages",
          items: [
            { label: "Home", href: "/" },
            { label: "About", href: "/about" },
            { label: "Services", href: "/services" },
            { label: "Work", href: "/work" },
            { label: "Pricing", href: "/pricing" },
            { label: "Insights", href: "/insights" },
            { label: "Careers", href: "/careers" },
            { label: "Contact", href: "/contact" },
          ],
        },
        {
          title: "Detail pages",
          items: [
            { label: "Service page", href: "/services/growth-strategy" },
            { label: "Case study", href: "/work/norrbrook" },
            { label: "Article", href: "/insights/how-to-raise-prices-without-losing-your-best-customers" },
            { label: "Open role", href: "/careers/senior-consultant-pricing" },
          ],
        },
        {
          title: "Other pages",
          items: [
            { label: "Privacy policy", href: "/privacy" },
            { label: "Terms", href: "/terms" },
            { label: "404 page", href: "/404" },
          ],
        },
      ],
      featured: {
        eyebrow: "Case study",
        name: "Norrbrook",
        metric: "127%",
        label: "net revenue retention, up from 96%",
        cta: { label: "Read the case study", href: "/work/norrbrook" },
        art: img("art-indigo.jpg", "Gradient artwork for the Norrbrook case study"),
      },
    },

    /* ------------------------------------------------------------- common */
    "common.cta": {
      eyebrow: "Talk to a partner, not a sales team",
      title: "Tell us what you’re deciding",
      body: "A partner replies within one working day. The first call is free.",
      primary: { label: "Book a call", href: "/contact" },
      secondary: { label: "hello@morrow.co", href: "mailto:hello@morrow.co" },
      avatars: [
        img("face-maren.jpg", "Maren Visser, managing partner"),
        img("face-daniel.jpg", "Daniel Okafor, partner, pricing"),
        img("face-sofie.jpg", "Sofie Lindgren, partner, operations"),
        img("face-tomas.jpg", "Tomás Reyes, partner, growth"),
      ],
    },
    "common.process": {
      title: "How a project runs",
      subtitle: "Nine weeks on average, a fixed fee and a partner in every meeting.",
      steps: [
        { meta: "Weeks 1 to 2", title: "Listen", body: "We interview your leadership team, read your numbers and agree the one decision this project has to support." },
        { meta: "Weeks 3 to 6", title: "Research", body: "Customer calls, market work and models. You see the findings every two weeks while they’re still taking shape." },
        { meta: "Weeks 7 to 9", title: "Decide", body: "We bring two or three options with full numbers and help your team choose one in a single working session." },
        { meta: "Next 90 days", title: "Put it in place", body: "A plan with owners and dates, and a partner who checks in every two weeks while it goes live." },
      ],
    },
    "common.reviews": {
      title: "In our clients’ words",
      subtitle: "What changed after the work, with the number that proves it.",
      action: { label: "All case studies", href: "/work" },
      labels: { result: "Result", client: "Client" },
    },
    "common.contact": {
      email: "hello@morrow.co",
      phone: "+31 20 794 1180",
      office: "Prinsengracht 711, 1017 JW Amsterdam",
      hours: "Monday to Friday, 9:00 to 18:00 CET",
      labels: { email: "Email", phone: "Phone", office: "Office", hours: "Hours" },
    },

    /* ------------------------------------------------------------- home */
    "home.hero.status": "Taking on two new clients for January 2027",
    "home.hero.title": "Strategy and operations consulting for growing companies",
    "home.hero.body": "We help founders and leadership teams choose where to grow, price what they sell and fix how the business runs. A partner leads every engagement from the first call to the last meeting.",
    "home.hero.primary": { label: "Book a call", href: "/contact" },
    "home.hero.secondary": { label: "See our work", href: "/work" },
    "home.hero.timeline": {
      result: 24,
      prefix: "+",
      suffix: "%",
      weeks: 52,
      projectWeeks: 9,
      installWeeks: 13,
      weekWord: "Week",
      rangeText: "Weeks {a} to {b}",
      oneText: "Week {a}",
      phases: [{ title: "Listen" }, { title: "Research" }, { title: "Decide" }, { title: "Put it in place" }, { title: "Results" }],
      ariaLabel: "Weekly revenue growth of Morrow clients over the first 52 weeks: plus 24% by week 52.",
    },
    "home.hero.proof": "Trusted by the leadership teams of 160+ companies",

    "home.intro.statement": "Morrow is a team of 14 consultants in Amsterdam. Most of us ran companies before we advised them, so we work on the calls you actually have to make this year, and we stay until they’re in place.",
    "home.intro.stats": [
      { value: 80, prefix: "", suffix: "+", label: "years advising growing companies" },
      { value: 160, prefix: "", suffix: "+", label: "engagements since 2014" },
      { value: 90, prefix: "", suffix: "%", label: "of clients come back for a second project" },
    ],

    "home.services.title": "Six ways we help growing companies",
    "home.services.subtitle": "Fixed-fee projects, each with a partner in every meeting.",
    "home.services.action": { label: "All services", href: "/services" },

    "home.work.title": "Recent work and what changed",
    "home.work.subtitle": "Recent projects, with the numbers our clients agreed to share.",
    "home.work.action": { label: "All case studies", href: "/work" },

    "home.plans.title": "Three ways to hire us",
    "home.plans.subtitle": "Fixed fees, agreed in writing before we start.",
    "home.plans.action": { label: "Compare the details", href: "/pricing" },

    "home.team.title": "The partners who lead your project",
    "home.team.subtitle": "One of our four partners leads every project, start to finish.",
    "home.team.action": { label: "About Morrow", href: "/about" },

    "home.insights.title": "Notes on pricing, growth and running a company",
    "home.insights.subtitle": "Short articles from our partners, written from client work.",
    "home.insights.action": { label: "All articles", href: "/insights" },

    "home.faq": {
      title: "Questions we hear before every project",
      subtitle: "Can’t find yours? Email us and a partner will reply within a day.",
      action: { label: "hello@morrow.co", href: "mailto:hello@morrow.co" },
      slugs: [
        "what-size-of-company-do-you-work-with",
        "who-will-we-work-with",
        "how-much-does-an-engagement-cost",
        "how-long-does-a-project-take",
        "do-you-work-outside-the-netherlands",
        "what-do-we-get-at-the-end",
      ],
    },

    /* ------------------------------------------------------------- about */
    "about.hero.title": "A small senior team in Amsterdam",
    "about.hero.body": "Morrow started in 2014 with two partners and one client. Today we’re 14 consultants who have run companies, not only advised them.",
    "about.hero.primary": { label: "Book a call", href: "/contact" },
    "about.hero.secondary": { label: "See our work", href: "/work" },
    "about.photo": img("about-office.jpg", "Morrow’s meeting room in Amsterdam: a long wooden table, leather chairs and a large abstract painting"),
    "about.story.title": "Why we started Morrow",
    "about.story.paragraphs": [
      "Maren Visser ran a 300-person logistics business for nine years. The consultants she hired were sharp, but they left before anything changed. She started Morrow to be the firm she had wanted: senior people who stay until the plan is in place.",
      "Ten years on, the idea hasn’t changed. A partner leads every project, the fee is fixed before we start and every plan ends with owners, dates and 90 days of check-ins.",
      "We work from a canal house on the Prinsengracht and travel for the meetings that matter. About half our clients are in the Netherlands, the rest across Europe and a few in the US.",
    ],
    "about.numbers.stats": [
      { value: "2014", label: "founded in Amsterdam" },
      { value: "160+", label: "projects since then" },
      { value: "14", label: "people on the team" },
      { value: "90%", label: "of clients come back" },
    ],
    "about.values.title": "Four things we hold ourselves to",
    "about.values.subtitle": "They’re in every proposal we send, so you can hold us to them too.",
    "about.values.items": [
      { title: "A partner on every project", body: "The person who sells the work leads it. No hand-off to a junior team after the first meeting." },
      { title: "Fixed fees", body: "You know the price before we start. If the scope changes, we agree it in writing first." },
      { title: "Your numbers first", body: "We start from your own data: deals, orders, time sheets and the notes your team already keeps." },
      { title: "Plans you can run", body: "Every project ends with owners, dates and 90 days of check-ins while the changes go in." },
    ],
    "about.team.title": "Everyone at Morrow",
    "about.team.subtitle": "Four partners, two principals and the consultants who run the research.",
    "about.team.action": { label: "Open roles", href: "/careers" },
    "about.photos": [
      img("about-workshop-whiteboard.jpg", "A consultant drawing logic gates and diagrams on a whiteboard during a workshop"),
      img("about-workshop-workshop.jpg", "Four people standing at a wall of sticky notes during a planning workshop"),
    ],

    /* ------------------------------------------------------------- services */
    "services.hero.title": "Six services, one way of working",
    "services.hero.body": "Every service is a fixed-fee project led by a partner. Not sure where to start? A two-week diagnostic tells you what to fix first.",
    "services.hero.primary": { label: "Book a call", href: "/contact" },
    "services.hero.secondary": { label: "See our work", href: "/work" },
    "services.faq": {
      title: "What clients ask about our services",
      subtitle: "Can’t find yours? Email us and a partner will reply within a day.",
      action: { label: "hello@morrow.co", href: "mailto:hello@morrow.co" },
      slugs: ["what-do-we-get-at-the-end", "can-you-help-us-put-the-plan-in-place", "do-you-sign-an-nda"],
    },
    "serviceDetail": {
      back: { label: "All services", href: "/services" },
      facts: { duration: "Typical length", from: "Fixed fee from", audience: "Best for" },
      includedTitle: "What’s included",
      includedNote: "The fee is fixed before we start and a partner leads the work.",
      cta: { label: "Book a call", href: "/contact" },
      related: {
        title: "Work in this service",
        subtitle: "What changed for clients who came to us with the same question.",
        action: { label: "All case studies", href: "/work" },
      },
      other: {
        title: "Other services",
        subtitle: "Most clients start with one project and come back for a second.",
        action: { label: "All services", href: "/services" },
      },
    },

    /* ------------------------------------------------------------- work */
    "work.hero.title": "Recent work and what changed",
    "work.hero.body": "Six projects from the last three years, with the numbers our clients agreed to share. Move over a project to see its colour.",
    "caseDetail": {
      facts: { industry: "Industry", service: "Service", size: "Company size", length: "Length" },
      story: { challenge: "The challenge", approach: "What we did", result: "What changed" },
      more: {
        title: "More work",
        subtitle: "Two more projects, with the numbers our clients agreed to share.",
        action: { label: "All case studies", href: "/work" },
      },
    },

    /* ------------------------------------------------------------- pricing */
    "pricing.hero.title": "Fixed fees, agreed before we start",
    "pricing.hero.body": "Pick the shape of work that fits the decision in front of you. If the scope changes, we agree it in writing first.",
    "plans.switch": { lead: "People in your company", options: ["1 to 150", "150 to 500", "500+"], note: "Prices exclude VAT." },
    "plans.items": [
      {
        name: "Diagnostic",
        tagline: "Two weeks to find what to fix first.",
        prices: ["€9,500", "€14,000", "€19,500"],
        unit: "fixed fee",
        badge: "",
        featured: false,
        lengthLabel: "Length",
        length: "2 weeks",
        lengthPercent: 20,
        features: [
          "Interviews with your leadership team",
          "Review of your numbers and plans",
          "Calls with up to ten customers",
          "A partner in every meeting",
          "A written list of priorities",
          "One working session to agree next steps",
        ],
        cta: { label: "Book a call", href: "/contact" },
      },
      {
        name: "Project",
        tagline: "One big decision, from first call to plan.",
        prices: ["From €26,000", "From €38,000", "From €54,000"],
        unit: "fixed fee",
        badge: "Most chosen",
        featured: true,
        lengthLabel: "Length",
        length: "8 to 10 weeks",
        lengthPercent: 55,
        features: [
          "A partner and one to three consultants",
          "Customer and market research",
          "Findings shared every two weeks",
          "Two or three options with full numbers",
          "A plan with owners and dates",
          "90 days of check-ins after delivery",
        ],
        cta: { label: "Book a call", href: "/contact" },
      },
      {
        name: "Advisory",
        tagline: "A partner on call for your leadership team.",
        prices: ["€6,500", "€8,500", "€11,500"],
        unit: "per month",
        badge: "",
        featured: false,
        lengthLabel: "Length",
        length: "Month to month",
        lengthPercent: 100,
        features: [
          "A monthly leadership session",
          "Partner on call between sessions",
          "Board and investor prep",
          "A quarterly review of the plan",
          "Consultants when you need them",
          "Stop any time with 30 days’ notice",
        ],
        cta: { label: "Book a call", href: "/contact" },
      },
    ],
    "plans.art": img("plan-featured.jpg", "Blue to pink gradient behind the featured Project plan"),
    "plans.footnote": "Start with a Diagnostic and its fee comes off your Project.",
    "pricing.compare.title": "What each one includes",
    "pricing.compare.subtitle": "The same senior team on every option. Only length and depth change.",
    "pricing.compare.columns": ["Diagnostic", "Project", "Advisory"],
    "pricing.compare.rows": [
      { label: "Length", values: ["2 weeks", "8 to 10 weeks", "Month to month"] },
      { label: "Fee", values: ["€9,500 fixed", "From €26,000 fixed", "€6,500 a month"] },
      { label: "Partner on every meeting", values: ["Yes", "Yes", "Yes"] },
      { label: "Consultants", values: ["1", "1 to 3", "On request"] },
      { label: "Customer and market research", values: ["Light", "Full", "As needed"] },
      { label: "Written plan with owners and dates", values: ["Priorities list", "Yes", "Quarterly"] },
      { label: "Check-ins after delivery", values: ["One session", "90 days", "Ongoing"] },
      { label: "Notice to stop", values: ["None needed", "14 days", "30 days"] },
    ],
    "pricing.faq": {
      title: "Questions about fees",
      subtitle: "Anything else about money, ask us on the first call.",
      action: { label: "hello@morrow.co", href: "mailto:hello@morrow.co" },
      slugs: [
        "how-much-does-an-engagement-cost",
        "is-the-fee-really-fixed",
        "how-do-you-invoice",
        "do-you-offer-a-smaller-first-project",
      ],
    },

    /* ------------------------------------------------------------- insights */
    "insights.hero.title": "Insights from client work",
    "insights.hero.body": "Short articles from our partners on pricing, growth, operations and the decisions in between. One email a month if you want them.",
    "insights.filter": {
      searchLabel: "Search articles",
      searchPlaceholder: "Search articles",
      topicLabel: "Topic",
      topicAll: "Select…",
      clearLabel: "Clear",
      empty: "No articles match your search. Try another topic or clear the filters.",
    },
    "postDetail": {
      back: { label: "All articles", href: "/insights" },
      publishedLabel: "Published",
      readingLabel: "Reading time",
      readUnit: "min",
      aside: {
        title: "Facing a decision like this?",
        body: "A partner replies within one working day. The first call is free.",
        cta: { label: "Book a call", href: "/contact" },
      },
      more: {
        title: "Keep reading",
        subtitle: "More notes from client work.",
        action: { label: "All articles", href: "/insights" },
      },
    },

    /* ------------------------------------------------------------- careers */
    "careers.hero.title": "Help growing companies make their biggest calls",
    "careers.hero.body": "We hire a few people a year who like hard questions, clear writing and staying until the answer is in place.",
    "careers.hero.status": "Four open roles in Amsterdam and remote in the EU",
    "careers.photo": img("careers-office.jpg", "Two consultants working side by side at laptops in the Morrow office"),
    "careers.perks.title": "What you get at Morrow",
    "careers.perks.subtitle": "Fair pay, real responsibility and time to think.",
    "careers.perks.items": [
      { title: "Partners who teach", body: "You work next to a partner on every project and present your own part of the work to the client." },
      { title: "Two projects at a time", body: "Never five. Enough to learn, few enough to do each one properly." },
      { title: "Time off that counts", body: "28 days of holiday and a four-day week every August for the whole team." },
      { title: "€2,000 to learn", body: "A yearly budget for courses, books and conferences, no form to fill in." },
    ],
    "careers.roles.title": "Open roles",
    "careers.roles.subtitle": "Salaries are in every listing. If none fits, send us a note anyway.",
    "careers.roles.action": { label: "Email us", href: "mailto:hello@morrow.co" },
    "careers.cta": {
      eyebrow: "Sofie Lindgren, partner and hiring lead",
      title: "Not the right role?",
      body: "Tell us what you’d like to work on. We read every note.",
      primary: { label: "Send a note", href: "mailto:hello@morrow.co" },
      secondary: { label: "hello@morrow.co", href: "mailto:hello@morrow.co" },
      avatars: [img("face-sofie.jpg", "Sofie Lindgren, partner and hiring lead")],
    },
    "roleDetail": {
      back: { label: "All roles", href: "/careers" },
      facts: { team: "Team", location: "Location", type: "Type", salary: "Salary" },
      apply: {
        title: "Apply for this role",
        nameLabel: "Name",
        namePlaceholder: "Your full name",
        emailLabel: "Email",
        emailPlaceholder: "you@email.com",
        linkLabel: "LinkedIn or CV link",
        linkPlaceholder: "https://",
        messageLabel: "Why this role? (optional)",
        messagePlaceholder: "A few lines is plenty",
        submit: "Send application",
      },
    },
    "roleDetail.cta": {
      eyebrow: "Sofie Lindgren, partner and hiring lead",
      title: "Questions about the role?",
      body: "Write to us and the hiring partner will reply within a week.",
      primary: { label: "Ask a question", href: "mailto:hello@morrow.co" },
      secondary: { label: "hello@morrow.co", href: "mailto:hello@morrow.co" },
      avatars: [img("face-sofie.jpg", "Sofie Lindgren, partner and hiring lead")],
    },

    /* ------------------------------------------------------------- contact */
    "contact.hero.title": "Book a call with a partner",
    "contact.hero.body": "Tell us what you’re deciding. A partner will reply within one working day with a time to talk. The first call is free and there’s no pitch.",
    "contact.hero.status": "Taking on two new clients for January 2027",
    "contact.form": {
      nameLabel: "Name",
      namePlaceholder: "Your full name",
      emailLabel: "Work email",
      emailPlaceholder: "you@company.com",
      companyLabel: "Company",
      companyPlaceholder: "Company name",
      sizeLabel: "Company size",
      sizeOptions: ["Select…", "Under 50 people", "50 to 200 people", "200 to 500 people", "Over 500 people"],
      messageLabel: "What are you working on? (optional)",
      messagePlaceholder: "A few lines about the decision in front of you",
      submit: "Book a call",
    },
    "contact.next.title": "What happens after you write",
    "contact.next.subtitle": "Three steps, about a week from your note to a fixed proposal.",
    "contact.next.steps": [
      { meta: "By the next working day", title: "A partner replies", body: "With two or three times for a 45-minute call." },
      { meta: "On the call", title: "We listen", body: "You tell us what you’re deciding. We tell you if we’re the right firm for it." },
      { meta: "Within three days", title: "A one-page proposal", body: "Scope, team, timing and a fixed fee. No pressure to say yes." },
    ],
    "contact.faq": {
      title: "Questions we hear before every project",
      subtitle: "Can’t find yours? Email us and a partner will reply within a day.",
      action: { label: "hello@morrow.co", href: "mailto:hello@morrow.co" },
      slugs: [
        "what-size-of-company-do-you-work-with",
        "who-will-we-work-with",
        "how-long-does-a-project-take",
        "do-you-work-outside-the-netherlands",
        "what-happens-after-the-first-call",
      ],
    },

    /* ------------------------------------------------------------- legal */
    "privacy.doc": {
      title: "Privacy policy",
      updated: "Last updated 1 October 2026. Written in plain words; ask us if anything is unclear.",
      blocks: [
        { kind: "h2", text: "What we collect" },
        { kind: "p", text: "When you send a form we keep your name, work email, company and the message you write. We don’t buy lists and we don’t track you across other sites." },
        { kind: "h2", text: "How we use your details" },
        { kind: "p", text: "We use your details to reply to you, to plan a call and, if you subscribe, to send our monthly notes. You can unsubscribe from any email in one click." },
        { kind: "h2", text: "Who sees it" },
        { kind: "p", text: "Only the Morrow team and the tools we use to run email and our calendar. We never sell or share your details for marketing." },
        { kind: "h2", text: "How long we keep it" },
        { kind: "p", text: "Enquiries are kept for two years, client records for seven years as Dutch law requires. Ask us and we’ll delete what we’re allowed to." },
        { kind: "h2", text: "Your rights" },
        { kind: "p", text: "You can ask to see, correct or delete your data at any time by writing to hello@morrow.co. We reply within 30 days." },
      ],
    },
    "terms.doc": {
      title: "Terms of engagement",
      updated: "Last updated 1 October 2026. Written in plain words; ask us if anything is unclear.",
      blocks: [
        { kind: "h2", text: "Scope and fees" },
        { kind: "p", text: "Every project starts with a written proposal that sets out the scope, the team, the timing and a fixed fee. Work starts once both sides sign it." },
        { kind: "h2", text: "Invoices" },
        { kind: "p", text: "Projects are invoiced half at the start and half on delivery. Advisory is invoiced monthly in advance. Payment terms are 30 days." },
        { kind: "h2", text: "Changes" },
        { kind: "p", text: "If the scope changes, we agree the change and any new fee in writing before the extra work starts." },
        { kind: "h2", text: "Confidentiality" },
        { kind: "p", text: "We keep everything you share private, during the project and after it. We name a client only with their written permission." },
        { kind: "h2", text: "Ownership" },
        { kind: "p", text: "You own the plans, models and documents we make for you once the project is paid. We may reuse general methods, never your data." },
        { kind: "h2", text: "Ending a project" },
        { kind: "p", text: "Either side can end a project with 14 days’ notice in writing. You pay for the work done up to that date. Advisory can stop with 30 days’ notice." },
      ],
    },

    /* ------------------------------------------------------------- not found */
    "notFound.title": "We couldn’t find that page",
    "notFound.body": "It may have moved, or the link has a typo. These will get you back on track.",
    "notFound.primary": { label: "Back to home", href: "/" },
    "notFound.secondary": { label: "See our work", href: "/work" },

    /* ------------------------------------------------------------- footer */
    "footer.tagline": "Strategy and operations consulting for companies between 50 and 500 people.",
    "footer.newsletter": { title: "Notes from Morrow, once a month", label: "Email", placeholder: "Your work email", cta: "Subscribe" },
    "footer.companyTitle": "Company",
    "footer.company": [
      { label: "About", href: "/about" },
      { label: "Work", href: "/work" },
      { label: "Insights", href: "/insights" },
      { label: "Careers", href: "/careers" },
    ],
    "footer.servicesTitle": "Services",
    "footer.services": [
      { label: "Growth", href: "/services/growth-strategy" },
      { label: "Pricing", href: "/services/pricing-and-packaging" },
      { label: "Operations", href: "/services/operating-model" },
      { label: "All services", href: "/services" },
    ],
    "footer.contactTitle": "Contact",
    "footer.socials": [
      { label: "LinkedIn", href: "https://www.linkedin.com" },
      { label: "X", href: "https://x.com" },
      { label: "Instagram", href: "https://www.instagram.com" },
    ],
    "footer.legal": [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
    "footer.copyright": "© 2026 Morrow Partners B.V. All rights reserved.",

    /* ------------------------------------------------- CMS: services (6) */
    "services.items": [
      {
        slug: "growth-strategy",
        name: "Growth strategy",
        summary: "Decide where to grow next, what to stop doing and how to pay for it.",
        audience: "Leadership teams planning the next three years",
        deliverables: ["Market and customer review", "Growth options with numbers", "Three-year plan", "Board pack"],
        duration: "8 to 10 weeks",
        from: "€38,000",
        order: 1,
        art: img("art-teal.jpg", "Gradient artwork for growth strategy"),
        body: [
          { kind: "p", text: "Decide where to grow next, what to stop doing and how to pay for it. Leadership teams planning the next three years come to us when this is the decision in front of them." },
          { kind: "h2", text: "What’s included" },
          { kind: "p", text: "Market and customer review, Growth options with numbers, Three-year plan, Board pack." },
          { kind: "h2", text: "How it runs" },
          { kind: "p", text: "A partner leads the work from the first call to the last meeting, with one to three consultants. You see the findings every two weeks and the fee is fixed before we start. Typical length: 8 to 10 weeks." },
          { kind: "h2", text: "What you get at the end" },
          { kind: "p", text: "A short written plan with owners and dates, the models behind it and 90 days of check-ins while it goes live." },
        ],
      },
      {
        slug: "pricing-and-packaging",
        name: "Pricing and packaging",
        summary: "Set prices, plans and discount rules your sales team can actually hold.",
        audience: "B2B companies with a sales team of 5 or more",
        deliverables: ["Win and loss review", "Price tests", "New plans and price book", "Discount rules"],
        duration: "6 to 8 weeks",
        from: "€26,000",
        order: 2,
        art: img("art-ember.jpg", "Gradient artwork for pricing and packaging"),
        body: [
          { kind: "p", text: "Set prices, plans and discount rules your sales team can actually hold. B2B companies with a sales team of 5 or more come to us when this is the decision in front of them." },
          { kind: "h2", text: "What’s included" },
          { kind: "p", text: "Win and loss review, Price tests, New plans and price book, Discount rules." },
          { kind: "h2", text: "How it runs" },
          { kind: "p", text: "A partner leads the work from the first call to the last meeting, with one to three consultants. You see the findings every two weeks and the fee is fixed before we start. Typical length: 6 to 8 weeks." },
          { kind: "h2", text: "What you get at the end" },
          { kind: "p", text: "A short written plan with owners and dates, the models behind it and 90 days of check-ins while it goes live." },
        ],
      },
      {
        slug: "operating-model",
        name: "Operating model",
        summary: "Make it clear who decides what, how teams are set up and how money gets approved.",
        audience: "Companies that doubled in size and feel slower for it",
        deliverables: ["Interviews with every team lead", "Decision map", "New structure", "90 day rollout plan"],
        duration: "8 to 12 weeks",
        from: "€42,000",
        order: 3,
        art: img("art-meadow.jpg", "Gradient artwork for operating model"),
        body: [
          { kind: "p", text: "Make it clear who decides what, how teams are set up and how money gets approved. Companies that doubled in size and feel slower for it come to us when this is the decision in front of them." },
          { kind: "h2", text: "What’s included" },
          { kind: "p", text: "Interviews with every team lead, Decision map, New structure, 90 day rollout plan." },
          { kind: "h2", text: "How it runs" },
          { kind: "p", text: "A partner leads the work from the first call to the last meeting, with one to three consultants. You see the findings every two weeks and the fee is fixed before we start. Typical length: 8 to 12 weeks." },
          { kind: "h2", text: "What you get at the end" },
          { kind: "p", text: "A short written plan with owners and dates, the models behind it and 90 days of check-ins while it goes live." },
        ],
      },
      {
        slug: "go-to-market",
        name: "Go-to-market",
        summary: "Pick the customers to chase, the channels to use and the message that wins them.",
        audience: "Teams launching a product or entering a new market",
        deliverables: ["Customer interviews", "Segment scoring", "Channel plan", "Sales and marketing playbook"],
        duration: "6 to 10 weeks",
        from: "€32,000",
        order: 4,
        art: img("art-indigo.jpg", "Gradient artwork for go-to-market"),
        body: [
          { kind: "p", text: "Pick the customers to chase, the channels to use and the message that wins them. Teams launching a product or entering a new market come to us when this is the decision in front of them." },
          { kind: "h2", text: "What’s included" },
          { kind: "p", text: "Customer interviews, Segment scoring, Channel plan, Sales and marketing playbook." },
          { kind: "h2", text: "How it runs" },
          { kind: "p", text: "A partner leads the work from the first call to the last meeting, with one to three consultants. You see the findings every two weeks and the fee is fixed before we start. Typical length: 6 to 10 weeks." },
          { kind: "h2", text: "What you get at the end" },
          { kind: "p", text: "A short written plan with owners and dates, the models behind it and 90 days of check-ins while it goes live." },
        ],
      },
      {
        slug: "due-diligence",
        name: "Due diligence",
        summary: "Get a clear read on a company before you buy it or invest in it.",
        audience: "Investors and buyers with a deal on the table",
        deliverables: ["Market and customer calls", "Commercial review", "Risks and upside", "Investment memo"],
        duration: "3 to 4 weeks",
        from: "€18,000",
        order: 5,
        art: img("art-amber.jpg", "Gradient artwork for due diligence"),
        body: [
          { kind: "p", text: "Get a clear read on a company before you buy it or invest in it. Investors and buyers with a deal on the table come to us when this is the decision in front of them." },
          { kind: "h2", text: "What’s included" },
          { kind: "p", text: "Market and customer calls, Commercial review, Risks and upside, Investment memo." },
          { kind: "h2", text: "How it runs" },
          { kind: "p", text: "A partner leads the work from the first call to the last meeting, with one to three consultants. You see the findings every two weeks and the fee is fixed before we start. Typical length: 3 to 4 weeks." },
          { kind: "h2", text: "What you get at the end" },
          { kind: "p", text: "A short written plan with owners and dates, the models behind it and 90 days of check-ins while it goes live." },
        ],
      },
      {
        slug: "leadership-advisory",
        name: "Leadership advisory",
        summary: "Keep a partner on call for your leadership team, month by month.",
        audience: "CEOs who want a second opinion on the big calls",
        deliverables: ["Monthly leadership session", "On-call partner", "Quarterly board prep", "Offsite design"],
        duration: "Ongoing",
        from: "€6,500/mo",
        order: 6,
        art: img("art-azure.jpg", "Gradient artwork for leadership advisory"),
        body: [
          { kind: "p", text: "Keep a partner on call for your leadership team, month by month. CEOs who want a second opinion on the big calls come to us when this is the decision in front of them." },
          { kind: "h2", text: "What’s included" },
          { kind: "p", text: "Monthly leadership session, On-call partner, Quarterly board prep, Offsite design." },
          { kind: "h2", text: "How it runs" },
          { kind: "p", text: "A partner leads the work from the first call to the last meeting, with one to three consultants. You see the findings every two weeks and the fee is fixed before we start. Typical length: ongoing." },
          { kind: "h2", text: "What you get at the end" },
          { kind: "p", text: "A short written plan with owners and dates, the models behind it and 90 days of check-ins while it goes live." },
        ],
      },
    ],

    /* ---------------------------------------------------- CMS: cases (6) */
    "cases.items": [
      {
        slug: "norrbrook",
        brand: "Norrbrook",
        title: "New prices and plans for a B2B software company",
        summary: "We rebuilt Norrbrook’s plans and price book. Twelve months later net revenue retention is up from 96% to 127%.",
        industry: "B2B software",
        service: "Pricing and packaging",
        serviceSlug: "pricing-and-packaging",
        size: "220 people",
        duration: "7 weeks",
        year: "2025",
        featured: true,
        order: 1,
        metrics: [
          { value: "127%", label: "net revenue retention, up from 96%" },
          { value: "−38%", label: "fewer deals closed below list price" },
          { value: "7 weeks", label: "from first call to new price book" },
        ],
        art: img("art-indigo.jpg", "Gradient artwork for the Norrbrook case study"),
        photo: img("case-norrbrook.jpg", "People at work in an open office, a revenue dashboard on screen"),
        challenge: ["Norrbrook had added features for six years without touching its prices. Sales gave discounts on four deals out of five, and the biggest customers paid the least per seat."],
        approach: ["We read 140 won and lost deals, interviewed 31 customers and tested three plan structures with the sales team before anything went live. The new price book has three plans, one add-on and two discount rules."],
        result: ["Net revenue retention went from 96% to 127% in a year. Average discount fell from 22% to 9%, and the sales team now closes most deals at list price."],
        quote: "They didn’t hand us a deck and leave. They sat in our pipeline meetings until the new prices stuck.",
        quoteName: "Johanna Ekberg",
        quoteRole: "CEO, Norrbrook",
      },
      {
        slug: "velda-foods",
        brand: "Velda Foods",
        title: "A faster way to decide for a family food company",
        summary: "Velda now approves a new product in 9 days instead of 41, with half the meetings.",
        industry: "Food manufacturing",
        service: "Operating model",
        serviceSlug: "operating-model",
        size: "410 people",
        duration: "10 weeks",
        year: "2025",
        featured: true,
        order: 2,
        metrics: [
          { value: "9 days", label: "to approve a new product, down from 41" },
          { value: "−50%", label: "fewer standing meetings" },
          { value: "3", label: "decision forums instead of 11" },
        ],
        art: img("art-meadow.jpg", "Gradient artwork for the Velda Foods case study"),
        photo: img("case-velda-foods.jpg", "Workers on a food production line"),
        challenge: ["Velda grew from 180 to 410 people in five years. Every decision still went through the founding family, and new products waited six weeks for a yes."],
        approach: ["We interviewed 38 people across five sites, mapped every recurring decision and redrew who owns which call. The family kept the ones that matter and handed off the rest."],
        result: ["A new product now gets a decision in 9 days. Standing meetings are down by half and the family spends its time on two acquisitions instead of approvals."],
        quote: "For the first time in years I know which decisions are mine and which aren’t.",
        quoteName: "Pieter Velda",
        quoteRole: "Managing director, Velda Foods",
      },
      {
        slug: "ardent-engineering",
        brand: "Ardent Engineering",
        title: "A sharper go-to-market for an engineering firm",
        summary: "Ardent stopped bidding on everything. Its average contract is now 2.4 times larger.",
        industry: "Engineering services",
        service: "Go-to-market",
        serviceSlug: "go-to-market",
        size: "300 people",
        duration: "8 weeks",
        year: "2024",
        featured: true,
        order: 3,
        metrics: [
          { value: "2.4x", label: "larger average contract" },
          { value: "31%", label: "of bids won, up from 14%" },
          { value: "4", label: "target sectors instead of 12" },
        ],
        art: img("art-azure.jpg", "Gradient artwork for the Ardent Engineering case study"),
        photo: img("case-ardent-engineering.jpg", "Two engineers at work inside a steel structure"),
        challenge: ["Ardent bid on almost every tender it saw and won one in seven. The sales team was busy all year and margins kept slipping."],
        approach: ["We scored 12 sectors on margin, win rate and fit, interviewed 24 buyers and rebuilt the bid process around four sectors where Ardent wins on expertise."],
        result: ["Win rate went from 14% to 31% and the average contract is 2.4 times larger. The bid team writes fewer proposals and wins more of them."],
        quote: "Saying no to half the tenders was the hardest and best decision we made.",
        quoteName: "Marco Bellini",
        quoteRole: "Commercial director, Ardent Engineering",
      },
      {
        slug: "lowmoor-capital",
        brand: "Lowmoor Capital",
        title: "Commercial due diligence on a payments company",
        summary: "Lowmoor got a signed investment memo in three weeks and negotiated the price down by €4M.",
        industry: "Investment",
        service: "Due diligence",
        serviceSlug: "due-diligence",
        size: "Investment firm",
        duration: "3 weeks",
        year: "2025",
        featured: true,
        order: 4,
        metrics: [
          { value: "3 weeks", label: "from kickoff to signed memo" },
          { value: "€4M", label: "taken off the asking price" },
          { value: "42", label: "customer and market calls" },
        ],
        art: img("art-amber.jpg", "Gradient artwork for the Lowmoor Capital case study"),
        photo: img("case-lowmoor-capital.jpg", "Office buildings by the water at sunset"),
        challenge: ["Lowmoor had four weeks of exclusivity on a payments company and one question: would its biggest customers stay after a sale?"],
        approach: ["We ran 42 calls with customers, lost customers and competitors, and rebuilt the revenue forecast from contract data instead of the seller’s model."],
        result: ["The memo showed two large customers at risk. Lowmoor used it to take €4M off the price and wrote retention terms into the deal."],
        quote: "Three weeks, 42 calls and a memo our investment committee read in one sitting.",
        quoteName: "Sara Lindqvist",
        quoteRole: "Partner, Lowmoor Capital",
      },
      {
        slug: "fennick-home",
        brand: "Fennick Home",
        title: "A growth plan for an online furniture brand",
        summary: "Repeat customers now bring in 34% of Fennick’s revenue, up from 17%.",
        industry: "Online retail",
        service: "Growth strategy",
        serviceSlug: "growth-strategy",
        size: "140 people",
        duration: "9 weeks",
        year: "2024",
        featured: false,
        order: 5,
        metrics: [
          { value: "34%", label: "of revenue from repeat customers, up from 17%" },
          { value: "+22%", label: "gross margin per order" },
          { value: "2", label: "product lines closed" },
        ],
        art: img("art-ember.jpg", "Gradient artwork for the Fennick Home case study"),
        photo: img("case-fennick-home.jpg", "A calm living room with a grey modular sofa"),
        challenge: ["Fennick spent more each year to win new customers who bought once. Two of its six product lines lost money on every order."],
        approach: ["We studied 90,000 orders, talked to 40 customers and built three growth options with full numbers. The board picked the one built on repeat buyers."],
        result: ["Repeat customers went from 17% to 34% of revenue. Two loss-making product lines closed and margin per order rose 22%."],
        quote: "Morrow showed us where the money really came from. It wasn’t where we thought.",
        quoteName: "Emma Fennick",
        quoteRole: "Founder, Fennick Home",
      },
      {
        slug: "saltmarsh-architects",
        brand: "Saltmarsh Architects",
        title: "A partner on call for an architecture practice",
        summary: "Over 18 months Saltmarsh grew its margin from 9% to 15% without taking on more projects.",
        industry: "Architecture",
        service: "Leadership advisory",
        serviceSlug: "leadership-advisory",
        size: "85 people",
        duration: "18 months",
        year: "2023",
        featured: false,
        order: 6,
        metrics: [
          { value: "15%", label: "operating margin, up from 9%" },
          { value: "18 months", label: "of monthly advisory sessions" },
          { value: "1", label: "new office opened on plan" },
        ],
        art: img("art-teal.jpg", "Gradient artwork for the Saltmarsh Architects case study"),
        photo: img("case-saltmarsh-architects.jpg", "White scale model of a city on a studio table"),
        challenge: ["Saltmarsh’s partners were great architects running a business by feel. Fees were set project by project and margin swung from year to year."],
        approach: ["One Morrow partner met the leadership team every month for 18 months: fee rules, staffing plans, a second office and the hard conversations in between."],
        result: ["Operating margin went from 9% to 15% on the same number of projects, and the Rotterdam office opened on budget."],
        quote: "Like having a seventh partner who has seen every mistake before we made it.",
        quoteName: "Ruth Saltmarsh",
        quoteRole: "Founding partner, Saltmarsh Architects",
      },
    ],

    /* ---------------------------------------------------- CMS: posts (9) */
    "posts.items": [
      {
        slug: "how-to-raise-prices-without-losing-your-best-customers",
        title: "How to raise prices without losing your best customers",
        excerpt: "Most price rises fail on the rollout, not the number. Here’s the order we use: who hears first, what changes and what stays.",
        date: "Oct 20, 2026",
        dateISO: "2026-10-21",
        readMinutes: 3,
        readTime: "3 min read",
        topic: "Pricing",
        topicSlug: "pricing",
        cover: img("post-raise-prices.jpg", "Illustration of a white staircase climbing to the right over a maroon and coral gradient"),
        body: [
          { kind: "p", text: "Most companies we work with know their prices are too low. What stops them is the fear of losing the customers they value most. In our experience that fear is rarely about the number. It’s about how the change is handled." },
          { kind: "h2", text: "Decide who hears first" },
          { kind: "p", text: "Split your customers before you announce anything. Your largest accounts should hear from a person, not an email, and they should hear before anyone else. Smaller accounts get a clear letter with a date and a reason. New customers simply see the new price." },
          { kind: "p", text: "The order matters because your best customers talk to each other and to your sales team. If they learn about the rise from a renewal invoice, the conversation starts with an apology." },
          { kind: "p", text: "Give every group the same reason. If the large accounts hear about rising costs and the letter talks about new features, someone will compare notes." },
          { kind: "h2", text: "Change what customers get, not only what they pay" },
          { kind: "p", text: "A price rise lands better when the plan changes with it. That can be a new tier, a feature moved up a level or a service level written down for the first time. Customers who feel the plan was rebuilt for them argue less about the number on it." },
          { kind: "ul", items: ["Keep one plan at today’s price, so careful buyers have somewhere to go.", "Move the features your heaviest users rely on into the higher tiers.", "Put the new limits in writing before the first renewal call."] },
          { kind: "h2", text: "Give sales a script and a floor" },
          { kind: "p", text: "Most discounts after a price rise come from sales teams who were told late and given no guidance. Brief them two weeks before customers hear anything. Give them the reasons in plain words, the questions they will get and the lowest price they can agree without asking." },
          { kind: "h2", text: "Watch the right numbers for 90 days" },
          { kind: "p", text: "Churn is the number everyone watches, and it moves last. Look first at discounts on renewals, the share of deals that need approval and the time it takes to close. If those hold steady for a quarter, the new prices have landed." },
          { kind: "h2", text: "Plan the next rise now" },
          { kind: "p", text: "Companies that raise prices every year in small steps lose fewer customers than those that wait five years and make one big jump. Put a date in the calendar for the next review, and tell your largest customers you will look at prices once a year. It turns the next conversation into a routine one." },
        ],
      },
      {
        slug: "why-operating-model-projects-stall-in-month-three",
        title: "Why operating model projects stall in month three",
        excerpt: "The new structure is drawn, the slides are approved and nothing moves. Three reasons this happens and how to avoid each.",
        date: "Oct 1, 2026",
        dateISO: "2026-10-02",
        readMinutes: 3,
        readTime: "3 min read",
        topic: "Operations",
        topicSlug: "operations",
        cover: img("post-operating-model.jpg", "Illustration of a simple organisation chart over a dark green to teal gradient"),
        body: [
          { kind: "p", text: "The first two months of an operating model project feel productive. Teams are interviewed, the new structure is drawn and the leadership team signs it off. Then, around week ten, progress slows to a stop. We see the same three causes again and again." },
          { kind: "h2", text: "Nobody owns the move" },
          { kind: "p", text: "The design has an owner. The move from the old way of working to the new one usually doesn’t. Every change becomes someone’s second job, so it waits behind the work that pays this month. Name one person who owns the transition, give them time in their calendar and have them report to the leadership team every two weeks." },
          { kind: "p", text: "This person doesn’t need to be the most senior in the room. They need to be trusted by the teams, close to the daily work and free to spend at least two days a week on the move." },
          { kind: "h2", text: "Decisions were drawn, not agreed" },
          { kind: "p", text: "An org chart shows who reports to whom. It doesn’t say who decides on price, hiring or a new product. When those questions come up in month three, people fall back on the old routes because nobody wrote down the new ones." },
          { kind: "ul", items: ["List the twenty decisions that matter most in the business.", "For each one, write who decides, who must be asked and who is told.", "Test the list on three real decisions before you share it."] },
          { kind: "h2", text: "The old meetings never stopped" },
          { kind: "p", text: "New teams get new meetings, and the old ones carry on beside them. By month three managers spend their week in both. Cancel the old meetings on the day the new structure starts, and review the calendar again after six weeks." },
          { kind: "p", text: "Ask each manager to send you their calendar for one normal week. If more than a third of it is meetings that existed before the change, the old structure is still running the company." },
          { kind: "h2", text: "If you’re already stuck" },
          { kind: "p", text: "Pick the one part of the design that matters most to customers and finish it first. One team working the new way does more for the project than ten teams halfway there." },
          { kind: "p", text: "Then use that team as the example. Let other managers sit in on its meetings, share what changed in its numbers and ask its people what they would do differently. A working example settles more arguments than another round of slides." },
        ],
      },
      {
        slug: "what-a-board-wants-from-a-strategy-review",
        title: "What a board wants from a strategy review",
        excerpt: "Fewer options, real numbers and a clear ask. A guide to the strategy pack that gets a decision in one meeting.",
        date: "Sep 14, 2026",
        dateISO: "2026-09-15",
        readMinutes: 2,
        readTime: "2 min read",
        topic: "Strategy",
        topicSlug: "strategy",
        cover: img("post-board-strategy.jpg", "Illustration of a single line branching into options over an indigo and blue gradient"),
        body: [
          { kind: "p", text: "Most strategy packs are written to show how much work went into them. Boards want something else: a clear view of the choice in front of them and enough evidence to make it in one meeting." },
          { kind: "h2", text: "Start with the ask" },
          { kind: "p", text: "Put the decision you need on the first page, in one sentence. Approve the move into Germany. Fund the new product line. Hold prices for another year. Everything after that page is there to support that sentence." },
          { kind: "p", text: "Add what happens if the board says no. A decision is easier to make when the cost of waiting is written down next to the cost of acting." },
          { kind: "h2", text: "Show two or three options, not seven" },
          { kind: "p", text: "Boards distrust a single option, and they can’t weigh seven. Two or three real options, each with its cost, its risk and what you would stop doing to pay for it, give them something to compare." },
          { kind: "ul", items: ["One option should stay close to what you do today.", "Every option gets the same numbers, in the same order.", "Say which one you recommend and why."] },
          { kind: "h2", text: "Use numbers the board already trusts" },
          { kind: "p", text: "If the finance director sees a figure for the first time in the meeting, expect the first half hour to be spent on it. Agree the base numbers with finance a week ahead and use them everywhere in the pack." },
          { kind: "p", text: "Where you have to estimate, say so, show the range and explain where the estimate comes from. Boards accept uncertainty. What they don’t accept is a confident number that turns out to have been a guess." },
          { kind: "h2", text: "Keep it short" },
          { kind: "p", text: "Ten pages is enough for most decisions, with an appendix for anyone who wants the detail. Send it five working days before the meeting and offer each board member a 20-minute call to walk through it. Most questions get answered there, and the meeting itself goes to the decision." },
          { kind: "h2", text: "Plan the follow-up" },
          { kind: "p", text: "End the pack with what happens after a yes: the first three steps, who owns them and when the board will hear about progress. It shows the plan is ready to run, and it gives the board a date to hold you to." },
        ],
      },
      {
        slug: "five-numbers-to-check-before-you-buy-a-company",
        title: "Five numbers to check before you buy a company",
        excerpt: "Customer concentration, churn by cohort and three more figures we look at in the first week of every deal.",
        date: "Aug 26, 2026",
        dateISO: "2026-08-27",
        readMinutes: 2,
        readTime: "2 min read",
        topic: "Strategy",
        topicSlug: "strategy",
        cover: img("post-five-numbers.jpg", "Illustration of a five-bar chart with dots over a blue to violet gradient"),
        body: [
          { kind: "p", text: "A data room can hold thousands of files, and most deal teams try to read all of them. In the first week of a deal we look at five numbers instead. They tell us where to spend the rest of the time, and which questions to put to management first." },
          { kind: "h2", text: "Customer concentration" },
          { kind: "p", text: "What share of revenue comes from the ten largest customers? Above 40%, the business depends on a handful of relationships, and you need to know how many of them run through one person." },
          { kind: "p", text: "Ask when each of those contracts renews and whether any of them can end on a change of ownership. A large customer with a break clause can change the price of a deal on its own." },
          { kind: "h2", text: "Churn by cohort" },
          { kind: "p", text: "An average churn rate hides a lot. Group customers by the year they joined and follow each group. If recent groups leave faster than older ones, growth is being bought with sales effort that won’t last." },
          { kind: "p", text: "Do the same for revenue, not only customer counts. A business can lose many small customers and still grow if the ones who stay keep buying more." },
          { kind: "h2", text: "Gross margin by product" },
          { kind: "p", text: "Blended margins can look healthy while one product line loses money. Ask for margin by product and by customer segment, and check that the cost allocation makes sense." },
          { kind: "h2", text: "Revenue per employee over time" },
          { kind: "p", text: "If headcount grows faster than revenue two years running, ask why. Sometimes it’s a planned investment. Often it means the business is getting harder to run." },
          { kind: "h2", text: "Cash conversion" },
          { kind: "p", text: "Compare operating profit with the cash the business actually brings in. A gap that keeps widening usually points to slow-paying customers, growing stock or costs moved onto the balance sheet." },
          { kind: "p", text: "Ask for monthly figures for at least three years. Quarterly numbers smooth out exactly the swings you are looking for." },
          { kind: "p", text: "None of these numbers decides a deal on its own. Together they show where the real questions are and give your team a short list to take into management meetings." },
        ],
      },
      {
        slug: "moving-sales-off-the-founders-desk",
        title: "Moving sales off the founder’s desk",
        excerpt: "When the founder still closes most deals, growth stops at their calendar. How to hand over without losing the wins.",
        date: "Aug 5, 2026",
        dateISO: "2026-08-06",
        readMinutes: 2,
        readTime: "2 min read",
        topic: "Growth",
        topicSlug: "growth",
        cover: img("post-founder-sales.jpg", "Illustration of a circle sending out three paths over a pink to violet gradient"),
        body: [
          { kind: "p", text: "In many companies between 50 and 200 people, the founder still closes most large deals. It works until the founder’s calendar is full. From then on, growth is capped by one person’s week." },
          { kind: "h2", text: "Write down how the founder sells" },
          { kind: "p", text: "Founders rarely follow a process they could describe, but they do follow one. Sit in on ten of their calls. Note the questions they ask, the stories they tell and the moment they bring up price. That becomes the first version of your sales playbook." },
          { kind: "p", text: "Then test it. Ask a salesperson to run the next five calls from the notes, with the founder listening. Whatever the founder adds afterwards goes into the second version." },
          { kind: "h2", text: "Hand over in steps" },
          { kind: "p", text: "Don’t move every deal at once. Start with smaller deals in a market the founder knows well, with a salesperson leading and the founder on the call." },
          { kind: "ul", items: ["Month one: the salesperson leads and the founder joins every call.", "Month two: the founder joins the final meeting only.", "Month three: the founder joins when the customer asks."] },
          { kind: "p", text: "Tell your largest customers what is changing and why. Most of them will be glad to have a contact who answers the phone faster than a founder can." },
          { kind: "h2", text: "Set one discount rule for everyone" },
          { kind: "p", text: "Founders often close deals with discounts nobody else is allowed to give. Before the handover, set the discount rules for the whole team, founder included. Otherwise customers learn to wait for the founder." },
          { kind: "h2", text: "Measure the handover" },
          { kind: "p", text: "Track the share of revenue closed without the founder in the final meeting. It’s the clearest sign the handover is working. Set a target for it each quarter and review it with the sales team." },
          { kind: "h2", text: "Give the founder a new job in sales" },
          { kind: "p", text: "Founders who stop selling often keep closing deals anyway, because nobody told them what to do instead. Give them a clear role: the five largest accounts, the hardest new markets or coaching the team on calls. A founder with a defined part of the work lets go of the rest more easily." },
        ],
      },
      {
        slug: "running-a-leadership-offsite-that-ends-with-decisions",
        title: "Running a leadership offsite that ends with decisions",
        excerpt: "Two days, one agenda and a list of decisions with owners. The format we use with clients every quarter.",
        date: "Jul 13, 2026",
        dateISO: "2026-07-14",
        readMinutes: 2,
        readTime: "2 min read",
        topic: "Operations",
        topicSlug: "operations",
        cover: img("post-leadership-offsite.jpg", "Illustration of a ring surrounded by dots over a green to teal gradient"),
        body: [
          { kind: "p", text: "Most leadership offsites end with a long list of ideas and a good dinner. Two weeks later, little has changed. The offsites that work are planned around decisions, not discussions." },
          { kind: "h2", text: "Agree the questions before you book the venue" },
          { kind: "p", text: "Choose three to five questions the team needs to answer. Each one should end in a decision: yes or no, this option or that one, this budget or less. Send them out three weeks ahead with the facts each question needs." },
          { kind: "p", text: "Leave out anything that can be settled by email or in a normal weekly meeting. Time away together is expensive, and it should go to the questions that need the whole team in one room." },
          { kind: "h2", text: "One agenda, two days" },
          { kind: "ul", items: ["Day one, morning: where the business stands, in numbers everyone agreed in advance.", "Day one, afternoon: the first two questions, an hour of debate each and a decision before the break.", "Day two, morning: the remaining questions.", "Day two, afternoon: owners, dates and what each decision means for the next quarter."] },
          { kind: "h2", text: "Bring someone to run the room" },
          { kind: "p", text: "When the chief executive chairs the discussion, people wait to hear what they think. A facilitator from outside the team keeps time, makes sure every voice is heard and calls the moment a decision has been made." },
          { kind: "p", text: "Agree before you start how decisions get made. Most teams work well with a simple rule: everyone argues their view, the chief executive decides, and nobody reopens the question after the offsite." },
          { kind: "h2", text: "Close the loop within a week" },
          { kind: "p", text: "Send a one-page summary within two days: each decision, its owner and its first deadline. Put the first check-in in the calendar before anyone leaves the room." },
          { kind: "p", text: "Thirty days later, go through the list together. Mark what is done, what is late and what has changed. The second offsite is much easier to run when everyone has seen the first one lead somewhere." },
        ],
      },
      {
        slug: "what-to-fix-first-after-a-funding-round",
        title: "What to fix first after a funding round",
        excerpt: "New money brings pressure to hire in every team at once. The three things we fix first, before the hiring plan.",
        date: "Jun 22, 2026",
        dateISO: "2026-06-23",
        readMinutes: 2,
        readTime: "2 min read",
        topic: "Growth",
        topicSlug: "growth",
        cover: img("post-funding-round.jpg", "Illustration of a rising curve over a violet and rose gradient"),
        body: [
          { kind: "p", text: "A new funding round brings a plan for growth and pressure to show progress quickly. The temptation is to hire in every team at once. The companies that grow well usually fix three things first." },
          { kind: "h2", text: "Know which customers you’re growing" },
          { kind: "p", text: "Before you add people, agree which customers the money is for. Look at the last two years of wins and losses and find the segment where you win most often and keep customers longest. Most of the new spend should go there." },
          { kind: "p", text: "It’s tempting to chase every new market the investors mentioned. Growing a strong position in one segment usually beats a thin presence in four." },
          { kind: "h2", text: "Fix how decisions get made" },
          { kind: "p", text: "At 60 people, most decisions still go through the founders. At 150, that becomes the bottleneck. Write down who decides on hiring, pricing and product priorities before the new managers arrive, so they know what is theirs." },
          { kind: "p", text: "Keep the list short and review it every six months. It will change as the company grows, and that is fine. What matters is that new people don’t have to guess." },
          { kind: "h2", text: "Build the reporting before you need it" },
          { kind: "p", text: "Investors will ask for the same few numbers every month. Set them up now, from one source, with one owner. A board pack that takes a week to build each month takes that week from the people you hired to grow." },
          { kind: "ul", items: ["Revenue by segment and by product", "New, expanding and lost customers", "Cash, burn and months of runway", "Hiring against plan"] },
          { kind: "h2", text: "Then hire" },
          { kind: "p", text: "With those three in place, the hiring plan gets simpler. Each new role should link to one of the customer segments or one of the decisions you wrote down. If it doesn’t, it can wait for the next round of planning." },
        ],
      },
      {
        slug: "how-to-stop-discounting-without-losing-deals",
        title: "How to stop discounting without losing deals",
        excerpt: "Most discounts close deals that would have closed anyway. How to set rules your sales team can live with.",
        date: "May 27, 2026",
        dateISO: "2026-05-28",
        readMinutes: 2,
        readTime: "2 min read",
        topic: "Pricing",
        topicSlug: "pricing",
        cover: img("post-stop-discounting.jpg", "Illustration of a percent sign over a rust and plum gradient"),
        body: [
          { kind: "p", text: "Ask a sales team why they gave a discount and most will say the deal needed it. The numbers usually tell a different story: discounts bunch up at the end of the quarter, they grow with the size of the deal, and the customers who got the biggest ones renew at the same rate as everyone else." },
          { kind: "h2", text: "Find out where the discounts go" },
          { kind: "p", text: "Pull every deal from the last twelve months with its list price, final price and the person who closed it. Sort by discount. In most companies a few salespeople and a few deal types account for most of the money given away." },
          { kind: "h2", text: "Set a range, not a ban" },
          { kind: "p", text: "Banning discounts rarely works. Give the team a range they can use without asking, a second range that needs a manager and a ceiling nobody can pass. Write down what the customer gives in return at each step, such as a longer contract, a case study or payment up front." },
          { kind: "ul", items: ["Up to 5%: the salesperson decides.", "5% to 15%: a manager approves, with the reason in writing.", "Above 15%: a partner signs off, and it almost never happens."] },
          { kind: "h2", text: "Pay for price, not only volume" },
          { kind: "p", text: "If commission depends only on revenue, a discount costs the salesperson very little. Tie a small part of it to deals closed at or near list price. Even a modest change shifts how people negotiate." },
          { kind: "h2", text: "Show the numbers every month" },
          { kind: "p", text: "Share the average discount by team and by salesperson once a month. Most people bring their numbers into line once they can see them next to their colleagues’." },
        ],
      },
      {
        slug: "pricing-a-new-product-before-you-have-data",
        title: "Pricing a new product before you have data",
        excerpt: "No sales history, no benchmarks and a launch date. A way to set a first price you can defend now and change later.",
        date: "May 4, 2026",
        dateISO: "2026-05-05",
        readMinutes: 2,
        readTime: "2 min read",
        topic: "Pricing",
        topicSlug: "pricing",
        cover: img("post-new-product-pricing.jpg", "Illustration of three ascending plan outlines over a burgundy and coral gradient"),
        body: [
          { kind: "p", text: "A new product has no sales history to learn from, and launch dates rarely wait for research. The first price will be wrong in some way. The goal is a price you can defend now and adjust quickly once real customers respond." },
          { kind: "h2", text: "Start from the value, not the cost" },
          { kind: "p", text: "Work out what the product saves or earns for a typical customer in a year. Talk to five of them if you can. For most business products, a price between a tenth and a fifth of that value is a sensible place to start." },
          { kind: "h2", text: "Look at what customers use today" },
          { kind: "p", text: "Every new product replaces something: a spreadsheet, a supplier, someone’s time. What customers spend on that today is the number they will compare your price with, whether you mention it or not." },
          { kind: "h2", text: "Launch with fewer options" },
          { kind: "p", text: "Two plans are easier to test than five. Keep the difference between them clear, and leave room above the top plan for a version you add later." },
          { kind: "ul", items: ["One plan for small teams, one for larger ones.", "A clear limit that moves customers from the first plan to the second.", "No permanent launch discounts."] },
          { kind: "h2", text: "Decide now when you will review it" },
          { kind: "p", text: "Put a date three months after launch in the calendar to look at win rates, the plans customers choose and the questions sales hears most. Tell early customers their price is fixed for a year, so a later change doesn’t cost you their trust." },
        ],
      },
    ],

    /* ---------------------------------------------------- CMS: roles (4) */
    "roles.items": [
      {
        slug: "senior-consultant-pricing",
        title: "Senior consultant, pricing",
        team: "Pricing",
        location: "Amsterdam",
        type: "Full-time",
        salary: "€85,000 to €105,000",
        summary: "Run pricing projects with a partner, from deal analysis to the new price book.",
        order: 1,
        body: [
          { kind: "p", text: "Run pricing projects with a partner, from deal analysis to the new price book." },
          { kind: "h2", text: "What you’ll do" },
          { kind: "p", text: "Work on two client projects at a time with a partner and one or two colleagues. Lead interviews, build the analysis and present your part of the work to the client’s leadership team." },
          { kind: "h2", text: "What we’re looking for" },
          { kind: "p", text: "Three or more years in consulting, finance or an operating role. Clear writing, comfort with numbers and the judgement to know what matters." },
          { kind: "h2", text: "What you get" },
          { kind: "p", text: "A salary in the range above, 28 days of holiday, a €2,000 yearly learning budget and a four-day week every August." },
        ],
      },
      {
        slug: "consultant-operations",
        title: "Consultant, operations",
        team: "Operations",
        location: "Amsterdam",
        type: "Full-time",
        salary: "€65,000 to €80,000",
        summary: "Interview teams, map decisions and help clients put a new structure in place.",
        order: 2,
        body: [
          { kind: "p", text: "Interview teams, map decisions and help clients put a new structure in place." },
          { kind: "h2", text: "What you’ll do" },
          { kind: "p", text: "Work on two client projects at a time with a partner and one or two colleagues. Lead interviews, build the analysis and present your part of the work to the client’s leadership team." },
          { kind: "h2", text: "What we’re looking for" },
          { kind: "p", text: "Three or more years in consulting, finance or an operating role. Clear writing, comfort with numbers and the judgement to know what matters." },
          { kind: "h2", text: "What you get" },
          { kind: "p", text: "A salary in the range above, 28 days of holiday, a €2,000 yearly learning budget and a four-day week every August." },
        ],
      },
      {
        slug: "research-analyst",
        title: "Research analyst",
        team: "Research",
        location: "Amsterdam or remote (EU)",
        type: "Full-time",
        salary: "€50,000 to €60,000",
        summary: "Run customer calls and build the market models behind our recommendations.",
        order: 3,
        body: [
          { kind: "p", text: "Run customer calls and build the market models behind our recommendations." },
          { kind: "h2", text: "What you’ll do" },
          { kind: "p", text: "Work on two client projects at a time with a partner and one or two colleagues. Lead interviews, build the analysis and present your part of the work to the client’s leadership team." },
          { kind: "h2", text: "What we’re looking for" },
          { kind: "p", text: "Three or more years in consulting, finance or an operating role. Clear writing, comfort with numbers and the judgement to know what matters." },
          { kind: "h2", text: "What you get" },
          { kind: "p", text: "A salary in the range above, 28 days of holiday, a €2,000 yearly learning budget and a four-day week every August." },
        ],
      },
      {
        slug: "office-and-operations-lead",
        title: "Office and operations lead",
        team: "Studio",
        location: "Amsterdam",
        type: "Part-time, 4 days",
        salary: "€48,000 to €56,000 (pro rata)",
        summary: "Keep Morrow running: finance, travel, hiring logistics and the office.",
        order: 4,
        body: [
          { kind: "p", text: "Keep Morrow running: finance, travel, hiring logistics and the office." },
          { kind: "h2", text: "What you’ll do" },
          { kind: "p", text: "Work on two client projects at a time with a partner and one or two colleagues. Lead interviews, build the analysis and present your part of the work to the client’s leadership team." },
          { kind: "h2", text: "What we’re looking for" },
          { kind: "p", text: "Three or more years in consulting, finance or an operating role. Clear writing, comfort with numbers and the judgement to know what matters." },
          { kind: "h2", text: "What you get" },
          { kind: "p", text: "A salary in the range above, 28 days of holiday, a €2,000 yearly learning budget and a four-day week every August." },
        ],
      },
    ],

    /* ----------------------------------------------------- CMS: team (8) */
    "team.items": [
      { slug: "maren-visser", name: "Maren Visser", role: "Managing partner", bio: "Ran a 300-person logistics business before founding Morrow in 2014.", linkedin: "https://www.linkedin.com", order: 1, photo: img("team-maren-visser.jpg", "Portrait of Maren Visser, managing partner at Morrow") },
      { slug: "daniel-okafor", name: "Daniel Okafor", role: "Partner, pricing", bio: "Has set prices for 40 software and services companies.", linkedin: "https://www.linkedin.com", order: 2, photo: img("team-daniel-okafor.jpg", "Portrait of Daniel Okafor, partner, pricing at Morrow") },
      { slug: "sofie-lindgren", name: "Sofie Lindgren", role: "Partner, operations", bio: "Former COO of a food group with six factories.", linkedin: "https://www.linkedin.com", order: 3, photo: img("team-sofie-lindgren.jpg", "Portrait of Sofie Lindgren, partner, operations at Morrow") },
      { slug: "tomás-reyes", name: "Tomás Reyes", role: "Partner, growth", bio: "Led growth at two scale-ups through their Series C.", linkedin: "https://www.linkedin.com", order: 4, photo: img("team-tomas-reyes.jpg", "Portrait of Tomás Reyes, partner, growth at Morrow") },
      { slug: "ines-vermeer", name: "Ines Vermeer", role: "Principal", bio: "Leads our due diligence work for investors.", linkedin: "https://www.linkedin.com", order: 5, photo: img("team-ines-vermeer.jpg", "Portrait of Ines Vermeer, principal at Morrow") },
      { slug: "arjun-mehta", name: "Arjun Mehta", role: "Principal", bio: "Builds the models behind every pricing project.", linkedin: "https://www.linkedin.com", order: 6, photo: img("team-arjun-mehta.jpg", "Portrait of Arjun Mehta, principal at Morrow") },
      { slug: "lena-duval", name: "Lena Duval", role: "Senior consultant", bio: "Runs our customer interviews and research.", linkedin: "https://www.linkedin.com", order: 7, photo: img("team-lena-duval.jpg", "Portrait of Lena Duval, senior consultant at Morrow") },
      { slug: "felix-brandt", name: "Felix Brandt", role: "Senior consultant", bio: "Works on operating model and org design.", linkedin: "https://www.linkedin.com", order: 8, photo: img("team-felix-brandt.jpg", "Portrait of Felix Brandt, senior consultant at Morrow") },
    ],

    /* -------------------------------------------------- CMS: reviews (10) */
    "reviews.items": [
      {
        slug: "johanna-ekberg",
        quote: "Morrow helped us make three decisions we had put off for two years. They stayed long enough to see all three through.",
        name: "Johanna Ekberg",
        role: "CEO",
        company: "Norrbrook",
        result: "127%",
        resultLabel: "net revenue retention, up from 96%",
        caseSlug: "norrbrook",
        featured: true,
        order: 1,
        avatar: img("review-johanna-ekberg.jpg", "Portrait of Johanna Ekberg"),
        portrait: img("review-johanna-ekberg-portrait.jpg", "Johanna Ekberg, CEO at Norrbrook"),
        logo: img("logo-norrbrook.svg", "Norrbrook logo"),
      },
      {
        slug: "pieter-velda",
        quote: "The work was rigorous, but what I valued most was a partner who told us plainly what wasn’t working.",
        name: "Pieter Velda",
        role: "Managing director",
        company: "Velda Foods",
        result: "9 days",
        resultLabel: "to approve a new product, down from 41",
        caseSlug: "velda-foods",
        featured: false,
        order: 2,
        avatar: img("review-pieter-velda.jpg", "Portrait of Pieter Velda"),
        portrait: img("review-pieter-velda-portrait.jpg", "Pieter Velda, Managing director at Velda Foods"),
        logo: img("logo-velda-foods.svg", "Velda Foods logo"),
      },
      {
        slug: "sara-lindqvist",
        quote: "We walked into the board meeting with one page and walked out with a yes.",
        name: "Sara Lindqvist",
        role: "Partner",
        company: "Lowmoor Capital",
        result: "€4M",
        resultLabel: "taken off the asking price",
        caseSlug: "lowmoor-capital",
        featured: false,
        order: 3,
        avatar: img("review-sara-lindqvist.jpg", "Portrait of Sara Lindqvist"),
        portrait: img("review-sara-lindqvist-portrait.jpg", "Sara Lindqvist, Partner at Lowmoor Capital"),
        logo: img("logo-lowmoor-capital.svg", "Lowmoor Capital logo"),
      },
      {
        slug: "marco-bellini",
        quote: "They priced the project before they started and never changed the number.",
        name: "Marco Bellini",
        role: "Commercial director",
        company: "Ardent Engineering",
        result: "2.4x",
        resultLabel: "larger average contract",
        caseSlug: "ardent-engineering",
        featured: false,
        order: 4,
        avatar: img("review-marco-bellini.jpg", "Portrait of Marco Bellini"),
        portrait: img("review-marco-bellini-portrait.jpg", "Marco Bellini, Commercial director at Ardent Engineering"),
        logo: img("logo-ardent-engineering.svg", "Ardent Engineering logo"),
      },
      {
        slug: "hannah-weiss",
        quote: "Our sales team trusts the new price book, which tells you everything.",
        name: "Hannah Weiss",
        role: "VP Sales",
        company: "Norrbrook",
        result: "−38%",
        resultLabel: "fewer deals closed below list price",
        caseSlug: "norrbrook",
        featured: false,
        order: 5,
        avatar: img("review-hannah-weiss.jpg", "Portrait of Hannah Weiss"),
        portrait: img("review-hannah-weiss-portrait.jpg", "Hannah Weiss, VP Sales at Norrbrook"),
        logo: img("logo-norrbrook.svg", "Norrbrook logo"),
      },
      {
        slug: "oliver-grant",
        quote: "Fast, clear and calm. Exactly what you want in the middle of a deal.",
        name: "Oliver Grant",
        role: "Investment director",
        company: "Lowmoor Capital",
        result: "3 weeks",
        resultLabel: "from kickoff to signed memo",
        caseSlug: "lowmoor-capital",
        featured: false,
        order: 6,
        avatar: img("review-oliver-grant.jpg", "Portrait of Oliver Grant"),
        portrait: img("review-oliver-grant-portrait.jpg", "Oliver Grant, Investment director at Lowmoor Capital"),
        logo: img("logo-lowmoor-capital.svg", "Lowmoor Capital logo"),
      },
      {
        slug: "emma-fennick",
        quote: "Morrow showed us where the money really came from. It wasn’t where we thought.",
        name: "Emma Fennick",
        role: "Founder",
        company: "Fennick Home",
        result: "34%",
        resultLabel: "of revenue from repeat customers, up from 17%",
        caseSlug: "fennick-home",
        featured: false,
        order: 7,
        avatar: img("review-emma-fennick.jpg", "Portrait of Emma Fennick"),
        portrait: img("review-emma-fennick-portrait.jpg", "Emma Fennick, Founder at Fennick Home"),
        logo: img("logo-fennick-home.svg", "Fennick Home logo"),
      },
      {
        slug: "ruth-saltmarsh",
        quote: "Like having a seventh partner who has seen every mistake before we made it.",
        name: "Ruth Saltmarsh",
        role: "Founding partner",
        company: "Saltmarsh Architects",
        result: "15%",
        resultLabel: "operating margin, up from 9%",
        caseSlug: "saltmarsh-architects",
        featured: false,
        order: 8,
        avatar: img("review-ruth-saltmarsh.jpg", "Portrait of Ruth Saltmarsh"),
        portrait: img("review-ruth-saltmarsh-portrait.jpg", "Ruth Saltmarsh, Founding partner at Saltmarsh Architects"),
        logo: img("logo-saltmarsh-architects.svg", "Saltmarsh Architects logo"),
      },
      {
        slug: "rohan-mehta",
        quote: "Half our standing meetings are gone and nobody misses them.",
        name: "Rohan Mehta",
        role: "Finance director",
        company: "Velda Foods",
        result: "−50%",
        resultLabel: "fewer standing meetings",
        caseSlug: "velda-foods",
        featured: false,
        order: 9,
        avatar: img("review-rohan-mehta.jpg", "Portrait of Rohan Mehta"),
        portrait: img("review-rohan-mehta-portrait.jpg", "Rohan Mehta, Finance director at Velda Foods"),
        logo: img("logo-velda-foods.svg", "Velda Foods logo"),
      },
      {
        slug: "arif-rahman",
        quote: "We write fewer proposals now and win more than twice as often.",
        name: "Arif Rahman",
        role: "Head of bids",
        company: "Ardent Engineering",
        result: "31%",
        resultLabel: "of bids won, up from 14%",
        caseSlug: "ardent-engineering",
        featured: false,
        order: 10,
        avatar: img("review-arif-rahman.jpg", "Portrait of Arif Rahman"),
        portrait: img("review-arif-rahman-portrait.jpg", "Arif Rahman, Head of bids at Ardent Engineering"),
        logo: img("logo-ardent-engineering.svg", "Ardent Engineering logo"),
      },
    ],

    /* ------------------------------------------------ CMS: questions (12) */
    "common.questions": [
      { slug: "what-size-of-company-do-you-work-with", question: "What size of company do you work with?", answer: "Mostly companies with 50 to 500 people, from founder-led businesses to companies owned by investors.", group: "faq-general", home: true, order: 1 },
      { slug: "who-will-we-work-with", question: "Who will we work with?", answer: "A partner leads every engagement and joins every key meeting. They’re supported by one to three consultants.", group: "faq-general", home: true, order: 2 },
      { slug: "how-much-does-an-engagement-cost", question: "How much does an engagement cost?", answer: "Most projects cost between €18,000 and €60,000. We agree a fixed fee before we start and don’t change it.", group: "faq-pricing", home: true, order: 3 },
      { slug: "how-long-does-a-project-take", question: "How long does a project take?", answer: "Between three and twelve weeks for a project. Advisory runs month by month and you can stop with 30 days’ notice.", group: "faq-general", home: true, order: 4 },
      { slug: "do-you-work-outside-the-netherlands", question: "Do you work outside the Netherlands?", answer: "Yes. About half our clients are elsewhere in Europe and a few are in the US. We travel for the meetings that matter.", group: "faq-general", home: true, order: 5 },
      { slug: "what-do-we-get-at-the-end", question: "What do we get at the end?", answer: "A short written plan with owners and dates, the models behind it and 90 days of check-ins while it goes live.", group: "faq-services", home: true, order: 6 },
      { slug: "can-you-help-us-put-the-plan-in-place", question: "Can you help us put the plan in place?", answer: "Yes. Many clients keep a partner on through our advisory service while the changes go in.", group: "faq-services", home: false, order: 7 },
      { slug: "do-you-sign-an-nda", question: "Do you sign an NDA?", answer: "Always, before the first working session. We never name a client without their written permission.", group: "faq-services", home: false, order: 8 },
      { slug: "is-the-fee-really-fixed", question: "Is the fee really fixed?", answer: "Yes. If the scope changes we agree it in writing first. There are no day rates and no surprise invoices.", group: "faq-pricing", home: false, order: 9 },
      { slug: "how-do-you-invoice", question: "How do you invoice?", answer: "Half at the start and half on delivery for projects. Advisory is invoiced monthly in advance.", group: "faq-pricing", home: false, order: 10 },
      { slug: "do-you-offer-a-smaller-first-project", question: "Do you offer a smaller first project?", answer: "Yes. A two-week diagnostic for €9,500 tells you what to fix first and whether a bigger project is worth it.", group: "faq-pricing", home: false, order: 11 },
      { slug: "what-happens-after-the-first-call", question: "What happens after the first call?", answer: "We send a one-page proposal within three working days with scope, team, timing and a fixed fee.", group: "faq-general", home: false, order: 12 },
    ],

    /* -------------------------------------------------- CMS: clients (8) */
    "clients.items": [
      { name: "Norrbrook", slug: "norrbrook", order: 1, logo: img("logo-norrbrook.svg", "Norrbrook logo") },
      { name: "Velda Foods", slug: "velda", order: 2, logo: img("logo-velda-foods.svg", "Velda Foods logo") },
      { name: "Ardent Engineering", slug: "ardent", order: 3, logo: img("logo-ardent-engineering.svg", "Ardent Engineering logo") },
      { name: "Lowmoor Capital", slug: "lowmoor", order: 4, logo: img("logo-lowmoor-capital.svg", "Lowmoor Capital logo") },
      { name: "Fennick Home", slug: "fennick", order: 5, logo: img("logo-fennick-home.svg", "Fennick Home logo") },
      { name: "Saltmarsh Architects", slug: "saltmarsh", order: 6, logo: img("logo-saltmarsh-architects.svg", "Saltmarsh Architects logo") },
      { name: "Corvid Systems", slug: "corvid", order: 7, logo: img("logo-corvid-systems.svg", "Corvid Systems logo") },
      { name: "Tessel Freight", slug: "tessel", order: 8, logo: img("logo-tessel-freight.svg", "Tessel Freight logo") },
    ],

    /* --------------------------------------------------- CMS: topics (4) */
    "topics.items": [
      { name: "Pricing", slug: "pricing", order: 1 },
      { name: "Operations", slug: "operations", order: 2 },
      { name: "Strategy", slug: "strategy", order: 3 },
      { name: "Growth", slug: "growth", order: 4 },
    ],
  },
}
