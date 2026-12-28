import type { TemplateContent } from "../../schema.ts"

export interface FormaExperienceItem {
  company: string
  role: string
  period: string
  focus: string
}

export interface FormaProcessStep {
  number: string
  title: string
  description: string
}

export interface FormaWorkItem {
  slug: string
  title: string
  category: "Mobile" | "Web" | "Design System"
  year: string
  summary: string
  role: string
  team: string
  duration: string
  tools: string
  problem: string
  context: string
  goal: string
  outcome: string
  metricValue: string
  metricLabel: string
  learnings: string[]
  quote: string
  quoteAuthor: string
}

export const FORMA_CONTENT: TemplateContent = {
  nav: [
    { label: "Work", href: "/work" },
    { label: "Experience", href: "/#experience" },
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact" },
  ],
  slots: {
    "brand.name": "Alex Morgan",
    "brand.role": "UX/UI Designer",
    "brand.tagline": "UX/UI designer creating simple, useful and polished digital products.",
    "brand.email": "hello@alexmorgan.design",
    "brand.copyright": "© 2026 Alex Morgan. All rights reserved.",

    "home.hero.greeting": "Hi, I'm",
    "home.hero.name": "Alex.",
    "home.hero.lead":
      "I design digital products that feel simple, useful and considered — from the first research question to the final interface detail.",
    "home.hero.ctaPrimary": "View work",
    "home.hero.ctaSecondary": "Let's talk",
    "home.hero.availability": "Available for new projects from March 2027",
    "home.hero.location": "Based in Warsaw, Poland",

    "home.marquee.items": [
      "UX Strategy",
      "Product Design",
      "Design Systems",
      "Prototyping",
      "User Research",
      "Interaction Design",
      "Figma",
      "Framer",
    ],

    "home.experience.title": "Where I've worked",
    "home.experience.subtitle": "Eight years across banking, commerce, health and SaaS.",
    "home.experience.items": [
      {
        company: "Northbank",
        role: "Senior Product Designer",
        period: "2023 — Present",
        focus: "Leading everyday banking flows, payment clarity, and mobile design architecture.",
      },
      {
        company: "Studio Forma",
        role: "UX/UI Designer",
        period: "2021 — 2023",
        focus: "Multi-brand design systems, editorial commerce platforms, and client product launches.",
      },
      {
        company: "Healthloop",
        role: "Product Designer",
        period: "2019 — 2021",
        focus: "Patient-first care companions and calm daily adherence workflows across iOS and Android.",
      },
      {
        company: "Pixelcraft",
        role: "UI Designer",
        period: "2018 — 2019",
        focus: "Marketing systems, interactive prototypes, and component foundations for early-stage SaaS.",
      },
    ] satisfies FormaExperienceItem[],

    "home.about.title": "Quiet design removes friction.",
    "home.about.paragraphOne":
      "I am a UX/UI designer with eight years of experience across fintech, commerce, health and SaaS. My work sits between product strategy and interface craft: I ask uncomfortable questions early, prototype quickly and refine until the experience feels obvious.",
    "home.about.paragraphTwo":
      "Good design, to me, is quiet. It removes friction, respects attention and gives people confidence at the exact moment they need it. When I am not pushing pixels, I am probably sketching in a notebook, cycling around Warsaw or teaching design systems to junior designers.",
    "home.about.portrait": {
      media: "image",
      src: "portrait.jpg",
      alt: "Portrait of UX/UI designer Alex Morgan",
      width: 1200,
      height: 1800,
      status: "optimized-reference",
    },

    "home.contact.title": "Let's talk",
    "home.contact.body":
      "Have a product to simplify, a team to support or an idea that needs shape? Tell me where you are and where you want to get to.",

    "work.title": "Selected work",
    "work.subtitle": "Six product, commerce, and design system case studies measured by clarity and adoption.",
    "work.process": [
      {
        number: "01",
        title: "Define",
        description:
          "We turned research into three design principles: show the next step, explain before asking, and keep recovery effortless.",
      },
      {
        number: "02",
        title: "Ideate",
        description:
          "Sketching sessions explored several directions, from a guided flow to a dashboard-first model. We kept the version that made the primary task impossible to miss.",
      },
      {
        number: "03",
        title: "Wireframes",
        description:
          "Low-fidelity wireframes tested structure before visual detail. Two rounds removed secondary actions from the first screen and shortened the path to completion.",
      },
      {
        number: "04",
        title: "Design",
        description:
          "The interface uses generous white space, one clear action per view, and a restrained component set. Typography carries hierarchy; color is reserved for state and feedback.",
      },
      {
        number: "05",
        title: "Prototype",
        description:
          "Interactive prototypes covered happy paths, empty states, errors, and edge cases so engineering could build with fewer assumptions.",
      },
      {
        number: "06",
        title: "Test",
        description:
          "Final usability testing focused on first-time users. Small copy and spacing changes removed the last points of hesitation.",
      },
    ] satisfies FormaProcessStep[],
    "work.reflection":
      "The biggest gains came from subtraction. Every removed decision made the remaining experience feel faster, calmer and more trustworthy.",

    "work.items": [
      {
        slug: "northbank-mobile",
        title: "Northbank Mobile",
        category: "Mobile",
        year: "2026",
        summary: "A calmer mobile banking experience that makes everyday money tasks feel effortless.",
        role: "Lead Product Designer",
        team: "PM, engineers, research",
        duration: "5 months",
        tools: "Figma, Framer, Maze",
        problem:
          "Customers opened the app often but avoided completing payments on mobile. They were unsure about fees, timing, and whether a transfer could be undone.",
        context: "Northbank had powerful features hidden behind dense menus and anxious confirmation screens.",
        goal: "Make transfers, cards, and account insight understandable in seconds.",
        outcome:
          "Transfer completion rose by 32%, support questions about payments fell, and app-store ratings improved within one release cycle.",
        metricValue: "+32%",
        metricLabel: "completed transfers",
        learnings: [
          "People checked their balance several times before sending money because the consequence of a mistake felt high.",
          "Confirmation screens repeated data without answering the only question that mattered: what happens next?",
          "People trusted the product more when progress, cost, and consequences were visible before they committed.",
        ],
        quote: "Alex turned a stressful banking flow into something our customers describe as calm.",
        quoteAuthor: "Head of Digital, Northbank",
      },
      {
        slug: "atelier-commerce",
        title: "Atelier Commerce",
        category: "Web",
        year: "2025",
        summary: "An editorial e-commerce platform for a furniture studio, built around materials and stories.",
        role: "UX/UI Designer",
        team: "Designer, developer",
        duration: "4 months",
        tools: "Figma, Shopify, Hotjar",
        problem:
          "Visitors admired the products but hesitated at delivery costs, dimensions, and lead times that appeared too late.",
        context: "A furniture studio sold beautiful objects through a generic storefront that flattened the brand.",
        goal: "Let products feel crafted while keeping purchase paths short.",
        outcome:
          "Checkout conversion increased by 24% and average order value grew as material stories supported premium pricing.",
        metricValue: "+24%",
        metricLabel: "checkout conversion",
        learnings: [
          "Shoppers wanted to understand scale and material before they cared about discounts.",
          "Delivery uncertainty caused more abandonment than price itself.",
          "People trusted the product more when progress, cost, and consequences were visible before they committed.",
        ],
        quote: "The store finally feels like our workshop: quiet, tactile and confident.",
        quoteAuthor: "Founder, Atelier Commerce",
      },
      {
        slug: "pulse-analytics",
        title: "Pulse Analytics",
        category: "Web",
        year: "2025",
        summary: "A SaaS dashboard that turns dense product data into decisions teams can act on.",
        role: "Senior Product Designer",
        team: "PM, 3 engineers",
        duration: "6 months",
        tools: "Figma, Amplitude, Storybook",
        problem: "Users could build any chart, yet few knew which chart mattered. Power created paralysis.",
        context: "Pulse collected rich analytics, but new users faced charts without a story.",
        goal: "Help teams find the first meaningful insight within minutes.",
        outcome:
          "Time to first insight dropped by 41% and weekly active teams grew after onboarding was rebuilt around questions, not metrics.",
        metricValue: "−41%",
        metricLabel: "time to first insight",
        learnings: [
          "Teams started with a business question, not a metric name.",
          "Annotations and comparisons mattered more than additional chart types.",
          "People trusted the product more when progress, cost, and consequences were visible before they committed.",
        ],
        quote: "Our users stopped asking for reports and started asking better questions.",
        quoteAuthor: "CPO, Pulse Analytics",
      },
      {
        slug: "forma-design-system",
        title: "Forma Design System",
        category: "Design System",
        year: "2024",
        summary: "A multi-brand design system with tokens, components and documentation teams actually use.",
        role: "Design Systems Lead",
        team: "Design team of 4",
        duration: "8 months",
        tools: "Figma, Tokens Studio, Storybook",
        problem:
          "Inconsistency was not a taste problem. It was a maintenance problem that made every release slower and riskier.",
        context: "Five product teams shipped five versions of the same interface.",
        goal: "Create one flexible foundation without slowing teams down.",
        outcome:
          "Feature design became three times faster and visual defects dropped sharply across web and mobile releases.",
        metricValue: "3×",
        metricLabel: "faster feature design",
        learnings: [
          "Designers needed guidance inside components, not another PDF.",
          "Engineers adopted the system when tokens matched code names exactly.",
          "People trusted the product more when progress, cost, and consequences were visible before they committed.",
        ],
        quote: "Forma gave us speed without making every product look the same.",
        quoteAuthor: "Engineering Manager",
      },
      {
        slug: "healthloop-care",
        title: "Healthloop Care",
        category: "Mobile",
        year: "2024",
        summary: "A gentle health companion that helps patients follow care plans without feeling monitored.",
        role: "Product Designer",
        team: "PM, iOS & Android",
        duration: "5 months",
        tools: "Figma, UserTesting, Framer",
        problem:
          "The app reminded people constantly, yet rarely explained why an action mattered or what to do after a missed day.",
        context: "Patients received care plans they understood in the clinic and forgot at home.",
        goal: "Turn medical instructions into small, humane daily actions.",
        outcome: "Weekly adherence increased by 38% and patients reported feeling supported rather than judged.",
        metricValue: "+38%",
        metricLabel: "weekly adherence",
        learnings: [
          "Shame reduced engagement faster than forgetfulness.",
          "A visible weekly rhythm worked better than streaks.",
          "People trusted the product more when progress, cost, and consequences were visible before they committed.",
        ],
        quote: "It feels like a nurse checking in, not an alarm going off.",
        quoteAuthor: "Patient participant",
      },
      {
        slug: "museum-website-redesign",
        title: "Museum Website Redesign",
        category: "Web",
        year: "2023",
        summary: "A bright, editorial website that makes exhibitions, tickets and visits effortless to plan.",
        role: "UX/UI Designer",
        team: "Designer, content lead",
        duration: "3 months",
        tools: "Figma, Framer, GA4",
        problem:
          "Opening hours, ticket rules, and exhibition dates competed across pages, so planning a visit took detective work.",
        context: "A city museum had world-class exhibitions and a website that hid them behind PDFs.",
        goal: "Make visiting feel inviting before people reach the door.",
        outcome:
          "Ticket bookings rose by 57% and mobile visitors finally completed purchases without switching to desktop.",
        metricValue: "+57%",
        metricLabel: "ticket bookings",
        learnings: [
          "Most visitors decided based on time, distance, and one strong image.",
          "Families needed practical details earlier than curatorial text.",
          "People trusted the product more when progress, cost, and consequences were visible before they committed.",
        ],
        quote: "The website now has the same light as our galleries.",
        quoteAuthor: "Director of Communications",
      },
    ] satisfies FormaWorkItem[],

    "notFound.code": "404",
    "notFound.title": "This page wandered off.",
    "notFound.body": "The page you are looking for does not exist, or it moved while nobody was looking.",
    "notFound.primaryCta": "Back home",
    "notFound.secondaryCta": "View work",
  },
}
